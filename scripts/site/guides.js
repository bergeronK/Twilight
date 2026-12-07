'use strict';
/*
 * /guides/: the website plan's Phase 2 (2026-12-07). Each guide answers a
 * question people search for, in Twilyte's voice, and ends in the app on the
 * reader's own place. Facts here are checked against the app's own maths or
 * named sources; keep off anything the launch kit says not to promise.
 * scripts/generate-site-pages.js renders these with the shared header and
 * footer.
 */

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

  const ARTICLES = [TWILIGHT, BORTLE];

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
