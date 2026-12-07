// The website's performance budget (website plan, "Performance budget"):
// what a phone fetches before it scrolls stays under 300 KB on every page
// generate-site-pages.js writes, so the page paints inside 2.5 s on a slow
// phone (1.6 Mbps, 4x CPU; scripts/site-lcp.js measures that, by hand).
//
// Counted as a phone at 3x would load it: the HTML, every stylesheet and
// script, the favicon, the fonts the stylesheet would download for the
// page's own text, and each image not marked loading="lazy" at its widest
// srcset candidate. Lazy images are counted separately, against a ceiling
// for the whole page. Only plain file sizes: no browser, nothing in CI but
// node --test.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const gen = require('../generate-site-pages.js');

const ROOT = path.join(__dirname, '..', '..');
const FIRST_VIEW = 300 * 1024;
const WHOLE_PAGE = 600 * 1024;
const size = (url) => fs.statSync(path.join(ROOT, url.replace(/^\//, '').split(/[?#]/)[0])).size;
const local = (url) => url.startsWith('/') && !url.startsWith('//');

// "U+0000-017F, U+0192" -> [[0, 0x17f], [0x192, 0x192]]
function ranges(list) {
  return list.split(',').map(r => r.trim().replace(/^U\+/i, '').split('-').map(h => parseInt(h, 16)))
    .map(([a, b]) => [a, b === undefined ? a : b]);
}
const inRanges = (cp, rs) => rs.some(([a, b]) => cp >= a && cp <= b);

function fontFaces(css, base) {
  return [...css.matchAll(/@font-face\{([^}]*)\}/g)].map(([, body]) => ({
    family: /font-family:'([^']+)'/.exec(body)[1],
    url: path.posix.join(path.posix.dirname(base), /src:url\(([^)]+)\)/.exec(body)[1]),
    ranges: ranges(/unicode-range:([^;]+)/.exec(body)[1]),
  }));
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function text(html) {
  return html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n] || m);
}

// Every request the page makes before it scrolls, and the lazy ones after.
function budget(slug) {
  const html = fs.readFileSync(path.join(ROOT, slug, 'index.html'), 'utf8');
  const first = [[`/${slug}/`, Buffer.byteLength(html)]];
  const later = [];
  const add = (list, url) => { if (local(url) && !list.some(([u]) => u === url)) list.push([url, size(url)]); };

  for (const [, rel, href] of html.matchAll(/<link rel="([^"]+)" [^>]*href="([^"]+)"/g)) {
    if (/stylesheet|icon|preload/.test(rel) && !/apple-touch-icon/.test(rel)) add(first, href);
  }
  for (const [, src] of html.matchAll(/<script [^>]*src="([^"]+)"/g)) add(first, src);

  const chars = new Set([...text(html)].map(c => c.codePointAt(0)));
  for (const [, href] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
    const css = fs.readFileSync(path.join(ROOT, href), 'utf8');
    for (const face of fontFaces(css, href)) {
      if ([...chars].some(cp => inRanges(cp, face.ranges))) add(first, face.url);
    }
  }

  for (const [img] of html.matchAll(/<img [^>]*>/g)) {
    const src = /src="([^"]+)"/.exec(img)[1];
    if (!local(src)) continue;
    const set = /srcset="([^"]+)"/.exec(img);
    const widest = set ? set[1].split(',').map(s => s.trim().split(/\s+/)).sort((a, b) => parseInt(b[1]) - parseInt(a[1]))[0][0] : src;
    add(/loading="lazy"/.test(img) ? later : first, widest);
  }
  const sum = (list) => list.reduce((n, [, b]) => n + b, 0);
  return { html, first, later, firstBytes: sum(first), wholeBytes: sum(first) + sum(later.filter(([u]) => !first.some(([f]) => f === u))) };
}
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const list = (l) => l.map(([u, b]) => `${u} ${kb(b)}`).join(', ');

for (const { slug } of gen.PAGES) {
  test(`${slug}: under ${kb(FIRST_VIEW)} before it scrolls, ${kb(WHOLE_PAGE)} in all`, () => {
    const b = budget(slug);
    assert.ok(b.firstBytes <= FIRST_VIEW, `${slug} loads ${kb(b.firstBytes)} first: ${list(b.first)}`);
    assert.ok(b.wholeBytes <= WHOLE_PAGE, `${slug} loads ${kb(b.wholeBytes)} in all`);
  });
}

