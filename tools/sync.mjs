#!/usr/bin/env node
// Built Not Born site sync.
//
// The site is plain static HTML with no build step. This script keeps the shared
// parts identical on every page and keeps product facts in one place:
//
//   1. Stamps partials/head.html, nav.html and footer.html into each page
//      between <!-- head:shared --> ... <!-- /head:shared --> (and nav, footer) markers.
//   2. Writes product facts from data/products.json into any element carrying
//      data-fact="path.to.value" (text) or data-link="path.to.url" (href).
//   3. Regenerates JSON-LD blocks marked <script type="application/ld+json" data-ld="...">.
//   4. Rewrites sitemap.xml.
//
// Run from the repo root:  node tools/sync.mjs        (add --check to report without writing)
// It is safe to run repeatedly. Pages stay readable and hand-editable.

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const VERSION = '20261228'; // bump whenever site.css or a script changes, so browsers fetch the new file
const data = JSON.parse(readFileSync(join(ROOT, 'data/products.json'), 'utf8'));
const partial = (n) => readFileSync(join(ROOT, 'partials', n), 'utf8').trim();
const P = { head: partial('head.html'), nav: partial('nav.html'), footer: partial('footer.html') };

const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), data);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const SITE = data.site.url;

// ---------- pages ----------
const pages = [
  ...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
  ...(existsSync(join(ROOT, 'upp')) ? readdirSync(join(ROOT, 'upp')).filter((f) => f.endsWith('.html')).map((f) => 'upp/' + f) : []),
];

// ---------- nav call to action, chosen per page with <body data-cta="..."> ----------
// Each button has a long and a short label. data-short is the screen width in px below
// which the short label shows; the matching rules are in site.css, "07 Header and nav".
const label = (long, short) => `<span class="cta-long">${long}</span><span class="cta-short">${short}</span>`;
const CTA = {
  forge: `<a class="nav-cta" data-short="480" href="${data.forgeApp.storeUrl}" data-link="forgeApp.storeUrl" data-track="forge_app_store_click" data-track-loc="nav">${label('Download FORGE', 'Get FORGE')}</a>`,
  journal: `<a class="nav-cta" data-short="390" href="${data.forgeJournal.amazonUrl}" data-link="forgeJournal.amazonUrl" data-track="forge_journal_amazon_click" data-track-loc="nav" rel="noopener">${label('Buy on Amazon', 'Amazon')}</a>`,
  business: `<a class="nav-cta" data-short="600" href="#enquire">${label('Discuss workplace access', 'Enquire')}</a>`,
  upp: `<a class="nav-cta" data-short="480" href="${data.upp.storeUrl}" data-link="upp.storeUrl" data-track="upp_app_store_click" data-track-loc="nav">${label('Download Upp', 'Get Upp')}</a>`,
};

function navFor(page, html) {
  const cta = (html.match(/<body[^>]*\bdata-cta="([^"]+)"/) || [])[1] || 'forge';
  let nav = P.nav.replace('{{cta}}', CTA[cta] || CTA.forge);
  const here = '/' + (page === 'index.html' ? '' : page);
  // mark the current page for assistive tech and styling
  nav = nav.replace(new RegExp(`<a href="${here.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"(?=[ >])`, 'g'), `<a href="${here}" aria-current="page"`);
  return nav;
}

