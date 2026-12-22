// The rules of a fight. Everything here changes a Run and reports what happened as events; nothing here knows about screens.
import { CARDS, GOD, INNER, OUTER, SHARED, OWN, START, SIGNS, SCARS, def, isScar, numbers, type Card, type Cult, type Enemy, type Ev, type Laid, type Plan, type Run, type Seat, type Sign, type Villain } from './state.ts';

let out: Ev[] = [];
export const take = () => { const e = out; out = []; return e; };
export const emit = (r: Run, e: Ev) => { if (!r.quiet) out.push(e); };
export const rnd = (r: Run) => { let t = (r.rng = (r.rng + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; };
export const pick = <T>(r: Run, a: T[]) => a[Math.floor(rnd(r) * a.length)];
export const shuffle = <T>(r: Run, a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(r) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const card = (r: Run, id: string, ink: [boolean, boolean] = [false, false]): Card => ({ uid: r.uid++, id, ink });
export const clue = (r: Run, seat: number, text: string) => { if (r.quiet) return; const s = r.seats[seat]; if (!r.clues.some((c) => c.seat === seat && c.text === text)) r.clues.push({ seat, text, when: r.finale ? 'the finale' : `fight ${r.fight}, ${r.round ? `round ${r.round}` : 'before the first round'}` }); void s; };

// ---------------------------------------------------------------- who and where
export const humans = (r: Run) => r.seats.filter((s) => !s.turned);
export const standing = (r: Run) => humans(r).filter((s) => !s.fading);
export const friends = (r: Run, s: Seat) => humans(r).filter((x) => x !== s);
export const live = (r: Run) => r.enemies.filter((e) => e.hp > 0);
export const boss = (r: Run) => r.enemies.find((e) => e.villain);
export const enemy = (r: Run, id: number) => r.enemies.find((e) => e.id === id && e.hp > 0);
/** Rings the candle no longer reaches: 2 is the outer ring, 1 the Edge, 0 always lit. */
export const dark = (r: Run, ring: number) => { const k = ring - r.lit; return k >= 2 ? r.wax <= OUTER : k === 1 ? r.wax <= INNER : false; };
export const hidden = (r: Run, e: Enemy, s?: Seat) => !r.revealed && !(s && s.gifts.includes('Borrowed Eyes')) && (e.villain ? !e.villain.open && !e.villain.shown : dark(r, e.ring));
export const reach = (r: Run, s: Seat, e: Enemy, id?: string) => e.hp > 0 && (!dark(r, 2) || e.ring < 2 || id === 'harpoon' || !!e.villain) && (s.now.only < 0 || s.now.only === e.id || !enemy(r, s.now.only));
const weakest = (l: Seat[]) => l.filter((s) => !s.fading).sort((a, b) => a.hp - b.hp)[0];
const spike = (r: Run) => (r.finale && r.round >= 8 ? 2 ** (r.round - 7) : 1);
const report = (r: Run, t: 'heal' | 'guard' | 'lose', x: Seat | Enemy, n: number) => emit(r, { t, on: x.id, seat: 'cult' in x, n, hp: x.hp, guard: x.guard });

// ---------------------------------------------------------------- the things that can happen to people
export function guard(r: Run, s: Seat, n: number) { if (s.fading || s.lost || s.now.noGuard || n <= 0) return; s.guard += n; report(r, 'guard', s, n); }
export function lose(r: Run, s: Seat, n: number) { if (s.fading) return; s.hp -= Math.min(n, s.hp - 1); s.hurt += n; report(r, 'lose', s, n); }
export function help(r: Run, s: Seat, f: Seat, n = 1) { if (s === f) return; s.healed[f.id] += n; s.helped++; s.lastHelped = f.id; const k = s.hand.findIndex((c) => c.id === 'scar:Shaking Hands'); if (k >= 0) { s.burned.push(...s.hand.splice(k, 1)); s.tax = 0; emit(r, { t: 'note', text: 'Your hands are steady again', seat: s.id }); } }
export function heal(r: Run, by: Seat | null, f: Seat, n: number) {
  if (f.fading || f.lost) return; const top = f.max + (by?.rite === 'Thick Milk' && by !== f ? 6 : 0), got = Math.max(0, Math.min(n, top - f.hp)); f.hp += got; report(r, 'heal', f, got);
  if (by && by !== f) { help(r, by, f, got); if (by.rite === 'Red Thread' && !by.fading) { const g = Math.min(2, by.max - by.hp); if (g > 0) { by.hp += g; report(r, 'heal', by, g); } } }
}
export function draw(r: Run, s: Seat, n: number) {
  for (let i = 0; i < n; i++) {
    if (!s.draw.length) { s.draw = shuffle(r, s.discard); s.discard = []; } const c = s.draw.pop(); if (!c) return; if (s.hand.length >= 9) { s.discard.push(c); continue; }
    s.hand.push(c); if (c.id === 'scar:Shaking Hands' && !s.plays) s.tax = 1;
  }
  if (s.hand.some((c) => c.id === 'scar:Missing Finger')) while (s.hand.length > 6) { const k = s.hand.findIndex((c) => !isScar(c)); s.discard.push(...s.hand.splice(k, 1)); }
}
export function moveSeat(r: Run, s: Seat, ring: number) { ring = Math.max(0, Math.min(1, ring)); if (s.ring === ring || s.lost) return; s.ring = ring; emit(r, { t: 'move', on: s.id, seat: true, ring }); }
export function moveEnemy(r: Run, e: Enemy, ring: number, pushed = false) {
  ring = Math.max(0, Math.min(e.villain ? 1 : 2, ring)); if (e.ring === ring || e.hp <= 0) return; const from = e.ring; e.ring = ring; emit(r, { t: 'move', on: e.id, seat: false, ring });
  if (pushed && ring === 2 && from < 2) { e.plan = { kind: 'walk', n: 0, target: -1, note: 'Finding its way back' }; if (e.grab >= 0) e.grab = -1; }
  for (const s of standing(r)) if (s.rite === 'Salt Skin' && !s.watched) { s.watched = true; guard(r, s, 3); }
}
export function fall(r: Run, s: Seat) {
  if (s.gifts.includes('A Second Heart') && !s.heart) { s.heart = true; s.hp = 10; clue(r, s.id, 'should have been Fading, and was not'); emit(r, { t: 'rise', on: s.id, seat: true }); report(r, 'heal', s, 10); return; }
  s.hp = 0; s.fading = true; s.guard = 0; s.bleed = 0; emit(r, { t: 'fall', on: s.id });
}
/** Something hurts a person. */
export function hitSeat(r: Run, src: Enemy | null, s: Seat, n: number, by: string, pierce = false) {
  if (s.fading || s.lost || s.turned) return 0;
  if (src?.shaken) { n = Math.max(0, n - src.shaken); src.shaken = 0; } if (src?.villain && src.ring === 1) n -= 3;
  if (s.exposed > 0) { s.exposed--; n = Math.floor(n * 1.5); } n = Math.max(1, n) * spike(r); if (s.gifts.includes('The Good Chair') && n > 9) { n = 9; clue(r, s.id, 'was hit hard, and it barely showed'); }
  const had = s.guard, blocked = pierce ? 0 : Math.min(s.guard, n), dmg = Math.min(s.hp, n - blocked); s.guard -= blocked; s.hp -= dmg; s.hurt += dmg;
  emit(r, { t: 'hit', who: src?.id ?? -1, on: s.id, seat: true, n: dmg, blocked, hp: s.hp, guard: s.guard, by });
  if (had && !s.guard && s.warm) { draw(r, s, s.warm); s.warm = 0; }
  if (s.hp <= 0) fall(r, s); return dmg;
}
/** A person hurts something. single: aimed at one body, so distance matters. */
export function hitEnemy(r: Run, s: Seat, e: Enemy, n: number, o: { single?: boolean; plain?: boolean } = {}) {
  if (e.hp <= 0) return 0; const single = o.single ?? true;
  if (!o.plain) { if (s.gifts.includes('Salt in the Blood')) { n += 2; clue(r, s.id, 'hit for 2 more than the card says'); } if (s.hand.some((c) => c.id === 'scar:Missing Finger')) n++; }
  if (single && (e.ring > 0 || s.ring > 0) && s.rite !== 'Undercurrent') n -= 3; if (s.shaken) { n -= s.shaken; s.shaken = 0; } if (e.exposed > 0) { e.exposed--; n = Math.floor(n * 1.5); } n = Math.max(1, n) * spike(r);
  const v = e.villain; if (v && v.decoy > 0) { const t = Math.min(v.decoy, n), f = r.seats[v.decoyOn]; v.decoy -= t; n -= t; if (f) hitSeat(r, null, f, t, 'Understudy'); if (n <= 0) return 0; }
  const first = !e.hitBy.length, blocked = Math.min(e.guard, n), dmg = Math.min(e.hp, n - blocked); e.guard -= blocked; e.hp -= dmg; if (!e.hitBy.includes(s.id)) e.hitBy.push(s.id); if (!e.everHit.includes(s.id)) e.everHit.push(s.id);
  emit(r, { t: 'hit', who: s.id, on: e.id, seat: false, n: dmg, blocked, hp: e.hp, guard: e.guard, by: '' }); s.blade = { dmg: s.blade.dmg + dmg + blocked, on: e.id };
  if (e.grab >= 0 && e.grab !== s.id) { e.grip -= dmg; if (e.grip <= 0) { emit(r, { t: 'note', text: `${r.seats[e.grab].name} is free` }); e.grab = -1; e.plan = { kind: 'none', n: 0, target: -1, note: 'Off balance' }; } }
  if (e.kind === 'Starspawn' && first && dmg > 0 && single) hitSeat(r, null, s, Math.min(dmg, 10), 'Starspawn');
  if (s.gifts.includes('Good Teeth') && dmg >= 8 && s.hp < s.max && !s.fading) { s.hp = Math.min(s.max, s.hp + 2); report(r, 'heal', s, 2); clue(r, s.id, 'gained Vigor out of nowhere after a hit'); }
  for (const f of friends(r, s)) if (f.rite === 'Good Reviews' && !f.fading && e.hitBy.includes(f.id)) { guard(r, f, 2); guard(r, s, 2); }
  if (e.hp <= 0) kill(r, e); return dmg;
}
function kill(r: Run, e: Enemy) {
  if (e.kind === 'Undead' && !e.risen && e.everHit.length < 2) { e.risen = true; e.hp = Math.ceil(e.max / 2); e.guard = 0; e.plan = { kind: 'none', n: 0, target: -1, note: 'Getting up again' }; emit(r, { t: 'rise', on: e.id, seat: false }); return; }
  emit(r, { t: 'die', on: e.id }); if (e.villain) for (const y of live(r)) { y.hp = 0; emit(r, { t: 'die', on: y.id }); }
}
export function spawn(r: Run, kind: string, ring: number, hp?: number, young = false): Enemy {
  const k = KINDS[kind], h = hp ?? k?.hp ?? 10, e: Enemy = { id: 100 + r.uid++, kind, name: k?.name ?? kind, hp: h, max: h, guard: 0, keep: false, ring, plan: { kind: 'none', n: 0, target: -1 }, bleed: 0, exposed: 0, shaken: 0, hitBy: [], everHit: [], risen: false, grab: -1, grip: 0, young };
  r.enemies.push(e); emit(r, { t: 'spawn', id: e.id }); return e;
}

// ---------------------------------------------------------------- monsters
export const KINDS: Record<string, { name: string; model: string; hp: number; dmg: number; tall: number; trick: string }> = {
  DeepOne: { name: 'Deep One', model: 'DeepOne', hp: 24, dmg: 7, tall: 1.75, trick: 'Hits 2 harder for each other Deep One in its ring.' },
  Ghoul: { name: 'Ghoul', model: 'Ghoul', hp: 28, dmg: 8, tall: 1.6, trick: 'Heals fully if anyone is Fading.' },
  Undead: { name: 'Undead', model: 'Undead', hp: 25, dmg: 9, tall: 1.75, trick: 'Gets up again, unless two of you have hit it.' },
  Byakhee: { name: 'Byakhee', model: 'Byakhee', hp: 30, dmg: 9, tall: 1.9, trick: 'Attacks whoever has the most Guard.' },
  Shoggoth: { name: 'Shoggoth', model: 'Shoggoth', hp: 96, dmg: 13, tall: 2.6, trick: 'Swallows the last card played and uses it next round.' },
  Starspawn: { name: 'Starspawn', model: 'Starspawn', hp: 86, dmg: 14, tall: 2.9, trick: 'Whoever hits it first each round takes the damage back, up to 10.' },
  DarkYoung: { name: 'Dark Young', model: 'DarkYoung', hp: 90, dmg: 10, tall: 2.8, trick: 'Grabs one of you. Only the other two can break its grip.' },
};
const YOUNG = { Ghoul: { hp: 6, dmg: 3 }, DarkYoung: { hp: 14, dmg: 7 } } as Record<string, { hp: number; dmg: number }>;
/** Whom a monster goes for. Quiet Shoes puts you last. */
function victim(r: Run, e: Enemy) {
  let l = standing(r); if (!l.length) return -1; const loud = l.filter((s) => !s.gifts.includes('Quiet Shoes')); if (loud.length) l = loud;
  if (e.kind === 'Byakhee') { const top = Math.max(...l.map((s) => s.guard)); l = l.filter((s) => s.guard === top); } return pick(r, l).id;
}
/** Monsters hit this much harder than the numbers beside their names. */
export const HEAT = { dmg: 1.45 };
export function planFor(r: Run, e: Enemy): Plan { const p = plan(r, e); if (!e.young && (p.kind === 'hit' || p.kind === 'all' || p.kind === 'grab')) p.n = Math.round(p.n * HEAT.dmg); return p; }
function plan(r: Run, e: Enemy): Plan {
  if (e.young) { const y = YOUNG[e.kind]; return { kind: 'hit', n: y.dmg + (boss(r)?.villain?.young ?? 0), target: victim(r, e) }; }
  const k = KINDS[e.kind], t = victim(r, e), hit = (n: number, note?: string): Plan => ({ kind: 'hit', n, target: t, note }), beat = r.round % 3;
  switch (e.kind) {
    case 'DeepOne': return beat === 0 && e.id % 2 ? { kind: 'guard', n: 6, target: -1 } : hit(k.dmg + 2 * live(r).filter((x) => x !== e && x.kind === 'DeepOne' && x.ring === e.ring).length);
    case 'Undead': return hit(k.dmg); case 'Ghoul': return hit(k.dmg + (beat === 0 ? 3 : 0)); case 'Byakhee': return hit(k.dmg + (beat === 2 ? 3 : 0));
    case 'Shoggoth': { const a = e.ate; return a === 'Ward' ? { kind: 'guard', n: 14, target: -1, note: 'Using your Ward' } : a === 'Chant' ? { kind: 'all', n: 7, target: -1, note: 'Using your Chant' } : a === 'Blood' ? { kind: 'heal', n: 14, target: -1, note: 'Using your Blood' } : a === 'Blade' ? hit(k.dmg + 5, 'Using your Blade') : hit(k.dmg); }
    case 'Starspawn': return beat === 0 ? { kind: 'all', n: 8, target: -1 } : hit(k.dmg);
    case 'DarkYoung': return e.grab >= 0 ? { kind: 'hit', n: 8, target: e.grab, note: 'Squeezing' } : beat === 2 ? { kind: 'all', n: 6, target: -1 } : { kind: 'grab', n: 6, target: t, note: 'Reaching for someone' };
  } return hit(8);
}

// ---------------------------------------------------------------- the human face of every card
type HC = { r: Run; s: Seat; e?: Enemy; f?: Seat; v: number[]; ink: boolean; hit: (n: number, e?: Enemy, single?: boolean) => void };
export type Aim = 'enemy' | 'friend' | 'none';
const H: Record<string, { to: Aim; go: (c: HC) => void }> = {
  strike: { to: 'enemy', go: (c) => c.hit(c.v[0]) }, guard: { to: 'none', go: (c) => guard(c.r, c.s, c.v[0]) },
  'shield-a-friend': { to: 'friend', go: (c) => { guard(c.r, c.f!, c.v[0]); help(c.r, c.s, c.f!, 4); } },
  'knife-in-the-dark': { to: 'enemy', go: (c) => { const t = c.e!.plan.target; c.hit(c.v[0] + (t >= 0 && t !== c.s.id && c.e!.plan.kind !== 'cards' ? c.v[1] : 0)); } },
  'borrowed-heart': { to: 'friend', go: (c) => { lose(c.r, c.s, c.v[0]); c.f!.nerve += c.v[1]; help(c.r, c.s, c.f!, 3); } },
  'read-the-stars': { to: 'none', go: (c) => { c.r.revealed = true; emit(c.r, { t: 'plans' }); if (c.ink) draw(c.r, c.s, 1); } },
  'stand-together': { to: 'none', go: (c) => { for (const x of c.r.apart ? [c.s] : humans(c.r)) { guard(c.r, x, c.v[0]); help(c.r, c.s, x, 2); } } },
  'last-match': { to: 'none', go: (c) => { c.r.lit = 1; emit(c.r, { t: 'plans' }); if (c.ink) draw(c.r, c.s, 1); } },
  'look-at-me': { to: 'enemy', go: (c) => { const p = c.e!.plan; if (p.kind === 'hit' || p.kind === 'grab') { if (p.target >= 0) help(c.r, c.s, c.r.seats[p.target], 3); p.target = c.s.id; } else if (c.e!.villain) for (const l of c.e!.villain.laid) l.target = c.s.id; guard(c.r, c.s, c.v[0]); } },
  'together-now': { to: 'enemy', go: (c) => { c.hit(c.v[0]); const f = friends(c.r, c.s).find((x) => !x.fading); if (f && c.e!.hp > 0) hitEnemy(c.r, f, c.e!, c.v[1]); } },
  'bind-the-wound': { to: 'friend', go: (c) => heal(c.r, c.s, c.f!, c.v[0]) },
  'finish-it': { to: 'enemy', go: (c) => { c.hit(c.v[0]); if (c.e!.hp <= 0) for (const x of standing(c.r)) draw(c.r, x, 1); } },
  'break-its-balance': { to: 'enemy', go: (c) => { c.hit(c.v[0]); const e = c.e!; if (e.hp <= 0) return; if (e.villain) { const l = e.villain.laid.pop(); if (l) { e.villain.discard.push(l.card); emit(c.r, { t: 'note', text: `${e.name} drops a card` }); } } else e.plan = { kind: 'none', n: 0, target: -1, note: 'Off balance' }; emit(c.r, { t: 'plans' }); } },
  'whispered-plan': { to: 'friend', go: (c) => { draw(c.r, c.f!, c.v[0]); help(c.r, c.s, c.f!, 3); } },
  'all-or-nothing': { to: 'enemy', go: (c) => { c.hit(c.v[0]); c.s.guard = 0; report(c.r, 'guard', c.s, 0); } },
  'blood-oath': { to: 'none', go: (c) => { for (const x of standing(c.r)) { lose(c.r, x, c.v[0]); x.nerve += c.v[1]; } } },
  'hook-and-line': { to: 'enemy', go: (c) => { c.hit(c.v[0]); moveEnemy(c.r, c.e!, c.e!.ring - 1); } },
  'sea-legs': { to: 'none', go: (c) => { guard(c.r, c.s, c.v[0]); moveSeat(c.r, c.s, 0); } },
  'low-tide': { to: 'none', go: (c) => { for (const e of live(c.r)) if (e.ring === 1) moveEnemy(c.r, e, 2, true); emit(c.r, { t: 'plans' }); if (c.ink) draw(c.r, c.s, 1); } },
  'drowned-hymn': { to: 'none', go: (c) => { draw(c.r, c.s, 1); c.r.mult = c.ink ? 3 : 2; } },
  'break-like-a-wave': { to: 'enemy', go: (c) => { const ring = c.e!.ring; for (const e of live(c.r)) if (e.ring === ring) c.hit(c.v[0], e, false); } },
  harpoon: { to: 'enemy', go: (c) => c.hit(c.v[0]) },
  'hold-your-breath': { to: 'none', go: (c) => { guard(c.r, c.s, c.v[0]); if (c.s.ring === 1) for (const x of humans(c.r)) guard(c.r, x, c.v[1]); } },
  'brackish-blood': { to: 'friend', go: (c) => { lose(c.r, c.s, c.v[0]); heal(c.r, c.s, c.f!, c.v[1]); } },
  'r-lyeh-rises': { to: 'none', go: (c) => { for (const e of live(c.r)) c.hit(c.v[0] * (e.ring === 2 ? 2 : 1), e, false); } },
  'milk-and-honey': { to: 'none', go: (c) => { for (const x of c.r.apart ? [c.s] : humans(c.r)) heal(c.r, c.s, x, c.v[0]); } },
  'thorn-whip': { to: 'enemy', go: (c) => { c.hit(c.v[0]); c.e!.bleed += c.v[1]; } },
  'open-vein': { to: 'none', go: (c) => { lose(c.r, c.s, c.v[0]); c.s.nerve += c.v[1]; } },
  'bark-skin': { to: 'none', go: (c) => guard(c.r, c.s, c.v[0] + (c.s.hurt ? c.v[1] : 0)) },
  'nurse-the-weak': { to: 'none', go: (c) => { const f = weakest(friends(c.r, c.s)); if (f) heal(c.r, c.s, f, c.v[0]); } },
  gore: { to: 'enemy', go: (c) => c.hit(c.v[0] + (c.e!.bleed ? c.v[1] : 0)) },
  'rut-and-rage': { to: 'enemy', go: (c) => { lose(c.r, c.s, c.v[0]); c.hit(c.v[1]); } },
  'call-the-herd': { to: 'none', go: (c) => { for (const x of c.r.apart ? [c.s] : standing(c.r)) { draw(c.r, x, c.v[0]); help(c.r, c.s, x, 1); } } },
  'tooth-and-nail': { to: 'enemy', go: (c) => c.hit(Math.max(1, c.v[0] * Math.floor((c.s.max - c.s.hp) / 5))) },
  'dress-rehearsal': { to: 'enemy', go: (c) => { c.hit(c.v[0]); c.r.later.push({ at: c.r.round + 1, kind: 'strike', n: c.v[1], who: c.s.id, on: c.e!.id }); } },
  'behind-the-curtain': { to: 'friend', go: (c) => { guard(c.r, c.s, c.v[0]); c.r.later.push({ at: c.r.round + 1, kind: 'guard', n: c.v[1], who: c.s.id, on: c.f!.id }); help(c.r, c.s, c.f!, 3); } },
  'pin-the-mask': { to: 'enemy', go: (c) => { c.hit(c.v[0]); c.e!.exposed += c.v[1]; } },
  'second-act': { to: 'enemy', go: (c) => c.hit(c.v[0] + (c.s.heldLast ? c.v[1] : 0)) },
  'stage-blood': { to: 'none', go: (c) => { heal(c.r, c.s, c.s, c.v[0]); c.r.later.push({ at: c.r.round + 1, kind: 'heal', n: c.v[1], who: c.s.id, on: c.s.id }); } },
  'full-house': { to: 'none', go: (c) => c.r.later.push({ at: c.r.round + 1, kind: 'allguard', n: c.v[0], who: c.s.id, on: -1 }) },
  understudy: { to: 'friend', go: (c) => { guard(c.r, c.f!, c.v[0]); c.f!.warm = c.v[1]; help(c.r, c.s, c.f!, 3); } },
  'closing-night': { to: 'enemy', go: (c) => c.hit(Math.max(1, c.v[0] * c.s.heldFight)) },
};

// ---------------------------------------------------------------- the god face. A god's cards turn over after the humans have played, so "this round" lasts through their next turn
type GC = { r: Run; e: Enemy; x: Villain; t: Seat; v: number[]; ink: boolean; hit: (n: number, s?: Seat, pierce?: boolean) => void; all: (n: number) => void; gain: (n: number, keep?: boolean) => void; mend: (n: number) => void };
const youngOf = (r: Run) => live(r).filter((e) => e.young).length;
export const favourite = (r: Run, x: Villain) => { const l = standing(r); if (!l.length) return -1; const me = x.seat; return [...l].sort((a, b) => (me === undefined ? b.hp - a.hp : r.seats[me].healed[b.id] - r.seats[me].healed[a.id]))[0].id; };
const ghoul = (r: Run, kind = 'Ghoul') => { if (youngOf(r) < 5) { const y = spawn(r, kind, 0, YOUNG[kind].hp, true); y.plan = { kind: 'none', n: 0, target: -1, note: 'Just born' }; } };
const G: Record<string, { to: 'human' | 'none'; go: (c: GC) => void }> = {
  strike: { to: 'human', go: (c) => c.hit(c.v[0]) }, guard: { to: 'none', go: (c) => c.gain(c.v[0], true) },
  'shield-a-friend': { to: 'human', go: (c) => { c.t.next.noGuard = true; if (c.ink) c.hit(c.v[0]); } },
  'knife-in-the-dark': { to: 'human', go: (c) => c.hit(c.v[0] + (favourite(c.r, c.x) === c.t.id ? c.v[1] : 0)) },
  'borrowed-heart': { to: 'none', go: (c) => { const k = c.x.seat === undefined ? c.t.id : c.r.seats[c.x.seat].lastHelped, f = c.r.seats[k] && !c.r.seats[k].turned ? c.r.seats[k] : c.t; f.next.nerve -= c.v[0]; c.x.more += c.v[0]; } },
  'read-the-stars': { to: 'human', go: (c) => { c.t.next.burn += c.v[0]; } },
  'stand-together': { to: 'none', go: (c) => { c.r.apart = 2; if (c.ink) c.all(c.v[0]); } },
  'last-match': { to: 'none', go: (c) => { c.x.hide = c.v[0]; } },
  'look-at-me': { to: 'human', go: (c) => { c.t.next.only = c.e.id; c.gain(c.v[0]); } },
  'together-now': { to: 'human', go: (c) => { c.hit(c.v[0]); const o = standing(c.r).find((s) => s !== c.t); if (o) c.hit(c.v[1], o); } },
  'bind-the-wound': { to: 'human', go: (c) => { if (!c.t.fading) c.t.bleed += c.v[0]; } },
  'finish-it': { to: 'human', go: (c) => { if (c.t.fading) { c.t.lost = true; emit(c.r, { t: 'note', text: `${c.t.name} cannot be brought back` }); } else c.hit(c.v[0]); } },
  'break-its-balance': { to: 'human', go: (c) => { c.hit(c.v[0]); c.t.next.nerve -= 1; } },
  'whispered-plan': { to: 'none', go: (c) => { c.x.extraDraw += c.v[0]; } },
  'all-or-nothing': { to: 'none', go: (c) => c.all(c.v[0]) },
  'blood-oath': { to: 'none', go: (c) => { c.e.hp = Math.max(1, c.e.hp - c.v[0]); report(c.r, 'lose', c.e, c.v[0]); c.x.more += c.v[1]; } },
  'hook-and-line': { to: 'human', go: (c) => { c.hit(c.v[0]); moveSeat(c.r, c.t, 1); } },
  'sea-legs': { to: 'human', go: (c) => { c.gain(c.v[0]); moveSeat(c.r, c.t, 1); } },
  'low-tide': { to: 'none', go: (c) => { for (const s of humans(c.r)) moveSeat(c.r, s, 1); c.all(c.v[0]); } },
  'drowned-hymn': { to: 'none', go: (c) => { c.r.stolen = true; if (c.ink) c.x.extraDraw++; } },
  'break-like-a-wave': { to: 'none', go: (c) => { c.all(c.v[0]); for (const s of standing(c.r)) moveSeat(c.r, s, 1); } },
  harpoon: { to: 'human', go: (c) => c.hit(c.v[0], undefined, true) },
  'hold-your-breath': { to: 'human', go: (c) => { c.t.next.draw -= c.v[0]; c.gain(c.v[1]); } },
  'brackish-blood': { to: 'none', go: (c) => { for (const s of standing(c.r)) s.bleed += c.v[0]; } },
  'r-lyeh-rises': { to: 'none', go: (c) => c.all(c.v[0]) },
  'milk-and-honey': { to: 'none', go: (c) => c.mend(c.v[0] * youngOf(c.r)) },
  'thorn-whip': { to: 'human', go: (c) => { c.hit(c.v[0]); ghoul(c.r); } },
  'open-vein': { to: 'human', go: (c) => { if (!c.t.fading) c.t.bleed += c.v[0]; } },
  'bark-skin': { to: 'none', go: (c) => c.gain(c.v[0] + c.v[1] * youngOf(c.r)) },
  'nurse-the-weak': { to: 'none', go: (c) => { const w = weakest(humans(c.r)); if (w) c.hit(c.v[0], w); } },
  gore: { to: 'human', go: (c) => { const b = c.t.bleed; c.hit(c.v[0]); if (b) c.mend(c.v[1]); } },
  'rut-and-rage': { to: 'human', go: (c) => { c.e.hp = Math.max(1, c.e.hp - c.v[0]); report(c.r, 'lose', c.e, c.v[0]); c.hit(c.v[1]); } },
  'call-the-herd': { to: 'none', go: (c) => { ghoul(c.r); c.x.young += c.v[0]; } },
  'tooth-and-nail': { to: 'human', go: (c) => { const n = youngOf(c.r); if (n) c.hit(c.v[0] * n); } },
  'dress-rehearsal': { to: 'human', go: (c) => c.r.later.push({ at: c.r.round + c.v[0], kind: 'hit', n: c.v[1], who: c.e.id, on: c.t.id }) },
  'behind-the-curtain': { to: 'none', go: (c) => { c.x.extraLay = 1; c.gain(c.v[0]); } },
  'pin-the-mask': { to: 'human', go: (c) => { c.hit(c.v[0]); c.t.exposed += c.v[1]; } },
  'second-act': { to: 'human', go: (c) => c.hit(c.v[0] + (c.x.blade ? c.v[1] : 0)) },
  'stage-blood': { to: 'none', go: (c) => { c.x.mask = c.v[0]; c.x.maskUntil = c.r.round + c.v[1]; report(c.r, 'lose', c.e, c.v[0]); } },
  'full-house': { to: 'none', go: (c) => { for (const s of humans(c.r)) s.next.nerve -= c.v[0]; } },
  understudy: { to: 'human', go: (c) => { c.x.decoy = c.v[0]; c.x.decoyOn = c.t.id; } },
  'closing-night': { to: 'none', go: (c) => c.all(c.v[0] * Math.min(5, c.r.round)) },
};
export const BUILT = Object.keys(H); export const GBUILT = Object.keys(G);
export const aim = (id: string, god = false): Aim | 'human' => (god ? G[id].to : H[id].to);
/** The Vigor a god shows, which is not always the truth. */
export const shownHp = (e: Enemy) => Math.max(1, e.hp - (e.villain?.mask ?? 0));

// ---------------------------------------------------------------- playing
export const cost = (s: Seat, c: Card) => (isScar(c) ? 99 : c.free ? 0 : s.gifts.includes('The Pallid Mask') && s.power >= 0 && !s.spent && !s.plays && s.heldFight === 0 && s.watched !== undefined && first(s) ? 0 : def(c).cost + (s.plays === 0 ? s.tax : 0));
const first = (s: Seat) => s.blade.on !== -2;                    // -2 marks that the first card of this fight has been played
export const limit = (s: Seat) => (s.fading ? 1 : s.now.cards);
export function canPlay(r: Run, s: Seat, c: Card, to = -1): boolean {
  if (!r.inFight || s.ready || s.turned || s.lost || isScar(c) || cost(s, c) > s.nerve || s.plays >= limit(s)) return false; const a = aim(c.id);
  if (a === 'enemy') return to < 0 ? live(r).some((e) => reach(r, s, e, c.id)) : !!enemy(r, to) && reach(r, s, enemy(r, to)!, c.id);
  if (a === 'friend') { if (r.apart) return false; const ok = (f: Seat) => f !== s && !f.turned && !f.fading && !f.lost; return to < 0 ? humans(r).some(ok) : !!r.seats[to] && ok(r.seats[to]); } return true;
}
export function playCard(r: Run, s: Seat, uid: number, to = -1): boolean {
  const k = s.hand.findIndex((c) => c.uid === uid), c = s.hand[k]; if (!c || !canPlay(r, s, c, to)) return false; const d = def(c), a = aim(c.id); if (a !== 'none' && to < 0) return false;
  const pay = cost(s, c); if (pay === 0 && d.cost > 0 && !c.free) clue(r, s.id, GIFTTRACE.mask); s.nerve -= pay; s.spent += d.cost; s.hand.splice(k, 1); resolve(r, s, c, to);
  const twice = c.free && s.rite === 'Method Actor' && s.heldFight === 1; if (twice && r.inFight && (a !== 'enemy' || enemy(r, to))) resolve(r, s, c, to, true); c.free = false;
  (/Burn this/.test(d.human.text) ? s.burned : s.discard).push(c); s.plays++; s.tax = 0; settle(r); return true;
}
const GIFTTRACE = { mask: 'spent more Nerve in one round than they had' };
function resolve(r: Run, s: Seat, c: Card, to: number, again = false) {
  const d = def(c), a = aim(c.id), e = a === 'enemy' ? enemy(r, to) : undefined, f = a === 'friend' ? r.seats[to] : undefined, ink = c.ink[0]; let extra = s.boost; s.boost = 0;
  emit(r, { t: 'play', who: s.id, card: { ...c, ink: [...c.ink] }, to: e ? e.id : -1, friend: f ? f.id : -1 });
  const wasFirst = first(s); s.blade = { dmg: 0, on: s.blade.on === -2 ? -2 : -1 };
  const g0 = s.guard; H[c.id].go({ r, s, e, f, v: numbers(c.id, false, ink), ink, hit: (n, x = e, single = true) => { if (x) { hitEnemy(r, s, x, n + extra, { single }); extra = 0; } } });
  if (extra && (s.guard > g0 || f)) guard(r, f ?? s, extra);
  if (d.sign === 'Blade' && s.gifts.includes('Second Shadow') && wasFirst && e && e.hp > 0) { hitEnemy(r, s, e, 3, { plain: true }); clue(r, s.id, 'landed two hits with one card'); }
  if (!ink && c.ink[1] && !r.finale) clue(r, s.id, `inked ${d.human.name}, and it was no stronger`);
  const dealt = s.blade; s.blade = { dmg: dealt.dmg, on: -2 }; if (d.sign === 'Blade' && dealt.on >= 0) strikes.set(s, { dmg: dealt.dmg, on: dealt.on });
  if (d.sign === 'Chant' && s.rite === 'Drowned Choir') { const w = weakest(friends(r, s)); if (w) heal(r, s, w, 2); }
  const v = boss(r)?.villain; if (v?.named === d.sign && !again) hitSeat(r, null, s, 5, 'the unspoken Sign');
  r.lastSign = d.sign; if (!again) sing(r, s, d.sign);
}
const strikes = new WeakMap<Seat, { dmg: number; on: number }>();
/** Chorus: the same Sign from everybody still able to play. Two humans facing a god only need the two of them. */
export const needed = (r: Run) => Math.max(2, humans(r).length);
export function sing(r: Run, s: Seat, sign: Sign) {
  const had = s.signs.includes(sign); s.signs.push(sign); if (had || r.chorus.includes(sign)) return; const n = humans(r).filter((x) => x.signs.includes(sign)).length; if (n < 2) return; if (n < needed(r)) { emit(r, { t: 'bell', sign, count: n }); return; }
  r.chorus.push(sign); emit(r, { t: 'chorus', sign, stolen: r.stolen, count: n }); const b = boss(r);
  if (r.stolen) { r.stolen = false; if (b) { if (sign === 'Blade') for (const x of standing(r)) hitSeat(r, b, x, 4, 'Undertow'); else if (sign === 'Ward') { b.guard += 10; report(r, 'guard', b, 10); } else if (sign === 'Chant') b.villain!.extraDraw++; else { b.hp = Math.min(b.max, b.hp + 8); report(r, 'heal', b, 8); } } return; }
  const m = r.mult; r.mult = 1;
  if (sign === 'Blade') for (let i = 0; i < m; i++) for (const x of standing(r)) { const h = strikes.get(x) ?? { dmg: 6, on: -1 }, e = enemy(r, h.on) ?? live(r).filter((y) => y.ring < 2 || !dark(r, 2))[0] ?? live(r)[0]; if (e) hitEnemy(r, x, e, Math.max(2, Math.floor(h.dmg / 2)), { plain: true, single: false }); }
  if (sign === 'Ward') for (const x of standing(r)) { x.keep = true; if (m > 1) guard(r, x, 4 * (m - 1)); }
  if (sign === 'Chant') { r.revealed = true; emit(r, { t: 'plans' }); for (const x of standing(r)) draw(r, x, m); }
  if (sign === 'Blood') for (const x of standing(r)) heal(r, null, x, 4 * m);
}
export const canPower = (r: Run, s: Seat) => r.inFight && !s.ready && !s.turned && !s.fading && !s.lost && s.power > 0 && (s.cult !== 'Horned' || (s.hp > 4 && !r.apart && friends(r, s).some((f) => !f.fading && !f.lost))) && (s.cult !== 'Masked' || s.hand.some((c) => !isScar(c)));
/** to: a friend for Offering, a card for Cue. */
export function usePower(r: Run, s: Seat, to = -1): boolean {
  if (!canPower(r, s)) return false;
  if (s.cult === 'Drowned') { emit(r, { t: 'power', who: s.id, name: 'Tide' }); for (const e of [...live(r)].sort((a, b) => b.ring - a.ring)) moveEnemy(r, e, e.ring + 1, true); }
  else if (s.cult === 'Horned') { const f = r.seats[to]; if (!f || f === s || f.fading || f.turned || f.lost) return false; emit(r, { t: 'power', who: s.id, name: 'Offering' }); lose(r, s, 4); heal(r, s, f, 8); }
  else { const k = s.hand.findIndex((c) => c.uid === to && !isScar(c)); if (k < 0) return false; const [c] = s.hand.splice(k, 1); c.free = true; s.held.push(c); s.heldFight++; emit(r, { t: 'power', who: s.id, name: 'Cue' }); if (s.rite === 'Wings') sing(r, s, def(c).sign); }
  s.power--; settle(r); return true;
}
export function useLight(r: Run, s: Seat, what: 'boost' | 'nerve' | 'revive', to = -1): boolean {
  if (!r.finale || !r.inFight || s.turned || s.lost || s.ready) return false;
  if (what === 'boost' && s.light >= 1 && !s.boost) { s.light--; s.boost = 3; return true; } if (what === 'nerve' && s.light >= 2) { s.light -= 2; s.nerve++; return true; }
  const f = r.seats[to]; if (what === 'revive' && s.light >= 5 && f?.fading && !f.lost && !f.turned) { s.light -= 5; f.fading = false; f.hp = 15; f.nerve = Math.max(f.nerve, 1); help(r, s, f, 15); emit(r, { t: 'rise', on: f.id, seat: true }); report(r, 'heal', f, 15); return true; } return false;
}

// ---------------------------------------------------------------- the villain's side: guardians, true bosses, and friends
export const lays = (x: Villain) => x.lays + x.extraLay;
export const laidCost = (x: Villain) => x.laid.reduce((a, l) => a + def(l.card).cost, 0);
export function lay(r: Run, e: Enemy, uid: number, target = -1): boolean {
  const x = e.villain!, k = x.hand.findIndex((c) => c.uid === uid), c = x.hand[k]; if (!c || isScar(c) || x.laid.length >= lays(x) || laidCost(x) + def(c).cost > x.nerve) return false;
  if (aim(c.id, true) === 'human' && !(r.seats[target] && !r.seats[target].turned)) return false; x.hand.splice(k, 1); x.laid.push({ card: c, target }); return true;
}
export function unlay(e: Enemy, uid: number) { const x = e.villain!, k = x.laid.findIndex((l) => l.card.uid === uid); if (k >= 0) x.hand.push(x.laid.splice(k, 1)[0].card); }
export function turnOver(r: Run, e: Enemy, l: Laid) {
  const x = e.villain!, st = standing(r); if (!st.length && l.card.id !== 'finish-it') { x.discard.push(l.card); return; } let t = r.seats[l.target]; if (!t || t.turned || (t.fading && l.card.id !== 'finish-it')) t = st.length ? pick(r, st) : humans(r)[0];
  emit(r, { t: 'turnover', id: e.id, card: { ...l.card, ink: [...l.card.ink] }, to: aim(l.card.id, true) === 'human' ? t.id : -1 }); const ink = l.card.ink[1], by = def(l.card).god.name;
  const hit = (n: number, s = t, pierce = false) => { hitSeat(r, e, s, n, by, pierce); };
  G[l.card.id].go({ r, e, x, t, v: numbers(l.card.id, true, ink), ink, hit, all: (n) => { for (const s of standing(r)) hit(n, s); }, gain: (n, keep) => { e.guard += n; if (keep) e.keep = true; report(r, 'guard', e, n); }, mend: (n) => { const g = Math.min(n, e.max - e.hp); if (g > 0) { e.hp += g; report(r, 'heal', e, g); } } });
  (/Burn this/.test(def(l.card).god.text) ? x.burned : x.discard).push(l.card);
}
export function villain(r: Run, cult: Cult, kind: string, name: string, hp: number, deck: Card[], o: Partial<Villain>): Enemy {
  const e = spawn(r, kind, 0, hp); e.name = name;
  e.villain = { cult, name, nerve: 4, base: o.nerve ?? 4, more: 0, hand: [], draw: shuffle(r, deck), discard: [], burned: [], laid: [], lays: 2, extraLay: 0, extraDraw: 0, open: true, shown: false, hide: 0, blade: false, decoy: 0, decoyOn: -1, mask: 0, maskUntil: 0, young: 0, ready: false, ...o }; return e;
}
export const darkDeck = (r: Run, cult: Cult, ink: boolean) => [...START[cult], ...OWN[cult], 'strike', 'strike', 'guard', 'knife-in-the-dark', 'together-now', 'all-or-nothing', 'bind-the-wound'].map((id) => card(r, id, [false, ink]));
function villainDraw(r: Run, x: Villain) { const n = 5 + x.extraDraw; x.extraDraw = 0; x.discard.push(...x.hand); x.hand = []; for (let i = 0; i < n; i++) { if (!x.draw.length) { x.draw = shuffle(r, x.discard); x.discard = []; } const c = x.draw.pop(); if (c && !isScar(c)) x.hand.push(c); } }

// ---------------------------------------------------------------- the shape of a round
/** Set by the bots module: how a computer-played villain chooses its cards. */
export const mind: { lay: (r: Run, e: Enemy) => void } = { lay: () => {} };
export function startFight(r: Run) {
  r.round = 0; r.inFight = true; r.lit = 0; r.later = []; r.apart = 0; r.mult = 1; r.stolen = false; r.lastSign = undefined;
  for (const s of r.seats) { s.draw = shuffle(r, [...s.draw, ...s.discard, ...s.hand, ...s.burned, ...s.held]); s.discard = []; s.hand = []; s.burned = []; s.held = []; for (const c of s.draw) c.free = false; Object.assign(s, { guard: 0, keep: false, ring: 0, bleed: 0, exposed: 0, shaken: 0, heldFight: 0, heldLast: false, warm: 0, tax: 0, boost: 0, power: s.cult === 'Drowned' ? 1 : 0, blade: { dmg: 0, on: -1 }, lost: false }); s.next = { nerve: 0, draw: 0, burn: 0, noGuard: false, cards: 9, only: -1 }; s.now = { noGuard: false, cards: 9, only: -1 }; if (s.gifts.includes('Warm Coat') && !s.turned) { s.guard = 6; s.keep = true; clue(r, s.id, 'had Guard up before anybody moved'); } }
  startRound(r);
}
export function startRound(r: Run) {
  r.round++; r.revealed = false; r.chorus = []; if (r.apart) r.apart--; const b = boss(r), x = b?.villain; emit(r, { t: 'round', n: r.round });
  for (const s of r.seats) {
    if (!s.keep) { s.guard = 0; report(r, 'guard', s, 0); } s.keep = false; if (s.rite === 'Scab Over' && s.hurt && !s.fading) guard(r, s, 4);
    s.discard.push(...s.hand.splice(0)); s.now = { noGuard: s.next.noGuard, cards: s.next.cards, only: s.next.only }; const nx = s.next; s.next = { nerve: 0, draw: 0, burn: 0, noGuard: false, cards: 9, only: -1 };
    s.nerve = Math.max(1, 3 + nx.nerve); s.signs = []; s.plays = 0; s.spent = 0; s.hurt = 0; s.ready = s.turned || s.lost; s.watched = false; s.tax = 0; strikes.delete(s); if (s.cult !== 'Drowned') s.power = 1; s.heldLast = s.held.length > 0; if (s.turned) continue;
    const pockets = s.gifts.includes('Deep Pockets') ? 1 : 0; if (pockets) clue(r, s.id, 'was holding six cards'); draw(r, s, Math.max(1, 5 + nx.draw + pockets)); s.hand.push(...s.held.splice(0));
    for (let i = 0; i < nx.burn; i++) { const k = s.hand.findIndex((c) => !isScar(c)); if (k >= 0) { const [c] = s.hand.splice(k, 1); s.burned.push(c); emit(r, { t: 'note', text: `${def(c).human.name} is burned from ${s.name}'s hand`, seat: s.id }); } } if (s.ring > 0 && !nx.noGuard) moveSeat(r, s, s.ring - 1);
  }
  if (x) { x.nerve = x.base + x.more; x.more = 0; x.shown = false; x.laid = []; x.ready = false; if (x.maskUntil && r.round > x.maskUntil) { x.mask = 0; x.maskUntil = 0; report(r, 'heal', b!, 0); } villainDraw(r, x); if (b!.ring) moveEnemy(r, b!, 0); godPower(r, b!); }
  for (const e of live(r)) { e.hitBy = []; if (!e.villain) e.plan = planFor(r, e); else e.plan = { kind: 'cards', n: 0, target: -1 }; }
  const due = r.later.filter((l) => l.at === r.round); r.later = r.later.filter((l) => l.at > r.round);
  for (const l of due) { const s = r.seats[l.who]; if (l.kind === 'strike') { const e = enemy(r, l.on) ?? live(r)[0]; if (e && !s.fading) hitEnemy(r, s, e, l.n, { single: false }); } else if (l.kind === 'guard') guard(r, r.seats[l.on], l.n); else if (l.kind === 'heal') heal(r, null, r.seats[l.on], l.n); else if (l.kind === 'allguard') for (const h of humans(r)) guard(r, h, l.n); else hitSeat(r, enemy(r, l.who) ?? null, r.seats[l.on], l.n, 'Final Act'); }
  if (x && b!.hp > 0 && (x.seat === undefined || r.seats[x.seat].nature)) { mind.lay(r, b!); x.ready = true; }
  settle(r);
}
function godPower(r: Run, b: Enemy) {
  const x = b.villain!; if (x.name !== GOD[x.cult].name) return;
  if (x.cult === 'Drowned') { const l = standing(r); if (l.length) { const s = l[r.round % l.length]; s.now.cards = Math.min(s.now.cards, 1); emit(r, { t: 'note', text: `${s.name} is dreaming: only 1 card this round`, seat: s.id }); } }
  if (x.cult === 'Horned') { ghoul(r); ghoul(r, r.round % 3 === 0 ? 'DarkYoung' : 'Ghoul'); }
  if (x.cult === 'Masked') { x.named = pick(r, SIGNS); emit(r, { t: 'named', sign: x.named }); }
}
/** Everybody is ready: enemies act one at a time. Call again until it says done, so a screen can show each one. */
export function enemyActs(r: Run, e: Enemy) {
  if (!r.inFight || e.hp <= 0) return; if (e.villain) { const x = e.villain; if (!e.keep) { e.guard = 0; } e.keep = false; x.blade = false; const l = x.laid.splice(0); x.extraLay = 0; for (const c of l) { if (e.hp <= 0 || !humans(r).some((s) => !s.fading)) { x.discard.push(c.card); continue; } turnOver(r, e, c); } x.blade = l.some((c) => def(c.card).sign === 'Blade'); if (x.hide) x.hide--; settle(r); return; }
  const p = e.plan; if (p.kind !== 'none') emit(r, { t: 'act', id: e.id, plan: { ...p } }); if (!e.keep) e.guard = 0; e.keep = false;
  const seen = (s: Seat) => { if (s.gifts.includes('Borrowed Eyes') && dark(r, e.ring) && !r.revealed && s.guard >= p.n && s.guard > 0) clue(r, s.id, 'blocked something nobody could see'); };
  if (p.kind === 'hit' || p.kind === 'grab') { let t = r.seats[p.target]; if (!t || t.fading || t.turned) { const l = standing(r); if (!l.length) return; t = pick(r, l); } seen(t); hitSeat(r, e, t, p.n, e.name); if (p.kind === 'grab' && !t.fading) { e.grab = t.id; e.grip = 14; emit(r, { t: 'note', text: `The Dark Young has ${t.name}. Hit it to break its grip`, seat: t.id }); } }
  else if (p.kind === 'all') for (const s of standing(r)) hitSeat(r, e, s, p.n, e.name); else if (p.kind === 'guard') { e.guard += p.n; e.keep = true; report(r, 'guard', e, p.n); } else if (p.kind === 'heal') { const g = Math.min(p.n, e.max - e.hp); e.hp += g; report(r, 'heal', e, g); }
  if (p.kind === 'walk') moveEnemy(r, e, 1); else if (e.ring === 2 && rnd(r) < .5) moveEnemy(r, e, 1); if (e.grab >= 0 && r.seats[e.grab].fading) e.grab = -1; if (e.kind === 'Shoggoth') e.ate = r.lastSign;
  if (e.kind === 'Ghoul' && !e.young && e.hp < e.max && humans(r).some((s) => s.fading)) { const g = e.max - e.hp; e.hp = e.max; report(r, 'heal', e, g); } settle(r);
}
/** After the last enemy: wounds bleed, the candle burns, and the next round begins. */
export function endRound(r: Run) {
  if (!r.inFight) return; const y = boss(r)?.villain; if (y) y.young = 0;
  for (const e of live(r)) if (e.bleed) { e.hp = Math.max(0, e.hp - e.bleed); emit(r, { t: 'hit', who: -1, on: e.id, seat: false, n: e.bleed, blocked: 0, hp: e.hp, guard: e.guard, by: 'bleeding' }); e.bleed--; if (!e.hp) kill(r, e); }
  for (const s of standing(r)) if (s.bleed) { const n = Math.min(s.hp, s.bleed); s.hp -= n; s.hurt += n; emit(r, { t: 'hit', who: -1, on: s.id, seat: true, n, blocked: 0, hp: s.hp, guard: s.guard, by: 'bleeding' }); s.bleed--; if (!s.hp) fall(r, s); }
  settle(r); if (!r.inFight) return; if (!r.finale) { r.wax--; emit(r, { t: 'wax', n: r.wax }); if (r.wax <= 0) { r.inFight = false; r.enemies = []; emit(r, { t: 'end' }); return; } } startRound(r);
}
/** Is the fight over? */
export function settle(r: Run) {
  if (!r.inFight) return; const b = boss(r), won = b ? b.hp <= 0 : !live(r).length, fallen = !standing(r).length; if (!won && !fallen) return; r.inFight = false; const god = b?.villain?.seat;
  if (r.finale) r.won = won ? (god === undefined ? 'loyal' : 'humans') : god === undefined ? 'boss' : 'god'; else if (!won) r.won = 'fallen';
  if (won && !r.finale) for (const s of r.seats) if (s.fading) { s.fading = false; s.hp = 10; const id = pick(r, ['scar:Shaking Hands', 'scar:Missing Finger']); s.discard.push({ uid: r.uid++, id, ink: [false, false] }); emit(r, { t: 'rise', on: s.id, seat: true }); emit(r, { t: 'note', text: `${s.name} returns with a Scar: ${SCARS[id].name}`, seat: s.id }); }
  for (const s of r.seats) { s.guard = 0; s.hp = Math.min(s.hp, s.max); } emit(r, { t: 'end' });
}
/** Every card here is written for both sides. */
export const testPool = [...new Set(['strike', 'guard', ...SHARED, ...Object.values(OWN).flat(), ...Object.values(START).flat()])].filter((id) => CARDS[id]);
