// Behaviour tests: every animation, demo, form state, keyboard path and fallback.
//   node tools/dev/behaviour.js http://localhost:8000 [--engine webkit] [--live-forms]
// Forms are tested against mocked Web3Forms replies. --live-forms also sends one clearly
// marked real test submission per form.
const pw = require('./pw');
const args = process.argv.slice(2);
const base = (args[0] || 'http://localhost:8000').replace(/\/$/, '');
const engine = args.includes('--engine') ? args[args.indexOf('--engine') + 1] : 'chromium';
const LIVE = args.includes('--live-forms');
const results = [];
const ok = (name, pass, detail) => { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };
const events = (page) => page.evaluate(() => (window.bnbEvents || []).map((e) => e.name));
const WEB3 = 'https://api.web3forms.com/submit';

(async () => {
  const browser = await pw[engine].launch();
  const errors = [];
  const newPage = async (ctxOpts = {}) => {
    const ctx = await browser.newContext(Object.assign({ viewport: { width: 1440, height: 900 } }, ctxOpts));
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message));
    // the deliberate network failure in the form test logs one ERR_FAILED line: that one is expected
    page.on('console', (m) => { if (m.type() === 'error' && !/net::ERR_FAILED|Load failed|access control checks/i.test(m.text())) errors.push(m.text()); });
    return { ctx, page };
  };

  // ---------- 1. Hero: the slam, once per session, never blocking ----------
  {
    const { ctx, page } = await newPage();
    await page.goto(base + '/', { waitUntil: 'commit' });
    await page.waitForSelector('.hero-mark');
    ok('hero: intro runs on a first visit', await page.evaluate(() => document.documentElement.classList.contains('intro')));
    const navBox = await page.locator('.nav-links a').first().boundingBox();
    ok('hero: nav is visible and clickable during the intro', navBox && navBox.width > 0 && (await page.locator('.nav-links a').first().isVisible()));
    await page.waitForTimeout(2700);
    ok('hero: intro ends by itself within 2.7s', await page.evaluate(() => !document.documentElement.classList.contains('intro')));
    ok('hero: headline, both routes and the badge are visible after the intro', await page.evaluate(() => ['.hero-inner h1', '.hero-actions .btn--gold', '.hero-actions .btn--line', '.hero-store .store-badge'].every((s) => { const e = document.querySelector(s); return e && getComputedStyle(e).opacity === '1' && e.getBoundingClientRect().bottom <= innerHeight; })));
    await page.reload({ waitUntil: 'commit' });
    await page.waitForSelector('.hero-mark');
    ok('hero: intro does not replay in the same session', await page.evaluate(() => !document.documentElement.classList.contains('intro')));
    // strike
    await page.waitForTimeout(400);
    await page.mouse.click(200, 300);
    ok('strike: tapping the hero triggers the strike', await page.evaluate(() => document.querySelector('.hero-mark').classList.contains('struck') && document.querySelector('.hero-glow').classList.contains('flare')));
    ok('strike: the hint goes away after the first strike', await page.evaluate(() => document.querySelector('.strike-hint').classList.contains('gone')));
    await ctx.close();
  }
  {
    // a tap during the intro ends it at once
    const { ctx, page } = await newPage();
    await page.goto(base + '/', { waitUntil: 'commit' });
    await page.waitForSelector('.hero-mark');
    await page.waitForTimeout(300);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100);
    ok('hero: any key ends the intro immediately', await page.evaluate(() => !document.documentElement.classList.contains('intro')));
    await ctx.close();
  }

  // ---------- 2. Demo, bridge, breathwork, analytics events ----------
  {
    const { ctx, page } = await newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.evaluate(() => document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="http"]'); if (a) e.preventDefault(); }, true));
    await page.locator('#experience').scrollIntoViewIfNeeded();
    await page.locator('.chip[data-example="win"]').click();
    ok('demo: choosing a check-in swaps the entry', (await page.locator('[data-demo-ink]').innerText()).includes('conversation with my manager'));
    ok('demo: the chosen chip is marked as pressed', (await page.locator('.chip[data-example="win"]').getAttribute('aria-pressed')) === 'true');
    await page.waitForTimeout(7500);
    ok('demo: the reflection is fully shown', await page.evaluate(() => [...document.querySelectorAll('[data-demo-out] .w')].every((w) => w.classList.contains('on'))));
    let ev = await events(page);
    ok('analytics: forge_demo_started and forge_demo_completed fire', ev.includes('forge_demo_started') && ev.includes('forge_demo_completed'));
    await page.locator('[data-demo-next]').click();
    ok('demo: "Choose another" moves to the next example', (await page.locator('[data-demo-tag]').innerText()).toLowerCase().includes('unsure'));
    await page.locator('[data-demo-replay]').click();
    ok('demo: replay restarts the same example', await page.evaluate(() => document.querySelectorAll('[data-demo-ink] span.on').length < document.querySelectorAll('[data-demo-ink] span').length));
    ok('demo: the illustrative label is present', (await page.locator('.reflection-note').first().innerText()).startsWith('Illustrative reflection. Personalised to your own words in the app.'));
    ok('demo: no text input exists in the demo', (await page.locator('[data-demo] input, [data-demo] textarea').count()) === 0);

    await page.locator('#connection').scrollIntoViewIfNeeded();
    await page.locator('[data-bridge-replay]').click();
    await page.waitForTimeout(900);
    const scanning = await page.evaluate(() => document.querySelector('[data-bridge-scan]').classList.contains('is-scanning') || document.querySelectorAll('[data-bridge-ink] span.on').length > 0);
    ok('bridge: write, capture, explore sequence runs', scanning);
    await page.waitForTimeout(6500);
    ev = await events(page);
    ok('analytics: bridge_demo_completed fires', ev.includes('bridge_demo_completed'));

    await page.locator('#breathe').scrollIntoViewIfNeeded();
    ok('breathwork: nothing plays until Start is pressed', (await page.locator('[data-breath-phase]').innerText()).trim().toLowerCase() === 'ready');
    ok('breathwork: the page has no audio or video element', (await page.locator('audio, video').count()) === 0);
    await page.locator('[data-breath-start]').click();
    await page.waitForTimeout(1300);
    const phase1 = (await page.locator('[data-breath-phase]').innerText()).toLowerCase();
    ok('breathwork: Start begins with "Breathe in" and a count', phase1.includes('breathe in') && /[1-4]/.test(await page.locator('[data-breath-count]').innerText()));
    await page.locator('[data-breath-pause]').click();
    const c1 = await page.locator('[data-breath-count]').innerText();
    await page.waitForTimeout(1600);
    ok('breathwork: Pause holds the count', (await page.locator('[data-breath-count]').innerText()) === c1 && (await page.locator('[data-breath-pause]').innerText()).toLowerCase() === 'resume');
    await page.locator('[data-breath-reset]').click();
    ok('breathwork: Reset returns to Ready', (await page.locator('[data-breath-phase]').innerText()).trim().toLowerCase() === 'ready' && (await page.locator('[data-breath-start]').isVisible()));
    await page.locator('[data-breath-start]').click();
    await page.waitForTimeout(49500);
    ev = await events(page);
    ok('breathwork: three rounds complete after 48 seconds', (await page.locator('[data-breath-phase]').innerText()).trim().toLowerCase() === 'done');
    ok('analytics: breathwork_started and breathwork_completed fire', ev.includes('breathwork_started') && ev.includes('breathwork_completed'));

    await page.locator('.hero-store .store-badge').scrollIntoViewIfNeeded();
    await page.locator('.hero-store .store-badge').click();
    await page.locator('#closing a[data-track="forge_journal_amazon_click"]').scrollIntoViewIfNeeded();
    await page.locator('#closing a[data-track="forge_journal_amazon_click"]').click();
    const all = await page.evaluate(() => window.bnbEvents);
    ok('analytics: forge_app_store_click and forge_journal_amazon_click fire with a location', all.some((e) => e.name === 'forge_app_store_click' && e.props.location === 'hero') && all.some((e) => e.name === 'forge_journal_amazon_click' && e.props.location === 'closing'));
    ok('analytics: no event carries demo or journal text', all.every((e) => Object.values(e.props).every((v) => String(v).length <= 40 && !/deadline|manager|gym/i.test(String(v)))));
    await ctx.close();
  }

  // ---------- 3. Nav: drop-down menu, scrolled state, call to action ----------
  {
    const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: engine === 'chromium' ? true : undefined, hasTouch: true });
    await page.goto(base + '/journal.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    // the wordmark and the button share the bar at every width; the full measurement sweep is separate
    const bar = () => page.evaluate(() => {
      const t = document.querySelector('.site-nav .brand-text'), c = document.querySelector('.site-nav .nav-cta');
      const r = document.createRange(); r.selectNodeContents(t);
      return { both: getComputedStyle(t).visibility === 'visible' && getComputedStyle(c).visibility === 'visible', gap: c.getBoundingClientRect().left - r.getBoundingClientRect().right, label: c.innerText.trim().toLowerCase(), h: c.getBoundingClientRect().height };
    });
    const atTop = await bar();
    ok('mobile nav: wordmark and "Buy on Amazon" both show at the top, apart, 44px tall', atTop.both && atTop.gap >= 8 && atTop.label === 'buy on amazon' && atTop.h >= 44, `gap ${atTop.gap.toFixed(1)}px`);
    await page.locator('.nav-burger').click();
    await page.waitForTimeout(600);
    ok('mobile nav: the menu drops down and is announced as expanded', (await page.locator('.nav-burger').getAttribute('aria-expanded')) === 'true' && (await page.locator('.mm-primary a').first().isVisible()));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
    ok('mobile nav: Escape closes the menu', (await page.locator('.nav-burger').getAttribute('aria-expanded')) === 'false' && (await page.evaluate(() => document.getElementById('mobile-menu').inert)));
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForTimeout(700);
    const scrolled = await bar();
    ok('mobile nav: scrolled, the wordmark and "Buy on Amazon" still both show, apart', scrolled.both && scrolled.gap >= 8 && scrolled.label === 'buy on amazon' && (await page.evaluate(() => document.getElementById('site-header').classList.contains('is-scrolled'))), `gap ${scrolled.gap.toFixed(1)}px`);
    // the consent banner is the one deliberate exception until a choice is made; tools/dev/consent.js tests it
    ok('mobile: no second sticky bar', await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => ['fixed', 'sticky'].includes(getComputedStyle(e).position) && e.offsetHeight > 0 && !e.closest('.site-header') && !e.closest('.consent')).length === 0));
    await ctx.close();
  }

  // ---------- 4. App page tabs, journal viewer and lightbox, FAQ ----------
  {
    const { ctx, page } = await newPage();
    await page.goto(base + '/app.html', { waitUntil: 'load' });
    await page.locator('#ci-tab-energy').click();
    ok('app: check-in tabs swap the real screen', (await page.locator('#ci-energy').isVisible()) && !(await page.locator('#ci-mood').isVisible()));
    await page.locator('#ci-tab-energy').press('ArrowRight');
    ok('app: arrow keys move between tabs', (await page.evaluate(() => document.activeElement.id)) === 'ci-tab-win' && (await page.locator('#ci-win').isVisible()));
    ok('app: QR is shown on desktop', await page.locator('#top .qr img').isVisible());
    await page.locator('.faq-item summary').first().click();
    ok('app: FAQ opens without script dependence', await page.locator('.faq-item').first().evaluate((d) => d.open));
    await page.goto(base + '/journal.html', { waitUntil: 'load' });
    await page.locator('#pg-tab-week').click();
    ok('journal: page tabs swap the interior page', await page.locator('#pg-week').isVisible());
    await page.locator('#pg-week .page-sheet').click();
    ok('journal: a page opens at full size', (await page.locator('.lightbox img').count()) === 1 && (await page.evaluate(() => document.activeElement.className)) === 'lightbox-close');
    await page.keyboard.press('Escape');
    ok('journal: Escape closes it and focus returns to the page', (await page.locator('.lightbox').count()) === 0 && (await page.evaluate(() => document.activeElement.classList.contains('page-sheet'))));
    await ctx.close();
  }
  {
    const { ctx, page } = await newPage({ viewport: { width: 390, height: 844 }, isMobile: engine === 'chromium' ? true : undefined, hasTouch: true });
    await page.goto(base + '/app.html', { waitUntil: 'load' });
    ok('app: on a phone the badge shows and the QR never does', (await page.locator('#top .store-badge').isVisible()) && !(await page.locator('#top .qr').isVisible()));
    await page.goto(base + '/tools.html', { waitUntil: 'load' });
    ok('tools: on a phone the Upp badge shows and the QR never does', (await page.locator('#upp .store-badge').isVisible()) && !(await page.locator('#upp .qr').isVisible()));
    await ctx.close();
  }

  // ---------- 5. Forms: validation, honest error, honest success ----------
  {
    const { ctx, page } = await newPage();
    let posted = 0;
    let reply = { status: 200, body: { success: true } };
    await page.route(WEB3, (route) => { posted++; if (reply === 'abort') return route.abort(); route.fulfill({ status: reply.status, contentType: 'application/json', body: JSON.stringify(reply.body) }); });
    await page.goto(base + '/business.html', { waitUntil: 'load' });
    ok('analytics: business_page_view fires on the business page', (await events(page)).includes('business_page_view'));
    await page.locator('#enquire').scrollIntoViewIfNeeded();
    await page.locator('#enquire button[type="submit"]').click();
    ok('business form: empty submit is blocked with field errors', posted === 0 && (await page.locator('.field-error').count()) === 5 && (await page.evaluate(() => document.activeElement.id)) === 'bz-name');
    ok('business form: errors are linked to their fields', (await page.locator('#bz-email').getAttribute('aria-invalid')) === 'true' && (await page.locator('#bz-email').getAttribute('aria-describedby')) === 'bz-email-error');
    await page.fill('#bz-name', 'Test Person');
    ok('analytics: business_enquiry_started fires on first input', (await events(page)).includes('business_enquiry_started'));
    await page.fill('#bz-company', 'Test Company Ltd');
    await page.fill('#bz-email', 'not-an-email');
    await page.selectOption('#bz-size', { index: 2 });
    await page.fill('#bz-seats', '25');
    await page.locator('#enquire button[type="submit"]').click();
    ok('business form: a bad email is caught', posted === 0 && (await page.locator('#bz-email-error').innerText()).includes('valid email'));
    await page.fill('#bz-email', 'test@example.com');
    reply = 'abort';
    await page.locator('#enquire button[type="submit"]').click();
    await page.waitForTimeout(500);
    ok('business form: a network failure shows an error, not success', (await page.locator('#enquiry-done').isHidden()) && (await page.locator('#enquire .form-status').innerText()).includes('did not send') && !(await events(page)).includes('business_enquiry_submitted'));
    reply = { status: 200, body: { success: false, message: 'rejected' } };
    await page.locator('#enquire button[type="submit"]').click();
    await page.waitForTimeout(500);
    ok('business form: a Web3Forms "success: false" reply is treated as an error', (await page.locator('#enquiry-done').isHidden()) && !(await events(page)).includes('business_enquiry_submitted'));
    reply = { status: 200, body: { success: true } };
    await page.locator('#enquire button[type="submit"]').click();
    await page.waitForTimeout(500);
    ok('business form: success shows only after Web3Forms confirms', (await page.locator('#enquiry-done').isVisible()) && (await page.locator('#enquire form').isHidden()));
    ok('analytics: business_enquiry_submitted fires only after confirmation', (await events(page)).filter((e) => e === 'business_enquiry_submitted').length === 1);
    // honeypot
    await page.goto(base + '/community.html', { waitUntil: 'load' });
    const before = posted;
    await page.fill('#cm-email', 'bot@example.com');
    await page.evaluate(() => { document.querySelector('#newsletter input[name="website"]').value = 'http://spam.example'; });
    await page.locator('#newsletter button[type="submit"]').click();
    await page.waitForTimeout(400);
    ok('newsletter form: a filled honeypot silently blocks the send', posted === before);
    await page.evaluate(() => { document.querySelector('#newsletter input[name="website"]').value = ''; });
    await page.locator('#newsletter button[type="submit"]').click();
    await page.waitForTimeout(500);
    ok('newsletter form: a valid email sends and confirms', posted === before + 1 && (await page.locator('#newsletter-done').isVisible()));
    await ctx.close();
  }
  if (LIVE) {
    // one clearly marked real submission per form, so Joe can see them arrive
    const { ctx, page } = await newPage();
    await page.goto(base + '/business.html', { waitUntil: 'load' });
    await page.fill('#bz-name', 'TEST SUBMISSION (flagship rebuild QA)');
    await page.fill('#bz-company', 'TEST - please ignore');
    await page.fill('#bz-email', 'admin@builtnotborn.uk');
    await page.fill('#bz-role', 'Automated test');
    await page.selectOption('#bz-size', { index: 1 });
    await page.fill('#bz-seats', '1');
    await page.fill('#bz-message', 'Automated test of the new For Business enquiry form on the flagship-rebuild branch. No action needed.');
    await page.locator('#enquire button[type="submit"]').click();
    await page.waitForTimeout(6000);
    ok('LIVE business form: Web3Forms accepted a clearly marked test enquiry', await page.locator('#enquiry-done').isVisible(), await page.locator('#enquire .form-status').innerText().catch(() => ''));
    await page.goto(base + '/community.html', { waitUntil: 'load' });
    await page.fill('#cm-email', 'admin@builtnotborn.uk');
    await page.locator('#newsletter button[type="submit"]').click();
    await page.waitForTimeout(6000);
    ok('LIVE newsletter form: Web3Forms accepted a test signup', await page.locator('#newsletter-done').isVisible(), await page.locator('#newsletter .form-status').innerText().catch(() => ''));
    await ctx.close();
  }

  // ---------- 6. Keyboard ----------
  {
    const { ctx, page } = await newPage();
    await page.goto(base + '/app.html', { waitUntil: 'load' });
    // Safari skips links on plain Tab unless a system setting is changed; Option+Tab is its key for every control
    const TAB = engine === 'webkit' ? 'Alt+Tab' : 'Tab';
    await page.keyboard.press(TAB);
    ok('keyboard: the first Tab lands on "Skip to content"', (await page.evaluate(() => document.activeElement.className)) === 'skip-link');
    await page.keyboard.press('Enter');
    ok('keyboard: the skip link jumps to the main content', (await page.evaluate(() => location.hash)) === '#main');
    const seen = [];
    for (let i = 0; i < 9; i++) { await page.keyboard.press(TAB); seen.push(await page.evaluate(() => { const e = document.activeElement; const s = getComputedStyle(e); return { tag: e.tagName, outline: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 }; })); }
    ok('keyboard: every focused control shows a visible focus ring', seen.every((s) => s.outline), seen.map((s) => s.tag).join(','));
    await ctx.close();
  }

  // ---------- 7. Reduced motion ----------
  {
    const { ctx, page } = await newPage({ reducedMotion: 'reduce' });
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    ok('reduced motion: no intro, embers and strike hint hidden', await page.evaluate(() => !document.documentElement.classList.contains('intro') && getComputedStyle(document.querySelector('.hero-embers')).display === 'none' && getComputedStyle(document.querySelector('.strike-hint')).display === 'none'));
    ok('reduced motion: every section is visible at once', await page.evaluate(() => [...document.querySelectorAll('.reveal')].every((e) => getComputedStyle(e).opacity === '1')));
    await page.locator('.chip[data-example="habits"]').click();
    ok('reduced motion: the demo shows the entry and reflection instantly', await page.evaluate(() => [...document.querySelectorAll('[data-demo-ink] span, [data-demo-out] .w')].every((e) => getComputedStyle(e).opacity === '1')));
    await page.locator('[data-breath-start]').click();
    await page.waitForTimeout(1500);
    ok('reduced motion: breathwork runs by words and count with a still orb', (await page.evaluate(() => document.querySelector('[data-breath-core]').style.transform)) === '' && (await page.locator('[data-breath-phase]').innerText()).toLowerCase().includes('breathe in'));
    await ctx.close();
  }

  // ---------- 8. No JavaScript ----------
  {
    const { ctx, page } = await newPage({ javaScriptEnabled: false });
    for (const pg of ['', 'app.html', 'journal.html', 'business.html']) {
      await page.goto(base + '/' + pg, { waitUntil: 'load' });
      const r = await page.evaluate(() => ({
        hidden: [...document.querySelectorAll('main h1, main h2, main p, main img, main a.btn')].filter((e) => { const s = getComputedStyle(e); return s.opacity === '0' || s.visibility === 'hidden'; }).length,
        links: [...document.querySelectorAll('.nav-links a')].length,
      }));
      ok(`no JavaScript: ${pg || 'home'} shows all its content`, r.hidden === 0 && r.links === 4, `${r.hidden} hidden elements`);
    }
    ok('no JavaScript: the demo still shows a full example and reflection', (await (await page.goto(base + '/')) && (await page.locator('[data-demo-out] p').count()) === 3));
    await ctx.close();
  }

  ok('console: no script errors on any tested page', errors.length === 0, errors.slice(0, 3).join(' | '));
  await browser.close();
  const failed = results.filter((r) => !r.pass);
  console.log(`\n${results.length - failed.length} of ${results.length} passed (${engine}).`);
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e); process.exit(1); });
