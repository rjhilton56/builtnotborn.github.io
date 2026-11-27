// Accessibility scan with axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA) on every page,
// at a phone width and a desktop width.
//   node tools/dev/a11y.js http://localhost:8000
// Needs axe-core: set BNB_AXE to axe.min.js, or install it in .qa/node (npm i axe-core).
const pw = require('./pw');
const fs = require('fs');
const path = require('path');
const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '');
const axePath = process.env.BNB_AXE || path.join(__dirname, '..', '..', '.qa', 'node', 'node_modules', 'axe-core', 'axe.min.js');
const axeSource = fs.readFileSync(axePath, 'utf8');
const pages = ['index.html', 'app.html', 'journal.html', 'business.html', 'tools.html', 'science.html', 'about.html', 'community.html', 'privacy.html', 'terms.html', 'confirmed.html', 'upp/privacy.html', 'upp/support.html', '404.html'];

(async () => {
  const browser = await pw.chromium.launch();
  let total = 0;
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    // reduced motion so every reveal and demo is in its finished state when the page is measured
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce', isMobile: w < 700, hasTouch: w < 700 });
    for (const pg of pages) {
      const page = await ctx.newPage();
      await page.goto(base + '/' + (pg === 'index.html' ? '' : pg), { waitUntil: 'load' });
      await page.waitForTimeout(600);
      await page.addScriptTag({ content: axeSource });
      const res = await page.evaluate(async () => await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
      const v = res.violations;
      total += v.length;
      console.log(`${String(w).padEnd(5)} ${pg.padEnd(18)} ${v.length ? v.length + ' issue(s)' : 'clean'}  (${res.passes.length} rules passed)`);
      for (const x of v) {
        console.log(`      [${x.impact}] ${x.id}: ${x.help} (${x.nodes.length})`);
        for (const n of x.nodes.slice(0, 3)) console.log(`          ${n.target.join(' ')}  ${(n.failureSummary || '').split('\n').slice(1, 2).join(' ').trim().slice(0, 130)}`);
      }
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(total ? `\n${total} issue group(s) in total.` : '\nNo accessibility violations found by axe.');
  process.exit(total ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
