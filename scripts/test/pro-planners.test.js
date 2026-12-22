'use strict';
/*
 * Twilyte Pro's planners (2026-12-22): two weeks at your places (Console),
 * the month (Ephemeris), one target (Stars), and what the widgets are given.
 * The sky is held to PyEphem (pro-plan-reference.json, written by
 * scripts/pro-plan-reference.py), not to the app's own arithmetic.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { extract, declSource } = require('./extract.js');

const mem = {};
const localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = v; } };
global.localStorage = localStorage;
const m = extract(['D2R', 'R2D', 'sin', 'cos', 'asin', 'acos', 'atan2', 'rev', 'jd', 'gmst', 'sunRaDec', 'sunHcZn', 'sunAltitude', 'MOON_LR', 'MOON_B',
  'moonEcliptic', 'moonState', 'moonTopo', 'moonAltSeen', 'moonHP', 'moonSD', 'moonElong', 'starHcZn', 'planetGeo', 'planetAltAz', 'scanCrossings', 'refineCrossing',
  'SUN_THR', 'TWILIGHT_WORDS', 'twilightWord', 'hx', 'toHex', 'lerpC', 'skyColors', 'dtf', 'tzOffset', 'localMidnight', 'dateKey', 'knownTz', 'placeName', 'spotName',
  'scoreHours', 'summarize', 'scoreRating', 'SCORE_SHORT', 'weekOutlook', 'CORE_RA', 'CORE_DEC', 'CORE_UP', 'spansWhere', 'nightsKept', 'nightSkyAt', 'nightSky', 'spanHours', 'longestSpan',
  'durWords', 'nightWords', 'cloudWords', 'nightICS', 'calendarOf', 'PLACES_FREE', 'PLACES_PRO', 'kmApart', 'planPlaces', 'planKey', 'nativeWeather', 'appleLegal', 'appleHours', 'fetchForecasts', 'planFetch', 'planUse', 'keptScores',
  'skyWorth', 'bestOuting', 'WIDGET_DAYS', 'widgetData', 'icsEvents', 'monthNight', 'moonLowEvents', 'moonEventWords', 'nightWorth', 'bestRun', 'bestNights', 'nextNight', 'monthWords',
  'NAV_STARS', 'PLANET_ORDER', 'TARGET_NEEDS', 'needOf', 'targetRuns', 'showerNext', 'showerCount', 'showerWords', 'nightSights', 'METEOR_SHOWERS', 'SPORADIC_HR', 'showerPeakMs', 'showerActivity', 'meteorRate', 'skyLimit', 'limitingMag', 'BORTLE', 'coreWhere', 'savedList', 'widgetScores', 'outingWords', 'planTargets', 'targetAt', 'targetNight', 'comingNight', 'bestTargetNights', 'targetYear', 'targetNightWords', 'targetNever', 'COMPASS16', 'compass16', 'COMPASS_WORDS', 'compassWord', 'theName', 'targetThe', 'capFirst', 'whereWords']);
const H = 3600000, DAY = 24 * H;
const BOSTON = { name: 'Boston, MA', lat: 42.36, lon: -71.06, tz: 'America/New_York' };
const CANYON = { name: 'Grand Canyon, AZ', lat: 36.05, lon: -112.14, tz: 'America/Phoenix' };
const clock = tz => t => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(new Date(t));

test('a night’s dark, moonless and Milky Way hours, against PyEphem', () => {
  const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'pro-plan-reference.json'), 'utf8'));
  assert.ok(ref.length >= 40);
  for (const r of ref) {
    const n = m.nightSky(r.lat, r.lon, r.mid), at = `${r.place} ${new Date(r.mid).toISOString()}`;
    for (const [k, minutes] of [['dark', 1.5], ['moonless', 1.5], ['milky', 5]]) {
      const off = Math.abs(m.spanHours(n[k]) - r[k]) * 60;
      assert.ok(off <= minutes, `${at}: ${k} ${off.toFixed(1)} min out`);
    }
    assert.ok(Math.abs(n.illum - r.illum) < 0.005, at);
  }
  // The table isn't all one kind of night.
  for (const k of ['dark', 'moonless', 'milky']) assert.ok(ref.some(r => r[k] === 0) && ref.some(r => r[k] > 3), k);
});

test('spans: open at either end, crossings between samples', () => {
  assert.deepStrictEqual(m.spansWhere([1, -1, 1], 0, 10), [[0, 5], [15, 20]]);
  assert.deepStrictEqual(m.spansWhere([-1, 3, 3, -1], 100, 10), [[102.5, 127.5]]);
  assert.deepStrictEqual(m.spansWhere([-1, -1], 0, 10), []);
  assert.deepStrictEqual([0.65, 7, 7 + 2 / 3].map(m.durWords), ['39 min', '7 h', '7 h 40 min']);
});

test('a night in words, for each kind of Moon', () => {
  const fmt = clock(BOSTON.tz), mid = d => Date.parse(d + 'T05:00:00Z');
  assert.match(m.nightWords(m.nightSky(BOSTON.lat, BOSTON.lon, mid('2027-01-08')), fmt), /^Fully dark from 18:\d\d to 05:\d\d, with the Moon down throughout\.$/);
  assert.match(m.nightWords(m.nightSky(BOSTON.lat, BOSTON.lon, mid('2027-01-22')), fmt), /The Moon, (99|100)% lit, is up the whole time\.$/);
  assert.match(m.nightWords(m.nightSky(BOSTON.lat, BOSTON.lon, mid('2027-01-15')), fmt), /The Moon is \d\d% lit; without it, from \d\d:\d\d to 05:\d\d\.$/);
  assert.match(m.nightWords(m.nightSky(51.5, 0, Date.parse('2027-06-19T00:00Z')), fmt), /never gets fully dark/);
  assert.match(m.nightWords(m.nightSky(69.65, 18.96, Date.parse('2027-06-19T00:00Z')), fmt), /twilight all night/);
});

// An hourly forecast from `t0`, `cloud(ms)` percent.
const forecast = (t0, days, cloud) => {
  const time = [], c = [], z = [];
  for (let i = 0; i < days * 24; i++) { const t = t0 + i * H; time.push(new Date(t).toISOString().slice(0, 16)); c.push(cloud(t)); z.push(0); }
  return { utc_offset_seconds: 0, hourly: { time, cloud_cover: c, cloud_cover_high: z, precipitation_probability: z } };
};

test('two weeks: fourteen nights, and none past where the forecast ends', () => {
  const now = Date.parse('2027-01-08T20:00:00Z'), t0 = Date.parse('2027-01-08T00:00:00Z');
  const wx = forecast(t0, 16, t => (t > t0 + 9 * DAY ? null : 0));
  const n = m.weekOutlook(wx, CANYON, 2, now, 14);
  assert.strictEqual(n.length, 14);
  assert.ok(n[0].sum.score >= 78, 'clear, new Moon');
  assert.deepStrictEqual([n[7].covered, n[8].covered], [true, false]);
  // Hours with no figure are unknown, not clear.
  assert.ok(!n[10].sum || n[10].sum.score == null, JSON.stringify(n[10].sum));
  assert.strictEqual(m.weekOutlook(wx, CANYON, 2, now).length, 7);
});

test('your places: the one in hand first, no place twice, eight at most', () => {
  const s = (name, lat, lon) => ({ name, lat, lon, tz: 'America/New_York' });
  const got = m.planPlaces(BOSTON, [s('Near', 42.361, -71.061), s('A', 41, -71), s('A again', 41.001, -71), { name: 'junk' }, null, s('B', 40, -71)]);
  assert.deepStrictEqual(got.map(p => p.name), ['Boston, MA', 'A', 'B']);
  assert.strictEqual(m.planPlaces(BOSTON, Array.from({ length: 20 }, (_, i) => s('P' + i, i, 0))).length, m.PLACES_PRO + 1);
  assert.ok(m.PLACES_FREE < m.PLACES_PRO);
  assert.ok(Math.abs(m.kmApart(BOSTON, { lat: 40.71, lon: -74.01 }) - 306) < 3, 'Boston to New York');
});

test('one request for every place, each answer under its own', async () => {
  const urls = [], a = { ...BOSTON }, b = { ...CANYON };
  const one = x => ({ utc_offset_seconds: x, hourly: { time: ['x'] }, extra: 1 });
  const by = await m.planFetch([a, b], async u => { urls.push(u); return { ok: true, json: async () => [one(1), one(2)] }; });
  assert.strictEqual(urls.length, 1);
  assert.match(urls[0], /latitude=42\.36,36\.05&longitude=-71\.06,-112\.14&/);
  assert.match(urls[0], /forecast_days=16/);
  assert.strictEqual(by[m.planKey(b)].utc_offset_seconds, 2);
  assert.ok(!('extra' in by[m.planKey(b)]), 'only what is used is kept');
  // One place answers as an object, not a list.
  assert.strictEqual((await m.planFetch([a], async () => ({ ok: true, json: async () => one(7) })))[m.planKey(a)].utc_offset_seconds, 7);
  await assert.rejects(m.planFetch([a], async () => ({ ok: false, status: 503 })), /503/);
  const now = 1e12, c = { t: now - H, by };
  assert.strictEqual(m.planUse(c, [a, b], now), 'fresh');
  assert.strictEqual(m.planUse(c, [a, { lat: 1, lon: 1 }], now), 'stale', 'a new place isn’t in it');
  assert.strictEqual(m.planUse({ t: now - 4 * H, by }, [a], now), 'stale');
  assert.strictEqual(m.planUse({ t: now - DAY, by }, [a], now), null);
  for (const junk of [null, {}, { t: 'x', by }, { t: now + H, by }]) assert.strictEqual(m.planUse(junk, [a], now), null);
});

test('where to go: a darker sky wins at the same score, the earlier of equals, never a poor night', () => {
  const row = (name, bortle, scores) => ({ place: { name }, bortle, nights: scores.map((score, i) => ({ i, sum: score == null ? null : { score } })) });
  const pick = (...rows) => { const b = m.bestOuting(rows); return b && [b.row.place.name, b.night.i]; };
  assert.deepStrictEqual(pick(row('City', 8, [80, 80]), row('Park', 2, [10, 78])), ['Park', 1]);
  assert.deepStrictEqual(pick(row('Park', 2, [80, 80, 79])), ['Park', 0]);
  assert.deepStrictEqual(pick(row('Park', 2, [80, 81, 80])), ['Park', 1], 'the best is the best number shown');
  assert.deepStrictEqual(pick(row('City', 8, [90]), row('Park', 2, [41])), ['City', 0], 'cloud beats a dark sky');
  assert.deepStrictEqual(pick(row('Home', 2, [10, 0, 90]), row('Far', 2, [91, 50, 50])), ['Home', 2], 'no drive for a point');
  assert.deepStrictEqual(pick(row('Home', 2, [10, 0, 80]), row('Far', 2, [91, 50, 50])), ['Far', 0]);
  assert.strictEqual(pick(row('Park', 2, [39, null])), null);
  assert.strictEqual(pick(), null);
});

test('cloud through a night, in three parts, or not at all where the forecast stops', () => {
  const t0 = Date.parse('2027-01-08T00:00:00Z'), span = [t0 + 24 * H, t0 + 33 * H];
  assert.strictEqual(m.cloudWords(forecast(t0, 3, () => 20), span), 'Cloud about 20% through the night.');
  assert.strictEqual(m.cloudWords(forecast(t0, 3, t => (t < t0 + 27 * H ? 80 : t < t0 + 30 * H ? 40 : 10)), span), 'Cloud about 80% early, 40% in the middle of the night and 10% before dawn.');
  assert.strictEqual(m.cloudWords(forecast(t0, 1, () => 20), span), null);
  assert.strictEqual(m.cloudWords(null, span), null);
  assert.strictEqual(m.cloudWords(forecast(t0, 3, t => (t > t0 + 26 * H ? null : 20)), span), null, 'hours with no figure aren’t clear');
});

test('a night for the calendar reads back as the app’s calendar will take it', () => {
  const start = Date.parse('2027-01-09T01:00:00Z');
  const text = m.calendarOf([1, 2].map(i => m.nightICS({ id: 'a' + i, title: 'Dark sky at Moab, UT', start: start + i * DAY, end: start + i * DAY + H, lines: ['One; two,', null, 'three.'] }, 0)));
  const ev = m.icsEvents(text);
  assert.strictEqual(ev.length, 2);
  assert.strictEqual(ev[0].title, 'Dark sky at Moab, UT');
  assert.strictEqual(ev[0].start, start + DAY); assert.strictEqual(ev[0].end, start + DAY + H);
  assert.strictEqual(ev[0].notes, 'One; two, three.');
  assert.strictEqual(ev[0].alarm, 60);
  assert.strictEqual(new Set(text.match(/UID:.*/g)).size, 2);
});

