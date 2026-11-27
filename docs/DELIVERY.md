# Flagship rebuild: delivery

Branch `flagship-rebuild`, 27 November 2026. Nothing has been merged or pushed to `main`. The live site is unchanged.

**Read section 9 first.** It lists the things only you can decide or do. Three matter before launch: one manual form test, the App Store link choice, and the privacy policy.

---

## 1. What changed, page by page

| Page | Before | Now |
| --- | --- | --- |
| **Home** `/` | Hero, a 360vh pinned creed, a manifesto and a "why" section before any product. Every button led to a waitlist. 498 words | Eight chapters. The BUILT NOT BORN slam opens the hero in about 1.2 seconds, then the headline, both routes and the App Store badge. Both products appear on the second screen. About 150 words of headings and body copy |
| **FORGE App** `/app.html` | Written as pre-launch. A CSS phone with an invented screen and two drawn placeholders. 1,368 words | A product page built on ten real captures in Apple's own iPhone bezels. Badge with trial and subscription terms beside it, desktop QR, five feature chapters, FAQ, terms, privacy summary, support and the "not a replacement for care" statement |
| **FORGE Journal** `/journal.html` | Text-only hero, cropped page thumbnails, an empty "Built to be used hard" heading, "Direct purchase coming soon" twice | Real cover in the hero with the name, one sentence, £14.99 and Buy on Amazon. A page viewer with the three real interior pages, readable and zoomable. Verified specifications replace the empty heading. The app connection is explained once |
| **For Business** `/business.html` | Did not exist | Enquiry page for employers. Says what is offered today and what does not exist yet. Privacy first. UK law and guidance kept apart with sources. Enquiry form |
| **Tools** `/tools.html` | An unreleased spending tracker, two placeholder cards and a request form | Upp with its real icon, three App Store screenshots, verified facts, badge and desktop QR. Box breathing with start, pause and reset |
| **Our Science** `/science.html` | Did not exist | Eight techniques. Each separates the evidence for the technique, how FORGE uses it and the fact that FORGE itself has not been studied. 23 linked sources |
| **About** `/about.html` | Story, philosophy, manifesto, waitlist CTA | The story (shortened), three rules, what we make, contact |
| **Community** `/community.html` | A waitlist and three "coming soon" cards | Instagram and an email list. Nothing that does not exist |
| **Privacy, Terms, Confirmed, Upp privacy, Upp support** | Legacy shell | New nav, footer and a cream reading surface. **Wording is identical.** A script compared the text before and after on all five |
| **404** | GitHub's default | A branded page with three routes back |

Removed across the site: every "early access", "waitlist", "pre-launch", "coming soon" and "pending approval" (a repo-wide search now finds none outside the audit), direct purchase messaging, the spending tracker, the request-a-tool form, the custom cursor, magnetic buttons, 3D tilt, the descent rail, always-on page sparks and the pinned horizontal tour.

Not removed: no payment code existed on `main`. The Stripe work on the remote branch `claude/book-sales-checkout-45uZf` is untouched.

## 2. Architecture and URL map

Plain static HTML on GitHub Pages. No build step. Pages are hand-editable.

| URL | File | Nav button |
| --- | --- | --- |
| `/` | index.html | Download FORGE |
| `/app.html` | app.html | Download FORGE |
| `/journal.html` | journal.html | Buy on Amazon |
| `/business.html` | business.html (new) | Discuss workplace access |
| `/tools.html` | tools.html | Download FORGE |
| `/science.html` | science.html (new) | Download FORGE |
| `/about.html`, `/community.html` | unchanged URLs | Download FORGE |
| `/privacy.html`, `/terms.html`, `/confirmed.html` | unchanged URLs | Download FORGE |
| `/upp/privacy.html`, `/upp/support.html` | unchanged URLs | Download Upp |
| anything else | 404.html (new) | |

No URL changed, so no redirects were needed. Primary nav: logo, FORGE App, FORGE Journal, For Business, Tools. Secondary links (Our Science, About, Community, Contact, Support, Privacy, Terms) are in the footer and the mobile menu. Contact is `/about.html#contact`. Support is `/app.html#support`.

