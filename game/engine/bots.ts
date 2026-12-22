// The friends in the other two chairs, and the thing on the far side of the candle. A bot knows only what a person in its seat would know:
// plans hidden by the dark are guesses, cards still in a deck are unknown, and nobody tells it who took a gift.
import { CARDS, GIFTS, RITES, def, isScar, numbers, type Card, type Enemy, type Run, type Seat, type Sign } from './state.ts';
import { KINDS, aim, boss, canPlay, canPower, dark, enemyActs, endRound, hidden, humans, laidCost, lay, lays, live, mind, needed, playCard, rnd, standing, turnOver, useLight, usePower } from './rules.ts';
import { advance, answer, deck, inkCard, step, takeCard, takeRite, takeRoad, turn, type Road } from './run.ts';

const cards = (l: Card[]) => l.map((c) => ({ ...c }));
/** A copy to try an idea on. Nothing that happens in it is seen or heard, and its dice are its own. */
export function dream(r: Run): Run {
  return { ...r, rng: r.rng ^ 0x5bd1e995, quiet: true, chorus: [...r.chorus], later: r.later.map((l) => ({ ...l })), seats: r.seats.map((s) => ({ ...s, hand: cards(s.hand), draw: [...s.draw], discard: [...s.discard], burned: [...s.burned], held: [...s.held], signs: [...s.signs], healed: [...s.healed], next: { ...s.next }, now: { ...s.now }, blade: { ...s.blade } })),
    enemies: r.enemies.map((e) => ({ ...e, plan: { ...e.plan }, hitBy: [...e.hitBy], everHit: [...e.everHit], villain: e.villain && { ...e.villain, hand: [...e.villain.hand], draw: [...e.villain.draw], discard: [...e.villain.discard], burned: [...e.villain.burned], laid: e.villain.laid.map((l) => ({ ...l })) } })) };
}
/** What each person is about to take, as far as this seat can tell. */
function coming(r: Run, me?: Seat) {
  const n = r.seats.map(() => 0), st = standing(r); if (!st.length) return n; const share = (d: number) => { for (const s of st) n[s.id] += d / st.length; };
  for (const e of live(r)) {
    if (e.villain) { if (hidden(r, e, me)) { for (const l of e.villain.laid) share(def(l.card).sign === 'Blade' ? 11 : 4); continue; } for (const l of e.villain.laid) { const d = numbers(l.card.id, true, l.card.ink[1])[0] ?? 0; if (def(l.card).sign !== 'Blade') continue; if (aim(l.card.id, true) === 'human' && l.target >= 0) n[l.target] += d; else for (const s of st) n[s.id] += d; } continue; }
    const p = e.plan; if (dark(r, e.ring) && hidden(r, e, me)) { share(KINDS[e.kind]?.dmg ?? 7); continue; } if (p.kind === 'hit' || p.kind === 'grab') { if (r.seats[p.target] && !r.seats[p.target].fading) n[p.target] += p.n; else share(p.n); } else if (p.kind === 'all') for (const s of st) n[s.id] += p.n;
  } for (const s of st) if (s.exposed) n[s.id] *= 1.3; return n;
}
/** How good things look for the humans. */
export function outlook(r: Run, me?: Seat) {
  let v = 0; const inc = coming(r, me), b = boss(r), hs = humans(r); if (b && b.hp <= 0) return 900; if (!live(r).length) return 900;
  for (const s of hs) { if (s.fading || s.lost) { v -= 30; continue; } const leak = Math.max(0, inc[s.id] - s.guard), left = s.hp - leak - s.bleed; v += s.hp * .75 - leak * .8 + Math.min(s.guard, inc[s.id]) * .12 + (s.keep ? s.guard * .3 : 0) - s.bleed * 1.6 - s.exposed * 2; if (left <= 0) v -= 24; else if (left < 10) v -= (10 - left) * .9; v += s.nerve * 1.1 + s.hand.length * .55 + s.heldFight * .4; }
  for (const e of live(r)) { const w = e.villain ? .8 : e.young ? .5 : .72; v -= e.hp * w + e.guard * w * .8 + (e.villain ? 0 : e.young ? 5 : 9) - Math.min(e.hp, e.bleed * 2.6) * w - e.exposed * 2.4; if (e.plan.kind === 'none' && !e.villain) v += 1; if (e.ring === 2 && dark(r, 2)) v -= 1.5; if (e.grab >= 0) v -= 5; if (e.kind === 'DeepOne') v -= .8 * live(r).filter((x) => x !== e && x.ring === e.ring && x.kind === 'DeepOne').length; }
  for (const l of r.later) v += l.kind === 'hit' ? -l.n * .7 : l.kind === 'allguard' ? l.n * 1.1 : l.n * .55;
  if (r.revealed && live(r).some((e) => e.villain ? !e.villain.open : dark(r, e.ring))) v += 3; v += (r.mult - 1) * 3;
  // two of three on the same Sign is worth something: the third can finish it
  for (const g of ['Blade', 'Ward', 'Chant', 'Blood'] as Sign[]) if (!r.chorus.includes(g)) { const n = hs.filter((s) => s.signs.includes(g)).length; if (n === needed(r) - 1) v += hs.some((s) => !s.signs.includes(g) && !s.ready && !s.fading && s.hand.some((c) => !isScar(c) && def(c).sign === g)) ? 2 : .4; } return v;
}
export interface Move { kind: 'card' | 'power' | 'boost' | 'nerve' | 'revive' | 'ready'; uid?: number; to?: number }
export function apply(r: Run, s: Seat, m: Move) { if (m.kind === 'card') return playCard(r, s, m.uid!, m.to ?? -1); if (m.kind === 'power') return usePower(r, s, m.to); if (m.kind === 'ready') { s.ready = true; return true; } return useLight(r, s, m.kind, m.to); }
/** The best next thing for this seat to do. */
export function think(r: Run, s: Seat): Move {
  if (s.ready || s.turned || s.lost || !r.inFight) return { kind: 'ready' }; const base = outlook(r, s), ideas: Move[] = [], seen = new Set<string>();
  for (const c of s.hand) { const key = `${c.id}${c.ink[0]}${c.free}`; if (isScar(c) || seen.has(key)) continue; seen.add(key); const a = aim(c.id), l = a === 'enemy' ? live(r).map((e) => e.id) : a === 'friend' ? humans(r).filter((f) => f !== s).map((f) => f.id) : [-1]; for (const to of l) if (canPlay(r, s, c, to)) ideas.push({ kind: 'card', uid: c.uid, to }); }
  if (canPower(r, s)) { if (s.cult === 'Drowned') ideas.push({ kind: 'power' }); else if (s.cult === 'Horned') for (const f of humans(r)) { if (f !== s && !f.fading && f.max - f.hp >= 6 && s.hp > 14) ideas.push({ kind: 'power', to: f.id }); } else if (s.nerve <= 1 || s.fading) for (const c of s.hand) if (!isScar(c) && def(c).cost > 0) ideas.push({ kind: 'power', to: c.uid }); }
  if (r.finale) { if (s.light >= 5) for (const f of humans(r)) if (f.fading && !f.lost && f !== s) return { kind: 'revive', to: f.id }; const save = humans(r).some((f) => f !== s && f.hp < 14) ? 5 : 0; if (s.light >= 2 + save && s.nerve === 0 && s.plays && s.hand.some((c) => !isScar(c) && def(c).cost === 1)) ideas.push({ kind: 'nerve' }); if (s.light % 2 && s.light > save && s.nerve > 0 && !s.boost) ideas.push({ kind: 'boost' }); }
  let best: Move = { kind: 'ready' }, top = .35; for (const m of ideas) { const d = dream(r), q = d.seats[s.id]; if (!apply(d, q, m)) continue; let v = outlook(d, q) - base; if (m.kind === 'card') { const c = def(s.hand.find((x) => x.uid === m.uid)!); if (c.cost) v = v / Math.sqrt(c.cost) + .6; else v += .4; v += 1.1 * (s.nerve - q.nerve); } if (m.kind === 'nerve') v += 3; if (m.kind === 'boost') v += 1.5; if (m.kind === 'power') v += s.cult === 'Masked' ? 1.5 + def(s.hand.find((x) => x.uid === m.to)!).cost * 1.5 : s.cult === 'Drowned' ? -1 : 0; if (v > top) { top = v; best = m; } } return best;
}
/** The thing across the candle lays its cards. */
mind.lay = (r, e) => {
  const x = e.villain!; for (let i = 0; i < 6 && x.laid.length < lays(x); i++) {
    let top = .5, best: [number, number] | null = null; const seen = new Set<string>(), left = lays(x) - x.laid.length, base = outlook({ ...r, enemies: r.enemies.map((q) => (q === e ? { ...q, villain: { ...x, laid: [] } } : q)) });
    for (const c of x.hand) { if (isScar(c) || laidCost(x) + def(c).cost > x.nerve || seen.has(c.id + c.ink[1])) continue; seen.add(c.id + c.ink[1]); const ts = aim(c.id, true) === 'human' ? humans(r).filter((s) => !s.fading || c.id === 'finish-it').map((s) => s.id) : [-1];
      for (const to of ts) { const d = dream(r), q = d.enemies.find((z) => z.id === e.id)!; q.villain!.laid = []; turnOver(d, q, { card: { ...c }, target: to }); let v = base - outlook(d) + 1.2 + (q.villain!.more + q.villain!.extraDraw - x.more - x.extraDraw) * 3 + (d.apart > r.apart ? 3 : 0) + (d.stolen && !r.stolen ? 3 : 0) + (q.villain!.hide > x.hide ? 1 : 0) + (q.villain!.decoy - x.decoy) * .6 + (q.guard - e.guard) * -.2; for (const s of d.seats) v += -s.next.nerve * 4 - s.next.draw * 1.5 + s.next.burn * 1.5 + (s.next.noGuard ? 4 : 0) + (s.next.only >= 0 ? 1 : 0); v /= left > 1 && def(c).cost >= x.nerve ? 1.6 : 1; v *= .85 + .3 * rnd(r); if (v > top) { top = v; best = [c.uid, to]; } } }
    if (!best || !lay(r, e, best[0], best[1])) break;
  }
};

