#!/usr/bin/env node
// Built Not Born site checks. No dependencies.   node tools/check.mjs
//
// Fails (exit 1) on: copy-rule breaks, leftover pre-launch wording, unsupported claims,
// broken internal links or anchors, missing images or alt text, pages out of sync with
// data/products.json, missing metadata, invalid JSON-LD and form wiring problems.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = [
  ...readdirSync(ROOT).filter((f) => f.endsWith('.html')),
  ...readdirSync(join(ROOT, 'upp')).filter((f) => f.endsWith('.html')).map((f) => 'upp/' + f),
];
// Legal and support pages keep Joe's original wording, so copy-style rules do not apply to them.
const LEGAL = new Set(['privacy.html', 'terms.html', 'confirmed.html', 'upp/privacy.html', 'upp/support.html']);
const problems = [];
const notes = [];
const fail = (page, msg) => problems.push(`${page}: ${msg}`);

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/&rarr;/g, '→').replace(/&times;/g, '×').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));
function visibleText(html) {
  let h = html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ');
  h = h.replace(/<ol class="sources[\s\S]*?<\/ol>/g, ' '); // citations keep their published titles
  h = h.replace(/<(p|li|h[1-6]|div|dt|dd|summary|button|label|option|br|section|article|header|footer|nav|ul|ol|dl|details|figure|form)\b[^>]*>/g, '\n');
  return decode(h.replace(/<[^>]+>/g, ''));
}
const attrTexts = (html) => [...html.matchAll(/\b(?:alt|aria-label|placeholder|content|title)="([^"]*)"/g)].map((m) => decode(m[1]));

const BANNED = [/early access/i, /wait-?list/i, /pre-?launch/i, /coming soon/i, /awaiting approval/i, /pending approval/i, /register (your )?interest/i, /at launch/i, /being forged/i, /direct purchase/i, /buy direct/i, /built not bought/i, /spending tracker/i];
const CLAIMS = [/clinically proven/i, /scientifically proven/i, /\bthe (first|only) (app|journal|product|tool|ai|of its kind)/i, /\bcures?\b/i, /\btreats?\b/i, /absenteeism/i, /boosts? productivity/i, /guaranteed/i, /#1\b(?! priority)/, /award[- ]winning/i, /trusted by/i, /\b\d[\d,]* (users|customers|downloads|reviews)\b/i, /★|⭐/];
const US = /\b(color|colors|behavior|behaviors|center|centered|organize|organized|organization|realize|recognize|personalized|personalize|program(?!me|m)|programs|favorite|analyze|defense|license(?=s?\b)(?! agreement)|practice(?=d\b)|judgment|fulfill|labeling|traveled|gray|optimize|customize|minimize|prioritize|summarize|visualization|meditat(?:e|ion) app's)\b/;

for (const page of pages) {
  const html = readFileSync(join(ROOT, page), 'utf8');
  const text = visibleText(html);
  const all = [text, ...attrTexts(html)].join('\n');

  // ---- wording that must be gone everywhere, legal pages included
  if (!LEGAL.has(page)) for (const re of BANNED) { const m = all.match(re); if (m) fail(page, `pre-launch or removed wording: "${m[0]}"`); }
  for (const re of CLAIMS) {
    const m = text.match(re);
    if (m && !LEGAL.has(page)) fail(page, `possible unsupported claim: "${m[0]}" in "${text.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ')}"`);
  }

  // ---- copy rules (our own writing only)
  if (!LEGAL.has(page)) {
    if (/—/.test(all)) fail(page, 'em dash found');
    if (/–/.test(all)) fail(page, 'en dash found');
    if (/[‘’“”]/.test(all)) fail(page, 'curly quote or apostrophe found');
    const sentences = text.split(/\n|(?<=[.!?])\s+/).map((s) => s.trim()).filter(Boolean);
    for (const s of sentences) {
      if (/^(And|But)\b/.test(s)) fail(page, `sentence begins with And or But: "${s.slice(0, 60)}"`);
      if (/, and\b/.test(s)) fail(page, `", and" construction: "${s.slice(0, 80)}"`);
    }
    const us = text.match(US);
    if (us) fail(page, `American spelling: "${us[0]}"`);
  }

  // ---- structure and metadata
  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) fail(page, `${h1} h1 elements`);
  if (!/<html lang="en-GB">/.test(html)) fail(page, 'html lang is not en-GB');
  if (!/<main id="main">/.test(html)) fail(page, 'no <main id="main">');
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
  if (!title) fail(page, 'no title'); else if (decode(title).length > 65) notes.push(`${page}: title is ${decode(title).length} characters`);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (!noindex) {
    const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
    if (!desc) fail(page, 'no meta description'); else if (decode(desc).length > 170 || decode(desc).length < 70) notes.push(`${page}: description is ${decode(desc).length} characters`);
    const canon = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
    const expect = 'https://www.builtnotborn.uk/' + (page === 'index.html' ? '' : page);
    if (canon !== expect) fail(page, `canonical is ${canon}, expected ${expect}`);
    const og = (html.match(/<meta property="og:image" content="https:\/\/www\.builtnotborn\.uk\/([^"]*)"/) || [])[1];
    if (og) {
      const f = join(ROOT, og);
      if (!existsSync(f)) fail(page, `og:image missing: ${og}`);
      else { const b = readFileSync(f); if (b.readUInt32BE(16) !== 1200 || b.readUInt32BE(20) !== 630) fail(page, `og:image is not 1200x630: ${og}`); }
    } else if (!page.startsWith('upp/')) fail(page, 'no og:image');
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); if (/aggregateRating|"review"/.test(m[1])) fail(page, 'JSON-LD contains ratings or reviews'); if (j['@type'] === 'FAQPage' && !j.mainEntity.length) fail(page, 'FAQ JSON-LD is empty'); }
    catch (e) { fail(page, 'JSON-LD does not parse'); }
  }

  // ---- images
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = m[0];
    const src = (tag.match(/\bsrc="([^"]*)"/) || [])[1] || '';
    if (!/\balt="/.test(tag)) fail(page, `img without alt: ${src}`);
    if (!/\bwidth="\d+"/.test(tag) || !/\bheight="\d+"/.test(tag)) fail(page, `img without width and height: ${src}`);
    const files = [src, ...((tag.match(/\bsrcset="([^"]*)"/) || [, ''])[1].split(',').map((s) => s.trim().split(' ')[0]).filter(Boolean))];
    for (const f of files) if (f.startsWith('/') && !existsSync(join(ROOT, f))) fail(page, `image file missing: ${f}`);
  }

  // ---- links
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:)/.test(href)) continue;
    const [p, hash] = href.split('#');
    const target = p === '' ? page : p === '/' ? 'index.html' : p.replace(/^\//, '');
    if (!href.startsWith('/') && !href.startsWith('#')) fail(page, `relative link (use a root path): ${href}`);
    if (!existsSync(join(ROOT, target))) { fail(page, `broken link: ${href}`); continue; }
    if (hash && !new RegExp(`\\bid="${hash}"`).test(readFileSync(join(ROOT, target), 'utf8'))) fail(page, `link to missing anchor: ${href}`);
  }
  for (const m of html.matchAll(/\b(?:src|href)="(\/assets\/[^"?]+)/g)) if (!existsSync(join(ROOT, m[1]))) fail(page, `asset missing: ${m[1]}`);

  // ---- forms
  for (const m of html.matchAll(/<form\b[\s\S]*?<\/form>/g)) {
    const f = m[0];
    if (!/name="access_key" value="cc92d468-ca63-4c28-8e18-401920ae83b7"/.test(f)) fail(page, 'form without the Web3Forms access key');
    if (!/name="website" class="hp-field"/.test(f) || !/name="botcheck" class="hp-field"/.test(f)) fail(page, 'form without both honeypots');
    if (!/action="https:\/\/api\.web3forms\.com\/submit"/.test(f)) fail(page, 'form does not post to Web3Forms');
    for (const i of f.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)) {
      const tag = i[0];
      if (/type="hidden"|hp-field/.test(tag)) continue;
      const id = (tag.match(/\bid="([^"]*)"/) || [])[1];
      if (!id || !new RegExp(`<label[^>]*for="${id}"`).test(f)) fail(page, `form field without a label: ${tag.slice(0, 60)}`);
    }
    if (/health|diagnos|medical|sickness/i.test(f.replace(/Please do not include health information about any employee\./, ''))) fail(page, 'form appears to ask about health');
  }
}

