/* "Recent deliveries" sections for the borough / region landing pages (PREVIEW ONLY until Lukasz confirms each venue claim).
   Source for every name below: the ZNC work calendar's delivery events (the "Ship To" field of each delivery's invoice line, or the event title/location).
   Venue names only. No client names, no invoice numbers, no street addresses, no prices. See /workspace/znc-seo/local-seo/claims-dec4.md.
   To drop a claim, delete it here and rerun build-nyc-pages / build-nj-pages / build-items. */
const section = (h2, html) => `<section class="feature"><div class="w"><h2>${h2}</h2>${html}</div></section>`;
export const PROOF = {
  'party-rentals-manhattan.html': section('Recent Manhattan deliveries',
    `<p>Our Manhattan deliveries in 2025 and 2026 include galleries, cultural institutions, schools and consulates: White Cube Gallery, Cooper Union, the United Nations, Bohemian National Hall, the Consulate General of Italy, The Greene Space, the LGBT Center, Instituto Cervantes and the Kosciuszko Foundation.</p><p>Most of those orders mixed tables, linens, glassware and cocktail tables on one quote, the same combination you can build from the <a href="/table-chair-rentals.html">table and chair</a> and <a href="/glassware-rental-nyc.html">glassware</a> pages.</p>`),
  'party-rentals-brooklyn.html': section('Recent Brooklyn deliveries',
    `<p>Brooklyn orders in 2025 and 2026 went to BRIC, Brooklyn Law School, Industry City, The Greenpoint Loft, UOVO and The Annex Williamsburg, where a holiday party was delivered in early December 2026 and picked up the next day.</p>`),
  'party-rentals-queens.html': section('A recent Queens delivery',
    `<p>One recent Queens order, in June 2026, went to UOVO in Long Island City. Tell us your Queens venue and date and we will confirm availability and the delivery window.</p>`),
  'party-rentals-north-jersey.html': section('Recent North Jersey deliveries',
    `<p>North Jersey orders in 2026 include Paris Baguette in Clifton, delivered and picked up in November, a holiday party in Bayonne, a cocktail reception in Short Hills and a private home in Pompton Plains.</p>`)
};
export const proof = file => PROOF[file] || '';
