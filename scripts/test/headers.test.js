'use strict';
/*
 * _headers: response headers once the site is on Cloudflare Pages
 * (docs/cloudflare-pages.md, 2026-12-07). GitHub Pages never serves it.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const appLinks = require('../generate-app-links.js');
const text = fs.readFileSync(path.join(ROOT, '_headers'), 'utf8');

// Pages' format: a path at the start of a line, then indented "Name: value".
function parse(src) {
  const rules = [];
  for (const line of src.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    if (!/^\s/.test(line)) { rules.push({ path: line.trim(), headers: {} }); continue; }
    const m = line.trim().match(/^([A-Za-z-]+):\s*(.+)$/);
    assert.ok(m && rules.length, 'a header under a path: ' + line);
    rules[rules.length - 1].headers[m[1].toLowerCase()] = m[2];
  }
  return rules;
}
const rules = parse(text);
const rule = p => { const r = rules.find(x => x.path === p); assert.ok(r, 'a rule for ' + p); return r.headers; };

test('the file fits Pages\' limits and names real paths', () => {
  assert.ok(rules.length <= 100, 'at most 100 rules');
  for (const line of text.split('\n')) assert.ok(line.length <= 2000, 'lines up to 2,000 characters');
  for (const r of rules) {
    assert.match(r.path, /^\//, r.path);
    if (r.path === '/*') continue;
    // Written once the owner's IDs are in (scripts/generate-app-links.js).
    if (appLinks.FILES.includes(r.path.slice(1))) continue;
    const p = path.join(ROOT, r.path.replace(/\/\*$/, ''));
    assert.ok(fs.existsSync(p), r.path + ' exists');
  }
});

test('every response: no sniffing, no framing', () => {
  const all = rule('/*');
  assert.strictEqual(all['x-content-type-options'], 'nosniff');
  assert.strictEqual(all['content-security-policy'], "frame-ancestors 'none'",
    'only what a <meta> CSP cannot say; the pages keep their own policies');
  assert.ok(all['referrer-policy']);
});

test('the service worker and the app are never cached long', () => {
  assert.strictEqual(rule('/sw.js')['cache-control'], 'no-cache');
  for (const r of rules) {
    const cc = r.headers['cache-control'];
    if (!cc || cc === 'no-cache') continue;
    // Long caching only for files whose contents keep their names stable.
    assert.strictEqual(r.path, '/fonts/*');
    assert.doesNotMatch(cc, /immutable/, r.path + ': names aren\'t hashed, so not immutable');
    assert.ok(Number(cc.match(/max-age=(\d+)/)[1]) <= 31 * 86400, r.path + ': a month at most');
  }
});

test('GitHub Pages does not publish it', () => {
  // Jekyll leaves out names starting with "_" unless told otherwise.
  assert.ok(!fs.existsSync(path.join(ROOT, '.nojekyll')));
  const cfg = path.join(ROOT, '_config.yml');
  if (fs.existsSync(cfg)) assert.doesNotMatch(fs.readFileSync(cfg, 'utf8'), /^include:.*_headers/m);
});

test('the apps\' link files are served as JSON, and GitHub Pages publishes them too', () => {
  assert.strictEqual(rule('/' + appLinks.AASA)['content-type'], 'application/json', 'Apple reads it as JSON; it has no extension');
  const cfg = fs.readFileSync(path.join(ROOT, '_config.yml'), 'utf8');
  assert.match(cfg, /^include:\n {2}- \.well-known$/m, 'Jekyll leaves out dot folders otherwise');
});