const month = (p, Y, Mo, off) => Array.from({ length: new Date(Date.UTC(Y, Mo, 0)).getUTCDate() }, (_, i) => m.monthNight(p.lat, p.lon, Y, Mo, i + 1, () => off));

test('the month: its darkest run lies round the new Moon, weekends first in the picks', () => {
  // New Moon on 7 January 2027, full on the 22nd (moon-calendar.test.js's source).
  const n = month(BOSTON, 2027, 1, -300), run = m.bestRun(n, 'dark');
  assert.ok(run.from <= 7 && run.to >= 7 && run.to - run.from >= 5, JSON.stringify([run.from, run.to]));
  assert.ok(!(run.to >= 20), 'not the full Moon');
  const picks = m.bestNights(n, 'dark');
  assert.strictEqual(picks.length, 5);
  assert.deepStrictEqual(picks.map(x => x.day), picks.map(x => x.day).slice().sort((a, b) => a - b));
  // Every Friday and Saturday as good as these comes before any weekday.
  const max = Math.max(...n.map(x => m.nightWorth(x, 'dark')));
  const left = n.filter(x => x.weekend && m.nightWorth(x, 'dark') >= 0.7 * max && !picks.includes(x));
  if (left.length) assert.ok(picks.every(x => x.weekend), 'a weekend left out for a weekday');
  assert.ok(n[0].weekend && !n[2].weekend, 'Friday the 1st, Sunday the 3rd');
  assert.match(m.monthWords(n, 'dark', d => 'D' + d, clock(BOSTON.tz)), new RegExp(`^The darkest nights are D${run.from} to D${run.to}, with up to 11 h`));
  assert.match(m.monthWords(month({ lat: 51.5, lon: 0 }, 2027, 6, 60), 'dark', String, String), /^It never gets fully dark here this month\.$/);
  // Tromsø's Sun gets 18° down again from mid-September, full Moon on the 15th.
  const back = m.nextNight(69.65, 18.96, Date.parse('2027-06-30T22:00Z'), 'dark');
  assert.ok(back > Date.parse('2027-09-17') && back < Date.parse('2027-09-30'), new Date(back).toISOString());
  assert.match(m.monthWords(month({ lat: 69.65, lon: 18.96 }, 2027, 6, 120), 'dark', String, String, 'September 26'), /The next dark, moonless night is September 26\.$/);
});

