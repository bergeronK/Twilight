'use strict';
/*
 * The twilight-times/ city pages (129 since 2026-09-25) and the link from
 * each into the app. The pages are the site's search traffic; the link is
 * where that traffic becomes a visit, so it has to open on the right place,
 * with its name and its clock, on the Console and on the Ephemeris.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { extract, declSource } = require('./extract.js');

const ROOT = path.join(__dirname, '..', '..');
const DIR = path.join(ROOT, 'twilight-times');
const pages = fs.readdirSync(DIR).filter(f => f.endsWith('.html') && f !== 'index.html');
const read = f => fs.readFileSync(path.join(DIR, f), 'utf8');
const { urlPlace } = extract(['knownTz', 'urlPlace']);

test('the address carries a place: coordinates, name and zone', () => {
  const p = urlPlace('?lat=42.3601&lon=-71.0589&name=Boston%2C%20MA&tz=America%2FNew_York');
  assert.deepStrictEqual(p, { lat: 42.3601, lon: -71.0589, name: 'Boston, MA', tz: 'America/New_York' });
  // No name: the coordinates. A zone that isn't one: the device's.
  const bare = urlPlace('?lat=10&lon=20&tz=Mars%2FOlympus');
  assert.strictEqual(bare.name, '10.00°, 20.00°');
  assert.strictEqual(bare.tz, Intl.DateTimeFormat().resolvedOptions().timeZone);
  // Off the globe, or missing: no place.
  for (const q of ['', '?lat=95&lon=0', '?lat=0&lon=181', '?lat=x&lon=1', '?lon=5', '?lat=Infinity&lon=0']) assert.strictEqual(urlPlace(q), null, q);
  // A long or spaced-out name is tidied and capped.
  assert.strictEqual(urlPlace('?lat=1&lon=1&name=' + encodeURIComponent('  A   B ' + 'x'.repeat(100))).name.length, 60);
  assert.strictEqual(urlPlace('?lat=1&lon=1&name=%20%20A%20%20%20B').name, 'A B');
});

test('all three tabs open on a place from the address', () => {
  for (const c of ['RealtimeTwilight', 'TwilightEphemeris', 'StarFinder']) {
    assert.match(declSource(c), /const fromUrl = urlPlace\(window\.location\.search\);\s*if \(fromUrl\) return fromUrl;/, c);
  }
  assert.match(declSource('RealtimeTwilight'), /if \(urlPlace\(window\.location\.search\)\) return 'url';/, 'and the Console knows it came from the address');
});

test('every city page opens the app on its own place', () => {
  assert.ok(pages.length >= 120, `${pages.length} pages`);
  const zones = new Set();
  for (const f of pages) {
    const html = read(f);
    const host = /id="tw-times" class="times" data-lat="([-\d.]+)" data-lon="([-\d.]+)" data-tz="([^"]+)"/.exec(html);
    assert.ok(host, f);
    const [, lat, lon, tz] = host;
    assert.doesNotThrow(() => new Intl.DateTimeFormat([], { timeZone: tz }), `${f}: ${tz}`);
    zones.add(tz);
    const h1 = /<h1>([^<]+)<\/h1>/.exec(html)[1];
    // Both links, read the way the app reads them.
    const links = [...html.matchAll(/href="(\/\?[^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
    assert.strictEqual(links.length, 2, f);
    for (const href of links) {
      const p = urlPlace(href.slice(1));
      assert.deepStrictEqual(p, { lat: +lat, lon: +lon, name: h1, tz }, `${f}: ${href}`);
    }
    assert.ok(links.some(h => h.startsWith('/?tab=ephemeris&')), `${f}: the full day on the Ephemeris`);
    assert.ok(links.some(h => h.startsWith('/?lat=')), `${f}: the Console`);
    // Nearby cities: at most four, each a page that exists.
    const near = /Nearby: (.*)<\/p>/.exec(html);
    if (near) {
      const hrefs = [...near[1].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
      assert.ok(hrefs.length >= 1 && hrefs.length <= 4, f);
      hrefs.forEach(h => assert.ok(pages.includes(h + '.html'), `${f} → ${h}`));
      assert.ok(!hrefs.includes(f.replace(/\.html$/, '')), `${f} lists itself`);
    }
  }
  assert.ok(zones.size >= 40, `${zones.size} time zones`);
});

test('slugs are plain, the hub lists every page, the sitemap has them all', () => {
  for (const f of pages) assert.match(f, /^[a-z0-9]+(-[a-z0-9]+)*\.html$/, f);
  assert.ok(pages.includes('sao-paulo.html') && pages.includes('tromso.html'), 'accents taken off, not dropped');
  const hub = read('index.html');
  const listed = [...hub.matchAll(/<li><a href="([^"]+)">/g)].map(m => m[1]).sort();
  assert.deepStrictEqual(listed, pages.map(f => f.replace(/\.html$/, '')).sort(), 'linked without .html');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  pages.forEach(f => assert.ok(sitemap.includes(`https://twilyte.info/twilight-times/${f.replace(/\.html$/, '')}</loc>`), f));
  assert.strictEqual((sitemap.match(/twilight-times\//g) || []).length, pages.length + 1);
});

test('addresses have no .html: what Cloudflare Pages would redirect to', () => {
  // 2026-12-07 (docs/cloudflare-pages.md). Pages redirects /x.html to /x, so
  // canonical tags, og:url, the sitemap and links name /x. GitHub Pages
  // serves /x from x.html already. The apps still open support.html and
  // privacy.html by file name, from inside the app.
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  assert.deepStrictEqual(sitemap.match(/<loc>[^<]*\.html<\/loc>/g) || [], []);
  for (const f of [...pages.map(p => path.join('twilight-times', p)), 'support.html', 'privacy.html']) {
    const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const [, u] of html.matchAll(/<(?:link rel="canonical" href|meta property="og:url" content)="([^"]+)"/g)) {
      assert.doesNotMatch(u, /\.html$/, f);
      const file = u.replace('https://twilyte.info/', '') + (u.endsWith('/') ? 'index.html' : '.html');
      assert.strictEqual(path.normalize(file), path.normalize(f), f + ': canonical names itself');
    }
  }
  // Each link on the city pages without an extension is a page that exists.
  for (const f of pages.concat('index.html')) {
    for (const [, h] of read(f).matchAll(/href="([^"#?:]+)"/g)) {
      if (h.endsWith('/') || /\.[a-z0-9]+$/.test(h)) continue;
      const file = h.startsWith('/') ? path.join(ROOT, h + '.html') : path.join(DIR, h + '.html');
      assert.ok(fs.existsSync(file), `${f}: ${h}`);
    }
    assert.doesNotMatch(read(f), /href="[^"]*\.html"/, f + ': no .html links');
  }
});

test('every city page, and the hub, links the About page and the iPhone app', () => {
  // 2026-12-07, the website plan's Phase 1. These pages are where search
  // traffic lands; ct=city tells their App Store taps apart in App Analytics.
  const { APP_STORE_ID, appStoreUrl } = extract(['APP_STORE_ID', 'APP_STORE_PT', 'appStoreUrl']);
  const want = appStoreUrl('city').replace(/&/g, '&amp;');
  assert.ok(want.includes('id' + APP_STORE_ID + '?') && want.includes('ct=city'));
  for (const f of pages.concat('index.html')) {
    const html = read(f);
    const store = [...html.matchAll(/href="(https:\/\/apps\.apple\.com[^"]*)"/g)].map(m => m[1]);
    assert.ok(store.length >= 1 && store.every(u => u === want), f + ': store links are appStoreUrl("city")');
    assert.match(html, /<footer>[\s\S]*<a href="\/about\/">About<\/a>[\s\S]*>iPhone app<\/a>[\s\S]*<\/footer>/, f + ': in the footer');
  }
  assert.match(read('boston-ma.html'), /<p class="explain">Twilyte is also an app for iPhone and iPad[^<]*<a href="https:\/\/apps\.apple\.com[^"]*">get it on the App Store<\/a>\.<\/p>/);
  // The privacy policy says what the tag is, and names this one.
  const policy = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8');
  assert.match(policy, /<h2 id="site-pages">/);
  assert.match(policy, /"city" on the twilight-times pages/);
});

test('the small grey labels on the pages pass WCAG AA', () => {
  // #7d766a was 4.3:1 on the page's darkest wash; the app moved to #888174.
  for (const f of [...pages, 'index.html']) assert.ok(!read(f).includes('#7d766a'), f);
});

test("every city page's text is in the website's Inter (scripts/site/font.js)", () => {
  const { RANGE } = require('../site/font.js');
  const r = RANGE.split(',').map(x => x.trim().slice(2).split('-').map(h => parseInt(h, 16))).map(a => [a[0], a[1] ?? a[0]]);
  const dir = path.join(__dirname, '..', '..', 'twilight-times');
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.html'))) {
    const text = fs.readFileSync(path.join(dir, f), 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
    const bad = [...new Set(text)].filter(c => !r.some(([a, b]) => c.codePointAt(0) >= a && c.codePointAt(0) <= b));
    assert.deepStrictEqual(bad, [], f);
  }
});
