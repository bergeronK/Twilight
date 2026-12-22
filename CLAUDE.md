# Twilyte — project memory

Single-file PWA for stargazing / celestial navigation, live at **twilyte.info**
(GitHub Pages, repo `bergeronK/twilight`).

**The app is called Twilyte** (owner decision, 2026-09-22), matching the
domain; it was "Twilight" until then. The rule when touching copy: **Twilyte
is the product, twilight is the sky.** The wordmark, titles, metadata, native
app names, privacy policy and any sentence where the app speaks as itself say
Twilyte. Civil/nautical/astronomical twilight, "Twilight Ephemeris", "A
Twilight Almanac", "Twilight Times in <city>" (the search phrase the city
pages exist for) and every almanac fact are about the phenomenon and stay.
Internal names (`RealtimeTwilight`, `TwilightBands`, `twilight-times/`
paths, `tw_*` keys, the `twilight-counter` Worker, `sw.js`'s cache name)
were deliberately left alone: users never see them, and renaming URLs or
storage keys would break links and saved settings. The GitHub repo is still
`bergeronK/Twilight`; renaming it is the owner's call (GitHub redirects the
old URL, and `/privacy.html` links to it). This file is read automatically at
the start of every Claude Code session in this repo — keep it current so a
fresh session (or a Cowork session) never has to re-derive project state.

## Start here: where things stand (2026-11-16)