test('the Milky Way: none in January, the next good night, and never from far north', () => {
  const jan = month(BOSTON, 2027, 1, -300);
  assert.strictEqual(m.bestRun(jan, 'milky'), null);
  assert.deepStrictEqual(m.bestNights(jan, 'milky'), []);
  const next = m.nextNight(BOSTON.lat, BOSTON.lon, jan[30].mid, 'milky');
  assert.ok(next > Date.parse('2027-02-20') && next < Date.parse('2027-03-20'), new Date(next).toISOString());
  assert.strictEqual(m.nextNight(60, 10, jan[30].mid, 'milky'), 'never');
  assert.match(m.monthWords(jan, 'milky', String, String, 'never'), /From this latitude it never gets high enough/);
  assert.match(m.monthWords(jan, 'milky', String, String, 'March 4'), /The next good night is March 4\.$/);
  const jun = month(CANYON, 2027, 6, -420), run = m.bestRun(jun, 'milky');
  assert.ok(run.from <= 4 && run.hours > 4, 'the new Moon of 4 June');
});

test('the Moon low: January 2027’s full Moon at sunset and sunrise, crescents either side of new', () => {
  const ev = month(BOSTON, 2027, 1, -300).flatMap(n => n.events.map(e => ({ day: n.day, ...e })));
  const kinds = k => ev.filter(e => e.kind === k);
  // Full on 22 January, 12:17 UTC.
  assert.ok(kinds('rise').length >= 1 && kinds('rise').every(e => Math.abs(e.day - 22) <= 1 && e.lit >= 93), JSON.stringify(kinds('rise')));
  assert.ok(kinds('set').length >= 1 && kinds('set').every(e => Math.abs(e.day - 21) <= 1));
  // The Moon rises opposite the Sun: in the east in winter, well north of it.
  assert.ok(kinds('rise').every(e => e.az > 45 && e.az < 80));
  assert.ok(kinds('dusk').every(e => e.day > 7 && e.day < 13 && e.az > 200 && e.az < 280 && e.lit <= 14));
  assert.ok(kinds('dawn').every(e => e.day < 7 && e.day > 1 && e.az > 100 && e.az < 160));
  assert.strictEqual(m.moonEventWords({ kind: 'rise', t: 0, az: 60, lit: 100, off: 23 }, () => '17:08'), 'The full Moon rises at 17:08, 23 min after sunset, in the north-east.');
  assert.strictEqual(m.moonEventWords({ kind: 'set', t: 0, az: 300, lit: 95, off: -1 }, () => '07:00'), 'The nearly full Moon sets at 07:00, right at sunrise, in the north-west.');
});

