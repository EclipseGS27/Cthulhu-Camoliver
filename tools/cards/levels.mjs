// Checks content/levels/*.txt and writes content/levels.json. node tools/cards/levels.mjs
import fs from 'node:fs'; import path from 'node:path'
import { FIGURE } from './figures.mjs'
const root = path.resolve(import.meta.dirname, '../..'), dir = root + '/content/levels/', bad = [], rows = f => fs.readFileSync(dir + f + '.txt', 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#'), split = (l, n) => { const p = l.split(' | '); if (p.length !== n) bad.push(`${p[0]} ${p[1] ?? ''}: ${p.length} parts, needs ${n}`); return p }
const icon = i => { if (!fs.existsSync(`${root}/assets/hud/${i}.png`)) bad.push('no icon ' + i); return i }, clips = JSON.parse(fs.readFileSync(root + '/assets/models/clips.json')), glb = fs.readFileSync(root + '/assets/models/props.glb'), props = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12))).nodes.map(n => n.name)
const cults = {}; let c, seen = new Set()
for (const l of rows('cults')) { if (l[0] === '[') { cults[c = l.slice(1, -1)] = { rite: [], vow: [], aspect: [] }; continue }
  const [kind, name, text, pic] = split(l, 4); if (seen.has(name)) bad.push('name used twice: ' + name); seen.add(name); if (text.length > 125) bad.push(`${name}: too long (${text.length})`)
  if (kind === 'aspect') { const [f, clip, at] = pic.split(' '); if (!FIGURE[f] || (clip !== 'Attack' && !clips[FIGURE[f]][clip])) bad.push('no picture ' + pic); cults[c].aspect.push({ name, text, ink: cults[c].aspect.length * 2, art: [{ model: FIGURE[f], clip, at: +at }] }) } else if (kind === 'rite' || kind === 'vow') cults[c][kind].push({ name, text, icon: icon(pic) }); else cults[c][kind] = { name, text, icon: icon(pic) } }
for (const [n, x] of Object.entries(cults)) if (x.rite.length !== 3 || x.vow.length !== 2 || x.aspect.length !== 3 || !x.power || !x.priest) bad.push(n + ' is incomplete')
const relics = rows('relics').map(l => { const [name, human, god, pic, from] = split(l, 5); return { name, human, god, ...(props.includes(pic) ? { prop: pic } : { icon: icon(pic) }), unlock: from === 'unlock' } })
const cards = JSON.parse(fs.readFileSync(root + '/content/cards.json')).cards, names = new Set([...cards.map(x => x.human.name), ...relics.map(r => r.name), ...Object.values(cults).flatMap(x => [x.power, x.priest, ...x.rite, ...x.vow].map(y => y.name))])
const gifts = rows('gifts').map(l => { const [name, gift, trace, cover] = split(l, 4); return { name, gift, trace, cover } })
const embers = rows('embers').map(l => { const [branch, name, cost, text] = split(l, 4); return { branch, name, cost: +cost, text } }), trophies = rows('trophies').map(l => { const [name, how, get] = split(l, 3); return { name, how, get } })
if (relics.length !== 30 || relics.filter(r => r.unlock).length !== 12) bad.push('relics: need 30, 12 of them unlocked'); if (gifts.length !== 24) bad.push('need 24 gifts')
for (const g of gifts) for (const w of g.cover.split(', ')) if (/^[A-Z].* [A-Z]/.test(w) && !names.has(w)) bad.push(`${g.name}: no card, rite or relic called "${w}"`)
if (/\u2014/.test(['cults', 'relics', 'gifts', 'embers', 'trophies'].map(f => fs.readFileSync(dir + f + '.txt', 'utf8')).join(''))) bad.push('em dash')
if (bad.length) { console.log(bad.join('\n')); process.exit(1) }
fs.writeFileSync(root + '/content/levels.json', JSON.stringify({ cults, relics, gifts, embers, trophies }) + '\n')
const each = embers.filter(e => /each cult/.test(e.text)), total = embers.reduce((a, e) => a + e.cost * (each.includes(e) && /Beginning/.test(e.name) ? 7 : 1), 0)
console.log(`${Object.keys(cults).length} cults x (3 rites + 2 vows + 3 aspects + priest) = ${Object.keys(cults).length * 9} level-ups, ${relics.length} relics, ${gifts.length} gifts, ${embers.length} Ember unlocks costing ${total}, ${trophies.length} trophies`)
