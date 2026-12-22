'use strict';
/*
 * /guides/: the website plan's Phase 2 (2026-12-07). Each guide answers a
 * question people search for, in Twilyte's voice, and ends in the app on the
 * reader's own place. Facts here are checked against the app's own maths or
 * named sources; keep off anything the launch kit says not to promise.
 * scripts/generate-site-pages.js renders these with the shared header and
 * footer.
 *
 * Numbers that come from the app's maths are worked out here with it
 * (photoWindows for golden and blue hour, the meteor showers via
 * scripts/site/sky.js), so a guide and the app can't disagree. The meteor
 * guide's year is fixed: make next year's as a new guide each December.
 */
const { extract } = require('../test/extract.js');
const sky = require('./sky.js');

const METEOR_YEAR = 2027;
// Where each shower is best seen from: its radiant's declination decides
// it, and for the Eta Aquariids the short time the radiant is up before
// dawn in the north. Every shower in the app's METEOR_SHOWERS has one.
const BEST_FROM = {
  'Quadrantids': 'North',
  'Lyrids': 'North',
  'Eta Aquariids': 'South and tropics',
  'Southern Delta Aquariids': 'South and tropics',
  'Perseids': 'North',
  'Orionids': 'Both',
  'Leonids': 'Both',
  'Geminids': 'North, and the south later at night',
  'Ursids': 'Far north only',
};

// Golden and blue hour, in minutes, for an evening: the app's own windows.
const GOLDEN_PLACES = [
  ['The equator (Singapore, Quito)', 0],
  ['30° north (Cairo, New Orleans)', 30],
  ['40° north (Madrid, New York)', 40],
  ['51.5° north (London)', 51.5],
  ['60° north (Oslo, Helsinki)', 60],
];
const GOLDEN_DATES = [['March equinox', 3, 20], ['June solstice', 6, 21], ['December solstice', 12, 21]];
function photoMinutes(year = METEOR_YEAR) {
  const m = extract(['photoWindows', 'solarParams', 'rad', 'RAD', 'deg', 'sunEvent', 'eventUTC', 'refineCrossing',
    'sunAltitude', 'sunHcZn', 'sunRaDec', 'D2R']);
  const len = w => (w ? Math.round(w[1] - w[0]) : null);
  return GOLDEN_PLACES.map(([label, lat]) => ({
    label, lat,
    days: GOLDEN_DATES.map(([, mo, d]) => {
      const w = m.photoWindows(lat, 0, m.solarParams(year, mo, d));
      return { golden: len(w.eveningGolden), blue: len(w.eveningBlue) };
    }),
  }));
}
// One table per kind of hour: places down the side, the three dates across.
const minutesTable = (rows, key) => `<div class="table-scroll"><table class="data">
  <thead><tr><th scope="col">Where</th>${GOLDEN_DATES.map(([n]) => `<th scope="col">${n}</th>`).join('')}</tr></thead>
  <tbody>
${rows.map(r => `    <tr><th scope="row">${r.label}</th>${r.days.map(d => `<td>${d[key]} min</td>`).join('')}</tr>`).join('\n')}
  </tbody>
</table></div>`;

