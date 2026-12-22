// One night from the first fight to the last match: what comes after what, and the choices between fights.
import { CARDS, GIFTS, GOD, OWN, RITES, SHARED, START, WAX, isScar, type Card, type Cult, type Enemy, type Nature, type Run, type Seat, type Step } from './state.ts';
import { KINDS, card, clue, darkDeck, emit, humans, pick, rnd, shuffle, spawn, standing, startFight, villain } from './rules.ts';

export const STEPS: Step[] = ['fight', 'reward', 'whisper', 'talk', 'cross', 'fight', 'reward', 'whisper', 'talk', 'elite', 'ink', 'rite', 'whisper', 'promise', 'guardian', 'ink', 'dark', 'finale', 'over'];
export const CULTS: Cult[] = ['Drowned', 'Horned', 'Masked'];
export const REGION: Record<Cult, { name: string; first: string[]; second: string[]; elite: string[] }> = {
  Drowned: { name: 'The Sunken Town', first: ['DeepOne', 'DeepOne', 'DeepOne'], second: ['DeepOne', 'DeepOne', 'DeepOne', 'DeepOne'], elite: ['Shoggoth', 'Starspawn'] },
  Horned: { name: 'The Birthing Wood', first: ['Ghoul', 'Ghoul', 'Ghoul'], second: ['Ghoul', 'Undead', 'Ghoul', 'Ghoul'], elite: ['DarkYoung'] },
  Masked: { name: 'The Yellow Theatre', first: ['Undead', 'Byakhee', 'Undead'], second: ['Byakhee', 'Undead', 'Byakhee', 'Undead'], elite: ['DarkYoung', 'Shoggoth'] },
};
/** The numbers the balance runs turn. */
export const TUNE = { hp: 1.3, guardian: 190, boss: 230, fed: 16, bossNerve: 6, bossLays: 3, god: 220, perGift: 35, godNerve: 6, godLays: 3, wax: WAX };

/** Some gods are simply worse news than others, so their Vigor differs: against three friends, and against two. */
export const TRIM: Record<string, number> = { bDrowned: .85, bHorned: 1.4, bMasked: .85, gDrowned: 1.7, gHorned: 2, gMasked: 1 };

const NATURES: Nature[] = ['Loyal', 'Greedy', 'Ambitious', 'Wounded', 'Devout'];
export interface Setup { seed: number; cult: Cult; name?: string; natures?: [Nature?, Nature?, Nature?]; region?: Cult; bots?: [string, string]; /** Times you have betrayed each bot on earlier nights. */ grudge?: Record<string, number> }
export function newRun(o: Setup): Run {
  const r: Run = { seed: o.seed, rng: o.seed | 0, uid: 1, seats: [], enemies: [], steps: [...STEPS], at: 0, fight: 0, round: 0, inFight: false, finale: false, wax: TUNE.wax, lit: 0, revealed: false, chorus: [], mult: 1, stolen: false, apart: 0, later: [], offers: [], picks: [], chosen: [null, null, null], pool: [], clues: [], guardian: 'Drowned', embers: [0, 0, 0], log: [] };
  for (let i = 0; i < 5; i++) rnd(r); r.guardian = o.region ?? pick(r, CULTS); r.pool = shuffle(r, Object.keys(GIFTS));
  const cults = [o.cult, ...shuffle(r, CULTS.filter((c) => c !== o.cult))], names = [o.name ?? 'You', ...(o.bots ?? ['Bram', 'Ines'])];
  cults.forEach((cult, id) => {
    const s: Seat = { id, name: names[id], cult, nature: o.natures ? o.natures[id] : id ? pick(r, NATURES) : undefined, plot: false, hp: 40, max: 40, guard: 0, keep: false, nerve: 3, ring: 0, fading: false, lost: false, hand: [], draw: [], discard: [], burned: [], held: [], ready: false, light: 0, gifts: [], turned: false, signs: [], plays: 0, spent: 0, boost: 0, bleed: 0, exposed: 0, shaken: 0, hurt: 0, blade: { dmg: 0, on: -1 }, healed: [0, 0, 0], helped: 0, lastHelped: -1, next: { nerve: 0, draw: 0, burn: 0, noGuard: false, cards: 9, only: -1 }, now: { noGuard: false, cards: 9, only: -1 }, power: 0, heldFight: 0, heldLast: false, heart: false, watched: false, tax: 0, warm: 0 };
    s.discard = ['strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', ...START[cult]].map((c) => card(r, c));
    // some nights a friend has already decided. You broke faith with them before, or it is simply the night they were waiting for
    if (s.nature && id) s.plot = rnd(r) < ({ Loyal: .02, Greedy: .1, Ambitious: .42, Wounded: .08, Devout: .3 }[s.nature] + .22 * Math.min(2, o.grudge?.[s.name] ?? 0)); r.seats.push(s);
  });
  enter(r); return r;
}
export const step = (r: Run) => r.steps[r.at];
const all = (s: Seat) => [...s.draw, ...s.discard, ...s.hand, ...s.burned, ...s.held];
export const deck = (s: Seat): Card[] => all(s).sort((a, b) => a.uid - b.uid);