// ---- pages in step with data/products.json
try {
  const out = execFileSync('node', [join(ROOT, 'tools/sync.mjs'), '--check'], { encoding: 'utf8' });
  if (/would update/.test(out)) problems.push('pages are out of sync with data/products.json or the partials. Run: node tools/sync.mjs');
} catch (e) { problems.push('sync check failed to run: ' + e.message); }

// ---- the pre-written demo examples live in a script, so lint them here
{
  const src = readFileSync(join(ROOT, 'assets/js/experience.js'), 'utf8');
  const strings = [...src.matchAll(/(["'])((?:\\.|(?!\1).){25,})\1/g)].map((m) => m[2].replace(/\\'/g, "'"));
  for (const s of strings) {
    if (/—|–|[‘’“”]/.test(s)) problems.push(`experience.js: dash or curly quote in "${s.slice(0, 50)}"`);
    if (/, and\b/.test(s)) problems.push(`experience.js: ", and" in "${s.slice(0, 60)}"`);
    for (const part of s.split(/(?<=[.!?])\s+/)) if (/^(And|But)\b/.test(part)) problems.push(`experience.js: sentence begins with And or But: "${part.slice(0, 50)}"`);
    const us = s.match(US); if (us) problems.push(`experience.js: American spelling "${us[0]}"`);
  }
  notes.push(`experience.js: ${strings.length} strings linted`);
}

// ---- scripts and styles: no leftover launch switch, no third-party requests
for (const f of ['assets/js/site.js', 'assets/js/home.js', 'assets/js/experience.js', 'assets/css/site.css']) {
  const src = readFileSync(join(ROOT, f), 'utf8');
  for (const re of BANNED) { const m = src.match(re); if (m) problems.push(`${f}: pre-launch wording "${m[0]}"`); }
  if (/fonts\.googleapis|fonts\.gstatic/.test(src)) problems.push(`${f}: still loads fonts from Google`);
}
const weight = (dir) => readdirSync(join(ROOT, dir)).reduce((n, f) => n + statSync(join(ROOT, dir, f)).size, 0);
notes.push(`CSS ${(statSync(join(ROOT, 'assets/css/site.css')).size / 1024).toFixed(1)} KB, JS ${(weight('assets/js') / 1024).toFixed(1)} KB, fonts ${(readdirSync(join(ROOT, 'assets/fonts')).filter((f) => f.endsWith('.woff2')).reduce((n, f) => n + statSync(join(ROOT, 'assets/fonts', f)).size, 0) / 1024).toFixed(1)} KB`);

console.log(`Checked ${pages.length} pages.`);
if (notes.length) console.log('\nNotes:\n  ' + notes.join('\n  '));
if (problems.length) { console.log(`\n${problems.length} problem(s):\n  ` + problems.join('\n  ')); process.exit(1); }
console.log('\nAll checks passed.');