// ---------- JSON-LD ----------
const ORG = {
  '@type': 'Organization', '@id': `${SITE}/#org`, name: data.site.name, url: `${SITE}/`,
  logo: `${SITE}/assets/img/brand/logo-512.png`,
  description: 'Built Not Born makes tools for self-reflection, mental wellbeing and personal growth, including the FORGE app and the FORGE journal.',
  email: data.site.email, sameAs: [data.site.instagram], founder: { '@type': 'Person', name: data.site.founder },
};
const LD = {
  guide: (html, page) => {
    const url = SITE + '/' + page;
    const headline = html.match(/<h1[^>]*>([^<]+)</)[1];
    const org = { '@id': SITE + '/#org', '@type': 'Organization', name: ORG.name, url: SITE + '/' };
    return { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', '@id': url + '#article', headline, url, mainEntityOfPage: url,
        description: html.match(/<meta name="description" content="([^"]+)"/)[1],
        inLanguage: 'en-GB', author: org, publisher: org, datePublished: '2026-12-23',
        dateModified: html.match(/<time datetime="([^"]+)"/)[1],
        image: SITE + '/assets/img/og/og-app.png',
        articleSection: [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(m => m[1]) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Journaling guides', item: SITE + '/#guides' },
        { '@type': 'ListItem', position: 2, name: headline, item: url }
      ] }
    ] };
  },
  org: () => ({ '@context': 'https://schema.org', ...ORG }),
  home: () => ({ '@context': 'https://schema.org', '@graph': [ORG, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: data.site.name, inLanguage: 'en-GB', publisher: { '@id': `${SITE}/#org` } }, { '@type': 'WebPage', '@id': `${SITE}/#home`, url: `${SITE}/`, name: 'FORGE AI Journal for Men on iPhone | Built Not Born', isPartOf: { '@id': `${SITE}/#site` }, about: { '@type': 'SoftwareApplication', '@id': `${SITE}/app.html#app`, name: data.forgeApp.name, url: `${SITE}/app.html` } }] }),
  forgeApp: () => ({
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', '@id': `${SITE}/app.html#app`,
    name: data.forgeApp.name, inLanguage: 'en-GB', softwareRequirements: data.forgeApp.requires, downloadUrl: data.forgeApp.storeUrl, operatingSystem: 'iOS', applicationCategory: 'LifestyleApplication',
    description: 'A private AI journal for men. Check in each day, receive a personalised reflection written from your own words and see the patterns across your weeks.',
    url: `${SITE}/app.html`, installUrl: data.forgeApp.storeUrl, image: `${SITE}/assets/img/og/og-app.png`,
    publisher: { '@id': `${SITE}/#org` },
    offers: [
      { '@type': 'Offer', name: 'Download', price: '0', priceCurrency: data.forgeApp.currency, availability: 'https://schema.org/InStock', url: data.forgeApp.storeUrl },
      { '@type': 'Offer', name: 'Monthly subscription', price: data.forgeApp.subscriptionValue, priceCurrency: data.forgeApp.currency, description: data.forgeApp.termsShort, url: data.forgeApp.storeUrl },
    ],
  }),
  forgeJournal: () => ({
    '@context': 'https://schema.org', '@type': 'Product', '@id': `${SITE}/journal.html#journal`,
    name: data.forgeJournal.name, description: 'A 90-day guided journal for men. Daily check-ins, weekly reviews and monthly milestones on paper.',
    image: [`${SITE}/assets/img/journal-cover.jpg`], brand: { '@type': 'Brand', name: 'FORGE' }, url: `${SITE}/journal.html`,
    isbn: data.forgeJournal.isbn.replace(/-/g, ''),
    offers: { '@type': 'Offer', price: data.forgeJournal.priceValue, priceCurrency: data.forgeJournal.currency, availability: 'https://schema.org/InStock', url: data.forgeJournal.amazonUrl, seller: { '@type': 'Organization', name: 'Amazon' } },
  }),
  upp: () => ({
    '@context': 'https://schema.org', '@type': 'SoftwareApplication', '@id': `${SITE}/tools.html#upp`,
    name: data.upp.name, operatingSystem: 'iOS', applicationCategory: 'UtilitiesApplication',
    description: 'An alarm clock for iPhone that stops when you get up and scan an NFC tag you have placed elsewhere.',
    url: `${SITE}/tools.html`, installUrl: data.upp.storeUrl, image: `${SITE}/assets/img/upp/upp-icon-1024.png`,
    publisher: { '@id': `${SITE}/#org` },
    offers: { '@type': 'Offer', price: data.upp.priceValue, priceCurrency: data.upp.currency, availability: 'https://schema.org/InStock', url: data.upp.storeUrl },
  }),
  // built from the visible FAQ on the same page, so the two can never disagree
  faq: (html, page) => {
    const items = [...html.matchAll(/<details class="faq-item"[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="faq-a">([\s\S]*?)<\/div>\s*<\/details>/g)];
    const text = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
    return { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': `${SITE}/${page}#faq`, mainEntity: items.map((m) => ({ '@type': 'Question', name: text(m[1]), acceptedAnswer: { '@type': 'Answer', text: text(m[2]) } })) };
  },
};

// ---------- apply ----------
let changed = 0;
const report = [];
for (const page of pages) {
  const file = join(ROOT, page);
  const before = readFileSync(file, 'utf8');
  let html = before;
  const block = (name, content) => {
    const re = new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`);
    if (re.test(html)) html = html.replace(re, (_, a, b) => `${a}\n${content}\n${b}`);
    else report.push(`${page}: no <!-- ${name} --> marker`);
  };
  block('head:shared', P.head.replace('{{version}}', VERSION));
  block('nav', navFor(page, html));
  block('footer', P.footer);
  html = html.replace(/(src="\/assets\/js\/[a-z-]+\.js)(\?v=\d+)?"/g, `$1?v=${VERSION}"`);

  // links
  html = html.replace(/<a\b[^>]*\bdata-link="([^"]+)"[^>]*>/g, (tag, path) => {
    let v = get(path);
    if (v == null) { report.push(`${page}: unknown data-link ${path}`); return tag; }
    if (path === 'site.email') v = 'mailto:' + v;
    return /\bhref="/.test(tag) ? tag.replace(/\bhref="[^"]*"/, `href="${v}"`) : tag.replace(/^<a\b/, `<a href="${v}"`);
  });
  // text facts (plain-text elements only)
  html = html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-fact="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, _tag, path, _old, close) => {
    const v = get(path);
    if (v == null) { report.push(`${page}: unknown data-fact ${path}`); return m; }
    return open + esc(v) + close;
  });
  // structured data
  html = html.replace(/(<script type="application\/ld\+json" data-ld="([a-zA-Z]+)">)[\s\S]*?(<\/script>)/g, (m, open, key, close) => {
    if (!LD[key]) { report.push(`${page}: unknown data-ld ${key}`); return m; }
    return `${open}\n${JSON.stringify(LD[key](html, page))}\n${close}`;
  });

  if (html !== before) { changed++; if (!CHECK) writeFileSync(file, html); report.push(`${page}: ${CHECK ? 'would update' : 'updated'}`); }
}