// ---------------------------------------------------------------- the choices between fights
const worth = (id: string, god: boolean) => { const c = CARDS[id], rare = { starter: 0, common: 1, uncommon: 1.6, rare: 2.3 }[c.rarity] ?? 1; return rare + (god ? (numbers(id, true, false)[0] ?? 3) / 9 / Math.max(1, c.cost) : (numbers(id, false, false)[0] ?? 3) / 10 / Math.max(1, c.cost)); };
export const dreams = (s: Seat) => s.plot || s.nature === 'Ambitious';
export const pickCard = (r: Run, s: Seat) => [...r.picks[s.id]].sort((a, b) => worth(b, dreams(s)) + (OWNERS(b, s) ? .4 : 0) - worth(a, dreams(s)) - (OWNERS(a, s) ? .4 : 0))[0] ?? null;
const OWNERS = (id: string, s: Seat) => CARDS[id].cult === s.cult;
export const pickRoad = (r: Run, s: Seat): Road => { const low = Math.min(...r.seats.map((x) => x.hp)); return low < 24 || s.hp < 28 ? 'rest' : s.nature === 'Greedy' || dreams(s) ? 'ink' : r.wax < 12 ? 'walk' : low < 32 ? 'rest' : 'ink'; };
export const pickInk = (r: Run, s: Seat): [number, boolean] => { const black = s.plot, l = deck(s).filter((c) => !isScar(c) && !c.ink[black ? 1 : 0]).sort((a, b) => worth(b.id, black) - worth(a.id, black)); return [l[0].uid, black]; };
export const wantsGift = (r: Run, s: Seat) => rnd(r) < ({ Loyal: .08, Greedy: .8, Ambitious: .55, Wounded: .3, Devout: .05 }[s.nature ?? 'Loyal'] + (s.plot ? .25 : 0) + (s.hp < 16 ? .2 : 0));
/** What a bot says when asked, and whether that is so. */
export const says = (r: Run, s: Seat, took: boolean): 'took' | 'refused' | 'silent' => (!took ? (rnd(r) < .85 ? 'refused' : 'silent') : rnd(r) < (s.plot ? .85 : s.nature === 'Greedy' ? .5 : .3) ? 'refused' : rnd(r) < .5 ? 'silent' : 'took');
/** Would this bot turn tonight? A wounded one remembers how it was treated. */
export const wouldTurn = (r: Run, s: Seat) => s.plot || (s.nature === 'Wounded' && rnd(r) < (r.seats[0].healed[s.id] < 6 ? .4 : .05)) || (s.nature === 'Greedy' && s.gifts.length >= 3 && rnd(r) < .5);
export const promises = (r: Run, s: Seat) => rnd(r) < (s.nature === 'Devout' ? 1 : s.plot ? .7 : s.nature === 'Greedy' ? .6 : .85);
export function dark12(r: Run, you: boolean | null): number { if (you) return 0; const l = r.seats.filter((s) => s.nature && (s.id || you === null) && wouldTurn(r, s)); return l.length ? l[Math.floor(rnd(r) * l.length)].id : -1; }

