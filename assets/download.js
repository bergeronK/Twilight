'use strict';
/*
 * twilyte.info/download/: one address for every post and QR code
 * (2026-12-07, the website plan's Phase 1). An iPhone or iPad goes straight
 * on to the App Store; Android and computers see their own way in first.
 * Without this script the page still shows all three, with plain links.
 *
 * ?c=<place> (letters, digits and hyphens, up to 40) replaces the store
 * links' campaign tags, so a link posted on Reddit as /download/?c=reddit is
 * counted as Reddit's in App Analytics, and in the Play Console once the
 * page has a Google Play link (Phase 3): Android phones then go straight on
 * to Google Play too.
 */
function platformOf(nav) {
  // The same test as isIOS in index.html: iPadOS Safari calls itself a Mac,
  // and only its touch points give it away.
  if (/iPad|iPhone|iPod/.test(nav.userAgent || '') || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1)) return 'ios';
  if (/Android/.test(nav.userAgent || '')) return 'android';
  return 'computer';
}

function withCampaign(href, search) {
  const c = (new URLSearchParams(search).get('c') || '').toLowerCase();
  if (!/^[a-z0-9-]{1,40}$/.test(c)) return href;
  const u = new URL(href);
  if (u.hostname === 'play.google.com') {
    // Play reads the campaign from the referrer, itself a query string.
    const r = new URLSearchParams(u.searchParams.get('referrer') || '');
    r.set('utm_campaign', c);
    u.searchParams.set('referrer', r.toString());
  } else {
    u.searchParams.set('ct', c);
  }
  return u.toString();
}

if (typeof module !== 'undefined') module.exports = { platformOf, withCampaign };

if (typeof document !== 'undefined') {
  const links = { ios: document.querySelector('a[data-store]'), android: document.querySelector('a[data-play]') };
  for (const a of Object.values(links)) if (a) a.href = withCampaign(a.href, location.search);
  const platform = platformOf(navigator);
  const go = links[platform];
  if (go) {
    document.getElementById('redirect-note').hidden = false;
    location.replace(go.href);
  } else {
    document.documentElement.classList.add('is-' + platform);
  }
}
