# Audit of the legacy site

Audited 26 November 2026 against commit `011d90e` (tag `v1-legacy`). The live site at https://www.builtnotborn.uk was fetched file by file and is byte-identical to the repo, so everything below describes both.

Screenshots of every page at 375, 390, 768, 1024 and 1440px are in `docs/screenshots/legacy/`. Each page has a first-screen capture (`-fold`) at every width and a full-page capture (`-full`) at 390 and 1440.

## 1. Tech stack

| Item | Detail |
| --- | --- |
| Hosting | GitHub Pages from `main`, custom domain `www.builtnotborn.uk` (`CNAME`), `.nojekyll` present |
| Build | None. Hand-written static HTML. No package.json, bundler, linter or tests |
| CSS | One file, `assets/css/site.css` (72 KB, 1,074 lines), shared by every page |
| JS | `assets/js/site.js` (28 KB, every page), `assets/js/home.js` (15 KB, home only), `assets/js/app-hero.js` (6 KB, app page only). Vanilla JS, no libraries |
| Fonts | Google Fonts, render-blocking stylesheet: Cormorant Garamond (400, 500, 600, italic 400, 500) and Inter (300, 400, 500, 600) |
| Redirects | `builtnotborn.uk` and `http://` both 301 to `https://www.builtnotborn.uk/` |
| App links | `.well-known/apple-app-site-association` maps every path (`*`) to the FORGE app `ZK22RS6PZ9.com.forgeteam.forge` |

## 2. Pages and routes

| URL | Purpose | Body words | Structured data |
| --- | --- | --- | --- |
| `/` (index.html) | Brand home: hero, creed, manifesto, two products, bridge, waitlist | 498 | Organization, WebSite |
| `/app.html` | FORGE app, written as pre-launch | 1,368 | SoftwareApplication (availability PreOrder), FAQPage |
| `/journal.html` | FORGE journal | 658 | Product (£14.99, InStock), FAQPage |
| `/tools.html` | Toolbox: one unreleased spending tracker, two placeholders, request form | 220 | ItemList with one Product |
| `/about.html` | Story, philosophy, manifesto | 434 | Organization |
| `/community.html` | Waitlist, promise, three "coming soon" post cards | 316 | None |
| `/privacy.html` | FORGE privacy policy (app only) | n/a | None |
| `/terms.html` | FORGE terms of use | n/a | None |
| `/confirmed.html` | Landing page for the app's email confirmation link (noindex) | n/a | None |
| `/upp/privacy.html`, `/upp/support.html` | Upp legal and support pages linked from the App Store | n/a | None |

Every page has exactly one `h1`. Every page repeats the same nav, mobile menu and footer by hand.

## 3. Design tokens

| Token | Value | Use |
| --- | --- | --- |
| `--void` | `#0A0A0B` | Page background |
| `--forge-black` | `#141210` | Raised dark surfaces |
| `--bone` | `#F4F0E8` | Primary text (the warm cream) |
| `--bone-dim` | `#C9C3B6` | Body copy |
| `--ash` / `--ash-dim` | `#8A8580` / `#5A5650` | Secondary and tertiary text |
| `--molten` | `#C8841E` | Gold, buttons and labels |
| `--ember` | `#E8A33D` | Bright gold, emphasis and hover |
| `--gold-deep` | `#9A6314` | Deep gold, rules and markers |
| `--hair` | `rgba(200,132,30,0.18)` | Hairlines |
| Display type | Cormorant Garamond, weight 400, italics in gold for emphasis | Headings |
| Body type | Inter, weight 300 body, 500 to 600 labels | Everything else |

Paper cream (`#efe9dc` to `#e2dbcb`) appears only inside the reflection demo. There are no light sections anywhere on the legacy site. The "logo" is a typographic wordmark: a small rotated gold square followed by BUILT NOT BORN in spaced Inter capitals. There is no logo image file in the repo.

## 4. Animations and interactions