**One source of truth.** `data/products.json` holds every name, price, link and trial term. `node tools/sync.mjs` writes them into the pages, stamps the shared nav and footer from `partials/`, regenerates the JSON-LD and rewrites the sitemap. Change a price in one place, run one command.

## 3. Screenshots

All in `docs/screenshots/`. Every page has a first-screen capture at 375, 390, 768, 1024 and 1440, and a full-page capture at 390 and 1440. The old site is in `docs/screenshots/legacy/`.

| Page | Desktop, full page | Mobile, full page |
| --- | --- | --- |
| Home | [index-1440-full.jpg](screenshots/index-1440-full.jpg) | [index-390-full.jpg](screenshots/index-390-full.jpg) |
| FORGE App | [app-1440-full.jpg](screenshots/app-1440-full.jpg) | [app-390-full.jpg](screenshots/app-390-full.jpg) |
| FORGE Journal | [journal-1440-full.jpg](screenshots/journal-1440-full.jpg) | [journal-390-full.jpg](screenshots/journal-390-full.jpg) |
| For Business | [business-1440-full.jpg](screenshots/business-1440-full.jpg) | [business-390-full.jpg](screenshots/business-390-full.jpg) |
| Tools | [tools-1440-full.jpg](screenshots/tools-1440-full.jpg) | [tools-390-full.jpg](screenshots/tools-390-full.jpg) |
| Our Science | [science-1440-full.jpg](screenshots/science-1440-full.jpg) | [science-390-full.jpg](screenshots/science-390-full.jpg) |
| About | [about-1440-full.jpg](screenshots/about-1440-full.jpg) | [about-390-full.jpg](screenshots/about-390-full.jpg) |
| Community | [community-1440-full.jpg](screenshots/community-1440-full.jpg) | [community-390-full.jpg](screenshots/community-390-full.jpg) |
| Privacy | [privacy-1440-full.jpg](screenshots/privacy-1440-full.jpg) | [privacy-390-full.jpg](screenshots/privacy-390-full.jpg) |
| Terms | [terms-1440-full.jpg](screenshots/terms-1440-full.jpg) | [terms-390-full.jpg](screenshots/terms-390-full.jpg) |
| Confirmed | [confirmed-1440-full.jpg](screenshots/confirmed-1440-full.jpg) | [confirmed-390-full.jpg](screenshots/confirmed-390-full.jpg) |
| Upp privacy | [upp-privacy-1440-full.jpg](screenshots/upp-privacy-1440-full.jpg) | [upp-privacy-390-full.jpg](screenshots/upp-privacy-390-full.jpg) |
| Upp support | [upp-support-1440-full.jpg](screenshots/upp-support-1440-full.jpg) | [upp-support-390-full.jpg](screenshots/upp-support-390-full.jpg) |
| 404 | [404-1440-full.jpg](screenshots/404-1440-full.jpg) | [404-390-full.jpg](screenshots/404-390-full.jpg) |

A still image cannot show motion. Open the local preview to see the slam, the demo and the breathing orb.

## 4. Signature moments: preserved and improved

