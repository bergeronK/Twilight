#!/usr/bin/env node
'use strict';
/*
 * The website's own pages: About, Download and Press (2026-12-07, the
 * website plan's Phase 1). twilyte.info/ stays the web app; these sit
 * beside it to explain Twilyte to someone deciding whether to get it.
 *
 * Built the way the city pages are (generate-city-pages.js): plain HTML,
 * each page with its own strict CSP and no inline script, so nothing here
 * touches index.html's five hashed scripts. One shared stylesheet,
 * assets/site.css, written here too so its Inter faces always carry
 * index.html's unicode ranges (a character outside the core range pulls the
 * 352 KB full font; see load.test.js).
 *
 * Every App Store link is a campaign link made from index.html's own
 * APP_STORE_ID and APP_STORE_PT, so the app and the site can't drift apart
 * and App Analytics counts each placement (`ct`) separately.
 *
 * Run from anywhere, after editing the copy below:
 *     node scripts/generate-site-pages.js
 * It rewrites about/, download/ and press/index.html and assets/site.css,
 * and adds the pages to sitemap.xml if they're missing. Idempotent.
 * The screenshots come from scripts/site-shots.py.
 */
const fs = require('fs');
const path = require('path');
const siteFont = require('./site/font.js');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://twilyte.info';
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

// ---- The App Store, from index.html -------------------------------------
function appStore(indexHtml) {
  const id = (indexHtml.match(/const APP_STORE_ID = "(\d+)";/) || [])[1];
  const pt = (indexHtml.match(/const APP_STORE_PT = "([^"]*)";/) || [])[1];
  if (!id || pt === undefined) throw new Error('APP_STORE_ID / APP_STORE_PT not found in index.html');
  return { id, pt };
}
// The same address appStoreUrl in index.html makes.
function storeUrl(store, campaign) {
  return 'https://apps.apple.com/app/apple-store/id' + store.id + '?' +
    (store.pt ? 'pt=' + encodeURIComponent(store.pt) + '&' : '') +
    'ct=' + encodeURIComponent(campaign) + '&mt=8';
}

// ---- Google Play (the website plan's Phase 3) -------------------------------
// Off until the Android app is live on Google Play. Then set live: true and
// run this script and scripts/generate-city-pages.js: About, Download, Press,
// the guides, /sky/, the changelog and the city pages gain Google Play links,
// and /download/ sends Android phones there. `referrer` carries the campaign
// to the Play Console's acquisition reports, as `ct` does to App Analytics.
const PLAY = { id: 'info.twilyte.app', live: false };

// Twilyte Pro. Set live to true and run this file on the day the version that
// sells it is out: About, Press and the "is it free?" answer then say what it
// costs and what it does. Until then the pages say nothing of it.
const PRO = { price: '$4.99', live: false };
function playUrl(play, campaign) {
  return 'https://play.google.com/store/apps/details?id=' + play.id + '&referrer=' +
    encodeURIComponent('utm_source=twilyte.info&utm_medium=web&utm_campaign=' + campaign);
}

