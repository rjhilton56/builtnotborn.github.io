// QA screenshots. Captures the first screen and the full page of every page at each width,
// and reports horizontal overflow, console errors, failed requests and the number of h1 elements.
//
//   node tools/dev/shoot.js <baseUrl> <outDir> [--pages a.html,b.html] [--widths 375,390]
//                           [--fold | --full] [--reduced] [--engine chromium|webkit] [--png]
const pw = require('./pw');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const base = args[0].replace(/\/$/, '');
const outDir = args[1];
const opt = (name, def) => { const i = args.indexOf('--' + name); return i > -1 ? args[i + 1] : def; };
const flag = (name) => args.includes('--' + name);
const ALL = 'index.html,app.html,journal.html,business.html,tools.html,science.html,about.html,community.html,privacy.html,terms.html,confirmed.html,upp/privacy.html,upp/support.html,404.html';
const pages = opt('pages', ALL).split(',');
const widths = opt('widths', '375,390,768,1024,1440').split(',').map(Number);
const HEIGHTS = { 375: 667, 390: 844, 768: 1024, 1024: 768, 1440: 900 };
const wantFold = flag('fold') || !flag('full');
const wantFull = flag('full') || !flag('fold');
const engine = opt('engine', 'chromium');
const ext = flag('png') ? 'png' : 'jpg';

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await pw[engine].launch();
  const report = [];
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: HEIGHTS[w] || 900 },
      deviceScaleFactor: 1,
      isMobile: engine === 'chromium' ? w < 768 : undefined,
      hasTouch: w < 1024,
      reducedMotion: flag('reduced') ? 'reduce' : 'no-preference',
      userAgent: w < 768 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' : undefined,
    });
    for (const pg of pages) {
      const page = await ctx.newPage();
      const errors = [], failed = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
      page.on('pageerror', e => errors.push('pageerror: ' + e.message.slice(0, 200)));
      page.on('requestfailed', r => failed.push(r.url().slice(0, 140)));
      page.on('response', r => { if (r.status() >= 400) failed.push(r.status() + ' ' + r.url().slice(0, 140)); });
      const url = base + '/' + (pg === 'index.html' ? '' : pg);
      const name = pg.replace(/\.html$/, '').replace(/\//g, '-');
      const shot = (file, o) => page.screenshot(Object.assign({ path: path.join(outDir, file), type: ext === 'png' ? 'png' : 'jpeg' }, ext === 'png' ? {} : { quality: o.q }, o.full ? { fullPage: true } : {}));
      try {
        await page.goto(url, { waitUntil: 'load', timeout: 45000 });
        await page.waitForTimeout(3000);
        if (wantFold) await shot(`${name}-${w}-fold.${ext}`, { q: 74 });
        const m = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth, iw: window.innerWidth, sh: document.documentElement.scrollHeight,
          h1: document.querySelectorAll('h1').length,
        }));
        if (wantFull) {
          // walk the page so scroll-triggered content settles, then return to the top
          await page.evaluate(async () => {
            const step = Math.round(innerHeight * 0.6);
            for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise(r => setTimeout(r, 260)); }
            scrollTo(0, document.documentElement.scrollHeight); await new Promise(r => setTimeout(r, 500));
            scrollTo(0, 0);
          });
          await page.waitForTimeout(4500); // let the demos finish so the capture shows settled content
          await shot(`${name}-${w}-full.${ext}`, { q: 64, full: true });
        }
        report.push({ page: pg, w, overflow: m.sw > m.iw ? (m.sw - m.iw) + 'px' : 'none', height: m.sh, h1: m.h1, errors: [...new Set(errors)], failed: [...new Set(failed)] });
      } catch (e) {
        report.push({ page: pg, w, error: e.message.split('\n')[0] });
      }
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  fs.writeFileSync(path.join(outDir, '_report.json'), JSON.stringify(report, null, 1));
  for (const r of report) {
    console.log(`${String(r.w).padEnd(5)} ${r.page.padEnd(18)} overflow:${r.overflow} h:${r.height} h1:${r.h1}` +
      (r.errors && r.errors.length ? ` ERRORS:${r.errors.join(' | ')}` : '') + (r.failed && r.failed.length ? ` FAILED:${r.failed.join(' | ')}` : '') + (r.error ? ' !! ' + r.error : ''));
  }
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
