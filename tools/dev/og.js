// Builds the 1200x630 Open Graph images from real assets and the site's own type.
//   node tools/dev/og.js http://localhost:8000
// Writes assets/img/og/og-<page>.png. Phones and the journal are shown whole, never cropped.
const pw = require('./pw');
const path = require('path');
const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '');
const out = path.join(__dirname, '..', '..', 'assets', 'img', 'og');

const phone = (name) => `<img class="ph" src="/assets/img/app/${name}-900.webp" alt="">`;
const CARDS = {
  home: { label: 'Built Not Born', head: 'The man you want to become is <em>built, not born.</em>', media: `<span class="bk"><img src="/assets/img/journal/cover-900.webp" alt=""></span>${phone('home')}` },
  app: { label: 'FORGE App · iPhone', head: 'Your words. <em style="white-space:nowrap">A new perspective.</em>', media: phone('home') + phone('reflection') },
  journal: { label: 'FORGE Journal · £14.99', head: 'Ninety days. One honest page at a time.', media: `<span class="bk big"><img src="/assets/img/journal/cover-900.webp" alt=""></span>` },
  business: { label: 'Built Not Born for Business', head: 'Support the person behind the employee.', media: phone('home') },
  tools: { label: 'Upp · NFC Alarm Clock', head: 'Up and out. <em>Scan to stop.</em>', media: `<img class="shot" src="/assets/img/upp/upp-01-get-up-800.webp" alt=""><img class="icon" src="/assets/img/upp/upp-icon-512.webp" alt="">` },
  science: { label: 'Our Science', head: 'The thinking behind FORGE.', media: '', ghost: true },
  about: { label: 'About', head: 'Nobody arrives <em>finished.</em>', media: '', ghost: true },
  community: { label: 'Community', head: 'Follow <em>along.</em>', media: '', ghost: true },
};

const html = (c) => `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/assets/css/site.css">
<style>
  html,body{margin:0;width:1200px;height:630px;overflow:hidden;background:#070707}
  .card{position:relative;width:1200px;height:630px;display:grid;grid-template-columns:${c.media ? '1fr auto' : '1fr'};align-items:center;gap:56px;padding:64px 72px;box-sizing:border-box;color:var(--bone);
    background:radial-gradient(ellipse 70% 90% at 50% 120%,rgba(232,163,61,.2),transparent 62%),#070707}
  .text{position:relative;z-index:2;align-self:stretch;display:flex;flex-direction:column;justify-content:space-between}
  .lab{font:500 20px/1.3 var(--font-body);letter-spacing:.2em;text-transform:uppercase;color:var(--molten)}
  h1{font:400 ${c.media ? 68 : 92}px/1.02 var(--font-display);letter-spacing:-.012em;margin:18px 0 0;max-width:${c.media ? '13ch' : '15ch'}}
  h1 em{font-style:italic;color:var(--ember)}
  .brand{display:flex;align-items:center;gap:14px;font:600 20px/1 var(--font-body);letter-spacing:.2em;text-transform:uppercase}
  .brand i{width:9px;height:9px;background:var(--ember);transform:rotate(45deg)}
  .media{position:relative;z-index:2;display:flex;align-items:center;gap:28px}
  .ph{height:502px;width:auto}
  .bk{display:block;height:440px;border-radius:3px 7px 7px 3px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(0,0,0,.8)}
  .bk.big{height:502px}
  .bk img{height:100%;width:auto;display:block}
  .shot{height:502px;width:auto;border-radius:22px}
  .icon{width:132px;height:132px;border-radius:22.37%}
  .ghost{position:absolute;right:56px;top:50%;transform:translateY(-50%);z-index:1;font:400 150px/.84 var(--font-display);letter-spacing:.05em;text-transform:uppercase;text-align:right;color:transparent;-webkit-text-stroke:1px rgba(201,150,63,.3)}
  .ghost span{display:block}
</style></head><body><div class="card">
  ${c.ghost ? '<div class="ghost"><span>Built</span><span>Not</span><span>Born</span></div>' : ''}
  <div class="text"><div><div class="lab">${c.label}</div><h1>${c.head}</h1></div><div class="brand"><i></i>Built Not Born</div></div>
  ${c.media ? `<div class="media">${c.media}</div>` : ''}
</div></body></html>`;

(async () => {
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const [name, card] of Object.entries(CARDS)) {
    await page.goto(base + '/404.html', { waitUntil: 'domcontentloaded' }); // same origin, so /assets resolves
    await page.setContent(html(card), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const file = path.join(out, `og-${name}.png`);
    await page.screenshot({ path: file, type: 'png' });
    console.log('wrote', path.relative(process.cwd(), file));
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
