'use strict';
/*
 * The website beside the app (2026-12-07, the website plan's Phase 1):
 * /about/, /download/ and /press/, written by scripts/generate-site-pages.js.
 * Each page is plain HTML with its own strict CSP, no inline script or style,
 * the app's fonts, and App Store links that carry where they were tapped.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { extract } = require('./extract.js');
const gen = require('../generate-site-pages.js');
const { platformOf, withCampaign } = require('../../assets/download.js');

const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const INDEX = read('index.html');
const OUT = gen.render();
const PAGE_FILES = Object.keys(OUT).filter(f => f.endsWith('.html'));
const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');
const attr = (html, re) => { const x = html.match(re); assert.ok(x, 'missing: ' + re); return decode(x[1]); };
// What a reader sees: tags, scripts and the head gone, entities decoded.
const visible = html => decode(html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' '));

test('the pages on disk are what the generator writes', () => {
  assert.deepStrictEqual(PAGE_FILES.sort(), ['about/index.html', 'download/index.html', 'press/index.html']);
  for (const [f, text] of Object.entries(OUT)) assert.strictEqual(read(f), text, f + ' is stale: run node scripts/generate-site-pages.js');
});

test('each page locks itself down and runs no inline code', () => {
  for (const f of PAGE_FILES) {
    const html = OUT[f];
    const csp = attr(html, /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/);
    assert.match(csp, /default-src 'self'/, f);
    assert.match(csp, /script-src 'self'(;|$)/, f + ': no hashes, no unsafe-inline');
    assert.match(csp, /style-src 'self'(;|$)/, f);
    assert.match(csp, /connect-src 'none'/, f);
    assert.doesNotMatch(csp, /frame-ancestors/, f + ': ignored in a meta tag; it belongs in _headers');
    for (const s of html.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || []) assert.match(s, /^<script src="\/assets\/[a-z-]+\.js" defer><\/script>$/, f);
    assert.doesNotMatch(html, /<style\b|\sstyle="|\son[a-z]+="/i, f + ': no inline style or handlers');
    assert.doesNotMatch(html, /https?:\/\/(?!twilyte\.info\/|apps\.apple\.com\/)/, f + ': nothing from other sites');
    assert.doesNotMatch(html, /href="[^"]*\.html"/, f + ': addresses without .html');
  }
});

test('titles, descriptions and links for search and sharing', () => {
  for (const f of PAGE_FILES) {
    const html = OUT[f];
    const url = 'https://twilyte.info/' + f.replace('index.html', '');
    const title = attr(html, /<title>([^<]*)<\/title>/);
    const desc = attr(html, /<meta name="description" content="([^"]*)"/);
    assert.ok(title.length <= 60, `${f}: title ${title.length} characters, over 60`);
    assert.ok(desc.length <= 160, `${f}: description ${desc.length} characters, over 160`);
    assert.strictEqual(attr(html, /<link rel="canonical" href="([^"]*)"/), url, f);
    assert.strictEqual(attr(html, /<meta property="og:url" content="([^"]*)"/), url, f);
    assert.strictEqual(attr(html, /<meta property="og:title" content="([^"]*)"/), title, f);
    assert.strictEqual(attr(html, /<meta property="og:description" content="([^"]*)"/), desc, f);
    assert.match(html, /<html lang="en">/, f);
    assert.strictEqual((html.match(/<h1\b/g) || []).length, 1, f + ': one h1');
  }
  const sitemap = read('sitemap.xml');
  for (const [p] of gen.SITEMAP_ENTRIES) assert.ok(sitemap.includes(`<loc>https://twilyte.info/${p}</loc>`), 'sitemap.xml lists ' + p);
  assert.strictEqual(gen.updateSitemap(sitemap, '2000-01-01'), sitemap, 'adding them again changes nothing');
});

test('every link and image on the pages is there', () => {
  const css = OUT['assets/site.css'];
  for (const f of PAGE_FILES) {
    for (const [, ref] of OUT[f].matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      // /x is x.html: GitHub Pages and Cloudflare Pages both serve it.
      const file = ref.endsWith('/') ? ref + 'index.html' : /\.[a-z0-9]+$/.test(ref) ? ref : ref + '.html';
      assert.ok(fs.existsSync(path.join(ROOT, file)), `${f}: ${ref} is missing`);
    }
    for (const [, set] of OUT[f].matchAll(/srcset="([^"]*)"/g)) {
      for (const c of set.split(',')) assert.ok(fs.existsSync(path.join(ROOT, c.trim().split(' ')[0])), `${f}: ${c}`);
    }
  }
  for (const [, u] of css.matchAll(/url\(([^)]+)\)/g)) assert.ok(fs.existsSync(path.join(ROOT, 'assets', u)), 'site.css: ' + u);
});

test('App Store links use the app\'s id and say where they were tapped', () => {
  const m = extract(['APP_STORE_ID', 'APP_STORE_PT', 'appStoreUrl']);
  assert.deepStrictEqual(gen.appStore(INDEX), { id: m.APP_STORE_ID, pt: m.APP_STORE_PT });
  for (const c of ['about-hero', 'x y&z']) assert.strictEqual(gen.storeUrl(gen.appStore(INDEX), c), m.appStoreUrl(c), 'the same address the app makes');
  const campaigns = [];
  for (const f of PAGE_FILES) {
    assert.match(OUT[f], new RegExp(`<meta name="apple-itunes-app" content="app-id=${m.APP_STORE_ID}" />`), f);
    for (const [, href] of OUT[f].matchAll(/href="(https:\/\/apps\.apple\.com[^"]*)"/g)) {
      const u = new URL(decode(href));
      assert.strictEqual(u.pathname, '/app/apple-store/id' + m.APP_STORE_ID, f);
      assert.ok(u.searchParams.get('ct'), f + ': a campaign');
      campaigns.push(u.searchParams.get('ct'));
    }
  }
  assert.deepStrictEqual(campaigns.sort(), ['about-footer', 'about-hero', 'download', 'press']);
  assert.match(OUT['download/index.html'], /<a [^>]*data-store[^>]*href="https:\/\/apps\.apple\.com/, 'download.js finds the link');
});

test('the words: curly apostrophes, nothing not yet true, and in the small font', () => {
  const faces = [...INDEX.matchAll(/@font-face\{font-family:'Inter';[^}]*unicode-range:([^;]+);\}/g)];
  const core = faces[0][1].split(',').map(x => x.trim().replace(/^U\+/, '').split('-').map(h => parseInt(h, 16))).map(a => [a[0], a[1] ?? a[0]]);
  const inCore = cp => core.some(([a, b]) => cp >= a && cp <= b);
  const css = OUT['assets/site.css'];
  const shown = [...css.matchAll(/content:'([^']*)'/g)].map(x => x[1].replace(/\\([0-9a-f]{4})/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))));
  assert.ok(shown.length >= 2, 'the open and closed marks on details');
  for (const f of PAGE_FILES) {
    const text = visible(OUT[f]) + attr(OUT[f], /<title>([^<]*)<\/title>/) + attr(OUT[f], /<meta name="description" content="([^"]*)"/);
    assert.doesNotMatch(text, /'/, f + ': use ’');
    assert.doesNotMatch(text, /free forever|space station|\bISS\b|northern lights|aurora/i, f + ': the launch kit\'s not-yet list');
    const bad = [...new Set(text + shown.join(''))].filter(c => !inCore(c.codePointAt(0)));
    assert.deepStrictEqual(bad.map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase()), [], f + ': outside inter-latin.woff2');
  }
  assert.match(css, /font-family:'Inter'[^}]*url\(\.\.\/fonts\/inter-latin\.woff2\)/, 'the app\'s fonts, from assets/');
});

test('download.js: which device, and which campaign', () => {
  const isIOS = extract(['isIOS']).isIOS;
  const devices = [
    { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 },
    { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 },
    { userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel 9)', platform: 'Linux armv8l', maxTouchPoints: 5 },
    { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 0 },
  ];
  assert.deepStrictEqual(devices.map(platformOf), ['ios', 'ios', 'computer', 'android', 'computer']);
  for (const d of devices) assert.strictEqual(platformOf(d) === 'ios', isIOS(d), 'the same test as the app: ' + d.userAgent);
  const href = gen.storeUrl({ id: '1', pt: '' }, 'download');
  assert.strictEqual(new URL(withCampaign(href, '?c=reddit')).searchParams.get('ct'), 'reddit');
  assert.strictEqual(new URL(withCampaign(href, '?c=QR-Poster')).searchParams.get('ct'), 'qr-poster');
  for (const s of ['', '?c=', '?c=a%20b', '?c=<x>', '?c=' + 'a'.repeat(41), '?x=reddit']) assert.strictEqual(withCampaign(href, s), href, JSON.stringify(s));
});
