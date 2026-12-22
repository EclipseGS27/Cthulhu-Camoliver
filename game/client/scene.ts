// The table: one candle, everybody around it, and whatever has come out of the dark. It knows bodies and light, never rules.
import * as T from 'three';
import { Vfx, v3, type V3 } from '../../kit/client/vfx';
import { Lens } from '../../kit/client/post';
import { Governor, type Level } from '../../kit/client/quality';
import { Creature, preload, withModel, writhe } from '../../kit/client/models';
import { HUES, Strike, type Score } from '../../kit/client/strikes';
import { Summoning } from '../../kit/client/summon';
import { reduced } from '../../kit/client/motion';

type Fig = { key: string; model: string; tall: number; o: T.Group; c?: Creature; goal: V3; face: number; hue: string; dying: number; hidden: boolean; eyes: T.Group; coal: number; look?: V3; lung: number; rite?: boolean };
type View = 'table' | 'god' | 'low' | 'whisper' | 'menu' | 'reveal';
const EYE: Record<View, [V3, V3]> = { table: [v3(0, 8.1, 15.4), v3(0, .95, -.3)], god: [v3(4.6, 9.2, -14.6), v3(-.5, .4, 1.4)], low: [v3(6.6, 4.1, 11.2), v3(-.5, .55, .7)], whisper: [v3(2.2, 2.6, 10.4), v3(-.1, 2.7, 0)], menu: [v3(0, 2.5, 10.4), v3(0, 2.2, 0)], reveal: [v3(0, 3.3, -8.6), v3(0, 1.75, 3)] };
export const HUE: Record<string, string> = { GC: HUES.GC.c, BG: HUES.BG.c, YS: HUES.YS.c };
const TINT: Record<string, string> = { DeepOne: 'GC', Shoggoth: 'GC', Starspawn: 'GC', Cthulhu: 'GC', Ghoul: 'BG', DarkYoung: 'BG', ShubNiggurath: 'BG', Undead: 'YS', Byakhee: 'YS', Hastur: 'YS' };
export const hueOf = (m: string) => HUE[TINT[m] ?? m.slice(0, 2)] ?? '#c8b48e';
const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const flameMat = (power: { value: number }, tint: { value: T.Color }) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time: { value: 0 }, power, tint, lean: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix*vec4(0.,0.,0.,1.); vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); c.xy += position.xy*s; gl_Position = projectionMatrix*c; }',
  fragmentShader: `varying vec2 v; uniform float time, power, lean; uniform vec3 tint;
    float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1)))*43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 p = vec2(v.x*2. - 1., v.y); float up = p.y*p.y; p.x += (sin(time*2.9) + .5*sin(time*7.1))*.09*up + (n(vec2(p.x*2., p.y*4. - time*3.2)) - .5)*.34*up + lean*up;
      float y = (p.y - .12)/(.74 + .05*sin(time*9.)), w = .42*sqrt(max(y, 0.))*pow(max(1. - y, 0.), .8)*1.6, d = abs(p.x);
      float body = smoothstep(w, w*.25, d)*step(0., y)*step(y, 1.), core = smoothstep(w*.7, 0., d)*smoothstep(.02, .22, y)*smoothstep(.95, .25, y), halo = exp(-5.5*length(vec2(p.x, (p.y - .4)*1.1)));
      vec3 c = tint*(body*1.5 + halo*.5) + vec3(1., .9, .66)*core*1.9 + vec3(.08, .2, .7)*body*smoothstep(.2, .0, y); gl_FragColor = vec4(c*power, 1.); }` });

