# Creative direction

One page. This is what the rebuild is held to.

## The idea: the forge and the page

Built Not Born already owns two materials. **The forge** is black, heat and gold: the brand, the creed, the app (whose real interface is dark with ember accents). **The page** is warm cream paper and ink: the journal, reading, evidence, the conversation with employers. The legacy site only ever showed the forge. The rebuild alternates the two, so the site reads like walking through a showroom: a dark room with one lit object, then a bright table with a book on it.

Nothing new is added to the identity. Same black, same cream, same gold, same two typefaces, same wordmark. The cream simply becomes a surface, where before it was only a text colour.

## What we took from the reference sites

| Site | Idea taken | Not taken |
| --- | --- | --- |
| getstoic.com | Brand, promise, price position and store badge all inside the first screen. A real notebook photographed plainly. One persistent route to download while scrolling | Press logos, rating badges, the cookie banner that covers the first mobile screen |
| apple.com | Product tiles: name, one line, two links, price kept quiet. Large media, tight headlines, pinned storytelling only where scroll position drives the picture | The density of the store pages |
| whoop.com | A dark, product-led hero with one decisive button. Black and light sections alternating | Sale banners, urgency, countdown language |
| aesop.com | Warm cream against near-black. Small quiet type, hairline rules, text links with arrows, a lot of empty space | Carousels |
| Headspace for organisations | Page order for employers: who it is for, what they get, how it works, evidence, enquiry | Outcome statistics, client logos, the visual style |

## Palette

| Token | Hex | Role | Contrast |
| --- | --- | --- | --- |
| `--void` | `#0A0A0B` | Dark page | |
| `--forge` | `#141210` | Dark raised surface | |
| `--char` | `#1C1916` | Dark cards, phone bezel | |
| `--bone` | `#F4F0E8` | Text on dark. Light page | 17.4:1 on void |
| `--bone-dim` | `#C9C3B6` | Body text on dark | 11.3:1 on void |
| `--ash` | `#8A8580` | Secondary text on dark | 5.4:1 on void |
| `--paper` | `#EBE4D6` | Deeper cream surface | |
| `--vellum` | `#CFC6B3` | Hairlines on cream | decorative |
| `--ink` | `#1A1714` | Text on cream | 15.7:1 on bone |
| `--ink-soft` | `#4A433A` | Body text on cream | 8.6:1 on bone |
| `--ink-mute` | `#625A50` | Secondary text on cream | 5.4:1 on paper |
| `--molten` | `#C8841E` | Gold. Buttons, labels on dark | 6.4:1 on void |
| `--ember` | `#E8A33D` | Bright gold. Emphasis on dark, focus ring | 9.2:1 on void |
| `--bronze` | `#7F4F0C` | Gold for text on cream | 6.1:1 on bone |
| `--gold-deep` | `#9A6314` | Rules and markers only | decorative |

Gold is an accent, never a fill larger than a button. One gold element per screen is the aim. No gradients except the forge glow at the foot of the hero and the lit edge of the breathing orb, both carried over from the legacy site.

## Type

Cormorant Garamond for display, Inter for everything else. Both self-hosted. Emphasis inside a headline is italic, in gold, used once.

| Style | Face | Size | Notes |
| --- | --- | --- | --- |
| Display XL | Cormorant 400 | `clamp(2.75rem, 8.4vw, 7rem)` | Home hero only. Line height 0.98 |
| Display L | Cormorant 400 | `clamp(2.5rem, 6vw, 4.75rem)` | Page heroes |
| H2 | Cormorant 400 | `clamp(2rem, 4.4vw, 3.4rem)` | Chapter headings |
| H3 | Cormorant 500 | `clamp(1.4rem, 2.2vw, 1.85rem)` | Sub-headings |
| Lead | Inter 400 | `clamp(1.06rem, 1.3vw, 1.2rem)` | One per chapter. Line height 1.6 |
| Body | Inter 400 | `1rem` (16px minimum) | Never smaller on mobile |
| Small | Inter 400 | `0.875rem` | Captions, terms |
| Label | Inter 500 caps | `0.75rem`, tracking `0.2em` | Eyebrows, never under 12px |