| Moment | Where | Code |
| --- | --- | --- |
| Stacked BUILT / NOT / BORN ghost wordmark behind the hero | index.html `#hero .ghost` | CSS in site.css; parallax per line in home.js `heroLoop()` |
| Hero headline line lift and light sweep | `#hero h1 .line` | CSS keyframes `lift`, `sweep` |
| Ember fields at two depths | `#hero canvas.embers-far`, `.embers-near` | home.js `field()` |
| Forge glow and heat haze | `#hero .forge-glow`, `.haze` | CSS keyframes `breathe`, `shimmer` |
| Cursor parallax across three planes | `#hero` | home.js `heroLoop()` |
| **Strike the forge**: tap anywhere on the hero for an ember burst, ghost jolt, glow flare, flash and headline shudder | `#hero`, `#strike-hint` | home.js `strike()`, `field().burst()`; CSS `ghostFlare`, `glowFlare`, `heroFlash`, `hintPulse` |
| **BUILT NOT BORN slam**: pinned 360vh zone, each word slams in with a spark burst and screen shake, then all three turn gold and the creed line appears | index.html `#bnb` | home.js `bnbProgress()`, `loop()` (thresholds 0.10, 0.26, 0.42, forged at 0.62), `spawnBnbBurst()`, `shake()`, `bnbBurstAnim()`; CSS `strikeShake` |
| Manifesto heat text, letters light as you scroll | `#manifesto .heat` | home.js `heatUpdate()` |
| **Nav**: transparent bar that blurs and tightens after 60px, underline wipe on links, pulsing brand spark | `nav.site-nav` | site.js `navScroll()`; CSS `brandSpark` |
| **Mobile dropdown**: full-width panel drops from the top, burger morphs to a cross | `#mobile-menu`, `.nav-burger` | site.js burger handler; CSS transform on `body.menu-open` |
| Descent rail (section wayfinding, desktop) | `#rail` | site.js `railUpdate()` |
| Custom cursor, magnetic buttons, 3D tilt (fine pointers only) | `#cursor-dot`, `.magnetic`, `.tilt` | site.js |
| Scroll reveal | `.reveal` | site.js IntersectionObserver |
| Ambient page sparks | `#page-sparks` | site.js |
| **Check-in to reflection demo**: handwriting writes itself, dissolves into embers that cross to the FORGE panel, the reply forms word by word, loops every 13.5s | app.html `.app-hero .stage` | app-hero.js `run()`, `emit()`, `draw()` |
| **Journal-to-app scanning animation**: entry inks onto cream paper, a gold scan line sweeps the page, the reflection types out | app.html `#demo` | site.js `runDemo()`; CSS `scanSweep`, `caretBlink` |
| **Breathwork**: box breathing 4-4-4-4, three cycles, molten orb grows and shrinks | app.html `#breath` | site.js `bRunPhase()`, `bStop()` |
| Pinned horizontal feature tour | app.html `#inside-forge` | site.js `arsLayout()`, `arsUpdate()` |
| Rotating sample reflections | app.html `#ai-quote` | site.js interval |
| FAQ accordion | app.html, journal.html `.faq` | site.js |
| Gallery and lightbox | app.html `#screens`, journal.html `#photos` | site.js `lightbox`, gallery builder |
| Journal cover tilt and sheen | journal.html `.book-cover` | site.js tilt; CSS `sheenSweep` |

Reduced motion is handled in one block at the end of site.css and by `reduceMotion` checks in each script.

## 5. Forms

All three forms post to Web3Forms at `https://api.web3forms.com/submit` through `wireForm()` in site.js.

| Form | Page | Fields | Subject |
| --- | --- | --- | --- |
| Waitlist | index.html, community.html | email | "Built Not Born waitlist signup" |
| Request a tool | tools.html | name, email, request | "Built Not Born tool request" |

Shared wiring that must be kept: hidden `access_key` (`cc92d468-ca63-4c28-8e18-401920ae83b7`), `from_name`, `subject`; two honeypots (`name="website"` text field and `name="botcheck"` checkbox, both `.hp-field`, off-screen); client validation; success shown only after a real 2xx response; error state with a mailto fallback. One gap: the code checks the HTTP status but not the `success` flag in the Web3Forms JSON body.

## 6. External links

| Link | Destination | Status on 26 Nov 2026 |
| --- | --- | --- |
| `https://amzn.eu/d/0j9cRIJA` | Amazon UK, ASIN B0GJZZ5G83, "FORGE: The Man You Want to Be: 90-Day Habit Tracker and Mental Toughness Journal for Men" | Correct product. Paperback £14.99, in stock, 307 pages, 15.84 x 2.31 x 23.46 cm, ISBN 979-8245315652 |
| `https://www.instagram.com/forge.builtnotborn` | Instagram profile | Responds 200 |
| `mailto:admin@builtnotborn.uk` | Email | Domain has Google MX records |
| App Store | None on the site. `APP_STORE_URL` is `'#'` and `APP_LIVE` is `false` in site.js | Wrong. The app is live |

## 7. Image and video assets

