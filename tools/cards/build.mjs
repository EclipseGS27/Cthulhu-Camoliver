// Reads content/cards/*.txt, checks every card, writes content/cards.json.
//   node tools/cards/build.mjs            check and build
//   node tools/cards/build.mjs --accept   also accept new one-of-a-kind sentences into content/cards/unique.txt
import fs from 'node:fs'; import path from 'node:path'
const root = path.resolve(import.meta.dirname, '../..'), dir = root + '/content/cards/', errors = [], fail = (c, m) => errors.push(`${c}: ${m}`)
const CULTS = { drowned: 'Drowned', horned: 'Horned', masked: 'Masked', faceless: 'Faceless', hungry: 'Hungry', sleeping: 'Sleeping', key: 'Key' }, SIGN = { B: 'Blade', W: 'Ward', C: 'Chant', H: 'Blood' }, RARE = { s: 'starter', c: 'common', u: 'uncommon', r: 'rare', f: 'forbidden' }
import { FIGURE } from './figures.mjs'
const clips = JSON.parse(fs.readFileSync(root + '/assets/models/clips.json')), WHEN = { Guard: .42, Chant: .47, Blood: .5, Help: .34, Step: .45, Back: .42, Listen: .5, Fall: .5, Fading: .3, Stay: .45, Turn: .72, Win: .42, Enter: .6, Ready: .3, Trick: .5, Stagger: .08, Lay: .29, Gloat: .4, Caught: .56, Attack: .5, Hurt: .1, Death: .4, Idle: 0 }
const art = (c, s) => s.split('&').map(x => { const [f, clip, t] = x.trim().split(' '); const m = FIGURE[f]; if (!m) fail(c, `no figure "${f}"`); else if (!['Idle', 'Attack', 'Hurt', 'Death'].includes(clip) && !clips[m][clip]) fail(c, `${m} has no clip ${clip}`); return { model: m, clip, at: t ? +t : WHEN[clip] } })

