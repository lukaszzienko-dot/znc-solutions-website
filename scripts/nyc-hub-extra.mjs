// Preview-only strengthening for the two NYC hub pages (party-rentals-nyc.html, event-rentals-nyc.html).
// Real catalog categories only. No tents, no prices, no setup claims.
const sec = (h2, html) => `<section class="feature"><div class="w"><h2>${h2}</h2>${html}</div></section>`;

const CATEGORY_SECTION = sec('Party rentals NYC by category', `<p>Everything below is on the ZNC catalog and can go on a single quote for a New York City party.</p><ul>
<li><a href="/chair-rental.html">Chairs</a>: Chiavari chairs in white, black, gold, natural wood, dark wood and transparent, plus folding chairs, an X-back rustic chair and barstools.</li>
<li><a href="/table-rental.html">Tables</a>: round folding tables in 48, 60 and 72 inch sizes, rectangular tables, a farmhouse table and 24 and 30 inch cocktail tables.</li>
<li><a href="/furniture-lounge-rentals.html">Lounge furniture</a>: couches, a chaise lounge, a sofa, an armless chair and coffee tables.</li>
<li><a href="/bar-rental.html">Bars</a>: a wooden bar and a fabric bar screen, furniture and equipment only, not bartending.</li>
<li><a href="/linen-rentals.html">Linens</a>: tablecloths and napkins, quoted with your tables.</li>
<li><a href="/tabletop-glassware-rentals.html">Tabletop and glassware</a>: plates, flatware, wine, flute and coupe glasses and serving pieces.</li>
<li><a href="/catering-equipment-rental.html">Catering equipment</a>: chafing dishes, coffee makers, warming cabinets and kitchen gear for a caterer or a home host.</li>
<li><a href="/wall-panels.html">Wall panels</a>: rigid, freestanding, double-sided white walls, 4 feet wide and 7 feet tall.</li></ul>`);

const PARTY_TYPES = sec('NYC parties we supply rentals for', `<p>The same catalog works for different kinds of parties. For a wedding, start with <a href="/wedding-rentals-nyc-nj.html">wedding rentals in NYC and NJ</a>. For a fundraiser or auction night, see <a href="/gala-fundraiser-event-rentals.html">gala and fundraiser rentals</a>. Workplace gatherings are covered by <a href="/employee-appreciation-company-event-rentals.html">company event rentals</a> and <a href="/corporate-event-lounge-rentals-nyc.html">corporate event lounge furniture</a>, and winter parties by <a href="/holiday-party-rentals.html">holiday party rentals</a>.</p>`);

const EVENT_TYPES = sec('Event rentals NYC by type of event', `<p>Pick the page closest to your event and send one quote. <a href="/wedding-rentals-nyc-nj.html">Weddings</a> lean on Chiavari chairs, linens and a cocktail-hour lounge. <a href="/gala-fundraiser-event-rentals.html">Galas and fundraisers</a> add wall panels for silent-auction and art displays, bars and high-top tables. <a href="/trade-show-wall-panel-rentals.html">Trade shows</a> and <a href="/corporate-event-lounge-rentals-nyc.html">corporate receptions</a> use panels and lounge seating, and <a href="/employee-appreciation-company-event-rentals.html">company events</a> add buffet gear and tables. <a href="/party-rentals-nyc.html">Party rentals in NYC</a> covers private celebrations in all five boroughs. For a birthday, see <a href="/birthday-party-rentals-nyc.html">birthday party rentals NYC</a>.</p>`);

export const HUB_SECTIONS = {
  'party-rentals-nyc.html': CATEGORY_SECTION + PARTY_TYPES,
  'event-rentals-nyc.html': EVENT_TYPES,
};

export const HUB_FAQS = {
  'party-rentals-nyc.html': [
    ['Do you rent chairs and tables for parties in NYC?', 'Yes. We rent Chiavari, folding and X-back chairs, barstools, round, rectangular, farmhouse and cocktail tables, and linens to cover them, with delivery and pickup in all five boroughs.'],
    ['Can I rent party furniture for a wedding or a gala in NYC?', 'Yes. The same chairs, tables, lounge seating, bars and wall panels are used for weddings, galas and fundraisers. See our pages for wedding rentals and for gala and fundraiser rentals, then send one quote.'],
  ],
  'event-rentals-nyc.html': [
    ['What kinds of events do you rent for in NYC?', 'Weddings, galas and fundraisers, gallery openings, trade shows, corporate receptions, company events and holiday parties. Each has its own page with the pieces that fit it, and any combination can go on one quote.'],
  ],
};
