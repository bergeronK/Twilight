# Moving twilyte.info to Cloudflare Pages

The website plan's Phase 1 (2026-12-07). Today the site is GitHub Pages,
deployed from `main` with no build step, and the DNS is at GoDaddy
(CLAUDE.md, "Owner decisions"). After the move, Cloudflare Pages serves the
same files from the same branch, Cloudflare holds the DNS, and GitHub Pages
stays set up as the way back. It costs nothing: Pages' free plan has
unlimited bandwidth and requests, 500 builds a month, and 20,000 files of up
to 25 MiB each (the repo has under 800, the largest about 1.3 MB).

Nothing in the app changes, so this can happen before or after the iOS
release. Do it on a quiet day, not in a launch week.

## Addresses without `.html` (decided 2026-12-07)

Cloudflare Pages redirects every `/page.html` to `/page`, and has no
setting to turn that off. (Cloudflare's other static host, Workers with
static assets, can turn it off with `html_handling = "none"`, but then `/`
and `/about/` stop serving their `index.html` without Worker code in
front.) So the site's addresses dropped `.html` first, while still on
GitHub Pages, which already serves `/support` from `support.html` (#175):
canonical tags, `og:url`, `sitemap.xml` and the city pages' links name
`/support`, `/privacy` and `/twilight-times/<city>`. Old `.html` links
keep working through the redirect.

**Merge #175 before moving.** Still to do whenever convenient: the
Support and Privacy Policy URLs in App Store Connect and Play Console
(they redirect meanwhile).

## 1. Make the Pages project (nothing public changes)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git
   → `bergeronK/Twilight`.
2. Production branch: `main`. Framework preset: None. Build command: empty.
   Build output directory: `/`.
3. Settings → Builds → Branch control: **turn preview deployments off**
   ("None"). Otherwise every pushed branch builds a public preview, and
   Claude pushes many branches.
4. Wait for the first deploy, then check `https://<project>.pages.dev`:
   - `curl -sI https://<project>.pages.dev/sw.js` shows `cache-control: no-cache`
   - `curl -sI https://<project>.pages.dev/` shows
     `content-security-policy: frame-ancestors 'none'` and `x-content-type-options: nosniff`
   - the app loads, Sky View opens, and there are no console errors
   - `/about/`, `/download/`, `/press/`, `/twilight-times/` and one city page load
   - `/support` and `/twilight-times/boston-ma` load, and `/support.html`
     redirects to `/support`

## 2. Move the DNS to Cloudflare (mail first)

The domain's email is Microsoft 365 (support@twilyte.info). Its records have
to come across exactly, or mail stops.

1. Before anything else, take a screenshot or export of every record in
   GoDaddy's DNS for twilyte.info.
2. Cloudflare → Add a site → `twilyte.info` → Free plan. Cloudflare scans
   and imports the records.
3. Compare the list against GoDaddy's, one by one. Microsoft's must all be
   there:
   - MX `twilyte-info.mail.protection.outlook.com` (or what GoDaddy shows)
   - CNAME `autodiscover` → `autodiscover.outlook.com`: set it to **DNS
     only** (grey cloud)
   - TXT SPF (`v=spf1 include:spf.protection.outlook.com -all`) and the
     `MS=` verification TXT
   - any DKIM CNAMEs (`selector1._domainkey`, `selector2._domainkey`) and a
     `_dmarc` TXT, if GoDaddy has them
4. **Don't turn on Cloudflare Email Routing**: its MX records would replace
   Microsoft's.
5. Leave GitHub's A records and the `www` CNAME as they are for now (DNS
   only), so the site doesn't change when the nameservers do.
6. At GoDaddy, change the nameservers to the two Cloudflare gives you.
   Wait for Cloudflare to show the zone as Active (minutes to a day).
7. Send a test mail to and from support@twilyte.info.

## 3. Turn off the Cloudflare features that would break the site

These are per-zone settings. Each one inserts a script, and the pages'
CSP blocks that script. Some would also break what the privacy policy says.

- Scrape Shield → **Email Address Obfuscation: off.** It rewrites the
  `mailto:support@twilyte.info` links and adds a script.
- Speed → **Rocket Loader: off.**
- **Web Analytics** (and Pages' own Web Analytics toggle): **off**. The
  privacy policy says there are no analytics.
- Security → **Bot Fight Mode: off.** Its JavaScript challenges would land
  on the pages.
- SSL/TLS: **Full (strict)**. Turn on **Always Use HTTPS**.

## 4. Point the domain at Pages

1. Pages project → Custom domains → add `twilyte.info`, then `www.twilyte.info`.
   Cloudflare replaces GitHub's A records and the `www` CNAME with its own.
   The apex only works because the zone is now on Cloudflare.
2. Check, from a browser that isn't signed in:
   - `curl -sI https://twilyte.info/sw.js` shows `cache-control: no-cache`
     (GitHub Pages sends `max-age=600`, so this shows which host answered)
   - the app, a city page, `/about/` and `/download/` load. On an iPhone,
     `/download/` goes to the App Store
   - the visit counter still counts. It's a Worker on workers.dev, so it
     doesn't depend on the move
   - support@twilyte.info still receives mail
3. Leave GitHub Pages turned on, with its `CNAME` file. It's the way back.

## 5. Search Console

1. Search Console → Add property → **Domain** → `twilyte.info`.
2. Add the `google-site-verification=…` TXT record in Cloudflare DNS, then
   Verify. A Domain property covers http, https and www, and survives
   changes of host.
3. Sitemaps → submit `https://twilyte.info/sitemap.xml`.
4. Use URL Inspection on `/support` and one city page, and request
   indexing.

## 6. Links that open in the apps

Once `.well-known/` is generated (`scripts/generate-app-links.js`, which
needs the Apple team ID and the Play signing fingerprint), check:

- `https://twilyte.info/.well-known/apple-app-site-association` answers
  200 with `Content-Type: application/json`, and no redirect.
- `https://twilyte.info/.well-known/assetlinks.json` answers 200.
- The Play Console's Deep links page shows twilyte.info as verified.
- On an iPhone with the app, a link to `https://twilyte.info/?lat=…` sent in
  Messages opens the app. (In Safari, a link on twilyte.info to the same
  site stays in Safari: that's iOS's rule, not a fault.)

## Going back

In Cloudflare DNS, remove the Pages custom domains, then put GitHub's
records back, DNS only:

- A `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- CNAME `www` → `bergeronk.github.io`

GitHub Pages serves again within minutes. The nameservers can stay at
Cloudflare. The mail records are unaffected either way.

## What changes for day-to-day work

- Merging to `main` still deploys. Cloudflare builds it instead of GitHub
  Pages, usually within a minute, and spends no Actions minutes.
- Response headers live in `_headers` (`scripts/test/headers.test.js`).
  GitHub Pages never reads it.
- `frame-ancestors` is in `_headers` because a `<meta>` CSP can't set it.
  The pages' own CSPs stay in their `<meta>` tags, and both apply.
- Later (Phase 3): `/.well-known/apple-app-site-association` for Universal
  Links needs a `Content-Type: application/json` rule in `_headers`.