// ---- the rules language. N is any number (or an inked pair), P is a person, S a Sign
const N = '(?:N|half|full|a quarter|double|triple|once|twice|three times|one|none)', HU = '(?:a human|every human|the human [a-z ]+?|one human|them|whoever [a-z ]+?|a random human)', WHO = '(?:You|A friend|All three|Both friends|Each friend|Every friend|Two of you|Both of you|Both|They|A human|Every human|Humans)', RING = '(?:the Light|the Edge|the Dark)'
const RULES = [   // [operation, pattern]
  ['damage', `[Dd]eal ${N}(?: more)?(?: damage)?(?: to (?:${HU}|every enemy(?: in one ring)?|an enemy in each ring|two different enemies|a random enemy, five times|the other|every human in two rings|enemies in the Dark|the friend who healed you most|the last friend you helped|the human with the least Vigor|the human you named|it|whoever .+))?(?:, then ${N} to the other)?(?: as well)?`], ['damage.cost', `(?:The nearest friend|A friend) takes ${N}`],
  ['damage.scale', `[Dd]eal ${N}(?: more)?(?: to (?:every human|a human|you))? for (?:each|every) .+?(?:, up to N)?`], ['guard', `(?:${WHO} )?[Gg]ains? ${N}(?: more)? Guard(?: for each .+)?`], ['guard.keep', 'Keep it(?: next round)?'], ['guard.more', `gain ${N} more(?: for each .+)?`], ['guard.mirror', "Gain Guard equal to a friend's Guard"], ['guard.steal', `Take (?:${N}|all) Guard from .+`], ['guard.strip', 'Remove all Guard from every human'], ['guard.double', 'Double your Guard'], ['guard.lose', 'Lose all your Guard'],
  ['heal', `(?:${WHO} |you |they )?[Hh]eals?(?: the friend with the least Vigor for)? ${N}(?: more)?(?: each round (?:for N rounds|until you are hurt))?(?: for each .+| if a human is Fading)?`], ['heal.drain', 'Heal (?:what you deal|the same)'], ['vigor.lose', `(?:${WHO} )?(?:[Ll]oses? ${N} Vigor(?: each round.*| for good)?|loses half their Vigor)`], ['vigor.steal', `(?:Steal|Take) ${N} Vigor from .+`], ['vigor.give', `Move ${N} Vigor from you to a friend`], ['vigor.swap', 'Swap Vigor with a friend'],
  ['draw', `(?:${WHO} |all three |they )?[Dd]raws? ${N}(?: more| of them| fewer cards.*| less)?(?: if a human was not helped this round)?`], ['nerve', `(?:${WHO} |each )?[Gg]ains? ${N}(?: more)? Nerve`], ['nerve.steal', `Steal ${N} Nerve from the last friend you helped`], ['nerve.lose', `(?:They lose|A human loses) ${N} Nerve next round`], ['burn', `Burn (?:this|one|(?:a|N) cards?(?: from (?:it|each|your hand|a human's hand))?|${N} of them)`],
  ['push', `[Pp]ush (?:it|a human|every human|every enemy) out one ring|Push every enemy at the Edge into the Dark`], ['pull', '[Pp]ull (?:it in one ring|them to the Edge)'], ['move', '(?:You|All three) may move one ring|Move every human to the Edge|Move each human to a different ring'], ['swap.ring', "Swap rings with a friend|You and a friend may swap rings|Swap two humans' rings"], ['pin', '(?:They|An enemy|A human) cannot change rings (?:this|next) round|A human cannot change rings for N rounds'],
  ['bleed', `(?:It|A human|Every human|Every enemy) bleeds ${N}`], ['exposed', `(?:It is|They are) Exposed ${N}`], ['shaken', `(?:An enemy|An enemy that attacks this round|Every enemy|Every human|Both|A human) (?:is|are) Shaken ${N}(?: for 2 rounds)?`], ['stagger', 'It loses its plan'], ['reveal', 'Show every hidden plan this round|Show plans in the Dark for N rounds'], ['peek.hand', "See (?:one|every) human's hand(?: next round)?"], ['reach', 'This can reach the Dark'], ['pierce', 'This ignores Guard'],
  ['summon', `[Ss]ummon (?:a|${N}|a Dark) ?(?:Ghouls?|Young|Deep One)(?: first)?`], ['young.attack', `Each of your young attacks ${N}|Your young deal ${N} more this round`], ['cannot', '(?:A human|Humans|Friends|Enemies|You) (?:cannot|can only) .+'], ['fewer.cards', `(?:A human|Every human) (?:heals 4 and )?plays (?:only )?${N} (?:fewer )?cards next round`], ['candle', `The candle (?:gains|loses) ${N} wax`], ['revive', 'Bring (?:a Fading friend|back all three).*'], ['sleep', 'Go to sleep|Sleep for N rounds|Wake'], ['take', `Take ${N} Nerve from next round`], ['cheaper', `(?:It|They) costs? ${N}(?: less| more)?(?: this round)?`],  ['damage.if', `[Dd]eal ${N} more if .+`], ['stronger', `(?:They|It) deals? ${N} more(?: with each attack this round)?`], ['choose', '(?:Name|Choose|Guess) (?:a|the next) (?:human|Sign|second Sign|card)(?: .+)?'], ['damage.other', `(?:The other|they|whoever .+?) takes? ${N}`], ['once', 'Once a finale'], ['damage.swap', 'Your next card .+|The next (?:attack|enemy attack|N damage) .+'], ['chorus', 'The next (?:Chorus|Sign) .+'],
  ['copy', '(?:Play|Copy|Take|Put) (?:the|a|N|one|your|three)? ?(?:last |best |strongest )?(?:cards?|copy|copies|attack|of them) .+'], ['peek', '(?:See|Look at) .+'], ['show', 'Show .+'], ['guard.more', `Gain ${N} more for each .+`],
]
const CASE = [['if', /^If (.+?), (.+)$/], ['next', /^(?:Next round|In N rounds), (.+)$/], ['then', /^Then (.+)$/], ['fight', /^This fight: (.+)$/], ['when', /^[Ww]hen(?:ever)? (.+?), (.+)$/]]
const compiled = RULES.map(([op, p]) => [op, new RegExp(`^(?:${p})$`)]), uniqueFile = dir + 'unique.txt', known = new Set(fs.existsSync(uniqueFile) ? fs.readFileSync(uniqueFile, 'utf8').split('\n').filter(Boolean) : []), used = new Set(), fresh = new Set()
const cap = s => s[0].toUpperCase() + s.slice(1)
function read(s) {
  for (const [k, r] of CASE) { const m = s.match(r); if (m) { const body = read(m.at(-1)); if (body.op !== 'unique') return { [k]: k === 'if' || k === 'when' ? m[1] : true, ...body } } }
  for (const v of [s, cap(s)]) for (const [op, r] of compiled) if (r.test(v)) return { op }
  const both = s.match(/^(.+?) and (.+)$/); if (both) { const a = read(both[1]), b = read(both[2]); if (a.op !== 'unique' && b.op !== 'unique') return { op: a.op, and: b.op } }
  return { op: 'unique' }
}
const one = t => t.replace(/\b1 (fewer )?(round|card|Ghoul)s\b/g, (_, f, w) => '1 ' + (f ?? '') + w), plain = t => one( t.replace(/\[\+ (.+?)\]/g, '').replace(/\{([^/}]*)\/[^}]*\}/g, '$1').replace(/\s+/g, ' ').trim()), inked = t => one(t.replace(/\[\+ (.+?)\]/g, '$1').replace(/\{[^/}]*\/([^}]*)\}/g, '$1').replace(/\s+/g, ' ').trim())
function face(card, name, text, pic) {
  if (!/\{[^}]+\/[^}]+\}|\[\+ /.test(text)) fail(name, 'ink changes nothing'); if (!/[.?!]\]?$/.test(text)) fail(name, 'text must end with a full stop'); if (/\u2014/.test(text + name)) fail(name, 'em dash'); if (plain(text).length > 122 || inked(text).length > 142) fail(name, `too long (${plain(text).length}, inked ${inked(text).length})`)
  const rules = inked(text).split(/(?<=\.)\s+/).map(s => s.replace(/\.$/, '')).filter(Boolean).map(s => { const r = read(s.replace(/\b\d+\b/g, 'N')); if (r.op === 'unique') { used.add(s); if (!known.has(s)) fresh.add(s) } return { ...r, text: s } })
  return { name, raw: text, text: plain(text), inked: inked(text), art: art(name, pic), rules }
}
const cards = []
for (const f of ['shared', ...Object.keys(CULTS), 'forbidden']) for (const line of fs.readFileSync(dir + f + '.txt', 'utf8').split('\n')) {
  if (!line.trim() || line[0] === '#') continue
  const p = line.split(' | '); if (p.length !== 7) { fail(line.slice(0, 40), `has ${p.length} parts, needs 7`); continue }
  const [cost, sign, rarity, cult] = p[0].split(' '), id = p[1].toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (!SIGN[sign] || !RARE[rarity]) fail(p[1], 'bad sign or rarity')
  cards.push({ id, set: f === 'forbidden' ? 'forbidden' : f, cult: f === 'shared' ? null : f === 'forbidden' ? cult : CULTS[f], cost: +cost, sign: SIGN[sign], rarity: RARE[rarity], human: face(id, p[1], p[2], p[3]), god: face(id, p[4], p[5], p[6]) })
}
const scars = fs.readFileSync(dir + 'scars.txt', 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => { const [name, text, pic] = l.split(' | '); return { name, text, art: art(name, pic) } })