module.exports = function guides({ store, playBtn = () => '' }) {
  const appCta = (href, label, campaign, more = '') => `<section class="block">
  <h2>See it for where you are</h2>
  <div class="actions"><a class="btn primary" href="${href}">${label}</a><a class="btn" href="${store(campaign)}">Get the iPhone app</a>${playBtn(campaign)}</div>
  <p class="fine">Twilyte is free, with no account and no ads. It runs in any browser, and on iPhone and iPad from the App Store.</p>${more}
</section>`;

  const TWILIGHT = {
    slug: 'guides/twilight', current: 'guides', ogType: 'article',
    title: 'Civil, nautical and astronomical twilight, explained',
    description: 'Sunset isn’t when it gets dark. The three stages of twilight, what you can see in each, and why they last longer in some places than others.',
    summary: 'The three stages between sunset and night, what you can see in each, and why they last longer in some places than others.',
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>Civil, nautical and astronomical twilight</h1>
<p class="lede">Sunset isn’t when it gets dark. The sky fades in three stages, named for what you can still do in each, and together they last longer than most people expect.</p>

<h2>What twilight is</h2>
<p>After the Sun sets it still lights the air high above you, and that light, scattered back down, is twilight. It fades as the Sun sinks further below the horizon. So twilight is measured by how far below the horizon the Sun is, not by the clock, which is why it lasts longer in some places and seasons than in others.</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th scope="col">Stage</th><th scope="col">The Sun</th><th scope="col">What you see</th></tr></thead>
  <tbody>
    <tr><th scope="row">Civil twilight</th><td>0° to 6° below the horizon</td><td>Light enough to be outside without a lamp. The brightest planets come out, and the first stars near its end.</td></tr>
    <tr><th scope="row">Nautical twilight</th><td>6° to 12° below</td><td>The brighter stars are out while the horizon can still be seen: the time sailors measure stars with a sextant.</td></tr>
    <tr><th scope="row">Astronomical twilight</th><td>12° to 18° below</td><td>The sky looks dark to most people, but a faint glow still hides the faintest stars and the detail in the Milky Way.</td></tr>
    <tr><th scope="row">Night</th><td>More than 18° below</td><td>As dark as your sky gets. What you see now depends on light pollution and the Moon.</td></tr>
  </tbody>
</table></div>
<p>Sunset itself is the moment the top edge of the Sun drops below the horizon, allowing for the air bending its light. In the morning it all runs the other way: astronomical dawn, nautical dawn, civil dawn, then sunrise.</p>

<h2>How long each stage lasts</h2>
<p>Near the equator the Sun drops almost straight down, and each stage takes about 20 to 25 minutes. Further from the equator it sets at a slant, so each takes longer: half an hour or more at middle latitudes, and longer still in summer.</p>
<p>Far enough north, around the June solstice, the Sun never gets low enough for night at all. North of about 48.5° (London, Paris, Vancouver) astronomical twilight lasts all night for a few weeks; north of about 54.5° (Edinburgh, Copenhagen) nautical twilight does; and north of about 60.5° (Reykjavik) the sky never leaves civil twilight. The same happens in the far south around the December solstice.</p>

<h2>Which one matters to you</h2>
<ul>
  <li><strong>Stargazing:</strong> the Moon and the bright planets are fine in nautical twilight, but for the Milky Way, galaxies and faint meteors, wait for the end of astronomical twilight.</li>
  <li><strong>Photography:</strong> the blue hour falls in civil and early nautical twilight, when the sky is a deep, even blue and city lights are on.</li>
  <li><strong>Navigation:</strong> nautical twilight, when stars and the horizon can be seen together.</li>
  <li><strong>Getting home before dark:</strong> civil twilight is the practical one. After it ends you’ll want a light.</li>
</ul>

${appCta('/?tab=ephemeris', 'Open today’s twilight in Twilyte', 'guide-twilight',
  '\n  <p class="fine">Twilyte’s Ephemeris shows every stage for your place, with the Sun’s path and the golden and blue hours. Or see <a href="/twilight-times/">twilight times for 129 cities</a>.</p>')}
</main>`,
  };

  const BORTLE = {
    slug: 'guides/bortle-scale', current: 'guides', ogType: 'article',
    title: 'The Bortle scale, and how to find your sky’s class',
    description: 'The nine classes of night sky from the darkest sites to city centres, what you can see in each, and how to find and check yours.',
    summary: 'The nine classes of night sky, from the darkest places on Earth to city centres, and how to find and check yours.',
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>The Bortle scale, and how to find yours</h1>
<p class="lede">How many stars you see depends less on your eyes than on your sky. The Bortle scale puts a number on it, from 1 for the darkest skies on Earth to 9 for a city centre.</p>

<h2>Where it comes from</h2>
<p>John E. Bortle, an American amateur astronomer, published the scale in <em>Sky &amp; Telescope</em> in 2001. Each of its nine classes describes a moonless night after twilight has ended: how much of the Milky Way shows, how faint a star you can make out, and how much the sky itself glows.</p>
<div class="table-scroll"><table class="data">
  <thead><tr><th scope="col">Class</th><th scope="col">Sky</th><th scope="col">Faintest star to the eye</th></tr></thead>
  <tbody>
    <tr><th scope="row">1</th><td>Excellent dark-sky site</td><td>Magnitude 7.6 to 8.0</td></tr>
    <tr><th scope="row">2</th><td>Typical truly dark site</td><td>7.1 to 7.5</td></tr>
    <tr><th scope="row">3</th><td>Rural sky</td><td>6.6 to 7.0</td></tr>
    <tr><th scope="row">4</th><td>Rural and suburban transition</td><td>6.1 to 6.5</td></tr>
    <tr><th scope="row">5</th><td>Suburban sky</td><td>5.6 to 6.0</td></tr>
    <tr><th scope="row">6</th><td>Bright suburban sky</td><td>5.1 to 5.5</td></tr>
    <tr><th scope="row">7</th><td>Suburban and urban transition</td><td>4.6 to 5.0</td></tr>
    <tr><th scope="row">8</th><td>City sky</td><td>4.1 to 4.5</td></tr>
    <tr><th scope="row">9</th><td>Inner-city sky</td><td>4.0 at best</td></tr>
  </tbody>
</table></div>
<p class="fine">A higher magnitude is a fainter star. Each step of one magnitude is about two and a half times fainter.</p>

<h2>What you see in each</h2>
<ul>
  <li><strong>Classes 1 to 3:</strong> the Milky Way is plain at a glance, with dark lanes and bright clouds in it. On the darkest nights a faint cone of zodiacal light rises from the west after dusk or the east before dawn.</li>
  <li><strong>Classes 4 and 5:</strong> the Milky Way is still there overhead but washed out towards the horizon, where nearby towns raise domes of light.</li>
  <li><strong>Classes 6 and 7:</strong> the Milky Way is faint or gone, and the whole sky has a grey glow.</li>
  <li><strong>Classes 8 and 9:</strong> only the brightest stars, the planets and the Moon. The sky is grey or orange even overhead.</li>
</ul>
<p>The Milky Way is hidden from about a third of humanity, including around 60% of Europeans and nearly 80% of North Americans, according to the 2016 world atlas of artificial sky brightness.</p>

<h2>How Twilyte finds yours</h2>
<p>Twilyte works out your class from NASA’s Black Marble, the VIIRS satellite’s yearly map of light at night. It spreads each town’s light across the sky the way the air scatters it, so a dark park beside a city still gets the city’s glow, and turns the result into a Bortle class for exactly where you are. In the iPhone app the map comes with the app, so it works offline.</p>
<p>It’s an estimate. A hill between you and a town, or one bright light nearby, can make your spot better or worse than the map says, so it’s worth checking for yourself.</p>

<h2>Check it yourself</h2>
<p>Pick a moonless night, wait for the end of astronomical twilight, and give your eyes 20 minutes away from lights. A red light keeps your night vision, and Twilyte has a red light mode. Then, in the northern hemisphere, find the Little Dipper around the North Star:</p>
<ul>
  <li>If you can see only the North Star and the two bright stars at the end of the bowl, your sky is a city sky: class 8 or 9.</li>
  <li>If you can see all seven stars, it’s class 7 or darker.</li>
  <li>If the Milky Way is plain overhead without searching for it, it’s about class 4 or darker.</li>
</ul>
<p>Further south, where the Little Dipper doesn’t rise, the Milky Way test works on its own.</p>

<h2>Making the most of your sky</h2>
<ul>
  <li>Moonlight brightens even the darkest sky. For faint things, plan around the new Moon; Twilyte shows when the Moon is up.</li>
  <li>Wait for night, not sunset: the sky keeps darkening until astronomical twilight ends.</li>
  <li>A short drive can take you several classes darker. Look up a place nearby in Twilyte to see its class before you go.</li>
</ul>

${appCta('/', 'See your sky’s class in Twilyte', 'guide-bortle')}
</main>`,
  };

  const rows = photoMinutes();
  const GOLDEN = {
    slug: 'guides/golden-hour', current: 'guides', ogType: 'article',
    title: 'Golden hour and blue hour: when they are, and why',
    description: 'When golden hour and blue hour fall, how long they really last where you are, and why the light turns warm and then deep blue.',
    summary: 'When the light turns warm and then deep blue, how long each lasts where you are, and why.',
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>Golden hour and blue hour</h1>
<p class="lede">Photographers chase two short spells of light each side of the night: the warm, low light around sunset and sunrise, and the deep, even blue just after and before. Both are set by how high the Sun is, not by the clock.</p>

<h2>What they are</h2>
<ul>
  <li><strong>Golden hour</strong> is the Sun from 6° above the horizon to 4° below. The light is low and warm, shadows are long and soft, and faces and buildings glow.</li>
  <li><strong>Blue hour</strong> follows it, with the Sun from 4° to 6° below. There’s no direct sunlight, only the sky’s, which is a deep, even blue, and city lights are on.</li>
</ul>
<p>In the morning it runs the other way: blue hour, then golden hour, then the Sun climbs out of it. Definitions vary a little; these are the common ones, and the ones Twilyte uses. Some photographers count all of civil twilight (to 6° below) as blue hour, or go on to 8° below.</p>

<h2>Why the light changes colour</h2>
<p>Low sunlight crosses far more air to reach you than light from high in the sky. Air scatters blue light most, so by the time the low Sun’s light arrives much of the blue has gone, leaving it yellow, orange and red. Once the Sun is below the horizon, the light you see has been scattered down from high in the sky, and ozone up there soaks up some of the remaining reds and oranges, which deepens the blue.</p>

<h2>How long they really last</h2>
<p>“Hour” is a figure of speech. Near the equator the Sun drops steeply and golden hour is over in about 40 minutes, and blue hour in under ten; further from the equator it sets at a slant and both last longer. Here are the evening lengths, worked out with Twilyte’s own maths (the morning ones match).</p>
<h3>Golden hour</h3>
${minutesTable(rows, 'golden')}
<h3>Blue hour</h3>
${minutesTable(rows, 'blue')}
<p class="fine">South of the equator, swap June and December. In the far north around midsummer the Sun can stay in golden light for hours, or never get low enough for blue hour at all.</p>

<h2>Making the most of them</h2>
<ul>
  <li>Be set up before the Sun reaches 6°, about half an hour to an hour before sunset at middle latitudes. Golden hour carries on for a while after sunset.</li>
  <li>Don’t pack up at sunset. High, thin cloud often lights up red and pink after the Sun has gone, and blue hour comes next.</li>
  <li>For blue hour, look for lights: streets, windows and bridges balance the sky only in those few minutes.</li>
  <li>Turn away from the Sun too: the light it throws on things behind you is often the best of the evening.</li>
</ul>

${appCta('/?tab=ephemeris', 'See today’s golden and blue hours', 'guide-golden-hour',
  '\n  <p class="fine">Twilyte’s Ephemeris gives both, morning and evening, for any day and place. For the stages of twilight around them, see <a href="/guides/twilight/">civil, nautical and astronomical twilight</a>.</p>')}
</main>`,
  };

  const MILKY_WAY = {
    slug: 'guides/milky-way', current: 'guides', ogType: 'article',
    title: 'When is it dark enough to see the Milky Way?',
    description: 'The darkness, the time of year, the Moon and the sky you need to see the Milky Way, and where to look for its bright centre.',
    summary: 'The darkness, time of year, Moon and sky you need, and where to look for its bright centre.',
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>When is it dark enough to see the Milky Way?</h1>
<p class="lede">The Milky Way is up on every clear night, somewhere in the sky. Whether you see it comes down to four things: how dark the twilight has got, how dark your sky is, the Moon, and the time of year.</p>

<h2>1. Wait for the end of twilight</h2>
<p>The Milky Way is faint, and any twilight glow hides it. It starts to show as astronomical twilight ends, with the Sun 18° below the horizon, which is an hour and a half to two hours after sunset at middle latitudes. Its brightest parts can show a little before that.</p>
<p>North of about 48.5°, around the June solstice, the Sun never gets that low, and the sky never gets fully dark (see <a href="/guides/twilight/">the three stages of twilight</a>). In London, Paris or Vancouver, the darkest summer nights are a few weeks either side of it.</p>

<h2>2. A dark enough sky</h2>
<p>Light pollution matters more than anything else. On the <a href="/guides/bortle-scale/">Bortle scale</a>:</p>
<ul>
  <li><strong>Class 1 to 3:</strong> it’s plain at a glance, with dark lanes and bright clouds in it.</li>
  <li><strong>Class 4:</strong> visible but plain, with domes of light over nearby towns.</li>
  <li><strong>Class 5:</strong> faint, and washed out towards the horizon.</li>
  <li><strong>Class 6:</strong> only overhead, if at all. From 7 up it’s gone.</li>
</ul>
<p>A drive of half an hour away from a city can take you several classes darker. Then give your eyes 20 minutes away from lights; a red light keeps your night vision.</p>

<h2>3. No bright Moon</h2>
<p>Moonlight brightens the whole sky. A Moon more than about half lit hides the Milky Way even from a dark site, so plan for the week or so around new Moon, or for the hours when the Moon is below the horizon.</p>

<h2>4. The time of year, for its bright centre</h2>
<p>The brightest, richest part of the Milky Way is its centre, in Sagittarius and Scorpius, low in the south from the northern hemisphere. It’s the part in most photographs.</p>
<ul>
  <li><strong>From northern middle latitudes</strong> it’s up at night from about March, before dawn, to October, in the early evening. The best months are June to August, when it’s up from nightfall. It’s highest around midnight in mid-June, and about two hours earlier each month after (an hour later where clocks are on summer time).</li>
  <li><strong>How high it gets</strong> depends on how far north you are: about 30° above the horizon at 30° north, 20° at 40° north, and barely 10° at 50° north, where it skims the treetops.</li>
  <li><strong>From the southern hemisphere</strong> it climbs high, and passes nearly overhead from around 30° south, in the southern winter.</li>
</ul>
<p>The rest of the Milky Way is there all year. On northern winter nights it’s a fainter band running high through Cassiopeia, Perseus and Auriga, and down past Orion.</p>

${appCta('/', 'See if tonight’s dark enough', 'guide-milky-way',
  '\n  <p class="fine">On nights when the Milky Way’s bright centre is up and the sky is dark enough, Twilyte says so under Worth a look tonight, with the time and the direction to look.</p>')}
</main>`,
  };

  const FINDING_STARS = {
    slug: 'guides/finding-stars', current: 'guides', ogType: 'article',
    title: 'Finding stars with your phone',
    description: 'How a phone works out what you’re pointing at, how to find a star, planet or constellation with it, and what to do when it doesn’t line up.',
    summary: 'How your phone knows where it’s pointing, how to find a star or planet with it, and what to do when it doesn’t line up.',
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>Finding stars with your phone</h1>
<p class="lede">Hold your phone up to the sky and it can name what you’re looking at. Here’s how that works, how to use it to find something, and how to put it right when the stars on screen sit beside the real ones.</p>

<h2>How it knows where you’re pointing</h2>
<p>Your phone has a compass, which finds north from the Earth’s magnetic field, and motion sensors that feel which way is down and how the phone is turning. Together they say which way the phone faces and how far up it’s tilted. Knowing your place and the time, the app works out where every star and planet is in your sky, and draws the ones in front of the phone.</p>

<h2>Finding something in Twilyte</h2>
<ol>
  <li>On the Stars tab, tap <strong>Open Sky View</strong> and hold the phone up. In a browser, allow motion and orientation when it asks.</li>
  <li>Tap <strong>Find</strong>. It lists only what’s up now and bright enough to see: the Moon, the planets, the brightest stars, and the constellations.</li>
  <li>Pick one, and follow the arrow until it sits in the ring on screen. It’s in front of you.</li>
</ol>
<p>Start with something bright: the Moon, Venus or Jupiter, then the brightest stars. In twilight only the brightest are out, and Find offers only what you can see at the time.</p>

<h2>When it doesn’t line up</h2>
<p>The compass is the weak link: metal and magnets pull it off, sometimes by tens of degrees.</p>
<ul>
  <li><strong>Calibrate the compass:</strong> wave the phone in a slow figure-8 for a few seconds, rotating your wrist as you go.</li>
  <li><strong>Move away from metal:</strong> cars, railings, a metal table and speakers all pull it off, and so does a case with a magnet in it.</li>
  <li><strong>Align on something you can see:</strong> in Find, pick the Moon or a bright star or planet, hold the phone so the real one sits in the ring, then tap <strong>Align</strong>. Everything else falls into place.</li>
</ul>
<p>More in <a href="/support#sky-view">Help</a>.</p>

<h2>Keep your night vision</h2>
<p>A bright screen undoes 20 minutes of your eyes adjusting to the dark in a second. Turn the brightness right down, and use a red light: Twilyte’s red light mode turns the whole app red.</p>

${appCta('/?tab=stars', 'Open the Stars tab', 'guide-finding-stars')}
</main>`,
  };

  const showers = sky.showersIn(METEOR_YEAR);
  const METEORS = {
    slug: `guides/meteor-showers-${METEOR_YEAR}`, current: 'guides', ogType: 'article',
    title: `Meteor showers in ${METEOR_YEAR}: dates, rates and the Moon`,
    description: `Every major meteor shower of ${METEOR_YEAR}: its peak night, how many meteors to expect, and what the Moon is doing.`,
    summary: `Every major shower of ${METEOR_YEAR}, its peak night, how many to expect, and what the Moon is doing.`,
    body: `<main class="wrap narrow article">
<p class="kicker"><a href="/guides/">Guides</a></p>
<h1>Meteor showers in ${METEOR_YEAR}</h1>
<p class="lede">The year’s major showers, with the night each one peaks and what the Moon is doing then. The dates and the Moon are worked out with Twilyte’s own maths, so they match the app.</p>

<div class="table-scroll"><table class="data">
  <thead><tr><th scope="col">Shower</th><th scope="col">Peak night</th><th scope="col">At best, an hour</th><th scope="col">The Moon</th><th scope="col">Best from</th></tr></thead>
  <tbody>
${showers.map(x => `    <tr><th scope="row">${x.name}</th><td>${sky.nightOf(x.peak).replace(` ${METEOR_YEAR}`, '')}</td><td>${x.zhr}</td><td>${sky.moonShort(x.moon)}</td><td>${BEST_FROM[x.name]}</td></tr>`).join('\n')}
  </tbody>
</table></div>
<p class="fine">Peak nights are named as observers name them: the evening date, then the morning’s. “At best” is the rate with the radiant overhead under a perfectly dark sky; you’ll see fewer, the more so the brighter your sky.</p>

<h2>The best chances this year</h2>
<ul>
  <li><strong>The Quadrantids</strong>, early January: a crescent Moon rises only in the small hours, so most of the night is dark. The peak is short, so the one night matters.</li>
  <li><strong>The Eta Aquariids</strong>, early May: a new Moon, and a good shower from the southern hemisphere and the tropics, in the hours before dawn.</li>
  <li><strong>The Perseids</strong>, mid-August: the Moon is bright through the evening and sets in the small hours, which leaves the last stretch before dawn, the best of it, dark.</li>
</ul>
<p>The Geminids, usually the year’s best, peak under a full Moon this year, and the Lyrids under a nearly full one: only the brightest meteors will show.</p>

<h2>How to watch</h2>
<p>Get away from lights, wait until twilight has ended, give your eyes 20 minutes, and look about halfway up, in any direction. For the next shower in detail, see <a href="/sky/">this season’s sky</a>.</p>

${appCta('/', 'See tonight’s sky in Twilyte', `guide-meteors-${METEOR_YEAR}`,
  '\n  <p class="fine">Twilyte shows when a shower is near its peak, and when the Moon is up, for wherever you are.</p>')}
</main>`,
  };

  const ARTICLES = [TWILIGHT, GOLDEN, BORTLE, MILKY_WAY, FINDING_STARS, METEORS];

  const HUB = {
    slug: 'guides', current: 'guides',
    title: 'Guides to twilight and the night sky · Twilyte',
    description: 'Plain answers about twilight, dark skies and stargazing, each with a way to see it for where you are in Twilyte.',
    body: `<main class="wrap narrow">
<p class="kicker">Guides</p>
<h1>Guides</h1>
<p class="lede">Plain answers about twilight and the night sky, each with a way to see it for where you are.</p>
<ul class="guide-list">
${ARTICLES.map(a => `  <li><a href="/${a.slug}/">${a.title.replace(/&/g, '&amp;')}</a><p>${a.summary}</p></li>`).join('\n')}
</ul>
<p class="fine">For the next meteor shower, see <a href="/sky/">this season’s sky</a>. For today’s dawn and dusk in a city, see <a href="/twilight-times/">twilight times by city</a>.</p>
</main>`,
  };

  return [HUB, ...ARTICLES];
};

module.exports.METEOR_YEAR = METEOR_YEAR;
module.exports.BEST_FROM = BEST_FROM;
module.exports.photoMinutes = photoMinutes;
module.exports.GOLDEN_PLACES = GOLDEN_PLACES;
