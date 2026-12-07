#!/usr/bin/env node
// Largest Contentful Paint of the website's pages on a slow phone, by hand
// (not in CI: it needs a browser, and CI minutes are scarce). The budget is
// 2.5 s; site-budget.test.js keeps the bytes in line on every push.
//
//   node scripts/site-lcp.js            # every page generate-site-pages.js writes
//   node scripts/site-lcp.js about sky  # just these
//
// The phone: 390 x 844 at 3x, 1.6 Mbps down, 750 kbps up, 150 ms round trip,
// CPU 4x slower (Lighthouse's "slow 4G" mobile profile). Each page loads cold,
// from a local server, three times; the median is reported. The counter
// Worker is not called. A local server has no DNS or TLS: a real first
// visit adds about half a second, so keep a margin under 2.5 s.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { PAGES } = require('./generate-site-pages.js');

const ROOT = path.join(__dirname, '..');
const BUDGET_MS = 2500;
const RUNS = 3;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };

function serve() {
  const server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.endsWith('/')) p += 'index.html';
    else if (!path.extname(p)) p += '.html';
    const file = path.join(ROOT, path.normalize(p));
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(r => server.listen(0, '127.0.0.1', () => r(server)));
}

async function lcp(browser, url) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await context.route(/workers\.dev/, r => r.abort());
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150,
    downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  const result = await page.evaluate(() => new Promise(resolve => {
    new PerformanceObserver(list => {
      const e = list.getEntries().at(-1);
      resolve({ ms: e.startTime, el: e.element ? e.element.tagName.toLowerCase() + (e.url ? ' ' + e.url.split('/').pop() : '') : '?' });
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  }));
  await context.close();
  return result;
}

(async () => {
  const slugs = process.argv.slice(2).length ? process.argv.slice(2) : PAGES.map(p => p.slug);
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let over = 0;
  for (const slug of slugs) {
    const runs = [];
    for (let i = 0; i < RUNS; i++) runs.push(await lcp(browser, `${base}/${slug}/`));
    runs.sort((a, b) => a.ms - b.ms);
    const mid = runs[Math.floor(RUNS / 2)];
    const ok = mid.ms <= BUDGET_MS;
    if (!ok) over++;
    console.log(`${ok ? '✓' : '✗'} ${slug.padEnd(28)} ${(mid.ms / 1000).toFixed(2)} s  (${mid.el})`);
  }
  await browser.close();
  server.close();
  if (over) { console.log(`${over} page(s) over ${BUDGET_MS / 1000} s`); process.exit(1); }
})();
