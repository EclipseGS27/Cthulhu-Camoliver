// Everything the rules know, as plain data: it can be saved, copied and replayed. No graphics in this folder.
import book from '../../content/cards.json' with { type: 'json' };
export type Sign = 'Blade' | 'Ward' | 'Chant' | 'Blood';
export type Cult = 'Drowned' | 'Horned' | 'Masked';
export type Nature = 'Loyal' | 'Greedy' | 'Ambitious' | 'Wounded' | 'Devout';
/** One card in somebody's deck. ink says which faces have been improved. */
export interface Card { uid: number; id: string; ink: [human: boolean, god: boolean]; free?: boolean }
export interface Seat {
  id: number; name: string; cult: Cult; nature?: Nature; plot: boolean;
  hp: number; max: number; guard: number; keep: boolean; nerve: number; ring: number; fading: boolean; lost: boolean;
  hand: Card[]; draw: Card[]; discard: Card[]; burned: Card[]; held: Card[]; ready: boolean;
  light: number; gifts: string[]; rite?: string; promised?: boolean; turned: boolean;
  signs: Sign[]; plays: number; spent: number; boost: number; bleed: number; exposed: number; shaken: number; hurt: number; blade: { dmg: number; on: number };
  /** Who I helped, by seat, over the whole run, and the last of them. */ healed: number[]; helped: number; lastHelped: number;
  /** Things done to me that last through my next turn. */ next: { nerve: number; draw: number; burn: number; noGuard: boolean; cards: number; only: number }; now: { noGuard: boolean; cards: number; only: number };
  power: number; heldFight: number; heldLast: boolean; heart: boolean; watched: boolean; tax: number; warm: number; told?: 'took' | 'refused' | 'silent';
}
export interface Laid { card: Card; target: number }
export interface Villain { cult: Cult; seat?: number; name: string; nerve: number; base: number; more: number; hand: Card[]; draw: Card[]; discard: Card[]; burned: Card[]; laid: Laid[]; lays: number; extraLay: number; extraDraw: number; open: boolean; shown: boolean; hide: number; named?: Sign; blade: boolean; decoy: number; decoyOn: number; mask: number; maskUntil: number; young: number; ready: boolean }
export interface Plan { kind: 'hit' | 'all' | 'guard' | 'heal' | 'grab' | 'walk' | 'cards' | 'none'; n: number; target: number; note?: string }
export interface Enemy { id: number; kind: string; name: string; hp: number; max: number; guard: number; keep: boolean; ring: number; plan: Plan; bleed: number; exposed: number; shaken: number; hitBy: number[]; everHit: number[]; risen: boolean; grab: number; grip: number; ate?: Sign; young: boolean; villain?: Villain }
export type Step = 'fight' | 'elite' | 'guardian' | 'reward' | 'whisper' | 'talk' | 'cross' | 'ink' | 'promise' | 'rite' | 'dark' | 'finale' | 'over';
export interface Later { at: number; kind: 'hit' | 'guard' | 'heal' | 'strike' | 'allguard'; n: number; who: number; on: number }
export interface Offer { gift: string; line: string; about: number; said: boolean }
export interface Clue { seat: number; text: string; when: string }
export interface Run {
  seed: number; rng: number; uid: number; seats: Seat[]; enemies: Enemy[]; steps: Step[]; at: number; fight: number; round: number; inFight: boolean; finale: boolean;
  wax: number; lit: number; revealed: boolean; chorus: Sign[]; mult: number; stolen: boolean; apart: number; later: Later[]; lastSign?: Sign;
  offers: Offer[]; picks: string[][]; chosen: (string | null)[]; pool: string[]; clues: Clue[]; guardian: Cult;
  won?: 'loyal' | 'boss' | 'god' | 'humans' | 'fallen'; embers: number[]; quiet?: boolean; log: string[];
}
export type Ev =
  | { t: 'round'; n: number } | { t: 'play'; who: number; card: Card; to: number; friend: number } | { t: 'hit'; who: number; on: number; seat: boolean; n: number; blocked: number; hp: number; guard: number; by: string }
  | { t: 'heal' | 'guard' | 'lose'; on: number; seat: boolean; n: number; hp: number; guard: number } | { t: 'chorus'; sign: Sign; stolen: boolean; count: number } | { t: 'bell'; sign: Sign; count: number }
  | { t: 'die'; on: number } | { t: 'fall'; on: number } | { t: 'rise'; on: number; seat: boolean } | { t: 'move'; on: number; seat: boolean; ring: number } | { t: 'spawn'; id: number } | { t: 'act'; id: number; plan: Plan } | { t: 'turnover'; id: number; card: Card; to: number }
  | { t: 'wax'; n: number } | { t: 'power'; who: number; name: string } | { t: 'plans' } | { t: 'note'; text: string; seat?: number } | { t: 'end' } | { t: 'named'; sign: Sign };