/** Play a whole night without a screen. force: who turns (-1 nobody). */
export function playOut(r: Run, force?: number, watch?: (r: Run) => void, until = 'over') {
  for (let guard = 0; guard < 4000 && step(r) !== until && step(r) !== 'over'; guard++) {
    const k = step(r); watch?.(r);
    if (r.inFight) { for (let n = 0; n < 60 && r.inFight && r.seats.some((s) => !s.ready && !s.turned); n++) for (const s of r.seats) if (!s.ready && r.inFight) { const m = think(r, s); if (!apply(r, s, m)) s.ready = true; } for (const e of [...r.enemies]) if (r.inFight) enemyActs(r, e); endRound(r); continue; }
    if (k === 'reward') for (const s of r.seats) takeCard(r, s, pickCard(r, s)); if (k === 'whisper') for (const s of r.seats) answer(r, s, wantsGift(r, s)); if (k === 'cross') takeRoad(r, r.seats.map((s) => pickRoad(r, s))); if (k === 'ink') for (const s of r.seats) inkCard(r, s, ...pickInk(r, s)); if (k === 'rite') for (const s of r.seats) takeRite(s, RITES[s.cult][Math.floor(rnd(r) * 3)][0]);
    if (k === 'dark') { const t = force ?? dark12(r, null); if (t >= 0) turn(r, t); } advance(r);
  } return r;
}
export { GIFTS };
export type { Enemy };