test('a target: Jupiter at its 2027 opposition, up all night and highest in the middle of it', () => {
  // Opposition on 10 February 2027.
  const mid = m.localMidnight(BOSTON.tz, Date.parse('2027-02-11T06:00:00Z'));
  const n = m.targetNight({ name: 'Jupiter', kind: 'planet' }, BOSTON.lat, BOSTON.lon, mid);
  assert.ok(n.hours > 9, `${n.hours} h`);
  assert.ok(Math.abs(n.best.t - mid) < 45 * 60000, 'highest near midnight');
  assert.ok(Math.abs(n.best.az - 180) < 6 && n.best.alt > 55, JSON.stringify(n.best));
  assert.match(m.targetNightWords(n, 'planet', clock(BOSTON.tz)), /^Up from \d\d:\d\d to \d\d:\d\d, highest at (23:|00:)\d\d: 6\d°, high in the south\.$/);
});

test('the Moon counts against a galaxy, not against a planet', () => {
  const mid = m.localMidnight(BOSTON.tz, Date.parse('2027-01-22T06:00:00Z')); // full Moon
  const andromeda = { name: 'Andromeda Galaxy', kind: 'dso', ra: 10.68, dec: 41.27 };
  const full = m.targetNight(andromeda, BOSTON.lat, BOSTON.lon, mid), dark = m.targetNight(andromeda, BOSTON.lat, BOSTON.lon, mid - 14 * DAY);
  assert.ok(dark.worth > 4 * full.worth, `${dark.worth} against ${full.worth}`);
  assert.match(m.targetNightWords(full, 'dso', String), /will wash it out/);
  assert.match(m.targetNightWords(dark, 'dso', String), /No Moon in the way/);
  assert.strictEqual(m.targetNight({ name: 'Jupiter', kind: 'planet' }, BOSTON.lat, BOSTON.lon, mid).moonBad, 0);
});

