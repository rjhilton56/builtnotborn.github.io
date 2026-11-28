// Consent and Google Analytics 4 tests.
//   node tools/dev/consent.js http://localhost:8001 [--engine chromium|webkit] [--widths 390,1440] [--shots dir]
//
// Watches every request to Google and every cookie, at each width:
//   1. before any choice: the banner shows on every page, and nothing reaches Google
//   2. Reject: still nothing reaches Google, and no _ga cookies
//   3. Accept: gtag.js loads, the page view and every site event arrive at Google
//      with their location label, and no form contents or demo text go with them
//   4. Reject later through "Cookie settings": the _ga cookies go and sending stops
//   5. keyboard use, the banner at 320px, and layout shift (Chromium)
// Web3Forms, the App Store, Amazon and Instagram are stubbed, so no real enquiry is sent
// and no test leaves the site. The Accept runs send real test hits from localhost to GA.
// Chromium runs as full Chromium in new headless mode (--channel chromium): Playwright's
// default headless shell holds GA hits for about 5 seconds and drops them on navigation,
// which real Chrome does not do.
const pw = require('./pw');
const fs = require('fs');
const args = process.argv.slice(2);
const base = (args[0] || 'http://localhost:8001').replace(/\/$/, '');
const opt = (n, d) => (args.includes('--' + n) ? args[args.indexOf('--' + n) + 1] : d);
const engine = opt('engine', 'chromium');
const widths = opt('widths', '390,1440').split(',').map(Number);
const shots = opt('shots', '');
const GA_ID = 'G-BLL6ZKLY6L';
const GOOGLE = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|google\.com\/(ccm|pagead)/;
const PAGES = ['index.html', 'app.html', 'journal.html', 'business.html', 'tools.html', 'science.html', 'about.html', 'community.html', 'privacy.html', 'terms.html', 'confirmed.html', 'upp/privacy.html', 'upp/support.html', '404.html'];
const EXPECTED = ['page_view', 'forge_app_store_click', 'forge_journal_amazon_click', 'upp_app_store_click', 'forge_demo_started', 'forge_demo_completed', 'bridge_demo_completed', 'breathwork_started', 'breathwork_completed', 'business_page_view', 'business_enquiry_started', 'business_enquiry_submitted', 'newsletter_signup'];
const CLICKS = ['forge_app_store_click', 'forge_journal_amazon_click', 'upp_app_store_click'];
const SECRETS = ['consent-test', 'nl-test', 'example.com', 'SECRET-MESSAGE', 'Test Person', 'Test Company', 'my manager', 'deadline', 'the gym'];
const channel = opt('channel', engine === 'chromium' ? 'chromium' : '');

