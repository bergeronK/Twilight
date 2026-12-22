'use strict';
// The words for Twilyte Pro's launch (docs/pro-launch-copy.md) are pasted into
// App Store Connect, which cuts or refuses what is too long, and App Review
// refuses prices in metadata. A heading's number is its field's limit.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const doc = fs.readFileSync(path.join(root, 'docs/pro-launch-copy.md'), 'utf8');

const fields = [...doc.matchAll(/^#+ ([^\n]*) \((\d+)\)\n(?:(?!#|```)[^\n]*\n)*```\n([\s\S]*?)\n```/gm)]
  .map(m => ({ name: m[1], limit: +m[2], text: m[3] }));

test('every field fits, and no heading with a limit is missed', () => {
  assert.strictEqual(fields.length, (doc.match(/^#+ .* \(\d+\)$/gm) || []).length);
  assert.ok(fields.length >= 15);
  for (const f of fields) assert.ok(f.text.length <= f.limit, `${f.name}: ${f.text.length} of ${f.limit}`);
});

test('App Store fields carry no price, no other platform, and nothing that isn’t live', () => {
  for (const f of fields) {
    assert.doesNotMatch(f.text, /[$€£]|\bAndroid\b|Google|alert|aurora|space station|\bbest app\b|\bforever\b/i, f.name);
  }
});

test('keywords: no spaces, no repeats, none already in the name or subtitle', () => {
  const words = fields.find(f => /^Keywords/.test(f.name)).text.split(',');
  assert.strictEqual(new Set(words).size, words.length);
  for (const w of words) {
    assert.match(w, /^[a-z]+$/);
    assert.ok(!['twilyte', 'twilight', 'night', 'sky', 'sunrise', 'sunset', 'stargazing'].includes(w), w);
  }
});

test('the pictures it and the plan name exist', () => {
  const plan = fs.readFileSync(path.join(root, 'docs/pro-marketing-plan.md'), 'utf8');
  for (const m of (doc + plan).matchAll(/`((?:event|iap)-[\w-]+\.png)`/g)) assert.ok(fs.existsSync(path.join(root, 'store-assets/ios-pro', m[1])), m[1]);
});