test('best nights: in date order, spread out for a planet, none under half an hour', () => {
  const n = (d, worth, hours = 5) => ({ mid: d * DAY, worth, hours });
  const list = Array.from({ length: 30 }, (_, i) => n(i, 10 - Math.abs(i - 12) / 10));
  const planets = m.bestTargetNights(list, 5, 7).map(x => x.mid / DAY);
  assert.ok(planets.includes(12) && planets.every((d, i) => !i || d - planets[i - 1] >= 7), planets.join());
  assert.deepStrictEqual(m.bestTargetNights(list, 3).map(x => x.mid / DAY), [11, 12, 13]);
  assert.deepStrictEqual(m.bestTargetNights([n(1, 9, 0.2)]), []);
});

test('a galaxy’s nights come in Moon-free runs, one round each new Moon', () => {
  const now = Date.parse('2027-01-08T20:00:00Z'), core = { kind: 'core', name: 'x', ra: m.CORE_RA, dec: m.CORE_DEC };
  const list = [];
  let mid = m.localMidnight('Australia/Sydney', Date.parse('2027-05-20T06:00:00Z'));
  for (let i = 0; i < 60; i++) { list.push(m.targetNight(core, -33.87, 151.2, mid)); mid = m.localMidnight('Australia/Sydney', mid + 36 * H); }
  const runs = m.targetRuns(list);
  assert.ok(runs.length >= 2 && runs.length <= 3, String(runs.length));
  // New Moons: 4 June and 4 July 2027 (moonState's own phase is tested elsewhere).
  for (const r of runs) {
    assert.ok(r.from.mid <= r.best.mid && r.best.mid <= r.to.mid);
    assert.ok(m.spanHours(r.best.clear) > 7, 'hours with the Moon down');
    for (const [a, b] of r.best.clear) for (const t of [a + 60000, b - 60000]) if (r.best.lit > 0.04) assert.ok(m.moonAltSeen(new Date(t), -33.87, 151.2) < -0.5, 'the Moon is down then');
  }
  assert.ok(runs.some(r => Math.abs(r.best.mid - Date.parse('2027-06-04T19:40:00Z')) < 7 * DAY));
  assert.deepStrictEqual(m.targetRuns(list.map(n => ({ ...n, clear: [] }))), []);
});

test('the critic’s March: a moonlit Milky Way morning is no best night', () => {
  const core = { kind: 'core', name: 'x', ra: m.CORE_RA, dec: m.CORE_DEC }, list = [];
  let mid = m.localMidnight(BOSTON.tz, Date.parse('2027-01-08T06:00:00Z'));
  for (let i = 0; i < 60; i++) { list.push(m.targetNight(core, BOSTON.lat, BOSTON.lon, mid)); mid = m.localMidnight(BOSTON.tz, mid + 36 * H); }
  for (const r of m.targetRuns(list)) assert.doesNotMatch(m.targetNightWords(r.best, 'core', String), /wash it out/);
});

test('Mercury shows in its good weeks', () => {
  const y = m.targetYear({ name: 'Mercury', kind: 'planet' }, BOSTON.lat, BOSTON.lon, BOSTON.tz, Date.parse('2027-01-08T20:00:00Z'));
  assert.strictEqual(m.targetNever({ name: 'Mercury', kind: 'planet' }, BOSTON.lat, y), null);
  // Greatest elongation, 3 February 2027: an evening star.
  assert.ok(y[1].hours > 0.2 || y[0].hours > 0.2, JSON.stringify(y.slice(0, 2)));
});

test('meteor showers: the right night, the Moon counted, and where few will show', () => {
  const now = Date.parse('2026-12-22T17:00:00Z'), t = m.planTargets().filter(x => x.kind === 'shower');
  assert.strictEqual(t.length, m.METEOR_SHOWERS.length);
  const next = (name, p = BOSTON, at = now) => m.showerNext(t.find(x => x.name === name), p.lat, p.lon, p.tz, at);
  const night = x => m.dateKey(x.n.mid - 6 * H, BOSTON.tz);
  const per = next('Perseids');
  assert.ok(['2027-08-12', '2027-08-13'].includes(night(per)), night(per));
  assert.ok(per.hr > 40 && per.hr < 100, String(per.hr));
  assert.match(m.showerWords(per, clock(BOSTON.tz)), /^Watch from \d\d:\d\d to 0[3-5]:\d\d; the most should come near 0[2-5]:\d\d\. They can cross any part of the sky, streaming away from the north-east\./);
  // The Geminids just gone: the next are a year on; on their own night, tonight's.
  assert.match(night(next('Geminids')), /^2027-12-1[34]$/);
  assert.match(night(next('Geminids', BOSTON, Date.parse('2026-12-13T23:00:00Z'))), /^2026-12-1[34]$/);
  // A bright Moon costs: 2027's Geminids are at a full Moon (13 December).
  assert.ok(next('Geminids').hr < 0.75 * next('Geminids', BOSTON, Date.parse('2026-12-13T23:00:00Z')).hr);
  const far = m.showerNext(t.find(x => x.name === 'Ursids'), -45, 170.5, 'Pacific/Auckland', now);
  assert.strictEqual(far.hr, 0);
  assert.match(m.showerWords(far, String), /too low/);
  assert.deepStrictEqual([87, 12, 4.4, 0.3].map(m.showerCount), ['about 85 an hour', 'about 10 an hour', 'about 4 an hour', 'hardly any']);
});

