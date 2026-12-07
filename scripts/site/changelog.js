'use strict';
/*
 * /changelog/: what's new, per version of the iPhone and iPad app (the
 * website plan's Phase 2, 2026-12-07). Newest first. Add an entry with each
 * release, in the words of its App Store "What's New", and set `date`
 * (YYYY-MM-DD) once the version is out; an entry without one shows no date.
 * Only say what the release really does: the launch kit's not-yet list
 * applies here too.
 */
const RELEASES = [
  {
    version: '1.0',
    date: null,
    title: 'The first release',
    notes: [
      'Your sky, painted as it is right now: the twilight’s colours, the stars you could see from your place, and the Moon and planets where they really are.',
      'Every stage of twilight, with a countdown to the next, and tonight from sunset to sunrise in one ribbon.',
      'Your sky’s Bortle class, from NASA’s satellite measurements of night lights.',
      'Sky View: point your phone to name the stars, and Find to be guided to a constellation.',
      'The Ephemeris: any day’s Sun, Moon, golden and blue hours, moonrise and moonset.',
      'A red light mode for your night vision, VoiceOver and larger text.',
      'No account, no ads and no tracking. The astronomy is worked out on your device.',
    ],
  },
];

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = iso => { const [y, m, d] = iso.split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

module.exports = function changelog({ store, playBtn = () => '' }) {
  return {
    slug: 'changelog', current: 'changelog',
    title: 'What’s new in Twilyte',
    description: 'What changed in each version of Twilyte for iPhone and iPad, newest first.',
    body: `<main class="wrap narrow article">
<p class="kicker">Changelog</p>
<h1>What’s new</h1>
<p class="lede">What changed in each version of Twilyte for iPhone and iPad, newest first. The web app at twilyte.info is updated as changes are made, so it often has them first.</p>
${RELEASES.map(r => `
<section class="release" id="v${r.version.replace(/\./g, '-')}">
  <h2>${r.version}: ${r.title}</h2>
${r.date ? `  <p class="fine"><time datetime="${r.date}">${longDate(r.date)}</time></p>\n` : ''}  <ul>
${r.notes.map(n => `    <li>${n}</li>`).join('\n')}
  </ul>
</section>`).join('\n')}

<section class="block">
  <div class="actions"><a class="btn primary" href="${store('changelog')}">Get Twilyte on the App Store</a>${playBtn('changelog')}<a class="btn" href="/">Open Twilyte in your browser</a></div>
  <p class="fine">Something not right, or an idea? <a href="mailto:support@twilyte.info">support@twilyte.info</a></p>
</section>
</main>`,
  };
};

module.exports.RELEASES = RELEASES;
module.exports.longDate = longDate;