| Moment | What happened to it |
| --- | --- |
| **BUILT NOT BORN slam** | Kept: the three words strike in with sparks and a shake, forge to gold, then settle as the stacked ghost wordmark. Changed: it now opens the hero as a timed sequence of about 1.2 seconds, where before it was a 360vh scroll. Once per session. Any tap, key or scroll ends it at once. The nav works from the first frame. It is CSS, so it completes even if the script fails. The words strike once more, scroll-triggered, in the closing chapter |
| **Stacked ghost wordmark** | Kept as the hero backdrop |
| **Strike the forge** | Kept: tap the hero for an ember burst, a jolt, a glow flare, a flash and a headline shudder. The hint now only shows where it has clear space, so it no longer overlaps the text |
| **Nav and drop-down** | Kept: the bar that blurs on scroll, the underline wipe, the gold spark, the panel that drops from behind the bar. Added: Escape to close, focus handling, and a button that changes with the page |
| **Journal-to-app scanning animation** | Kept: cream paper, ink appearing, the gold scan line, the reflection. Now three labelled steps on the home page: write by hand, capture the page, explore the reflection |
| **Check-in to reflection demo** | Kept as the foundation of the interactive FORGE experience. Six selectable examples, labelled as illustrative, with Replay and Choose another. Nothing a visitor types is collected because there is nothing to type |
| **Breathwork** | Kept: the molten orb and box pattern. Added: pause, resume, reset, a completion state, a spoken-status line for screen readers and a still-orb mode for reduced motion. No sound |
| **Black, cream, gold, Cormorant Garamond, Inter, the wordmark** | Kept. The cream is now also a surface. Fonts are self-hosted |
| **Journal cover and interior pages** | Kept and shown larger. Pages are no longer cropped |
| **Web3Forms wiring** | Kept: same key, both honeypots. Success now also requires `success: true` in the reply |

## 5. New and modified files

| Path | What it is |
| --- | --- |
| `index.html`, `app.html`, `journal.html`, `tools.html`, `about.html`, `community.html` | Rebuilt |
| `business.html`, `science.html`, `404.html` | New |
| `privacy.html`, `terms.html`, `confirmed.html`, `upp/*.html` | New shell, same words |
| `assets/css/site.css` | Rewritten. 50 KB (13 KB gzipped). Was 72 KB |
| `assets/js/site.js` | Rewritten: nav, reveals, tabs, lightbox, forms, analytics hooks |
| `assets/js/home.js` | Rewritten: slam decoration, embers, strike, closing creed |
| `assets/js/experience.js` | New: demo, scan bridge, breathwork |
| `assets/js/app-hero.js` | Removed. Its idea lives in `experience.js` |
| `assets/fonts/` | Cormorant Garamond and Inter, self-hosted, with their licences |
| `assets/img/app/` | Ten real captures framed in Apple bezels, three sizes each, plus the app icon |
| `assets/screenshots/app/raw/` | The ten raw captures, kept for future use |
| `assets/img/journal/`, `assets/img/upp/` | Optimised journal imagery; Upp icon and App Store screenshots |
| `assets/img/qr/`, `assets/img/badges/`, `assets/img/og/` | QR codes, official Apple badges, eight Open Graph images |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | New. The gold spark from the wordmark |
| `data/products.json` | Product facts, one source of truth |
| `partials/` | Shared head, nav and footer |
| `tools/sync.mjs`, `tools/check.mjs` | Sync and checker. Node only, no installs |
| `tools/dev/` | Test scripts (need Playwright) |
| `robots.txt`, `sitemap.xml`, `README.md`, `RESTORE.md` | Updated or new |

Total JavaScript sent to a visitor: 34 KB before compression, about 12 KB gzipped. No libraries. No third-party requests of any kind.

## 6. Test and build results

There is no build and no lint configuration in this project. These are the checks that were run.