test('what else is up on a night, in the order to look', () => {
  const s = m.nightSights(BOSTON.lat, BOSTON.lon, m.localMidnight(BOSTON.tz, Date.parse('2027-02-11T06:00:00Z')), clock(BOSTON.tz));
  assert.match(s, /^At their best: .*Jupiter at (23|00):\d\d/);
  assert.match(m.nightSights(BOSTON.lat, BOSTON.lon, m.localMidnight(BOSTON.tz, Date.parse('2027-08-13T06:00:00Z')), clock(BOSTON.tz)), /The Perseids peak this night\.$/);
});

test('one answer for the week, with where to go and what it means under town lights', () => {
  const row = (name, bortle, scores) => ({ place: { name }, bortle, nights: scores.map((score, i) => ({ i, mid: Date.parse('2027-01-09T05:00:00Z') + i * DAY, sum: score == null ? null : { score } })) });
  const w = (...r) => m.outingWords(r, BOSTON.tz);
  assert.strictEqual(w(row('Boston, MA', 9, [10, 90])), 'The best night this week is Saturday, 90 out of 100. Town lights will still hide all but the brighter stars.');
  assert.strictEqual(w(row('Moab, UT', 3, [90, 10])), 'The best night this week is tonight, 90 out of 100.');
  assert.strictEqual(w(row('Boston, MA', 9, [10, 90]), row('Mount Washington, NH', 2, [5, 88])), 'The best night out this week is Saturday, at Mount Washington: 88 out of 100 under a Bortle 2 sky. Boston scores 90 that night, but under a brighter sky, Bortle 9.');
  assert.strictEqual(w(row('Boston, MA', 5, [30]), row('Moab, UT', 2, [80])), 'The best night out this week is tonight, at Moab: 80 out of 100 under a Bortle 2 sky. Boston scores 30 that night, and under a brighter sky, Bortle 5.');
  assert.match(w(row('Moab, UT', 2, [30]), row('Zion, UT', 2, [80])), /Moab scores 30 that night\.$/, 'no word about the sky where it’s as dark');
  assert.strictEqual(w(row('Boston, MA', 9, [10, 20])), 'No clear, dark night here this week.');
  assert.strictEqual(w(row('Boston, MA', 9, [null])), null);
});

test('saved places: junk in storage is left out, not a crash', () => {
  for (const junk of ['{}', '5', 'null', 'nope', '"x"']) { mem.tw_saved = junk; assert.deepStrictEqual(m.savedList(), [], junk); }
  mem.tw_saved = JSON.stringify([null, 3, { lat: '1', lon: 2 }, { lat: 95, lon: 0 }, { lat: 1.5, lon: 2 }, { ...BOSTON }]);
  assert.deepStrictEqual(m.savedList().map(p => p.name), ['1.50°, 2.00°', 'Boston, MA']);
  delete mem.tw_saved;
});

test('a widget’s scores: two days old at most, from within 25 km, and none means none', () => {
  const now = Date.parse('2027-01-08T20:00:00Z'), by = { [m.planKey(BOSTON)]: forecast(now - 10 * H, 14, () => 5) };
  const at = (t, p = BOSTON) => { mem.tw_plan = JSON.stringify({ t, by }); return m.widgetScores(p, now); };
  assert.ok(Object.keys(at(now - H).scores).length > 5);
  const old = at(now - 30 * H);
  assert.ok(Object.keys(old.scores).length > 5 && old.scoredAt === now - 30 * H);
  assert.deepStrictEqual(at(now - 49 * H), { scores: {}, scoredAt: 0 });
  assert.ok(Object.keys(at(now - H, { ...BOSTON, lat: BOSTON.lat + 0.1 }).scores).length > 5, '11 km away');
  assert.deepStrictEqual(at(now - H, CANYON), { scores: {}, scoredAt: 0 });
  by[m.planKey(BOSTON)] = forecast(now - 10 * H, 14, () => null);
  assert.deepStrictEqual(at(now - H), { scores: {}, scoredAt: 0 }, 'no figures is no forecast, not seven dashes');
  delete mem.tw_plan;
  assert.deepStrictEqual(m.widgetScores(BOSTON, now), { scores: {}, scoredAt: 0 });
});

