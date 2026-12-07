// The website's Inter: a smaller cut of the app's fonts/inter-var.woff2, by
// scripts/site-font.py. Latin-1, Latin Extended-A (city names) and the
// punctuation and signs the pages use; weights 400 to 700, both optical
// sizes. About 50 KB where the app's file is 138 KB. The app keeps its own.
//
// A character outside RANGE would show in the phone's own sans-serif, so
// site-pages.test.js and site-budget.test.js hold every page to it. To
// widen it, add to RANGE and run: python3 scripts/site-font.py
const FILE = 'inter-site.woff2';
const RANGE = 'U+0000-017F, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2190-2193, U+2212, U+2215, U+2248, U+2260, U+2264-2265, U+FEFF, U+FFFD';
const WEIGHTS = '400 700';

const face = (prefix) => `@font-face{font-family:'Inter';font-style:normal;font-weight:${WEIGHTS};font-display:swap;src:url(${prefix}${FILE}) format('woff2');unicode-range:${RANGE};}`;

module.exports = { FILE, RANGE, WEIGHTS, face };