/** Leave this step for the next. A lost fight ends the night; a dead candle brings the dark early. */
export function advance(r: Run) { r.at = r.won ? r.steps.length - 1 : r.wax <= 0 && !r.finale && step(r) !== 'dark' ? r.steps.indexOf('dark') : r.at + 1; enter(r); }
function enter(r: Run) {
  const k = step(r), R = REGION[r.guardian]; if (k === 'fight') { fight(r, r.fight === 0 ? R.first : R.second, r.fight === 0 ? 1 : 1.12); } if (k === 'elite') fight(r, [pick(r, R.elite)], 1);
  if (k === 'guardian') { r.fight++; r.enemies = []; const g = GOD[r.guardian]; villain(r, r.guardian, g.priest, `The High Priest of ${g.name}`, TUNE.guardian, darkDeck(r, r.guardian, false), { nerve: 3, lays: 2, open: true }); startFight(r); }
  if (k === 'reward') r.picks = r.seats.map((s) => { const own = shuffle(r, OWN[s.cult].filter((c) => CARDS[c])), sh = shuffle(r, SHARED.filter((c) => CARDS[c])); return shuffle(r, [own[0], sh[0], rnd(r) < .5 ? own[1] : sh[1]]); });
  if (k === 'whisper') whisper(r); if (k === 'talk') for (const s of r.seats) s.told = undefined; if (k === 'dark') r.enemies = []; if (k === 'finale') finale(r); if (k === 'over') pay(r);
}
function fight(r: Run, kinds: string[], k: number) { r.fight++; r.enemies = []; kinds.forEach((kind, i) => { const e = spawn(r, kind, kinds.length === 1 ? 0 : [0, 1, 2, 1][i], Math.round(KINDS[kind].hp * k * TUNE.hp)); void e; }); startFight(r); }

// ---------------------------------------------------------------- between fights
export function takeCard(r: Run, s: Seat, id: string | null) { r.chosen[s.id] = id; if (id && r.picks[s.id]?.includes(id)) { s.discard.push(card(r, id)); r.picks[s.id] = []; } }
export function inkCard(r: Run, s: Seat, uid: number, god: boolean) { const c = all(s).find((x) => x.uid === uid); if (!c || isScar(c) || c.ink[god ? 1 : 0]) return false; c.ink = god ? [c.ink[0], true] : [true, c.ink[1]]; r.chosen[s.id] = c.id; return true; }
export function takeRite(s: Seat, name: string) { if (RITES[s.cult].some(([n]) => n === name)) s.rite = name; }

export type Road = 'rest' | 'ink' | 'walk';
export const ROADS: Record<Road, { name: string; text: string }> = {
  rest: { name: 'Rest here', text: 'The candle burns 2. Everyone heals 14.' }, ink: { name: 'Knock at the Bone Market', text: 'The candle burns 1. Everyone loses 5 Vigor and pours ink on a card.' }, walk: { name: 'Keep walking', text: 'The candle burns nothing. Nobody heals.' },
};
export function takeRoad(r: Run, votes: Road[]) {
  const n = (x: Road) => votes.filter((v) => v === x).length, won = [...votes].sort((a, b) => n(b) - n(a))[0]; if (won === 'rest') { r.wax -= 2; for (const s of r.seats) s.hp = Math.min(s.max, s.hp + 14); }
  if (won === 'ink') { r.wax -= 1; for (const s of r.seats) s.hp = Math.max(1, s.hp - 5); r.steps.splice(r.at + 1, 0, 'ink'); } r.wax = Math.max(0, r.wax); return won;
}