| File | Size | Real product asset? |
| --- | --- | --- |
| `assets/img/journal-cover.jpg` | 900 x 1351 | Yes. The printed cover |
| `assets/screenshots/journal/journal-1.jpg` | 800 x 1183 | Yes. Interior page 10, example daily check-in |
| `assets/screenshots/journal/journal-2.jpg` | 800 x 1183 | Yes. Interior page 30, week opener |
| `assets/screenshots/journal/journal-3.jpg` | 800 x 1183 | Yes. Interior page 32, Day 1 reflect and prepare |
| `assets/screenshots/app/app-1.png` | 1320 x 2868 | Yes. "This is your space" screen |
| `assets/screenshots/app/app-2.png` | 607 x 1320 | Yes, low resolution. Reflect step |
| `assets/screenshots/app/app-3.png` | 1320 x 2868 | Yes. FORGE reflection |
| `assets/screenshots/app/app-4.png` | 607 x 1320 | Yes, low resolution. Toolkit |
| `assets/img/anvil-hero.svg` | vector | Brand illustration. Used as a faint emblem on About and as the JSON-LD logo |
| `assets/img/breathwork.svg`, `meditation.svg` | vector | No. Drawn placeholders standing in for app screens. Marked TODO in the HTML |
| `assets/img/ai-reflection.svg` | vector | No. Unused |
| `assets/img/og/` | empty | All six OG images referenced in the HTML return 404 |

There is no video, no favicon and no apple-touch-icon (both 404). The app page also contains a CSS-drawn phone with an invented screen (`.phone .screen`), which is not a real screenshot.

## 8. Analytics, SEO and metadata

- **Analytics:** none. No tags, pixels or cookies of any kind.
- **Titles and descriptions:** unique per page. Several describe the app as coming soon.
- **Canonicals:** present on every indexable page, all on `https://www.builtnotborn.uk`.
- **Open Graph and Twitter:** complete tags on six pages, all pointing at images that do not exist.
- **JSON-LD:** see the table in section 2. The app is marked `PreOrder` and its FAQ says it has not launched.
- **sitemap.xml:** eight URLs, `lastmod` values from September and October. The two Upp pages are absent.
- **robots.txt:** allows everything, disallows two prototype files that no longer exist.
- **Language:** `lang="en"`, not `en-GB`.

## 9. Legal pages

`privacy.html`, `terms.html`, `confirmed.html`, `upp/privacy.html` and `upp/support.html` are linked from the App Store listings and from inside the apps. They must keep their URLs and their wording. The FORGE privacy policy covers the app only. It says nothing about the website, the newsletter form or any website analytics.

## 10. Behaviour by width

| Width | Finding |
| --- | --- |
| 375, 390 | No horizontal overflow on any page. Nav collapses to "BNB" plus burger. The primary CTA leaves the nav bar entirely under 480px. On the home hero the strike hint overlaps the eyebrow text. The first screen shows a headline, a 46-word paragraph and "Join Early Access". No product is visible or reachable without the menu |
| 768 | Still the burger menu (breakpoint 860px). Layouts are single column. Clean |
| 1024 | Full nav. Descent rail hidden (under 1100px). Clean |
| 1440 | Full nav plus descent rail. The journal page hero is text only; the cover photo first appears on the third screen |

The console is clean on every page at every width apart from the six missing OG images, which browsers do not request.

## 11. Problems found

1. **The site says the app has not launched.** FORGE went live on the UK App Store on 26 November 2026. Sixty-plus instances of "early access", "waitlist", "coming soon", "pre-launch" and "pending approval" remain, and every primary button on every page leads to a waitlist.
2. **No route to download the app anywhere.**
3. **Social previews are broken.** All six OG images are missing, so links shared on Instagram, WhatsApp and iMessage have no image.
4. **Content depends on JavaScript.** `.reveal` sections start at `opacity: 0` and gallery images are injected by script. If JS fails, most of each page is blank.
5. **Too much philosophy before product.** The home page spends a hero, a 360vh creed zone, a manifesto and a "why" section before the first product card.
6. **Journal page.** The hero has no product image. "Built to be used hard" has no body copy. Interior pages are shown as cropped thumbnails (`object-fit: cover` in a 2:3 tile) so the page content cannot be read. "Direct purchase coming soon" appears twice.
7. **Tools page** promotes an unreleased spending tracker ("Built Not Bought") and two empty placeholder cards. Upp, which is live, is not mentioned anywhere on the site.
8. **Invented interface.** The CSS phone on the app page and two SVG "screens" are not real screenshots.
9. **Language drift from the App Store listing.** The site says "AI coach" and "coaching". The listing says "AI journal" and "reflection".
10. **Community page** is a waitlist plus three "coming soon" cards. There is no community yet.
11. **About page** carries a `TODO: Joe` note: the founder story was written as a placeholder.
12. **No favicon.**
13. **Universal links.** The association file claims every path, so a builtnotborn.uk link tapped in Mail or Messages on a phone with FORGE installed opens the app, not the website. Worth knowing; not changed in this rebuild.

