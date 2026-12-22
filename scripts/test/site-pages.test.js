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
  assert.deepStrictEqual(PAGE_FILES.sort(), ['about/index.html', 'changelog/index.html', 'download/index.html', 'guides/bortle-scale/index.html',
    'guides/finding-stars/index.html', 'guides/golden-hour/index.html', 'guides/index.html', 'guides/meteor-showers-2027/index.html',
    'guides/milky-way/index.html', 'guides/twilight/index.html', 'press/index.html', 'sky/index.html']);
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
    assert.match(csp, /img-src 'self' https:\/\/twilight-counter\.ken-b39\.workers\.dev;/, f + ': images only from here and the counter');
    // The one thing from elsewhere: the page-view count, a hidden image
    // naming only this page, at the end of the body.
    const slug = f.replace(/\/index\.html$/, '');
    const count = `<img class="count" src="${gen.COUNTER}/page?p=${slug}" alt="" width="1" height="1" />`;
    assert.strictEqual(html.split(gen.COUNTER).length - 1, 2, f + ': the counter in the CSP and the image, nowhere else');
    assert.ok(html.includes(count + '\n'), f + ': ' + count);
    assert.ok(html.indexOf(count) > html.indexOf('</footer>'), f + ': after the content');
    assert.doesNotMatch(html.replace(count, '').replace(/content="default-src[^"]*"/, ''), /https?:\/\/(?!twilyte\.info\/|apps\.apple\.com\/|play\.google\.com\/)/, f + ': nothing else from other sites');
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
  for (const f of PAGE_FILES) assert.ok(gen.SITEMAP_ENTRIES.some(([p]) => p === f.replace('index.html', '')), f + ' is in SITEMAP_ENTRIES');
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
  assert.deepStrictEqual(campaigns.sort(), ['about-footer', 'about-hero', 'changelog', 'download', 'guide-bortle', 'guide-finding-stars',
    'guide-golden-hour', 'guide-meteors-2027', 'guide-milky-way', 'guide-twilight', 'press', 'sky']);
  assert.match(OUT['download/index.html'], /<a [^>]*data-store[^>]*href="https:\/\/apps\.apple\.com/, 'download.js finds the link');
});

test('the words: curly apostrophes, nothing not yet true, and in the small font', () => {
  // The website's own cut of Inter (scripts/site/font.js): anything outside
  // it would show in the phone's own sans-serif.
  const core = require('../site/font.js').RANGE.split(',').map(x => x.trim().replace(/^U\+/, '').split('-').map(h => parseInt(h, 16))).map(a => [a[0], a[1] ?? a[0]]);
  const inCore = cp => core.some(([a, b]) => cp >= a && cp <= b);
  const css = OUT['assets/site.css'];
  const shown = [...css.matchAll(/content:'([^']*)'/g)].map(x => x[1].replace(/\\([0-9a-f]{4})/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))));
  assert.ok(shown.length >= 2, 'the open and closed marks on details');
  for (const f of PAGE_FILES) {
    const text = visible(OUT[f]) + attr(OUT[f], /<title>([^<]*)<\/title>/) + attr(OUT[f], /<meta name="description" content="([^"]*)"/);
    assert.doesNotMatch(text, /'/, f + ': use ’');
    assert.doesNotMatch(text, /free forever|space station|\bISS\b|northern lights|aurora/i, f + ': the launch kit\'s not-yet list');
    const bad = [...new Set(text + shown.join(''))].filter(c => !inCore(c.codePointAt(0)));
    assert.deepStrictEqual(bad.map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase()), [], f + ': outside inter-site.woff2 (scripts/site/font.js)');
  }
  assert.match(css, /font-family:'Inter'[^}]*url\(\.\.\/fonts\/inter-site\.woff2\)/, 'the site\'s Inter, from assets/');
  assert.match(css, /font-family:'Inter'[^}]*url\(\.\.\/fonts\/inter-var\.woff2\)/, 'the full font for the rest, as the app has it');
  assert.doesNotMatch(css, /inter-latin/, 'not the app\'s 138 KB cut');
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

