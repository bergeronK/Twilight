# Twilyte Pro — how the app pays for itself

**The model (owner, 2026-10-05):** Twilyte is free, and **Twilyte Pro** is
one purchase, paid once, that unlocks planning ahead. No ads, no
subscription, nothing about anyone sold. Clear-sky alerts stay free.
Everyone who had the app before Pro went on sale keeps Pro for free.

## Where things stand

| | Now | When Pro is on sale |
|---|---|---|
| iPhone 1.0 | Free, everything unlocked, nothing sold | 1.1: Pro for sale; 1.0's people keep it |
| Pro's code | **Built 2026-12-22**: gates, purchase sheet and the new parts, all inert | A key and Build 100 turn it on |
| Android | Not released | Sells Pro from its first release |
| Website | Everything free, Pro parts marked "PRO" and "free preview" (owner, 2026-12-22) | Unchanged until twilyte.info becomes the apps' website |

Already in the app and waiting for a key: RevenueCat's purchase and
restore (`rcPurchasePro`, `rcRestorePro`), the check at every launch
(`rcApply`), the Unlock and "Restore purchases" controls in Settings, and
the early-supporter rule below. The RevenueCat plugin is already in the
iPhone app (`native/package.json`, `CapApp-SPM/Package.swift`); while
`RC_KEYS` is empty it is never configured and never contacts anyone.

## What's free and what's Pro

**Price: $4.99, one time** (owner, 2026-12-05). Apple's price points
convert it for other countries. Raise it for new buyers when Pro grows;
never charge anyone who already has it.

**The list below was drawn up 2026-12-05 at the owner's ask**; it holds
once the owner merges it, and anything struck there stays free.

The rule: **everything for tonight, here, stays free; Pro is planning
ahead, plus the navigator's tools.** Nobody loses anything: 1.0's people
keep Pro (the early-supporter rule below), the website keeps it all as a
free preview, and Android sells Pro from its first release.

**Free, for everyone:**
- The Console: the painted sky and the verdict, tonight's ribbon, twilight
  today with its countdown, the sunset and sunrise colour, adding tonight's
  sunset or tomorrow's sunrise to the calendar, the Bortle class, what's
  worth a look, sharing the picture, the almanac.
- The Ephemeris, one day at a time, for any date and place: the chart, the
  times, golden and blue hours, the Moon that day, eclipses, upcoming
  events.
- Sky View as it is now, with Find, the constellations and the deep sky;
  the whole-sky chart; Jupiter and Saturn; the space station.
- Red light mode, offline use, and the clear-sky alerts (owner, 2026-10-05).

**Pro, four things the app already had** (owner confirmed all four,
2026-12-22):
1. **The week ahead**: the "Clear & Dark" planner.
2. **Sky View's time travel**: the Time slider, a day either way ("where
   will Jupiter rise tonight?"). Sky View itself stays free.
3. **A month at once**: the Moon calendar for the month, and the month
   export (iCal and CSV: twilight, golden and blue hours, moonrise and
   moonset). A single day on the Ephemeris stays free.
4. **For navigators**: sight reduction and the three-star fix, Aim Assist,
   and the sextant window with its calendar. A small second audience, the
   one most likely to pay for a working tool.

