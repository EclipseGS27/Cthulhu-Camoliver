// Small helpers for the page: cards, icons, numbers that float up, and pages that wait for an answer.
import css from './style.css?raw';
import { CARDS, isScar, SCARS, type Card, type Cult, type Sign } from '../engine/state.ts';
import book from '../../content/cards.json';
import { sound } from './audio';
document.head.append(Object.assign(document.createElement('style'), { textContent: css }));
export const $ = <E extends HTMLElement = HTMLElement>(q: string, on: ParentNode = document) => on.querySelector<E>(q)!;
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const wait = (ms: number) => new Promise<void>((f) => setTimeout(f, ms));
export const icon = (n: string, alt = '') => `<img src="./hud/${n}.png" alt="${alt}" draggable="false">`;
export const SIGN: Record<Sign, string> = { Blade: 'claw', Ward: 'miss', Chant: 'book', Blood: 'heart' };
export const CULT: Record<Cult, string> = { Drowned: 'GC', Horned: 'BG', Masked: 'YS' };
export const sign = (s: Sign) => icon(SIGN[s], s);
const place = new Map<string, [string, number, number]>(); { const n: Record<string, number> = {}; const all = book.cards as { id: string; set: string }[]; for (const c of all) n[c.set] = (n[c.set] ?? 0) + 1; const k: Record<string, number> = {}; for (const c of all) { place.set(c.id, [c.set, k[c.set] = (k[c.set] ?? -1) + 1, n[c.set]]); } }
const pic = (set: string, i: number, n: number) => `<span class="pic" style="background-image:url(./cards/${set}.webp);background-position:${(i % 8) / 7 * 100}% ${n > 8 ? Math.floor(i / 8) / (Math.ceil(n / 8) - 1) * 100 : 0}%"></span>`;
const words = (raw: string, ink: boolean) => esc(raw).replace(/\[\+ (.+?)\]/g, ink ? '<b>$1</b>' : '').replace(/\{([^/}]*)\/([^}]*)\}/g, ink ? '<b>$2</b>' : '$1').replace(/\b1 (fewer )?(round|card|Ghoul)s\b/g, '1 $1$2');
export function face(c: Card, god = false, pay?: number) {
  if (isScar(c)) { const s = SCARS[c.id], i = Object.keys(SCARS).indexOf(c.id); return `<div class="card"><h3>${s.name}</h3>${pic('scars', i, 8)}<p>${s.text}</p></div>`; }
  const d = CARDS[c.id], f = god ? d.god : d.human, ink = c.ink[god ? 1 : 0], [set, i, n] = place.get(c.id)!, p = pay ?? d.cost, t = ink ? f.inked : f.text;
  return `<div class="card ${god ? 'god' : ''}"><h3 class="${f.name.length > 16 ? 'two' : ''}">${esc(f.name)}</h3>${pic(set, i * 2 + +god, n * 2)}<p class="${t.length > 84 ? 'long' : ''}">${words(f.raw, ink)}</p><span class="cost ${p < d.cost ? 'free' : ''}">${p}</span><span class="sign">${sign(d.sign)}</span><span class="foot">${icon(d.cult ? CULT[d.cult as Cult] : 'fit')}</span>${ink ? `<img class="inked" src="./hud/log.png" alt="inked">` : ''}</div>`;
}
export const over = $('#over'), air = $('#air'), black = $('#black');
/** Put up a page and wait for one of its [data-go] buttons. */
export function page(html: string, o: { id?: string; keep?: boolean; bind?: (el: HTMLElement, done: (v: string) => void) => void; wait?: number; auto?: string } = {}) {
  return new Promise<string>((ok) => { over.innerHTML = `<div class="shade" ${o.id ? `id="${o.id}"` : ''}>${html}</div>`; const el = over.firstElementChild as HTMLElement; let over_ = false; const done = (v: string) => { if (over_) return; over_ = true; clearTimeout(clock); if (!o.keep) over.innerHTML = ''; ok(v); }, clock = o.wait ? window.setTimeout(() => done(o.auto ?? ''), o.wait) : 0;
    el.addEventListener('click', (e) => { const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-go]'); if (b && !b.disabled) done(b.dataset.go!); }); o.bind?.(el, done); (el.querySelector<HTMLElement>('[data-go][autofocus]') ?? null)?.focus({ preventScroll: true }); });
}
export const btn = (go: string, text: string, red = false) => `<button class="btn ${red ? 'red' : ''}" data-go="${go}">${text}</button>`;
export const plate = (go: string, ic: string, name: string, text: string, more = '') => `<button class="plate" data-go="${esc(go)}">${icon(ic)}<h3>${esc(name)}</h3><p>${esc(text)}</p>${more}</button>`;
export function num(x: number, y: number, text: string, kind: string) { const e = document.createElement('div'); e.className = `num ${kind}`; e.innerHTML = text; e.style.left = `${x + (Math.random() - .5) * 26}px`; e.style.top = `${y}px`; air.append(e); setTimeout(() => e.remove(), 1200); }
export function shout(text: string, small = '', quiet = false) { const e = document.createElement('div'); e.className = `shout ${quiet ? 'quiet' : ''}`; e.innerHTML = `${text}${small ? `<small>${small}</small>` : ''}`; air.append(e); setTimeout(() => e.remove(), 2350); }
export function toss(html: string, x: number, y: number, kind = '') { const e = document.createElement('div'); e.className = `toss ${kind}`; e.innerHTML = html; e.style.left = `${x}px`; e.style.top = `${y}px`; air.append(e); setTimeout(() => e.remove(), kind ? 2000 : 1500); }
export const bad = () => sound('no');
export const store = { get: <X,>(k: string, or: X): X => { try { return JSON.parse(localStorage.getItem(k) ?? 'null') ?? or; } catch { return or; } }, set: (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } } };
