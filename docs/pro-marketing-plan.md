# Marketing Twilyte Pro

Drawn up 2026-12-22. The owner's terms: **spend nothing, launch when it's
ready, no audience yet, little time, and nothing under the owner's own
name.** iOS 1.0 is live. The words to paste are in
[`pro-launch-copy.md`](pro-launch-copy.md), the pictures in
`store-assets/ios-pro/`. Nothing here has been sent, posted or submitted.

## The plan on one page

**Sell one answer: is Saturday worth the drive?** Star maps answer "what's
that?", and the big ones are years ahead. Few apps say in a sentence which
night to go, and where. Pro does.

> **Know which night to go.**
> Twilyte Pro scores the nights ahead for cloud and moonlight, and picks this
> week's best night and place. Pay once.

1. **Settle three things**: your name, the forecast's bill, and how much of
   Pro people can taste before paying.
2. **In January, release 1.0.1, free**, with everything built so far and a
   way to ask for ratings. It gives nothing away (below).
3. **On Tuesday 30 March 2027, put Pro on sale** in 1.1: a week before the new
   Moon, and just before International Dark Sky Week.
4. **Let the App Store and the website work**: the page, one nomination, two
   events, one new web page.
5. **Send three emails.** No social media, no Reddit.
6. **Look at four numbers a month**, and change one thing.

**Your time: about 12 hours over three months, release work included, then 30
minutes a month.** The date can slip; the order shouldn't.

## Settle first

### 1. Your name
You asked to stay private, and part of that isn't in your hands.

- **On an individual developer account, your legal name is the seller**, on
  the App Store page, today. Apple refuses aliases and trade names. Only an
  organization's account shows another name, and that takes a real company
  and a D-U-N-S number. Every press email sends a journalist to that page.
  If that isn't acceptable, skip the emails; the rest still works.