**And four new ones, built 2026-12-22** (owner's pick):
5. **The nights ahead, and your places** (Console, `NightPlanner`; ten on
   the iPhone, 14 on the website; tonight and tomorrow are free): each night
   opens to its dark hours, Moon and cloud in thirds; up to eight saved
   places side by side, and the best night and place named, weighing the
   score by the place's Bortle class (`skyWorth`, `bestOuting`).
6. **Plan the month** (Ephemeris, `MonthPlanner`): the darkest nights, the
   Milky Way's, and the Moon low at dusk or dawn, with a chart of every
   night and the best ones to the calendar.
7. **Plan a night** (Stars, `TargetPlanner`): one planet, star, deep-sky
   object, meteor shower or the Milky Way: tonight's path, best nights in two months, the
   year by month, and a jump into Sky View at its best time.
8. **Widgets** (iPhone and Android): the next twilight, and the nights
   ahead. See `native/README.md`.

**How a locked part shows:** never hidden. Each keeps its heading with a
"Pro" mark, one line saying what it does, and one Unlock button that opens
the Pro sheet (`ProLock`, `ProSheet`: the price from the store, everything
in it, Restore). `PRO_PARTS` is the one list of what Pro holds.

**Who keeps Pro.** Besides the store's own answer (below), the
first launch of a build that sells looks for anything an earlier build
kept (`tw_first`, `freeBuildHere`), so an early supporter opening 1.1
without a signal isn't locked out. It goes with the app when the app is deleted. **To try the
purchase on a phone that ran an earlier build, delete Twilyte first and
install 1.1 fresh.**

**Shipping these parts before a key is set gives them away** to everyone who
installs that build, by the early-supporter rule. That may be fine (a free
1.0.x with planners is a good launch), but it is a choice: 1.0's people are
promised Pro, and each free build adds to them. **The store
listing marks what is Pro** (App Review guideline 2.3.2): in 1.1's
description each Pro part says "with Twilyte Pro"; the draft is
`app-store-listing-1.1.md`.

**Apple's App Store Small Business Program:** enrol before the first sale.
Apple then keeps 15% instead of 30% (under $1M a year).

## Early supporters (grandfathering)

On iOS the store tells the app which build a person **first downloaded**
(RevenueCat's `originalApplicationVersion`, that build's `CFBundleVersion`,
the Build field in Xcode). So:

- **Every build uploaded while the app sells nothing is numbered 1 to 99**
  (whole numbers).
- **The first build that sells Pro is Build 100 or higher**, and so is
  every one after it.
- `earlySupporter(info)` in `index.html` says yes for a whole number under
  `EARLY_BUILDS_BELOW` (100), and `rcApply` then gives Pro without a
  purchase. Settings says "Yours free, since you had Twilyte before Pro
  went on sale."
- **`monetization.test.js` holds the Xcode project to this**: Build under
  100 while `RC_KEYS.ios` is empty, 100 or more once it is set. Forgetting
  the jump to 100 would give every 1.1 buyer Pro for nothing; a free build
  numbered 100 would leave its people out.
- **Check the number in the upload.** Xcode's Organizer offers "Manage
  Version and Build Number" when uploading. For 1.1 the summary must read
  **1.1 (100)**; if Xcode has renumbered it, go back and untick that option.
- **TestFlight can't show the early-supporter path.** Apple's sandbox says
  "1.0" for every tester, which isn't a whole number, so testers (and App
  Review) see the Unlock button and can try a real sandbox purchase. The
  early path is covered by the tests with a stand-in store.
- **If the store doesn't know yet** (no receipt on the phone), the person
  sees Unlock; **Restore purchases** fetches it, says "Pro restored." and
  the note above appears.
- **Android always says null**, so it can't tell early people apart: launch
  Android with Pro on sale from its first release, and there is nobody to
  grandfather. If Android ships free first, decide a rule before 1.1 there.

## Turning it on (1.1)