## 12. Facts verified against primary sources

### FORGE app (App Store UK listing and Apple lookup API, 26 Nov 2026)

| Fact | Verified value |
| --- | --- |
| Name | FORGE: AI Journal for Men |
| Subtitle | Spot patterns. Build habits. |
| Devices | "Only for iPhone". Requires iOS 15.1 or later |
| Price | Free with in-app purchases. One in-app purchase listed: "FORGE", £7.99 |
| Trial wording | "Your first reflection is free. Eligible new subscribers can then start a 7-day free trial." The subscription is monthly and renews unless cancelled at least 24 hours before the trial or renewal ends |
| Age rating | 18+ |
| Version | 1.0.6, released 26 Nov 2026 |
| Ratings | None yet |
| Features named in the listing | Check-in (mood, stress, energy, habits, daily win, free writing with personalised prompts, tomorrow's priority); personalised reflection; FORGE Insight across check-ins and weekly reviews; Wheel of Life (eight areas, monthly); goals, habits, streaks, milestones; guided meditations, visualisations, breathwork, "practical tools for difficult moments"; photograph a page of the paper journal |
| Privacy wording | "Your entries are sent securely to our AI provider to create your reflections. They are never sold or shared with advertisers. Delete any entry or your whole account at any time." |
| Limits | "Daily fair-use limits apply to AI features and guided audio." |
| Safety wording | "A self-reflection tool, not therapy or medical advice." 999 and Samaritans 116 123 |
| **Availability** | **UK storefront only.** The lookup API returns the app for `gb` and nothing for `us`, `ie`, `au`, `ca`, `nz`, `de` or `fr` |

**Link finding that affects the build.** `https://apps.apple.com/app/id6762512073` (the country-less link in the brief) returns **404 in a desktop browser**, because Apple resolves it to the US store where FORGE is not listed. On an iPhone the same link redirects to `itms-appss://` and opens the App Store app, which works for UK accounts. The UK listing URL `https://apps.apple.com/gb/app/forge-ai-journal-for-men/id6762512073` returns 200 everywhere. Recommendation, applied in the build: buttons use the UK listing URL; QR codes keep the country-less link, which is only ever opened on a phone. Both live in one config file.

### Upp (App Store UK listing and lookup API, 26 Nov 2026)

| Fact | Verified value |
| --- | --- |
| Name and subtitle | Upp: NFC Alarm Clock. "Up and out. Scan to stop." |
| Price | £0.99, one-time. "No subscription, no 'Pro' tier, no upsells" |
| Devices | "Only for iPhone". Requires iOS 26.0 or later |
| Account and data | No account. Privacy label "Data Not Collected" |
| Tag | Works with ordinary NTAG NFC stickers, bought separately |
| Fallback dismissal | The alarm is not unstoppable. The listing describes "a printable backup code so a lost tag never locks you out". The support page adds Face ID (optional), a snooze budget and a safety valve that stops the alarm after the maximum ring time |
| Availability | Listed in every storefront checked. `https://apps.apple.com/app/id6833498249` redirects correctly |
| Ratings | Two ratings. Not used on the site |

### FORGE Journal (Amazon UK, 26 Nov 2026)

Paperback £14.99, in stock. 307 pages. 15.84 x 2.31 x 23.46 cm (6 x 9 inches). Published 26 January 2026. A hardcover is also listed at £35.99.

## 13. Preservation inventory

These survive the rebuild. "Refine" means the idea and the code are kept and tightened, not replaced.

| Keeper | Legacy location | Plan |
| --- | --- | --- |
| BUILT NOT BORN slam sequence | index.html `#bnb`, home.js creed block | Keep the slam, bursts, shake and gold forge. Shorten the pin so products arrive sooner. Skip the full sequence for returning visitors in the same session. Static forged state for reduced motion |
| Stacked ghost wordmark hero | index.html `#hero .ghost` | Keep as the hero backdrop |
| Strike the forge | home.js `strike()` | Keep. Move the hint so it never overlaps text. Buttons and nav stay clickable throughout |
| Nav bar and mobile dropdown animation | site.css nav block, site.js | Keep the blur-on-scroll bar, underline wipe, spark and drop-down panel. New link set |
| Black, warm cream, restrained gold | site.css `:root` | Keep every token. Add cream surface tokens for light editorial sections |
| Cormorant Garamond and Inter | Google Fonts | Keep both. Self-host for speed |
| Typographic wordmark logo | nav `.brand` | Keep |
| Journal-to-app scanning animation | app.html `#demo`, site.js `runDemo()` | Keep. Becomes the three-step connection visual on the home page |
| Check-in to reflection demo | app.html hero, app-hero.js | Keep the paper-to-reflection idea and ember bridge. Becomes the interactive FORGE experience with selectable example check-ins |
| Breathwork | app.html `#breath`, site.js | Keep the orb and box pattern. Add pause and reset |
| Journal cover and three interior pages | `assets/img`, `assets/screenshots/journal` | Keep. Show larger, uncropped, zoomable |
| Four real app screenshots | `assets/screenshots/app` | Keep. Add the raw captures behind the live App Store set |
| Web3Forms wiring | site.js `wireForm()`, form markup | Keep the key, honeypots and honest states. Also check the JSON `success` flag |
| Legal and support pages | privacy, terms, confirmed, upp/privacy, upp/support | Keep URLs and wording. New nav and footer only |
| `.well-known/apple-app-site-association`, `CNAME`, `.nojekyll` | repo root | Untouched |

## 14. Confirmed removals

| Remove | Where it lives now |
| --- | --- |
| "Join Early Access", waitlist, pre-launch, coming soon, pending approval, "at launch" | Nav CTA and hero CTA on every page; app.html hero, FAQ, CTA panel, JSON-LD; index.html product card and community section; journal.html alt lines and CTA; tools.html hero and CTA; about.html CTA; community.html throughout; site.js `APP_LIVE` switch |
| "Direct purchase coming soon" and "Direct ordering ... coming soon" | journal.html buy block, FAQ and FAQ JSON-LD. No payment code exists on `main`; the Stripe work sits untouched on the remote branch `claude/book-sales-checkout-45uZf` |
| Repeated philosophy | index.html manifesto and "why" sections; app.html "The Gap"; journal.html "The Fourth Day"; about.html philosophy and manifesto. The creed is stated once on the home page and once in the closing |
| Unreleased tools | tools.html "Built Not Bought" spending tracker, two "In the forge" placeholders, the "Request a tool" form's promise of future tools, and the matching JSON-LD |
| Invented interface | app.html CSS phone screen, `breathwork.svg`, `meditation.svg` |

## 15. Assets located outside the repo

| Asset | Source found | Status |
| --- | --- | --- |
| FORGE App Store screenshot set (six captioned images) | Live listing, identical to `~/Desktop/FORGE App Store v3/` | Real. Captions are baked in, so these are used sparingly |
| Raw FORGE captures behind that set | `~/Desktop/Simulator Screenshot - iPhone 17 - 2026-10-26 ...` and `... 2026-10-27 ...` (1206 x 2622) | Real. Home, mood check-in, energy and stress, win, reflect, reflection, streak, FORGE Insight, journal history, toolkit |
| FORGE app icon | `~/forge-ai/forge-ai/ios/FORGE/Images.xcassets/AppIcon.appiconset/` (1024px) | Real. Matches the listing |
| Upp icon and seven screenshots | Downloaded from the live Upp listing | Real |
| FORGE QR codes (4 files) | `~/Downloads/forge-app-qr*.svg` and `.png` | Supplied. To be decoded before use |
| **Upp QR codes (4 files)** | **Not found** in Downloads, Desktop or Documents | **Missing.** See blockers |
| Screens for Wheel of Life, habits, goals, progress charts, page capture | Not found | **Missing.** Those features are described in words with no invented interface |
| Apple "Download on the App Store" badge | To be taken from Apple's marketing resources | Pending |

## 16. Blockers and questions for Joe

1. **Upp QR files were not supplied.** Only the four FORGE QR files are in Downloads. Until they arrive, the build generates the Upp QR with a standard QR library in the same colours as the FORGE brand QR and decodes it to confirm the URL. Drop the supplied files into `~/Downloads` and they will replace it.
2. **FORGE is UK-only on the App Store today.** If that is deliberate, nothing to do. If not, widen availability in App Store Connect; Instagram traffic from outside the UK cannot download it.
3. **Five app features have no real screenshot.** A capture of each from the simulator would let the app page show them: Wheel of Life, habits, goals, progress, and the journal page camera.
