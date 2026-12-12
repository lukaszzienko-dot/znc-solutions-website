// Dec 11 preview sections: Wayne nearby towns, northern Bergen towns, Morristown lounge + bars, Stamford lounge + bars.
// Only real ZNC photos (event photos already on the site and catalog photos). Alt text says "delivered".
// Past events are claimed ONLY where the work calendar verifies them (Clifton, Nov 2026). Everything else is generic.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { imgTag } from './img.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'catalog.js'), 'utf8'), ctx);
const ITEMS = Object.values(ctx.window.__ZNC).flat();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const PHOTO_CSS = '<style>.njph{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem;margin-top:1rem}.njph figure{margin:0}.njph img{display:block;width:100%;height:auto;border-radius:12px;aspect-ratio:1;object-fit:cover}@media(max-width:700px){.njph{grid-template-columns:1fr}}</style>';
const ph = (img, name, alt) => `<figure>${imgTag({ img, name, alt: esc(alt), sizes: '(max-width:700px) 100vw, 50vw', widths: [400, 800, 1080], width: 800, height: 800, lazy: true })}</figure>`;

// Real event photos already used across the site (Lukasz's job photos).
const EVENT = {
  bar: ['e06c28_bbba71eec96f4bec842418a79189b67e~mv2.jpg', 'znc-bar-delivered', 'Wooden bar delivered to an event by ZNC Solutions'],
  walls: ['e06c28_8a2059f55dec4eea82cc6e43ab48fc60~mv2.png', 'znc-walls-delivered', 'ZNC wall panels delivered to an event']
};
export const eventPhotos = keys => `<div class="njph">${keys.map(k => ph(...EVENT[k])).join('')}</div>`;

// Real catalog photos.
export const catalogPhotos = slugs => `<div class="njph">${slugs.map(s => {
  const it = ITEMS.find(i => i.slug === s && !i.hidden);
  if (!it) throw new Error('Not in catalog: ' + s);
  return ph(it.img, it.slug, `${it.name}, ZNC lounge and bar rental delivered to events across NYC, NJ and CT`);
}).join('')}</div>`;

const section = (h2, html) => `<section class="feature"><div class="w"><h2>${h2}</h2>${html}</div></section>`;
const li = (town, text) => `<li><strong>${town}:</strong> ${text}</li>`;

/* ---- Wayne ---- */
export const WAYNE_NEARBY = PHOTO_CSS + section('Nearby towns we deliver to',
  `<p>Delivery across NYC, NJ &amp; CT includes the towns around Wayne. Tell us the town, the date and the pieces you want, and we confirm delivery and pickup windows in your quote.</p><ul>` +
  li('Totowa', 'Hosts can order round tables, folding or Chiavari chairs and linens for backyard parties, showers and office events, delivered and picked up after the event.') +
  li('Little Falls', 'Graduations, milestone birthdays and community gatherings often add cocktail tables, barstools and a wooden bar to the seating.') +
  li('Clifton', 'In November 2026 we delivered rentals to a Clifton business and picked them up ten days later. Clifton parties and company events can order the same kind of tables, chairs and bars.') +
  li('Fair Lawn', 'Family parties and office receptions often add lounge seating, such as a sofa and a coffee table, to the tables and chairs.') +
  li('Elmwood Park', 'Showers, anniversaries and holiday parties can rent linens, glassware and chafing dishes along with their tables and chairs.') +
  li('Pompton Lakes', 'Patio and backyard parties can add a propane heater or an outdoor umbrella to the tables and chairs.') +
  li('Lincoln Park', 'School art shows, library exhibits and community displays can use our double-sided 4′ × 7′ wall panels.') +
  `</ul>` + eventPhotos(['bar', 'walls']));

/* ---- Northern Bergen ---- */
export const BERGEN_NORTH = PHOTO_CSS + section('Also delivering to northern Bergen towns',
  `<p>Beyond the larger towns above, we deliver to the northern Bergen County communities below. Send the town, the date and a rough item list and we confirm availability by email.</p><ul>` +
  li('Dumont', 'Backyard parties and school or church-hall events can rent round tables, folding chairs and linens, delivered and picked up after the event.') +
  li('Bergenfield', 'Banquets and milestone birthdays can add cocktail tables, barstools and a wooden bar.') +
  li('Tenafly', 'Fundraisers and receptions can pair lounge seating with wall panels for displays.') +
  li('Englewood', 'Receptions and gallery-style shows can use our white, double-sided wall panels alongside tables and chairs.') +
  li('Closter', 'Showers, graduations and anniversary parties can rent Chiavari or folding chairs, glassware and linens.') +
  `</ul>` + eventPhotos(['walls', 'bar']));

/* ---- Morristown ---- */
export const MORRISTOWN_LOUNGE = PHOTO_CSS + section('Lounge furniture and bars for Morristown-area events',
  `<p>Corporate receptions, holiday parties and gallery openings in Morristown, Parsippany, Florham Park and nearby towns such as Fairfield often need somewhere to sit and somewhere to gather. A velvet couch or chaise with a coffee table makes a lounge corner, and an 8′ wooden bar or a fabric bar screen gives guests one place to line up. Bar rental means furniture and equipment, not bartending.</p><p>Browse <a href="/furniture-lounge-rentals.html">lounge furniture rental</a> and <a href="/bar-rental.html">bar rental</a>, then send both on one quote with your date and town.</p>` +
  catalogPhotos(['mustard-velvet-tufted-couch', '8-wooden-bar']));

/* ---- Stamford (hand-edited page, patched by patch-dec11.mjs) ---- */
export const STAMFORD_LOUNGE = PHOTO_CSS + section('Lounge furniture and bars for Stamford and Greenwich events',
  `<p>Corporate receptions, harbor-side parties and holiday gatherings in Stamford and Greenwich often add a lounge corner and a bar to the tables and chairs. The catalog has velvet and corduroy sofas, a chaise lounge, coffee tables, an 8′ wooden bar and a fabric bar screen, all delivered across Fairfield County and picked up after the event. Bar rental means furniture and equipment, not bartending.</p><p>See all <a href="/furniture-lounge-rentals.html">lounge furniture rental</a> pieces and the <a href="/bar-rental.html">bar rental</a> page, or visit <a href="/party-rentals-greenwich-ct.html">Greenwich party rentals</a>.</p>` +
  catalogPhotos(['curved-green-velvet-chaise-lounge', 'mustard-velvet-tufted-couch', '8-wooden-bar', 'custom-fabric-bar-screen']));
export const STAMFORD_FAQ = ['Do you rent lounge furniture and bars in Stamford?', 'Yes. We deliver sofas, a chaise lounge, coffee tables, a wooden bar and a fabric bar screen to Stamford, Greenwich and nearby Fairfield County towns, and pick them up after the event. A bar rental is furniture and equipment, not bartending.'];
