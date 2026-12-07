'use strict';
/*
 * twilyte.info/download/: one address for every post and QR code
 * (2026-12-07, the website plan's Phase 1). An iPhone or iPad goes straight
 * on to the App Store; Android and computers see their own way in first.
 * Without this script the page still shows all three, with plain links.
 *
 * ?c=<place> (letters, digits and hyphens, up to 40) replaces the App Store
 * link's campaign tag, so a link posted on Reddit as /download/?c=reddit is
 * counted as Reddit's in App Analytics.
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
  u.searchParams.set('ct', c);
  return u.toString();
}

if (typeof module !== 'undefined') module.exports = { platformOf, withCampaign };

if (typeof document !== 'undefined') {
  const link = document.querySelector('a[data-store]');
  if (link) link.href = withCampaign(link.href, location.search);
  const platform = platformOf(navigator);
  if (platform === 'ios' && link) {
    document.getElementById('redirect-note').hidden = false;
    location.replace(link.href);
  } else {
    document.documentElement.classList.add('is-' + platform);
  }
}