const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  [${engine} ${tag}] ${name}${detail ? '  (' + detail + ')' : ''}`); };
let tag = '';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms = 15000) { const end = Date.now() + ms; while (Date.now() < end) { if (await fn()) return true; await sleep(250); } return !!(await fn()); }

(async () => {
  const browser = await pw[engine].launch(channel ? { channel } : {});
  console.log(`${engine}${channel ? ' (' + channel + ')' : ''} ${browser.version()}`);
  const errors = [];

  async function session(width, height) {
    const ctx = await browser.newContext({ viewport: { width, height: height || (width < 800 ? 844 : 900) } });
    const google = [];
    ctx.on('request', (r) => { if (GOOGLE.test(r.url())) google.push({ url: r.url(), post: r.postData() || '', at: Date.now() }); });
    await ctx.route('https://api.web3forms.com/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true,"message":"stubbed by the consent test"}' }));
    await ctx.route(/^https:\/\/(apps\.apple\.com|amzn\.eu|www\.amazon\.co\.uk|www\.instagram\.com)\//, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>store stub</title>' }));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(`${tag}: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag}: ${m.text()}`); });
    const gaCookies = async () => (await ctx.cookies()).filter((c) => /^_ga/.test(c.name)).map((c) => c.name);
    // every GA4 event, from the URL and from each line of a batched body
    const hits = () => google.filter((h) => /\/g\/collect/.test(h.url)).flatMap((h) => {
      const u = new URL(h.url);
      const lines = h.post ? h.post.split(/\r?\n/).filter(Boolean) : [''];
      return lines.map((l) => { const p = new URLSearchParams(u.search); new URLSearchParams(l).forEach((v, k) => p.set(k, v)); return p; });
    });
    const go = (p) => page.goto(base + '/' + (p === 'index.html' ? '' : p), { waitUntil: 'load' });
    return { ctx, page, google, gaCookies, hits, go };
  }

  const bannerFacts = (page) => page.evaluate(() => {
    const b = document.querySelector('.consent');
    if (!b || b.hidden) return { shown: false };
    const r = b.getBoundingClientRect();
    const [a, z] = [...b.querySelectorAll('.consent-btn')].map((x) => x.getBoundingClientRect());
    const labels = [...b.querySelectorAll('.consent-btn')].map((x) => x.textContent.trim());
    const h = document.querySelector('.site-header .site-nav') || document.querySelector('.site-header');
    const hr = h ? h.getBoundingClientRect() : { bottom: 0 };
    const link = b.querySelector('a');
    return {
      shown: getComputedStyle(b).display !== 'none' && r.height > 0,
      labels, equal: Math.abs(a.width - z.width) < 1 && Math.abs(a.height - z.height) < 1, btnH: Math.round(a.height),
      clearOfHeader: r.top >= hr.bottom, inside: r.left >= 0 && r.right <= document.documentElement.clientWidth && r.bottom <= innerHeight,
      height: Math.round(r.height), share: Math.round((r.height / innerHeight) * 100),
      link: link && link.getAttribute('href'), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      firstInBody: b.previousElementSibling && b.previousElementSibling.classList.contains('skip-link'),
    };
  });

  for (const width of widths) {
    // ---------- 1 and 2: before any choice, then Reject ----------
    tag = `${width}px`;
    {
      const s = await session(width);
      const bad = [];
      for (const p of PAGES) {
        await s.go(p);
        const f = await bannerFacts(s.page);
        if (!f.shown || !f.equal || !f.clearOfHeader || !f.inside || f.overflow > 0 || f.link !== '/privacy.html#cookies-and-analytics' || f.labels.join('|') !== 'Accept analytics|Reject' || !f.firstInBody) bad.push(`${p} ${JSON.stringify(f)}`);
        if (p === 'index.html' && shots) await s.page.screenshot({ path: `${shots}/${engine}-${width}-home-first-visit.png` });
        if (p === 'privacy.html' && shots) await s.page.screenshot({ path: `${shots}/${engine}-${width}-privacy-first-visit.png` });
      }
      ok('banner: shows on all 14 pages, two equal buttons, privacy link, clear of the header, no sideways scroll', bad.length === 0, bad.slice(0, 2).join(' | '));
      const f = await bannerFacts(s.page);
      ok('banner: size', true, `${f.height}px tall, ${f.share}% of the screen, buttons ${f.btnH}px`);
      // use the site without choosing: events fire locally, nothing goes out
      await s.go('index.html');
      await s.page.locator('#experience').scrollIntoViewIfNeeded();
      await s.page.locator('.chip[data-example="win"]').click();
      await s.go('business.html');
      await s.page.fill('#bz-name', 'Test Person');
      await s.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await sleep(2500);
      const local = await s.page.evaluate(() => window.bnbEvents.map((e) => e.name));
      ok('before a choice: events fire locally only', local.includes('business_page_view') && local.includes('business_enquiry_started'));
      ok('before a choice: zero requests to Google on every page', s.google.length === 0, s.google.slice(0, 2).map((g) => g.url.slice(0, 80)).join(' | '));
      ok('before a choice: no _ga cookies', (await s.gaCookies()).length === 0);
      ok('before a choice: gtag and dataLayer are absent', await s.page.evaluate(() => !window.gtag && !window.dataLayer && !document.querySelector('script[src*="googletagmanager"]')));

      // Reject
      await s.page.locator('.consent-btn[data-consent="denied"]').click();
      ok('Reject: the banner closes and the choice is stored', (await s.page.locator('.consent').isHidden()) && (await s.page.evaluate(() => localStorage.getItem('bnbAnalytics'))) === 'denied');
      ok('Reject: the page padding added for the banner is removed', (await s.page.evaluate(() => document.body.style.paddingBottom)) === '');
      let reshown = 0;
      for (const p of ['index.html', 'business.html', 'community.html', 'tools.html']) {
        await s.go(p);
        if (await s.page.locator('.consent').count()) reshown++;
      }
      await s.go('index.html');
      await s.page.locator('#experience').scrollIntoViewIfNeeded();
      await s.page.locator('.chip[data-example="win"]').click();
      await sleep(3000);
      ok('Reject: the banner does not return on later pages', reshown === 0);
      ok('Reject: still zero requests to Google', s.google.length === 0);
      ok('Reject: still no _ga cookies', (await s.gaCookies()).length === 0);
      await s.ctx.close();
    }

    // ---------- 3 and 4: Accept, every event, then Reject through Cookie settings ----------
    {
      const s = await session(width);
      await s.go('index.html');
      await sleep(800);
      ok('Accept: nothing reaches Google before the click', s.google.length === 0);
      await s.page.locator('.consent-btn[data-consent="granted"]').click();
      const tagLoaded = await waitFor(() => s.google.some((g) => g.url.startsWith(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)));
      ok('Accept: gtag.js loads from googletagmanager.com (no Tag Manager container)', tagLoaded && !s.google.some((g) => /gtm\.js/.test(g.url)));
      ok('Accept: page_view reaches Google Analytics', await waitFor(() => s.hits().some((p) => p.get('en') === 'page_view' && p.get('tid') === GA_ID)));
      ok('Accept: _ga and _ga_BLL6ZKLY6L cookies are set', await waitFor(async () => { const c = await s.gaCookies(); return c.includes('_ga') && c.includes('_ga_BLL6ZKLY6L'); }, 8000), (await s.gaCookies()).join(','));
      ok('Accept: ad personalisation is off on every hit (npa=1)', s.hits().length > 0 && s.hits().every((p) => p.get('npa') === '1'));

      // the demo, the scan bridge and breathwork (breathwork takes 48 seconds, so once per engine)
      await s.page.locator('#experience').scrollIntoViewIfNeeded();
      await s.page.locator('.chip[data-example="win"]').click();
      await sleep(7500);
      await s.page.locator('#connection').scrollIntoViewIfNeeded();
      await s.page.locator('[data-bridge-replay]').click();
      await sleep(7500);
      const breathe = width === Math.max(...widths);
      if (breathe) {
        await s.page.locator('#breathe').scrollIntoViewIfNeeded();
        await s.page.locator('[data-breath-start]').click();
        await sleep(49500);
      }
      // outbound clicks leave the page (WebKit hands App Store links to the system instead),
      // so wait for each hit rather than for the new URL
      const arrived = (en) => waitFor(() => s.hits().some((p) => p.get('en') === en), 10000);
      await s.page.locator('a[data-track="forge_app_store_click"]:visible').first().click();
      await arrived('forge_app_store_click');
      await s.go('index.html');
      await s.page.locator('#closing a[data-track="forge_journal_amazon_click"]').scrollIntoViewIfNeeded();
      await s.page.locator('#closing a[data-track="forge_journal_amazon_click"]').click();
      await arrived('forge_journal_amazon_click');
      await s.go('tools.html');
      await s.page.locator('a[data-track="upp_app_store_click"]:visible').first().click();
      await arrived('upp_app_store_click');
      // the enquiry form, filled with values that must never reach Google
      await s.go('business.html');
      await s.page.locator('#enquire').scrollIntoViewIfNeeded();
      await s.page.fill('#bz-name', 'Test Person');
      await s.page.fill('#bz-company', 'Test Company Ltd');
      await s.page.fill('#bz-email', 'consent-test@example.com');
      await s.page.selectOption('#bz-size', { index: 2 });
      await s.page.fill('#bz-seats', '25');
      await s.page.fill('#bz-message', 'SECRET-MESSAGE-123');
      await s.page.locator('#enquire button[type="submit"]').click();
      await s.page.locator('#enquiry-done').waitFor({ state: 'visible' });
      // GA sends each event about 0.2s after it happens; a person reads the thank-you first
      await arrived('business_enquiry_submitted');
      await s.go('community.html');
      await s.page.fill('#cm-email', 'nl-test@example.com');
      await s.page.locator('#newsletter button[type="submit"]').click();
      await s.page.locator('#newsletter-done').waitFor({ state: 'visible' });

      const want = EXPECTED.filter((e) => breathe || !e.startsWith('breathwork'));
      await waitFor(() => want.every((e) => s.hits().some((p) => p.get('en') === e)), 20000);
      const seen = s.hits().map((p) => p.get('en'));
      const missing = want.filter((e) => !seen.includes(e));
      ok(`Accept: all ${want.length} events reach Google Analytics`, missing.length === 0, missing.length ? 'missing ' + missing.join(', ') : '');
      const locs = CLICKS.map((e) => `${e}=${(s.hits().find((p) => p.get('en') === e) || new Map()).get('ep.location')}`);
      ok('Accept: click events carry their location label', locs.every((l) => !/=(undefined|null)$/.test(l)), locs.join(', '));
      const raw = s.google.filter((g) => /\/g\/collect/.test(g.url)).map((g) => { let t = g.url + '\n' + g.post; try { t += '\n' + decodeURIComponent(t.replace(/\+/g, ' ')); } catch (e) { /* keep raw */ } return t; }).join('\n');
      const leaked = SECRETS.filter((x) => raw.toLowerCase().includes(x.toLowerCase()));
      ok('Accept: no form contents, email addresses or demo text in any request to Google', leaked.length === 0, leaked.join(', '));
      ok('Accept: business_enquiry_submitted sent once, after the stubbed Web3Forms success', seen.filter((e) => e === 'business_enquiry_submitted').length === 1);
      if (width === widths[0]) {
        const table = s.hits().filter((p) => p.get('en') !== 'user_engagement').map((p) => `${p.get('en')}${p.get('ep.location') ? ' location=' + p.get('ep.location') : ''}${p.get('ep.example') ? ' example=' + p.get('ep.example') : ''} | ${(p.get('dl') || '').replace(base, '')}`);
        fs.writeFileSync(`${shots || '.'}/${engine}-ga-hits.txt`, [...new Set(table)].join('\n') + '\n\nhosts: ' + [...new Set(s.google.map((g) => new URL(g.url).host))].join(', ') + '\n');
      }

      // Reject later, through Cookie settings in the footer
      await s.go('privacy.html');
      await sleep(1500);
      await s.page.locator('.site-footer [data-cookie-settings]').scrollIntoViewIfNeeded();
      await s.page.locator('.site-footer [data-cookie-settings]').click();
      ok('Cookie settings: reopens the banner, says analytics is on, focus moves to the banner (no button preselected)', (await s.page.locator('.consent').isVisible()) && (await s.page.locator('.consent-now').innerText()).includes('currently on') && (await s.page.evaluate(() => document.activeElement.classList.contains('consent'))));
      if (shots) await s.page.screenshot({ path: `${shots}/${engine}-${width}-cookie-settings-reopened.png` });
      await s.page.locator('.consent-btn[data-consent="denied"]').click();
      ok('Cookie settings: focus returns to the link after choosing', await s.page.evaluate(() => document.activeElement.hasAttribute('data-cookie-settings')));
      ok('Reject after Accept: _ga cookies deleted at once', (await s.gaCookies()).length === 0, (await s.gaCookies()).join(','));
      const before = s.google.length;
      // anything that could reach Google after the change of mind: a site event, a direct
      // gtag call, and an outbound link click (which GA's own enhanced measurement would log)
      await s.page.evaluate(() => window.BNB.track('forge_demo_started', { example: 'probe' }));
      await s.page.evaluate(() => window.gtag('event', 'probe_after_reject'));
      await sleep(3000);
      ok('Reject after Accept: cookies stay deleted', (await s.gaCookies()).length === 0, (await s.gaCookies()).join(','));
      await s.page.locator('.site-footer a[href*="instagram.com"]').click();
      await sleep(4000);
      // a hit built while consent was granted carries gcs=G101; one built after Reject would not
      const lateHits = s.google.slice(before).filter((g) => /\/g\/collect/.test(g.url));
      const late = lateHits.flatMap((h) => { const u = new URL(h.url); return (h.post ? h.post.split(/\r?\n/).filter(Boolean) : ['']).map((l) => { const p = new URLSearchParams(u.search); new URLSearchParams(l).forEach((v, k) => p.set(k, v)); return `${p.get('en')}${p.get('ep.example') === 'probe' ? '(probe)' : ''} gcs=${p.get('gcs')}`; }); });
      const newAfter = late.filter((x) => /probe|gcs=(?!G101)/.test(x) || /^click /.test(x));
      const other = s.google.slice(before).filter((g) => !/\/g\/collect/.test(g.url)).map((g) => g.url.slice(0, 120));
      ok('Reject after Accept: nothing that happens after Reject reaches Google', newAfter.length === 0 && other.length === 0, newAfter.concat(other).join(', '));
      ok('Reject after Accept: queued hits from before Reject', true, late.length ? late.join(', ') : 'none');
      const before2 = s.google.length;
      await s.go('index.html');
      await s.go('business.html');
      await sleep(2500);
      ok('Reject after Accept: later pages load nothing from Google', s.google.length === before2);
      await s.ctx.close();
    }

    // ---------- 5. keyboard ----------
    {
      const s = await session(width);
      await s.go('privacy.html');
      if (engine === 'chromium') {
        const order = [];
        for (let i = 0; i < 4; i++) { await s.page.keyboard.press('Tab'); order.push(await s.page.evaluate(() => { const a = document.activeElement; return a.className || a.tagName; })); }
        ok('keyboard: Tab goes skip link, privacy link, Accept, Reject', order[0] === 'skip-link' && order[1] === 'A' && order[2] === 'consent-btn' && order[3] === 'consent-btn', order.join(' > '));
      } else {
        await s.page.focus('.consent-btn[data-consent="denied"]');
      }
      const ring = await s.page.evaluate(() => { const st = getComputedStyle(document.activeElement); return st.outlineStyle !== 'none' && parseFloat(st.outlineWidth) >= 2; });
      ok('keyboard: the focused button shows a focus ring', ring);
      await s.page.keyboard.press('Enter');
      ok('keyboard: Enter on Reject closes the banner and stores the choice', (await s.page.locator('.consent').isHidden()) && (await s.page.evaluate(() => localStorage.getItem('bnbAnalytics'))) === 'denied');
      await s.page.focus('.site-footer [data-cookie-settings]');
      await s.page.keyboard.press('Enter');
      ok('keyboard: Enter on Cookie settings reopens the banner with focus on it', (await s.page.locator('.consent').isVisible()) && (await s.page.evaluate(() => document.activeElement.classList.contains('consent'))));
      if (engine === 'chromium') {
        const next = [];
        for (let i = 0; i < 3; i++) { await s.page.keyboard.press('Tab'); next.push(await s.page.evaluate(() => { const a = document.activeElement; return a.getAttribute('data-consent') || a.tagName; })); }
        ok('keyboard: from the reopened banner, Tab reaches the privacy link, Accept, then Reject', next.join(' > ') === 'A > granted > denied', next.join(' > '));
      }
      await s.ctx.close();
    }
  }

  // ---------- 320px ----------
  tag = '320px';
  {
    const s = await session(320, 568);
    const bad = [];
    for (const p of ['index.html', 'business.html', 'privacy.html', 'journal.html']) {
      await s.go(p);
      const f = await bannerFacts(s.page);
      if (!f.shown || !f.equal || !f.clearOfHeader || !f.inside || f.overflow > 0) bad.push(`${p} ${JSON.stringify(f)}`);
      if (p === 'index.html') { ok('320px: size', true, `${f.height}px tall, ${f.share}% of a 568px screen, buttons ${f.btnH}px`); if (shots) await s.page.screenshot({ path: `${shots}/${engine}-320-home-first-visit.png` }); }
    }
    ok('320px: banner fits, equal buttons, clear of the header, no sideways scroll', bad.length === 0, bad.join(' | '));
    const cta = await s.page.evaluate(() => { const c = document.querySelector('.site-nav .nav-cta'); const r = c.getBoundingClientRect(); const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return getComputedStyle(c).visibility !== 'visible' || c.contains(top); });
    ok('320px: the header call to action is never covered', cta);
    await s.ctx.close();
  }

  // ---------- layout shift (Chromium only: the Layout Instability API) ----------
  if (engine === 'chromium') {
    tag = 'CLS';
    const cls = async (preset) => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      if (preset) await ctx.addInitScript(() => { try { localStorage.setItem('bnbAnalytics', 'denied'); } catch (e) { /* ignore */ } });
      await ctx.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
      const page = await ctx.newPage();
      const out = {};
      for (const p of ['privacy.html', 'business.html', 'about.html']) { await page.goto(base + '/' + p, { waitUntil: 'load' }); await sleep(2000); out[p] = +(await page.evaluate(() => window.__cls)).toFixed(4); }
      await ctx.close();
      return out;
    };
    const withBanner = await cls(false), without = await cls(true);
    ok('layout shift: the banner adds none', Object.keys(withBanner).every((p) => withBanner[p] <= without[p] + 0.001), `with banner ${JSON.stringify(withBanner)}, choice already made ${JSON.stringify(without)}`);
  }

  tag = 'all';
  ok('console: no script errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length}/${results.length} passed (${engine}).`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