test('About, the heaviest page, is within budget with the hero shot and both fonts counted', () => {
  const b = budget('about');
  const urls = b.first.map(([u]) => u);
  for (const u of ['/assets/site.css', '/fonts/inter-site.woff2', '/fonts/cormorant.woff2', '/assets/shots/golden-hour-640.webp']) {
    assert.ok(urls.includes(u), `${u} counted in ${urls.join(', ')}`);
  }
  assert.strictEqual(b.later.length, 4, 'the four other shots load lazily');
  assert.ok(b.firstBytes <= FIRST_VIEW, kb(b.firstBytes));
});

test("no page's text pulls in inter-var.woff2 (350 KB, for scripts the pages don't use)", () => {
  for (const { slug } of gen.PAGES) {
    assert.ok(!budget(slug).first.some(([u]) => /inter-var/.test(u)), `${slug} has a character outside inter-site's range`);
  }
});

test('at most one image per page loads eagerly, and every image has its size', () => {
  for (const { slug } of gen.PAGES) {
    const imgs = budget(slug).html.match(/<img [^>]*>/g) || [];
    const eager = imgs.filter(i => !/loading="lazy"/.test(i) && !/class="count"/.test(i));
    assert.ok(eager.length <= 1, `${slug}: ${eager.length} eager images`);
    for (const i of imgs) assert.match(i, /width="\d+" height="\d+"/, `${slug}: ${i.slice(0, 80)}`);
    for (const i of eager) assert.match(i, /fetchpriority="high"/, `${slug}: the eager image is the one to fetch first`);
  }
});

test('scripts never block the first paint', () => {
  for (const { slug } of gen.PAGES) {
    for (const [s] of budget(slug).html.matchAll(/<script [^>]*src=[^>]*>/g)) assert.match(s, / (defer|async)\b/, `${slug}: ${s}`);
  }
});

test("the site's Inter is its own small cut, not the app's", () => {
  const n = size('/fonts/inter-site.woff2');
  assert.ok(n < 60 * 1024, `inter-site.woff2 is ${kb(n)}`);
  assert.ok(n < size('/fonts/inter-latin.woff2') / 2, 'under half the app\'s inter-latin.woff2');
  for (const { slug } of gen.PAGES) {
    assert.ok(!budget(slug).html.includes('inter-latin'), `${slug} names inter-latin.woff2`);
  }
});

test('the screenshots are WebP at the two widths srcset names', () => {
  const shots = fs.readdirSync(path.join(ROOT, 'assets/shots'));
  for (const n of ['golden-hour', 'sky-view', 'tonight', 'ephemeris', 'whole-sky']) {
    for (const w of [360, 640]) {
      const f = `${n}-${w}.webp`;
      assert.ok(shots.includes(f), f);
      const buf = fs.readFileSync(path.join(ROOT, 'assets/shots', f));
      assert.strictEqual(buf.toString('ascii', 8, 12), 'WEBP', `${f} is WebP`);
      assert.ok(buf.length < 64 * 1024, `${f} is ${kb(buf.length)}`);
    }
  }
});

test('the budget catches what it should (counting checks)', () => {
  assert.deepStrictEqual(ranges('U+0000-017F, U+0192'), [[0, 0x17f], [0x192, 0x192]]);
  assert.ok(inRanges(0x3b1, ranges('U+0384-038A, U+038C, U+038E-03A1, U+03A3-03BF')), 'Greek alpha is inter-var');
  assert.strictEqual(text('<p>a &amp; &#x3B1; &#955;<script>x</script></p>').trim(), 'a & α λ');
  const css = fs.readFileSync(path.join(ROOT, 'assets/site.css'), 'utf8');
  const faces = fontFaces(css, '/assets/site.css');
  assert.deepStrictEqual(faces.map(f => f.url), ['/fonts/inter-site.woff2', '/fonts/inter-var.woff2', '/fonts/cormorant.woff2']);
  assert.ok(faces[1].ranges.some(([a, b]) => 0x3b1 >= a && 0x3b1 <= b), 'α would load inter-var');
});
