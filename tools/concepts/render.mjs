// node tools/concepts/render.mjs [shot...]   Needs playwright, three and the @fontsource packages: set MODULES to the node_modules that has the last two.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(import.meta.dirname, '../..'), mod = process.env.MODULES ?? root + '/node_modules';
const types = { '.js': 'text/javascript', '.html': 'text/html', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, a) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u.startsWith('/three/') ? mod + u : u.startsWith('/fonts/') ? mod + '/@fontsource' + u.slice(6) : u.startsWith('/assets/') ? root + u : root + '/tools/concepts' + (u === '/' ? '/index.html' : u);
  fs.readFile(f, (e, b) => { a.writeHead(e ? 404 : 200, { 'content-type': types[path.extname(f)] ?? 'application/octet-stream' }); a.end(b); }); }).listen(0);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const shots = process.argv.length > 2 ? process.argv.slice(2) : ['table', 'fight', 'whisper', 'reveal', 'cards'];
await Promise.all(shots.map(async (s) => { const p = await b.newPage({ viewport: { width: 1920, height: s === 'cards' ? 980 : 1080 } }); p.on('console', (m) => m.type() === 'error' && console.log(s, m.text())); p.on('pageerror', (e) => console.log(s, e.message));
  await p.goto(`http://localhost:${srv.address().port}/?shot=${s}`); await p.waitForFunction('window.done', null, { timeout: 110000 }); await p.screenshot({ path: `${root}/docs/img/${s}.jpg`, quality: 88, type: 'jpeg' }); console.log('ok', s); }));
await b.close(); srv.close();
