'use strict';
/*
 * The iPhone app's forecast and place search, from Apple (2026-12-22): the
 * plugin's hours turned into the shape everything else reads, the scores
 * they give, what's asked of whom, the credit Apple's terms want, and the
 * page and the Swift agreeing on names. WeatherKit itself answers only a
 * signed app, so what it really sends is unproven here; the place search
 * runs for real on CI's Mac (scripts/place-search-check.swift).
 *
 * And the nights that are free before Pro is bought.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { extract, declSource } = require('./extract.js');
const read = p => fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8');

const H = 3600000, NOW = Date.UTC(2027, 3, 6, 20); // a new Moon
const m = extract(['D2R', 'R2D', 'sin', 'cos', 'asin', 'acos', 'atan2', 'rev', 'jd', 'gmst', 'sunRaDec', 'sunHcZn', 'sunAltitude', 'MOON_LR', 'MOON_B', 'moonEcliptic', 'moonState',
  'dtf', 'tzOffset', 'localMidnight', 'knownTz', 'scoreHours', 'summarize', 'weekOutlook', 'wxOf', 'cloudAt', 'netWhy', 'nativeWeather', 'appleLegal', 'appleHours', 'fetchForecasts',
  'nativePlaces', 'geocodePlaces']);
const MOAB = { lat: 38.57, lon: -109.55, tz: 'America/Denver' };
// Ten days of hours from the hour in progress, as TwilyteWeather sends them.
const hours = (over = {}) => {
  const time = Array.from({ length: 240 }, (x, i) => NOW + i * H), of = v => time.map(() => v);
  return { time, cloud: of(0.1), low: of(0.02), mid: of(0.3), high: of(0.555), rain: of(0.05), ...over };
};
const plugin = (places, seen = []) => ({ hourly: async o => { seen.push(o); return { places, legal: 'https://weatherkit.apple.com/x.html' }; } });

test('Apple’s hours become the shape the rest of the app reads, in percent', async () => {
  const seen = [], none = () => assert.fail('Open-Meteo was asked');
  const got = await m.fetchForecasts([MOAB, { lat: '37.00', lon: '-110.00' }, MOAB], 'x', none, plugin([hours(), null, hours({ low: undefined, mid: undefined, high: undefined })], seen));
  assert.deepStrictEqual(seen, [{ places: [{ lat: 38.57, lon: -109.55 }, { lat: 37, lon: -110 }, { lat: 38.57, lon: -109.55 }] }], 'numbers, and only the places');
  assert.strictEqual(got[1], null);
  const wx = m.wxOf(got);
  assert.strictEqual(wx.west, null);
  assert.deepStrictEqual(m.cloudAt(wx, NOW + 5 * H), { total: 10, low: 2, mid: 30, high: 56, precip: 5 });
  assert.strictEqual(m.cloudAt(wx.east, NOW), null, 'before iOS 18 there is no cloud by height, so no colour is guessed');
  assert.ok(m.scoreHours(wx.east, MOAB, NOW, NOW + 24 * H).length > 5, 'but the nights are still scored');
});

test('ten days of hours score nine or ten nights, and never one half seen', () => {
  for (let k = 0; k < 24; k++) {
    const at = NOW + k * H, wx = m.appleHours({ ...hours(), time: hours().time.map(t => t + k * H) });
    const nights = m.weekOutlook(wx, MOAB, 0, at, 14), ok = nights.filter(n => n.sum);
    assert.ok(ok.length >= 9 && ok.length <= 10, `${k}: ${ok.length}`);
    assert.deepStrictEqual(nights.map(n => !!n.sum), nights.map(n => n.covered));
    const last = ok[ok.length - 1];
    assert.ok(at + 239 * H >= last.mid + 4 * H, 'its forecast runs well past midnight');
  }
});

test('no forecast: offline is told apart, and nothing falls back to Open-Meteo', async () => {
  const none = () => assert.fail('Open-Meteo was asked');
  const why = async W => { try { await m.fetchForecasts([MOAB], 'x', none, W); } catch (e) { return m.netWhy(e, true); } return 'a forecast'; };
  assert.strictEqual(await why({ hourly: async () => { throw Object.assign(new Error('x'), { code: 'OFFLINE' }); } }), 'offline');
  assert.strictEqual(await why({ hourly: async () => { throw Object.assign(new Error('x'), { code: 'FAILED' }); } }), 'failed');
  assert.strictEqual(await why(plugin([null])), 'failed');
  assert.strictEqual(await why(plugin([{ time: [], cloud: [] }])), 'failed');
});

test('the website and Android still ask Open-Meteo, whatever plugins there are', () => {
  const on = platform => { global.window = { Capacitor: { getPlatform: () => platform, Plugins: { TwilyteWeather: 1, TwilytePlaces: 2 } } }; const r = [m.nativeWeather(), m.nativePlaces()]; delete global.window; return r; };
  assert.deepStrictEqual(on('ios'), [1, 2]);
  assert.deepStrictEqual(on('android'), [null, null]);
  assert.deepStrictEqual([m.nativeWeather(), m.nativePlaces()], [null, null]);
});

test('a place found by Apple: its label, its own zone, each once', async () => {
  const P = { search: async o => { assert.deepStrictEqual(o, { query: 'moab' }); return { places: [
    { name: 'Moab', admin: 'UT', country: 'United States', code: 'US', lat: 38.57, lon: -109.55, tz: 'America/Denver' },
    { name: 'Moab', admin: 'UT', country: 'United States', code: 'US', lat: 38.571, lon: -109.55, tz: 'America/Denver' },
    { name: 'Singapore', country: 'Singapore', code: 'SG', lat: 1.3, lon: 103.8, tz: 'Asia/Singapore' },
    { name: 'Nowhere' }] }; } };
  assert.deepStrictEqual(await m.geocodePlaces('moab', () => assert.fail('Open-Meteo was asked'), P), [
    { label: 'Moab, UT, United States', name: 'Moab, US', lat: 38.57, lon: -109.55, tz: 'America/Denver' },
    { label: 'Singapore', name: 'Singapore, SG', lat: 1.3, lon: 103.8, tz: 'Asia/Singapore' }]);
});

const R = { createElement: (t, p, ...c) => ({ t, p: p || {}, c }) };
const flat = n => n == null || n === false ? [] : Array.isArray(n) ? n.flatMap(flat) : typeof n === 'object' ? [n, ...flat(n.c)] : [String(n)];
const words = n => flat(n).filter(x => typeof x === 'string').join('');
const CREDIT = ['nativeWeather', 'appleLegal', 'appleWeatherMark', 'forecastCredit'].map(n => declSource(n)).join('\n');

test('Apple’s credit: the mark, the sources, and that the scores are ours', () => {
  const credit = new Function('React', CREDIT + '\nreturn forecastCredit;')(R);
  assert.strictEqual(words(credit(true)), 'Cloud forecast from \uF8FFApple Weather. The scores and estimates are Twilyte’s own, worked out from it. Other data sources.');
  assert.deepStrictEqual(flat(credit(true)).filter(n => n.t === 'a').map(a => a.p.href), ['https://weatherkit.apple.com/legal-attribution.html']);
  assert.strictEqual(words(credit(true, true)), ' Twilyte’s own, from \uF8FFApple Weather. Other data sources.');
  assert.match(words(credit(false)), /Open-Meteo\.com \(CC BY 4\.0\)/);
  assert.match(declSource('TwilightToday'), /nativeWeather\(\) \? forecastCredit\(true, true\)/, 'beside the sunset’s colour too');
});

test('before Pro: tonight and tomorrow whole, then what the rest would be', () => {
  const C = new Proxy({}, { get: () => '#000' });
  const week = new Function('React', 'C', 'ProTag', 'scoreRating', 'SCORE_SHORT', 'dtf', `${CREDIT}\n${declSource('skyWorth')}\n${declSource('bestOuting')}\n${declSource('weekPlannerEl')}; return weekPlannerEl;`)(
    R, C, () => null, () => 'Excellent', { clear: 'clear' }, (l, o) => new Intl.DateTimeFormat('en-US', o));
  const night = i => ({ i, mid: NOW + (10 + 24 * i) * H, covered: true, sum: { score: 90 - i, bestMs: NOW, endMs: NOW + 2 * H, factor: 'clear' } });
  const lock = { t: 'LOCK', p: {}, c: ['Unlock'] };
  const t = words(week([night(0), night(1)], MOAB, true, true, null, null, { lock, lockedDays: 'Thursday and beyond' }));
  assert.match(t, /Tonight90.*Wednesday89.*Thursday and beyondUnlock.*Cloud forecast/);
  assert.ok(!/best/.test(t), 'two nights are no contest');
  // Waiting for the forecast, or offline: the way in to Pro is still there.
  assert.match(words(week([], MOAB, true, true, null, null, { lock })), /Unlock$/);
  assert.match(words(week([], MOAB, true, true, null, 'No connection.', { lock })), /No connection\.Unlock$/);
  const np = declSource('NightPlanner');
  assert.match(declSource('NIGHTS_FREE'), /= 2;/);
  assert.match(np, /weekPlannerEl\(nights\.slice\(0, NIGHTS_FREE\)/);
  assert.match(np, /if \(locked \|\| planUse\(/, 'and nothing extra is fetched for it');
  assert.match(np, /const use = locked \? null/, 'nor is a kept Pro forecast shown');
});

test('the Swift side: the names, the keys and the capability', () => {
  const sw = read('native/ios/App/App/AppleServices.swift'), places = read('native/ios/App/App/PlaceSearch.swift');
  const app = read('native/ios/App/App/AppDelegate.swift'), proj = read('native/ios/App/App.xcodeproj/project.pbxproj');
  for (const n of ['TwilyteWeather', 'TwilytePlaces']) {
    assert.ok(sw.includes(`jsName = "${n}"`), n);
    assert.ok(app.includes(`registerPluginInstance(${n}Plugin())`), n + ' registered');
  }
  assert.match(sw, /CAPPluginMethod\(name: "hourly"/);
  assert.match(sw, /CAPPluginMethod\(name: "search"/);
  for (const k of ['time', 'cloud', 'rain']) assert.ok(sw.includes(`"${k}": all.map`), k);
  for (const k of ['low', 'mid', 'high']) assert.ok(sw.includes(`out["${k}"]`), k);
  for (const k of ['name', 'admin', 'country', 'code', 'tz']) assert.ok(places.includes(`out["${k}"]`), k);
  assert.match(sw, /"OFFLINE"/);
  for (const f of ['AppleServices.swift', 'PlaceSearch.swift']) assert.ok(proj.includes(`${f} in Sources */,`), f + ' is built');
  assert.match(read('native/ios/App/App/App.entitlements'), /<key>com\.apple\.developer\.weatherkit<\/key>\s*<true\/>/);
  // WeatherKit starts at iOS 16: no phone may buy nights it can't be shown.
  assert.deepStrictEqual([...new Set([...proj.matchAll(/IPHONEOS_DEPLOYMENT_TARGET = ([\d.]+)/g)].map(x => x[1]))], ['16.0']);
});
