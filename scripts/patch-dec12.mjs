// wall-panels.html (hand-edited): internal links to the new event-type pages. Idempotent.
import fs from 'fs';
const f = 'wall-panels.html';
let h = fs.readFileSync(f, 'utf8');
if (!h.includes('id="wp-by-event"')) {
  const marker = '<section class="feature" id="wp-quote-checklist">';
  if (h.split(marker).length !== 2) throw new Error('marker');
  const sec = '<section class="feature" id="wp-by-event"><div class=w><h2>Wall panels for your kind of event</h2><p>See how the same 4′ × 7′ panels are used at <a href="/trade-show-wall-panel-rentals.html">trade shows</a>, for <a href="/gala-fundraiser-event-rentals.html">silent-auction and art displays at galas and fundraisers</a>, for <a href="/wedding-rentals-nyc-nj.html">seating charts and displays at weddings</a>, in a <a href="/corporate-event-lounge-rentals-nyc.html">corporate event lounge</a> and at <a href="/employee-appreciation-company-event-rentals.html">company events</a>. Comparing options? Read <a href="/wall-panels-vs-pipe-and-drape.html">wall panels vs pipe and drape</a>. For parties and events across the city, see <a href="/party-rentals-nyc.html">party rentals NYC</a>, <a href="/event-rentals-nyc.html">event rentals NYC</a> and <a href="/table-chair-rentals.html">table and chair rentals NYC</a>.</p></div></section>';
  h = h.replace(marker, sec + marker);
  fs.writeFileSync(f, h);
}
console.log('wall-panels patched');

// Hand-edited pages: reword leftover "setup" phrasing (meaning unchanged). Idempotent.
for (const [file, a, b] of [
  ['table-chair-rentals.html', '<h2>Make it a complete setup</h2>', '<h2>Complete the order</h2>'],
  ['table-chair-rentals-brooklyn.html', '\u2014we deliver there from our base in Wayne, NJ.', ', with delivery across NYC, NJ &amp; CT.'],
  ['gallery-walls-brooklyn.html', 'can be set up as a modular run or as stationary walls', 'can be linked into a modular run or used as stationary walls'],
]) {
  let t = fs.readFileSync(file, 'utf8');
  if (t.includes(a)) { t = t.split(a).join(b); fs.writeFileSync(file, t); console.log('reworded', file); }
}

import { applyPackDec31 } from './apply-pack-dec31.mjs';
applyPackDec31(["wall-panels.html", "table-chair-rentals.html"]);