- **Two things you can change in five minutes.** The copyright line in
  `app-store-listing.md` carries your name: "2026 Twilyte" is the usual
  form. Help (`support.html`, the App Store's support page) links a GitHub
  form whose address carries it too: support@twilyte.info is already there,
  so the link could go. It was your decision to keep both ways, so it hasn't
  been touched.
- **The EU.** Selling a purchase is one of Apple's signs that you're a
  "trader", and a trader's **address or P.O. box, phone and email are
  published** on the EU page. Recommended: **leave the EU out for now.**
  First check in Pricing and Availability whether it was ever on; if the
  question was never answered, nobody there has the app and nobody loses
  it. This is a legal question about you, and this isn't legal advice.

### 2. The forecast's bill
**A one-time price can't easily pay a monthly cost.** Open-Meteo's free
service isn't for commercial use. Its paid plan is reported at about $29 a
month; its own page couldn't be opened from here.

| | Open-Meteo at $29 a month | Apple's WeatherKit |
|---|---|---|
| A year, with Apple's $99 | $447 | **$99** |
| Sales a year to cover it | 106 | **24** |
| Downloads a month, if 2% buy | 440 | **100** |
| Nights ahead | 14 | 10 |
| Work | A key held in a Worker | An iPhone plugin, and Apple's Weather mark and link on screen |

(A US sale keeps $4.24 of $4.99 after Apple's 15%.)

**Recommended: WeatherKit on the iPhone for 1.1**, unless Open-Meteo
offers, in writing, something close to free. WeatherKit's first 500,000
calls a month come with the membership you already pay for. Before
building it, check three things in Xcode that Apple's pages wouldn't show
here: cloud cover hour by hour, the 10 days, and how long a forecast may be
kept for use offline. Then "14 nights" becomes "10 nights" in the app, the
listing and the site; the store texts in the copy file avoid the number so
they hold either way.

### 3. A taste before the lock
Your choice was to lock all four new parts whole, and that's how they're
built. **I'd change one thing before launch: leave tonight and tomorrow open
in "The nights ahead",** then the locked nights with their dates, then
Unlock. Today a new person sees a heading, a line and a button, and never
the thing they'd be paying for. This is likely to matter more than
everything below about being found. It's a small change; say the word.

## January: 1.0.1, free

Send out what's on `main` once PR #186 is merged, as **1.0.1, Build 4**,
selling nothing. The planners and widgets are then open to everyone who has
the app.

**That costs nothing you'd have kept.** Anyone who first installs a build
under 100 has Pro for good already. What it brings:

- the widgets, tried on real phones before anyone pays for them;
- a real "What's New", and something for people to rate;
- an offer that's true: *install now, and Pro stays yours*. At 2% buying, each
  such person is about 8 cents of lost sales. A thousand would be $85.

What it costs is news: in March, Pro is new to newcomers only. With no
audience yet, that's a fair trade.

**Ask for ratings in it (not built yet).** The app never asks. A page with
no ratings sells nothing, so this is the best free lever there is, and a
small job for a session:

- Apple's own prompt only. iOS shows it three times a year at most.
- After something went right: a night added to the calendar, or a target
  found in Sky View. From the third day of use. Once a version.
- Never in red light mode, over Sky View, after an error, or near a purchase.
- **Never link a rating to free Pro.** Apple forbids rewarded reviews.

Settle the forecast before promoting the offer, since it's a public promise.

## Who it's for

| | Who | Their question | Show them |
|---|---|---|---|
| **Lead** | People who drive to see stars: campers, park visitors, a family with one free weekend | Which night, and is it worth the drive? | The nights ahead |
| Second | Casual sky photographers | When is the Milky Way up with no Moon? | Plan the month |
| Third | New telescope owners | When is Saturn at its best? | Plan a night |

**Don't chase** photographers who line the Moon up with a lighthouse
(PhotoPills has maps; Twilyte doesn't), or imagers who need the steadiness of
the air (Astrospheric).

| Others | Answer | Price, as reported | Twilyte's difference |
|---|---|---|---|
| Sky Guide, Stellarium | What's that? | Free, then a subscription or up to about $19 | Which night, not which star |
| PhotoPills | Where will it line up? | $10.99 once | Simpler; reads the cloud |
| Astrospheric | What will the air do, hour by hour? | Free; Pro from $2.99 | One answer, not a chart |

Keep rivals' names and any price out of every store field: Apple refuses
them.

**Say:** which night; where; pay once; no account, no ads, no tracking; Sun
times within 23 seconds of professional software.
**Don't say:** "the best app"; "never a subscription", which ties your hands;
that it finds the best of all 14 nights (it names **this week's** best, and
marks the second week's "best so far"); anything about alerts, the aurora or
the space station; or that a forecast two weeks out can be relied on. It
gets surer as the night nears, which is also why people come back.

## The App Store page

**Screenshots for 1.1**, in this order. Search shows the first few, so Pro's
answer must be third at the latest. Pro's all say "with Twilyte Pro", as
Apple asks.

1. Your sky, right now (`ios/…-01`)
2. Point your phone. Name the stars. (`ios/…-02`)
3. **Pick the night. And the place.** (`ios-pro/…-01`)
4. When it's truly dark (`ios/…-03`)
5. **The month's darkest nights** (`ios-pro/…-02`)
6. **Mars, a galaxy, the Milky Way: when** (`ios-pro/…-03`)
7. Every stage of twilight (`ios/…-04`)
8. The whole sky tonight (`ios/…-05`)

**Keywords.** One small swap, in the copy file. It's a judgement: note
impressions from search for four weeks before and after, and swap back if
they fall.

**Leave for later:** custom product pages, offer codes and Apple's own page
tests all need visitors you don't have yet. Apple can also show Pro itself
on the page and in search. Its picture is ready (`iap-1024.png`), but **don't
switch that on**: the app can't yet take a purchase that starts in the store.

## Being featured

A long shot, and free. Apple wants at least three weeks' notice. Its editors
name design, uniqueness and accessibility, and there Twilyte has a case: a
deep red mode for night vision, charts and Sky View described in words for
VoiceOver, text to 200%, no account, no subscription.

**One nomination, by 16 February**, for the launch and Dark Sky Week
together, with the TestFlight link and the event attached.

## Two events

An App Store event can show in search and on your page for up to 14 days
before it starts and 31 days while it runs, needs no new build, and is
reviewed on its own.

| Event | Dates, 2027 | Why it's true |
|---|---|---|
| A Week of Dark Skies | 5–11 April | International Dark Sky Week; new Moon 6 April. Free to enjoy. |
| Plan Your Dark Nights | 27 April – 10 May | Pro's own, over the new Moon of 6 May |

The first goes out with the launch, and sends people to something free. The
second needs Pro and says so. Its link, `https://twilyte.info/?see=nights`,
opens the app at The Nights Ahead, **once links open the app**: put your
Apple team ID in `scripts/generate-app-links.js` and run it. Apple refuses
prices in event text, and events that are only an advert.

A third is written for August. **2027's big showers all have a bright Moon**
(Lyrids, Perseids, Geminids), so its story is when to go in spite of it.

## The website

- **January: one new page, "The darkest nights of 2027"**, month by month,
  from the app's own maths, honest about the Moon and the showers. People
  look for it from December to June. Bigger sites hold "Milky Way calendar",
  so aim at "darkest nights" and "moonless nights".
- **Launch day:** `PRO.live = true` in `scripts/generate-site-pages.js`, run
  it, merge. About and Press then say what Pro does and costs. Add 1.1 to
  `RELEASES` in `scripts/site/changelog.js` (copy file).
- **Google Search Console**, if it isn't set up: free, and the only way to see
  what people searched for.
- **No more city pages.** 129 is enough, and Google treats mass-made pages
  as spam.

**The website is Pro's strongest rival.** All of Pro is free there, on an
iPhone too. That's your decision and the plan keeps it. So sell what a
browser can't do: **widgets, and an app that opens with no signal at a dark
site.** Look at it again after 90 days, with numbers.

## Three emails

From support@twilyte.info, signed "Twilyte", "an independent developer".
Send them **on launch day, after the site is merged**: before that, Press
still says the app is only free.

| Who | Why |
|---|---|
| 9to5Mac, Indie App Spotlight | Exists for this: new apps and big updates |
| One kept-up list of stargazing apps (Space.com's first) | Lists outlast launches. Offer the gap: none says which night to go |
| AppleVis | Blind and low-vision users. **First spend 20 minutes with VoiceOver on your phone**; it hasn't been checked there |

Read each page before you write; none could be opened from here. Then stop:
no answer is the usual answer. If one replies and you have an evening, the
others worth trying are BBC Sky at Night Magazine, Astronomy.com,
AstroBackyard and National Geographic Travel.

**Skip** Reddit, Hacker News, Product Hunt and social accounts. They reward
people who take part under a name others know, and you want neither. The posts
in `launch-kit.md` stand if you change your mind.

## When

"Session" is work for Claude Code; you review and merge.

| By | You | Minutes | Session |
|---|---|---|---|
| Now | Open-Meteo email; EU; copyright line; App Analytics provider token (`APP_STORE_PT`), or no link can be counted | 60 | |
| 12 Jan | Merge #186; 1.0.1 to your phone; check the widgets; submit | 120 | Ratings prompt, first |
| 19 Jan | Release 1.0.1; "Before Pro" text | 15 | "Darkest nights of 2027" |
| 2 Feb | Paid Apps agreement; Small Business Program; the product; RevenueCat | 120 | WeatherKit; the taste, if you say so |
| 16 Feb | 1.1 to TestFlight; sandbox purchase; **nomination** | 120 | Privacy page's Pro wording, ready |
| 9 Mar | **Privacy page live**, App Privacy label, listing, pictures, review notes; submit for manual release; event 1 | 150 | |
| **30 Mar** | Release; promotional text; merge the site; three emails | 90 | `PRO.live`, changelog |
| April | Reviews and mail; event 2; promotional text | 45 | |
| | **About 12 hours** | **720** | |

The privacy page must change **before** 1.1 is out: today it says the apps
sell nothing, and promises to say so first.

**If March slips, use Tuesday 25 May** (new Moon 4 June) **or 27 July** (new
Moon 2 August). The rule: about a week before a new Moon. Two weeks before
one is a full Moon, and every score is poor.

## What to look at

Once a month, one row, from App Analytics and Sales.

| Number | If it's low |
|---|---|
| Page views from search | Keywords, or the next event |
| Downloads ÷ page views | The first three pictures |
| Pro sales ÷ new downloads | The offer: see below |
| Ratings, and their average | The prompt; fix what people name |

**Wait for 300 new downloads after launch before judging.** Early supporters
can't buy, so don't count them. No figure for one-time purchases was found;
2% is a guess from RevenueCat's 2.1% median for *subscriptions*.

- **0 or 1 sale in 300:** the offer is wrong, not the traffic. If the taste
  isn't in, add it.
- **2 to 9:** as expected. Work on being found.
- **10 or more:** try $7.99 for new buyers.

**Hold $4.99 for 90 days**, with no launch discount: the price is already
low, and a sale teaches people to wait. **Stop rule:** if six months of sales
don't cover the forecast's bill, don't market harder. Move the forecast
somewhere free, or give Pro away.

**Expect a slow, small line.** Hello Weather reportedly made about $3,000
in five months of purchases with an App Store feature behind it; another
indie weather app, Blue, had 668 downloads on its best day and never made a
profit.

## What could go wrong

- **A forecast misses** and someone drives two hours to cloud. Every text says
  "forecast". The reply is in the copy file.
- **"It used to be free."** People with the app before 1.1 keep Pro, but not
  on a new Apple Account, nor if they only used the website.
- **An early supporter isn't recognised.** That can't be tried before
  release: Apple's sandbox gives every tester the same version. Read
  support@ daily in the first week.
- **App Review stalls 1.1.** Hence three weeks, and nothing public until it's
  approved.

## What this rests on

- **Read on Apple's site, December 2026:** nominations, events, promoted
  purchases, WeatherKit's allowance, 10-day hourly forecast and credit rule,
  seller names, EU traders. The trader rules came through a summary.
- **Seen only in search results:** RevenueCat's 2.1%, Open-Meteo's price,
  rivals' prices, the small apps' figures, the press lists.
- **Worked out here with PyEphem:** the Moon, moonset and twilight dates.
- **Judgement:** the audience, the keywords, the 2%, your minutes.