test('the rest of a month: the answer is for the nights left', () => {
  const all = month(BOSTON, 2027, 1, -300), left = all.slice(25), run = m.bestRun(left, 'dark');
  assert.ok(run.from >= 26, String(run.from));
  assert.match(m.monthWords([], 'dark', String, String, null, true), /in the rest of this month/);
  assert.match(declSource('MonthPlanner'), /monthWords\(ahead, kind/);
});

test('the year, and why some targets never show', () => {
  const orion = { name: 'Orion Nebula', kind: 'dso', ra: 83.82, dec: -5.39 }, now = Date.parse('2027-01-08T20:00:00Z');
  const y = m.targetYear(orion, BOSTON.lat, BOSTON.lon, BOSTON.tz, now);
  assert.deepStrictEqual([y.length, y[0].m, y[11].m], [12, 0, 11]);
  assert.ok(y[0].hours > 5 && y[5].hours === 0, 'a winter sight, gone in June');
  assert.strictEqual(m.targetNever(orion, BOSTON.lat, y), null);
  const cen = { name: 'Rigil Kentaurus', kind: 'star', ra: 219.9, dec: -60.83 };
  assert.match(m.targetNever(cen, BOSTON.lat, m.targetYear(cen, BOSTON.lat, BOSTON.lon, BOSTON.tz, now)), /^It never rises from this latitude\.$/);
});

test('the targets offered: right places on the sky, nothing nameless, each once', () => {
  const dso = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'deep-sky.json'), 'utf8')).map(([id, name, type, mag, ra, dec]) => ({ id, name, type, mag, ra, dec }));
  const t = m.planTargets(dso);
  assert.strictEqual(new Set(t.map(x => x.id)).size, t.length);
  assert.ok(t.every(x => x.name && m.TARGET_NEEDS[x.kind]));
  // NAV_STARS keep hours, the deep-sky list degrees: Vega at 18h37m is 279°.
  const vega = t.find(x => x.id === 'Vega');
  assert.ok(Math.abs(vega.ra - 279.2) < 0.5 && Math.abs(vega.dec - 38.8) < 0.2, JSON.stringify(vega));
  const when = new Date('2027-07-15T04:00:00Z');
  assert.ok(m.targetAt(vega, when, BOSTON.lat, BOSTON.lon).alt > 80, 'overhead on a July midnight');
  assert.ok(t.find(x => x.id === 'Andromeda Galaxy'));
});

test('tonight is the night you’re standing in until dawn', () => {
  const at = s => m.comingNight(BOSTON.lat, BOSTON.lon, BOSTON.tz, Date.parse(s));
  const jan9 = Date.parse('2027-01-09T05:00:00Z');
  assert.strictEqual(at('2027-01-08T20:00:00Z'), jan9, '3 PM');
  assert.strictEqual(at('2027-01-09T04:59:00Z'), jan9, '11:59 PM');
  assert.strictEqual(at('2027-01-09T07:00:00Z'), jan9, '2 AM');
  assert.strictEqual(at('2027-01-09T14:00:00Z'), jan9 + DAY, '9 AM');
});

test('the kept forecast scores only the place it was fetched for', () => {
  const now = Date.parse('2027-01-08T20:00:00Z'), t0 = Date.parse('2027-01-08T00:00:00Z');
  mem.tw_plan = JSON.stringify({ t: now - H, by: { [m.planKey(CANYON)]: forecast(t0, 16, () => 0) } });
  const s = m.keptScores(CANYON.lat, CANYON.lon, CANYON.tz, now);
  assert.ok(s['2027-01-08'].score >= 78);
  assert.deepStrictEqual(m.keptScores(BOSTON.lat, BOSTON.lon, BOSTON.tz, now), {});
  assert.deepStrictEqual(m.keptScores(CANYON.lat, CANYON.lon, CANYON.tz, now + 2 * DAY), {}, 'too old');
  assert.deepStrictEqual(m.keptScores(CANYON.lat, CANYON.lon, -420, now), {}, 'an offset typed by hand is no zone');
  mem.tw_plan = 'not json';
  assert.deepStrictEqual(m.keptScores(CANYON.lat, CANYON.lon, CANYON.tz, now), {});
});

