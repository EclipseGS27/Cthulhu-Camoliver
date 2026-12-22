// Concept shots for docs/GDD.md, built from the real models and UI art. Run: node tools/concepts/render.mjs
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const shot = new URLSearchParams(location.search).get('shot'), ui = document.getElementById('ui'), H = (h) => { ui.insertAdjacentHTML('beforeend', h); };
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(1920, 1080); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
document.body.prepend(r.domElement);
const s = new T.Scene(), cam = new T.PerspectiveCamera(34, 16 / 9, .1, 200), L = new GLTFLoader(), tex = new T.TextureLoader();
s.fog = new T.FogExp2('#030404', .028); s.background = new T.Color('#020303');
const load = async (n, x, z, h, clip = 'Idle', t = .4, face = null, extra = {}) => {
  const g = await L.loadAsync(`/assets/models/${n}.glb`), o = g.scene; o.position.set(x, extra.y ?? 0, z); o.scale.setScalar(h);
  o.rotation.y = face ?? Math.atan2(-x, -z); o.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; if (extra.dark) m.material.color.multiplyScalar(extra.dark); } });
  const mix = new T.AnimationMixer(o), c = g.animations.find((a) => a.name === clip); if (c) { mix.clipAction(c).play(); mix.setTime(t); } s.add(o); return o; };
const point = (c, i, x, y, z, d = 40, sh = false) => { const l = new T.PointLight(c, i, d, 1.7); l.position.set(x, y, z); if (sh) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.002; l.shadow.radius = 5; } s.add(l); return l; };
const table = async (R = 9) => { const m = await tex.loadAsync('/assets/hud/ui/table.webp'); m.colorSpace = T.SRGBColorSpace; m.repeat.set(.5625, 1); m.offset.set(.21875, 0); m.anisotropy = 8;
  const top = new T.Mesh(new T.CircleGeometry(R, 96), new T.MeshStandardMaterial({ map: m, roughness: .7, metalness: 0, color: new T.Color(2.6, 2.4, 2.1) })); top.rotation.x = -Math.PI / 2; top.receiveShadow = true; s.add(top);
  const rim = new T.Mesh(new T.CylinderGeometry(R + .25, R + .1, .6, 96, 1, true), new T.MeshStandardMaterial({ color: '#3a2c1a', metalness: .7, roughness: .45 })); rim.position.y = -.28; s.add(rim); };
const candle = (h, power = 1, x = 0, z = 0, rad = .42) => { const pts = [[0, h], [rad * .55, h - .02], [rad * .9, h + .05], [rad, h - .06], [rad * 1.02, h * .5], [rad * 1.12, .12], [rad * 1.7, .03], [rad * 2, 0]].map((p) => new T.Vector2(...p));
  const w = new T.Mesh(new T.LatheGeometry(pts, 48), new T.MeshStandardMaterial({ color: '#d9c39a', roughness: .5, emissive: '#ff8a30', emissiveIntensity: .3 * power })); w.position.set(x, 0, z); s.add(w);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, l = .3 + (i * 37 % 10) / 10 * h * .6, d = new T.Mesh(new T.CapsuleGeometry(.055, l, 4, 8), w.material); d.position.set(x + Math.cos(a) * rad, h - l / 2 - .06, z + Math.sin(a) * rad); s.add(d); }
  if (!power) return; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.filter = 'blur(5px)'; const grd = g.createLinearGradient(0, 30, 0, 230); grd.addColorStop(0, '#ff7a1a00'); grd.addColorStop(.35, '#ffb347'); grd.addColorStop(.7, '#fff2c8'); grd.addColorStop(1, '#4a6bff55'); g.fillStyle = grd; g.beginPath(); g.moveTo(64, 22); g.bezierCurveTo(76, 100, 98, 140, 92, 190); g.bezierCurveTo(86, 232, 42, 232, 36, 190); g.bezierCurveTo(30, 140, 54, 100, 64, 22); g.fill();
  const f = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, depthWrite: false, fog: false })); f.scale.set(.55, 1.1, 1); f.position.set(x, h + .5, z); s.add(f); point('#ffb066', 34 * power, x, h + 1.1, z, 30, true); };