0. **The forecast's terms: settled for the iPhone (owner, 2026-12-22).**
   The iPhone app's forecast is Apple's WeatherKit and its place search
   Apple's too (`AppleServices.swift`), both within the membership, so
   nothing in it depends on Open-Meteo. **Before the first build that has
   it, turn WeatherKit on for the App ID** (`native/README.md`). What
   follows still holds for Android, if it ever sells Pro, for the website
   and for the alerts Worker. Open-Meteo, which every forecast in
   the app (the week planner, the sunset and sunrise colour, the cloudy
   headline) and the alerts Worker come from, says in its README
   (github.com/open-meteo/open-meteo, read 2026-11-04; open-meteo.com
   itself couldn't be reached from the session): *"Open-Meteo APIs are free
   for open-source developers and non-commercial use"*, *"If your
   application exceeds 10'000 requests per day, please contact us"* and
   *"For commercial use of Open-Meteo APIs, please contact us."* An app
   that sells Pro is commercial, so before 1.1 goes on sale: write to
   Open-Meteo (the contact on open-meteo.com) with how Twilyte uses it
   (from people's phones, about one forecast an hour while open, three
   points a request, plus place search and the alerts Worker's hourly
   run; with Pro, one more request every three hours for 16 days at up to
   nine places, which Open-Meteo counts as more than one call) and take
   the plan they offer; its key would go in the request
   from a Worker, not in the app, since anything shipped in the app can
   be read. The other way is to move the forecast behind our own Worker
   to a source that allows commercial use, which is a bigger change.
   **Apple's WeatherKit** (developer.apple.com/weatherkit, read
   2026-11-06): commercial use on any platform; 500,000 calls a month
   included with the developer membership, then $49.99 a month for 1
   million (up to $9,999.99 for 200 million); the Apple Weather mark
   and Apple's legal link wherever its data is shown. But only its
   Swift framework (the iPhone app, through a native plugin) has cloud
   cover by height (`cloudCoverByAltitude`); its REST API, which Android
   and the website would use through a Worker holding the signing key,
   gives total `cloudCover` only, so the sunset and sunrise colour
   (`skyGlow`: high and middle cloud against low) couldn't be worked
   out there. The week planner, the cloudy headline and the alerts
   need only total cloud and the chance of rain, which both have.
   **MET Norway**'s free forecast has cloud by height, and rain chance
   only in some regions. The data is CC BY 4.0 either way: the week planner and the
   footer credit it (v169).
1. **App Store Connect:** sign the Paid Apps agreement (Agreements, Tax
   and Banking; needed for any purchase) and enrol in the Small Business
   Program.
2. **The product:** In-App Purchases → **Non-Consumable**, product ID
   `tw_pro_lifetime`, reference name "Twilyte Pro", the price, a display
   name and description, and a review screenshot of Settings' Unlock.
3. **RevenueCat** (free tier): a project and an iOS app (bundle ID
   `info.twilyte.app`) with App Store Connect's In-App Purchase key; the
   product attached to an **entitlement named exactly `pro`** (the app
   reads `entitlements.active.pro`); the **current offering** with the
   product as its **Lifetime** package (`rcPurchasePro` buys that one).
4. **The app:** the public key (`appl_…`) into `RC_KEYS.ios` in
   `index.html` (public keys are safe to ship); Xcode **Version 1.1, Build
   100** on **both targets** (App and TwilyteWidgetExtension; the tests
   hold them together); run the tests, then `npm install && npm run sync`.
   **The widgets' App Group** (`group.info.twilyte.app`) registers itself
   when Xcode signs both targets with your Team; if it doesn't, add it
   under Signing & Capabilities of each.
5. **Try it on TestFlight** with a sandbox account, on a phone Twilyte was
   deleted from first: Settings shows Unlock,
   the purchase unlocks the planner, deleting and reinstalling then
   Restore brings it back.
6. **Privacy, in the same release:** App Store Connect's App Privacy gains
   Purchases (and its Identifiers) as in `app-store-privacy-answers.md`;
   `/privacy.html`'s "The current iOS and Android apps sell nothing"
   becomes what RevenueCat receives; the review notes in
   `app-store-listing.md` describe Pro and the early-supporter rule instead
   of "no in-app purchases". `ios-release.test.js` checks the privacy
   policy's sentence, so it changes with it.
7. **Words:** the website's "free preview" stays on the website; in the
   app, `proShown()` turns the "PRO" badge on by itself once a key is set.

What 1.1 changes on its own once the key is set: the Pro badge, Unlock and
Restore in Settings, and new people start without the planner
(`prefStore`'s `pro` starts off where the store sells it, so a first launch
offline doesn't hand it out).
