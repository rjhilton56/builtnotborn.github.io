// Lab performance: LCP, CLS and interaction latency on a throttled phone profile.
//   node tools/dev/perf.js http://localhost:8000
// Profile matches Lighthouse mobile: 1.6 Mbps down, 750 kbps up, 150 ms latency, 4x CPU slowdown.
// The local server sends files uncompressed, so real hosting (gzip) will be faster than this.
const pw = require('./pw');
const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '');
const pages = ['index.html', 'app.html', 'journal.html', 'business.html', 'tools.html', 'science.html'];

(async () => {
  const browser = await pw.chromium.launch();
  let worst = { lcp: 0, cls: 0, inp: 0 };
  for (const pg of pages) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0, requests = 0;
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; requests++; });
    await page.addInitScript(() => {
      window.__m = { lcp: 0, lcpEl: '', cls: 0, inp: 0 };
      new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__m.lcp = e.startTime; window.__m.lcpEl = (e.element && (e.element.tagName + (e.element.className ? '.' + String(e.element.className).split(' ')[0] : ''))) || ''; } }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__m.inp = Math.max(window.__m.inp, e.duration); }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });
    await page.goto(base + '/' + (pg === 'index.html' ? '' : pg), { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(3500);
    // scroll the whole page so late layout shifts are counted, then interact
    await page.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
    await page.waitForTimeout(500);
    await page.locator('.nav-burger').tap().catch(() => {});
    await page.waitForTimeout(700);
    await page.locator('.nav-burger').tap().catch(() => {});
    await page.waitForTimeout(500);
    for (const sel of ['.chip[data-example="habits"]', '#ci-tab-win', '#pg-tab-week', '.faq-item summary', '[data-breath-start]', 'details.more summary']) {
      const el = page.locator(sel).first();
      if (await el.count()) { await el.scrollIntoViewIfNeeded().catch(() => {}); await el.tap().catch(() => {}); await page.waitForTimeout(450); }
    }
    const m = await page.evaluate(() => window.__m);
    worst = { lcp: Math.max(worst.lcp, m.lcp), cls: Math.max(worst.cls, m.cls), inp: Math.max(worst.inp, m.inp) };
    console.log(`${pg.padEnd(15)} LCP ${(m.lcp / 1000).toFixed(2)}s (${m.lcpEl})  CLS ${m.cls.toFixed(3)}  slowest interaction ${Math.round(m.inp)}ms  ${requests} requests, ${(bytes / 1024).toFixed(0)} KB transferred`);
    await ctx.close();
  }
  await browser.close();
  const pass = worst.lcp < 2500 && worst.cls < 0.1 && worst.inp < 200;
  console.log(`\nWorst case: LCP ${(worst.lcp / 1000).toFixed(2)}s (target under 2.5s), CLS ${worst.cls.toFixed(3)} (target under 0.1), interaction ${Math.round(worst.inp)}ms (target under 200ms). ${pass ? 'All within target.' : 'OUTSIDE TARGET.'}`);
  process.exit(pass ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