// ---------------------------------------------------------------- the whisperer
/** Every line about a friend is true two times in three, and the rules say so. */
function whisper(r: Run) {
  const early = !r.seats.some((s) => s.gifts.length || s.light); r.offers = r.seats.map((s) => {
    const had = (g: string) => s.gifts.includes(g), gift = r.pool.find((g) => !had(g) && !r.offers.some((o) => o?.gift === g))!; r.pool = [...r.pool.filter((g) => g !== gift), gift];
    const others = shuffle(r, r.seats.filter((x) => x !== s)), about = others[0], other = others[1], honest = rnd(r) < 2 / 3, lines: [number, boolean, string, string][] = [
      [5, about.gifts.length >= 2, `${about.name} has taken ${about.gifts.length} gifts from me tonight. Will you be the only one who stayed poor?`, `${about.name} has taken two gifts from me tonight. Will you be the only one who stayed poor?`],
      [4, about.gifts.length > 0, `${about.name} has already said yes to me. Ask, and see what ${about.name} says.`, `${about.name} has already said yes to me. Ask, and see what ${about.name} says.`],
      [3, about.healed[s.id] < about.healed[other.id], `${about.name} has spent more on ${other.name} than on you. I counted.`, `${about.name} has spent more on ${other.name} than on you. I counted.`],
      [2, about.gifts.length === 0, `${about.name} refused me. That was for you. How does it feel to owe somebody?`, `${about.name} refused me. That was for you. How does it feel to owe somebody?`],
    ];
    if (early) return { gift, about: about.id, said: true, line: s.hp < 24 ? `You are bleeding, and ${about.name} has noticed. I can fix the first of those.` : pick(r, [`You carried the last fight. Did ${about.name} thank you?`, `I am asking all three of you. Only one has to be first.`, `Three chairs, one candle. Take something. ${about.name} would.`]) };
    const fit = lines.filter(([, t]) => t === honest).sort((a, b) => b[0] - a[0]), l = fit[0] ?? lines[3]; return { gift, about: about.id, said: l[1], line: honest ? l[2] : l[3] };
  });
}
export function answer(r: Run, s: Seat, takeIt: boolean) { if (takeIt) s.gifts.push(r.offers[s.id].gift); else for (const x of r.seats) x.light++; }

// ---------------------------------------------------------------- the end
export function turn(r: Run, id: number) { const s = r.seats[id]; s.turned = true; s.light = 0; }
function finale(r: Run) {
  r.finale = true; r.fight++; r.enemies = []; r.wax = Math.max(r.wax, 1); for (const s of r.seats) { s.hp = s.max; s.fading = false; } const g = r.seats.find((s) => s.turned);
  if (g) { const d = all(g).filter((c) => !isScar(c)).map((c) => ({ ...c, free: false })); g.draw = []; g.discard = []; g.hand = []; g.burned = []; g.held = []; villain(r, g.cult, GOD[g.cult].model, GOD[g.cult].name, Math.round((TUNE.god + TUNE.perGift * g.gifts.length) * TRIM['g' + g.cult]), d, { seat: g.id, open: false, nerve: TUNE.godNerve, lays: TUNE.godLays }); }
  else villain(r, r.guardian, GOD[r.guardian].model, GOD[r.guardian].name, Math.round((TUNE.boss + TUNE.fed * r.seats.reduce((a, s) => a + s.gifts.length, 0)) * TRIM['b' + r.guardian]), darkDeck(r, r.guardian, true), { open: false, nerve: TUNE.bossNerve, lays: TUNE.bossLays }); startFight(r);
}
function pay(r: Run) { r.embers = r.seats.map((s) => (r.won === 'loyal' ? 6 : r.won === 'god' ? (s.turned ? 10 : 1) : r.won === 'humans' ? (s.turned ? 0 : 4) : 1)); }
export const foe = (r: Run): Enemy | undefined => r.enemies.find((e) => e.villain);
export { humans, standing, emit, clue };
