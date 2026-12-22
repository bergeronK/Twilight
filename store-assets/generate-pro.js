#!/usr/bin/env node
'use strict';
/*
 * The pictures Twilyte Pro's launch needs (docs/pro-marketing-plan.md), into
 * store-assets/ios-pro/:
 *   - three screenshots a size, captioned as Pro (App Review 2.3.2);
 *   - iap-1024.png, the promoted purchase's own picture;
 *   - event-*-card.png (1920 x 1080) and event-*-detail.png (1080 x 1920)
 *     for App Store in-app events. Apple asks for no words or logos in them
 *     and lays its own words over the foot.
 *
 * Usage: node store-assets/generate-pro.js [serverUrl] [shots|art] [--only=nights]
 * Not generate.js's set: that one clears ios/ and holds 1.0's five.
 */
const path = require('path'), fs = require('fs'), os = require('os');
const { capture, frame, SERVER, sets } = require('./generate.js');
let chromium;
try { ({ chromium } = require('playwright')); }
catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const OUT = path.join(__dirname, 'ios-pro');

// The evening of 1 April 2027, before International Dark Sky Week: a new
// Moon coming, the Milky Way back in the small hours.
const AT = new Date('2027-04-02T03:15:00Z');
const PRO = { saved: [
  { lat: 37.2982, lon: -113.0263, name: 'Zion, UT', tz: 'America/Denver' },
  { lat: 36.2414, lon: -116.8258, name: 'Death Valley, CA', tz: 'America/Los_Angeles' },
] };
// Puts a heading just under the fixed header, so the part it names fills
// the screen.
const to = (re, more) => async page => {
  const h = page.locator('h2, h3').filter({ hasText: re }).first();
  await h.waitFor({ timeout: 8000 });
  if (more) await more(page);
  await h.evaluate(el => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - document.querySelector('header').offsetHeight - 22));
  await page.waitForTimeout(700);
};
const SHOTS = [
  { name: 'nights', tab: 'console', after: to(/nights ahead/i), head: 'Pick the night.<br>And the place.', sub: 'Cloud and Moon, with Twilyte Pro' },
  { name: 'month', tab: 'ephemeris', after: to(/plan the month/i), head: 'The month’s<br>darkest nights', sub: 'Plan the month with Twilyte Pro' },
  { name: 'target', tab: 'stars', after: to(/plan a night/i), head: 'Mars, a galaxy,<br>the Milky Way: when', sub: 'Plan a night with Twilyte Pro' },
];

/* The app's own painting for a real place and moment, at any size: the
   first-run welcome covers the screen with it, so this opens that, leaves out
   its words and the painting's own lettering, and takes the picture. */
async function paint(browser, w, h, k, at, over, file, tall = 1.42) {
  // The welcome puts its horizon 56% down and words on the ground below;
  // here the ground is only a strip, so the view is taller than the picture.
  const ctx = await browser.newContext({ viewport: { width: w / k, height: Math.round(h / k * tall) }, deviceScaleFactor: k, timezoneId: 'America/Phoenix', reducedMotion: 'reduce', serviceWorkers: 'block' });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.Capacitor = { getPlatform: () => 'ios', Plugins: {} };
    CanvasRenderingContext2D.prototype.fillText = CanvasRenderingContext2D.prototype.strokeText = () => {};
    // The compass points' ticks go with their letters: 1 px wide, a few tall.
    const fr = CanvasRenderingContext2D.prototype.fillRect;
    CanvasRenderingContext2D.prototype.fillRect = function (x, y, a, b) { if (!(a <= 1.5 && b > 2 && b < 14)) fr.call(this, x, y, a, b); };
    localStorage.setItem('tw_loc', JSON.stringify({ lat: 36.0544, lon: -112.1401, name: 'Grand Canyon, AZ', tz: 'America/Phoenix' }));
  });
  await page.clock.install({ time: new Date(at) });
  await page.goto(`${SERVER}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.locator('[role=dialog] canvas').waitFor();
  await page.addStyleTag({ content: '[role=dialog] > :not(canvas){display:none !important} [role=dialog] canvas{animation:none !important}' });
  await page.clock.runFor(2000); await page.waitForTimeout(500);
  if (over) await page.evaluate(svg => {
    const d = document.createElement('div');
    d.innerHTML = svg; d.style.cssText = 'position:fixed;inset:0;z-index:2000';
    document.body.appendChild(d);
  }, over);
  await page.screenshot({ path: path.join(OUT, file), clip: { x: 0, y: 0, width: w / k, height: h / k } });
  await ctx.close();
  console.log(file);
}
/* A week of Moons over the dusk, the new one ringed as the night to go: what
   Pro does, without a word. The lower left stays clear, where the App Store
   puts the app's icon. */
function moonsArc() {
  const { extract } = require('../scripts/test/extract.js');
  const { moonPhasePath } = extract(['moonPhasePath']);
  const r = 27, lit = [-0.62, -0.4, -0.16, 0, 0.16, 0.4, 0.62];
  return '<svg width="512" height="512" viewBox="0 0 512 512">' + lit.map((l, i) => {
    const x = 256 + (i - 3) * 66, y = 128 + (i - 3) * (i - 3) * 8;
    return `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#171d33"/>` +
      (l ? `<path d="${moonPhasePath(Math.abs(l), r)}" fill="#f2ead8"${l < 0 ? ' transform="scale(-1 1)"' : ''}/>` : `<circle r="${r + 8}" fill="#171d33" stroke="#e8b563" stroke-width="4"/>`) + '</g>';
  }).join('') + '</svg>';
}
// Each moment is real: Pro's own card is the thin Moon in the west at dusk
// on 10 April 2027; dark skies, the stars coming out at the new Moon, four
// evenings before.
const ART = [
  ['event-plan', '2027-04-11T02:24:00Z'],
  ['event-dark', '2027-04-07T02:50:00Z'],
];
module.exports = { AT, PRO, SHOTS, OUT };

if (require.main === module) (async () => {
  const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
  const what = process.argv.slice(2).find(a => a === 'shots' || a === 'art');
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  if (what !== 'art') {
    const RAW = fs.mkdtempSync(path.join(os.tmpdir(), 'twilyte-pro-'));
    for (const [prefix, d] of Object.entries(sets)) for (const [i, sh] of SHOTS.entries()) {
      if (only && sh.name !== only) continue;
      const file = `${prefix}-pro-0${i + 1}-${sh.name}.png`;
      await capture(browser, sh.tab, path.join(RAW, file), sh.after, d, AT, PRO);
      await frame(browser, path.join(RAW, file), path.join(OUT, file), d, sh.head, sh.sub);
    }
  }
  if (what !== 'shots') {
    for (const [name, at] of ART) {
      await paint(browser, 1920, 1080, 2, at, null, name + '-card.png');
      await paint(browser, 1080, 1920, 2, at, null, name + '-detail.png');
    }
    await paint(browser, 1024, 1024, 2, '2027-04-07T02:20:00Z', moonsArc(), 'iap-1024.png', 1.6);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
