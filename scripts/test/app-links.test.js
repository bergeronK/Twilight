'use strict';
/*
 * twilyte.info links that open in the apps (the website plan's Phase 3,
 * 2026-12-07): universal links on iPhone and iPad, App Links on Android.
 * Three parts must agree: the apps ask for the domain (App.entitlements,
 * AndroidManifest.xml), the site names the apps (.well-known, from
 * scripts/generate-app-links.js), and the page turns a link into the same
 * address in the app (appLinkHref, listenForAppLinks in index.html).
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { declSource } = require('./extract.js');
const links = require('../generate-app-links.js');

const ROOT = path.join(__dirname, '..', '..');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const { appLinkHref, listenForAppLinks } = new Function(['appLinkHref', 'listenForAppLinks', 'NATIVE_FILES', 'WIDGET_PRO_URL', 'openPro', 'proAsked'].map(n => declSource(n)).join('\n') +
  '\nfunction proLocked() { return !!global.__locked; }\nreturn { appLinkHref, listenForAppLinks };')();

test('a link to the home page becomes the same address in the app', () => {
  const at = 'https://twilyte.info/?lat=51.51&lon=-0.13&name=London&tz=Europe%2FLondon';
  assert.strictEqual(appLinkHref(at, ''), '/?lat=51.51&lon=-0.13&name=London&tz=Europe%2FLondon');
  assert.strictEqual(appLinkHref('https://twilyte.info/?tab=ephemeris', ''), '/?tab=ephemeris');
  assert.strictEqual(appLinkHref('https://twilyte.info/', '?tab=stars'), '/', 'the bare home page too');
  // Already there: nothing, or a reload would follow every start.
  assert.strictEqual(appLinkHref(at, '?lat=51.51&lon=-0.13&name=London&tz=Europe%2FLondon'), null);
  assert.strictEqual(appLinkHref('https://twilyte.info/', ''), null);
});

test('anything else stays where it is', () => {
  for (const u of ['https://twilyte.info/about/', 'https://twilyte.info/twilight-times/london', 'https://twilyte.info/index.html?lat=1&lon=2',
    'http://twilyte.info/?lat=1&lon=2', 'https://evil.example/?lat=1&lon=2', 'https://twilyte.info.evil.example/?lat=1',
    'https://www.twilyte.info/?lat=1&lon=2', 'capacitor://localhost/?lat=1', 'not a url', '', undefined, null]) {
    assert.strictEqual(appLinkHref(u, ''), null, String(u));
  }
});

// Runs it with `win` as the page's window, kept until the launch link's
// promise has settled.
async function run(win, meanwhile = () => {}) {
  const saved = Object.getOwnPropertyDescriptor(global, 'window');
  Object.defineProperty(global, 'window', { value: win, configurable: true, writable: true });
  try { listenForAppLinks(); await new Promise(r => setImmediate(r)); meanwhile(); }
  finally { if (saved) Object.defineProperty(global, 'window', saved); else delete global.window; }
}
function fakeApp(platform, launchUrl) {
  const went = [], handlers = {};
  const win = {
    location: { search: '', replace: h => went.push(h) },
    Capacitor: { getPlatform: () => platform, Plugins: { App: {
      addListener: (name, fn) => { handlers[name] = fn; return Promise.resolve({ remove() {} }); },
      getLaunchUrl: () => Promise.resolve(launchUrl ? { url: launchUrl } : undefined),
    } } },
  };
  return { win, went, handlers };
}

test('the apps listen for links, at launch and while open', async () => {
  for (const platform of ['ios', 'android']) {
    const { win, went, handlers } = fakeApp(platform, 'https://twilyte.info/?lat=1&lon=2');
    await run(win, () => {
      assert.deepStrictEqual(went, ['/?lat=1&lon=2'], platform + ': the link it opened with');
      handlers.appUrlOpen({ url: 'https://twilyte.info/?tab=ephemeris' });
      handlers.appUrlOpen({ url: 'https://twilyte.info/about/' });
    });
    assert.deepStrictEqual(went, ['/?lat=1&lon=2', '/?tab=ephemeris'], platform + ': one while open; not other pages');
  }
  // No launch link: nothing happens.
  const quiet = fakeApp('ios', null);
  await run(quiet.win);
  assert.deepStrictEqual(quiet.went, []);
});

test('a locked widget opens the Pro sheet, once a launch, and nothing when Pro is theirs', async () => {
  const asked = [], store = new Map();
  global.CustomEvent = global.CustomEvent || class { constructor(t, o) { this.type = t; this.detail = o.detail; } };
  const had = Object.getOwnPropertyDescriptor(global, 'sessionStorage');
  Object.defineProperty(global, 'sessionStorage', { configurable: true, value: { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, v) } });
  try {
    const start = async sold => {
      const app = fakeApp('ios', 'twilyte://pro');
      app.win.dispatchEvent = e => asked.push(e.detail);
      global.__locked = sold;
      await run(app.win);
      return app;
    };
    const a = await start(true);
    assert.deepStrictEqual([asked, a.went], [['widgets'], []]);
    await start(true); // the page loads again (back from Help) in the same launch
    assert.deepStrictEqual(asked, ['widgets']);
    await run(a.win, () => a.handlers.appUrlOpen({ url: 'twilyte://pro' }));
    assert.deepStrictEqual(asked, ['widgets', 'widgets'], 'a tap while it’s open does');
    global.__locked = false;
    await run(a.win, () => a.handlers.appUrlOpen({ url: 'twilyte://pro' }));
    assert.strictEqual(asked.length, 2, 'nothing to sell');
  } finally { delete global.__locked; if (had) Object.defineProperty(global, 'sessionStorage', had); else delete global.sessionStorage; }
});

test('the web app, and an app without the plugin, carry on as before', async () => {
  await run({ location: { search: '', replace() { throw new Error('moved'); } } });
  const web = fakeApp('web', 'https://twilyte.info/?lat=1&lon=2');
  await run(web.win);
  assert.deepStrictEqual([web.went, Object.keys(web.handlers)], [[], []], 'the browser follows links itself');
  await run({ Capacitor: { getPlatform: () => 'ios', Plugins: {} } });
  // A failing plugin is no error screen.
  await run({ location: { search: '' }, Capacitor: { getPlatform: () => 'ios', Plugins: { App: { addListener() { throw new Error('x'); }, getLaunchUrl() {} } } } });
});

test('it starts before the app mounts', () => {
  const html = read('index.html');
  assert.match(html, /\/\* ---- Mount ---- \*\/\n\(function\(\) \{\n {2}listenForAppLinks\(\);\n {2}try \{/);
});

test('the apps carry Capacitor\'s App plugin, in npm, Swift and Gradle', () => {
  const pkg = JSON.parse(read('native/package.json'));
  assert.ok(pkg.dependencies['@capacitor/app'], 'native/package.json');
  const lock = JSON.parse(read('native/package-lock.json'));
  const core = lock.packages['node_modules/@capacitor/core'].version.split('.')[0];
  assert.strictEqual(lock.packages['node_modules/@capacitor/app'].version.split('.')[0], core, 'the same major as Capacitor');
  assert.match(read('native/ios/App/CapApp-SPM/Package.swift'), /\.product\(name: "CapacitorApp", package: "CapacitorApp"\)/, 'run npm run sync');
  assert.match(read('native/android/capacitor.settings.gradle'), /include ':capacitor-app'/, 'run npm run sync');
  assert.match(read('native/android/app/capacitor.build.gradle'), /implementation project\(':capacitor-app'\)/);
  // Its back handling never leaves the app (it only goes back in the web
  // view's history), and MainActivity's back already does the right thing.
  // With it on, back from the Console did nothing (CI's emulator, #180).
  assert.strictEqual(JSON.parse(read('native/capacitor.config.json')).plugins.App.disableBackButtonHandler, true);
});

test('the iPhone app asks for twilyte.info\'s links, in every build', () => {
  const ent = read('native/ios/App/App/App.entitlements');
  assert.match(ent, /<key>com\.apple\.developer\.associated-domains<\/key>\s*<array>\s*<string>applinks:twilyte\.info<\/string>\s*<\/array>/);
  const pbx = read('native/ios/App/App.xcodeproj/project.pbxproj');
  const appTarget = [...pbx.matchAll(/buildSettings = \{([^}]*PRODUCT_BUNDLE_IDENTIFIER = ([^;]+);[^}]*)\}/g)]
    .filter(([, , id]) => !id.endsWith('.widget')); // the widgets' extension has its own
  assert.strictEqual(appTarget.length, 2, 'Debug and Release');
  for (const [, settings, id] of appTarget) {
    assert.strictEqual(id, links.BUNDLE_ID);
    assert.match(settings, /CODE_SIGN_ENTITLEMENTS = App\/App\.entitlements;/);
  }
});

test('the Android app asks for twilyte.info\'s home page, verified', () => {
  const m = read('native/android/app/src/main/AndroidManifest.xml');
  const f = m.match(/<intent-filter android:autoVerify="true">([\s\S]*?)<\/intent-filter>/);
  assert.ok(f, 'autoVerify, or Android asks which app every time');
  assert.match(f[1], /android\.intent\.action\.VIEW/);
  assert.match(f[1], /android\.intent\.category\.DEFAULT/);
  assert.match(f[1], /android\.intent\.category\.BROWSABLE/);
  assert.match(f[1], /<data android:scheme="https" android:host="twilyte\.info" android:path="\/" \/>/);
  assert.doesNotMatch(f[1], /scheme="http"/, 'https only');
  assert.strictEqual(links.PACKAGE, /applicationId "([^"]+)"/.exec(read('native/android/app/build.gradle'))[1]);
});

test('the site\'s files: none until the owner\'s IDs are in, then the right shape', () => {
  // As committed: each file is there exactly when its ID is.
  const now = links.render();
  for (const f of links.FILES) {
    const p = path.join(ROOT, f);
    assert.strictEqual(fs.existsSync(p), !!now[f], f + ': run node scripts/generate-app-links.js');
    if (now[f]) assert.strictEqual(fs.readFileSync(p, 'utf8'), now[f], f + ' is stale');
  }

  const cert = Array(32).fill('AB').join(':');
  const out = links.render({ teamId: 'ABCDE12345', certs: [cert] });
  const aasa = JSON.parse(out[links.AASA]);
  assert.deepStrictEqual(aasa.applinks.details[0].appIDs, ['ABCDE12345.' + links.BUNDLE_ID]);
  assert.deepStrictEqual(aasa.applinks.details[0].components.map(c => c['/']), ['/'], 'the home page only');
  const al = JSON.parse(out[links.ASSETLINKS]);
  assert.deepStrictEqual(al[0].relation, ['delegate_permission/common.handle_all_urls']);
  assert.deepStrictEqual(al[0].target, { namespace: 'android_app', package_name: links.PACKAGE, sha256_cert_fingerprints: [cert] });

  assert.throws(() => links.render({ teamId: 'abcde12345', certs: [] }), /team ID/i);
  assert.throws(() => links.render({ teamId: '', certs: ['ab:cd'] }), /fingerprint/);
  assert.deepStrictEqual(links.render({ teamId: '', certs: [] }), {});
});

test('?see= opens the right tab at its planner, holds it while the page grows, and lets go at a touch', () => {
  const { seePart, goSee, SEE_TABS } = new Function(['SEE_TABS', 'seePart', 'goSee'].map(n => declSource(n)).join('\n') + '\nreturn { seePart, goSee, SEE_TABS };')();
  assert.deepStrictEqual(['?see=nights', '?lat=1&see=month', '?see=target', '?see=constructor', '?see=', ''].map(seePart), ['nights', 'month', 'target', null, null, null]);
  const src = fs.readFileSync(path.join(__dirname, '..', '..', 'index.html'), 'utf8');
  for (const part of Object.keys(SEE_TABS)) {
    assert.ok(src.includes(`id: "see-${part}"`), part + '’s heading');
    // Locked, the nights keep their own heading over the free ones.
    if (part !== 'nights') assert.ok(src.includes(`ProLock, { part: "${part}", heading:`), part + ' locked has it too');
  }
  assert.match(src, /id: "see-" \+ part/);
  assert.match(declSource('TwilightApp'), /if \(see\) return SEE_TABS\[see\];/);
  assert.match(declSource('RealtimeTwilight'), /!seePart\(window\.location\.search\)/, 'the welcome doesn’t cover it');

  const fake = () => {
    const on = {}, w = { scrollY: 0, y: 900, tick: null, here: false, cleared: 0,
      setInterval: f => (w.tick = f, 1), clearInterval: () => { w.cleared++; w.tick = null; }, scrollTo: (x, y) => { w.scrollY = y; },
      addEventListener: (e, f) => { on[e] = f; }, removeEventListener: e => { delete on[e]; }, on,
      document: { getElementById: id => w.here && id === 'see-nights' ? { getBoundingClientRect: () => ({ top: w.y - w.scrollY }) } : null, querySelector: () => ({ offsetHeight: 60 }) } };
    return w;
  };
  const w = fake(); goSee('nights', w);
  w.tick(); assert.strictEqual(w.scrollY, 0, 'waits for the heading');
  w.here = true; w.tick(); assert.strictEqual(w.scrollY, 820);
  w.y = 1100; w.tick(); assert.strictEqual(w.scrollY, 1020, 'the page grew above it');
  for (let i = 0; i < 4; i++) w.tick();
  assert.strictEqual(w.tick, null, 'still for a second: done');
  assert.deepStrictEqual(Object.keys(w.on), []);
  const t = fake(); t.here = true; goSee('nights', t); t.on.touchstart(); assert.strictEqual(t.tick, null, 'the person’s own scroll wins');
  const never = fake(); goSee('nights', never); for (let i = 0; i < 41; i++) never.tick && never.tick(); assert.strictEqual(never.tick, null, 'gives up');
});