| Check | Command | Result |
| --- | --- | --- |
| Site checker: copy rules, removed wording, unsupported claims, links, anchors, images, metadata, JSON-LD, forms, facts in sync | `node tools/check.mjs` | **Pass**, 14 pages |
| Behaviour, Chromium | `node tools/dev/behaviour.js http://localhost:8000` | **65 of 65** |
| Behaviour, WebKit (Safari's engine) | add `--engine webkit` | **65 of 65** |
| Accessibility, axe-core, WCAG 2.0 to 2.2 A and AA | `node tools/dev/a11y.js http://localhost:8000` | **No violations**, 14 pages at 390 and 1440 |
| Horizontal overflow, console errors, one h1 | `node tools/dev/shoot.js ...` | **None** on any page at 375, 390, 768, 1024, 1440, in both engines |
| External links and QR codes | `node tools/dev/links.mjs` | **45 links reachable, 8 of 8 QR codes correct** |
| Performance on a throttled phone | `node tools/dev/serve.js` then `node tools/dev/perf.js http://localhost:8001` | **Within all three targets** (section 7) |
| Script syntax | `node --check` | Pass |

The behaviour suite covers: the intro running once and never blocking; the strike; all six demo examples, replay and next; the scan sequence; breathwork start, pause, reset and completion; the mobile menu; tabs by click and by arrow key; the journal lightbox and focus return; QR on desktop only; form validation, error and success states; every analytics event; keyboard focus; reduced motion; and every page with JavaScript switched off.

**Not tested, stated plainly:**

- **A real Web3Forms submission.** Web3Forms sits behind Cloudflare, which challenged the automated request (HTTP 403, `cf-mitigated: challenge`). I did not try to get round it. The form logic was tested against mocked replies, and when the real request was blocked the form correctly showed its error state. You need to send one test by hand (section 9, item 1).
- **A physical iPhone.** WebKit on a Mac is close to Safari on iOS but is not the same thing. The Instagram in-app browser was not tested either.
- **A screen reader pass by ear.** axe finds structural problems, not awkward phrasing.
- **HTML validation** with the W3C validator.

## 7. Accessibility and performance

**Accessibility.** No axe violations. Colour contrast was calculated for every text pairing when the palette was set (the gold used on cream is a darker bronze, 6.1:1). One h1 per page. Skip link. Visible focus ring on every control. Labelled form fields with errors tied to them. Tabs follow the arrow-key pattern. The FAQ uses native `details`, so it works without script. Reduced motion resolves every sequence to its finished state. All content is visible with JavaScript off.

**Performance.** Lab figures on a Lighthouse-style phone profile (1.6 Mbps, 150 ms latency, 4x CPU slowdown), served with gzip as GitHub Pages does.

| Page | LCP | CLS | Slowest interaction |
| --- | --- | --- | --- |
| Home, first visit, including the intro | 1.95s | 0.000 | 64 ms |
| FORGE App | 1.80s | 0.000 | 32 ms |
| FORGE Journal | 1.79s | 0.000 | 32 ms |
| For Business | 1.60s | 0.000 | 32 ms |
| Tools | 0.66s | 0.000 | 32 ms |
| Our Science | 0.64s | 0.000 | 32 ms |

Targets were LCP under 2.5s, INP under 200 ms, CLS under 0.1. These are lab numbers from one machine and vary by a few hundredths of a second between runs. The interaction figure is a proxy for INP, not a field measurement. Two things were fixed along the way: the intro was 2.4 seconds and pushed the home LCP to 3.97s, and 3x phone screens were pulling 900px images.

## 8. External links and QR codes, verified 27 November 2026

| Link | Used for | Result |
| --- | --- | --- |
| `https://apps.apple.com/gb/app/forge-ai-journal-for-men/id6762512073` | Every FORGE download button | 200. "FORGE: AI Journal for Men". Only for iPhone, iOS 15.1 or later, free with a £7.99 in-app purchase |
| `https://apps.apple.com/app/id6762512073` | FORGE QR codes only | **404 in a desktop browser.** Opens the App Store app on an iPhone (see section 9, item 2) |
| `https://apps.apple.com/app/id6833498249` | Upp button and QR codes | 200. "Upp: NFC Alarm Clock", £0.99, iOS 26.0 or later |
| `https://amzn.eu/d/0j9cRIJA` | Every Buy on Amazon button | 200. Amazon UK, ASIN B0GJZZ5G83, the FORGE journal, paperback £14.99, in stock |
| `https://www.instagram.com/forge.builtnotborn` | Footer, About, Community | 200. Instagram shows a login wall to scripts, so the profile content itself was not read |
| `mailto:admin@builtnotborn.uk` | Contact and support | The domain has mail records |
| HSE, NICE, Acas, legislation.gov.uk, GOV.UK (9 links) | For Business | All 200. Each quoted phrase was found on the page it is attributed to |
| 23 DOI links | Our Science | All resolve to the right paper. Eight publishers refuse scripts after the redirect, which is normal |
| Supabase, Railway, Anthropic, Speechify, RevenueCat, Apple, ICO | Privacy policy (unchanged) | All 200 |

| QR file | Decodes to |
| --- | --- |
| `forge-app-qr-brand.svg`, `.png`, `forge-app-qr.svg`, `.png` (your four files) | `https://apps.apple.com/app/id6762512073` |
| `upp-app-qr-brand.svg`, `.png`, `upp-app-qr.svg`, `.png` (generated, see item 3) | `https://apps.apple.com/app/id6833498249` |

QR codes show on desktop only, beside the badge. On a phone the badge shows and the QR never does.

## 9. What still needs you

### Before you merge

1. **Send one real test through each form.** Open `http://localhost:8000/business.html` in Safari, fill in the enquiry form with "TEST" in the name, send it, and check the email arrives. Do the same with the newsletter box on the Community page. My tooling could not do this (section 6).

2. **Confirm the App Store link choice.** Your brief said to use `https://apps.apple.com/app/id6762512073` everywhere. That link returns a 404 in a desktop browser, because FORGE is currently on the UK App Store only and Apple resolves the country-less link to the US store. I used the UK listing URL for every button and kept the country-less link in the QR codes, where it works. If FORGE being UK-only is not what you intended, widen availability in App Store Connect. People outside the UK arriving from Instagram cannot download it today. Either way it is one line in `data/products.json`.

3. **Upp QR files.** Only the four FORGE files were in Downloads. I generated the Upp set with a standard QR library in the same colours and decoded all four to confirm the URL. If you have originals, drop them into `assets/img/qr/` with the same names.

4. **The privacy policy does not cover the website.** It covers the app. The site now collects enquiry details and newsletter emails through Web3Forms. I did not edit your legal text. The enquiry form carries its own notice. Suggested addition for you to approve: *"This website. If you send an enquiry or join the email list, we receive the details you enter through our form provider, Web3Forms. We use them only to reply to you or to send the updates you asked for. We do not sell or share them. To be removed, email admin@builtnotborn.uk."*

### Soon after

5. **Analytics is built but switched off.** Every event in your list is wired and tested. Nothing is sent anywhere until you name a provider at the top of `assets/js/site.js`. I recommend a cookieless one such as Plausible, so no consent banner is needed. Check that reading against current ICO guidance before relying on it. Add a line to the privacy policy when you switch it on.

6. **Five app features have no real screenshot**, so they are described in words: the Wheel of Life chart, habits, goals, progress charts and the journal page camera. A simulator capture of each would strengthen the app page. Drop them in and I can frame them.

7. **The About story** is a shortened version of the text already on your old site. That text carried a note asking you to replace it with your own words. The note is still there.

8. **Newsletter sign-ups arrive as emails to you.** There is no mailing-list tool behind the form. The copy says "to leave the list, reply to any email", which is true only if you honour it by hand.

### Worth knowing

9. **Apple's bezel rules.** Apple's marketing guidelines say to show apps in Apple-provided bezels, unmodified. I used the official iPhone 18 Pro and Pro Max bezels, straight on, with no added shadow, tilt or crop. Your captures were made on iPhone 17 simulators, which share those screen sizes. One strictness point: the status bar shows the simulator's empty signal dots where Apple asks for a full signal icon.

10. **`docs/` and `RESTORE.md` will be public** once merged, because GitHub Pages serves the whole repo. They hold nothing secret and `robots.txt` now keeps them out of search. Delete `docs/screenshots/` before merging if you would rather not publish 16 MB of screenshots.

11. **Time-sensitive copy.** "FORGE is currently available on the UK App Store" (app FAQ) and the HSE figures on the business page (published each November) will go stale. The journal page mentions that a hardcover is listed on Amazon; remove the line if you would rather not.

12. **Science page caveats.** Three sources are not indexed on PubMed, so their details were checked against Crossref and the papers themselves. No claim on the page is about FORGE. If anyone challenges a line, the source number beside it is the place to look.

13. **Journal pages are 800px wide.** They are readable and zoomable. Sharper versions could be exported from your print PDF if you confirm which file is the published one.

14. **Cache.** CSS and JS links carry `?v=20261126`. If you change either file after launch, bump `VERSION` in `tools/sync.mjs` and run the sync, or returning visitors may see old styles for ten minutes.

15. **Universal links, unchanged.** The association file still maps every path to the FORGE app. A builtnotborn.uk link tapped in Mail or Messages on a phone with FORGE installed opens the app, not the site.

## 10. For Business: today and not yet

| Offered today, as the page says | Not built, and the page says so |
| --- | --- |
| Sponsored access to the live FORGE app, arranged with you directly | An employer dashboard |
| Each person uses their own private FORGE account | Self-serve licence or seat management |
| Pricing by conversation, depending on numbers | Redemption codes |
| An enquiry form that emails you | Usage or engagement reporting |

The page promises that employers never see entries, reflections, mood data or disclosures, that taking part is voluntary and that FORGE is not a monitoring tool. It says any future reporting would be aggregate only. It makes no claim about how data is stored beyond pointing to your privacy policy.

**One thing to settle before the first enquiry arrives:** how you will actually grant sponsored access. The page describes the commercial model, not a mechanism. Apple's subscription offer codes are one route worth looking at.

## 11. Commands

**Preview locally** (already running on this Mac):

```bash
cd ~/builtnotborn.github.io
git checkout flagship-rebuild
python3 -m http.server 8000
```

Open http://localhost:8000. On your iPhone, on the same Wi-Fi, use `python3 -m http.server 8000 --bind 0.0.0.0` and open `http://YOUR-MAC-IP:8000`.

**Merge when you are happy.** This publishes the site.

```bash
cd ~/builtnotborn.github.io
git checkout main
git pull origin main
git merge --no-ff flagship-rebuild -m "Launch the flagship rebuild"
git push origin main
```

GitHub Pages redeploys in a couple of minutes. Then check https://www.builtnotborn.uk on your phone.

**Restore the old site** if you ever need to. Full detail is in `RESTORE.md`. These commands were rehearsed in a throwaway copy of the repo.

```bash
cd ~/builtnotborn.github.io
git checkout main
git pull origin main
git restore --source=v1-legacy --staged --worktree -- .
git commit -m "Restore legacy site (v1-legacy)"
git push origin main
```

The old site is also saved as the branch `legacy-site` on GitHub and as `~/Desktop/builtnotborn-legacy-backup-2026-11-26.zip`.

**After any later edit:**

```bash
node tools/sync.mjs     # only if you changed data/products.json or partials/
node tools/check.mjs
```

## 12. Measuring conversion, and next commercial steps

**Is the new site converting better?** There is no like-for-like baseline, and it is better to say so. The old site had no analytics and no download link, so its App Store click rate was zero by construction. What you can compare:

- **App Store Connect, App Analytics, Sources.** Downloads with builtnotborn.uk as the web referrer, week by week from launch. For cleaner attribution, create a campaign link in App Store Connect and put it in `data/products.json`.
- **KDP sales by day**, before and after the merge. Amazon Attribution or an Associates tag on the journal link would tie sales to the site.
- **Enquiry emails**, counted.
- **Once analytics is on:** visitors, then the share who trigger `forge_app_store_click`, `forge_journal_amazon_click`, `business_enquiry_submitted` and `upp_app_store_click`. The `location` label on each click shows which chapter earned it.

**Next steps, in the order I would take them:**

1. Do the four items at the top of section 9, then merge.
2. Switch on analytics and the App Store campaign link, so the first week of traffic is not wasted.
3. Decide on App Store territories. Instagram does not stop at the UK.
4. Capture the five missing app screens.
5. Commission real photography: the journal in a hand, on a workbench, in a van. The products are the heroes today because no real photography of people exists, and none was faked.
6. For Business: settle the access mechanism and a price, write a one-page PDF and run a pilot with one or two employers in your target sectors before promoting the page.
7. Ask early users for App Store ratings. The listing has none yet, and the site shows none, by design.
8. Put a proper mailing-list tool behind the newsletter form, with double opt-in.
9. Submit the new sitemap in Google Search Console and watch which of the target phrases start to appear.