test('guides: listed on the hub, ending in the app, their numbers right', () => {
  const hub = OUT['guides/index.html'];
  const guides = PAGE_FILES.filter(f => /^guides\/[^/]+\/index\.html$/.test(f));
  assert.ok(guides.length >= 2);
  for (const f of guides) {
    const html = OUT[f], url = '/' + f.replace('index.html', '');
    assert.ok(hub.includes(`<a href="${url}">`), f + ' is on the hub');
    assert.match(html, /<meta property="og:type" content="article" \/>/, f);
    assert.match(html, /<p class="kicker"><a href="\/guides\/">Guides<\/a><\/p>/, f + ': the way back to the hub');
    // Each ends in the app: a button into the web app, then the store.
    assert.match(html, /<div class="actions"><a class="btn primary" href="\/(\?tab=(ephemeris|console|stars))?">[^<]+<\/a><a class="btn" href="https:\/\/apps\.apple\.com/, f);
  }
  for (const f of PAGE_FILES) assert.match(OUT[f], /<a href="\/guides\/">Guides<\/a>/, f + ': Guides in the footer');
  // Where twilight lasts all night at the June solstice: the Sun's lowest
  // point is (latitude + obliquity - 90)°, so each stage's limit is 90° less
  // the obliquity less its depth.
  const tw = visible(OUT['guides/twilight/index.html']);
  for (const [depth, name] of [[18, 'astronomical'], [12, 'nautical'], [6, 'civil']]) {
    const lat = Math.round((90 - 23.44 - depth) * 2) / 2;
    assert.ok(tw.includes(`about ${lat}°`), `${name}: about ${lat}°`);
  }
  // The Bortle table: nine classes, faintest stars getting brighter by half a magnitude.
  const rows = [...OUT['guides/bortle-scale/index.html'].matchAll(/<tr><th scope="row">(\d)<\/th><td>[^<]+<\/td><td>(?:Magnitude )?([\d.]+)/g)];
  assert.deepStrictEqual(rows.map(r => +r[1]), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  rows.slice(0, 8).forEach((r, i) => assert.strictEqual(+r[2], 7.6 - 0.5 * i, 'class ' + r[1]));
});

test('/sky/: the next big shower, with the app\'s own peak and Moon', () => {
  const sky = require('../site/sky.js');
  const html = OUT['sky/index.html'];
  const [next, after] = sky.upcoming();
  // The next of the four after AS_OF, peaking no more than a day before it.
  assert.ok(sky.SHOWERS.includes(next.name));
  assert.ok(next.peak >= Date.parse(sky.AS_OF + 'T12:00:00Z') - 86400000 && next.peak < after.peak);
  const night = sky.nightOf(next.peak);
  assert.ok(html.includes(`<h1>The ${next.name}, ${night}</h1>`));
  const table = extract(['METEOR_SHOWERS']).METEOR_SHOWERS.find(x => x[0] === next.name);
  assert.ok(html.includes(`<dd>About ${table[3]} meteors an hour</dd>`), 'the rate from the app\'s table');
  assert.ok(html.includes(sky.moonWords(next.moon)));
  assert.ok(html.includes(`Next: the ${after.name}, the night of ${sky.nightOf(after.peak)}.`));
  // About carries the same night and links here; so does the guides hub.
  assert.ok(OUT['about/index.html'].includes(`<h2>The ${next.name} peak on the night of ${night}</h2>`));
  assert.ok(OUT['about/index.html'].includes('<a href="/sky/">') && OUT['guides/index.html'].includes('<a href="/sky/">'));
  // Through a year, the page walks the four showers in order.
  const seen = [];
  for (let d = Date.UTC(2027, 0, 5); d < Date.UTC(2028, 0, 5); d += 7 * 86400000) {
    const n = sky.upcoming(new Date(d).toISOString().slice(0, 10))[0].name;
    if (seen[seen.length - 1] !== n) seen.push(n);
  }
  assert.deepStrictEqual(seen, ['Lyrids', 'Perseids', 'Geminids', 'Quadrantids']);
  // Peaks as observers name the night: the 2026 Geminids (14 Dec, 05 UT)
  // end the night of the 13th; the 2027 Quadrantids (3 Jan, evening UT)
  // start the night of the 3rd; and across a month.
  assert.strictEqual(sky.nightOf(Date.UTC(2026, 11, 14, 5)), '13–14 December 2026');
  assert.strictEqual(sky.nightOf(Date.UTC(2026, 11, 14, 11, 59)), '13–14 December 2026', 'morning UT');
  assert.strictEqual(sky.nightOf(Date.UTC(2026, 11, 14, 12)), '14–15 December 2026', 'from noon UT');
  assert.strictEqual(sky.nightOf(Date.UTC(2027, 0, 3, 18)), '3–4 January 2027');
  assert.strictEqual(sky.nightOf(Date.UTC(2027, 0, 1, 3)), '31 December – 1 January 2027');
  // The Moon in words, through a month.
  const words = age => sky.moonWords({ age, illum: (1 - Math.cos(age / 29.53 * 2 * Math.PI)) / 2 });
  assert.match(words(0.5), /new/);
  assert.match(words(4.6), /crescent, \d+% lit, and sets in the evening/);
  assert.match(words(9), /sets around midnight/);
  assert.match(words(14.8), /up most of the night/);
  assert.match(words(20), /rises late in the evening/);
  assert.match(words(25), /rises only in the small hours/);
});

test('/changelog/: every version, newest first, the latest the app\'s own', () => {
  const { RELEASES, longDate } = require('../site/changelog.js');
  const html = OUT['changelog/index.html'];
  const ver = v => v.split('.').map(Number);
  const newer = (a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false; };
  RELEASES.slice(1).forEach((r, i) => assert.ok(newer(RELEASES[i].version, r.version), `${RELEASES[i].version} before ${r.version}`));
  // A new version in Xcode needs its entry here before it ships.
  const pbx = read('native/ios/App/App.xcodeproj/project.pbxproj');
  const marketing = [...new Set([...pbx.matchAll(/MARKETING_VERSION = ([\d.]+);/g)].map(m => m[1]))];
  assert.deepStrictEqual(marketing, [RELEASES[0].version], 'the newest entry is the version in Xcode');
  const dates = RELEASES.filter(r => r.date).map(r => r.date);
  dates.forEach(d => assert.match(d, /^\d{4}-\d{2}-\d{2}$/));
  assert.deepStrictEqual(dates, dates.slice().sort().reverse(), 'dates newest first');
  RELEASES.slice(1).forEach(r => assert.ok(r.date, r.version + ': released versions have their date'));
  for (const r of RELEASES) {
    assert.ok(r.notes.length >= 1);
    assert.ok(html.includes(`<section class="release" id="v${r.version.replace(/\./g, '-')}">`), r.version);
    assert.ok(html.includes(`<h2>${r.version}: ${r.title}</h2>`), r.version);
    if (r.date) assert.ok(html.includes(`<time datetime="${r.date}">${longDate(r.date)}</time>`));
  }
  assert.strictEqual(longDate('2027-01-03'), '3 January 2027');
  // A dated entry shows its date (1.0 has none until it's out).
  const cl = require('../site/changelog.js');
  cl.RELEASES.push({ version: '0.1', date: '2026-01-02', title: 'Test', notes: ['x'] });
  try {
    assert.ok(cl({ store: () => '' }).body.includes('<time datetime="2026-01-02">2 January 2026</time>'));
  } finally { cl.RELEASES.pop(); }
  for (const f of PAGE_FILES) assert.match(OUT[f], /<a href="\/changelog\/">What’s new<\/a>/, f + ': in the footer');
});

// The generator as it would be with Google Play live, compiled in memory.
function liveGenerator() {
  const file = require.resolve('../generate-site-pages.js');
  const src = fs.readFileSync(file, 'utf8');
  const on = src.replace(/const PLAY = \{ id: '([^']+)', live: false \};/, "const PLAY = { id: '$1', live: true };");
  assert.notStrictEqual(on, src, 'PLAY is off in the file');
  return compiled(file, on);
}
function compiled(file, on) {
  const Module = require('module');
  const m = new Module(file, module);
  m.filename = file;
  m.paths = Module._nodeModulePaths(path.dirname(file));
  m._compile(on, file);
  return m.exports;
}

test('Google Play: off until the Android app is live, then on every page that sells the app', () => {
  const gradle = read('native/android/app/build.gradle');
  assert.strictEqual(gen.PLAY.id, /applicationId "([^"]+)"/.exec(gradle)[1], 'the Android app\'s id');
  assert.strictEqual(gen.PLAY.live, false, 'not on Google Play yet');
  for (const f of PAGE_FILES) assert.doesNotMatch(OUT[f], /play\.google\.com/, f);
  assert.match(OUT['download/index.html'], /isn’t on Google Play yet/);

  const live = liveGenerator().render();
  const want = { 'about/index.html': ['about-hero', 'about-footer'], 'download/index.html': ['download'], 'press/index.html': ['press'],
    'guides/twilight/index.html': ['guide-twilight'], 'guides/bortle-scale/index.html': ['guide-bortle'], 'sky/index.html': ['sky'], 'changelog/index.html': ['changelog'],
    'guides/golden-hour/index.html': ['guide-golden-hour'], 'guides/milky-way/index.html': ['guide-milky-way'],
    'guides/finding-stars/index.html': ['guide-finding-stars'], 'guides/meteor-showers-2027/index.html': ['guide-meteors-2027'] };
  for (const [f, campaigns] of Object.entries(want)) {
    const found = [...live[f].matchAll(/href="(https:\/\/play\.google\.com[^"]*)"/g)].map(m => new URL(decode(m[1])));
    for (const u of found) {
      assert.strictEqual(u.pathname, '/store/apps/details', f);
      assert.strictEqual(u.searchParams.get('id'), gen.PLAY.id, f);
      const r = new URLSearchParams(u.searchParams.get('referrer'));
      assert.strictEqual(r.get('utm_source'), 'twilyte.info', f);
    }
    assert.deepStrictEqual(found.map(u => new URLSearchParams(u.searchParams.get('referrer')).get('utm_campaign')).sort(), campaigns.slice().sort(), f);
  }
  const dl = live['download/index.html'];
  assert.match(dl, /<a class="btn primary" data-play href="https:\/\/play\.google\.com/, 'download.js finds it');
  assert.doesNotMatch(dl, /isn’t on Google Play/);
  for (const f of Object.keys(live).filter(f => f.endsWith('.html'))) {
    const title = attr(live[f], /<title>([^<]*)<\/title>/), desc = attr(live[f], /<meta name="description" content="([^"]*)"/);
    assert.ok(title.length <= 60 && desc.length <= 160, f);
  }
  // Nothing else changes when Play goes live: the same pages, the same App Store links.
  assert.deepStrictEqual(Object.keys(live).sort(), Object.keys(OUT).sort());
  for (const f of PAGE_FILES) {
    const ios = h => [...h.matchAll(/href="(https:\/\/apps\.apple\.com[^"]*)"/g)].map(m => m[1]);
    assert.deepStrictEqual(ios(live[f]), ios(OUT[f]), f);
  }
});

test('download.js: the campaign rides to Google Play in its referrer', () => {
  const href = gen.playUrl({ id: 'x.y' }, 'download');
  const r = u => new URLSearchParams(new URL(u).searchParams.get('referrer'));
  assert.strictEqual(r(withCampaign(href, '?c=reddit')).get('utm_campaign'), 'reddit');
  assert.strictEqual(r(withCampaign(href, '?c=reddit')).get('utm_source'), 'twilyte.info', 'the rest kept');
  assert.strictEqual(withCampaign(href, '?c=bad%20one'), href);
  // And the page script sends each phone to its own store.
  const js = read('assets/download.js');
  assert.match(js, /ios: document\.querySelector\('a\[data-store\]'\), android: document\.querySelector\('a\[data-play\]'\)/);
});

test('golden and blue hour: the table is the app’s own windows', () => {
  const g = require('../site/guides.js');
  const html = OUT['guides/golden-hour/index.html'];
  const rows = g.photoMinutes();
  assert.strictEqual(rows.length, g.GOLDEN_PLACES.length);
  const [golden, blue] = html.split('<h3>Blue hour</h3>');
  for (const r of rows) {
    const cells = k => r.days.map(d => `<td>${d[k]} min</td>`).join('');
    assert.ok(golden.includes(`<tr><th scope="row">${r.label}</th>${cells('golden')}</tr>`), r.label + ': golden');
    assert.ok(blue.includes(`<tr><th scope="row">${r.label}</th>${cells('blue')}</tr>`), r.label + ': blue');
  }
  assert.ok(rows[0].days.every(d => d.blue < 10), 'blue hour under ten minutes at the equator');
  // Against the app's definitions directly: London's evening at the June
  // solstice, from the Sun at 6° to 4° below, and 4° to 6° below.
  const m = extract(['solarParams', 'rad', 'RAD', 'deg', 'sunEvent', 'eventUTC', 'refineCrossing', 'sunAltitude', 'sunHcZn', 'sunRaDec', 'D2R']);
  const p = m.solarParams(g.METEOR_YEAR, 6, 21), ev = (a) => m.sunEvent(51.5, 0, p, a, false).utc;
  const london = rows.find(r => r.lat === 51.5).days[1];
  assert.strictEqual(london.golden, Math.round(ev(-4) - ev(6)));
  assert.strictEqual(london.blue, Math.round(ev(-6) - ev(-4)));
  // What the prose says about them holds.
  const eq = rows[0].days.map(d => d.golden);
  assert.ok(eq.every(x => x >= 38 && x <= 46), 'about 40 minutes near the equator: ' + eq);
  assert.ok(rows.every(r => r.days.every((d, i) => i === 0 || d.golden >= r.days[0].golden)), 'longer at the solstices than the equinox');
  assert.ok(rows.every((r, i) => i === 0 || r.days[0].golden > rows[i - 1].days[0].golden), 'longer further from the equator');
  const t = visible(html);
  assert.ok(t.includes('Sun from 6° above the horizon to 4° below') && t.includes('Sun from 4° to 6° below'));
});

test('the Milky Way: the bright centre’s heights and the darkness agree with the sky', () => {
  const t = visible(OUT['guides/milky-way/index.html']);
  // The galactic centre's declination is about −29°: at latitude φ north it
  // culminates at 90 − φ − 29 degrees.
  const top = lat => 90 - lat - 28.9;
  for (const [lat, said] of [[30, 30], [40, 20], [50, 10]]) assert.ok(Math.abs(top(lat) - said) <= 2, `${lat}° north: about ${said}°`);
  assert.ok(t.includes('about 30° above the horizon at 30° north, 20° at 40° north, and barely 10° at 50° north'));
  // Astronomical twilight never ends at the June solstice north of 90 − 23.44 − 18.
  assert.ok(t.includes('North of about 48.5°'));
  // The Bortle words match the app's own sky descriptions.
  const words = extract(['BORTLE_SEE']).BORTLE_SEE;
  assert.ok(words[4].includes('visible but plain') && t.includes('visible but plain'));
  assert.ok(words[5].includes('faint, and washed out toward the horizon') && t.includes('faint, and washed out towards the horizon'));
  // The app's own highlight is what the guide points to.
  assert.ok(read('index.html').includes('"The Milky Way\'s bright centre is up"') && read('index.html').includes("'Worth a look tonight'"));
  assert.ok(t.includes('Worth a look tonight'));
});

test('finding stars: the steps name the app’s own buttons', () => {
  const t = visible(OUT['guides/finding-stars/index.html']);
  const app = read('index.html');
  const html = OUT['guides/finding-stars/index.html'];
  for (const label of ['Open Sky View', 'Find', 'Align']) {
    assert.ok(html.includes(`<strong>${label}</strong>`), label);
    assert.ok(app.includes(`'${label}'`) || app.includes(`"${label}"`) || app.includes(`>${label}<`), 'the app has ' + label);
  }
  assert.ok(read('support.html').includes('id="sky-view"'), 'the Help link lands');
  assert.match(OUT['guides/finding-stars/index.html'], /href="\/support#sky-view"/);
});

test('meteor showers: every shower the app knows, with its peak and Moon', () => {
  const g = require('../site/guides.js'), sky = require('../site/sky.js');
  const html = OUT[`guides/meteor-showers-${g.METEOR_YEAR}/index.html`];
  const table = extract(['METEOR_SHOWERS']).METEOR_SHOWERS;
  assert.deepStrictEqual(Object.keys(g.BEST_FROM).sort(), table.map(x => x[0]).sort(), 'each has a "best from"');
  const list = sky.showersIn(g.METEOR_YEAR);
  assert.strictEqual(list.length, table.length);
  for (const x of list) {
    assert.strictEqual(new Date(x.peak).getUTCFullYear(), g.METEOR_YEAR, x.name);
    const night = sky.nightOf(x.peak).replace(` ${g.METEOR_YEAR}`, '');
    assert.ok(html.includes(`<tr><th scope="row">${x.name}</th><td>${night}</td><td>${table.find(r => r[0] === x.name)[3]}</td><td>${sky.moonShort(x.moon)}</td>`), x.name);
  }
  for (let i = 1; i < list.length; i++) assert.ok(list[i].peak > list[i - 1].peak, 'in date order');
  // The prose about this year's Moon holds.
  const by = n => list.find(x => x.name === n);
  assert.strictEqual(sky.moonCase(by('Quadrantids').moon), 'rises-small-hours');
  assert.strictEqual(sky.moonCase(by('Eta Aquariids').moon), 'new');
  // Bright in the evening, but down for the last dark hours in the north
  // (from 01:57 in Boston: pro-planners.test.js).
  assert.ok(by('Perseids').moon.illum > 0.8 && by('Perseids').moon.age < 12);
  assert.ok(by('Geminids').moon.illum > 0.95, 'Geminids under a full Moon');
  assert.ok(by('Lyrids').moon.illum > 0.9, 'Lyrids under a nearly full one');
  // The Moon's cases, at their edges (days since new Moon), and the short
  // words saying the same as the long ones.
  const at = (illum, age) => sky.moonCase({ illum, age });
  assert.deepStrictEqual([at(0.05, 2), at(0.3, 7.4), at(0.4, 7.5), at(0.8, 11), at(0.85, 11.1), at(0.99, 15),
    at(0.85, 18.4), at(0.8, 18.5), at(0.5, 22), at(0.4, 22.1), at(0.05, 28)],
    ['new', 'sets-evening', 'sets-midnight', 'sets-midnight', 'up-all-night', 'up-all-night',
      'up-all-night', 'rises-late', 'rises-late', 'rises-small-hours', 'new']);
  const pair = (illum, age) => [sky.moonShort({ illum, age }), sky.moonWords({ illum, age })];
  for (const [[short, long], re] of [[pair(0.05, 2), /new/i], [pair(0.3, 5), /sets early|sets in the evening/i],
    [pair(0.7, 9), /sets around midnight/i], [pair(0.99, 15), /up most of the night/i],
    [pair(0.8, 20), /rises late/i], [pair(0.2, 25), /small hours/i]]) {
    assert.match(short, re); assert.match(long, re);
  }
  assert.strictEqual(sky.moonShort({ illum: 0.99, age: 15 }), 'Bright, up most of the night');
  // Best-from follows each radiant: far north only above +60°, south below −10°.
  for (const r of table) {
    const b = g.BEST_FROM[r[0]];
    if (r[5] >= 60) assert.match(b, /Far north/, r[0]);
    else if (r[5] <= -10) assert.match(b, /South/, r[0]);
    else if (r[5] >= 30) assert.match(b, /^North/, r[0]);
  }
});

test('page counts: the Worker counts exactly the pages that ask', () => {
  // Every page's name is one the Worker's /page takes, and the CSS hides
  // the image.
  const src = read('worker/src/index.js');
  const re = new RegExp(src.match(/const PAGE_NAME = \/(.+)\/;/)[1]);
  for (const f of PAGE_FILES) assert.ok(re.test(f.replace(/\/index\.html$/, '')), f);
  assert.match(OUT['assets/site.css'], /\.count\{display:none;\}/);
  // Privacy says what it is.
  const privacy = read('privacy.html');
  assert.match(privacy, /id="page-views"/);
  assert.match(privacy, /only the name of the\s+page and when, not your IP address or a hash of it/);
});

test('Twilyte Pro: not a word until it is on sale, then what it costs, what it does and who has it free', () => {
  assert.strictEqual(gen.PRO.live, false, 'not on sale yet');
  const sells = /RC_KEYS\s*=\s*\{[^}]*ios:\s*['"]appl_/.test(read('index.html'));
  assert.ok(!sells || gen.PRO.live, 'the app sells Pro: set PRO.live and run the generator');
  for (const f of PAGE_FILES) assert.doesNotMatch(OUT[f], /Twilyte Pro|\$4\.99/, f);

  const file = require.resolve('../generate-site-pages.js'), src = fs.readFileSync(file, 'utf8');
  const on = src.replace(/(const PRO = \{ price: '[^']+', )live: false/, '$1live: true');
  assert.notStrictEqual(on, src);
  const live = compiled(file, on).render(), about = live['about/index.html'], press = live['press/index.html'];
  assert.match(about, /id="pro"[\s\S]*one purchase, \$4\.99 in the US, paid once/);
  assert.match(about, /href="#pro">Twilyte Pro<\/a>, for planning ahead, is one purchase of \$4\.99/);
  assert.match(about, /had the app before Pro went on sale, it’s yours free/);
  assert.doesNotMatch(about, /or export a whole month/, 'Pro’s now');
  assert.match(press, /<dt>Price<\/dt><dd>Free, with no ads\. Twilyte Pro is one purchase of \$4\.99/);
  for (const m of press.matchAll(/href="\/(store-assets\/[^"]+)"/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', '..', m[1])), m[1]);
});