- **Live: v170** on twilyte.info (`main` at the merge of #164). No open PRs.
  Tests: all pass but one known `todo` (the iOS heading at beta 135).
- **iOS 1.0 is live on the App Store (owner, 2026-12-22).** Build 3,
  approved by App Review 2026-11-16,
  manual release, App Store Connect app ID 6819388363. Ask whether
  the 27 EU countries are unticked (owner, 2026-12-22: the EU is left
  out, so no trader status). The Xcode project is at Build 3, so the next upload is 4 (and
  under 100 while the app sells nothing; see `monetization.test.js`).
- **The store listing for launch (2026-11-16)**: the store name is now
  **"Twilyte: Twilight & Night Sky"** (owner: twilight is morning and
  evening, so not "Sunset & Stargazing", tried first; the Home Screen name
  stays Twilyte), subtitle "Sunrise, sunset & stargazing", new keywords,
  and captioned screenshots, five per size (`docs/app-store-listing.md`).
  `docs/launch-kit.md` has the social posts, the Geminids promotional
  text and the featuring nomination. Ask
  whether they went into App Store Connect (likely by a developer reject
  and resubmit, if the approved version's fields were locked).
- **Android**: built, launched and checked in CI's emulator since v168;
  listing in `docs/play-store-listing.md`. Not on Play, never run on a
  real phone. **Play is on hold until iOS is launched and live** (owner,
  2026-11-16): don't raise it before then.
- **Waiting on the owner** (ask about these; don't re-ask the decisions
  listed under "Owner decisions made"):
  1. Untick the EU in Pricing and Availability; turn WeatherKit on for the
     App ID (`native/README.md`) before the first build with it.
  2. **The Open-Meteo email: drafted 2026-11-06, not sent** (owner,
     2026-11-16). It asks about commercial use, and must be settled before
     Pro goes on sale. Their answer decides between their paid API and
     Apple's WeatherKit. `docs/monetization.md`, step 0: WeatherKit's REST
     API has only total cloud, so on Android and the web the sunset and
     sunrise colour (`skyGlow`, which needs low, middle and high cloud)
     would be lost; its key would live in a Worker.
  3. Pro: **$4.99, one time (owner, 2026-12-05).** The free/Pro list
     was drawn up the same day at the owner's ask (`docs/monetization.md`,
     "What's free and what's Pro": the week planner, Sky View's time
     travel, the month's Moon calendar and export, the navigator's
     tools); it holds once merged. Still open: how Android treats early
     supporters (it can't tell them apart).
  4. Play (after iOS is live): a Console account, the upload key, a signed
     bundle, the closed test (12 testers for 14 days), a look on a real
     phone.
  5. iPhone checks still to do: a GPS fix in airplane mode, the painting's
     tilt. **Done on the owner's iPhone (2026-11-16):** Larger Text, and
     the countdown after the background.
  6. Deploy the alerts Worker (not yet); the old 1-year visitor hashes;
     the DNS move to Cloudflare (keep Microsoft's mail records).
- **Twilyte Pro is built and off (2026-12-22, PR #186).** Everything that
  sells is in the code behind the empty `RC_KEYS`: see "Twilyte Pro" under
  Architecture. Left for the owner: the key, the store product, Build 100,
  a sandbox purchase and the widgets on a real phone. `PRO.live` in
  `scripts/generate-site-pages.js` turns on the site's Pro words that day.
- **How Pro is to be sold: `docs/pro-marketing-plan.md`** (2026-12-22), its
  texts in `docs/pro-launch-copy.md` (limits held by
  `pro-launch-copy.test.js`), its pictures in `store-assets/ios-pro/`
  (`generate-pro.js`). **Owner's terms: no budget, launch when it's ready,
  no audience, little time, nothing under their own name.** It proposes a
  free 1.0.1 (Build 4) in January, Pro on 30 March 2027. **Asked and
  answered (owner, 2026-12-22):** WeatherKit on the iPhone instead of a monthly forecast bill (10 nights,
  not 14): **yes, built the same day**; tonight and tomorrow open before the
  lock: **yes, built**; their name: **out** of the copyright line and Help
  (keep it out of anything new); the EU: **left out**. Still open: the
  ratings prompt (not built).
- Possible next work, only when asked: a forecast Worker
  once Open-Meteo answers; **the 2025 light-pollution data, for 1.1**
  (owner, 2026-11-21). NASA published VNP46A4 2025 (Collection 2, `5200`)
  in March 2026; `lp/` is still 2024. The `EARTHDATA_TOKEN` secret expires
  2026-11-29, so it needs a new token first, then `YEAR` bumped in
  `light-pollution.yml` (about 40 Actions minutes, the download uncached).
  The apps carry `lp/`, so it reaches them only in a new build.
- **How the owner works:** concise replies. One PR per change, opened as a
  draft from the session's `claude/` branch; merged as a merge commit
  only when the owner says "merge", then the branch restarts from `main`.
  **Actions minutes are scarce** (ran out 2026-11-04): don't trigger
  workflows needlessly; the iOS and Android jobs run only on PRs that touch
  their files.

## What this app is

Three tabs, one `index.html`, no build step:
- **Console** — for the casual stargazer: the painted sky now, the verdict,
  tonight's timeline, how dark the place's sky is (its Bortle class), up to
  three things worth a look, the 7-night "Clear & Dark" Pro planner, the next twilight
  countdown and the almanac. (Decluttered 2026-09-25: see below.)
- **Ephemeris** — twilight times for any date/place, solar altitude chart,
  iCal/CSV export, upcoming sky events.
- **Stars** — Sky View, the whole-sky chart, Jupiter and Saturn, the space
  station, and one folded **"For navigators"**: the
  navigation stars, the 3-star fix, the sextant window, sight reduction and
  Aim Assist.

**The declutter (2026-09-25, owner-approved, one PR).** Each tab had grown
to ~4½ phone screens; Console 3,325 → 2,221 px and Stars 3,645 → 2,012 px
at 390 px wide. The rule it applied is the voice rule's: the casual
stargazer is the default, navigator material is kept whole but folded.
- Console: the faintest-star figure (limiting magnitude), "Above the
  horizon now", the twilight schedule and band notes, the Sun's height,
  horizon visible and the sextant window all left. The almanac shows only its
  button until tapped. Highlights: three at most, and no camera-only
  aurora.
- **Twilight today (2026-09-25, owner's ask: "the app is centered around
  twilight"):** the next stage and the day's times moved from the foot of
  the Console to right under the painting's facts, before the highlights
  (`HorizonHero`'s `twilight` prop). `TwilightToday` (hook-free): "Sunset at
  18:37" in the voice face, a ticking `cdHMS` countdown, then Dawn and Dusk
  columns (`twilightDay`, `TWILIGHT_WORDS`: Astronomical/Nautical/Civil dawn,
  Sunrise; Sunset, Civil/Nautical/Astronomical dusk; past ones dimmed,
  missing stages simply absent), and "The whole day on the Ephemeris"
  (`goTab`, a `tw:tab` event TwilightApp listens for). After the day's last
  stage it shows tomorrow's. The next stage is scanned 48 h ahead
  (`sunAhead`); the old midnight-to-midnight scan had none from
  astronomical dusk to midnight. `twilight-today.test.js`.
  **The Console ticks once a minute (2026-10-21, for the battery).** It
  re-rendered whole every second for the one line that shows seconds. Now
  `TwilightCountdown` (hooks; `TwilightToday` stays hook-free and renders
  it with `to` and `now`) keeps its own timer, set just after each whole
  second of the count, and stops at zero; `RealtimeTwilight` ticks just
  after each minute turns, on return to the tab, and 250 ms after the next
  stage (`nextStageAt`), so the countdown hands on, the headline moves and
  the day's times dim at once. A screen reader gets the count in words to
  the minute (`cdWords`, an sr-only span; the digits are aria-hidden, in no
  live region). Times are written with kept formatters: `dtf(locale,
  opts)` keeps one `Intl.DateTimeFormat` per locale, zone and options
  (bounded; a call with no zone named is made fresh, since the device's
  zone can change). `fmtT`, `dateKey`, `fmtDate`, `tzOffset`,
  `localMidnight` and `localDay` use it, so tests that extract them need
  `dtf` too. `battery.test.js`.
- **How dark the sky is, under tonight's ribbon (2026-09-29, owner: "the
  idea was to identify the location's Bortle number").** `HorizonHero`'s
  `darkness` prop, after the ribbon and its three facts and before the
  twilight section: `SkyDarkness` (hook-free) shows "5 of 9 on the Bortle
  scale", the word (`skyWord`: "Suburban sky"), what that sky shows on a
  clear, moonless night (`BORTLE_SEE`, from Bortle's own descriptions: the
  Milky Way casts shadows at 1, is gone from 7, only the brightest show at
  9), and "1 is the darkest sky on Earth, 9 an inner city" with where the
  class came from (estimated from the towns around, or set in settings).
  The estimate is only as good as `estimateBortle`'s town populations:
  Cherry Springs, a Bortle 2 park, comes out 4. The Console now asks the
  satellite tiles first (2 there; see "Light pollution from satellite
  night lights") and the towns only where the tiles can't say. The spot
  went through the
  0-100 clear-and-dark score the same day: moved up from under the
  highlights (#140), given words (#141: "out of 100", a rating, a reason),
  trimmed to its best time (the method line and the hourly bar strip,
  `skyStripEl`, removed as telling a stargazer nothing to act on), then
  replaced: a bare "1" meant nothing, and the score counts cloud and Moon
  but not light pollution. The score stays in the week planner (header
  "scores out of 100", each night `scoreRating` and `SCORE_SHORT`) and in the
  alerts Worker; `clearDarkScore` stays in `index.html`, which
  `alerts/src/sky.js` is generated from. The alerts row (hidden until
  `ALERTS_LIVE`) sits just before the week planner, and a stale forecast is
  said on the twilight section's forecast line. `sky-darkness.test.js`,
  `sky-score.test.js`.
- **Sunset colour, a sunset reminder and the almanac button (2026-09-25).**
  In the Twilight section: "Tonight's sunset colour" (`sunsetGlow`: high or
  middle cloud 20-80% with little low cloud is "Likely colourful"; low cloud
  70%+ or rain overhead "Probably grey"; low cloud 60%+ 150 km toward the
  sunset "Probably muted"; under 15% cloud "Clear and clean"; otherwise
  "Some colour possible"; always said to be an estimate). The forecast
  request now asks Open-Meteo for two places, here and `pointToward(...,
  sunsetBearing(...), 150)`, and all three cloud layers; `wxOf` turns the
  reply (or an old single-place cache) into `wx` with `wx.west`, and
  `cloudAt` reads the hour nearest the sunset. `/privacy.html` says a
  second point is sent. "Add tonight's sunset to your calendar" downloads
  `sunsetICS` (sunset to civil dusk, the dusk times in the description, a
  30-minute `VALARM`: the reminder without a push service). A **Twilight
  fact** button over the painting's top-right (`HorizonHero`'s `corner`;
  labels keep clear of it through `o.reserveRight`) deals a fact if none is
  showing and scrolls to the almanac once it is in (earlier, the page is too
  short and the scroll stops short). `sunset.test.js`.
  **Sunrise too (2026-09-25):** `skyGlow(here, toward, kind)` (was
  `sunsetGlow`) serves both; the request carries a third point toward the
  next sunrise (`horizonBearing(lat, lon, now, "up")`, was `sunsetBearing`),
  kept as `wx.east`. The section shows both colours soonest first ("Tonight's
  sunset", "Tomorrow's sunrise") and two buttons, "Add sunset to calendar"
  and "Add sunrise to calendar" (full words in `aria-label`); `sunriseICS`
  runs from civil dawn to sunrise with a 30-minute reminder, from
  `nextSunrise`. The "Sunset at 18:37" line is upright Cormorant 600 like the
  hero label: italic pulled the 23 KB `cormorant-i.woff2` into first load
  (about 250 ms on the throttled phone profile). axe clean after all three
  2026-09-25 Console PRs; first load 5.2 → 5.35 s, 919 → 935 KB.
- Ephemeris: upcoming events drop new/full Moons (the Moon calendar has
  them) and show the next five; "Tonight on the Moon" two rows; the band
  notes (`TwilightBands`) live here, folded.
  **Tidied again (2026-09-25), 3,709 → 3,063 px:** the month's Moon
  calendar is a fold (`details.te-moon-month`, its summary the month's next
  principal phase), the month export is a fold, eclipses not seen from here
  sit behind "N more, not seen from here" (`eclipseSeen` reads
  `eclipseWords`' line; a penumbral graze with "nothing to see" counts as
  unseen), and the band notes follow the upcoming events. Open: the chart,
  the dark window, the times, golden and blue hours, the Moon tonight, the
  eclipses that can be seen, the events. The accuracy note and the footer
  credit no longer say NOAA. `ephemeris-tidy.test.js`.
- Stars (tidied again 2026-09-25): the space station's later passes folded,
  and the top's eyebrow says "Sky View", not the old "Star Finder". The tab
  was otherwise already lean (1,949 px), so nothing else was folded.
- Stars: `<details id="for-navigators">`, shut by default; the sextant
  window runs on pure `sextantWindows` / `nextSextantWindow` /
  `sextantICS`.
- A footer "Tell us what you think" opens Help's "Get in touch"
  (`support.html#contact`, bundled in the apps): support@twilyte.info
  first, then the GitHub form (`.github/ISSUE_TEMPLATE/feedback.md`).
  It opened the GitHub form directly until 2026-10-21.
- **The App Store on the website (2026-12-07, the website plan's Phase 0,
  PR #171; merge only once iOS 1.0 is released).** The plan keeps the web
  app at `/` and adds marketing pages beside it later. Phase 0 adds Safari's
  banner (`<meta name="apple-itunes-app">`, no script), an "iPhone app"
  footer link on the website only (`!window.Capacitor`), and titles that
  follow the store listing ("Twilyte: Twilight & Night Sky"). Every App
  Store link is made by `appStoreUrl(campaign)`, an App Store Connect
  campaign link (`ct` = where it was tapped); `APP_STORE_PT`, the provider
  token, waits for the owner. `app-store.test.js`.
- **About, Download and Press pages (2026-12-07, Phase 1; stacked on
  #171, same merge rule).** `/about/`, `/download/` and `/press/` are plain
  HTML written by `scripts/generate-site-pages.js` (edit there, then run it;
  it also writes `assets/site.css` from index.html's font faces and adds
  the pages to `sitemap.xml`). Each page has its own meta CSP with
  `script-src 'self'` and no inline style or script, so nothing there needs
  a hash. Store links come from index.html's `APP_STORE_ID`/`APP_STORE_PT`
  with their own `ct`. `/download/` is the one address for posts and QR
  codes: `assets/download.js` sends iPhones and iPads on to the App Store
  (same test as `isIOS`) and `?c=<place>` sets the campaign. Screenshots are
  `assets/shots/*.webp` from `scripts/site-shots.py`. `frame-ancestors`
  can't go in a meta tag; it waits for the Cloudflare `_headers` file.
  `site-pages.test.js`.
  The twilight-times pages link About and the iPhone app (footer, plus one
  line on each city page; `ct=city`, via `generate-site-pages.js`'s
  `storeUrl`). Help (`support.html`) has no store link on purpose: it and
  `privacy.html` are bundled into both apps (`native/sync-web.js`), where a
  store link is pointless and naming Android risks App Review 2.3.10.
  `privacy.html#site-pages` explains the tags.
- **Guides (2026-12-07, Phase 2; stacked on #172).** `/guides/` and one
  folder per guide, written in `scripts/site/guides.js` (drafted by Claude
  for the owner's edit) and rendered by `generate-site-pages.js`. Each ends
  in the app (`/` or `/?tab=…`) and then the App Store (`ct=guide-<name>`);
  the test recomputes the twilight latitudes and pins the Bortle table.
- **`/sky/` (2026-12-07, Phase 2).** The next of the Quadrantids, Lyrids,
  Perseids and Geminids after `AS_OF` in `scripts/site/sky.js`, with the
  peak night from the app's `showerPeakMs` and the Moon from `moonState`
  (read out of index.html with `scripts/test/extract.js`), so the page and
  the app agree. **After each peak, move `AS_OF` on and run
  `node scripts/generate-site-pages.js`**: it's fixed, not today's date, so
  the page only changes when someone means it to. About shows the same
  night and links here.
- **`/changelog/` (2026-12-07, Phase 2).** `RELEASES` in
  `scripts/site/changelog.js`, newest first. **With each release, add its
  entry (the App Store "What's New", in plain words) and its date**: the
  test fails while Xcode's `MARKETING_VERSION` has none. 1.0's date waits
  for the release.
- **Six guides (2026-12-07, Phase 4)** in `scripts/site/guides.js`: twilight,
  golden and blue hour, Bortle, the Milky Way, finding stars with your phone,
  and the year's meteor showers. The golden/blue tables and the showers are
  worked out with the app's own `photoWindows` and shower maths, so they
  can't drift from it. **Each December, make next year's meteor guide**: a
  new page (bump `METEOR_YEAR`, keep the old page's slug in
  `SITEMAP_ENTRIES` or retire it deliberately), and check the "best chances"
  prose, which the test pins to that year's Moon. Guides are drafted for the
  owner's edit; new ones go in `ARTICLES` and `SITEMAP_ENTRIES`.
- **Google Play on the site (2026-12-07, Phase 3).** `PLAY` in
  `scripts/generate-site-pages.js`. **When the Android app is live on Google
  Play, set `live: true` and run `node scripts/generate-site-pages.js`**:
  About, Download, Press, the guides, /sky/ and /changelog/ then get a
  "Get it on Google Play" button (campaign in the referrer's `utm_campaign`),
  and /download/ sends Android phones straight to Play. The test renders
  every page with it on, so it's ready before the switch. City pages get
  their Play link in a follow-up.
- `declutter.test.js` pins both halves: nothing of this returns to the
  Console, and the fold holds all four navigator parts.

## Architecture

- **Single HTML file**, React 18 (production build) inlined, `React.createElement`
  only — no JSX, no bundler. Exactly **5 executable `<script>` blocks** (a 6th
  `<script type="application/ld+json">` is non-executable and not counted).
- **Strict CSP** via `<meta http-equiv>` with **SHA-256 hashes** of those 5
  scripts. Edit any inline script → hashes go stale → CSP silently blocks
  the app ("Starting Twilyte…" hang, no console error). **Always run the
  hash-recompute step before committing** (see Build workflow below).
- **Design tokens**: all color/type driven by `:root` CSS custom properties
  + a `C` object that mirrors them for JS. Two independent color systems:
  - `--bg`, `--surface`, `--accent`, etc. — warm near-black, used by panels,
    cards, buttons. Intentionally warm ("candle-lit instrument").
  - `PAGE_BG` (a JS constant, not a CSS var) — the page backdrop wash, a
    cool navy-to-blue-black radial gradient, deliberately independent of the
    warm tokens so panels stay warm while the page's negative space reads
    as night sky. Shared across all three tabs. Its 70 twinkling dots
    (`.tw-stars`, Console and Ephemeris) show only in the margins of
    screens over 1280 px (a CSS mask clears the middle 1200 px): across the
    whole page they sat on the words like dust (2026-10-02).
    `hero-polish.test.js` covers this and the painting's polish.
  - **Inter loads in two parts** (2026-09-24): `fonts/inter-latin.woff2`
    (141 KB; both axes and every OpenType feature, made by
    `scripts/subset-inter.sh` with fonttools) is preloaded and covers what
    the app writes; `fonts/inter-var.woff2` (352 KB) is a second face whose
    `unicode-range` is exactly Inter's other glyphs, so it's fetched only for
    e.g. a Cyrillic place name. Throttled phone profile (1.6 Mbps, 4× CPU):
    fonts and painting ready 7.0 s → 4.8 s, 1,092 → 888 KB. **Any new
    character outside the core range pulls the full font on every visit and
    looks no different**: `load.test.js` checks every character in
    `index.html`, `facts.json` and the constellation names (it caught the
    fullwidth ＋ of "Add to calendar"). The tab icon is `favicon-64.png`
    (5 KB), not the 79 KB `icon-512.png`.
  - Typography: Inter for everything functional (labels, numerals, UI, body);
    Cormorant Garamond reserved only for the wordmark and "voice" moments
    (verdict lines, almanac headings) — never for data or controls.
  - **Design rule**: bordered/filled containers are reserved for actionable
    controls (inputs, buttons, toggles). Read-only content is flat, separated
    by hairlines only. If you're tempted to put a box around informational
    text, don't.
  - **Voice rule** (owner decision, applied in the copy pass): warmer but
    still precise — full sentences rather than telegraphic fragments, plain
    words wherever a plain word exists, every number and claim unchanged.
    The app serves two audiences at once, and the rule that resolves it is:
    **the Navigator's vocabulary must not leak outward.** A sextant user
    needs `Hs`, `index error`, `on the arc`, so those field names stay — but
    each is glossed in plain language nearby, and terms like *limiting
    magnitude*, *cut* and *marine horizon* do not belong on the
    Console, which is where a casual stargazer lands first. (*Bortle* was on
    that list until 2026-09-29, when the owner put the place's class on the
    Console, with its scale said in plain words.) Reference
    sentence for the intended register: *"Dark skies and the Moon is down."*
- **Accessibility (2026-09-24)**: axe-core reports no violations on any tab
  or in Sky View (run it with Playwright and `bypassCSP: true`; axe is on
  npm). What that took, and what to keep:
  - `--ink-faint` is `#888174`, 4.6:1 on the lightest panel. `#7d766a` was
    4.3, under AA, despite its "AA-safe" comment.
  - Every input and select has an `aria-label`. The labels on screen are
    `div`s above the fields, which look like labels but aren't.
  - Landmarks: one `header`, one `main`, one `footer`. The tip and install
    banners are named regions, and the place name is the Console's `h1`.
  - The focus ring is `!important`: inline `outline: none` on some fields
    beat it.
  - Sky View is a named modal dialog. Focus goes to Back when it opens and
    returns when it closes, and Escape closes it. Its canvas is an `img`
    whose label says where it looks and what's in frame
    (`skyViewSummary`).
  - The Ephemeris chart is an `img` with the day in words (`daySummary`).
  - Segmented buttons carry `aria-pressed`.
- **Accessibility, the second pass (2026-10-21)**, from a review of v164 as
  the iPhone app (axe with its experimental rules, the accessibility tree,
  computed styles). axe is clean again on every tab, Sky View with Find and
  Time open, Settings, the welcome, Help and Privacy. What to keep:
  - **Larger Text.** iOS's text size reaches a web page only through the
    system font `-apple-system-body` (17 px at the standard size).
    `readTextScale` reads it; its ratio to 17, clamped to 1-`TS_MAX` (2), is
    `--ts` on `<html>`, read again on resize and on coming back into view.
    `followTextSize` wraps `React.createElement` once, before anything
    renders: a style's `fontSize: 13`, or the px size in a `font` shorthand,
    becomes `calc(13px * var(--ts, 1))`; a `clamp()` display size grows half
    as much (`tsBig`); SVG text and the canvases are left alone. So the
    hundreds of px sizes needed no rewrite, and at scale 1 nothing moves.
    Only WebKit knows the font: Chromium and desktop Safari stay at 1.
    **Not yet seen on a device**: check in the iPhone app at AX1 to AX3
    (Settings, Accessibility, Display & Text Size, Larger Text) that the
    text grows and follows a change made while the app is in the background.
    To try a scale in Playwright, add `:root{--ts:1.5 !important}` (a full-
    page screenshot resizes the viewport, and the app would set it back).
  - What made room for it: the painting grows only its ground under its
    words (`heroFit`; the horizon and sky stay as drawn), the place name
    keeps clear of the measured corner button, the Sky View preview grows the
    same way, the week's day and score columns widen with `--ts` and its words
    wrap, tonight's facts go from three across to two or one, the Ephemeris'
    one column is `minmax(0,1fr)`. Checked at 150% and 200% at 320, 393, 820
    and 1280 px: no text over text, nothing clipped or off the page.
  - Pinch zoom is on in the apps (`zoomEnabled` in
    `native/capacitor.config.json`; Capacitor turns it off by default), with
    `touch-action: manipulation` so a double tap doesn't zoom.
  - The smallest information text is 11 px: the Ephemeris chart's axes and
    band names (were 10 and 9), Jupiter's moon letters and East/West.
  - **Headings**: section titles are `h2` (subsections `h3`) with their
    margins reset, so VoiceOver's Headings rotor reaches them: the ribbon,
    the Bortle block (an `sr-only` title), Twilight today's Dawn and Dusk,
    Worth a look tonight, the week; For photographers, The Moon, Eclipses,
    Upcoming sky events; the whole sky, Jupiter and Saturn, the space
    station, and For navigators (an `sr-only` `h2` before the fold: a heading
    inside a `summary` isn't reliably one) with its sections as `h3`.
  - **Tap targets 44 x 44 px** without moving anything: `.tw-hit`, every
    `summary` and `.rtbtn` get an invisible `::after` 44 px each way, centred.
    Rows of such chips sit far enough apart that the areas meet (Sky View's
    top bar 11 px, the aim chips 13). Settings and Red light are 44 x 44, so
    the header row is 44 px tall on a phone (was 28; iOS's own bar height);
    the banners' close buttons are 44 with negative margins; Privacy and Help
    have their own footer line. The sextant's calendar button had the
    Console's `rtbtn` class, styled only on the Console: a bare 24 px button
    on the Stars tab, now styled where it is.
  - **Voice Control**: a button's name starts with the words on it ("Add
    sunset to calendar, tonight at 18:34"); the test scans every button with
    a written label. Toggles keep one name and say their state with
    `aria-pressed` (Red light, Sky View's Camera, which no longer reads
    "Camera on").
  - Marks (← → ↗ ✦ ↻ ⌖ ＋ ◆ ▭ ✓) are `aria-hidden`; where one meant
    something it is said in words (`sr-only`: ", passed" on a past twilight
    stage, ", magnitude 0.0", "Best fix: ").
  - **Modals make the page behind them inert** (`inertOutside`: siblings of
    the dialog and of each ancestor), the welcome and Sky View; Sky View
    lifts it before giving focus back. Escape closes Settings and the
    Console's place picker, and focus returns to the button that opened
    them. Sky View's time line is no longer a live region (it spoke every
    minute, over the slider's own value); Now hands focus to the slider or
    the Time chip, since it disappears when pressed.
  - The Ephemeris' scroll back up to its form is instant under reduced
    motion.
- **Offering to install (2026-09-25).** The top banner used to show on
  the first visit, only where the browser has `beforeinstallprompt`
  (Chrome, Edge; never iOS, where Add to Home Screen is also the only way
  to get web push), to people already installed, and its x hid it for
  good. `installOffer` (pure) now says 'prompt' (the browser's dialog),
  'ios' (tap Share, then "Add to Home Screen", with a drawn share icon) or
  nothing: not before a second day (`noteVisitDay`, `tw_visit_days`, the
  last three dates only), not over the tabs tip, not when standalone or
  `appinstalled` fired, not in Capacitor, and x snoozes 60 days
  (`tw_install_snooze`; the old `tw_nodismiss` flag migrates to a snooze).
  Don't promise alerts in its words until `ALERTS_LIVE`. `/privacy.html`
  lists both keys. The tabs tip names the Stars tab as it is now.
  `install.test.js`.
- **The header is `position: fixed`, not sticky (2026-10-01).** On iOS 26
  Safari a sticky header counts as scrolling content, and Safari's soft blur
  under the status bar washed out the wordmark and buttons (owner's iPhone
  screenshot). Safari 26 ignores `theme-color` and paints the status bar from
  a fixed element at the top edge (else the body), so the header is fixed
  (`top/left/right: 0`, opaque `var(--bg)`), and an `aria-hidden` spacer of
  its measured height (`headerRef`, `useLayoutEffect` + `ResizeObserver`,
  before first paint) holds its room, ahead of the install banner, which now
  shows below the header instead of under the status bar. Layout otherwise
  identical at 390 and 1280 px. `header.test.js`.
  **That was not enough for the installed app** (same day, owner's iPhone
  again): with `apple-mobile-web-app-status-bar-style` `black-translucent`
  the page is drawn under the status bar, and iOS 26+ lays its Liquid Glass
  edge blur over that strip and ~35 pt below it, whatever is there; no CSS
  or meta turns the effect off. So the style is **`default`** (v152): the
  web view starts below an opaque bar painted in `theme-color`, which is now
  the header's `--bg` `#0e0d0b` (was the navy `#070a14`), kept in step with
  red light mode (`#0a0000`) by an effect in `TwilightApp`; the manifest's
  `theme_color` matches. iOS reads the style when the app is added to the
  Home Screen, so an existing install must be removed and added again.
  Safari tabs ignore the meta; there the fixed header is what's sampled.
  Other installed web apps fixed the same blur the same way. **Confirmed
  sharp on the owner's iPhone, reinstalled, 2026-10-02.** The spacer watches
  the header's **border box** (`ro.observe(el, { box: 'border-box' })`): iOS
  reports the status bar's height after the first layout, the header grows
  by that much top padding, and the default content-box observer never
  fired, so the tips banner slid under the header in the iPhone app.
  **The iPhone app uses Capacitor's `contentInset: "never"`** (2026-10-02):
  "automatic" started the page below the status bar and the header's env()
  padding added the same height again, an empty band above the wordmark.
  Now the page runs under the status bar as on the website, the header's
  padding is the one inset, `UIStatusBarStyleLightContent` keeps the clock
  white over the dark header, and the web view's background is the header's
  `--bg`. iOS 26's soft edge blur needs a bar or an edge-effect interaction,
  which a plain Capacitor view controller doesn't have.
- **prefStore**: external store (`useSyncExternalStore` pattern) holding
  `h24`, `bortle`/`bortleMode` (auto|manual), `pro`. Persisted to
  `localStorage` under `tw_*` keys.
- **Service worker** (`sw.js`): network-first navigations, stale-while-revalidate
  assets, **this site's own files only** (2026-09-24). It used to cache every
  GET, other sites' too, so each forecast shown was the one fetched the time
  before (stale-while-revalidate answers from the cache first), often hours
  old, and the visit count lagged. Offline, the Console falls back to its own
  saved forecast (`tw_wx_*`: `wxCacheUse` says 'fresh' under an hour, 'stale'
  up to a day, used only when a fetch fails, and the twilight section's
  forecast line says "Forecast from 3 hours ago.", `staleNote`). `CACHE` version string must be bumped on every asset-affecting change.
  Skips registration entirely when `window.Capacitor` is present (native shell
  bundles assets itself; nothing for a SW to cache there).
- **`native/`**: Capacitor 8 shell (iOS + Android), documented in
  `native/README.md`. `npm run sync` stages the web app into `native/www/`.
  **CI compiles the iOS app** for the simulator, unsigned, on a PR that
  changes `native/ios/` or the shared native files (`package.json`, the
  lock, `capacitor.config.json`, `sync-web.js`; since 2026-11-04, when the
  owner ran out of Actions minutes: every push to a PR had run each
  workflow twice, push and PR, and Android-only changes ran the macOS job
  too; the build guard now runs on PRs and on main, the Android job on
  `native/android/`; after editing a workflow, run it by hand)
  (`.github/workflows/ios-build.yml`, macOS runner, newest
  Xcode, Node 22 for Capacitor 8's CLI) and checks the built app carries
  the web app, `lp/`, `PrivacyInfo.xcprivacy` and the Info.plist keys App
  Store Connect reads (`ITSAppUsesNonExemptEncryption` false: HTTPS only;
  `arm64`). Signing and uploading are done in Xcode on the owner's Mac.
  **The app runs in UIKit's scene life cycle (2026-10-02, Capacitor 8.5.2).**
  The owner's first device run, built with the current Xcode, was stopped
  at launch: "UIScene life cycle is required for apps built with this SDK";
  CI had only ever built, never launched. Now `App/SceneDelegate.swift`
  (keeps the window UIKit builds from `Main.storyboard`, so
  `TwilyteBridgeViewController` and its CoreMotion plugin load as before;
  URL opens go to Capacitor's `SceneDelegateProxy`), a
  `UIApplicationSceneManifest` in `Info.plist`, and AppDelegate's
  `configurationForConnecting`. Capacitor's own `cap migrate` would have
  written a SceneDelegate that makes a plain `CAPBridgeViewController`,
  dropping the plugin. CI now also launches the app in a simulator and
  checks it is still running 20 s later (`launch.png` uploaded), then shuts
  the simulator down: left running, it held the runner's own clean-up for
  20+ minutes after a pass.
  `ios-scene.test.js`.
  **Ready for the App Store (2026-10-02; owner: 1.0 free, everything
  unlocked, category Reference).** `proShown()` says how the week planner's
  Pro status shows: 'sold' once RevenueCat has a key, 'preview' on the
  website (the "PRO" badge and "free preview", unchanged), and nothing in a
  native app that sells nothing, since App Review turns away an app that
  calls itself a preview. The footer links **Help** (`/support.html`: how to
  get in touch (support@twilyte.info, or the GitHub feedback form), your place, lining up Sky
  View, the Ephemeris, the Bortle class, offline) beside Privacy, and
  `native/sync-web.js` bundles both pages: the in-app privacy link was
  broken before (App Review wants it reachable in the app). `/privacy.html`
  says the apps sell nothing yet. **The app icon is full-bleed**: the round
  art's faint ring and black corners showed as a light circle inside iOS's
  own rounded square (owner); `native/generate-assets.py`'s `full_bleed`
  fills outside the circle with each row's sky or ground colour from just
  inside it, for `AppIcon-512@2x.png` and the website's `apple-touch-icon.png`
  (`python3 generate-assets.py ios` redoes only those). The listing text is
  `docs/app-store-listing.md` (subtitle, promotional text, description,
  keywords, URLs, review notes); the space station and aurora stay out of
  the description until seen working in the app. **Location in the apps
  comes from Capacitor's Geolocation plugin** (`getPosition`, `canLocate`,
  `nativeGeo`), so iOS asks "Allow Twilyte to use your location?" with
  Info.plist's reason; `navigator.geolocation` in the web view asked a second
  time on behalf of "localhost" (owner's iPhone). Plugin errors are mapped
  to the browser's codes (denied or restricted 1, timeout 3, else 2), and
  its timeout is at least 20 s since the permission question happens inside
  the call. **Confirmed on the owner's iPhone (v153, 2026-10-02)**, with the
  one status-bar inset below: one Twilyte prompt, no gap, banner visible.
  After pulling, the owner's routine is `npm install && npm run sync`, then
  ⌘R (sync is what copies the web app into the Xcode project; Team needs
  setting again only after switching branches). `ios-release.test.js`.
  **Picking the Team edits `project.pbxproj`**, so a pull that changes that
  file stops, and `git stash` / `git stash pop` around it left conflict
  markers in `project.pbxproj` and `Info.plist` on the owner's Mac
  (2026-11-04: "not a valid property list", then "unable to read property
  list"). The clean way: `git checkout HEAD -- <file>` for each, `git stash
  drop`, `plutil -lint native/ios/App/App/Info.plist` (says OK), pick the
  Team again, Clean Build Folder, archive. **Uploading needs Apple's latest
  Program License Agreement accepted** at developer.apple.com/account
  (Account Holder): until it is, Distribute fails with "PLA Update
  available" and, because Xcode's cloud signing can't reach the account,
  "No signing certificate iOS Distribution found".
  RevenueCat IAP is fully wired in `index.html` (`RC_KEYS`, `rcPlugin()`,
  purchase/restore flow) but **inert until a public SDK key is set** — see
  "Pending" below.
  **The model (2026-10-05): free app, one-time Twilyte Pro, no ads**, and
  whoever had the app before Pro went on sale keeps it.
  `docs/monetization.md` holds the plan, the proposed free/Pro split and
  the 1.1 steps. The rule is the iOS build number a person first
  downloaded (`originalApplicationVersion`): `earlySupporter` says yes for
  a whole number under `EARLY_BUILDS_BELOW` (100), and `rcApply` gives Pro
  for it (`rcEarly`; Settings and Restore say why). **So every build while
  the app sells nothing is Build 1-99, and the first that sells is 100**:
  `monetization.test.js` fails if the Xcode project's
  `CURRENT_PROJECT_VERSION` breaks that against `RC_KEYS.ios`. Whole
  numbers only, because Apple's sandbox says "1.0" for every TestFlight
  tester. Android says null, so it sells Pro from its first release. The
  purchase buys the offering's Lifetime package; `prefStore`'s `pro` starts
  off where the store sells it (`!rcPlugin()`, so `RC_KEYS` sits above
  `prefStore`), on in 1.0 and on the website.
- **The iPhone app's forecast and place search are Apple's (2026-12-22).**
  `fetchForecasts(places, openMeteo)` is the one way to a forecast (the
  Console's and `planFetch`): the `TwilyteWeather` plugin (WeatherKit,
  `App/AppleServices.swift`) where `nativeWeather()` finds it, else
  Open-Meteo. `appleHours` turns its hours into Open-Meteo's shape (UTC,
  percent), so only the credit (`forecastCredit`, with Apple's mark, a system
  font character) knows which it was. Never fall back to Open-Meteo in the
  iPhone app: its free service isn't for an app that sells. Ten days, so 9
  or 10 nights; a night the forecast leaves within 4 hours of midnight isn't
  scored. Cloud by height, so the sunset's colour, is iOS 18+; the app now
  needs iOS 16. `geocodePlaces` asks `TwilytePlaces` (MapKit,
  `App/PlaceSearch.swift`), which CI tries on real towns
  (`scripts/place-search-check.swift`). **WeatherKit has never run**: it
  answers only a signed app whose App ID has it (`native/README.md`, an
  owner's step). Before Pro is bought, `NightPlanner` shows `NIGHTS_FREE`
  (2) whole, then the lock. `apple-services.test.js`.
- **`scripts/verify-build.js`**: CI build guard — asserts exactly 5 inline
  scripts, syntax-checks them, and asserts the CSP hashes match. Runs in
  `.github/workflows/build-guard.yml` on every push/PR.
- **Twilyte Pro (2026-12-22, PR #186; inert until `RC_KEYS` has a key).**
  Owner: all four existing parts locked as `docs/monetization.md` lists them,
  four new ones, the website free with "PRO" and "free preview".
  - **Gates.** `PRO_PARTS` is the one list (nights, month, target, widgets,
    time, moon, nav). `useLocked()` / `proLocked()`: locked only where the
    store sells it and this phone hasn't got it. A locked part is never
    hidden: `ProLock({part, heading})` keeps its heading and says what it
    does, and opens `ProSheet` (price from the store, all of it listed,
    Restore; `usePurchase`, `purchaseWords`). `rcHeld` gives Pro to a phone
    with traces of an earlier build (`tw_first`), beside `earlySupporter`.
  - **One night, one function:** `nightSky(lat, lon, mid)` (10-minute
    samples, noon to noon) gives the dark, moonless and Milky Way spans that
    every planner and the widgets read. Held to PyEphem by
    `pro-plan-reference.json` (`scripts/pro-plan-reference.py`): within 1.5
    minutes, the Milky Way's within 5.
  - **Console, `NightPlanner`:** 14 nights, ten in the iPhone app (after the first week, folded), each
    opening to dark hours, Moon and cloud; up to eight saved places compared
    (`planPlaces`, one Open-Meteo request for all: `planFetch`, kept 3 h
    fresh and 12-24 h stale in `tw_plan`; `planLoad` is the one that fetches
    and keeps it), the best named by score weighed by Bortle class
    (`skyWorth`, `bestOuting`) in one sentence at the top (`outingWords`). An
    opened night says what is at its best (`nightSights`). `summarize`'s best
    two hours end at dawn (`endMs`); the last hour no longer counts twice.
    Saved places are read only through `savedList()`.
  - **Ephemeris, `MonthPlanner`:** dark skies, the Milky Way, or the Moon low
    in the twilight; best nights, the calendar, a chart of every night.
  - **Stars, `TargetPlanner`:** one target's path tonight, its nights in two
    months, its year. `findLater` opens Sky View on it at its best. What the
    Moon spoils is listed as Moon-free runs (`targetRuns`), planets as a few
    nights a fortnight apart; meteor showers (`showerNext`) as the year's
    list, counts for a dark place with the Moon in.
  - **Widgets.** `widgetData` writes two weeks (stages with sky colours,
    nights with scores) as JSON; the `TwilyteWidget` plugin keeps it (iOS App
    Group `group.info.twilyte.app`; Android SharedPreferences), and the
    widgets only pick the part for now. `WidgetFeed`, in `TwilightApp`,
    writes it from whichever tab is open (from the Console alone, someone who
    bought on Stars kept a locked widget). A locked widget opens
    `twilyte://pro` (`WIDGET_PRO_URL`), which opens the Pro sheet. iOS: target `TwilyteWidgetExtension`
    (`native/ios/App/TwilyteWidget/`, iOS 16+; Version and Build must match
    the app's). Android: `TwilyteWidgets.java`. **Change the JSON's shape and
    change both, plus `scripts/test/fixtures/widget.json`.** CI draws every
    state to pictures (artifacts of both native jobs, and in the log as
    `PICTURE <name> <base64>` lines for a session that can't download them).
  - **`?see=nights`** (or `month`, `target`) opens the right tab at that
    planner, locked or not, in the app and on the web (`seePart`, `goSee`;
    the headings' ids are `see-` and the part): for App Store events and
    links. Not `twilyte://`, which iOS opens only from our own widget.
  - `pro-planners.test.js`, `monetization.test.js`, `app-links.test.js`.
- **Console horizon view (redesign direction A)** — the Console's first
  screen: a painted panorama of this location's sky now, the verdict over
  it, tonight as one ribbon, three facts. **The default since 2026-09-23**
  (before that it sat behind `?preview=horizon`; the flag is gone and the
  old `tw_preview_horizon` key is cleared on load). It replaced the old top's
  italic verdict line and its Moon and Planets-up figures, which it repeats;
  the location header, the "Sky tonight" score and "Faintest star visible"
  follow it, then everything else as before. The hero carries the verdict's
  `aria-live` status now. Nothing in the painting
  is invented — `skyColors(sunAlt)` gives the gradient, the stars drawn are
  those brighter than `live.mag` (the app's own faintest-visible estimate,
  Moon and light pollution included), and Moon, Sun and planets sit at their
  computed bearing and height. 200° panorama facing the equator
  (`heroFacing`), turning only to keep a risen Moon in frame; azimuth
  increases to the right, so facing south puts east on the left. Pure and
  tested: `nightSpan`, `nightPlan`, `moonNote`, `heroLabel`, `heroFacing`,
  `panoX`/`panoY`, `ribbonGradient`; `drawHorizonScene` paints. The night
  ribbon is one smooth gradient (each twilight colour at its band's middle,
  night flat from astronomical dusk to dawn), not a block per band. **The location is the
  painting's header** (2026-09-23): the place name and ▾, with date and time
  under it, sit over the top-left of the sky; tapping opens a panel right
  under the painting with coordinates, Use my location, Save, saved places
  and the city search (the old block of those below the painting is gone).
  `HorizonHero` takes them as `header` and `panel` props; `pickerOpen` is the
  panel's state, and a failed first geolocation still opens it. **With a
  saved place the automatic try is quiet** (2026-09-25; `startPlace`, read
  once before `tw_loc` is written): no "Locating…", and a refusal keeps the
  saved place. A `?lat=&lon=` link is never replaced by the device's
  location. `useMyLocation(quiet)` takes quiet only when it is exactly
  `true`, because a click passes an event. **Tabs sit
  in a bar along the bottom at ≤780 px** (2026-09-23): the same three buttons
  inside `<nav class="tw-tabs">`, which is `display:contents` on wide screens
  so they stay in the header there; `aria-current="page"` marks the active
  one, and `#root` gets bottom padding so the footer clears the bar. That
  also retired the ≤384 px rule that hid the wordmark (the tabs were what
  overflowed the header). **A sideways swipe changes tab** (`main`'s
  touch handlers), **except where it starts** inside `NO_SWIPE`
  (`[data-noswipe]`, dialogs, range sliders; `swipeAllowed`, 2026-10-02):
  lifting a finger after dragging the Ephemeris chart's readout switched to
  the Console, and a sideways look in Sky View closed it onto the
  Ephemeris (React passes a dialog's touches up to the tab). Mark anything
  new that drags sideways with `data-noswipe`. `swipe.test.js`.
  **Reference below the fold** (2026-09-23,
  option B of three the owner was offered): after the week planner a
  "Details" heading groups the look-up material. The older sky panel's
  picture, "Right now" verdict, faintest-star figure and Moon line are gone
  (all repeated the horizon view and facts); what only it had stays, flat:
  the next-twilight countdown, Sun height, horizon visible, and the sextant
  window with its calendar button. Then "Above the horizon now", the twilight
  schedule, the band notes and the almanac, unchanged. Phase 2 is done. **Painting fixes
  from a phone screenshot (2026-09-23):** planets are drawn only once the
  Sun is 3° down (they were painted and labelled in a blue daytime sky);
  body labels keep clear of the place-name header (`o.reserve`, measured
  from the header's text with a DOM Range) by flipping sides or being left
  off. **No buildings on the horizon** (owner, twice): one soft ridge and
  treeline everywhere, smoothed so no neighbouring points step more than
  4 px; a city (Bortle 5+) shows after dark as a warm light dome over the
  horizon and lights on the ground. Rectangles of any size read as a bar
  chart. `horizon-scene.test.js` pins all of this with a recording canvas.
  **Layered hills (2026-10-02, owner's polish pick):** behind the near
  ridge, two farther ones, paler toward `sky.m`, and a glow of brighter air
  over the last 70 px of sky, on the ground layer so it veils the twinkling
  stars too; every ridge stays under 22 px. **The painting's size stays**
  `heroHeight(width)`: 380 px on a phone, 420 wider. A taller one (60% of a
  phone's height, 506 px on an iPhone, v155) was too much sky (owner, same
  day: "the horizon looks good, but I don't think it's necessary to have
  that much sky"). `heroHorizon(h)` is the one rule for the horizon (a
  ground band of at most 150 px; 236 at 380 px, as always), used by the
  painting, the motion layer and meteors. The welcome
  and the share card pass their own `hy` (62% down).
  **The painting moves (2026-09-23).** Three canvases: the still sky
  (`drawHorizonScene` with `part: 'sky'`, redrawn once a second as before),
  a moving layer (`drawSkyMotion`: stars brighter than `TWINKLE_MAG` 2.5
  twinkle, strongest low down, never over the painted Moon; meteors), and the
  ground (`part: 'ground'`, drawn `HERO_BLEED` px past each side) sliding up
  to 10 px as the phone tilts, from plain `deviceorientation` — the painting
  never asks iOS for motion access, so there it only moves once Sky View has.
  **Meteors come at real rates**: `meteorRate` is each shower's ZHR (nine
  IMO showers in `METEOR_SHOWERS`) times the sine of its radiant's height,
  plus 8 sporadics an hour, cut by 2.2 per magnitude of limiting magnitude
  below 6.5, nothing before the Sun is 12° down; `newMeteor` flies shower
  meteors straight out from their radiant. On an ordinary night that is one
  every ten minutes or more; at a Perseid peak about one a minute. Don't
  speed it up. One loop, asleep when the hero is off screen, the tab
  hidden, or nothing moves (daytime, no tilt). **Paced since 2026-10-21**:
  it asked for every frame the screen had (60 or 120 a second, all night)
  and drew on every other; now each sky frame is a timer then one
  `requestAnimationFrame` (`skyFrameWait`, `skyFrameDue`), about 15 a second
  for the twinkle (`TWINKLE_FRAME_MS` 66; its quickest beat is 1.5 a
  second) and 30 while a meteor is in flight (`METEOR_FRAME_MS`), with 4 ms
  of slack so 120 Hz screens land on 15 too. Only a tilt asks for every
  frame, and then only the ground's transform moves each one. Main thread
  with the painting on screen, 4x CPU throttle: 560-590 → 285 ms/s.
  `prefers-reduced-motion` gets the one still canvas, drawn whole, exactly as
  before. `sky-motion.test.js` covers the rates, directions, twinkle and
  the layer split.
  **No weather in the painting** (owner, 2026-09-28, after users' feedback):
  clouds, fog, rain and snow were painted from the hour's forecast for a
  day (#136 puffs, #137 a fractal cloud field, #138 still rain) and taken
  out again: they made the Console read like a weather app, not a view of
  twilight. The painting shows the sky as if clear. The forecast still
  feeds the week planner and the sunset and sunrise
  colour, in words. See git history (#136-#138) before trying again.
- **Light pollution from satellite night lights (2026-09-29; the data
  since 2026-09-30).** The Bortle class from what the VIIRS satellite
  measures instead of town populations. `scripts/light-pollution/lp.py`
  (Python: numpy, scipy, h5py or tifffile) in stages that each write a file
  the next reads: `download` NASA Black Marble VNP46A4 yearly tiles from
  LAADS (`EARTHDATA_TOKEN`); `grid` them, or any radiance GeoTIFF
  (`--geotiff`, e.g. EOG's VNL), to 1 arcminute; `sky`, the light-spread
  model: each lit cell's radiance times its area, spread by
  `(d^2 + D0^2)^-1.25 * exp(-d/L)` (Walker's d^-2.5, softened within D0 = 1
  km, fading beyond with L = 100 km) out to RMAX = 250 km, in 1-degree
  latitude bands by FFT, wrapping in longitude, cells under FLOOR = 0.5
  nW/cm²/sr unlit; `calibrate` the one scale factor from glow to the ratio
  of artificial to natural sky against `reference-sites.json` (dark-sky
  places, towns, city centres, with generous Bortle ranges); `tiles`: 10°
  tiles at 2 arcminutes, one byte `q = round(20 (log10 ratio + 3))`, rows
  south to north, run-length coded like `milkyway.bin`, only tiles with any
  light, `lp/index.json` listing them and the latitudes covered. `selftest`
  checks the scale, the kernel's slope, falloff against the model, the
  date-line wrap, calibration recovering a known scale, tiles and GeoTIFF
  input on synthetic data; `fixture` writes `scripts/test/fixtures/lp/` (one
  town through the real pipeline, with the values expected around it).
  Ratio to class by the SQM table (`SQM_BOUNDS` / `LP_SQM`: 21.99, 21.89,
  21.69, 20.49, 19.50, 18.94, 18.38, and 18.00 splitting 8 from 9) over a
  natural 22.0 sky. **App:** `skyBortle(lat, lon)` reads `lp/index.json`
  and the one tile a place needs (bilinear in q), returning null outside
  the latitudes covered or when anything fails to load, when the Console's
  auto effect falls back to `estimateBortle`; an unlisted tile is natural
  sky, Bortle 1. `SkyDarkness`'s last line says which answered (`from`).
  The service worker caches tiles as they're fetched; `native/sync-web.js`
  copies `lp/` whole. Footer credit: NASA Black Marble. **The data:**
  `lp/` from VNP46A4 2024, 383 tiles, 18.8 MB (7.2 MB gzipped; a place
  fetches one, 43 KB median, 149 KB at most; the native apps carry all
  of it), `index.json` 3.7 KB, precached by `sw.js`. Scale 0.0977 puts
  all 28 reference sites in range (`calibration.txt`): the parks 1-3
  (Cherry Springs 2), Flagstaff and Amherst 5, Lexington 6, Tucson and
  Springfield downtown 8, every big city centre 9. **Calibration reads a
  site as the app reads the tiles** (`app_read`, `app_ratio`: 2' means,
  clamped to the place's tile, blended in q between cell centres), so the
  report is what the app shows; read on the 1' grid, Springfield's report
  said 9 and the app 7. **The data is built in GitHub Actions**, not in a session
  (`.github/workflows/light-pollution.yml`, 2026-09-30): a cloud session's
  environment variables didn't reach the session, and the download is
  gigabytes. It needs a free Earthdata token as the **repository secret**
  `EARTHDATA_TOKEN`, and runs on a push to a `claude/**` branch that
  touches `scripts/light-pollution/` or the workflow: selftest, `download
  --slim` (only `NearNadir_Composite_Snow_Free` of each file kept, gzip;
  the slim set cached between runs), `grid`, `sky`, `calibrate` (into
  `scripts/light-pollution/calibration.txt`), `tiles` with the fitted scale,
  then commits `lp/` and the report back to the branch (about 40 minutes
  with the download, 5 with the slim set cached). Downloads follow
  redirects in `open_url` (a cookie jar, the token only to `*.nasa.gov`,
  each hop logged on failure): urllib's own handling looped on LAADS's 303s.
  Run by hand from Actions it only uploads an artifact. **What it took,
  2026-09-30:** the Earthdata account had to accept the Black Marble
  licence once in a browser (LAADS sends a script to `/profiles/licenses/`
  and a browser-only login, and `lp.py` now says so: `licence_wanted`);
  and the secret was pasted as `EARTHDATA_TOKEN=<token>` with text after
  it, which `token_facts` handles by using the JWT inside. The workflow's
  `check-token` step says what the token is (account's first two letters,
  expiry, whether CMR takes it) without showing it. To refresh for a new
  year: bump `YEAR` in the workflow and push. Why not the others: the Falchi 2016 world atlas is
  CC BY-NC (the app sells Pro); EOG's VNL now charges for scripted
  downloads. `light-pollution.test.js`.
- **The Milky Way (2026-09-23)** — `milkyway.bin` (9.8 KB), a 1° whole-sky
  grid of its brightness (0..250, run-length coded), built by
  `scripts/generate-milky-way.js` from d3-celestial's `mw.json` (five nested
  isophotes) at the same pinned commit as the constellations; same BSD
  licence file, which now names it, and the footer credit says so. Loaded by
  `loadMilkyWay`; sampled by `milkyWayField(mw, cols, rows, dirAt, lat, lst)`
  through each view's inverse projection (`horizToEq`; the painting's
  panorama; `chartDir` for the chart; `screenDir` for Sky View), turned into a
  small image and drawn scaled up, which is what makes it a soft glow.
  **Not on the Console's painting (owner, 2026-10-02):** it had a band
  there, shown as the sky allowed (`milkyWayVisibility(live.mag)`: all of
  it at limiting magnitude 6.25+, none at 5.2), but the original soft grey,
  a warmer textured version and a sharp grainy one (v155-v157) each made
  the picture less appealing, and the owner chose none from four mock-ups.
  `HorizonHero` no longer loads or samples it, so the welcome and the share
  card have none either; `milkyWayVisibility` still decides the "Milky
  Way's centre" highlight. Don't put it back without showing the owner.
  **On the chart and in Sky View it is
  always drawn, faintly**, as charts show it (they show every star too); not
  over Sky View's camera image. `milky-way.test.js` checks the data against
  the galaxy (brightest in Sagittarius, empty at the galactic poles, 95%+ of
  the glow within 20° of the plane) and each inverse against its projection.
- **The Moon's face and the stars' colours (2026-09-23).** `drawMoonDisc(g,
  x, y, r, illum, litLeft, angle, north)` draws the near side's maria
  (`MOON_MARIA`: IAU centres and sizes, Procellarum and Frigoris as patches,
  Tycho and Copernicus bright) foreshortened toward the limb, the lit side
  turned to the Sun (`angle`; `litLeft` is now a half turn, never a mirror,
  which would flip the face) and lunar north to `north`, so the Moon is the
  right way up for where it is: upright on the meridian from the north,
  upside down from the south, tipped at moonrise. Directions come from
  `skyBearing` (0 toward the zenith, 90 toward increasing azimuth) mapped
  into each view: the painting's own stretch, `bearingOnScreen` through the
  chart's and Sky View's projections. Sky View's Moon, a flat grey disc
  before, is now the same disc. **Star colours**: `stars.bin` gained a
  trailing `"CI"` section, B-V ×50 for every star and then for each of
  `NAV_STARS` in order (the catalogue entry each replaced), appended so the
  old reader still works; the generator reproduced the old file byte for
  byte first. `starColor(ci, mag)` maps B-V to Mitchell Charity's
  spectral-class colours and fades to white below about magnitude 4, where
  the eye sees none; `starGlow` gives stars of magnitude 1.5 and brighter a
  halo in their own colour. Applied on the painting (still and twinkling),
  the chart and Sky View. HYG gives Betelgeuse B-V 1.50, not the textbook
  1.85; it is still orange.
  **The dark side shows only against a dark sky** (2026-10-11, v164):
  `drawMoonDisc` filled the unlit part as earthshine everywhere, so for the
  days either side of new Moon, with the Moon up in daylight, the painting
  showed a black disc beside the Sun (owner's iPhone). Now its last argument
  is `earthshineFor(sunAlt)` (none from 2° down up, all from 8° down), on
  the painting always and in Sky View over the camera's picture; the chart
  keeps it. `horizon-scene.test.js`.
- **Ephemeris and Stars open like the Console (2026-09-23).** Stars leads
  with `SkyViewPreview`: Sky View itself, full-bleed, looking toward the
  equator 28° up (`previewFacing`, which is also where the overlay starts
  without sensors, via `SkyDome`'s `initialAz`), redrawn once a minute; the
  place, "Use my location" and an "Open Sky View" button sit over it, and
  the whole picture opens the overlay. It replaced the Star Finder title
  block and the launcher card. To share the drawing, Sky View's painter came
  out of `SkyDome`'s effect as `drawSkyView(g, w, h, o)`, with `keepClear`
  (body names left off under overlaid text), `clearTop`/`clearBottom` for
  constellation names, and `reticle: false`. Ephemeris: the place name is
  the button that opens the form (search, coordinates, date, UTC offset,
  DST), folded away by default (`formOpen`; open anyway when nothing valid
  is entered), so the chart follows the header straight away; "Twilight
  Ephemeris" is now the small eyebrow and the tagline is gone. The month
  export is its own section after the results (grid `order: 3`, full width),
  visible with the form closed. `sky-view-preview.test.js`.
- **Sky View's Find (2026-09-23).** A **Find** button in Sky View's top bar
  lists what's up now (`findList`): the Moon and planets (brightest first),
  named stars of magnitude 1.5 or brighter, and rank-1 constellations 10°+
  up at their label point, each with plain words for where
  (`whereWords`: "low in the south-east", "almost overhead"). **Never the
  Sun**: nobody should be steered into looking at it. Picking one sets the
  shared target (`onPick`, the same one a tap sets, and Aim Assist's). Then
  the bottom line says how to get there (`findGuide`: "Turn left 45° and
  tilt up 18°."; turn left out under 3° or when looking 80°+ up; "That's
  Orion, in the ring." within 4°, which buzzes once on Android and is said
  once to a screen reader), and off screen an arrow sits at the edge
  (`edgePoint`) with the name just inside. A constellation target is drawn
  in amber even with Lines off, named once, above the ring. The list is the
  top bar's last row (flex-basis 100%), so it sits under the buttons however
  they wrap. **`aimTarget` in StarFinder now resolves anything Sky View can
  pick** (`findTarget`: planets, catalogue stars, constellations). It used to
  know only the Sun, the Moon and the navigation stars, so tapping Jupiter
  left Aim Assist and Sky View's Align with nothing. That meant moving
  `skyBodies` and the constellation memos above it: a `useMemo` reading a
  later `const` throws on render. `find.test.js`. **Only what can be seen
  now** (2026-09-24): `findLimit(sunAlt)` is the faintest magnitude the eye
  gets with the Sun at that height (-3.5 by day, -1 to 3° down, 1.5 to 6°,
  4 to 12°, then 6), and planets (`PLANET_MAG`, typical values), stars,
  constellations (from nautical twilight) and deep-sky objects (a magnitude
  brighter than that until dark) are offered against it. At 3 PM Find had
  listed Vega, Arcturus and Orion; now it lists Venus and the Moon.
- **Time travel in Sky View (2026-09-24).** A **Time** button in Sky View's
  top bar opens a slider, a day either way in 15-minute steps, on the same
  live (or drag) view: point the phone where Jupiter will rise tonight.
  `skyShift` (minutes) lives in `StarFinder`; `skyNow = now + skyShift`
  feeds `skyBodies`, `constellationPaths`, `constellationNames` and Sky View's
  `lst` (Milky Way), so Find, the guide and the edge arrow follow the time
  shown. The chip becomes the time ("22:45", with the weekday once it isn't
  today) and the bottom line says "The sky at 22:45, in 7 h 45 min"
  (`timeShiftWords`) with a **Now** button. **Closing Sky View resets it**,
  so the preview, chart and Aim Assist always show now; and **Align is not
  offered while shifted** (`align: skyShift ? null : …`), since it compares
  the drawn sky with the real one. `time-travel.test.js`.
- **Galaxies, nebulae and clusters (2026-09-24).** `deep-sky.json` (4.3 KB,
  all 110 Messier objects, `[id, name, type, mag, ra, dec, size′]`), built by
  `scripts/generate-deep-sky.js` from d3-celestial's `messier.json` at the
  same pinned commit as the constellations (BSD; the licence file names it);
  30 common names, with `NAMES` overrides where d3-celestial's are odd.
  Loaded when the Stars tab opens (`loadDeepSky`), added to `skyBodies` as
  `kind: 'dso'`. `drawDeepSky` draws each at its real angular size (4 px
  minimum): galaxies as tilted ellipses, clusters dashed, nebulae solid, in
  violet; only named objects of magnitude 6 or brighter are labelled (no
  catalogue numbers across the sky) unless picked, when it goes amber.
  **In Sky View and its preview only the one picked is drawn** (owner,
  2026-09-29, from a phone looking toward Sagittarius: the rings "take away
  from the stars view"): unpicked they are not drawn, not tappable and not
  in the screen-reader summary; Find still lists them, and picking one draws
  it in amber with its name. The Stars chart still draws those of magnitude
  6 or brighter.
  Find gains a "Galaxies, nebulae and clusters" group: magnitude 6 or
  brighter and 15°+ up, brightest first, with the kind ("galaxy, high in the
  east"). `theName` says "the Andromeda Galaxy". `deep-sky.test.js`.
  **On the chart and the Console too (2026-09-24):** the Stars chart draws
  those of magnitude 6 or brighter (`chartDeep`, same shapes and violet,
  enlarged 1.6x since 3° is a couple of pixels on a whole-sky disc), naming
  the famous ones of magnitude 5 or brighter after every star's label. The
  Console's highlights offer one showpiece a night (`HIGHLIGHT_DSO`: the
  Andromeda Galaxy, the Orion Nebula, the Pleiades, M13, the Beehive, the
  Lagoon, in that order) when it's 30°+ up in a sky 15°+ dark with the
  limiting magnitude 1.5 past its own, at the first time it's within 5° of
  its best: from a city the Pleiades, not the Andromeda Galaxy. Not on the
  painting, which shows only what the eye would.
- **The observing log is gone (removed 2026-10-09, owner, from the iPhone
  app).** It was added 2026-09-24: the Stars tab's "Your observing log" with
  a Messier checklist, Sky View's **I've seen it**, and Find's "Seen" marks,
  kept in `tw_seen`. All of it was taken out, on the website too, and
  `tw_seen` is removed on load; `/privacy.html` no longer lists it. See git
  history before bringing it back.
- **The space station (2026-09-24).** When the ISS passes over, on the
  Console (a highlight, rank 1, for tonight's best pass and how many more)
  and on the Stars tab (`IssPanel`: the next visible passes in three days).
  - **SGP4, near-Earth only** (`parseTle`, `sgp4Init`, `sgp4At`), ported
    from Vallado's reference (the `sgp4` Python package's `propagation.py`,
    WGS-72): matches it to a centimetre on five element sets. Deep-space
    orbits (225+ minutes) are refused, not got wrong.
  - `issLook(sat, ms, lat, lon)`: TEME rotated by Vallado's `gstimeRad`, the
    observer on the WGS-84 ellipsoid, altitude/azimuth/range, sunlit or in
    a cylindrical shadow, and magnitude (-1.3 at 1,000 km half lit, a
    diffuse sphere's phase). `issSunDir` is its own short solar formula.
    Within 0.01° and 0.2 km of PyEphem, shadow agreeing everywhere.
  - `issPasses`: 10°+ up, sunlit, Sun 6°+ down, at least 30 s; start, top,
    end and why it ends (shadow, setting, brightening sky). `issWords`.
  - **The orbit comes from CelesTrak** (`ISS_TLE_URL`, a fixed URL with no
    location or identifier), fetched at most every 12 h by `loadIssTle`
    (fetch and storage injected, like `pingVisitorCounter`), kept in
    `tw_iss_tle`, used offline for up to a week (`issSatFrom` refuses older
    elements: minutes of drift). `connect-src` allows `https://celestrak.org`;
    `/privacy.html` and the store answers say so. **CelesTrak's CORS could
    not be checked from the sandbox** (its network blocks the host); if a
    browser refuses the response, the Stars tab leaves its panel out
    (it used to say it couldn't get the orbit) and the Console simply has
    no station highlight.
  - **The Stars tab's panel shows the next two passes** (`ISS_OPEN`); the
    rest of the three days sit behind "N more passes in the next three
    days" (2026-09-25: five to eight passes were the tallest thing on the
    tab; 2,536 → 2,262 px with five). `stars-tidy.test.js`.
  - `iss.test.js`.
- **`?sources` (2026-09-25).** Every fetch of another site's data
  (Open-Meteo's forecast, CelesTrak, NOAA SWPC) notes how it went in
  `tw_src` (`noteSource`), and `twilyte.info/?sources` lists them at the
  foot of the page (`SourcesNote` → `SourceList`, `sourceLines`). A CORS
  refusal reaches the page only as a TypeError, like being offline; when
  another source worked within the hour the words say the site refused.
  This is how to settle the CelesTrak and SWPC questions above on a real
  browser. Playwright's routed responses skip CORS, so it can't fake a
  refusal; an aborted request stands in. `sources.test.js`.
- **Tonight on the Moon (2026-09-24).** The Ephemeris's Moon section
  names, for 9 PM on the date shown, up to three features with the Sun 1-10°
  above them (long shadows, still lit; `terminatorFeatures`), sunrise or
  sunset over each with the Sun's height there, and a "Tipped toward us"
  row when the libration is 5°+ (`librationWords`). The Console offers one
  (`kind: 'moonfeature'`, rank 6) on a night with the Moon 5-95% lit and
  15°+ up after dark. `moonLibration(ms)`: Meeus ch. 53, the optical
  libration and the Sun's selenographic place (colongitude), on
  `moonEcliptic`; within 0.06° and 0.25° of PyEphem. `MOON_FEATURES` (24)
  is **generated**: `node scripts/generate-moon-features.js
  MOON_nomenclature_center_pts.dbf` rewrites the line from the IAU
  gazetteer's file (download URL in the script); the descriptions live in
  the script's `PICKS`, and the test checks the two are in step.
  `moon-tonight.test.js`.
- **Jupiter's moons and Saturn's rings (2026-09-24).** A flat section on
  the Stars tab (`PlanetViews`, hook-free) draws each as it is now, or when
  it is next 10°+ up with the Sun 6°+ down within 24 hours
  (`planetViewTime`), north up and west on the right. `jupiterMoons(ms)` is
  Meeus ch. 44's lower-accuracy method (x west-positive, y north, in Jupiter
  radii along its equator; within 0.1 radius of PyEphem); `moonStatus` says
  hidden, transit, or 'near' (within 0.3 radius of the edge, where the error
  could put it either side); moons in Jupiter's *shadow* aren't worked out.
  `saturnRings(date)` is the ring tilt B from Meeus ch. 45's pole and
  Saturn's geocentric place (within 0.3° of PyEphem), positive showing the
  north face. **Saturn is drawn realistically since 2026-09-25**
  (`saturnDrawing(B, W)`, SVG): the globe flattened 0.902 and rounder as
  the pole tips toward us, soft cloud bands (`SATURN_BANDS`) whose edges
  follow each circle of latitude limb to limb, limb darkening, and the
  rings at their Cassini radii (`SATURN_RINGS`: C, B inner and outer,
  Cassini division, A, Encke gap, F). The rings are drawn whole behind the
  globe and only their near half over it, clipped to it (two halves side
  by side left a hairline seam); the faint C ring lets the globe through.
  The svg's ids (`sat-disc`, `sat-limb`, `sat-soft`) are fixed, so two
  Saturns on one page would borrow each other's; the app shows one.
  **Jupiter too (2026-09-25):** a close-up (`jupiterDrawing(moons, W, 34,
  'c')`: flattened 0.935, level belts and zones `JUPITER_BANDS`, soft
  edges, limb darkening, moons as discs of their own size and colour
  `JUPITER_MOON_LOOK` with their initials) over the line of all four,
  whose scale now fits the farthest moon (`k` up to 14). `jupiterMoons`
  also works out the Sun's view, the same angles less the phase angle
  psi: `eclipsed` (in Jupiter's shadow: not drawn, and said) and `shadow`
  (its place on the cloud tops as we see it, drawn as a black dot, and
  said). Against PyEphem (`scripts/jupiter-shadow-reference.py`: its
  sun_visible, and a ray from the Sun through each moon onto the globe):
  3,837 of 3,840 eclipse states, 109 of 112 shadows, none on the wrong
  side, shadow-to-moon offset median 0.02 R. The Great Red Spot isn't
  drawn: its longitude drifts and must come from observers' reports. Gradient
  ids carry a suffix per drawing ('c', 's').
  `planetAltAz` now calls `planetGeo` for its geocentric part
  (tests that extract `planetAltAz` need `planetGeo` too).
  `planet-moons.test.js`.
- **The aurora (2026-09-24).** A highlight when tonight's geomagnetic
  forecast brings the northern (or southern) lights within reach of here.
  `loadKp` fetches SWPC's 3-day Kp forecast (`KP_URL`, fixed, nothing about
  the user) at most every 3 hours into `tw_kp`, using a kept one offline for
  2 days; `parseKp` reads the array-of-arrays shape and objects too.
  `geomagLat` uses the WMM2025 dipole (pole 80.8° N, 72.8° W, as NOAA
  publishes); `auroraEdge(kp)` is NOAA's table, 66.5° at Kp 0 to 48.1° at 9.
  `auroraReach`: overhead under the edge, 'low' toward the pole within 5°,
  'camera' within 9°. `auroraTonight` looks only at the dark hours (Sun 12°+
  down); ranks 0 / 1 / 6. CSP `connect-src` allows `services.swpc.noaa.gov`;
  `/privacy.html` and the store answers say so. **SWPC was blocked from the
  sandbox**: its CORS and current JSON shape are unverified, and a failed
  fetch simply means no aurora item. `aurora.test.js`.
- **Worth a look tonight (2026-09-23).** Under the horizon view's facts,
  `tonightHighlights(plan, lat, lon, bortle, fmt)` (pure, real astronomy,
  every 15 min across tonight's night span) lists up to four things worth
  going out for, most important first: a meteor shower at the rate you'd see
  from here (`meteorRate` with that hour's `skyLimit`; 20+ an hour leads,
  5-20 comes last), two of the Moon/planets/bright ecliptic stars
  (`HIGHLIGHT_STARS`) close together (Moon ≤5°, planets ≤4°, planet-star ≤3°,
  both 8°+ up with the Sun 8°+ down; brighter body named first), an outer
  planet at opposition (≥165° from the Sun), Mercury in twilight, the Milky
  Way's centre when `milkyWayVisibility` allows, new or full Moon, and
  otherwise the brightest planet up after dark. `skyLimit(sunAlt, moon,
  bortle)` is the Console's limiting-magnitude formula pulled out of `live`
  so the highlights use the same one. **Three at most since 2026-09-25**
  (it was four). Flat list, hairlines only
  (`TonightHighlights`), each row led by a 20 px drawing of its kind
  (`highlightIcon`; the first amber, the rest dim, aria-hidden; a new kind
  without one gets a dot, and a test fails until it has its own). `highlights.test.js` runs it on published nights:
  the 2026 Perseid peak, Venus–Jupiter on 9 June 2026, Saturn's 4 October
  2026 opposition, plus a year's sweep for order and length.
- **Share tonight's sky (2026-09-23).** A button under the highlights makes
  a 1080×1350 (4:5) picture: `drawShareCard` paints the Console's scene at
  half size scaled ×2 (so stars and labels keep phone proportions, the
  horizon about 60% down), the place and time over the sky, the hero label,
  verdict and subtitle under it (`wrapText`, two lines at most), the first
  highlight in amber, and "✦ twilyte.info". `shareSkyCard` waits for fonts,
  makes a PNG and uses `navigator.share({ files })` where the browser can
  share files (phones), otherwise downloads `twilyte-tonight.png`. **In the
  iPhone app (2026-10-02, v154)** the web share did nothing and a download
  has nowhere to go, so the picture goes as base64 PNG to
  `TwilyteSharePlugin` (`AppDelegate.swift`, JS `TwilyteShare`, found by
  `nativeShare()`, registered beside the CoreMotion plugin): iOS's share
  sheet, anchored as a popover on iPad. Its Save Image needs
  `NSPhotoLibraryAddUsageDescription` (add-only; nothing collected). The
  picture keeps "twilyte.info" (owner). **The small "Share" link over the
  Console is website-only** (owner, same day): it sends this page's address
  with `?lat=&lon=`, and twilyte.info is to become the apps' website rather
  than the web app, so no app links there. `share-card.test.js`,
  `native-share.test.js`.
- **Files and calendars in the iPhone app (2026-10-09, v162).** Every
  "Add to calendar" (the Console's sunset and sunrise, the sextant window)
  and the Ephemeris's month export (iCal and CSV) clicked a download link,
  which the app's web view drops: none of them did anything on the owner's
  iPhone. All now call **`saveFile(name, text, mime)`**: a browser
  downloads as before; in the iPhone app a calendar goes to
  **`TwilyteCalendarPlugin`** (`AppDelegate.swift`, JS `TwilyteCalendar`,
  `nativeCalendar()`) as events the page reads back out of its own .ics
  (`icsEvents`: title, start and end in ms, notes, alarm in minutes), and
  anything else to `TwilyteShare` as a named file (`fileName`, `fileText`:
  Save to Files, Numbers). One event opens iOS's own event editor, filled
  in, which from iOS 17 needs no permission (Apple's TN3152); on 15 and 16
  it asks for calendar access first. Several (a month) asks "Add 31 events
  to your calendar?", then for **write-only** access, and saves them to the
  default calendar. Info.plist: `NSCalendarsWriteOnlyAccessUsageDescription`
  and `NSCalendarsUsageDescription`; nothing collected (privacy.html's "Your
  calendar", `app-store-privacy-answers.md` 4b). **New download buttons go
  through `saveFile`**, or they won't work in the app. Android's web view
  drops downloads too: the Android app has the same two plugins in Java
  (next entry). `native-files.test.js`.
- **The Android app (2026-11-04, v168; owner: Android next, while 1.0 is
  in App Review).** Never built before; now CI builds it and runs it in an
  emulator (`.github/workflows/android-build.yml`: a debug APK, its
  bundled pages and permissions checked, no CALENDAR, background location,
  storage or AD_ID; then an API 34 emulator where
  `scripts/android-launch-check.sh` installs it with location granted,
  reads the page through the web view's DevTools socket with
  `scripts/android-check.js` (mounted, platform android, both plugins seen
  by `nativeShare`/`nativeCalendar`, `twBack`), presses back on the
  welcome, then again to leave). Its first run caught a `--` inside an XML
  comment, which the resource merger refuses. What the app adds:
  - **`TwilyteSharePlugin.java` and `TwilyteCalendarPlugin.java`**, under
    the iPhone app's JS names and keys (`NATIVE_FILES` is both platforms).
    Share: written to the cache, out through the manifest's
    `FileProvider`. Calendar: one event opens the calendar's own new-event
    screen (`ACTION_INSERT`, no permission; its reminder is the calendar's
    default, so the Play description doesn't promise one); a month opens
    its .ics (`saveFile` now sends `ics` and `fileName` with the events)
    in a calendar app that imports one, else the share sheet. **No
    calendar permission on Android**, matching the iPhone app's add-only
    access; `/privacy.html` says so.
  - **Back** (`MainActivity.java`): Capacitor leaves it to its App plugin,
    which Twilyte doesn't use, so back left the app from anywhere. Now it
    asks the page first: `twBack()` sends an Escape, which Sky View, the
    welcome, Settings and the place picker already close on and now
    `preventDefault`, and returns whether one took it; then the web view
    goes back (Help, Privacy); then the app leaves. **Anything new that
    closes on Escape should `preventDefault` it**, or back skips it.
  - The window background is the header's colour (`colors.xml`): on a web
    view before 140 Capacitor's SystemBars insets the page from the bars
    rather than drawing under them, and the day theme's white there hid
    the bars' light icons.
  - **Found taking the Play shots, fixed for every platform:** Chromium
    (153 here) has `DeviceOrientationEvent.requestPermission`, and with no
    one to ask answers "prompt", which `ensureSensors` read as a refusal
    ("Compass permission was denied"); only "denied" refuses now. And
    Sky View's bottom words are measured (`statusRef`, `footH`, a
    ResizeObserver): at 360 px they ran to four lines, over the fixed
    76 px kept clear, and a star's name and the horizon's E were written
    under them. The top keeps its fixed band (a name beside the buttons'
    short second row is clear of them).
  - Listing: `docs/play-store-listing.md` (texts, graphics, App content
    answers, the closed-test rule for new personal accounts, the upload
    key, and the checks to make on a real phone). Not yet seen on a real
    Android phone at all. `android-app.test.js`.
- **A review for faults users would meet (2026-10-10, v163, owner: "fix the
  ones that affect app users").** Five reviewers read the app in slices and
  a browser sweep ran it as the iPhone app at the poles, the date line, DST
  changes, half-hour zones, a German locale, iPad, landscape and 320 px (no
  crash, no NaN). What was fixed, and the rule each now follows:
  - **Bortle mode**: only the Settings switch stores `manual`. A stored
    class with no stored mode had been read as chosen by hand, but the
    automatic estimate stores its class too, so from the second launch it
    never updated.
  - **Time zones**: `knownTz` (the zone if `Intl` knows it, else the
    device's) and `savedPlace()` (the checked `tw_loc`) wherever a place is
    set or read. An unknown zone from the place search on an older iPhone
    would have crashed every launch once saved.
  - **Console**: the forecast effect takes a new `wxSeq` on every run, and
    a new place clears `wx` until its own arrives; a location fix that comes
    back after a pick (or after the picker was opened over the automatic
    try) is dropped (`geoSeq`, `dropFix`); "Twilight today" is
    `twilightDayEvents`: dawn stages before the Sun's highest point, dusk
    stages after it, into the night; the week planner steps calendar days
    (`localMidnight(mid + 36 h)`); the plan looks 26 h back (nights near
    polar night run over 20 h); polar night's highlights use the next 24 h
    (`hlSpan`); the headline is golden hour from 6° up to 4° down and blue
    hour to 6° down, as the Ephemeris defines them, with dawn words at dawn
    (`live.rising`).
  - **Ephemeris**: `localComputeDay` takes the UTC day before (or after)
    when local noon falls on the next UTC day (Samoa, Tonga, Kiritimati),
    with `photoWindowsFor`; the offset field keeps what's typed; commas are
    decimal points; seasons swap south of the equator; craters only with the
    Moon 5°+ up at 9 PM; the Moon calendar uses the landing day's offset;
    the navigation iCal is nautical twilight only; the CSV has a BOM; the
    DST toggle is a real switch.
  - **Stars**: closing Sky View stops the sensors (CoreMotion in the app)
    and the wake lock unless Aim Assist is open with a target; Align refuses
    with the camera nearly straight up (`alignOk`: it saved a 166° error);
    a picked target is resolved from all bodies (`skyAll`), not only those
    above -12°; a night that never gets 12° dark is one "All night" sextant
    window; the sight form validates and says why; Tab stays in Sky View.
  - **Shell**: `native/capacitor.config.json` sets `SystemBars.style` to
    `DARK`. Capacitor 8 always loads SystemBars, whose default is `.default`
    (a dark clock in Light Mode), and that overrides Info.plist's light
    content. Also: red mode filters Sky View, the charts and the welcome; a
    tab swipe must be mostly sideways (`swipeDir`); the Settings switches
    are named buttons; Privacy and Help clear the status bar and link back
    at the top (the app has no back gesture); the licence link opens the
    website's copy in the app; landscape keeps clear of the notch.
  - **Left as they were**: website-only items (the Share link and city
    pages' links don't carry the zone; a URL place overrides later picks;
    the city pages' "Never (sun stays up)" wording; the service worker's
    cache of each `?lat=` page), "Your location" chips keeping frozen
    coordinates, and typed coordinates dropping the place's zone (by
    design: manual mode). `review-fixes.test.js`, every test checked by
    reverting its fix.
- **The release review of v164 (2026-10-21, owner: "evaluate the app and
  determine if it's at its optimal state for any user"; then "all 12").**
  Five reviewers ran v164 as the iPhone app: a first-time user, offline at
  a dark site, performance and battery, App Review, accessibility. Their
  fixes are written up where each lives: offline (next entry), red light
  mode, the battery (the Console's minute tick, the painting's pacing, Sky
  View's memoised sections), the second accessibility pass, Sun times.
  The rest:
  - **The headline says when tonight is cloudy** (owner's choice). Under
    100% cloud and rain it said "Excellent stargazing" while the week said
    "Poor, rain likely". `tonightGlance(live, tonight)` takes
    `clearDarkScore`'s verdict for the dark hours ahead (`wxTonight`): when
    even its best two hours are "cloudy" or "rain likely", the stargazing
    heads become "Dark, if it clears" / "Good, if it clears", and the line
    says "Cloud is forecast for tonight." Clear, some cloud, or no
    forecast: as before. The painting stays clear.
  - **Nautical twilight in a stargazer's words**: it said "the sextant
    window is open" on the Console.
  - **A shower "peaks tonight" on its peak night only.** It was any night
    at 80% of the peak's rate, two days either side for the Orionids.
    `METEOR_SHOWERS` rows gained the Sun's longitude at the peak (IMO's
    working list, **for the equinox of 2000**: until 2026-12-22 they were
    compared with the Sun's longitude of date, and every peak came out nine
    hours early), and `showerPeakMs` finds when the Sun gets there (the
    mean day drifts about six hours a year); `showerPeakWords(sh, start,
    end)`: a peak in tonight or within 12 hours of it is tonight's, so one
    by day makes both nights around it peak nights, and the others count
    from the nearest ("peak tomorrow night", "peaked 2 nights ago").
    `sunRaDec` returns the Sun's longitude for it (`lon`); the alerts'
    `sky.js` was regenerated.
  - **Highlights from now, not from sunset** (`tonightHighlights`' `now`):
    at 2 AM it quoted 18:48 and 23:18.
  - **"Your location" is never a title**: calendar events say "Sunset" (or
    "Sunset at Moab, UT"), and the sight form names the coordinates
    (`placeName`).
  - **"iPad", not "phone", on an iPad** (`deviceWord`: iPadOS's WebKit
    says Macintosh; more than one touch point gives it away), in every line
    that says to move or point the device.
  - **Store**: build 2 (`CURRENT_PROJECT_VERSION` 2; build 1, submitted
    2026-10-06, has none of v162-v165 and must not be released), the
    support address, the privacy policy's table of services (CelesTrak and
    NOAA were missing) and wording (the motion sensors don't ask first in
    the app; the forecast is kept up to a day), and review notes without
    the website's Pro. `docs/app-store-listing.md` says how to ship build 2
    and to untick Mac and Apple Vision availability (no motion sensors
    there).
  - Left: the Ephemeris lists the day's moonset even when it comes before
    the moonrise (an almanac's day, correct). **Fixed since (v170,
    2026-11-06):** the whole-sky chart's names are boxes as wide as their
    words, kept clear of each other and of their stars' dots, to the right
    of the point or else the left, brightest star first (named faintest
    first, as drawn, Bellatrix had taken Betelgeuse's place), each written
    once (`star-chart.test.js`); Sky View's bottom words sit on a wash of
    `--sky-shade-rgb` fading up from the foot (`sky-view-preview.test.js`).
- **Offline at a dark site (2026-10-21, a review of v164 run as the iPhone
  app with every outside request refused, in Utah at night).** The main way
  stargazers use it. What changed, and the rule each now follows:
  - **The forecast follows you a little.** Offline, the Console falls back
    to the nearest saved `tw_wx_*` within 25 km that `wxCacheUse` still
    accepts (`nearestWx`, `wxSaved`), not only this place's own key: keys
    are the place to 0.01°, so a fix 2 km from where the forecast was
    fetched found nothing. The age line says how far away from 1 km
    ("Forecast from 3 hours ago, for a place 2 km away.", `staleNote`'s
    `km`), on the twilight section and now in the week planner too.
  - **No forecast is said, not left blank.** Once a fetch has failed with
    nothing to fall back on (`wxNone`, from `netWhy`: 'offline' for a
    TypeError or `navigator.onLine` false, else 'failed'; null while the
    first is still loading), the twilight section says it where the sunset
    colour goes and the week planner keeps its heading and says it there
    (`noWxWords`: "No cloud forecast without a connection, so no sunset or
    sunrise colour. The times above don't need one.").
  - **Boston is an example, not your sky.** With no fix and nothing saved,
    `loc` is `PRESETS[0]` itself, and `standIn` is that identity (any
    chosen, found or saved place is a new object, even a chosen Boston).
    The header says "Boston (example)", it isn't written to `tw_loc` (the
    next launch asks out loud again), and the welcome says "Twilyte needs
    your place to show your sky." with "Choose your place" first and "See
    Boston's sky for now" under it.
  - **A refusal and no fix are told apart** (`geoFailWords`): "Location is
    off for Twilyte. Search for your town, or turn it on in Settings >
    Privacy & Security > Location Services." (the iPhone app, by
    `appShell()`; "your browser's settings" on the website), and
    "Couldn't find your position. Try again outside, or search for your
    town." The Stars tab says the same, pointing to the Console.
  - **Coordinates on the Console's place panel** (`parseCoord`,
    `coordsPlace`: commas as decimal points, a degree sign, N/S/E/W either
    side; named "38.57°, -109.55°", the device's zone), the one way to set
    a place by hand offline; an offline search says to use them.
  - **With a saved place, a quiet try that found no fix says so** under the
    painting (`geoNote`, `geoMissWords`: "Couldn't update your location.
    Showing Home." and Try again), shown while `geoMiss === loc`, so any
    new place clears it. A refusal there stays silent: the person's choice.
  - **The GPS on a second try** (`locate`): the try on opening asks at low
    accuracy (8 s; the app's plugin waits 20 s), then once more with
    `enableHighAccuracy` for 30 s unless refused; a tap asks for the GPS at
    once. In airplane mode only the GPS can answer. **Needs a device
    check**: whether an iPhone in airplane mode answers the low-accuracy
    request at all, and whether 30 s is enough for a fix there.
  `offline.test.js`.
- **Red light mode is red (2026-10-21).** An accessibility review of v164
  found it wasn't: its filter (`saturate sepia hue-rotate brightness`)
  turned white into grey (#b2b0a9), so Sky View, the painting's stars and
  Moon and the charts stayed grey-white, and Sky View's on and off chips
  came out the same; the words over the painting, the night ribbon and the
  twilight dots never went through it; and the red tokens carried green and
  blue (`--ink-faint` 2.0:1, `--ink-dim` 3.3:1). Green and blue are the
  light that undoes dark adaptation, the one thing the mode is for. Now:
  - **The tokens are pure red** (`:root` in the red `<style>`, so the
    overscroll and the welcome follow): `--ink` `#ff0000`, `--ink-dim`
    `#f40000` (4.6:1 on the lightest surface), `--ink-faint` `#c80000`
    (3.3:1), surfaces `#0a0000` to `#1e0000`, theme-color `#0a0000`. Pure
    red tops out at 5.3:1 on black, so `--ink` is only a step above
    `--ink-dim`; faint is held to large-text 3:1 so the hierarchy keeps a
    step. Every `:root` token with any green or blue in it is one red mode
    sets (`red-mode.test.js` fails otherwise), so **a new colour token
    needs its red value too**.
  - **What is painted goes through a red film**: `RED_LIGHT_MATRIX`, an
    inline SVG `feColorMatrix` (`#tw-red`, sRGB) that keeps each pixel's
    red and drops green and blue, used as `filter: url(#tw-red)` on the
    same elements as before (the hero's and the chart's canvases, svgs and
    canvases in `main`, the Sky View and welcome dialogs). White becomes
    pure red, blue black. Not a grey from luminance: that dims pure red to
    30%, and the red tokens inside filtered pictures (the Ephemeris chart's
    labels, icons in `currentColor`) would have gone dark; the film leaves
    pure red as it is, so filtering twice is filtering once. Each canvas
    is filtered itself, never a container: Safari draws `url()` filters in
    software, and a moving layer (the twinkle, the tilting ground) inside a
    filtered container would refilter all of it every frame.
  - **Colours that were written out in code are tokens** with their old
    values, so normal mode is pixel-identical (checked on all five
    screens): `--sky-ink-rgb` (the date and "Dark until" over the painting,
    the preview's words), `--accent-rgb` (brass edges of buttons),
    `--sky-shade-rgb` / `--sky-glass-rgb` (the preview's fades and
    buttons), `--band-moon`, `--dot-rise`, `--dot-astro` (`TWILIGHT_DOTS`),
    `--ink-prose` (the almanac). The bands and dots in red are the old
    colours' brightness (0.3 R + 0.59 G + 0.11 B), so dusk still darkens
    along the ribbon. All three tabs use `RED_PAGE_BG` (the Ephemeris and
    Stars kept the navy `PAGE_BG`), and the Ephemeris's dots, which key its
    chart, take `redFilm`, the same film in code.
  - **Sky View's on chips are filled** in red (`--chip-on`; normal mode
    falls back to the off fill), since through the film brass and white are
    the same red.
  Measured in Chromium as the iPhone app (Moab, night): over every pixel
  brighter than 64, green and blue are under 7% and 10% of red (text edges
  on the dark navy shadows); none above 15 anywhere. **On the owner's
  iPhone (v166, 2026-10-28)** the film worked on the sky and on Sky View's
  words, but **WebKit leaves an element with a backdrop blur out of its
  parent's `url()` filter**: Sky View's chips stayed white and brass. Red
  mode now turns `backdrop-filter` off inside the filtered dialogs (v167),
  so anything with a blur inside one is filtered with the rest; Chromium
  can't show this, so a new blur in a filtered container needs a device
  look. `red-mode.test.js`.
- **First-run welcome (2026-09-23).** On a first visit to the Console
  (no `tw_welcomed`, no `?tab=` deep link) `WelcomeSky` covers the screen
  with the same painting the hero draws, from the same scene, fading in as
  it loads and repainting when the location arrives, with one line
  (`welcomeLine`: "Finding your sky…", then "This is the sky over <place>
  right now.", "you" for a device location), a "Show me tonight" button and
  "Not here? Choose your place", which opens the place picker. Closing
  writes `tw_welcomed` and fades it onto the dashboard already laid out
  beneath. It is a portal into `<body>`: the tab content's fade-in makes a
  stacking context that kept a fixed overlay under the bottom tab bar
  whatever its z-index. Escape closes it. **The store screenshot generators
  set `tw_welcomed`**, or every shot would be the welcome. `welcome.test.js`.
- **Ephemeris: real time zones and the painted day (2026-09-22, #84).** The tab
  used to open on a hard-coded New York solstice (2026-06-21) with a hand-set
  "UTC-5 +DST", so anyone elsewhere — or anyone after a daylight-saving change —
  got wrong times until they noticed. It now opens on **today, at the Console's
  saved place (`tw_loc`), in that place's IANA zone**; `zoneOffsets(tz, Y, Mo,
  D)` gives the offset for the date shown (read at local noon; standard = the
  smaller of the January and July offsets, so both hemispheres work; never
  "std + 60" — Lord Howe's DST is 30 min). Typing coordinates, the offset, Auto
  or the DST toggle switches to manual (`tz = null`), carrying the current
  offset over so nothing jumps; "Use my location" uses the device's zone. A
  place/date bar with ‹ Today › (`shiftDate`) sits under the title; on a phone
  the form moves below the results (CSS `order`). The chart's flat bands are
  replaced by the day's actual sky (`daySkyStops` → an SVG gradient of
  `skyColors` along the day), stars where the Sun is well down, the Moon's
  track (`moonDayTrack`, parallax-corrected) and a "now" line. The CSV month
  export gives **each day its own offset** — it applied one to the whole month,
  so every day after a DST change was an hour out. **The altitude scale is fixed,
  -24° to 90°** (2026-09-23): it used to top out at the day's highest Sun
  + 4°, so every curve nearly touched the top and a 20° winter noon looked
  as high as a 70° summer one — the owner found it "exaggerated". Now 30°,
  60° and 90° are labelled, the painted sky stops at the horizon, and below
  it is dark ground with the twilight bands faintly tinted. The painted day uses
  skyColors' overhead colour (`s`), not the middle band (`m`), whose dusk
  pinks made a magenta stripe down the chart; a touch cancelled by a scroll
  now clears the readout (it stuck on iOS); the Moon label stays inside. Below 560 px the chart is drawn
  at its shown width, one viewBox unit per pixel, at 4:3 (it was 820×380
  scaled to ~340 px: 4 px labels; then nearly square, which made a correct
  48° noon look like a spike — the owner asked why the arch was so high);
  wide screens keep 820×380. The band names (Civil,
  Nautical, Astro., Night) sit under the Sun's highest or lowest point,
  whichever is further from the band (`bandLabelX`); at the right edge they
  ran into dusk and the "now" line. City search at the top of the form uses the same
  `geocodePlaces` as the Console (Open-Meteo geocoder); a chosen place
  brings its own IANA zone, and if the date shown was today it moves to the
  new place's today (it can already be tomorrow there). It does not write
  `tw_loc` — the Console's saved place stays the Console's.
- **Ephemeris: golden and blue hours, moonrise and moonset (2026-09-24).**
  Under the times, two flat sections for the date shown:
  - **For photographers**, from `photoWindows(lat, lon, p)`. Golden hour is
    the Sun from 4° below to 6° up; blue hour is 6° to 4° below. The
    sub-lines say so, since definitions vary between sources.
  - **The Moon**, from `moonRiseSet(lat, lon, startMs)`: the Console's
    topocentric `moonAltSeen` scanned over the local day, plus % lit.
    "No moonrise today" happens about once a month, which is real, not a
    bug.
  - The CSV export gains six columns, and iCal a "photography" mode.
  - `computeDay` is untouched, so `twilight-calc.js` and the city pages
    need no port. `ephemeris-extras.test.js`.
- **Ephemeris: the Moon this month (2026-09-24).** A calendar of the month
  shown (`MoonMonth`, hook-free): each day's Moon at local noon as an SVG
  phase shape (`moonPhasePath(k, r)`, lit on the right, mirrored when waning
  or south of the equator), the principal phases' days in amber, and under
  it New Moon / First quarter / Full Moon / Last quarter to the minute in
  local time. A tap opens that date. `moonPhases(t0, t1)` finds them (6-hour
  steps, halved to a minute) and `moonMonth(Y, Mo, offOf)` puts each on its
  local day with that day's own offset. "Upcoming sky events" uses the same
  phases; it stepped a day at a time before. `moon-calendar.test.js`.
- **Eclipses (2026-09-24).** An "Eclipses" section on the Ephemeris (the
  next four, three years ahead, computed 300 ms after painting: ~100 ms of
  arithmetic) and a lead highlight on the Console on the night of a lunar
  eclipse (partial or total, or penumbral of magnitude 0.9+, the Moon up).
  - `lunarEclipse(tFull)`: the Moon against the Earth's shadow by Danjon's
    rule (`lunarShadow`), magnitudes and contacts P1 U1 U2 max U3 U4 P4.
  - `solarEclipseGlobal(tNew)`: gamma, and total/annular decided on the
    shadow's axis (the hybrids of 2023 and 2031 come out total, as NASA has
    them at greatest eclipse).
  - `solarEclipseLocal(tNew, lat, lon)` through `solarView`: vectors from the
    Earth's centre with the observer on the **ellipsoid** at their geodetic
    latitude. On a sphere (as `moonTopo` does it) Madrid and Reykjavik came
    out 0.01 either side, enough to move the edge of totality past them.
  - `sunState` is the Sun from Schlyter's theory **less 20.5″ of
    aberration** (an eclipse is where the Sun is seen); `sunHcZn`'s short
    formula is a few arcminutes out, a quarter of an hour at a contact.
  - `eclipsesBetween` looks only at new and full Moons within 1.7° of the
    ecliptic. `eclipseWords(e, lat, lon, fmt)` says what can be seen from
    here: totality or the partial phase with times, the Moon or Sun rising or
    setting partway, "Not seen from here", and eclipse glasses for any solar
    eclipse. A penumbral eclipse under 0.7 "grazes the outer shadow: nothing
    to see".
  - `eclipses.test.js` against PyEphem and NASA's catalogue.
- **Star Finder sky chart** — the whole sky on one disc at the top of the
  Stars tab, replacing the 184 px, 57-dot compass dial. Stereographic
  (`chartXY`), because an equidistant disc squashes constellations near the
  horizon into unrecognisable arcs. **North up, EAST ON THE LEFT** — the
  convention for a chart held up against the sky, and the mirror of the old
  dial, which was a plan view; cardinal letters on the rim keep it
  unambiguous, and `star-chart.test.js` pins the handedness. Draws the full
  `stars.bin` catalogue, constellation lines, planets, the Moon at its phase
  with the lit limb turned toward the Sun (`drawMoonDisc` gained an angle for
  this), Polaris, and the recommended three-star fix as rings joined by a
  dashed triangle so the cut can be judged by shape. The catalogue and lines
  now load when the Stars tab opens rather than when Sky View does. Recomputed
  once a minute (`minuteKey`): ~2,500 positions is too much for the tab's 30 s
  tick.
- **Visit counter** — the "N visits" total in the header. Two halves:
  - **Client, `pingVisitorCounter(show)` in `index.html`.** Pings the Worker
    at most once per `COUNTER_WINDOW_MS` (24h), tracked in `tw_counted_at`,
    and shows the cached `tw_count` in between. The window is enforced here
    because the Worker can only recognise a visitor by IP, and a phone's IP
    changes with its network. Four rules, each tested in
    `visitor-counter.test.js`: check `r.ok` before trusting the body (the
    Worker's errors are `{"count":0}` with status 500, and 0 passes a typeof
    check); write the window only on success; **return immediately when
    `window.Capacitor` is present** — the counter is website-only; and
    **return unless `location.hostname` is `twilyte.info`**, because a page on
    localhost or a preview host still reaches the live Worker (CORS only
    blocks reading the reply) and would count a developer as a visit.
  - **Worker, `worker/`** (`twilight-counter.ken-b39.workers.dev`),
    committed 2026-09-22 from the dashboard copy — before that it existed only
    in Cloudflare. Dedupes by a salted hash of `visitorKey(ip)` in KV with a
    **24h TTL** (1 year before 2026-09-22). `visitorKey` keeps IPv4 as is but
    reduces IPv6 to its /64, because OS privacy addresses rotate the second
    half (often daily) and made one visitor look new at every rotation.
    (Since 2026-09-22. IPv4 keys didn't change; each IPv6 visitor was counted
    once more that day because their key did.) The salt is the `IP_SALT`
    Worker secret, never in the repo, because the repo is public and a salted
    IPv4 hash is only as private as its salt. **Merging does not deploy the
    Worker**; Pages serves only the static site. Deploy with `npx wrangler
    deploy` from `worker/` on `main`, so what runs matches the repo (needs
    `npx wrangler login` on the machine). First deployed from the repo
    2026-09-22 (`0bba4ff8`); live as of this writing: `2017aee9`, the /64
    change. `npx wrangler deployments list` shows what is actually live.
  - **Page views of the site's own pages** (2026-12-07, website plan
    Phase 4): each generated page ends in a hidden image from the Worker's
    `/page?p=<name>`, which writes one Workers Analytics Engine data point
    (dataset `twilyte_pages`, binding `PAGES`) holding the name only: no IP,
    no hash, no KV write (KV's free writes belong to the visit count). It
    counts only names matching `PAGE_NAME`, with a `https://twilyte.info/`
    Referer, from a non-crawler. **Deploy the Worker before the pages that
    load it go live**: the older Worker treats any path as `/` and would
    count each page view as an app visit. How to read the counts:
    `worker/README.md`. A new top-level page needs `PAGE_NAME` widened
    (`site-pages.test.js` fails until it is); new guides are covered.
  - **Checking the live Worker can inflate the count — every GET is a
    potential visit.** Verify a deploy with `curl -4` from a machine whose
    IPv4 address was already counted: expect `"new":false` and an unchanged
    total, which also proves the salt is right (a wrong salt means a different
    hash, so `"new":true`). Don't use a plain `curl`: a dual-stack machine may
    go out over a temporary IPv6 address the Worker has never seen, and count.
    That happened once, 435 -> 436. To see which address you are using, ask
    `https://www.cloudflare.com/cdn-cgi/trace` (`ip=` line), never the
    counter. One live machine can't exercise the /64 logic anyway (it needs
    two addresses in one prefix); `worker.test.js` covers that.
  - **The total counts visits, not people.** With both windows at 24h, one
    browser visiting on five different days adds five, so the header says
    "visits". Within 24h it's one per browser; a phone and a laptop are two.
  - **Three documents depend on this code staying as it is:**
    `/privacy.html` (says the hash is kept 24h, and that the apps never
    contact the counter), `docs/app-store-privacy-answers.md` (answers "not
    collected" for Usage Data / App activity *because of* the Capacitor
    guard) and `worker/README.md`. Change the TTL, the guard, or what is
    sent, and update all three in the same PR.
  - **Why the Capacitor guard exists** (reasoned from the code, not seen on a
    device): the apps' origin isn't on the Worker's CORS allow-list, so the
    count could never display there — but a plain GET needs no preflight, so
    every launch still reached the Worker and was counted. That is data
    collected for nothing, which both store forms would have had to declare.
- **Clear-and-dark alerts (2026-09-23; built, waiting on a deploy)** — a web
  push notification around 4 PM local when tonight scores 78+ (the score's
  own "clear & dark") at the Console's place. Owner decisions: **web push
  only** (browsers and the installed PWA; iPhone only from the Home Screen,
  iOS 16.4+; the native apps don't show it, `alertsSupport` returns
  `'native'`), and **free for everyone**. Two halves:
  - **Worker, `alerts/`** (`twilyte-alerts`, its own KV namespace, *not* the
    counter's, so the counter's privacy statements stay true). `/key`,
    `/subscribe`, `/unsubscribe`, and an hourly cron, `runAlerts`: whoever's
    local hour is `ALERT_HOUR` (16) and hasn't had today's alert, one Open-Meteo
    forecast per rounded place, `clearDarkScore`, send if ≥ `MIN_SCORE` (78).
    Subscriber data lives in KV *metadata* (`lat`/`lon` to 0.1°, `tz`, `h24`,
    `last`), so the run lists and writes only on a send. Endpoints must be real
    push services (`PUSH_HOST`); 404/410 deletes. `alerts/package.json` makes
    it ES modules, which is what lets the tests `import()` the real files on
    Node 20 (the counter's test evaluates text instead).
  - **`alerts/src/sky.js` is GENERATED** from `index.html` by
    `node scripts/generate-alerts-sky.js` (a verbatim copy of `sunAltitude`,
    `moonState`, `scoreHours`, `summarize`, `clearDarkScore` and helpers), and
    `alerts.test.js` fails if it's stale. **Change the score in `index.html`,
    re-run the generator, redeploy the Worker.** Merging does not deploy it.
  - **`src/push.js`**: RFC 8291 encryption and RFC 8292 VAPID on WebCrypto,
    no dependencies; `encryptPush` matches the RFC's appendix A example byte
    for byte (taken from the working group's source; rfc-editor.org is
    blocked here).
  - **App**: `ClearAlerts` (hooks) → `AlertsRow` (hook-free) before the week planner,
    `alertsOn`/`alertsOff` with the window injected, `tw_alerts` holds what the
    Worker was told so a place change resubscribes quietly. Permission is
    asked **before** any other await (Safari drops a prompt after one).
    `sw.js` shows the notification (`tag` replaces, tap focuses or opens).
    CSP `connect-src` allows the Worker. **Hidden until `ALERTS_LIVE`**
    (`?alerts=1` shows it anyway, to try a fresh deploy).
  - **Deploy (owner):** `alerts/README.md` steps: create the KV namespace,
    `node scripts/generate-vapid.js` (public key into `wrangler.toml`, private
    via `wrangler secret put VAPID_PRIVATE`, never in the repo, made **once**),
    `npx wrangler deploy`, try `?alerts=1`, then flip `ALERTS_LIVE`.
  - Headless Chromium here refuses push subscriptions ("permission denied"),
    so the browser checks stub `pushManager` with the service worker blocked
    (Playwright can't route a SW's requests), and deliver a push to `sw.js`
    through CDP `ServiceWorker.deliverPushMessage`. A real subscription is
    untested until the owner deploys.
  - `/privacy.html` has a "Clear-sky alerts" section describing exactly what
    the Worker keeps; change one, change the other.
- **The Twilight Almanac (2026-09-23)** — the Console's "Tell me a twilight
  fact" card deals from `facts.json` (336 facts, `{id, tag, title, body}`),
  fetched on the first tap by `loadFacts()` and precached by `sw.js` and
  bundled by `native/sync-web.js`. It was an inline `FACTS` array of 111;
  the owner asked to triple it and cut repeats. 44 of the original 111 were
  corrected or replaced in the same pass (wrong figures, muddled claims,
  three near-duplicates). **ids are slugs of the titles and must stay
  stable**: `drawFact(ids, deck, rand)` (pure, tested in `facts.test.js`)
  keeps a deck in `tw_fact_deck` of what this reader has seen, so nothing
  repeats until all 336 have come up, across visits; a new fact is simply
  unseen, a removed one forgotten, and a round never starts with the fact
  that ended the last. Renaming an id makes that fact unseen again, which is
  harmless but avoidable. Keep facts accurate and plain (the voice rule), use
  curly quotes (the test rejects straight ones), and check for an existing
  fact on the same topic before adding one.
- **`twilight-times/`**: static SEO landing pages, one per city (e.g.
  `new-york-ny.html`), generated by `scripts/generate-city-pages.js` from a
  curated `CITIES` list in that script. Each page has its own standalone CSP
  (`script-src 'self'`, no inline scripts — separate from index.html's
  hash-gated CSP, so editing these never touches the 5-script hash system)
  and loads the shared `twilight-times/twilight-calc.js`, a hand-written
  vanilla-JS port of index.html's `computeDay`/`solarParams`/`eventUTC`/
  `fmtLocal`/`tzOffset` (Ephemeris tab's NOAA solar-position algorithm).
  Times are computed **client-side at view time**, not baked in at generate
  time, so pages never go stale — no rebuild schedule needed. If those
  functions ever change in `index.html`, port the change to
  `twilight-calc.js` too (verified once by cross-checking against the
  Ephemeris tab directly — see git history for the check). Re-run the
  generator after editing the `CITIES` list; it rewrites all pages, the
  `twilight-times/index.html` hub, and appends/updates the corresponding
  `sitemap.xml` entries (idempotent — safe to re-run any time).
  Deliberately **not** added to `sw.js`'s precache list — these are
  low-traffic content pages, not core app shell, so normal network-first
  navigation is sufficient.
  **129 cities since 2026-09-25** (from 30): more US metros and dark-sky
  towns, and big cities across every latitude band and time zone (Tromsø,
  Fairbanks, Lake Tekapo, San Pedro de Atacama; slugs have accents taken
  off). Each page links **into the app on its own place**: "See tonight's
  sky over Boston" (the Console) and "The full day for Boston, MA" (the
  Ephemeris), both carrying `lat`, `lon`, `name` and `tz`, which
  `urlPlace(search)` in `index.html` reads for all three tabs. Before, the
  link sent `?tab=ephemeris&lat=&lon=`, which the Ephemeris ignored (it
  opened on the reader's saved place), and the Console showed bare
  coordinates on the reader's clock. Up to four "Nearby" cities within
  1,500 km. The small grey labels use `#888174` (AA). `city-pages.test.js`
  reads every page's links the way the app does.

## Sky View orientation pipeline

Orientation is a **quaternion** from the moment an event arrives. Never
smooth, combine or reason about alpha/beta/gamma directly: at beta = 90 only
alpha + gamma is defined, and as the phone rolls past gamma = ±90 the browser
switches representation, (a, b, g) → (a+180, 180−b, g−180), so two readings
0.2° apart physically differ by 180 in two angles. Filtering those one at a
time lands the view 180° away (measured; see `fusion.test.js`).

Flow, all in `index.html`:

```
event --quatFromEuler--> sample --fuseOrientation--> state --fusedView--> orient.q
orient.q --correctView(headingCorr)--> viewQ --> aimOf / screenUpAz  (Aim Assist)
                                           \--> viewBasis --> toScreen   (Sky View)
```

- **Fusion is a complementary filter.** The smooth gyro-based *relative*
  stream (Android plain `deviceorientation`; iOS alpha) drives the view. The
  noisy *north* source (Android `deviceorientationabsolute`; iOS
  `webkitCompassHeading`) only estimates one slow yaw offset (`NORTH_SMOOTH`),
  after averaging its first `NORTH_SETTLE_SAMPLES` readings so the estimate
  does not start from whichever single reading arrived first.
  A device with no relative stream falls back to the absolute one directly.
  **This inverts the pre-quaternion handler**, which discarded Android's
  relative stream once the absolute one appeared.
- **iOS heading axis — SETTLED ON HARDWARE 2026-09-22.**
  `webkitCompassHeading` is the bearing of the **camera / back of the phone**,
  not of its top. Two Sensor details readouts from an iPhone aimed at the
  Moon (in `fusion.test.js` as `IPHONE`) decide it: read as the camera the
  view lands 5° and 19° from the Moon's true bearing — ordinary magnetometer
  error — read as the top it lands 180° and 158° away. The app had assumed
  the top, so `yawFromHeading` captured an offset while the phone lay flat
  and then drew the sky *behind the observer* when it was raised; Aim Assist
  reported "aimed at az 331" while the phone pointed at az 149, tilt correct
  the whole time. Now: the heading is trusted whenever the camera axis is at
  least `NORTH_MIN_HORIZ` from vertical — which is exactly when aiming — and
  ignored with the phone flat, where the camera points at the ground and its
  bearing means nothing. **The lesson is the one this file already carried:
  every synthetic test agreed with the assumption because they all built
  their heading out of it.** Two of them literally constructed the heading
  from the top axis; they were rewritten, not patched.
- **...but only below beta ~135 — OPEN since 2026-09-25.** Two earlier
  readings (2026-09-16, `IPHONE_STEEP` in `fusion.test.js`) were taken
  tipped further back than any of the four above: beta 132.6 fits the
  camera, but beta 136.1 — real Polaris centred — fits the **top** (0°) and
  is 176° out as the camera. The one rule that fits all six: the heading is
  the bearing of whichever of the top and camera axes is **more horizontal**
  (they swap at beta 135 with no roll, camera 45° up — about where Polaris is
  from 42° N). That rests on a single reading near the swap, so it has not
  been adopted: `yawFromHeading` still reads the camera only, and a `todo`
  test ("reading #2 through the fusion lands on Polaris") records the gap
  without failing CI. Adopting the rule — ideally holding north in a band
  around the swap, where either axis could be meant — is an owner decision.
- **iOS heading reference — MAGNETIC north since build v109 (2026-09-24).**
  A fourth reading (v107, 42.09, -72.62: camera on the Moon at true az
  152.7, alt 31; `webkitCompassHeading` 168, "way off to the left") settled
  it by weight of evidence. Heading minus the Moon's true bearing, over all
  four: +4.8, +18.5, +5, +15.3. Every one errs the same way, mean +10.9,
  about the local declination (13.3° W); read as magnetic they scatter
  around −2.4. So iOS headings are now `trueNorth: false` and declination
  is applied, as on Android. `fusion.test.js` pins the four readings and
  that comparison, and `heading-reference.test.js` checks this reading end
  to end (corrected to within 4° of the Moon). The note below is kept for
  the history; its conclusion was reversed with more data.
  **Align was also undiscoverable**: its row only appeared once a target was
  picked, and nothing said so. Now, with sensors live and nothing picked,
  Sky View's bottom offers **Align on the Moon** when it's up (picks it),
  otherwise "Tap a bright star or planet you can see, then Align."
  **Sensor details is the top bar's last row** (2026-10-02, like Find's
  list) with its own Close: at a fixed height it covered the Sensors button
  whenever the buttons wrapped to two rows (owner's iPhone).
- **The iPhone app reads CoreMotion (2026-09-24, v111; on a device 2026-10-02).** In the
  Capacitor app, Sky View's orientation comes from CoreMotion's fused
  attitude in the true-north frame, the source native sky apps use, via
  `TwilyteMotionPlugin` in `native/ios/App/App/AppDelegate.swift` (JS
  `TwilyteMotion`; registered by `TwilyteBridgeViewController`, which the
  storyboard now names). `nativeMotion()` finds it (iOS only); the effect
  then skips the browser's events and feeds `{kind:'abs'}` samples through
  the same `publish` step. `iosAttitudeToEnu(r, g, dir)` converts the
  matrix and **uses gravity to decide which way round it goes** rather than
  trusting the docs (a wrong guess mirrors every bearing). One band of
  compass directions can't be told apart by gravity, so the decision waits
  until the phone turns out of it and is then kept. Sensor details shows
  "iOS CoreMotion" and the frame. **Confirmed on the owner's iPhone
  (2026-10-02, build v152, 42.10, -72.45, about 01:27 UTC):** Altair in
  the reticle read az 217°, alt 51°; Altair was at az 217°, alt 51.3°
  (worked out separately). Frame true north, matrix `refToDevice` (the
  usual reading of CMAttitude, chosen by gravity), compass ±5°, no
  declination applied, which is right for a true-north frame.
  `native-motion.test.js` (W3C matrix written out independently,
  CoreMotion simulated both ways, a physical "camera east" pose, Swift and
  JS names in step) and `native/README.md` for the device check.
- **(Superseded) iOS heading reference — kept as TRUE north (2026-09-23, build v100).**
  A third iPhone reading (42.11, -72.54, declination 13.3° W; Moon at az 120,
  alt 12; `webkitCompassHeading` 125) drew the Moon 6° left of the real one.
  Treating iOS as magnetic and applying declination would make it 7° out the
  other way, and the confirmed earlier reading 8.5° out, so the true-north
  assumption stays; the residual 5-6° is ordinary phone-compass error.
  The fix is the user's Align, which Sky View now carries itself (bottom
  row once a body is picked: "Put the real one in the ring, then Align",
  plus Reset), wired to the same `alignHere` as Aim Assist. Sensor details
  also shows iOS's `webkitCompassAccuracy`. The reading is in
  `fusion.test.js` as the third `IPHONE` sample.
- **One corrected rotation.** `viewQ` is computed once in `StarFinder` and
  passed to `SkyDome` as a prop; both Aim Assist and Sky View read that one
  object, so they cannot disagree (the v1.3 bug class).
- **Align can't save a wild correction (2026-10-27, v166).** The owner's
  iPhone drew Sky View "not even close" on v165: CoreMotion was right (true
  north, ±5°), but Sensor details showed Manual correction +123°, saved
  earlier and applied on every visit. Reproduced: "Align on the Moon" picks
  the Moon and Align appears almost where it was, so a second tap saved the
  Moon's bearing less wherever the camera pointed (87° and 162° in two
  runs). Now Align refuses a correction over `ALIGN_MAX` (30°) when north
  comes from a compass (`orient.abs`; `alignTo`, `alignFar`) and says why
  (`alignFarWords`, in Sky View's row and Aim Assist's note). The limit is
  on the correction left, not the step, so aiming at the real body still
  undoes a wrong one, and a relative heading is unlimited (Align sets north
  there). Sky View's Align ignores a tap within `ALIGN_SETTLE_MS` (1 s) of
  a pick, and its Reset chip shows with nothing picked whenever a
  correction is in use. **When Sky View is wrong on a device, read Manual
  correction in Sensor details first**: `tw_aim_offset` outlives builds.
  `orientation.test.js`, `components.test.js`.
- **A sensor reading re-renders only StarFinder and SkyDome (2026-10-21).**
  `orient` is state in `StarFinder`, so every reading (30 a second from
  CoreMotion) re-renders the tab; the sections under the dialog went with
  it. They are now `memoOf(...)` (React.memo, made once per component):
  `SkyViewPreview`, `SkyChart`, `PlanetViews`, `IssPanel`, with props that
  hold still between readings (`openSky` and the time words via
  `useCallback`, deps including `h24`, since memoised sections see the
  12/24-hour switch only through props; the preview's header via
  `useMemo`). Measured: 303 renders each in 10 s before, 0 after. The
  navigators fold is still plain elements (StarFinder's own render is about
  0.5 ms a reading at 4x). Anything new passed to a memoised section must
  be stable too, or it renders 30 times a second again. **The Milky Way is
  kept** in `SkyDome`'s `mwRef` while the view turns under `MW_KEEP_DEG`
  (1°, `mwReusable`: same sky, size and fov, camera axis and roll within a
  degree) and drawn moved to match (`mwShift`, a canvas transform fitted
  around the middle: at most ~4.5 px out at the corners, under a sample
  cell). Sky View at 4x: 430 → 290 ms/s main thread.
- **What the tests can and cannot prove.** `orientation.test.js` separates
  *self-consistency* tests (hold by construction — they cannot see a mirrored
  or transposed convention) from *correspondence* tests (the W3C matrix
  written out independently, plus physical postures described in words). The
  latter pin the app to the spec, not to what a given browser sends. A
  pre-quaternion suite that was entirely self-consistency passed while the
  feature was "way off all around" on a real phone. **Only a device reading
  settles convention questions** — Sensor details shows fusion mode, north
  offset and where the camera is computed to be aimed, for exactly that.

## The Moon: geocentric for the sextant, topocentric for everything else

`moonState` is **geocentric** — right for sight reduction, where `sightToHo`
applies the Moon's parallax to Ho. Everything that *draws* the Moon or times
its rising and setting uses `moonTopo(moonState(...))` (or `moonAltSeen` in
`scanCrossings`): the Moon as seen from the ground, lower by the parallax in
altitude — 0.83° at 25° up, about a full degree on the horizon, 1½–2
Moon-widths. Found 2026-09-22 when Sky View's Moon sat visibly high over the
camera image. Bearing is untouched. Moonrise/set shift by several minutes
(one field night: 03:15 → 03:09). **Never pass `moonTopo` to the sextant
path** — it would correct parallax twice; `moon-parallax.test.js` guards
both directions by reading the call sites in `StarFinder`.

**The phase comes from the TRUE longitudes (fixed 2026-09-24).** `moonState`'s
`illum` and `age` used `Lm - Ls`, the mean longitudes, which leaves out the
Moon's equation of centre (up to ~6°): the 11 September 2026 new Moon came
13 hours late, the full Moon 6. Now `lon` (the perturbed true longitude the
position already used) minus the Sun's true longitude. Every principal phase
of 2026 lands within 15 minutes of PyEphem (`moon-calendar.test.js`, its
reference written out by script). Positions were never affected.

**The Moon's position is Meeus's (2026-09-24).** `moonEcliptic(ms)` is the
ELP-2000/82 series as Meeus gives it (Astronomical Algorithms ch. 47, the 60
largest terms in longitude and distance, 60 in latitude, in Terrestrial Time
with Delta T ~69 s), and `moonState` takes its longitude, latitude and
distance from it. Within 11″ and 8 km of PyEphem; Schlyter's short series,
used before, was 1-2′ out: invisible on screen, but it moved eclipse
magnitudes by a few hundredths and put Oviedo outside the 2026 path of
totality. It is also what the sextant's Moon sights reduce against. The
tables are data from Meeus: a term typed wrong by more than about 3″ fails
`eclipses.test.js`. **`alerts/src/sky.js` copies `moonState`**: the next time
it is regenerated (`node scripts/generate-alerts-sky.js`), the generator
needs `MOON_LR`, `MOON_B` and `moonEcliptic` in its list.

## Sun times: one Sun, checked against PyEphem (2026-09-25)

The Console and the Ephemeris used to have different Suns. `sunAltitude`
and `sunHcZn` used a short Fourier fit for declination and the equation of
time (a few arcminutes out); the Ephemeris's `computeDay` used Meeus's
formula but only at noon UTC, so an evening in the Americas was worked out
with a Sun ten hours stale. Against PyEphem (588 events, ten places from
Quito to Tromsø, eight dates) the Console was 29 s out at the median and
10 min at worst, the Ephemeris 13 s and 4.5 min, and the two tabs up to
14 min apart: Boston's 24 September sunset read 18:37 on the Console and
6:39 on the Ephemeris and city pages (PyEphem: 18:37:50). Now:
- `sunRaDec(date)` is Meeus's low-precision Sun (ch. 25) at the moment
  given; `sunHcZn` and `sunAltitude` are built on it, so the painting, the
  scores, the highlights **and the sextant's Sun** all use it.
- `computeDay` finds each event with noon's Sun, then refines it twice at
  the event's own time (`sunEvent`, via `solarParams(y, m, d, utcMin)`,
  which now also records its date). `photoWindows` uses `sunEvent` too, so
  blue hour still ends exactly at civil dusk. `twilight-calc.js` carries
  the same change; `solar-parity.test.js` holds the two in step.
- `fmtT` rounds to the nearest minute, as almanacs and the Ephemeris do
  (Intl alone truncates). The header's live clock still truncates.
- Result: both within 23 s of PyEphem everywhere (median 1 s), and since
  2026-10-21 **the same moment**: one sunset in fifty still showed a
  different minute on the two tabs (18:18 and 18:17), each a second or so
  from the other and rounding apart. Now both end on the crossing of the
  one `sunAltitude`: `scanCrossings` refines each straight-line guess with
  `refineCrossing` (Newton's method on the altitude itself; left alone
  where there's no slope to follow), and `sunEvent` takes one more step
  through it. `twilight-calc.js` carries its own copy of `sunAltitude` and
  `refineCrossing` (same arithmetic, same order), so `solar-parity.test.js`
  still asks for identical times; tests that extract `scanCrossings` or
  `sunEvent` need `refineCrossing` (and `sunAltitude`, `sunHcZn`,
  `sunRaDec`). Across 1,437 events the two tabs agree to well under a
  second. `sun-times.test.js` against
  `scripts/test/sun-reference.json`, written by `scripts/sun-reference.py`
  (PyEphem, not the app). Tests that `extract` `sunAltitude` also need
  `sunHcZn` and `sunRaDec`; those that extract `eventUTC` need `sunEvent`.
- `alerts/src/sky.js` copies `sunAltitude`; its generator list carries
  `sunRaDec` and `sunHcZn` (regenerated 2026-09-25).

## Magnetic declination

Every azimuth the app computes is TRUE-referenced. Phone compasses are not,
and on both platforms the heading is MAGNETIC north: Android's
`deviceorientationabsolute` yaw by its definition, iOS's `webkitCompassHeading`
by four field readings (see the pipeline section; it was assumed true north
until v109). Nothing in either platform corrects it. Uncorrected that is a fixed error of
the local declination — near zero in the eastern US, 15-20° in Alaska, the
Pacific Northwest and the Southern Ocean.

`magneticDeclination(lat, lon, date)` evaluates the **World Magnetic Model
2025** to degree 12 and returns `{ deg, stale }`, east positive. The
coefficients are NOAA's, bundled as a 1.1 KB string (`WMM_COF`) and parsed on
first use. **The model expires: WMM2025 is valid 2025.0–2030.0.** Past that
`stale` goes true, the date is clamped, and the diagnostics panel says so —
regenerate with `node scripts/generate-wmm.js path/to/WMM2025.COF` from the
new epoch's download. `declination.test.js` fails once the bundled model no
longer covers today, so this cannot pass unnoticed.

**One correction, applied once.** `headingCorr` (declination + the manual
"Align" nudge) is applied to the quaternion as a single world-yaw rotation
(`correctView`), producing `viewQ` — see the pipeline section above. Do not
reintroduce a separate correction inside `SkyDome`.
Declination is added only when the heading is absolute (Android's absolute
stream, or iOS's compass heading): a relative heading has an arbitrary yaw
origin with no north in it, so there is nothing for declination to correct
there.

## Build workflow (do this every time you edit `index.html`)

```
node scripts/update-csp-hashes.js   # rewrites script-src from the current scripts
node scripts/verify-build.js        # will fail if hashes are stale
```

Run the first whenever you touch any inline `<script>` content, then the
second to confirm. Both extract scripts identically (bare `<script>` blocks,
so the `ld+json` data block stays excluded) — if they ever disagreed about
what counts as an executable script, the guard would pass on a set of hashes
the browser rejects, which is the one outcome both exist to prevent.

Bump `BUILD` in `index.html` alongside `CACHE`: it is what a Sensor details
screenshot reports, and it sat at `v56` for weeks while the app moved on,
making every field report ambiguous about what was actually running.
`scripts/verify-build.js` now fails if the two differ.

Also bump `CACHE` in `sw.js` (and mirror any new/changed asset filename into
its `ASSETS` array and into `native/sync-web.js`'s file list) whenever a
cached asset changes.

## Git workflow — a landmine to know about

PRs #55 onward have landed as **merge commits**, not squashes — keep doing
that, especially for stacked PRs (a branch cut from another open PR's branch).
With a merge commit the stacked branch shares real history with `main` and
reduces to its own commits once the lower PR lands; with a squash it does not.

If a PR *is* ever squash-merged, the landmine below applies: **the branch's
own commit objects for already-merged work never match `main`'s squash
commit**, even though content is identical, so `git merge origin/main` shows
conflicts on files touched by the just-merged PR purely because git's
merge-base is stale.

**`node scripts/sync-main.js` does the routine part** (2026-09-25): it
fetches and merges `origin/main`, settles the three conflicts every branch
has with every other (the CSP line becomes the union of both sides' sources,
then its hashes are regenerated; `BUILD` and `CACHE` become the branch's
number if already above main's, else main's + 1), commits, runs the build
guard and the tests, and never pushes. Any other conflict (code, CLAUDE.md,
a test's extract list) is left in place and it stops with exit code 2.
`sync-main.test.js`. Checked end to end on #102's v121 head against main
at v125: identical to the hand resolution. **So bump nothing by hand in a
feature branch** beyond one number above main; the script re-numbers at
merge time.

**Fix, every time, before pushing new work**: `git fetch origin main && git
merge origin/main --no-edit` (or the script above). If it conflicts, first establish which of two
cases you are in, per conflicted file:

```
git diff origin/main <branch-tip> -- <file>
```

- **Only `+` lines** (ignoring the CSP `script-src` line and `sw.js`
  `CACHE`, which always differ and are regenerated, not chosen): the branch
  is a strict superset of main. Resolve with `git checkout --ours <file>`.
- **Any `-` lines**: main has work the branch doesn't. **Never use
  `--ours` here** — it silently deletes that work, and nothing afterwards
  will flag it. Resolve each hunk by hand.

The second case is not hypothetical. On 2026-09-21 the long-lived dev branch
was a week behind main (PRs #59–#62, the Sky View orientation rewrite), and
the `--ours` recipe this section used to give unconditionally would have
thrown all of it away. It is most likely whenever a branch has sat idle while
other branches merged.

Either way: regenerate the CSP hashes (`node scripts/update-csp-hashes.js`),
set `CACHE` above main's value, run `node scripts/verify-build.js` and the
full `node --test scripts/test/*.test.js`, then confirm `git diff
origin/main HEAD` is *exactly* the new work, nothing more or less.

**Run merge-and-push chains with `set -eo pipefail`.** Piping each step
through `tail` for tidier output replaces its exit code with `tail`'s,
so a failed merge and a failed build guard both read as success and the
push still runs. That is how a push went out mid-conflict on 2026-09-21
(harmlessly, only because the half-finished merge was never committed).

## Deploy

**GitHub Pages deploys production (twilyte.info) from `main`**, switched on
2026-09-15 (it previously deployed from `claude/web-app-style-review-x4rrz4`,
so pushes went live before review). Production is now merge-gated: pushing a
branch publishes nothing; merging a PR does. Check with
`gh api repos/bergeronK/Twilight/pages --jq .source.branch`. A quick way to
confirm what is live: compare the 4th `sha256-` hash in twilyte.info's CSP
with the one in `origin/main:index.html`.

The Pages deploy job has intermittently failed on first attempt with a
generic "Deployment failed, try again later" (platform-side flake, not a
content problem) — re-running the full workflow (not just the failed job)
has fixed it every time.

## Math tests — `scripts/test/`

```
node --test scripts/test/*.test.js     # unquoted: the shell expands the glob
```

Runs in CI on every push and PR, alongside the build guard. Covers the three
things a syntax check cannot see:

- **`solar-parity.test.js`** — asserts `index.html` and
  `twilight-times/twilight-calc.js` produce *identical* twilight times across
  12 locations × 8 dates, including the polar no-event cases. This is the
  lockstep the Architecture section asks you to maintain by hand; it is now
  enforced rather than remembered.
- **`orientation.test.js`** — the quaternion geometry, split deliberately
  into *correspondence* tests (the W3C matrix written out independently;
  physical postures described in words) and *self-consistency* tests (aim
  lands at centre; nothing behind the phone is drawn; roll invariance). See
  the pipeline section for why the split matters. Also drives the shipped
  `viewQ` / `aimNow` / `aimAzC` / `view` / `basis` expressions, and runs
  the **Align** button's `alignHere` from source with exactly the names in
  scope. That handler read `aimAz`, which the quaternion rewrite removed, so
  every tap of Align threw and replaced the app with the error screen from
  2026-09-15 until a user pressed it in the field. **A button handler inside
  a component is code no test executes unless one is written to** — when a
  rewrite removes a variable, grep for it, and run handlers via `declSource`.
- **`fusion.test.js`** — `fuseOrientation` against simulated devices with a
  known true pose: Android gyro+compass, compass-only, magnetometer jitter,
  iOS tipping past vertical, the representation switch at gamma = ±90. Ends
  with `IPHONE`: two real readouts from a phone aimed at the Moon, the only
  hardware evidence for the heading axis — and a test that the discarded
  top-of-phone rule *is* ~180° out on that sample, so the mistake cannot
  quietly return.
- **`orient-lib.js`** — not a test; extracts the whole orientation pipeline
  in one piece for the three suites above.
- **`horizon.test.js`** — the Console horizon view. `nightPlan`'s edges with
  synthetic events (a night that never gets fully dark, a Moon up the whole
  dark stretch, two moonless gaps, no sunset at all), the words `moonNote`
  and `heroLabel` put on screen, the panorama mapping, and `NightRibbon` /
  `NightFacts` rendered with a stub React. One test runs the real astronomy
  for Boston on 2026-09-22 against the Ephemeris times — and note the trap it
  found: the app's *morning* figures on a date are that morning's, while
  tonight's sunrise is tomorrow's, about a minute later in late September.
- **`star-chart.test.js`** — Star Finder's chart. `chartXY`'s handedness and
  stereographic radii, and `drawSkyChart` driven against a **recording
  stand-in for the canvas context**: what it labels, that nothing below the
  horizon is drawn, that nothing lands outside the disc, that the fix stars
  are ringed and joined, and that the Moon's lit limb turns toward the Sun.
  The stub tracks `translate`/`save`/`restore`, or the Moon disc — drawn in
  its own frame — reads as painted at the corner. This is how to test a
  canvas painter here; no browser needed.
- **`ephemeris.test.js`** — `zoneOffsets` across both hemispheres, a
  changeover day each way, a half-hour zone and Lord Howe's 30-minute DST;
  `shiftDate` across month, year and leap boundaries; `daySkyStops`; the
  Moon track; and the month export's `monthRows` run from source across
  March's DST change, since the whole-month offset was the bug.
- **`moon-parallax.test.js`** — `moonTopo` against the standard relation
  sin p = sin HP · cos h (derived differently from its vector shift), the
  Moon's geocentric altitude at moonset against Meeus's h0 = 0.7275·HP −
  0.5667°, and a source-level guard that the sextant path stays geocentric
  while every display call site in `StarFinder` is corrected.
- **`planets.test.js`** — `planetAltAz` against dated events rather than
  against itself: at published oppositions (Saturn 2024-09-08 and 2025-09-21,
  Jupiter 2024-12-07 and 2026-01-10, Mars 2025-01-16) each planet must be
  opposite the Sun, and Venus beside it at the 2025-03-23 inferior
  conjunction. Until 2026-09-22 the orbital-element code subtracted the node
  twice (`v + w - O` with Schlyter's argument of perihelion) and every planet
  was tens of degrees off — Saturn ~114° along the ecliptic — on the Console,
  in Sky View and in the planet count, and no test compared it with the sky.
- **`sight-reduction.test.js`** — Hs→Ho corrections and, importantly, the
  v1.6 guards: below-horizon, near-zenith, weak-low and blunder-sized
  intercepts.
- **`declination.test.js`** — the WMM evaluation against NOAA's own published
  test vectors. The reference table is extracted from NOAA's file by script,
  never typed: a first pass at it got four of six values wrong by hand, and a
  wrong reference value is worse than no test.
- **`heading-reference.test.js`** — drives the real `orientHandler` with
  synthetic iOS / Android / spec events (the v1.5 lesson: name all three
  platform contracts), plus the publish throttle and the declination
  correction end to end.
- **`announcement.test.js`** — the spoken form of Aim Assist's guidance. Its
  failure mode is invisible to a sighted developer: the panel looks identical
  whether the announcement says "turn 20 degrees right" or "left".
- **`facts.test.js`** — `facts.json`'s shape (unique ids and titles, lengths,
  no straight quotes) and `drawFact` played over whole rounds with the deck
  stored as JSON between visits: no repeat within a round, never the same
  fact twice running, additions and removals, junk in storage.
- **`sky-motion.test.js`** — the moving painting: shower activity across
  the year boundary, `meteorRate` against ZHR × sin(radiant height) at the
  2026 Perseid peak, the limiting-magnitude cut, none by day or with the
  radiant down, shower meteors flying out from the radiant, twinkle
  strongest low, no star drawn over the Moon, and sky + ground layers
  together drawing exactly what the still picture draws.
- **`milky-way.test.js`** — `milkyway.bin` against the galaxy (Sagittarius
  brightest, galactic poles empty, glow near the plane, Cygnus in and
  Orion's belt out), `horizToEq` against `starHcZn`, `chartDir` and
  `screenDir` against their projections, the visibility thresholds, and
  that the painting draws the band under the stars and not in a bright sky.
- **`moon-and-colours.test.js`** — the Moon's north up on the meridian from
  the north, down from the south, tipped left rising in the south-east;
  `drawMoonDisc`'s rotations (Sun, then north, then back); maria where they
  are (Crisium east, Imbrium north-west, Tycho south); `bearingOnScreen` at
  the chart's horizon; the real `stars.bin` colours (Betelgeuse and Antares
  orange, Rigel blue-white, Sirius white, 99%+ of stars coloured); faint
  stars white; halos only on the brightest.
- **`sky-view-preview.test.js`** — `drawSkyView` with the preview's
  `keepClear` (names under the overlaid text left off, stars still drawn)
  and `reticle: false`, and a source check that `SkyDome` and
  `SkyViewPreview` both draw through it and start facing the same way.
- **`highlights.test.js`** — since 2026-10-21 also the shower's peak night
  (the Orionids from Moab, the Perseids' two peak nights in America) and
  `showerPeakMs` landing where the Sun is at the shower's longitude, year
  by year, and every time in the list still to come. Before that:
  `tonightHighlights` on real nights: the
  Perseid peak leads (40-100 an hour, radiant north-east, no Moon), thinner
  and without the Milky Way from a city, Venus and Jupiter ~2° apart on
  2026-06-09 named brighter first, Saturn at its best at opposition and not
  three months on, nothing when the Sun never sets, ≤4 items in rank order
  across a year of nights, and the list rendered with a stub React.
- **`find.test.js`** — Sky View's Find: `whereWords`, `findList` (only
  what's up, never the Sun, the order), `findGuide` against physical
  postures (facing south, west is right; across north the short way; near
  the zenith only tilt), the edge arrow agreeing with the words across the
  whole sky (computed separately: azimuth arithmetic vs the projection),
  `edgePoint`, a picked constellation drawn amber and named once, and at
  source level that `aimTarget` resolves Sky View's picks and is declared
  after what it reads.
- **`time-travel.test.js`** — `timeShiftWords`, `StarFinder`'s own
  `skyBodies` / `constellationPaths` / `constellationNames` memos run from
  source with `now` and `skyNow` apart (every body, line and name at
  `skyNow`), and at source level the shifted `lst`, the reset on close, no
  Align while shifted, and the preview left on now.
- **`deep-sky.test.js`** — `deep-sky.json` against published J2000
  positions (M31, M42, M45, M13, M57, M1, M44 within 0.5°), not its own
  contents; Find's group (faint, low, order, the kind's words); the drawing
  with a recording canvas (nothing unpicked; picked: size from arcminutes,
  ellipse, dashes, amber), not tappable or read out unpicked; and that the
  file ships. A galaxy's
  label moves above its outline when a constellation's name is below
  (`nameBoxes`, recorded as the names are written), and is left off when
  both are taken.
- **`ephemeris-extras.test.js`** — golden and blue hours against geometry
  that doesn't depend on the code: 40 and 8 minutes at the equator on an
  equinox, longer at a slant; windows that can't happen far north in
  midsummer and midwinter. Moonrise and moonset against the 26 Sep 2026
  full Moon (rises with sunset, sets with sunrise), the Moon's height at the
  minute given, the next day's later rise, and a month with a moonless day.
  The CSV and the photography iCal are run from source.
- **`moon-calendar.test.js`** — all 50 principal phases of 2026 against
  PyEphem, illumination at new, full and the quarters, each phase on its
  local day (New York's 10 September new Moon is UTC's 11th) with per-day
  offsets, the phase shape's arcs, and `MoonMonth` rendered with a stub React
  (weekday blanks, labels, a tap, waning and southern mirroring).
- **`eclipses.test.js`** — `moonEcliptic` against PyEphem (30 dates);
  every eclipse of 2026-2028 of the right kind; lunar greatest within 2 min
  and magnitudes within 0.005 of Danjon's rule on PyEphem's Sun and Moon;
  solar from Madrid, Oviedo, Reykjavik, Holyoke, Luxor and Sydney within
  2 min and 0.004, including which side of totality's edge; the hybrids and
  gammas against NASA; and `eclipseWords` for places where the Moon sets
  mid-eclipse, is down, or barely grazes the shadow.
- **`moon-tonight.test.js`** — `moonLibration` against PyEphem (30
  dates), the Sun's height along the terminator (zero on it, overhead 90°
  east), features only in low sun, facing us and in the list's order over
  a month, first quarter's sunrise down the middle, the evening side after
  full, a feature past the limb refused, the tilt's words, the Console
  item on a part-lit night but not at full or new Moon, and
  `MOON_FEATURES` in step with the generator's list.
- **`planet-moons.test.js`** — Jupiter's moons against PyEphem (distance
  from Jupiter, side, front or behind, one shared rotation for all four),
  `moonStatus` at the disc and its edge, the ring tilt against PyEphem and
  the 2025 edge-on and 2017 fully open dates, `planetViewTime` (now, later,
  and by day not now), and `PlanetViews` with a stub React (hidden moons
  not drawn, west on the right, the ring's far half behind the planet).
- **`aurora.test.js`** — `parseKp` in both shapes, `loadKp`'s keeping,
  the geomagnetic pole against WMM2025's published one, the Kp table,
  `auroraTonight` on a Boston night (a storm in daylight or evening
  twilight doesn't count; a southern place gets the southern lights), the
  words, and the highlight's rank.
- **`iss.test.js`** — SGP4 against the `sgp4` package (five element sets,
  a centimetre), `issLook` against PyEphem from New York (altitude,
  azimuth, range, shadow), visible passes from New York, London and Sydney
  against PyEphem's, none in civil twilight or daylight, `loadIssTle`'s
  12-hour keeping, offline and junk fallbacks and week-old refusal, and the
  words.
- **`accessibility.test.js`** — `--ink-faint` against every surface
  token by the WCAG formula, every input/select named (a source scan, so a
  screen no one visits is covered too), the landmarks and Console `h1`, the
  `!important` focus ring, Sky View's dialog wiring, and the words of
  `skyViewSummary` and `daySummary`. Red light mode's inks too: `--ink`,
  `--ink-dim`, `--accent` and `--btn-ink` 4.5:1 and `--ink-faint` 3:1 on
  every red surface, in that order of brightness. Since 2026-10-21 also: zoom allowed,
  `textScale`/`readTextScale` (a fake probe), `scaleTextStyle`, the
  `followTextSize` wrapper run from source, the layouts that make room,
  the 11 px minimum, the headings (hook-free parts rendered with a stub
  React), the 44 px rules, a scan of every button's label against its
  words, the toggles, Sky View's time, a scan for unhidden marks,
  `inertOutside` on a fake tree, and the Escape handlers run from source.
- **`load.test.js`** — first load and offline: the two Inter faces (core
  = `subset-inter.sh`'s range, no overlap, same in the city pages,
  preloaded, the core precached not the full font), no shipped character in
  the full font's range, the small tab icon, `sw.js` run against a fake scope
  leaving other origins to the network, `wxCacheUse`/`staleNote`, and the
  Console's offline fallback at source level.
- **`share-card.test.js`** — the share picture carries place, time,
  label, verdict, highlight and address; the painting is drawn scaled;
  long names and verdicts wrap inside the margins and clear the address;
  no highlight line without one; `wrapText` never splits a word.
- **`welcome.test.js`** — `welcomeLine`'s words, and at source level the
  "once" wiring (flag written on close, deep links skip it, "Not here?"
  opens the picker), the portal, and both store generators setting the flag.
- **`console-copy.test.js`** — since 2026-10-21 also the cloudy and rainy
  verdicts ("Dark, if it clears"; no forecast or some cloud leaves them as
  they were), nautical twilight in a stargazer's words, and "sextant"
  among the banned words. Before that: `tonightGlance()`'s branch order and
  thresholds, plus the two countdown formatters. Every branch returns a
  sentence that reads fine even when it is the wrong one for the sky outside.
- **`components.test.js`** — smoke tests for extracted presentational
  components. **This is how to verify a component extraction here.** There is
  no render harness and CI has no browser, but a React function component is
  just a function returning `createElement` output, so calling it with a
  stubbed React executes every line and a lost closure variable surfaces as a
  ReferenceError. Only works on hook-free components — which is a reason to
  prefer extracting hook-free markup, and why the remaining large components
  are still large.
- **`constellations.test.js`** — Sky View's constellation lines. Runs the
  app's own `loadConstellationLines` on the real `constellations.bin` and
  checks the lines against the stars Sky View draws (NAV_STARS plus
  `stars.bin` via the app's `loadStarCatalog`): at least 95% of vertices within
  1′ of a drawn star (97.1% when written), and named figures through the right
  stars. A decoder with the wrong RA scale still returns 88 tidy
  constellations, just across the wrong stars, which is why it checks against
  the stars rather than the file's own header. Plus `constellationSegments`:
  end gaps, gap capping, behind-camera drops, below-horizon, zero length.
- **`worker.test.js`** — the counter Worker itself. Evaluates
  `worker/src/index.js` as text (CI's Node 20 can't import an ES-module
  `.js`) and drives `fetch` against an in-memory KV: `visitorKey`'s IPv6
  /64 reduction in every written form, IPv4 keys unchanged from the old
  scheme, 24h TTL, and the missing-salt refusal.
- **`alerts.test.js`** — the alerts Worker and its app side: encryption
  against RFC 8291's example, the VAPID token verified with its public key,
  `sky.js` current and scoring as `index.html` does, the hourly run over an
  in-memory KV (4 PM only, once a day, one forecast a place, nothing below
  78, gone subscriptions deleted), subscribe validation and rounding,
  `alertsSupport` per browser, `alertsOn`/`alertsOff` with a fake window
  (permission first, key bytes, rounded place), `AlertsRow`'s words, and the
  CSP/sw.js/`ALERTS_LIVE` wiring. `extract.js` now keeps `async` on an
  extracted `async function` (it dropped it, and `await` failed to parse).
- **`sky-score.test.js`** — the week planner's words for the score:
  ratings at their thresholds, a short form for every factor `summarize`
  can return (read from its source), real nights (clear under a high full
  Moon is Poor; the same night at 6 PM is Good; new Moon is Excellent), and
  the planner at source level.
- **`light-pollution.test.js`** — the satellite tiles' reader against a
  fixture the Python pipeline wrote: the SQM table in step with `lp.py`,
  classes at every boundary, the fixture town read back cell by cell and
  class by class, each cell's value at its centre both ways (a 2 x 2 made-up
  tile: the fixture town is too symmetric east-west to catch a half-cell
  shift), bilinear between cells, natural sky for an unlisted tile,
  null (the towns) outside the latitudes or when the index or a tile won't
  load or won't decode, longitudes wrapping to the right tile, the Console
  asking the tiles first and saying which answered, native sync and credit.
  Then the real `lp/`: every tile decodes, each reference site in its
  range and in `calibration.txt`'s class and sky reading, Cherry Springs
  dark, city centres 8-9, brighter from the park to downtown Boston.
- **`sky-darkness.test.js`** — the Console's Bortle block: a sentence for
  every class, the Milky Way there to 6 and gone from 7, `SkyDarkness` with
  a stub React (the class, "of 9 on the Bortle scale", the word, what shows,
  the scale's ends, auto or set by you; a dash and why before it is known),
  and a stale forecast said on the twilight section's line.
- **`review-fixes.test.js`** — one test per fix from the 2026-10-10
  review (see "A review for faults users would meet"): Bortle mode across
  launches, unknown zones, the twilight words, long and polar nights, the
  partial-only eclipse, the dusk column at Vigo and Fairbanks, the week
  across DST, Apia's day, Auckland's full Moon, Copenhagen's sextant
  window, the fix across the date line, and the wiring of the rest.
- **`offline.test.js`** — the 2026-10-21 offline review: `nearestWx`
  (nearest within 25 km, its own key, day-old skipped, ties to the newer,
  junk, the date line) and `wxSaved` over a fake storage, `staleNote`'s
  distance, `netWhy` and `noWxWords`, the week planner and the twilight
  section with a stub React (loading, failed, saved), `geoFailWords` per
  shell and `appShell`, `locate`'s second try against a fake geolocation,
  `parseCoord`/`coordsPlace`, and at source level the forecast effect's
  fallback, Boston as a stand-in, the welcome's buttons and the
  quiet-failure note.
- **`red-mode.test.js`** — red light mode is red: `RED_LIGHT_MATRIX` maps
  white to pure red and blue to black, leaves pure red alone (filtered
  twice = once) and `redFilm` agrees with it; the filter is in the page and
  on the painted elements, with no hue-rotate chain; every colour red mode
  sets is pure red and every `:root` token with green or blue in it is
  replaced; the bands and dots keep their order; and at source level the
  colours once written out in code (the words over the painting, the
  ribbon, the dots, the washes, the Ephemeris's dots, the almanac) follow
  the tokens, and Sky View's on chips are filled.
- **`battery.test.js`** — how often work is done (2026-10-21): kept
  formatters writing exactly what fresh ones do across zones, DST days and
  12/24 hours, one per locale/zone/options, none kept without a zone,
  bounded; `TwilightCountdown` on fake timers that fire late (ticks just
  after each whole second, stops at zero, cleans up) and `cdWords`; the
  Console's minute tick and next-stage wake at source; the painting's
  pacing simulated on 60 and 120 Hz screens (15 a second, 30 with a meteor,
  15 while tilting); `mwReusable`'s rules and `mwShift` against the exact
  projection; the four memoised sections and their stable props. All 24
  mutations of it were seen to fail.
- **`pro-planners.test.js`** — Pro's planners against PyEphem and dated
  events (Jupiter's 2027 opposition, January 2027's Moons), the places'
  request and keeping, the best outing, calendar events read back, the
  widgets' data and that both native halves read its keys. 19 mutations
  seen to fail.
- **`android-app.test.js`** — the Android app's two plugins against the
  page's side (names, methods, every key sent read, registered before the
  bridge, the FileProvider, no calendar permission, `ACTION_INSERT` in
  ms), `saveFile` as the Android app, `twBack` and every Escape handler's
  `preventDefault`, MainActivity's back, the window colour, no `--` in an
  XML comment, the motion permission's "prompt", and the Play listing's
  limits and image sizes.
- **`visitor-counter.test.js`** — `pingVisitorCounter` with the clock,
  storage, network and `window` injected: once per 24h, the cached total
  inside the window, a 500 `{"count":0}` ignored, network failure, storage
  unavailable, and no request at all inside Capacitor. The store privacy
  answers rely on that last one.

**`extract.js` is the thing to understand before adding tests.** There is no
module to import — `index.html` is one file with no build step and ends by
mounting React into `document`. So `extract()` pulls named declarations out
of the app's `<script>` block by name and evaluates them in isolation, and
`declSource()` returns a declaration's raw text so a test can wrap an
expression that lives *inside* a component and exercise the shipped code.
That second one is what makes the Sky View test real: the 05a3a16 bug was not
inside any pure function, it was two call sites disagreeing about whether the
manual heading correction had been applied, and a test that restates that
composition cannot see it. The extractor throws on a missing or ambiguous
name, so a rename fails loudly instead of silently testing nothing.

**Verify a new test by breaking the code it covers.** Every test here was
checked against a deliberate mutation. Two of them passed a first draft that
looked thorough and caught nothing — the Sky View test because it fed one
consistent heading to both sides, and the refraction-clamp test because its
sample points all happened to miss the pole (Bennett's formula reaches ~337°
of bogus correction near h = -4.36, not at the -4.4 singularity). A green
test is not evidence until you have seen it go red.

## Running the app locally

**In the Claude desktop app** (the owner's Windows machine) the preview
server is committed: `.claude/launch.json` defines `twilight-static`, which
serves the repo root with `python -m http.server 8137 --bind 127.0.0.1`.
Start it by name with the Browser pane's preview tools, not from a shell, so
the app can track and stop it. A static server is all the app needs, since
there is no build step, and binding to loopback keeps it off the local
network. Nothing there is counted as a visit: `pingVisitorCounter` returns
unless the hostname is `twilyte.info`.

**In a Linux sandbox** (where earlier sessions ran) nothing is preconfigured.
Working pattern: `python3 -m http.server 8137 --directory /path/to/repo`
(detached via `setsid ... &`, since plain backgrounding gets reaped), then
drive it with Playwright
(`/opt/node22/lib/node_modules/playwright`, Chromium at
`/opt/pw-browsers/chromium-1194/chrome-linux/chrome`). The sandbox's network
policy blocks `api.open-meteo.com` and the visitor-counter Worker directly —
use Playwright route interception to mock the forecast API response when you
need to test anything forecast-dependent (clear-and-dark score, week
planner, screenshots). `page.clock.install()` + `context.setGeolocation()`
are the reliable way to get a reproducible "tonight" state for screenshots.

## Status as of this writing

**Shipped & merged to `main`:** perf/CI/PWA polish (Tier 1/2), Clear & Dark
score v1/v1.1/Pro week planner, auto-Bortle-from-location (bundled
SimpleMaps city dataset, no live API), onboarding/copy fixes, Capacitor
native shell v1 (iOS+Android, geolocation, icons/splash), RevenueCat IAP
wiring (inert without a key), full visual restyle ("field instrument" design
system) across all three tabs.

**Shipped since (all merged to `main`):** brand-asset refresh (install
screenshots + og-image for the new look), page-background unification (all
three tabs now share one navy-to-blue-black wash), `/privacy.html` (public
privacy policy, linked from the footer, listed in `sitemap.xml`),
`docs/app-store-privacy-answers.md` (exact App Store Connect "App Privacy" /
Play Console "Data safety" / age-rating / export-compliance answers, ready
to copy in when the owner reaches those forms), Google Play store assets
(`store-assets/android/`), a from-scratch audit of the `native/android/`
Capacitor scaffolding (found sound), `twilight-times/` SEO city landing
pages (30 curated cities + hub index, see Architecture section above), and
a QA/polish pass that fixed a real header-overflow bug at 360-383px
viewport widths (see git history on `index.html` for details).

**Navigator v1–v1.6 (merged to `main` as #44–#54; the text below predates
that and is kept for its design detail):**
- **Navigator v1** (Sight Reduction Calculator + Aim Assist MVP), in the
  Stars tab. Free, covers stars/Sun/Moon sights, plus a compass-only "which
  way to turn" aim assist. Built per `docs/navigator-spec.md` — see that
  doc's top status note for exactly what shipped, what was deliberately
  left out (tilt/altitude guidance, full camera AR, sight persistence), and
  why. New math in `index.html`: `sunHcZn`, `dipCorr`, `refractionCorr`,
  `SUN_SD`/`moonSD`/`moonHP`/`moonParallaxCorr`, `sightToHo`, `intercept`,
  `solveFix`, `cutQuality`. `moonState()` now also returns `az` and `r`
  (additive — verified no existing caller broke). Verified numerically
  (not just visually): for a test sight with Hs set to exactly match the
  app's own computed Hc, the displayed intercept matched a hand-computed
  prediction of the correction alone, for all three body types — see git
  history for the verification scripts. The aim-assist's "unsupported
  browser" and "waiting for sensor" fallback states were tested directly;
  actual compass/orientation behavior on a real device was not (no sensors
  in this sandbox) — flagged as a known gap, same as the native-build
  limitations elsewhere in this doc.

- **Navigator v1.1 — Aim Assist upgrades.** Tilt guidance via a full
  orientation matrix (`orientationToAim`), landscape-aware flat-phone compass
  fallback (`screenUpHeading`), figure-8 calibration prompting, ±5° nudges and
  a persisted "Align to <body>" manual correction (`tw_aim_offset` in
  `prefStore`), plus the mobile-web essentials: Screen Wake Lock while aiming,
  `isSecureContext` check, and an in-app-browser hint on the unsupported path.
  The orientation math is verified three ways (hand-reasoned postures, an
  independently-built rotation matrix, and a roll-invariance sweep) — see
  `docs/navigator-spec.md`.
- **Navigator v1.2 — Sky View.** Full-screen `SkyDome` overlay: point the
  phone and the Sun, Moon, five planets and the 57 nav stars render where
  they really are, labelled, with horizon and cardinal marks. New math:
  `worldToScreenDir` + `skyProject` (verified to land the aim point within
  1e-12 px of screen centre across 1,600 random orientations × 4 screen
  angles). Drag-to-look fallback with no sensors — which is also what makes
  it testable in CI. Optional camera passthrough, off by default;
  `NSCameraUsageDescription` and Android `CAMERA` now declared.
- **Navigator v1.3 — Sky View polish.** Launcher promoted to the top of the
  Stars tab (was buried below the sight-reduction form). Tap any body to
  identify it — sets the Aim Assist target too. **Match to camera** FOV
  control (±3°, `tw_sky_fov`, default 63°): no web API reports a camera's
  field of view — verified directly, `getSettings`/`getCapabilities`/
  `getSupportedConstraints` have nothing FOV-related — so it must be matched
  by eye. With the heading offset, both registration axes are now
  user-correctable, which removes "needs a real device" from that gap.
- **Navigator v1.4 — real star catalogue.** `stars.bin` (11 KB, 1,575 stars
  to mag 5.0, 257 with proper names) generated by
  `scripts/generate-star-catalog.js` from the **HYG database**. Fetched on
  first Sky View open, exactly like `bortle-cities.bin`, so `index.html` and
  its 5-script CSP are untouched. **Licensing (owner decision):** HYG is
  CC BY-SA 4.0, so the derived `stars.bin` carries that licence too — see
  `stars.LICENSE.txt` beside it and the credit in the app footer. App code is
  unaffected; CC BY-SA permits commercial use, so Pro/IAP is fine. The
  generator reads `NAV_STARS` straight out of `index.html` and drops
  catalogue entries within 3′ of one, so nothing is drawn twice. Labels are
  curated (working set + named stars to mag 2.6); everything else is
  identifiable by tap. Regenerate: download the HYG CSV, then
  `node scripts/generate-star-catalog.js <csv>`.

- **Navigator v1.5 — Android heading fix (from a real-device report).** Aim
  Assist and Sky View never produced a heading on Android. Plain
  `deviceorientation` on Android Chrome is **relative** (`absolute: false`,
  arbitrary yaw origin); true north arrives on a **separate
  `deviceorientationabsolute` event**, which the code never listened for.
  Now listens to both, prefers absolute once seen, and *uses* a relative
  heading rather than discarding it — tilt is valid regardless, and the
  manual "Align" offset converts an arbitrary yaw origin into a correct
  bearing. **Testing lesson:** every synthetic test dispatched
  `{absolute:true}` on `deviceorientation`, the one combination Android never
  sends; the regression test now names all three platform contracts (iOS
  `webkitCompassHeading`, Android `deviceorientationabsolute`, spec
  `absolute:true`). Treat sensor code as unverified until a real device
  confirms it, no matter how green the synthetic tests are.
  **Confirmed working on a real Android device** — the first part of
  Navigator verified against actual hardware. Aim Assist also gained a
  permanent **"Sensor details"** panel (build number, event counts,
  events-carrying-angles, heading source, raw angles) which is what made the
  cause findable remotely; keep it. **Still unverified on hardware:** the
  turn/tilt direction signs, roll behaviour, landscape, and Sky View camera
  registration — the field-test list is at the end of the v1.5 section in
  `docs/navigator-spec.md`.

- **Navigator v1.6 — sight-reduction edge cases.** The guards
  `docs/navigator-spec.md` specified for Feature A were never implemented in
  v1. A sight of a body below the horizon produced a confident intercept
  (measured: Canopus at Hc −79° gave 5,981 nm) and was silently averaged into
  the fix. Now: below-horizon and near-zenith sights are named *and excluded*
  from the fix (panel says "Using 2 of 3 sights"), low sights are warned as
  weak, `sightToHo` clamps Bennett's refraction argument at −0.5°, and an
  intercept over 60 nm is flagged as a probable blunder. Worth remembering
  that a shipped feature can match its spec's *happy path* completely and
  still have skipped the spec's edge-case section.

- **Sky View constellation lines (2026-09-22).** Stick figures for all 88 IAU
  constellations, drawn faint and cool under the stars, with a **Lines**
  toggle (`tw_sky_lines` in `prefStore`, on by default). Data:
  `constellations.bin` (4.2 KB, 150 polylines, 893 vertices), generated by
  `scripts/generate-constellation-lines.js` from **d3-celestial**'s
  `constellations.lines.json` at a pinned commit, fetched on first Sky View
  open like `stars.bin`. **Licence: BSD 3-Clause** (Olaf Frohn) — permits
  commercial use, requires the notice to travel with the data, so
  `constellations.LICENSE.txt` sits beside it, is bundled into the native
  apps by `native/sync-web.js`, and is linked from the footer credit. Unlike
  HYG's CC BY-SA, nothing carries over to the app. Drawing goes through
  `constellationSegments` (pure, tested): straight segments are exact because
  a pinhole projection maps great circles to straight lines; a segment with
  an end behind the camera is dropped, not clipped; ends are pulled back 4 px
  so lines stop short of stars. About 3% of vertices are stars fainter than
  `stars.bin`'s magnitude-5 cut (Mensa, Horologium, Sextans, ...), so every
  vertex also gets a faint dot, hidden under the real star where one exists.
  **Constellation names (2026-09-23):** `constellation-names.json` (2.6 KB,
  89 labels: Serpens twice, Caput and Cauda), `[id, name, rank, ra, dec]`,
  generated by `scripts/generate-constellation-names.js` from d3-celestial's
  `constellations.json` at the same pinned commit — same licence file, which
  now names both outputs. Loaded by `loadConstellationNames` next to the
  lines, drawn under the same **Lines** toggle in small spaced capitals the
  lines' colour. Placement is `constellationLabelSpots` (pure, tested): above
  3° only, on screen, clear of the overlay's buttons (72 px) and caption
  (76 px), and at least 90 px from a name already placed, prominent (rank 1)
  first; a name near a side is pulled in whole rather than clipped. Tests
  check the names against the *lines*, not the file itself: same 88 ids, and
  every label within 10° of its own figure (7.9° max measured, Puppis).
  **A name steps off a body's label** (2026-10-05: "PISCIS AUSTRINUS" was
  written across "Fomalhaut" in a store shot): `drawSkyView` notes where
  each named body's label will go first (`labelled()`, the one rule both
  passes use), and a name moves a line down or up, or is left off; the
  line it takes must also be clear of the names already written. The
  horizon's compass letters keep out of the same top and bottom bands
  (they were written on Sky View's bottom line with the horizon low).
  `sky-view-preview.test.js`.

**Store and install screenshots regenerated with the Twilyte name
(2026-09-23)** — iOS (iPhone + iPad), Android phone + feature graphic, and
the PWA's `screenshot-narrow.png` / `screenshot-wide.png`, which
`store-assets/generate.js` now also writes (they had no generator before).
The Console shots were retaken when the horizon view became the default
(same day), and the phone shots again when the tabs moved to the bottom
(iPad and the wide PWA shot are over 780 px, so unchanged).
**The iOS shots retaken for 1.0 (2026-10-05, v161)**, after the polish and
the Bortle block. `generate.js` now loads the page **as the iPhone app does**
(`app: 'ios'`: a `window.Capacitor` with no plugins), so the App Store shots
have none of the website's "PRO", "free preview", Share link or visit count,
and it grants no location, so the Console names the saved place, not
"Your location". **The place is the Grand Canyon, AZ** (owner, 2026-10-05;
it was Stowe, VT): recognised everywhere and Bortle 2 by the app's own
tiles, so the shots are full of stars and the Console says "Truly dark
sky". `PLACE` and `UTC_OFFSET_H` in `generate.js` (Arizona keeps UTC-7 all
year). **A 6.5-inch iPhone set too** (`iphone-6.5-*`, 1284 × 2778,
`IPHONE_65`): App Store Connect's iPhone slot was 6.5" and refused the
6.9" set. Likewise a 12.9" iPad set (`ipad-12.9-*`, 2048 × 2732,
`IPAD_129`) beside the 13" one. The PWA shots stay the website. The Android shots
(`generate-android.js`) go through the same `capture` as the Android app
(`app: 'android'`, 360 x 640 at 3x) since 2026-11-04, with
`play-icon-512.png` beside them. **The generators' Sky View aim reads the
star table**, which since 2026-10-21 has a screen reader's ", magnitude
0.0" line. **The iOS set was retaken with captions on 2026-11-16**: five
shots a size, each framed with a few words (`SHOTS`, `frame`), the first at
golden hour and Sky View second, Find guiding to Orion
(`openSkyViewFind`); `--store-only` leaves the PWA shots alone.

**Owner decisions made (don't re-ask):**
- **iOS device family: Universal** (iPhone + iPad). iPad screenshots and
  layout QA are done; see the backlog entry below.
- **Support contact: support@twilyte.info** (owner, 2026-10-21), so no
  personal email is published: App Review asks for a way to get in touch
  that needs no account, and the GitHub form needs one. Help, the privacy
  policy and the review notes give it; the GitHub form stays as a second
  way. (Until then the contact was the GitHub repo link.) **It is a shared
  mailbox in the owner's Microsoft 365 (Exchange Online)**, set up and
  tested both ways 2026-10-27, so replies go out from support@twilyte.info.
  **twilyte.info's DNS is at GoDaddy** (the registrar; its nameservers),
  which holds Microsoft's MX, `autodiscover` CNAME, SPF and `MS=` TXT
  records beside GitHub Pages' A records and `www` CNAME. The owner means
  to move the DNS to Cloudflare later: check that those mail records come
  across (and set `autodiscover` to DNS only) before switching the
  nameservers, and don't turn on Cloudflare Email Routing, whose MX
  records would replace Microsoft's.
  **The move to Cloudflare Pages is written up in
  `docs/cloudflare-pages.md`** (2026-12-07, website plan Phase 1): Pages
  project first, then DNS (mail records first), then the custom domain,
  with GitHub Pages kept as the way back. Pages redirects `/x.html` to
  `/x` with no off switch, so the addresses drop `.html` first (#175). Headers are in `_headers`
  (`headers.test.js`); Jekyll keeps it off GitHub Pages.
- **Addresses drop `.html`** (owner, 2026-12-07), ahead of the move to
  Cloudflare Pages, which redirects `/x.html` to `/x`. Canonical tags,
  `og:url`, `sitemap.xml` and the city pages' links name `/support`,
  `/privacy` and `/twilight-times/<city>`; GitHub Pages already serves
  those from the `.html` files. The files keep their names. The app's
  footer and Help's own links keep `.html`: the apps open those files from
  inside the app, where only the file name works. The App Store and Play
  listings' URLs still say `.html` and redirect. `city-pages.test.js`.
- **The Console's headline says when tonight is cloudy** (owner,
  2026-10-21), in words only: the painting stays clear.
- **The website has a performance budget** (2026-12-07, website plan):
  every page `generate-site-pages.js` writes loads under 300 KB before it
  scrolls (HTML, CSS, scripts, favicon, the fonts its text needs, eager
  images at their widest srcset) and 600 KB in all; one eager image, the
  rest lazy; scripts `defer`; no character that pulls in `inter-var.woff2`
  (`site-budget.test.js`, file sizes only). About is the heaviest, at about
  153 KB first (241 KB before the site had its own Inter, below). LCP is measured by hand, not in CI: `node
  scripts/site-lcp.js` (slow 4G, 4x CPU; budget 2.5 s; About 0.87 s, the
  rest about 0.6 s on 2026-12-07). Screenshots are WebP at 360 and 640 from
  `scripts/site-shots.py`.
- **The website has its own cut of Inter** (2026-12-07): `fonts/inter-site.woff2`,
  50 KB to the app's 138 KB `inter-latin.woff2`: Latin-1, Latin Extended-A
  and the signs the pages use (`RANGE` in `scripts/site/font.js`), weights
  400 to 700, both optical sizes. `assets/site.css` and the city pages use
  it; the app, its service worker and the native apps keep `inter-latin`. A
  character outside `RANGE` would show in the phone's own font, so the site
  and city tests fail on one: add it to `RANGE` and run
  `python3 scripts/site-font.py` (needs fonttools and brotli).
- **GitHub Pages deploys from `main`** — switched 2026-09-15; see Deploy.
- **twilyte.info links open in the apps** (2026-12-07, website plan
  Phase 3): universal links (`App.entitlements`, `applinks:twilyte.info`) and
  Android App Links (an `autoVerify` intent filter for `https://twilyte.info/`).
  Only the home page, with any query: `appLinkHref` in index.html turns
  `https://twilyte.info/?lat=…` into the same address in the app, through
  Capacitor's App plugin. **The site's half waits for the owner:** put the
  Apple team ID and the Play app-signing SHA-256 in
  `scripts/generate-app-links.js` and run it; it writes `.well-known/`
  (published on GitHub Pages by `_config.yml`, served as JSON by `_headers`).
  Until then links open in the browser, as before (`app-links.test.js`).
- **The header count is labelled "visits"**, and counts one per browser per
  24 hours (2026-09-22).
- **The Worker keeps the salted IP hash for 24 hours**, matching the browser
  window, chosen so the privacy policy can describe it plainly (2026-09-22).
- **No weather in the Console's painting** (2026-09-28): it shows the
  sky's twilight colours as if clear. Weather stays in words and scores.
- **The Console shows the place's Bortle class, not the 0-100
  clear-and-dark score** (2026-09-29). The score lives on in the week
  planner and the alerts.
- **The visit counter is website-only**; the native apps never contact it
  (2026-09-22).
- **iOS 1.0 is free with everything unlocked**, Pro via RevenueCat in 1.1;
  primary App Store category **Reference** (2026-10-02).
- **Free app plus one purchase, Twilyte Pro; no ads, no subscription;
  alerts stay free; 1.0's people keep Pro** (2026-10-05). **Pro is $4.99,
  one time** (2026-12-05); what goes into it is the list in
  `docs/monetization.md`. **Before Pro goes on
  sale, Open-Meteo's terms**: its free API is for non-commercial use, and
  commercial use means contacting them (its README, read 2026-11-04;
  `docs/monetization.md`, step 0 of "Turning it on"). Its data is CC BY
  4.0: the week planner ends "Cloud forecast by Open-Meteo.com (CC BY
  4.0)." and the footer credits it for the forecast too (v169;
  `offline.test.js`).

**Blocked on the repo owner, not on engineering:**
- **Deploy the alerts Worker** (`alerts/README.md`: KV namespace, VAPID keys,
  `npx wrangler deploy`), then flip `ALERTS_LIVE` in `index.html`.
- RevenueCat public SDK key (`appl_…`) → drop into `RC_KEYS.ios` in
  `index.html` to activate the purchase flow, with Xcode's Build at 100
  (the steps: `docs/monetization.md`, "Turning it on"). Owner has an Apple Developer
  account as of this writing but has not yet created the App Store Connect
  app record, the IAP product, or the RevenueCat project.
- **Old 1-year visitor hashes.** Hashes the Worker wrote before 2026-09-22
  keep their 1-year expiry until they lapse or are deleted from the
  `TWILIGHT-VISITORS` namespace (delete the hash keys, never `__total__`).
  Until then `/privacy.html`'s "kept 24 hours" isn't true of those entries.
  Deleting stored data is the owner's call.
- **The iOS release, on the owner's Mac** (plan agreed 2026-09-30; the
  owner has a Mac now): (1) prep, done in the PR that added
  `.github/workflows/ios-build.yml`; (2) Xcode + Node 22 + Apple ID on the
  Mac, `npm run sync`, set the Team; (3) run on the iPhone, including Sky
  View's Sensor details readout, the first device test of the CoreMotion
  path (**done 2026-10-02**: it runs on the iPhone and Sky View put Altair
  within 1°); (4) create the app in App Store Connect and upload an archive; (5)
  listing (subtitle, description, keywords, Reference category, review
  notes; screenshots retaken 2026-10-05); (6)
  submit. Decided 2026-10-02: 1.0 free with everything unlocked, Pro via
  RevenueCat in 1.1, category Reference; the support URL is
  `twilyte.info/support.html` and the listing text is
  `docs/app-store-listing.md`; the screenshots are `store-assets/ios/`.
  Recommended, not yet confirmed: Android after iOS. Steps are in
  `native/README.md` ("iOS on a Mac").
  **Build 2 is v167 (2026-10-28)**: v165 (2026-10-21) with the release
  review's fixes, plus Align's limit (v166, see the pipeline section) and
  red mode's chips in Sky View (v167; the rest of v166 checked out on the
  owner's iPhone); build
  1 must not be released (see "The release review of v164").
  **Build 2's upload drew ITMS-90683** (2026-10-29; a warning, delivery
  succeeded): no `NSLocationAlwaysAndWhenInUseUsageDescription`. The app
  only asks "while using", but `@capacitor/geolocation`'s library can
  report location in the background, so Apple's scan wants the key; it is
  now in `Info.plist` with the when-in-use words, as the plugin's README
  says (`native-files.test.js`), and the Xcode project is at **Build 3**
  so the next upload doesn't collide with 2. **Build 3 went to App Review
  on 2026-11-04** in build 2's place on version 1.0, with the reply below
  (manual release). The same day App Review asked this new account for a screen
  recording and answers on purpose, use, services, regions and licences
  (Guideline 2.1, "limited App Review history"), to be kept in the Notes
  field for later submissions: the text is `docs/app-store-listing.md`'s
  Notes block, with what the recording showed under "App Review's
  request". The owner
  uploads it on the Mac: Build 2, Version 1.0 (or 1.0.1 if 1.0 is already
  out), `npm run sync`, archive; in App Store Connect remove build 1 from
  1.0 if it's still in review or pending release, attach build 2, untick
  Mac and Apple Vision availability (support@twilyte.info works: set up
  2026-10-27). Device checks for build 2: Larger Text at AX1-AX3, red
  light mode in Sky View and the painting (Safari's `url()` filters), a
  GPS fix in airplane mode (`locate`'s 30 s), the countdown after coming
  back from the background, and the painting's tilt at the new pacing.
  **1.0 (build 1) was submitted for App Review on 2026-10-06**, set to
  **manual release**: once approved, the owner clicks Release This Version.
  App Store Connect's app ID is 6819388363. What was entered: App Privacy
  declares Precise Location only (App Functionality, not linked, no
  tracking; no Purchases until 1.1), age rating 4+, Content Rights "yes,
  third-party content, with the rights", category Reference, price Free.
  App Store Connect asked for the 6.5" iPhone and 12.9" iPad screenshot
  sizes, hence those sets. The App ID needs no capabilities (location,
  camera and photos are Info.plist strings; In-App Purchase is on by
  default). The EU trader-status question (Digital Services Act) is the
  owner's to answer; until it is, the app isn't listed in the EU.

**Backlog, not started, no blockers:**
- ~~Alerts~~ — **built** (web push, free); see the Architecture entry.
  Waiting on the owner's Worker deploy, then `ALERTS_LIVE = true`.
- ~~Denser star catalog for Sky View~~ — **done** (owner chose HYG). See the
  Sky View v1.4 entry above.
- App Store screenshots: **done for both iPhone and iPad**
  (`store-assets/ios/`, 1260×2736 and 2064×2752, regenerate via
  `node store-assets/generate.js`). Owner chose **Universal** (iPhone +
  iPad), so `TARGETED_DEVICE_FAMILY` stays `"1,2"`. iPad layout was reviewed
  at 13" portrait/landscape and 11" portrait — no overflow, no iPad-specific
  CSS needed. Each set includes a Sky View shot.
- Android: **built and run in CI, listing written** (2026-11-04; see "The
  Android app"). The sandbox still can't build it (no SDK, `dl.google.com`
  blocked); CI can. Left for the owner: a Play Console account, the upload
  key, a signed bundle from Android Studio, the closed test, a look on a
  real phone (`docs/play-store-listing.md`), and the Pro decision below
  (Android can't tell 1.0's people apart; `docs/monetization.md`).

## Conventions established this session (follow unless told otherwise)

- One PR per logical change; merge-commit (not squash — see Git workflow);
  always `git fetch` + reconcile before pushing.
- **Commit before mutation testing.** Reverting a mutation with
  `git checkout -- index.html` restores the last *commit*, so uncommitted
  work goes with it. This destroyed a whole feature once.
- **Verify a new test by breaking the code it covers** (see Math tests).
- Commit messages and PR bodies are the durable record of *why* — write them
  as if this file didn't exist, since PR history outlives any one session.
- Screenshots/mockups before big visual changes; ship real Playwright
  screenshots of the actual app in PR descriptions, not descriptions of intent.
- Don't guess at colors/values when matching an existing look — sample actual
  rendered pixels (Playwright screenshot + PIL) to confirm before and after.