test('the widgets’ data: two weeks of stages in order, nights that hand over at sunrise', () => {
  const now = Date.parse('2027-01-08T23:30:00Z');
  const give = o => m.widgetData({ loc: CANYON, h24: true, locked: false, scores: { '2027-01-08': { score: 92, factor: 'clear & dark' } }, scoredAt: now - H, nowMs: now, ...o });
  const d = give();
  assert.deepStrictEqual(d.stages.slice(0, 4).map(s => s.next), ['Sunset', 'Civil dusk', 'Nautical dusk', 'Astronomical dusk']);
  assert.strictEqual(d.stages[0].time, '17:31');
  assert.ok(d.stages.length > 14 * 8 && d.end > now + 14 * DAY);
  d.stages.forEach((s, i) => { assert.ok(s.at > s.t && (!i || s.t === d.stages[i - 1].at)); assert.ok(s.sky.every(c => /^#[0-9a-f]{6}$/.test(c))); });
  assert.strictEqual(d.nights.length, 14);
  assert.deepStrictEqual([d.nights[0].score, d.nights[0].word, d.nights[0].why, d.nights[0].day], [92, 'Excellent', 'clear and dark', 'Fri']);
  assert.ok(!('score' in d.nights[1]));
  const rises = d.stages.filter(s => s.next === 'Sunrise').map(s => s.at);
  d.nights.slice(1, 8).forEach((n, i) => assert.ok(Math.abs(n.t - rises[i]) < 90000, `night ${i + 1} starts at sunrise`));
  assert.strictEqual(d.until, now + 47 * H);
  assert.ok(JSON.stringify(d).length < 24000);
  // At 2 AM the night in progress comes first.
  assert.strictEqual(give({ nowMs: Date.parse('2027-01-09T09:00:00Z') }).nights[0].day, 'Fri');
  // And at 9 PM it is this evening's, not last night's.
  assert.strictEqual(give({ nowMs: Date.parse('2027-01-09T04:00:00Z') }).nights[0].day, 'Fri');
  // The Moon lit on the right while waxing, from the north; the other way from the south.
  assert.strictEqual(d.nights[3].right, true);
  assert.strictEqual(give({ loc: { name: 'Sydney', lat: -33.87, lon: 151.2, tz: 'Australia/Sydney' } }).nights[3].right, false);
  assert.match(give({ h24: false }).stages[0].time, /^5:31\sPM$/);
  assert.strictEqual(give({ loc: { ...CANYON, name: 'Your location' } }).place, 'Your sky');
  // Locked: nothing of the sky goes out.
  assert.deepStrictEqual(give({ locked: true }), { v: 1, locked: true, place: 'Grand Canyon', stages: [], nights: [] });
  // Midsummer in Tromsø: weeks with no stage at all.
  const pole = m.widgetData({ loc: { name: 'Tromsø', lat: 69.65, lon: 18.96, tz: 'Europe/Oslo' }, h24: true, locked: false, scores: {}, scoredAt: 0, nowMs: Date.parse('2027-06-10T12:00:00Z') });
  assert.strictEqual(pole.stages.length, 0); assert.strictEqual(pole.nights[0].dark, 'Twilight all night');
});

test('the widgets’ two halves agree on names and keys', () => {
  const read = p => fs.readFileSync(path.join(__dirname, '..', '..', p), 'utf8');
  const swift = read('native/ios/App/TwilyteWidget/WidgetModel.swift'), java = read('native/android/app/src/main/java/info/twilyte/app/TwilyteWidgets.java');
  const d = JSON.parse(read('scripts/test/fixtures/widget.json'));
  const fields = s => [...swift.slice(swift.indexOf(s)).split('\n    }')[0].matchAll(/(\w+)(?=[,:])/g)].map(x => x[1]);
  for (const k of Object.keys(d.stages[0])) assert.ok(fields('struct Stage').includes(k), `Swift Stage.${k}`);
  for (const k of Object.keys(d.nights[0])) assert.ok(fields('struct Night').includes(k), `Swift Night.${k}`);
  for (const k of ['stages', 'nights', 'locked', 'until', 'place', 'at', 'next', 'time', 'sky', 'dark', 'moon', 'illum', 'right', 'score', 'word', 'why', 'day', 'hours']) assert.ok(java.includes(`"${k}"`), `Java ${k}`);
  // One JS name on both, registered in both, and one App Group everywhere.
  assert.match(read('native/ios/App/App/AppDelegate.swift'), /jsName = "TwilyteWidget"/);
  assert.match(read('native/ios/App/App/AppDelegate.swift'), /registerPluginInstance\(TwilyteWidgetPlugin\(\)\)/);
  assert.match(read('native/android/app/src/main/java/info/twilyte/app/TwilyteWidgetPlugin.java'), /@CapacitorPlugin\(name = "TwilyteWidget"\)/);
  assert.match(read('native/android/app/src/main/java/info/twilyte/app/MainActivity.java'), /registerPlugin\(TwilyteWidgetPlugin\.class\);[\s\S]*super\.onCreate/);
  for (const f of ['App/App.entitlements', 'TwilyteWidget/TwilyteWidget.entitlements', 'TwilyteWidget/WidgetShared.swift']) assert.ok(read('native/ios/App/' + f).includes('group.info.twilyte.app'), f);
  for (const c of ['Next', 'Nights']) assert.ok(read('native/android/app/src/main/AndroidManifest.xml').includes(`.TwilyteWidgets$${c}"`), c);
  // Written by the page only in the apps, never for the stand-in place.
  const rt = declSource('RealtimeTwilight');
  assert.ok(!/nativeWidget/.test(rt), 'not one tab’s work');
  const feed = declSource('WidgetFeed');
  assert.match(feed, /const loc = savedPlace\(\)/);
  assert.match(feed, /\[h24, locked, tick\]/);
  assert.match(declSource('TwilightApp'), /createElement\(WidgetFeed\)/);
  for (const f of ['native/ios/App/TwilyteWidget/TwilyteWidget.swift', 'native/android/app/src/main/java/info/twilyte/app/TwilyteWidgets.java']) assert.ok(read(f).includes('twilyte://pro'), f + ' opens the Pro sheet when locked');
});
