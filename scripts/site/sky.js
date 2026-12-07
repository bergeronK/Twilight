'use strict';
/*
 * /sky/: the next night worth going out for (the website plan's Phase 2,
 * 2026-12-07). One of the four big meteor showers, worked out with the app's
 * own maths (METEOR_SHOWERS, showerPeakMs, moonState in index.html), so the
 * page and the app always agree on the night and the Moon.
 *
 * AS_OF is the date the page is written for. Move it on after each peak
 * (four times a year) and run node scripts/generate-site-pages.js; the page
 * then names the next shower. It's fixed rather than today's date so the
 * generated page only changes when someone means it to.
 */
const { extract } = require('../test/extract.js');

const AS_OF = '2026-12-07';
const SHOWERS = ['Quadrantids', 'Lyrids', 'Perseids', 'Geminids'];

// What the numbers can't say, per shower. Radiant times are for northern
// middle latitudes, where most readers are.
const ABOUT = {
  Quadrantids: 'A short, sharp peak. For a few hours the Quadrantids can rival the Geminids, then they’re gone, so the night matters more than for any other shower. They come from the northern sky, near the handle of the Big Dipper, and are best in the hours before dawn. They’re seen well only from the northern hemisphere.',
  Lyrids: 'A modest shower, but one of the oldest on record, from the dust of Comet Thatcher. The meteors come from near Vega, which is high by the hours before dawn, the best time to look. Best from the northern hemisphere.',
  Perseids: 'The summer favourite, from the dust of Comet Swift–Tuttle, on warm nights in the northern hemisphere. The radiant in Perseus is low in the evening and climbs all night, so the hours before dawn are best, though long, grazing meteors can show early in the evening.',
  Geminids: 'The richest shower of the year: bright, slow meteors from the asteroid 3200 Phaethon. The radiant in Gemini is up by mid-evening, so you don’t have to wait for the small hours, though it’s highest around 2 a.m. Best from the northern hemisphere, and seen from the south later in the night.',
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function app() {
  return extract(['METEOR_SHOWERS', 'showerPeakMs', 'moonState', 'sunRaDec', 'D2R', 'R2D', 'jd', 'rev',
    'moonEcliptic', 'MOON_LR', 'MOON_B', 'sin', 'asin', 'atan2', 'gmst']);
}

// The night a peak falls in, as observers name it: a peak in the UT
// morning ends the night before; one in the afternoon or evening starts
// that night.
function nightOf(ms) {
  const d = new Date(ms);
  const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (d.getUTCHours() < 12 ? 1 : 0)));
  const second = new Date(first.getTime() + 86400000);
  const a = first.getUTCDate(), b = second.getUTCDate();
  if (first.getUTCMonth() === second.getUTCMonth()) return `${a}–${b} ${MONTHS[first.getUTCMonth()]} ${second.getUTCFullYear()}`;
  return `${a} ${MONTHS[first.getUTCMonth()]} – ${b} ${MONTHS[second.getUTCMonth()]} ${second.getUTCFullYear()}`;
}

// The Moon at the peak: which part of the night it leaves dark.
function moonCase(m) {
  const waxing = m.age < 14.77;
  if (m.illum < 0.08) return 'new';
  if (waxing && m.age <= 7.4) return 'sets-evening';
  if (waxing && m.age <= 11) return 'sets-midnight';
  if (!waxing && m.age >= 22.1) return 'rises-small-hours';
  if (!waxing && m.age >= 18.5) return 'rises-late';
  return 'up-all-night';
}
// The same, in words: how lit, and when it's out of the way.
function moonWords(m) {
  const pct = Math.round(m.illum * 100);
  return {
    'new': 'The Moon is new, so the sky is as dark as your place allows all night.',
    'sets-evening': `The Moon is a crescent, ${pct}% lit, and sets in the evening, leaving the rest of the night dark.`,
    'sets-midnight': `The Moon is ${pct}% lit and sets around midnight, so the hours before dawn are dark.`,
    'rises-small-hours': `The Moon is a crescent, ${pct}% lit, and rises only in the small hours, so the evening is dark.`,
    'rises-late': `The Moon is ${pct}% lit and rises late in the evening, so the early night is darkest.`,
    'up-all-night': `The Moon is ${pct}% lit and up most of the night, so only the brighter meteors will show.`,
  }[moonCase(m)];
}
// Shorter, for a table: when the night is dark.
function moonShort(m) {
  return {
    'new': 'New Moon: dark all night',
    'sets-evening': 'Thin crescent, sets early: dark after',
    'sets-midnight': 'Sets around midnight: dark before dawn',
    'rises-small-hours': 'Crescent rising late: dark till the small hours',
    'rises-late': 'Rises late evening: early night darkest',
    'up-all-night': 'Bright, up most of the night',
  }[moonCase(m)];
}

