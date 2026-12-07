#!/usr/bin/env node
'use strict';
/*
 * The two files that let twilyte.info links open in the apps (the website
 * plan's Phase 3, 2026-12-07):
 *
 *   .well-known/apple-app-site-association  iPhone and iPad universal links
 *   .well-known/assetlinks.json             Android App Links
 *
 * Each names the app that may open the site's links, and each needs a fact
 * only the owner's accounts hold, so each is written only once that fact is
 * filled in below. Then run:  node scripts/generate-app-links.js
 *
 * The apps already ask for the links (App.entitlements, AndroidManifest.xml)
 * and handle them (appLinkHref in index.html); until these files are on the
 * site, links simply open in the browser, as now.
 *
 * Only the home page goes to the app, with or without a query: city pages'
 * "Open in Twilyte" (/?lat=…&lon=…) and the guides' /?tab=…. Every other page
 * stays on the web.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');

// The Apple Developer team ID: ten letters and digits, at
// developer.apple.com, Account, Membership details.
const APPLE_TEAM_ID = '';
// SHA-256 fingerprints of the certificates Android apps are signed with, as
// AA:BB:…: the Play Console's "App signing key certificate" (Test and
// release, App integrity), and the upload key's too to test a build that
// didn't come from Play.
const ANDROID_CERT_SHA256 = [];

const BUNDLE_ID = 'info.twilyte.app';
const PACKAGE = 'info.twilyte.app';

const AASA = '.well-known/apple-app-site-association';
const ASSETLINKS = '.well-known/assetlinks.json';
const FILES = [AASA, ASSETLINKS];

function render(cfg = { teamId: APPLE_TEAM_ID, certs: ANDROID_CERT_SHA256 }) {
  const out = {};
  if (cfg.teamId) {
    if (!/^[A-Z0-9]{10}$/.test(cfg.teamId)) throw new Error('APPLE_TEAM_ID: the team ID is ten capital letters and digits');
    out[AASA] = JSON.stringify({
      applinks: {
        details: [{
          appIDs: [`${cfg.teamId}.${BUNDLE_ID}`],
          components: [{ '/': '/', comment: 'The home page, with any query: a place (?lat=&lon=) or a tab' }],
        }],
      },
    }, null, 2) + '\n';
  }
  if (cfg.certs.length) {
    for (const c of cfg.certs) if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(c)) throw new Error('not a SHA-256 fingerprint: ' + c);
    out[ASSETLINKS] = JSON.stringify([{
      relation: ['delegate_permission/common.handle_all_urls'],
      target: { namespace: 'android_app', package_name: PACKAGE, sha256_cert_fingerprints: cfg.certs },
    }], null, 2) + '\n';
  }
  return out;
}

if (require.main === module) {
  const out = render();
  for (const f of FILES) {
    const p = path.join(ROOT, f);
    if (out[f]) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, out[f]); console.log('wrote ' + f); }
    else if (fs.existsSync(p)) { fs.unlinkSync(p); console.log('removed ' + f); }
    else console.log('skipped ' + f + ' (not set yet)');
  }
}

module.exports = { render, FILES, AASA, ASSETLINKS, BUNDLE_ID, PACKAGE, APPLE_TEAM_ID, ANDROID_CERT_SHA256 };