const eyes = (x, y, z, c = '#ffcf6a', k = 1) => { for (const d of [-.13, .13]) { const e = new T.Mesh(new T.SphereGeometry(.045 * k, 10, 10), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.5), fog: false })); e.position.set(x + d * k, y, z); s.add(e); } };
const shoot = (bloom = .45) => { s.add(new T.HemisphereLight('#5a6f86', '#120a05', .35)); const c = new EffectComposer(r); c.addPass(new RenderPass(s, cam)); c.addPass(new UnrealBloomPass(new T.Vector2(1920, 1080), bloom, .7, .75)); c.addPass(new OutputPass()); c.render(); };
const glow = (c, x, y, z, w, a = .5) => { const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, c); d.addColorStop(1, '#0000'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); const m = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(k), transparent: true, opacity: a, depthWrite: false, fog: false })); m.scale.set(w, w, 1); m.position.set(x, y, z); m.renderOrder = -1; s.add(m); };
const card = (x, y, rot, o, god = false, sc = 1) => H(`<div class="card ${god ? 'god' : ''}" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg) scale(${sc})"><div class="cost">${o.c}</div><div class="sign"><img src="/assets/hud/${o.s}.png"></div><h3>${o.n}</h3><img class="art" src="/assets/hud/${o.a}.png"><p>${o.t}</p></div>`);
const at = (x, y, z) => { cam.updateMatrixWorld(); const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) * 960, (1 - v.y) * 540]; };
const intent = (p, img, n) => { const [x, y] = at(...p); H(`<div class="intent" style="left:${x}px;top:${y}px"><img src="/assets/hud/${img}.png">${n}</div>`); };