// Every shower the app knows, peaking in `year`, in date order.
function showersIn(year) {
  const m = app();
  return m.METEOR_SHOWERS.map(sh => {
    const peak = m.showerPeakMs(sh, Date.UTC(year, sh[1] - 1, Math.floor(sh[2])));
    return { name: sh[0], peak, zhr: sh[3], dec: sh[5], spread: sh[6], moon: m.moonState(new Date(peak), 45, 0) };
  }).sort((a, b) => a.peak - b.peak);
}

// The next of the four showers whose peak is no more than a day behind `asOf`.
function upcoming(asOf = AS_OF) {
  const m = app(), t0 = Date.parse(asOf + 'T12:00:00Z');
  const list = SHOWERS.map(name => {
    const sh = m.METEOR_SHOWERS.find(s => s[0] === name);
    let peak = m.showerPeakMs(sh, t0);
    if (peak < t0 - 86400000) peak = m.showerPeakMs(sh, peak + 300 * 86400000);
    return { name, sh, peak, zhr: sh[3], spread: sh[6], moon: m.moonState(new Date(peak), 45, 0) };
  }).sort((a, b) => a.peak - b.peak);
  return list;
}

module.exports = function sky({ store, playBtn = () => '' }) {
  const [next, after] = upcoming();
  const year = new Date(next.peak).getUTCFullYear();
  const night = nightOf(next.peak);
  const either = next.spread >= 1 ? 'The nights either side are worth a look too.' : 'The peak lasts only a few hours, so this one night is the one.';
  const page = {
    slug: 'sky', current: 'sky', ogType: 'article',
    title: `The ${next.name} ${year}: when to look, and the Moon`,
    description: `The ${next.name} peak on the night of ${night}. When to look, what the Moon is doing, and how many meteors to expect from your sky.`,
    body: `<main class="wrap narrow article">
<p class="kicker">This season’s sky</p>
<h1>The ${next.name}, ${night}</h1>
<p class="lede">${ABOUT[next.name]}</p>
<dl class="facts">
  <div><dt>Peak</dt><dd>The night of ${night}</dd></div>
  <div><dt>At best</dt><dd>About ${next.zhr} meteors an hour</dd></div>
  <div><dt>The Moon</dt><dd>${moonWords(next.moon)}</dd></div>
</dl>
<p>${either}</p>

<h2>How many you’ll see</h2>
<p>“About ${next.zhr} an hour” is the rate with the radiant overhead and a sky dark enough to show stars of magnitude 6.5. From a dark rural sky you may see most of them, from the suburbs perhaps a third, and from a town centre only the brightest few. Your sky’s Bortle class says which (see <a href="/guides/bortle-scale/">the Bortle scale</a>).</p>

<h2>How to watch</h2>
<ul>
  <li>Get away from lights, lie back, and look about halfway up, in any direction: meteors cross the whole sky, not just the radiant.</li>
  <li>Give your eyes 20 minutes to adjust, and keep your phone dim. Twilyte’s red light mode helps.</li>
  <li>Wait until twilight has ended. Twilyte counts down to it for your place.</li>
  <li>Dress warmly and give it an hour: meteors come in bursts and lulls.</li>
</ul>

<section class="block">
  <h2>See it from your place</h2>
  <div class="actions"><a class="btn primary" href="/">See tonight’s sky in Twilyte</a><a class="btn" href="${store('sky')}">Get the iPhone app</a>${playBtn('sky')}</div>
  <p class="fine">Twilyte shows when your sky gets dark, your Bortle class, and when the Moon is up, for wherever you are.</p>
  <p class="fine">Next: the ${after.name}, the night of ${nightOf(after.peak)}.</p>
</section>
</main>`,
  };
  // A line for the About page.
  const teaser = `The ${next.name} peak on the night of ${night}.`;
  return { page, teaser, next, after };
};

module.exports.upcoming = upcoming;
module.exports.nightOf = nightOf;
module.exports.moonWords = moonWords;
module.exports.moonCase = moonCase;
module.exports.moonShort = moonShort;
module.exports.showersIn = showersIn;
module.exports.AS_OF = AS_OF;
module.exports.SHOWERS = SHOWERS;