// ---- the whole set
const count = (k, l = cards) => l.reduce((o, c) => (o[k(c)] = (o[k(c)] || 0) + 1, o), {}), want = { shared: 30, forbidden: 21, ...Object.fromEntries(Object.keys(CULTS).map(c => [c, 20])) }
for (const [s, n] of Object.entries(want)) if (count(c => c.set)[s] !== n) fail(s, `has ${count(c => c.set)[s]} cards, needs ${n}`)
for (const [k, n] of Object.entries(count(c => c.human.name))) if (n > 1) fail(k, 'name used twice')
const pics = new Map(); for (const [n, a] of [...cards.flatMap(c => [[c.human.name, c.human.art], [c.god.name + ' (god)', c.god.art]]), ...scars.map(s => [s.name, s.art])]) { const k = a.map(x => `${x.model} ${x.clip} ${x.at}`).sort().join(' & '); if (pics.has(k)) fail(n, `same picture as ${pics.get(k)}: ${k}`); pics.set(k, n) }
for (const s of Object.keys(CULTS)) { const l = cards.filter(c => c.set === s), by = count(c => c.sign, l); for (const g of Object.values(SIGN)) if ((by[g] || 0) < 3) fail(s, `only ${by[g] || 0} ${g} cards, so Chorus is hard to join`); if (l.filter(c => c.rarity === 'starter').length !== 2) fail(s, 'needs exactly 2 starters') }

// ---- a rough price check: plain one-shot damage or Guard only, for the common single-target cards
const PRICE = { 0: [2, 6], 1: [4, 12], 2: [7, 17], 3: [12, 34] }
for (const c of cards) if (c.rarity !== 'forbidden') for (const side of ['human', 'god']) { const m = c[side].text.match(/^Deal (\d+)( to a human)?\.$/) ?? c[side].text.match(/^Gain (\d+) Guard\.$/); if (m && (+m[1] < PRICE[c.cost][0] || +m[1] > PRICE[c.cost][1])) fail(c[side].name, `${m[1]} for ${c.cost} Nerve is off the scale`) }

if (process.argv.includes('--accept')) { fs.writeFileSync(uniqueFile, [...used].sort().join('\n') + '\n'); fresh.clear() }
for (const s of fresh) fail('unknown rule', `"${s}" (fix the wording, or run with --accept if it really is one of a kind)`)
if (errors.length) { console.log(errors.join('\n')); console.log(`\n${errors.length} problems. Nothing written.`); process.exit(1) }
fs.writeFileSync(root + '/content/cards.json', JSON.stringify({ cards, scars }) + '\n')
const faces = cards.flatMap(c => [c.human, c.god]), shared = faces.filter(f => f.rules.every(r => r.op !== 'unique')).length
console.log(`${cards.length} cards, ${faces.length} faces, ${scars.length} scars, ${pics.size} different pictures`); console.log('signs', count(c => c.sign), 'cost', count(c => c.cost)); console.log(`${shared} faces are built only from ${RULES.length} shared rules. ${faces.length - shared} need a rule of their own (${used.size} sentences).`)