// ---------- sitemap ----------
const PRIORITY = { 'index.html': '1.0', 'app.html': '0.9', 'journal.html': '0.9', 'business.html': '0.8', 'tools.html': '0.7', 'science.html': '0.6', 'about.html': '0.5', 'community.html': '0.5' };
// Omit lastmod until a reliable per-page modification date is available.
const urls = pages
  .filter((p) => !/noindex/.test((readFileSync(join(ROOT, p), 'utf8').match(/<meta name="robots"[^>]*>/) || [''])[0]))
  .sort((a, b) => (PRIORITY[b] || '0.3') - (PRIORITY[a] || '0.3') || a.localeCompare(b))
  .map((p) => `  <url>\n    <loc>${SITE}/${p === 'index.html' ? '' : p}</loc>\n    <priority>${PRIORITY[p] || '0.3'}</priority>\n  </url>`);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
const smFile = join(ROOT, 'sitemap.xml');
const smBefore = existsSync(smFile) ? readFileSync(smFile, 'utf8') : '';
// only touch the sitemap when the list of URLs changes
const locs = (s) => (s.match(/<loc>[^<]+<\/loc>/g) || []).join();
if (locs(smBefore) !== locs(sitemap) || process.argv.includes('--touch-sitemap')) { if (!CHECK) writeFileSync(smFile, sitemap); report.push('sitemap.xml: ' + (CHECK ? 'would update' : 'updated')); }

console.log(report.length ? report.join('\n') : 'Everything already in sync.');
console.log(`${pages.length} pages checked, ${changed} ${CHECK ? 'out of date' : 'written'}.`);