// ---- Fonts: index.html's own faces, paths made relative to assets/ ----------
function fontFaces(indexHtml) {
  const inter = indexHtml.match(/@font-face\{font-family:'Inter';[^}]*\}/g) || [];
  const corm = indexHtml.match(/@font-face\{font-family:'Cormorant Garamond';font-style:normal;[^}]*\}/g) || [];
  if (inter.length !== 2 || corm.length !== 1) throw new Error('index.html font faces not as expected');
  // The site's own subset of Inter (scripts/site/font.js) in place of the
  // app's inter-latin; inter-var and Cormorant as the app has them.
  return [siteFont.face('fonts/'), inter[1], ...corm].map(f => f.replace(/url\(fonts\//g, 'url(../fonts/')).join('\n');
}

const CSS = `
/* The app's own night: warm near-black panels on the cool navy wash
   (PAGE_BG in index.html), Inter for everything, Cormorant only for the
   wordmark and the voice lines. Boxes only around what can be pressed. */
:root{--ink:#eae7e0;--ink-2:#c9c4b8;--ink-dim:#a09a8f;--ink-faint:#888174;--accent:#e5ba6e;--line:#211f1b;--surface:#14120f;}
*{box-sizing:border-box;}
html,body{margin:0;padding:0;}
body{min-height:100vh;background:#04050d radial-gradient(1200px 760px at 75% -10%,#1b2440 0%,#0a0e1e 45%,#04050d 100%) no-repeat;color:var(--ink);font-family:'Inter',system-ui,sans-serif;font-size:15px;line-height:1.6;-webkit-text-size-adjust:100%;}
a{color:var(--accent);}
a:focus-visible,summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:4px;}
.wrap{max-width:1040px;margin:0 auto;padding:0 max(20px,env(safe-area-inset-left));}
.narrow{max-width:680px;}
.site-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-top:18px;padding-bottom:18px;flex-wrap:wrap;}
.brand{display:inline-flex;align-items:center;gap:9px;font-family:'Cormorant Garamond',Georgia,serif;font-size:23px;font-weight:600;color:var(--ink);text-decoration:none;min-height:44px;}
.site-head nav{display:flex;align-items:center;gap:4px 18px;flex-wrap:wrap;font-size:14px;}
.site-head nav a{color:var(--ink-dim);text-decoration:none;display:inline-flex;align-items:center;min-height:44px;}
.site-head nav a[aria-current=page]{color:var(--ink);}
.site-head nav a.open{color:var(--accent);}
.kicker{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-faint);margin:0 0 8px;}
h1,h2{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;letter-spacing:-.01em;color:var(--ink);}
h1{font-size:clamp(38px,7vw,64px);line-height:1.02;margin:0 0 16px;}
h2{font-size:clamp(26px,4.2vw,36px);line-height:1.1;margin:0 0 12px;}
h3{font-size:15px;font-weight:600;margin:0 0 4px;color:var(--ink);}
p{margin:0 0 14px;color:var(--ink-2);}
.lede{font-size:17px;line-height:1.6;color:var(--ink-2);max-width:34em;}
.fine{font-size:13px;color:var(--ink-dim);}
.actions{display:flex;flex-wrap:wrap;gap:12px;margin:22px 0 14px;}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:12px 22px;border-radius:12px;border:1px solid rgba(210,160,77,.4);color:var(--accent);text-decoration:none;font-size:15px;font-weight:550;}
.btn.primary{background:#d2a04d;border-color:#d2a04d;color:#14120f;font-weight:650;}
.btn:hover{background:rgba(210,160,77,.1);}
.btn.primary:hover{background:#e5ba6e;}
.hero{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;padding:36px 0 56px;}
.shot{margin:0;justify-self:center;}
.shot img{display:block;width:100%;max-width:320px;height:auto;border-radius:28px;}
.feature{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;padding:52px 0;border-top:1px solid var(--line);}
.feature:nth-of-type(even) .shot{order:-1;}
.feature p{max-width:30em;}
.points{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);}
.points li{padding:16px 0;border-bottom:1px solid var(--line);}
.points p{margin:0;}
section.block{padding:52px 0;border-top:1px solid var(--line);}
details{border-bottom:1px solid var(--line);}
details summary{cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;padding:6px 0;font-weight:600;color:var(--ink);}
details summary::-webkit-details-marker{display:none;}
details summary::after{content:'+';color:var(--accent);font-weight:400;font-size:20px;}
details[open] summary::after{content:'\\2212';}
details > :not(summary){margin-top:0;}
.faq{border-top:1px solid var(--line);}
.closing{text-align:center;padding:64px 0;border-top:1px solid var(--line);}
.closing .actions{justify-content:center;}
.platforms{display:flex;flex-direction:column;border-top:1px solid var(--line);margin-top:28px;}
.platform{padding:26px 0;border-bottom:1px solid var(--line);}
.platform h2{font-size:28px;}
.is-android #android,.is-computer #computer{order:-1;}
.facts{margin:0;border-top:1px solid var(--line);}
.facts div{display:grid;grid-template-columns:9em 1fr;gap:16px;padding:12px 0;border-bottom:1px solid var(--line);}
.facts dt{color:var(--ink-dim);}
.facts dd{margin:0;color:var(--ink);}
.thumbs{display:grid;grid-template-columns:repeat(5,1fr);gap:12px;margin:18px 0 10px;padding:0;list-style:none;}
.thumbs a{display:block;font-size:12.5px;color:var(--ink-dim);text-decoration:none;}
.thumbs img{display:block;width:100%;height:auto;border-radius:12px;margin-bottom:6px;}
.kicker a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-height:44px;margin:-14px 0;}
.article h2{font-size:clamp(24px,3.6vw,30px);margin:40px 0 10px;}
.article h3{margin:22px 0 8px;}
.count{display:none;}
.article ul{margin:0 0 16px;padding-left:1.15em;color:var(--ink-2);}
.article li{margin:0 0 8px;}
.article strong{color:var(--ink);font-weight:600;}
.table-scroll{overflow-x:auto;margin:6px 0 18px;}
table.data{width:100%;border-collapse:collapse;font-size:14px;line-height:1.5;}
table.data th,table.data td{text-align:left;vertical-align:top;padding:11px 14px 11px 0;border-bottom:1px solid var(--line);}
table.data thead th{font-size:12px;font-weight:600;color:var(--ink-dim);}
table.data tbody th{font-weight:600;color:var(--ink);}
table.data td{color:var(--ink-2);}
.guide-list{list-style:none;margin:28px 0 20px;padding:0;border-top:1px solid var(--line);}
.guide-list li{padding:18px 0;border-bottom:1px solid var(--line);}
.guide-list a{font-family:'Cormorant Garamond',Georgia,serif;font-size:26px;font-weight:600;line-height:1.15;color:var(--ink);text-decoration:none;}
.guide-list a:hover{color:var(--accent);}
.guide-list p{margin:6px 0 0;}
.release{padding:28px 0 12px;border-top:1px solid var(--line);}
.release h2{margin-top:0;}
.site-foot{border-top:1px solid var(--line);margin-top:24px;padding-top:22px;padding-bottom:44px;font-size:13px;color:var(--ink-faint);}
.site-foot nav{display:flex;flex-wrap:wrap;gap:0 18px;margin-bottom:6px;}
.site-foot nav a{color:var(--ink-dim);display:inline-flex;align-items:center;min-height:44px;}
.site-foot p{color:var(--ink-faint);margin:0 0 6px;}
.site-foot p a{color:var(--ink-dim);}
@media (max-width:760px){
  .hero,.feature{grid-template-columns:1fr;gap:28px;}
  .feature:nth-of-type(even) .shot{order:0;}
  .hero{padding-top:12px;}
  .shot img{max-width:270px;}
  .thumbs{grid-template-columns:repeat(3,1fr);}
  .facts div{grid-template-columns:1fr;gap:2px;}
}
`;

// ---- Shared parts -----------------------------------------------------------
const STAR = '<svg width="15" height="15" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 0l1.7 5.3L14 7l-5.3 1.7L7 14 5.3 8.7 0 7l5.3-1.7z" fill="#d2a04d"/></svg>';
// Page views are counted by the visit counter Worker's /page (worker/README.md):
// a hidden image, so the pages still run no script for it. The Worker keeps
// only the page's name; privacy.html says so.
const COUNTER = 'https://twilight-counter.ken-b39.workers.dev';
const countImg = slug => `<img class="count" src="${COUNTER}/page?p=${slug}" alt="" width="1" height="1" />`;
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' " + COUNTER + "; font-src 'self'; connect-src 'none'; base-uri 'self'; form-action 'none'; object-src 'none'; upgrade-insecure-requests";

function header(current) {
  const item = (href, label, key) => `<a href="${href}"${key === current ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<header class="wrap site-head">
  <a class="brand" href="/" aria-label="Twilyte, open the app">${STAR}Twilyte</a>
  <nav aria-label="Site">${item('/about/', 'About', 'about')}${item('/download/', 'Download', 'download')}<a class="open" href="/">Open Twilyte</a></nav>
</header>`;
}

const FOOTER = `<footer class="wrap site-foot">
  <nav aria-label="More"><a href="/about/">About</a><a href="/download/">Download</a><a href="/guides/">Guides</a><a href="/press/">Press</a><a href="/twilight-times/">Twilight times</a><a href="/changelog/">What’s new</a><a href="/support">Help</a><a href="/privacy">Privacy</a></nav>
  <p>No account, no ads, no tracking. Questions: <a href="mailto:support@twilyte.info">support@twilyte.info</a></p>
</footer>`;

function shot(name, alt, eager) {
  return `<figure class="shot"><img src="/assets/shots/${name}-360.webp" srcset="/assets/shots/${name}-360.webp 360w, /assets/shots/${name}-640.webp 640w" sizes="(max-width: 760px) 270px, 320px" width="360" height="782" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}></figure>`;
}

function page({ slug, title, description, current, body, script, ogType }) {
  const url = SITE + '/' + (slug ? slug + '/' : '');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta http-equiv="Content-Security-Policy" content="${CSP}" />
<title>${title.replace(/&/g, '&amp;')}</title>
<meta name="description" content="${description}" />
<link rel="canonical" href="${url}" />
<meta name="theme-color" content="#0e0d0b" />
<meta property="og:type" content="${ogType || 'website'}" />
<meta property="og:site_name" content="Twilyte" />
<meta property="og:title" content="${title.replace(/&/g, '&amp;')}" />
<meta property="og:description" content="${description}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${SITE}/og-image.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="apple-itunes-app" content="app-id=${STORE.id}" />
<link rel="icon" type="image/png" sizes="64x64" href="/favicon-64.png" />
<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
<link rel="preload" href="/fonts/${siteFont.FILE}" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/assets/site.css" />
</head>
<body>
${header(current)}
${body}
${FOOTER}
${countImg(slug)}
${script ? `<script src="${script}" defer></script>\n` : ''}</body>
</html>
`;
}

// ---- The pages ----------------------------------------------------------------
const INDEX = read('index.html');
const STORE = appStore(INDEX);
const store = c => storeUrl(STORE, c).replace(/&/g, '&amp;');
const play = c => playUrl(PLAY, c).replace(/&/g, '&amp;');
// A Google Play button beside an App Store one, once Play is live.
const playBtn = (c, before = '') => PLAY.live ? `${before}<a class="btn" href="${play(c)}">Get it on Google Play</a>` : '';

const SKY = require('./site/sky.js')({ store, playBtn });

const ABOUT = {
  slug: 'about', current: 'about',
  title: 'About Twilyte: twilight times and tonight’s sky',
  description: 'Twilyte shows when it gets dark tonight, how dark your sky gets, and what’s worth going out for. For iPhone, iPad and any browser.',
  body: `<main class="wrap">
<section class="hero">
  <div>
    <p class="kicker">Twilight &amp; night sky</p>
    <h1>Your sky, right&nbsp;now.</h1>
    <p class="lede">When it gets dark tonight, how dark your sky gets, and what’s worth going outside for. Twilyte works it out on your phone, for where you’re standing.</p>
    <div class="actions">
      <a class="btn primary" href="${store('about-hero')}">Download on the App Store</a>${playBtn('about-hero', '\n      ')}
      <a class="btn" href="/">Open in your browser</a>
    </div>
    <p class="fine">${PLAY.live ? 'For iPhone, iPad and Android. On computers, Twilyte runs in your browser.' : 'For iPhone and iPad. On Android and computers, Twilyte runs in your browser.'}</p>
  </div>
  ${shot('golden-hour', 'The Console at golden hour: the sky painted in twilight colours over the Grand Canyon, the Moon and Saturn, and tonight’s dark hours.', true)}
</section>

<section class="feature">
  <div>
    <h2>Point your phone. Name the stars.</h2>
    <p>Hold your phone up and Sky View names the stars, planets and constellations it’s pointing at. Pick anything that’s up in Find, and Twilyte turns you toward it.</p>
  </div>
  ${shot('sky-view', 'Sky View guiding the phone to Orion, with the constellation drawn over the stars.')}
</section>

<section class="feature">
  <div>
    <h2>When it’s truly dark</h2>
    <p>Tonight’s dark hours, when the Moon is up, and how dark your sky gets: its Bortle class, from NASA’s satellite measurements of night lights.</p>
    <p>Up to three things worth a look tonight, from meteor showers to planets side by side.</p>
  </div>
  ${shot('tonight', 'The Console at night: the dark hours, the Moon, and a Bortle class for the sky.')}
</section>

<section class="feature">
  <div>
    <h2>Every stage of twilight</h2>
    <p>Civil, nautical and astronomical dawn and dusk, sunrise and sunset, golden and blue hour, for any date and any place, with a countdown to the next.</p>
    <p>Add tonight’s sunset to your calendar${PRO.live ? '' : ', or export a whole month'}.</p>
  </div>
  ${shot('ephemeris', 'The Ephemeris: the Sun’s height through the day and each stage of twilight.')}
</section>

<section class="feature">
  <div>
    <h2>The whole sky tonight</h2>
    <p>A chart of every bright star, planet and galaxy above the horizon, as it is now, and where Jupiter’s moons are.</p>
  </div>
  ${shot('whole-sky', 'The whole-sky chart with the stars, planets and constellations above the horizon.')}
</section>

<section class="block">
  <p class="kicker">This season’s sky</p>
  <h2>${SKY.teaser.replace(/\.$/, '')}</h2>
  <p><a href="/sky/">When to look, and what the Moon is doing</a></p>
</section>

${PRO.live ? `<section class="block" id="pro">
  <p class="kicker">Twilyte Pro</p>
  <h2>Plan the next clear, dark night</h2>
  <p>Everything for tonight, where you are, is free. Twilyte Pro is for planning ahead: one purchase, ${PRO.price} in the US, paid once. There’s no subscription.</p>
  <ul class="points">
    <li><h3>The nights ahead</h3><p>Up to ten nights scored for cloud and Moon, up to eight places side by side, and this week’s best night and place named.</p></li>
    <li><h3>Plan the month</h3><p>The darkest nights, the nights the Milky Way is up, and the evenings the Moon sits low in the twilight.</p></li>
    <li><h3>Plan a night</h3><p>A planet, a galaxy, a meteor shower or the Milky Way: when it’s highest tonight, and its best nights in the next two months.</p></li>
    <li><h3>Widgets</h3><p>The next twilight and the week’s nights, on your Home Screen.</p></li>
  </ul>
  <p class="fine">Also in Pro: moving Sky View a day either way, the month’s Moon calendar and export, and the navigator’s tools. If you had the app before Pro went on sale, it’s yours free.</p>
</section>

` : ''}<section class="block">
  <h2>Plain and private</h2>
  <ul class="points">
    <li><h3>No account, no ads, no tracking</h3><p>The astronomy runs on your phone. Your place is only sent out to fetch the cloud forecast.</p></li>
    <li><h3>Works without a signal</h3><p>Once Twilyte has loaded, the sky, the twilight times and Sky View need no connection.</p></li>
    <li><h3>Accurate</h3><p>Sunrise and sunset agree with professional astronomy software to within 23 seconds.</p></li>
    <li><h3>Kind to your eyes</h3><p>A red light mode keeps your night vision, and Twilyte works with VoiceOver and larger text.</p></li>
  </ul>
</section>

<section class="block">
  <details>
    <summary>For navigators</summary>
    <p>${PRO.live ? 'With Twilyte Pro, folded' : 'Folded'} away in the Stars tab: the navigation stars, the sextant window, sight reduction with a three-star fix, and Aim Assist to find a star in the sextant’s view.</p>
  </details>
</section>

<section class="block">
  <h2>Questions</h2>
  <div class="faq">
    <details><summary>Is Twilyte free?</summary><p>${PRO.live ? `Yes, with no ads and no subscription. In the iPhone and iPad app, everything for tonight is free, and <a href="#pro">Twilyte Pro</a>, for planning ahead, is one purchase of ${PRO.price} (prices vary by country). The website is free to use.` : 'Yes. The website and the iPhone and iPad app are free to use, with no ads.'}</p></details>
    <details><summary>Which devices does it run on?</summary><p>iPhone and iPad, from the App Store. Anything else, Android phones and Windows, Mac or Linux computers, runs it in a web browser at twilyte.info; on Android you can add it to the home screen and open it like an app.</p></details>
    <details><summary>Does it work offline?</summary><p>Once it has loaded, yes: the sky, the twilight times and Sky View work without a connection. The cloud forecast and place search need one.</p></details>
    <details><summary>What is twilight?</summary><p>The light left in the sky while the Sun is just below the horizon, morning and evening. It comes in three stages by how far down the Sun is: civil twilight to 6°, nautical to 12° and astronomical to 18°. After astronomical dusk the sky is fully dark. See the <a href="/twilight-times/">twilight times</a> for your city.</p></details>
    <details><summary>What does Twilyte collect?</summary><p>Nothing that identifies you. There’s no account and no analytics software. The <a href="/privacy">privacy policy</a> lists everything Twilyte does with data.</p></details>
  </div>
</section>

<section class="closing">
  <h2>Tonight’s sky is a tap away.</h2>
  <div class="actions">
    <a class="btn primary" href="${store('about-footer')}">Download on the App Store</a>${playBtn('about-footer', '\n    ')}
    <a class="btn" href="/">Open in your browser</a>
  </div>
</section>
</main>`,
};

const DOWNLOAD = {
  slug: 'download', current: 'download',
  title: PLAY.live ? 'Download Twilyte for iPhone, iPad, Android and the web' : 'Download Twilyte for iPhone, iPad and the web',
  description: PLAY.live
    ? 'Get Twilyte, the twilight and night sky app: from the App Store on iPhone and iPad, Google Play on Android, or in your browser.'
    : 'Get Twilyte, the twilight and night sky app: from the App Store on iPhone and iPad, or in your browser on Android and computers.',
  script: '/assets/download.js',
  body: `<main class="wrap narrow">
<p class="kicker">Download</p>
<h1>Get Twilyte</h1>
<p class="lede">Twilyte is an app for ${PLAY.live ? 'iPhone, iPad and Android' : 'iPhone and iPad'}, and the same app runs in any modern browser.</p>
<p class="fine" id="redirect-note" hidden>Taking you to the store…</p>
<div class="platforms">
  <section class="platform" id="ios">
    <h2>iPhone and iPad</h2>
    <p>From the App Store, with no account to make.</p>
    <a class="btn primary" data-store href="${store('download')}">Download on the App Store</a>
  </section>
  <section class="platform" id="android">
    <h2>Android</h2>
${PLAY.live ? `    <p>From Google Play, with no account to make.</p>
    <a class="btn primary" data-play href="${play('download')}">Get it on Google Play</a>` : `    <p>Twilyte isn’t on Google Play yet. It runs in Chrome: open it, then choose Install app or Add to Home screen from Chrome’s menu, and it opens like any other app.</p>
    <a class="btn" href="/">Open Twilyte</a>`}
  </section>
  <section class="platform" id="computer">
    <h2>Computer</h2>
    <p>Open it in your browser; there’s nothing to install. To get it on your phone, go to twilyte.info/download there.</p>
    <a class="btn" href="/">Open Twilyte</a>
  </section>
</div>
</main>`,
};

const SHOT_LIST = [
  ['golden-hour', 'Your sky, right now'], ['sky-view', 'Sky View'], ['tonight', 'When it’s truly dark'],
  ['ephemeris', 'Every stage of twilight'], ['whole-sky', 'The whole sky tonight'],
];
const PRESS = {
  slug: 'press', current: 'press',
  title: 'Twilyte press kit',
  description: 'About Twilyte, the twilight and night sky app for iPhone, iPad and the web: descriptions, facts, the icon and screenshots.',
  body: `<main class="wrap narrow">
<p class="kicker">Press</p>
<h1>Press kit</h1>
<p class="lede">What you need to write about Twilyte. Use any of it, and ask for anything else at <a href="mailto:support@twilyte.info">support@twilyte.info</a>.</p>

<section class="block">
  <h2>In one line</h2>
  <p>Twilyte shows when it gets dark tonight, how dark your sky gets, and what’s worth going outside for, worked out on your phone for where you stand.</p>
</section>

<section class="block">
  <h2>In a paragraph</h2>
  <p>Twilyte is a twilight and stargazing app for iPhone, iPad and the web. It paints the sky over you as it is right now, counts down to each stage of twilight, gives your sky’s Bortle class from NASA’s satellite measurements of night lights, and picks up to three things worth a look tonight. Sky View names the stars your phone points at, and a red light mode keeps your night vision. There’s no account, no ads and no tracking: the astronomy is worked out on the device, and its sunrise and sunset agree with professional astronomy software to within 23 seconds.</p>
</section>

${PRO.live ? `<section class="block">
  <h2>Twilyte Pro</h2>
  <p>Twilyte Pro answers the question before “what’s that star?”: which night, and where? It scores the nights ahead for cloud and Moon, compares up to eight places and names this week’s best, picks out the month’s darkest and Milky Way nights, finds the best nights for any planet, galaxy or meteor shower, and puts the next twilight on the Home Screen. It’s one purchase, paid once.</p>
</section>

` : ''}<section class="block">
  <h2>Facts</h2>
  <dl class="facts">
    <div><dt>Name</dt><dd>Twilyte (on the App Store: Twilyte: Twilight &amp; Night Sky)</dd></div>
    <div><dt>Platforms</dt><dd>${PLAY.live ? 'iPhone and iPad, from the App Store; Android, from Google Play; any modern browser, at twilyte.info' : 'iPhone and iPad, from the App Store; any modern browser, at twilyte.info'}</dd></div>
    <div><dt>Price</dt><dd>${PRO.live ? `Free, with no ads. Twilyte Pro is one purchase of ${PRO.price} in the US, with no subscription; people who had the app before Pro have it free` : 'Free'}</dd></div>
    <div><dt>Category</dt><dd>Reference</dd></div>
    <div><dt>Made by</dt><dd>An independent developer</dd></div>
    <div><dt>App Store</dt><dd><a href="${store('press')}">Twilyte on the App Store</a></dd></div>${PLAY.live ? `
    <div><dt>Google Play</dt><dd><a href="${play('press')}">Twilyte on Google Play</a></dd></div>` : ''}
    <div><dt>Contact</dt><dd><a href="mailto:support@twilyte.info">support@twilyte.info</a></dd></div>
  </dl>
</section>

<section class="block">
  <h2>Images</h2>
  <p>Screenshots from the iPhone app, 1260 × 2736 PNG. Select one to download it.</p>
  <ul class="thumbs">
${SHOT_LIST.map(([n, label], i) => `    <li><a href="/store-assets/ios/iphone-6.9-0${i + 1}-${n}.png" download><img src="/assets/shots/${n}-360.webp" width="360" height="782" alt="" loading="lazy">${label}</a></li>`).join('\n')}
  </ul>
${PRO.live ? `  <p>Twilyte Pro: <a href="/store-assets/ios-pro/iphone-6.9-pro-01-nights.png" download>the nights ahead</a> · <a href="/store-assets/ios-pro/iphone-6.9-pro-02-month.png" download>plan the month</a> · <a href="/store-assets/ios-pro/iphone-6.9-pro-03-target.png" download>plan a night</a></p>
` : ''}  <p><a href="/icon-512.png" download>App icon, 512 × 512 PNG</a> · <a href="/og-image.png" download>Social card, 1200 × 630 PNG</a></p>
</section>
</main>`,
};

const PAGES = [ABOUT, DOWNLOAD, PRESS, ...require('./site/guides.js')({ store, playBtn }), SKY.page,
  require('./site/changelog.js')({ store, playBtn })];

function render() {
  const out = { 'assets/site.css': '/* Written by scripts/generate-site-pages.js: edit there, not here. */\n' + fontFaces(INDEX) + '\n' + CSS.trimStart() };
  for (const p of PAGES) out[p.slug + '/index.html'] = page(p);
  return out;
}

const SITEMAP_ENTRIES = [['about/', '0.8'], ['download/', '0.5'], ['press/', '0.3'],
  ['guides/', '0.6'], ['guides/twilight/', '0.6'], ['guides/bortle-scale/', '0.6'], ['sky/', '0.6'], ['changelog/', '0.4'],
  ['guides/golden-hour/', '0.6'], ['guides/milky-way/', '0.6'], ['guides/finding-stars/', '0.6'], ['guides/meteor-showers-2027/', '0.6']];
function updateSitemap(xml, today) {
  for (const [p, priority] of SITEMAP_ENTRIES) {
    const loc = `<loc>${SITE}/${p}</loc>`;
    if (xml.includes(loc)) continue;
    const entry = `  <url>\n    ${loc}\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${priority}</priority>\n  </url>\n`;
    xml = xml.replace('</urlset>', entry + '</urlset>');
  }
  return xml;
}

module.exports = { COUNTER, render, updateSitemap, storeUrl, appStore, playUrl, PLAY, PRO, PAGES, SITEMAP_ENTRIES };

if (require.main === module) {
  for (const [f, text] of Object.entries(render())) {
    fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, f), text);
    console.log('wrote', f);
  }
  const sm = path.join(ROOT, 'sitemap.xml');
  const before = fs.readFileSync(sm, 'utf8');
  const after = updateSitemap(before, new Date().toISOString().slice(0, 10));
  if (after !== before) { fs.writeFileSync(sm, after); console.log('sitemap.xml: added the site pages'); }
}
