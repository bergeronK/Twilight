'use strict';
/*
 * The App Store on the website (2026-12-07, the website plan's Phase 0).
 * Safari's own app banner, one footer link that the apps never show, every
 * App Store address made by appStoreUrl so it carries a campaign tag, and
 * the page's titles matching the store listing ("Twilyte: Twilight & Night
 * Sky", docs/app-store-listing.md) instead of leading with navigation.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { extract, extractFrom, appScript, INDEX } = require('./extract.js');

const html = fs.readFileSync(INDEX, 'utf8');
const app = appScript(html);
const m = extract(['APP_STORE_ID', 'APP_STORE_PT', 'appStoreUrl']);
const attr = (re) => { const x = html.match(re); assert.ok(x, 'missing: ' + re); return x[1].replace(/&amp;/g, '&'); };

test('the banner, the script and the listing name one app', () => {
  assert.strictEqual(attr(/<meta name="apple-itunes-app" content="app-id=(\d+)"/), m.APP_STORE_ID);
  const kit = fs.readFileSync(path.join(__dirname, '..', '..', 'docs', 'launch-kit.md'), 'utf8');
  assert.ok(kit.includes('apps.apple.com/app/id' + m.APP_STORE_ID), 'docs/launch-kit.md gives the same id');
  // A meta tag, not a script: it adds nothing to the CSP's five hashes.
  assert.ok(!/<script[^>]*>[^<]*apple-itunes-app/.test(html));
});

test('store links carry where they were tapped', () => {
  const u = new URL(m.appStoreUrl('web-footer'));
  assert.strictEqual(u.origin, 'https://apps.apple.com');
  assert.strictEqual(u.pathname, '/app/apple-store/id' + m.APP_STORE_ID);
  assert.strictEqual(u.searchParams.get('ct'), 'web-footer');
  assert.strictEqual(u.searchParams.get('mt'), '8');
  assert.strictEqual(u.searchParams.has('pt'), m.APP_STORE_PT !== '', 'pt only once the provider token is set');
  assert.strictEqual(new URL(m.appStoreUrl('a b&c')).searchParams.get('ct'), 'a b&c', 'the campaign is escaped');
  // With the token filled in, it rides along.
  const withPt = extractFrom(app.replace(/const APP_STORE_PT = "[^"]*";/, 'const APP_STORE_PT = "118000";'), ['APP_STORE_ID', 'APP_STORE_PT', 'appStoreUrl']);
  assert.strictEqual(new URL(withPt.appStoreUrl('web-footer')).searchParams.get('pt'), '118000');
  // No hand-written store address anywhere in the app script.
  assert.deepStrictEqual(app.match(/https:\/\/apps\.apple\.com[^"'\s]*/g) || [], ['https://apps.apple.com/app/apple-store/id'],
    'every App Store link goes through appStoreUrl');
});

test('the footer link is the website\'s only, and big enough to tap', () => {
  const i = app.indexOf('appStoreUrl("web-footer")');
  assert.ok(i > 0, 'the footer uses appStoreUrl("web-footer")');
  const before = app.slice(app.lastIndexOf('React.createElement("span", { style: { display: "flex"', i), i);
  assert.match(before, /!window\.Capacitor && React\.createElement\(React\.Fragment/, 'hidden inside the native apps');
  const link = app.slice(i, app.indexOf('"iPhone app"', i));
  assert.match(link, /minHeight: 44, minWidth: 44/);
  assert.match(link, /rel: "noopener noreferrer"/);
  assert.match(link, /"aria-label": "Twilyte for iPhone and iPad, on the App Store"/);
});

test('titles match the store listing and fit search results', () => {
  const title = attr(/<title>([^<]*)<\/title>/);
  const desc = attr(/<meta name="description" content="([^"]*)"/);
  assert.ok(title.startsWith('Twilyte: Twilight & Night Sky'), 'the store name leads');
  assert.ok(title.length <= 60, `title ${title.length} characters, over 60`);
  assert.ok(desc.length <= 160, `description ${desc.length} characters, over 160`);
  assert.strictEqual(attr(/<meta property="og:title" content="([^"]*)"/), title);
  assert.strictEqual(attr(/<meta name="twitter:title" content="([^"]*)"/), title);
  assert.strictEqual(attr(/<meta property="og:description" content="([^"]*)"/), desc);
  assert.strictEqual(attr(/<meta name="twitter:description" content="([^"]*)"/), desc);
  // The launch kit's list of things not to promise yet.
  for (const s of [title, desc]) assert.doesNotMatch(s, /free forever|space station|\bISS\b|northern lights|aurora/i);
});

test('structured data names the web app and the iPhone app', () => {
  const ld = JSON.parse(attr(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/));
  const byType = Object.fromEntries(ld['@graph'].map(x => [x['@type'], x]));
  assert.strictEqual(byType.WebApplication.url, 'https://twilyte.info/');
  const ios = byType.MobileApplication;
  assert.strictEqual(ios.operatingSystem, 'iOS');
  assert.strictEqual(ios.name, 'Twilyte: Twilight & Night Sky');
  assert.strictEqual(ios.installUrl, 'https://apps.apple.com/app/id' + m.APP_STORE_ID);
});