The legacy site set body copy at 14 to 15px in weight 300. That is raised to 16px in weight 400.

## Layout

- A 12-column grid, 1,200px maximum, 20px gutters on mobile and 32px on desktop.
- Chapters are full-bleed bands of void or cream. A chapter holds one idea, one image, one action.
- Square corners on surfaces, 2px on buttons, as on the legacy site. The only rounded things are the things that are round in life: the phone, the app icons, the breathing orb.
- No card grids. Where three things sit side by side they are separated by hairlines and space, not boxes.
- Real objects cast real shadows: the journal and the phone. Nothing else has a drop shadow. Nothing glows.

## Motion language

Five verbs. Anything that is not one of these does not move.

| Verb | Used for | Feel |
| --- | --- | --- |
| **Strike** | The BUILT NOT BORN slam, Strike the forge | Fast and percussive. 420ms, overshoot, sparks, a short shake. Brand moments only |
| **Settle** | Content arriving as you scroll | 24px rise and fade, 700ms, ease-out. Runs once |
| **Write** | Demo entries and reflections | Ink appears letter by letter, the reply word by word |
| **Scan** | Paper to app | One gold line sweeping the page |
| **Breathe** | The breathing orb | Four-second swell and release |

Rules: content is visible without JavaScript and motion is layered on top. Nothing replays unless the visitor asks. No scroll hijacking, no loading screens, no parallax on text. Under `prefers-reduced-motion` every sequence resolves to its finished state and the demos become instant.

Retired from the legacy site: the custom cursor, magnetic buttons, 3D tilt, the descent rail, the always-on page sparks, the heat-text manifesto and the pinned horizontal tour. They were the "many average" interactions; the five above are the "few excellent" ones.

## The hero, specifically

The slam becomes the opening of the hero itself. BUILT, NOT, BORN strike in as the stacked wordmark, forge to gold, then fall back to the outlined ghost behind the headline. About two seconds, once per session. The headline, both routes and the App Store badge are in the page and clickable from the first frame. Returning visitors and reduced-motion visitors get the settled frame at once. Strike the forge stays: tap the hero and it answers.

## Section rhythm, home page

| Chapter | Surface | Signature |
| --- | --- | --- |
| A. Hero | Void | Strike |
| B. Two ways to build yourself | Cream | The real journal and the real app, side by side |
| C. Don't just record your day | Void | Write. Choose a check-in, read the reflection |
| D. The connection | Paper | Scan. Write, capture, explore |
| E. A moment for yourself | Void | Breathe |
| F. For Business | Cream | Typography only |
| G. Tools | Paper | Upp, small |
| H. Closing | Void | The creed, three routes, then the newsletter |

## Conversion hierarchy

1. **Download FORGE.** The official App Store badge, in the hero on desktop, in the first scroll on mobile, and in the nav bar on every page once the hero has passed.
2. **Buy the Journal on Amazon.** Primary on the journal page, second route everywhere else.
3. **Discuss workplace access.** Primary on the business page only.
4. **Download Upp.** On the tools page only.

One sticky element: the nav bar. Its button changes with the page (Download FORGE, Buy on Amazon, Discuss workplace access). No pop-ups, no second bar, no cookie banner (analytics will be cookieless). The newsletter sits beneath the product routes on every page it appears.

## What the site must never look like

A SaaS landing page (no feature-card grids, no gradient blobs). A supplement brand (no badges, no before and after). An HR dashboard (no charts on the business page). A charity (no stock portraits of sad men). A template (no three-column icon rows). An "alpha" brand (no shouting, no all-caps headlines, no clenched fists). People only appear if Joe supplies real photography; until then the products are the heroes.