const S = {
  async table() { cam.position.set(0, 3.6, 15); cam.lookAt(0, 3.35, 0); await table(); candle(1.7, 1.25);
    await Promise.all([load('GC-Acolyte', -3.6, 1.2, 2.5, 'Idle', .3), load('YS-Acolyte', 3.6, 1.2, 2.5, 'Idle', .9), load('BG-Acolyte', -1.7, 3.6, 2.5, 'Idle', .6, 2.75),
      load('Cthulhu', -7, -9, 8, 'Idle', .4, .4), load('Hastur', 7.2, -9, 8, 'Idle', .4, -.45), load('ShubNiggurath', 0, -11, 8, 'Idle', .4, 0)]);
    glow('#1c5a48', -8, 6, -16, 20, .5); glow('#6b1a12', 0, 6, -18, 18, .55); glow('#6b4a12', 9, 6, -16, 20, .5);
    point('#7dffd0', 90, -11, 9, -4, 22); point('#ffd27a', 90, 11, 9, -4, 22); point('#ff8a70', 110, 0, 9, -5, 20);
    shoot(.4); H('<div class="vig"></div>'); },
  async fight() { cam.position.set(0, 7.6, 15); cam.lookAt(0, .75, .6); await table(); candle(1.35, 1.15);
    await Promise.all([load('GC-Acolyte', -3.7, 2.6, 2.1, 'Idle', .3, -2.55), load('BG-Acolyte', 0, 3.1, 2.1, 'Attack', .8, 3.14), load('YS-Acolyte', 3.7, 2.6, 2.1, 'Idle', .9, 2.55),
      load('Ghoul', -4.6, -2.2, 2.4, 'Attack', .5, .3), load('DarkYoung', -.9, -3.2, 3.1, 'Idle', .5, 0), load('Undead', 3.6, -2.8, 2.2, 'Idle', .5, -.4), load('Fungi', 6.6, -1.2, 2.2, 'Idle', .8, -.9, { dark: .08 })]);
    point('#ff3a1a', 20, 0, 4, -7, 14); point('#2f7d62', 14, -8, 4, 0, 14); eyes(-7.2, 2, -5.2); eyes(6.4, 1.5, -.4, '#ff8a7a');
    shoot(.35); H('<div class="vig"></div>');
    intent([-4.6, 3, -2.2], 'claw', 7); intent([.75, 3, -3.2], 'heart', '12'); intent([3.6, 2.9, -2.8], 'pain', '4×2'); intent([6.6, 2.7, -1.2], 'cult', '?');
    H(`<img src="/assets/hud/ui/altar.webp" style="left:610px;top:6px;width:700px"><div style="left:744px;top:90px;width:170px;height:19px;background:linear-gradient(#ffe9b0,#ff9d45 45%,#8a3a10);box-shadow:0 0 16px #ff9d4588"></div><div style="left:760px;top:140px;width:400px;text-align:center;font:26px Fell;text-shadow:0 0 6px #000">14 of 36 wax</div>`);
    [['GC', 'George', '31 / 40', 24, 24], ['BG', 'Bram', '18 / 40', 24, 124], ['YS', 'Ines', '40 / 40', 24, 224]].forEach(([f, n, h, x, y]) => H(`<div class="plate" style="left:${x}px;top:${y}px;width:330px;height:94px"><img src="/assets/hud/${f}.png"><div><b>${n}</b><span>${h}</span></div></div>`));
    H(`<div style="right:24px;top:24px;width:330px;height:150px;background:url(/assets/hud/ui/parchment.webp) center/100% 100%;transform:none;color:#2b1d10;padding:26px 34px;font:18px/1.25 Ale"><b style="font:400 22px Fell">Chorus 2 of 3</b><br>George and Bram played Blade. One more Blade and all three strike again.</div>`);
    const C = [{ n: 'Knife in the Dark', c: 1, s: 'claw', a: 'BloodSacrifice', t: 'Deal 6. Deal 6 more if it is targeting a friend.' }, { n: 'Shield a Friend', c: 1, s: 'miss', a: 'miss', t: 'Give a friend 8 Guard.' }, { n: 'Low Tide', c: 2, s: 'book', a: 'wave', t: 'Push every enemy at the Edge back into the Dark.' }, { n: 'Borrowed Heart', c: 0, s: 'heart', a: 'Necrophagy', t: 'Lose 3 Vigor. A friend gains 1 Nerve.' }, { n: 'Drowned Hymn', c: 1, s: 'book', a: 'shell', t: 'Draw 1. Next Chorus counts double.' }];
    C.forEach((c, i) => card(462 + i * 196, 786 + Math.abs(i - 2) * 16, (i - 2) * 3, c)); H(`<div class="btn" style="right:40px;bottom:40px;width:240px;height:92px">Ready</div><div class="fell" style="left:60px;bottom:60px;font-size:34px;display:flex;align-items:center;gap:12px"><img src="/assets/hud/power.png" height="90">2 / 3 Nerve</div>`); },
  async whisper() { cam.position.set(0, 2.6, 9.5); cam.lookAt(0, 2.9, 0); await load('KingInYellow', -3.2, -1, 5.4, 'Idle', .5, .42); await load('YS-Acolyte', -5.3, 3, 1.9, 'Idle', .4, 2.4); glow('#6b4a12', -3, 4, -4, 13, .6); point('#ffe6c4', 46, -6, 6, 3.4); point('#ffb21a', 40, 1, 6, -4); point('#ffcf7a', 16, -4.7, 1.3, 3.6, 8); point('#7a2a10', 40, 0, 7, -5);
    shoot(.4); H('<div class="vig"></div>');
    H(`<div style="left:940px;top:120px;width:640px;height:840px;background:url(/assets/hud/ui/vellum.webp) center/100% 100%;color:#2b1d10;padding:96px 84px;text-align:center"><h2 style="font-size:46px;line-height:1.05">Only you can hear this</h2><img src="/assets/hud/ui/divider.webp" style="width:420px;margin:14px 0 18px"><p style="font:italic 28px/1.35 Ale">“Bram has taken two gifts from me tonight. Will you be the only one who stayed poor?”</p><img src="/assets/hud/YS.png" style="height:120px;margin:22px 0 6px"><p style="font:23px/1.3 Ale"><b>The Pallid Mask</b><br>Your first card each fight is free.</p></div>
    <div class="btn red" style="left:1000px;top:856px;width:250px;height:96px">Take it</div><div class="btn" style="left:1270px;top:856px;width:250px;height:96px">Refuse<br></div><div style="left:1000px;top:968px;width:520px;text-align:center;font:20px Ale;color:#cbb98f">Refusing gives all three of you 1 Light</div>`); },
  async reveal() { cam.position.set(-1.2, 1.7, 11.6); cam.lookAt(.5, 3.7, 0); await table(); candle(.32, 0, 0, 1.2);
    await Promise.all([load('BG-HighPriest', -2.7, 4.3, 1.9, 'Hurt', .25, 2.75), load('GC-HighPriest', 2.6, 4.6, 1.9, 'Idle', .4, 3.5), load('Hastur', .6, -3.2, 8.4, 'Attack', .75, 0)]);
    glow('#a8721a', .6, 5, -9, 19, .75); point('#ffe6c4', 150, -5, 7, 4.5, 40, true); point('#ff9a50', 40, 6, 2, 2); point('#ffd27a', 120, 3, 9, -8); point('#6f8cff', 40, 8, 6, 3); point('#ffcf7a', 14, 0, 1.4, 5.4, 9);
    shoot(.55); H('<div class="vig"></div>'); },
  async cards() { r.domElement.style.display = 'none'; document.body.style.background = 'linear-gradient(#0009,#0009),url(/assets/hud/ui/table.webp) center/cover'; document.body.style.height = '980px';
    const P = [[{ n: 'Shield a Friend', c: 1, s: 'miss', a: 'miss', t: 'Give a friend 8 Guard.' }, { n: 'Hold Them Still', c: 1, s: 'capture', a: 'capture', t: 'That human cannot Guard this round.' }], [{ n: 'Low Tide', c: 2, s: 'book', a: 'wave', t: 'Push every enemy at the Edge into the Dark.' }, { n: 'High Tide', c: 2, s: 'Submerge', a: 'Submerge', t: 'Everyone is at the Edge. Deal 9 to each.' }], [{ n: 'Borrowed Heart', c: 0, s: 'heart', a: 'heart', t: 'Lose 3 Vigor. A friend gains 1 Nerve.' }, { n: 'Kept Heart', c: 0, s: 'Necrophagy', a: 'Necrophagy', t: 'Steal 1 Nerve from the last friend you helped.' }], [{ n: 'Read the Stars', c: 1, s: 'book', a: 'ThirdEye', t: 'Show every hidden intent this round.' }, { n: 'I Know Your Hand', c: 1, s: 'sign', a: 'Madness', t: 'See one human’s hand. Burn a card from it.' }]];
    H('<div class="fell" style="left:60px;top:176px;width:150px;font-size:34px;line-height:1.1">What you draft</div><div class="fell" style="left:60px;top:650px;width:170px;font-size:34px;line-height:1.1;color:#e0614f">What your friends fight</div>');
    P.forEach(([a, b], i) => { card(300 + i * 390, 90, 0, a, false, 1.15); card(300 + i * 390, 560, 0, b, true, 1.15); H(`<img src="/assets/hud/move.png" style="left:${393 + i * 390}px;top:468px;width:52px;transform:rotate(135deg)">`); }); },
};
try { await document.fonts.ready; await S[shot](); await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await Promise.all([...document.fonts].map((f) => f.load())); } catch (e) { console.error(e); }
window.done = true;
