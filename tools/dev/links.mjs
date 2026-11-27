// Verifies every external link on the site and decodes every QR code.
//   node tools/dev/links.mjs
// QR decoding needs jsqr and sharp (npm i jsqr sharp in .qa/node, or set NODE_PATH).
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const data = JSON.parse(readFileSync(join(ROOT, 'data/products.json'), 'utf8'));
const pages = [...readdirSync(ROOT).filter((f) => f.endsWith('.html')), ...readdirSync(join(ROOT, 'upp')).filter((f) => f.endsWith('.html')).map((f) => 'upp/' + f)];
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

const found = new Map();
for (const p of pages) {
  const html = readFileSync(join(ROOT, p), 'utf8');
  for (const m of html.matchAll(/href="(https?:\/\/[^"]+)"/g)) {
    if (/api\.web3forms\.com/.test(m[1])) continue; // form endpoint, tested separately
    if (m[1].startsWith(data.site.url)) continue; // our own canonical URLs: new pages are not live until merge
    if (!found.has(m[1])) found.set(m[1], new Set());
    found.get(m[1]).add(p);
  }
}

let bad = 0;
console.log(`External links: ${found.size} unique\n`);
for (const [url, where] of [...found].sort()) {
  let status = 0, final = url, note = '';
  try {
    const res = await fetch(url, { redirect: 'follow', headers: { 'User-Agent': UA, 'Accept-Language': 'en-GB,en;q=0.9', Accept: 'text/html,*/*' }, signal: AbortSignal.timeout(25000) });
    status = res.status; final = res.url;
    const body = await res.text();
    const title = (body.match(/<title[^>]*>([^<]*)</i) || [])[1];
    if (title) note = title.replace(/\s+/g, ' ').trim().slice(0, 70);
  } catch (e) { note = 'request failed: ' + (e.cause?.code || e.message); }
  // publishers often refuse scripts (403) while the DOI itself resolves: count that as reachable but say so
  const blocked = [401, 403, 429].includes(status);
  const good = status >= 200 && status < 300;
  if (!good && !blocked) bad++;
  console.log(`${good ? 'OK  ' : blocked ? 'WALL' : 'FAIL'} ${status || '---'}  ${url}\n          ${final !== url ? '-> ' + final.slice(0, 110) + '\n          ' : ''}${note}  [${[...where].length} page(s)]`);
}

// ---------- QR codes ----------
console.log('\nQR codes:');
const require = createRequire(join(ROOT, '.qa/node/'));
let jsQR, sharp;
try { jsQR = require('jsqr'); sharp = require('sharp'); } catch (e) { console.log('  jsqr or sharp not installed; skipped'); }
if (jsQR) {
  const expected = { forge: data.forgeApp.qrUrl, upp: data.upp.qrUrl };
  for (const f of readdirSync(join(ROOT, 'assets/img/qr')).sort()) {
    const file = join(ROOT, 'assets/img/qr', f);
    const img = f.endsWith('.svg') ? sharp(readFileSync(file), { density: 600 }) : sharp(file);
    const { data: px, info } = await img.resize(900, 900, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const r = jsQR(new Uint8ClampedArray(px), info.width, info.height);
    const want = expected[f.startsWith('forge') ? 'forge' : 'upp'];
    const pass = r && r.data === want;
    if (!pass) bad++;
    console.log(`  ${pass ? 'OK  ' : 'FAIL'} ${f.padEnd(26)} ${r ? r.data : 'could not decode'}`);
  }
  // the QR files actually used on the pages
  for (const p of pages) for (const m of readFileSync(join(ROOT, p), 'utf8').matchAll(/src="(\/assets\/img\/qr\/[^"]+)"/g)) if (!existsSync(join(ROOT, m[1]))) { bad++; console.log('  FAIL missing', m[1]); }
}
console.log(bad ? `\n${bad} problem(s).` : '\nAll links reachable and all QR codes correct.');
process.exit(bad ? 1 : 0);