export class Table {
  r: T.WebGLRenderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, .1, 120); v = new Vfx(); figs = new Map<string, Fig>(); readonly quality: Governor;
  private lens: Lens; private strikes: Strike[] = []; private clock = new T.Clock(); private t = 0; private frame = 0; private freeze = 0; private rite: { s: Summoning; key: string } | null = null;
  private wax: T.Mesh; private waxMat: T.MeshStandardMaterial; private drips = new T.Group(); private flame: T.Mesh; private fire = { value: 1 }; private tint = { value: new T.Color('#ff9238') }; private light: T.PointLight; private sky: T.HemisphereLight; private back: T.DirectionalLight; private lamp = new T.PointLight('#fff', 0, 14, 1.3); private match = new T.PointLight('#ffb468', 0, 12, 1.6); private matchFire: T.Mesh; private matchPower = { value: 0 };
  private rings: T.Mesh[] = []; private burn = 1; private burnTo = 1; private tall = 1; private tallTo = 1; private view: View = 'menu'; private eye = EYE.menu[0].clone(); private at = EYE.menu[1].clone(); private fov = 32; private wide = 1; private darkAt = 9; private glowing: { m: T.Mesh; on: string; i: number; u: { value: number } }[] = []; private tintTo = new T.Color('#ff9238');
  /** Told about every frame, to move the labels. */ onFrame: (dt: number) => void = () => {}; onRite: (beat: string, god: string) => void = () => {}; asleep = false; blind = 0; private blindTo = 0;
  constructor(readonly canvas: HTMLCanvasElement) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    this.scene.background = new T.Color('#010202'); this.scene.fog = new T.FogExp2('#020303', .03);
    const top = new T.TextureLoader().load('./hud/ui/table.webp'); top.colorSpace = T.SRGBColorSpace; top.repeat.set(.5625, 1); top.offset.set(.21875, 0); top.anisotropy = 8;
    const table = new T.Mesh(new T.CircleGeometry(10.5, 96), new T.MeshStandardMaterial({ map: top, roughness: .62, color: new T.Color(2.5, 2.3, 2) })); table.rotation.x = -Math.PI / 2; table.receiveShadow = true; this.scene.add(table);
    const rim = new T.Mesh(new T.CylinderGeometry(10.8, 10.6, .7, 96, 1, true), new T.MeshStandardMaterial({ color: '#3a2c1a', metalness: .7, roughness: .42 })); rim.position.y = -.33; this.scene.add(rim);
    // rings of old wax drawn on the table: where the Light ends, and the Edge
    for (const [i, z] of [4.05, 6.75].entries()) { const m = new T.Mesh(new T.RingGeometry(z - .035, z + .035, 128), new T.MeshBasicMaterial({ color: '#ffb469', transparent: true, opacity: .16, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .012 + i * .001; this.scene.add(m); this.rings.push(m); }
    this.waxMat = new T.MeshStandardMaterial({ color: '#d2b98c', roughness: .45, emissive: '#ff7a24', emissiveIntensity: .22 }); const pts = [[0, .93], [.2, .92], [.33, .955], [.41, 1], [.45, .985], [.44, .9], [.43, .5], [.46, .16], [.55, .05], [.68, .014], [.78, 0]].reverse().map(([x, y]) => new T.Vector2(x, y)), g = new T.LatheGeometry(pts, 56), p = g.attributes.position as T.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), y = p.getY(i), k = 1 + (y < .1 ? .16 * Math.sin(a * 5 + 1) + .1 * Math.sin(a * 9) : .05 * Math.max(0, Math.sin(a * 6 + 2))); p.setXYZ(i, p.getX(i) * k, y - (y > .9 ? .05 * Math.max(0, Math.sin(a * 2 + .6)) : 0), p.getZ(i) * k); } g.computeVertexNormals();
    this.wax = new T.Mesh(g, this.waxMat); this.scene.add(this.wax);
    for (let i = 0; i < 13; i++) { const a = i * 2.39, l = .16 + (i * 37 % 10) / 10 * .5, d = new T.Mesh(new T.CapsuleGeometry(.045 + (i % 3) * .012, l, 4, 8), this.waxMat); d.position.set(Math.cos(a) * .42, .9 - l / 2, Math.sin(a) * .42); this.drips.add(d); } this.wax.add(this.drips);
    const quad = new T.PlaneGeometry(1, 1).translate(0, .38, 0); this.flame = new T.Mesh(quad, flameMat(this.fire, this.tint)); this.flame.scale.set(1.25, 1.75, 1); this.flame.renderOrder = 6; this.scene.add(this.flame);
    this.matchFire = new T.Mesh(quad, flameMat(this.matchPower, { value: new T.Color('#ff8a2e') })); this.matchFire.scale.set(.6, .8, 1); this.scene.add(this.matchFire, this.match, this.lamp);
    const l = this.light = new T.PointLight('#ffb066', 60, 40, 1.55); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.004; l.shadow.radius = 4; l.shadow.camera.near = .3; l.shadow.camera.far = 24; this.scene.add(l);
    this.sky = new T.HemisphereLight('#6f86a4', '#1a0e07', .3); this.back = new T.DirectionalLight('#5f8fa0', .5); this.back.position.set(-4, 7, 11); this.scene.add(this.sky, this.back, this.v.group);
    this.lens = new Lens(r, this.scene, this.cam); this.quality = new Governor((l) => this.regrade(l)); this.regrade(this.quality.level); new ResizeObserver(() => this.size()).observe(canvas.parentElement!); this.size();
    r.setAnimationLoop((now) => { if (!this.asleep && this.quality.due(now)) this.tick(); });
  }
  private regrade(l: Level) { this.lens.on = l.lens; this.lens.samples(l.samples); this.v.lean(l.bits, l.lamps); Creature.loose = l.loose; const n = Math.min(1024, l.shadow); if (this.light.shadow.mapSize.x !== n) { this.light.shadow.mapSize.setScalar(n); this.light.shadow.map?.dispose(); this.light.shadow.map = null; } this.size(); }
  size() { const w = innerWidth, h = innerHeight, most = this.quality.level.pixels * 1e6; this.r.setPixelRatio(Math.min(devicePixelRatio, 2, Math.sqrt(most / (w * h)))); this.r.setSize(w, h, false); this.wide = w / h; this.cam.aspect = this.wide; this.lens.size(w, h); }

  // ---------------------------------------------------------------- bodies
  static load = (names: string[]) => preload(names);
  add(key: string, model: string, tall: number, at: V3, o: { from?: V3; look?: V3; ready?: () => void } = {}) {
    if (this.figs.has(key)) return this.figs.get(key)!; const g = new T.Group(); g.position.copy(o.from ?? at); this.scene.add(g); const eyes = new T.Group(), hue = hueOf(model);
    for (const x of [-.055, .055]) { const e = new T.Mesh(new T.SphereGeometry(.018, 8, 8), new T.MeshBasicMaterial({ color: new T.Color(hue === HUE.GC ? '#9dffd8' : hue === HUE.BG ? '#ff8a7a' : '#ffd878').multiplyScalar(1.9), fog: false, transparent: true, opacity: 0 })); e.position.set(x * tall, .8 * tall, .16 * tall); eyes.add(e); } g.add(eyes);
    const f: Fig = { key, model, tall, o: g, goal: at.clone(), face: 0, hue, dying: 0, hidden: false, eyes, coal: 0, look: o.look, lung: 0 }; this.aim(f); g.rotation.y = f.face; this.figs.set(key, f);
    withModel(model, tall, hue, (c) => { if (this.figs.get(key) !== f) return c.dispose(); f.c = c; g.add(c.root); o.ready?.(); }); return f;
  }
  private aim(f: Fig) { const to = f.look ?? v3(); f.face = Math.atan2(to.x - f.goal.x, to.z - f.goal.z); }
  move(key: string, at: V3, look?: V3) { const f = this.figs.get(key); if (!f) return; f.goal.copy(at); if (look) f.look = look; this.aim(f); }
  remove(key: string) { const f = this.figs.get(key); if (!f) return; f.c?.dispose(); f.o.removeFromParent(); this.figs.delete(key); this.glowing = this.glowing.filter((g) => { if (g.on === key) { g.m.removeFromParent(); return false; } return true; }); }
  clear(keep = (_: string) => false) { for (const k of [...this.figs.keys()]) if (!keep(k)) this.remove(k); if (this.rite) { this.rite.s.dispose(); this.rite = null; } this.strikes = []; }
  ready(keys: string[]) { return keys.every((k) => this.figs.get(k)?.c); }
  act(key: string, clip: string, keep = false) { return this.figs.get(key)?.c?.act(clip, keep) ?? 0; }
  stand(key: string, clip: string) { const go = () => this.figs.get(key)?.c?.stand(clip); if (this.figs.get(key)?.c) go(); else setTimeout(go, 600); }
  hide(key: string, on: boolean) { const f = this.figs.get(key); if (f) f.hidden = on; }
  /** One attack with everything it does to the air and to whoever is in front of it. Calls land at the first blow; returns seconds until then. */
  strike(key: string, foe: string | null, land: (weight: number, first: boolean) => void) {
    const f = this.figs.get(key), me = f?.c; if (!f || !me) { land(1, true); return 0; } const there = () => (foe && this.figs.get(foe)?.o.position.clone().setY(0)) || null, tall = f.tall, o = f.o; let first = true;
    const p0 = there(); if (p0) { const d = p0.sub(o.position); f.face = Math.atan2(d.x, d.z); o.rotation.y = f.face; setTimeout(() => this.aim(f), 1900); }
    me.attack(0, () => { const at: Score['at'] = (x, y = 0, z = 0) => v3(z, 0, x).multiplyScalar(tall).applyAxisAngle(v3(0, 1, 0), o.rotation.y).add(o.position).setY(y * tall), where = () => { const p = there(), m = o.position.clone().setY(0); if (!p) return at(.62); const d = p.clone().sub(m), len = d.length(), most = tall * 1.5 + 4.4; return len > most ? m.addScaledVector(d, most / len) : p; };
      const hits = me.hits; let i = 0; if (!reduced.matches) this.strikes.push(new Strike(f.model, { v: this.v, tall: tall < 2 ? tall * .5 + 1 : tall, model: me, body: o, hits, loud: .8, at, foe: where, dir: () => where().sub(o.position).setY(0).normalize(), bone: (n, q) => me.bone(n, q), land: (w) => { this.stop(w * .9); i++; this.shove(foe, o.position, w); land(w, first); first = false; } })); void i; });
    f.lung = 1; const wait = me.hits[0] ?? .5; setTimeout(() => { if (first) { this.shove(foe, o.position, .5); land(.5, true); first = false; } }, wait * 1000 + 160); return wait;
  }
  private shove(key: string | null, from: V3, w: number) { const f = key ? this.figs.get(key) : null; if (!f || f.dying) return; f.c?.struck(w); f.o.position.addScaledVector(f.o.position.clone().sub(from).setY(0).normalize(), .12 + .26 * w); }
  flinch(key: string, w = .5) { const f = this.figs.get(key); if (f && !f.dying) f.c?.struck(w); }
  stop(w: number) { if (!reduced.matches) this.freeze = Math.max(this.freeze, .02 + .07 * w); }
  die(key: string) { const f = this.figs.get(key); if (!f || f.dying) return; const s = f.c?.die() ?? 0; f.dying = .001; f.lung = s; const p = f.o.position.clone(); this.v.after(s * .8, () => { this.v.dust(p, f.tall * .4, '#4a4038', 8); }); }
  /** A god tears its way in. Seven seconds, less when hurried. */
  summon(key: string, god: string, tall: number, at: V3, o: { look?: V3; pace?: number } = {}) { const f = this.add(key, god, tall, at, { look: o.look }); f.rite = true; f.o.visible = true; this.rite = { key, s: new Summoning(god, tall, at.clone(), this.lamp, { body: () => f.c?.root ?? null, props: [], reveal: (y) => f.c?.revealTo(y), roar: () => { if (f.c) { this.strike(key, null, () => {}); } } }, (beat) => { if (beat === 'bolt') { this.v.quake(.45); } this.onRite(beat, god); }, o.pace ?? 1) }; this.scene.add(this.rite.s.group); return f; }
  get summoning() { return !!this.rite; }
  hurry() { this.rite?.s.skip(); }

  // ---------------------------------------------------------------- marks in the air
  where(key: string, up = 1.05, side = 0) { const f = this.figs.get(key); if (!f) return null; const p = f.o.position.clone(); p.y += f.tall * up; p.x += side; const q = p.project(this.cam); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight, z: q.z }; }
  spot(p: V3) { const q = p.clone().project(this.cam); return { x: (q.x + 1) / 2 * innerWidth, y: (1 - q.y) / 2 * innerHeight }; }
  pick(x: number, y: number, keys: string[]) { let best = '', near = 1; for (const k of keys) { const a = this.where(k, 1), b = this.where(k, 0); if (!a || !b) continue; const h = Math.max(60, b.y - a.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, d = Math.hypot((x - cx) / (h * .42), (y - cy) / (h * .66)); if (d < near) { near = d; best = k; } } return best; }
  glowOn(key: string, kind: 'guard' | 'heal' | 'chant' | 'blood' | 'gift' | 'light' | 'nerve') {
    const f = this.figs.get(key); if (!f || reduced.matches) return; const p = f.o.position.clone(), c = { guard: '#9fd8ff', heal: '#ff5a44', chant: '#c79bff', blood: '#ff2a1a', gift: '#7a3aff', light: '#ffd27a', nerve: '#7dffb8' }[kind], h = f.tall;
    if (kind === 'guard') { this.v.rays(p.clone().setY(.1), h * .7, c, .6, 11); this.v.sparks(p.clone().setY(h * .5), { n: 34, color: c, speed: 1.6, up: .4, life: .7, size: .028, from: h * .35 }); this.v.light(p.clone().setY(h * .6), c, 18, .5); }
    else if (kind === 'heal') { this.v.gather(p.clone().setY(h * .55), c, h * .75, .7, 60); this.v.light(p.clone().setY(h * .6), c, 22, .8); } else if (kind === 'light') { this.v.sparks(p.clone().setY(h * .7), { n: 70, color: c, speed: 2.4, up: 1.4, fall: -1.2, life: 1.6, size: .04, from: .3, power: 4 }); this.v.light(p.clone().setY(h), c, 40, 1.4, 12); }
    else { this.v.gather(p.clone().setY(h * .8), c, h * .8, .8, 70, 4); this.v.light(p.clone().setY(h), c, 20, .8); }
  }
  /** The same Sign from everybody: the flame takes its colour and everyone feels it. */
  chorus(sign: string) { const c = { Blade: '#ff6a3a', Ward: '#8fd0ff', Chant: '#b488ff', Blood: '#ff2f2a' }[sign] ?? '#ffcf8a', p = v3(0, this.tall + .7, 0); this.tint.value.set(c); this.v.ripple(p, 9, 1.1, .8); this.v.sparks(p, { n: 150, color: c, speed: 8, up: .5, life: 1.1, size: .04, power: 3 }); this.v.light(p, c, 46, 1, 24); this.v.rays(p.clone().setY(.1), 2.6, c, .9, 13); this.v.quake(.5); for (const k of ['seat0', 'seat1', 'seat2']) { const f = this.figs.get(k); if (f) this.v.bolt(p, f.o.position.clone().setY(f.tall * .8), c, { life: .45, wild: .4, width: .05, forks: 2 }); } }
  bell() { this.fire.value = 1.9; this.v.ripple(v3(0, this.tall + .6, 0), 3, .4, .5); }
  /** Small black flames over a head, one for each gift. */
  blackFlames(key: string, n: number) { for (let i = 0; i < n; i++) { const u = { value: 0 }, m = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, .38, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: i * 3 }, on: u }, vertexShader: 'varying vec2 v; void main(){ v = uv; vec4 c = modelViewMatrix*vec4(0.,0.,0.,1.); c.xy += position.xy*vec2(.62, .95); gl_Position = projectionMatrix*c; }',
      fragmentShader: `varying vec2 v; uniform float time, on; float f(vec2 p, float k){ float y = p.y, w = k*sqrt(max(y, 0.))*pow(max(1. - y, 0.), .85)*1.5; return y > 0. && y < 1. ? smoothstep(w, w*.55, abs(p.x)) : 0.; }
        void main(){ vec2 p = vec2(v.x*2. - 1., (v.y - .1)/.82); float u = max(p.y, 0.); p.x += (sin(time*3.1 + u*4.)*.16 + sin(time*7.3 + u*9.)*.07)*u*(.4 + u); float rim = f(vec2(p.x, p.y*.93 + .02), .74), body = f(p, .5), tongue = f(vec2(p.x + .16*sin(time*2.3), p.y*1.5), .2); vec3 c = mix(vec3(.5, .16, 1.5)*(1.2 - .7*u), vec3(.01, 0., .025), body) + vec3(.35, .1, .9)*tongue*body*.5; gl_FragColor = vec4(c, max(rim*.8, body)*on); }` })); m.renderOrder = 12; this.scene.add(m); this.glowing.push({ m, on: key, i: i - (n - 1) / 2, u }); setTimeout(() => { u.value = .001; this.v.gather(m.position.clone(), '#7a3aff', .8, .5, 40); }, i * 420); } }
  dropFlames() { for (const g of this.glowing) g.m.removeFromParent(); this.glowing = []; }

  // ---------------------------------------------------------------- light
  /** wax 0 to 1, and how many rings are still lit. */
  candle(wax: number, lit: number) { this.tallTo = .3 + 1.15 * wax; this.darkAt = lit; }
  burnAt(k: number, color = '#ff9238') { this.burnTo = k; this.tintTo.set(color); }
  /** Cover everything in black, 0 to 1. */
  cover(k: number, now = false) { this.blindTo = k; if (now) this.blind = k; }
  strikeMatch(at: V3 | null) { if (!at) { this.matchPower.value = 0; this.match.intensity = 0; return; } this.match.position.copy(at); this.matchFire.position.copy(at); this.matchPower.value = 2.6; this.v.sparks(at, { n: 60, color: '#ffb060', speed: 2.4, up: .7, life: .5, size: .03 }); }
  moveMatch(at: V3) { this.match.userData.to = at.clone(); }
  look(v: View, now = false) { this.view = v; if (now) { this.eye.copy(EYE[v][0]); this.at.copy(EYE[v][1]); } }
  /** Something leans in over the table, barely lit. */
  visitor(god: string | null) { if (!god) { this.remove('visitor'); this.lamp.intensity = 0; return; } this.add('visitor', god, 8.2, v3(0, 0, -7.4)); this.stand('visitor', 'Ready'); this.lamp.color.set(hueOf(god)); this.lamp.position.set(2.4, 5.4, -2.4); this.lamp.distance = 16; this.lamp.intensity = 13; }
  get candleTop() { return v3(0, this.tall + .35, 0); }
  private lit(f: Fig) { return f.key.startsWith('e') ? f.goal.length() < [4.05, 6.75, 20][Math.max(0, this.darkAt)] + .3 || !!f.rite : true; }

  private tick() {
    const real = Math.min(.1, this.clock.getDelta()); let dt = Math.min(.05, real); if (this.freeze > 0) { this.freeze -= dt; dt *= .06; } const t = this.t += dt, calm = reduced.matches; if (!calm) writhe(t);
    // candle
    this.tall += (this.tallTo - this.tall) * Math.min(1, dt * 1.6); this.burn += (this.burnTo - this.burn) * Math.min(1, dt * (this.burnTo < this.burn ? 2.2 : 3)); this.tint.value.lerp(this.tintTo, Math.min(1, dt * 1.3)); this.wax.scale.set(1.08, this.tall, 1.08); this.drips.scale.y = Math.min(1, 1.1 / this.tall); this.drips.position.y = 1 - this.drips.scale.y;
    const flick = calm ? 1 : 1 + .06 * Math.sin(t * 8.3) * Math.sin(t * 3.7) + .04 * Math.sin(t * 13.7) + (this.burn < .5 ? .25 * Math.sin(t * 23) * Math.sin(t * 5.1) : 0); this.fire.value += (this.burn * 1.15 * flick - this.fire.value) * Math.min(1, dt * 6);
    this.flame.position.set(0, this.tall * .93, 0); this.flame.visible = this.burn > .02; this.flame.scale.set(1.05 * (.5 + .5 * this.burn), 1.35 * (.35 + .65 * this.burn), 1); (this.flame.material as T.ShaderMaterial).uniforms.time.value = t; (this.matchFire.material as T.ShaderMaterial).uniforms.time.value = t * 1.6;
    const near = [18, 30, 62][Math.max(0, Math.min(2, this.darkAt))]; this.light.position.set(calm ? 0 : .05 * Math.sin(t * 5.1), this.tall + 1.25, calm ? 0 : .05 * Math.sin(t * 6.7)); this.light.color.copy(this.tint.value).lerp(new T.Color('#ffd2a0'), .45); const want = near * this.burn * flick; this.light.intensity += (want - this.light.intensity) * Math.min(1, dt * 5); this.waxMat.emissiveIntensity = .3 * this.burn;
    this.sky.intensity += ((.12 + .24 * this.burn + (this.view === 'god' ? .35 : 0)) - this.sky.intensity) * Math.min(1, dt * 3); this.back.position.set(-4, 7, this.view === 'god' || this.view === 'reveal' ? -11 : 11); this.back.intensity = (this.view === 'god' ? .9 : .62) * (.12 + .88 * Math.min(1, this.burn + this.matchPower.value * .1));
    if (this.matchPower.value > 0) { const to = this.match.userData.to as V3 | undefined; if (to) this.match.position.lerp(to, Math.min(1, dt * 2.4)); this.matchFire.position.copy(this.match.position); this.matchPower.value += (1.2 - this.matchPower.value) * Math.min(1, dt * 3); this.match.intensity = 15 * this.matchPower.value * (.9 + .12 * Math.sin(t * 17)); }
    this.rings.forEach((m, i) => { const o = this.darkAt > i ? .1 : this.darkAt === i ? .34 : .03; const q = m.material as T.MeshBasicMaterial; q.opacity += (o * this.burn - q.opacity) * Math.min(1, dt * 2); });
    // bodies
    for (const f of this.figs.values()) {
      f.o.position.x += (f.goal.x - f.o.position.x) * Math.min(1, dt * 3.4); f.o.position.z += (f.goal.z - f.o.position.z) * Math.min(1, dt * 3.4); f.o.rotation.y += Math.atan2(Math.sin(f.face - f.o.rotation.y), Math.cos(f.face - f.o.rotation.y)) * Math.min(1, dt * 5); f.o.visible = !f.hidden; f.c?.tick(dt, this.figs.size > 7);
      const seen = this.lit(f), k = seen && this.burn > .15 ? 0 : 1; f.coal += (k - f.coal) * Math.min(1, dt * 2.5); f.eyes.visible = !!f.c && f.key.startsWith('e') && !f.dying && f.coal > .03; if (f.eyes.visible) for (const e of f.eyes.children) { ((e as T.Mesh).material as T.MeshBasicMaterial).opacity = f.coal * (Math.sin(t * 1.3 + f.tall * 9) > -.97 ? 1 : 0); }
      if (f.dying) { f.dying += dt; const wait = Math.max(.4, f.lung * .85), left = (f.dying - wait) / 1.5; if (left > 0) f.c?.fade(Math.min(1, left), f.hue); if (left > 1.05) this.remove(f.key); }
    }
    for (const g of this.glowing) { const f = this.figs.get(g.on); if (!f) continue; if (g.u.value > 0 && g.u.value < 1) g.u.value = Math.min(1, g.u.value + dt * 1.8); g.m.position.set(f.o.position.x + g.i * .62, f.tall * 1.12 + .08 * Math.sin(t * 1.7 + g.i), f.o.position.z); (g.m.material as T.ShaderMaterial).uniforms.time.value += dt; }
    this.strikes = this.strikes.filter((s) => s.tick(dt)); this.v.tick(dt);
    // the eye
    const [e0, a0] = EYE[this.view], slow = Math.min(1, dt * (this.view === 'low' ? .9 : 1.7)), room = this.wide < 1.6 ? 1.6 / this.wide : 1; const e = e0.clone().sub(a0).multiplyScalar(room).add(a0); if (!calm) { e.x += .16 * Math.sin(t * .31); e.y += .08 * Math.sin(t * .43); } let look = a0.clone();
    if (this.rite) { const s = this.rite.s, f = this.figs.get(this.rite.key)!; s.tick(dt); const c = s.closeness, p = f.o.position, side = this.view === 'god' ? 1 : 1; const close = p.clone().add(p.clone().negate().setY(0).normalize().multiplyScalar(f.tall * 1.9 * side)).setY(1.5 + f.tall * .25); e.lerp(close, c * .8); look.lerp(p.clone().setY(f.tall * .52), c); if (s.shake > .001) { const n = (q: number) => Math.sin(t * 61 + q) * Math.sin(t * 37 + q * 2.3) * s.shake; e.x += n(1); e.y += n(5); } if (s.over) { s.dispose(); this.rite = null; f.rite = false; } }
    const quick = this.rite ? Math.min(1, dt * 3) : slow; this.eye.lerp(e, quick); this.at.lerp(look, quick); this.cam.position.copy(this.eye); this.cam.lookAt(this.at);
    const jolt = calm ? 0 : this.v.trauma ** 2; if (jolt > .001) { const n = (q: number) => Math.sin(t * 47 + q * 9.1) * .6 + Math.sin(t * 83 + q * 4.7) * .4; this.cam.position.add(v3(n(1), n(2), n(3)).multiplyScalar(jolt * .2)); this.cam.rotation.z += n(4) * jolt * .012; }
    if (this.cam.fov !== this.fov) { this.cam.fov = this.fov; } this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld();
    this.blind += (this.blindTo - this.blind) * Math.min(1, real * 3.2); this.r.toneMappingExposure = 1.05 * (1 - this.blind);
    this.r.shadowMap.autoUpdate = false; if (++this.frame % 2 || this.strikes.length || this.rite) this.r.shadowMap.needsUpdate = true; this.quality.drew(real, !!this.rite || this.frame < 180); if (!this.lens.draw(dt, this.v, this.cam)) this.r.render(this.scene, this.cam); this.onFrame(dt);
  }
}