export const WAX = 20, OUTER = 13, INNER = 6;               // the full game burns 36 over three regions; this is one region
export interface Face { name: string; raw: string; text: string; inked: string; art: unknown }
export interface Entry { id: string; set: string; cult: string | null; cost: number; sign: Sign; rarity: string; human: Face; god: Face }
export const CARDS = Object.fromEntries((book.cards as unknown as Entry[]).map((c) => [c.id, c])) as Record<string, Entry>;
export const SCARS = Object.fromEntries((book.scars as { name: string; text: string }[]).map((s) => [`scar:${s.name}`, s]));
export const isScar = (c: Card) => c.id.startsWith('scar:');
export const def = (c: Card) => CARDS[c.id];
const memo = new Map<string, number[]>();
/** The numbers printed on a face, in reading order. The rules use these, so changing a card's text changes the card. */
export const numbers = (id: string, god: boolean, ink: boolean) => { const k = `${id}|${god}|${ink}`; let v = memo.get(k); if (!v) { const f = CARDS[id][god ? 'god' : 'human']; memo.set(k, v = ((ink ? f.inked : f.text).match(/\d+/g) ?? []).map(Number)); } return v; };

export const SHARED = ['shield-a-friend', 'knife-in-the-dark', 'borrowed-heart', 'read-the-stars', 'stand-together', 'last-match', 'look-at-me', 'together-now', 'bind-the-wound', 'finish-it', 'break-its-balance', 'whispered-plan', 'all-or-nothing', 'blood-oath'];
export const OWN: Record<Cult, string[]> = {
  Drowned: ['low-tide', 'drowned-hymn', 'break-like-a-wave', 'harpoon', 'hold-your-breath', 'brackish-blood', 'r-lyeh-rises'],
  Horned: ['open-vein', 'bark-skin', 'nurse-the-weak', 'gore', 'rut-and-rage', 'call-the-herd', 'tooth-and-nail'],
  Masked: ['pin-the-mask', 'second-act', 'stage-blood', 'full-house', 'understudy', 'closing-night'],
};
export const START: Record<Cult, string[]> = { Drowned: ['hook-and-line', 'sea-legs'], Horned: ['milk-and-honey', 'thorn-whip'], Masked: ['dress-rehearsal', 'behind-the-curtain'] };
export const GOD: Record<Cult, { name: string; model: string; priest: string; prefix: string; power: string; text: string }> = {
  Drowned: { name: 'Cthulhu', model: 'Cthulhu', priest: 'GC-HighPriest', prefix: 'GC', power: 'Dream', text: 'Each round one human sleeps, and plays only 1 card.' },
  Horned: { name: 'Shub-Niggurath', model: 'ShubNiggurath', priest: 'BG-HighPriest', prefix: 'BG', power: 'A Thousand Young', text: 'Two Ghouls claw up each round. Every third round, one is a Dark Young.' },
  Masked: { name: 'Hastur', model: 'Hastur', priest: 'YS-HighPriest', prefix: 'YS', power: 'Do Not Say It', text: 'He names a Sign. Anyone who plays it takes 5.' },
};
export const POWER: Record<Cult, { name: string; text: string }> = {
  Drowned: { name: 'Tide', text: 'Once per fight, push every enemy out one ring.' }, Horned: { name: 'Offering', text: 'Once per round, lose 4 Vigor to heal a friend for 8.' }, Masked: { name: 'Cue', text: 'Once per round, hold back a card. Next round it plays free.' },
};
export const RITES: Record<Cult, [string, string][]> = {
  Drowned: [['Salt Skin', 'The first time each round an enemy changes rings, gain 3 Guard.'], ['Undercurrent', 'Your attacks ignore the penalty at the Edge.'], ['Drowned Choir', 'Your Chants also heal the friend with the least Vigor for 2.']],
  Horned: [['Thick Milk', 'Your healing can take a friend 6 past full Vigor.'], ['Scab Over', 'After each round you lost Vigor, gain 4 Guard.'], ['Red Thread', 'Whenever you heal a friend, you heal 2 as well.']],
  Masked: [['Method Actor', 'The first card you hold back each fight plays twice.'], ['Good Reviews', 'When a friend attacks an enemy you attacked, you both gain 2 Guard.'], ['Wings', 'Held cards still count toward the Chorus of the round you held them.']],
};
export const GIFTS: Record<string, { text: string; trace: string }> = {
  'The Pallid Mask': { text: 'Your first card each fight is free.', trace: 'spent more Nerve in one round than they had' }, 'Salt in the Blood': { text: 'Your attacks do 2 more damage.', trace: 'hit for 2 more than the card says' },
  'A Second Heart': { text: 'You return from 0 Vigor once.', trace: 'should have been Fading, and was not' }, 'Borrowed Eyes': { text: 'You see plans in the Dark.', trace: 'blocked something nobody could see' },
  'Deep Pockets': { text: 'Draw 1 more card each round.', trace: 'was holding six cards' }, 'Good Teeth': { text: 'Heal 2 whenever you deal 8 or more.', trace: 'gained Vigor out of nowhere after a hit' },
  'Warm Coat': { text: 'Start every fight with 6 Guard.', trace: 'had Guard up before anybody moved' }, 'Second Shadow': { text: 'Your first Blade each fight hits again for 3.', trace: 'landed two hits with one card' },
  'The Good Chair': { text: 'Damage to you is never more than 9.', trace: 'was hit hard, and it barely showed' }, 'Quiet Shoes': { text: 'Enemies choose you last.', trace: 'went a whole fight without being chosen' },
};
export const SIGNS: Sign[] = ['Blade', 'Ward', 'Chant', 'Blood'];
