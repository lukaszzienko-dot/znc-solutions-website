/* "Recent deliveries" sections for the borough / region landing pages (anonymous: no client, brand or venue names until Lukasz confirms which to credit).
   Source for every name below: the ZNC work calendar's delivery events (the "Ship To" field of each delivery's invoice line, or the event title/location).
   Generic descriptions only. No venue names, client names, no invoice numbers, no street addresses, no prices. See /workspace/znc-seo/local-seo/claims-dec4.md.
   To drop a claim, delete it here and rerun build-nyc-pages / build-nj-pages / build-items. */
const section = (h2, html) => `<section class="feature"><div class="w"><h2>${h2}</h2>${html}</div></section>`;
export const PROOF = {
  'party-rentals-manhattan.html': section('Recent Manhattan deliveries',
    `<p>Our Manhattan deliveries in 2025 and 2026 include galleries, cultural institutions, schools and consulates.</p><p>Most of those orders mixed tables, linens, glassware and cocktail tables on one quote, the same combination you can build from the <a href="/table-chair-rentals.html">table and chair</a> and <a href="/glassware-rental-nyc.html">glassware</a> pages. Read about <a href="/blog/recent-delivery-manhattan-gallery-reception.html">glassware and a table delivered for Manhattan gallery receptions</a>.</p>`),
  'party-rentals-brooklyn.html': section('Recent Brooklyn deliveries',
    `<p>Brooklyn orders in 2025 and 2026 went to schools, arts organizations, event spaces and a Williamsburg venue, where a holiday party was delivered in early December 2026 and picked up the next day. Read about <a href="/blog/recent-delivery-brooklyn-school-event-tables.html">a delivery of 45 rectangular tables to a Brooklyn school</a>.</p>`),
  'party-rentals-queens.html': section('A recent Queens delivery',
    `<p>One recent Queens order, in June 2026, went to a business in Long Island City. Tell us your Queens venue and date and we will confirm availability and the delivery window.</p>`),
  'party-rentals-north-jersey.html': section('Recent North Jersey deliveries',
    `<p>North Jersey orders in 2026 include a business in Clifton, delivered and picked up in November, a holiday party in Bayonne, a cocktail reception in Short Hills and a private home in Pompton Plains. Read about <a href="/blog/recent-delivery-bayonne-holiday-party.html">round tables, chairs and a warming cabinet for a Bayonne holiday party</a>.</p>`)
};
export const proof = file => PROOF[file] || '';
