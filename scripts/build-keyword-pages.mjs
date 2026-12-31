#!/usr/bin/env node
/* Generates the keyword landing pages (glassware-rental-nyc, catering-equipment-rental, bar-rental, chair-rental, trade-accounts)
   from catalog.js (only real, non-hidden catalog items are listed; the build fails if a slug is missing).
   Testimonial teasers quote scripts/google-reviews.json verbatim (HTML-escaped only).
   Run from the repo root:  node scripts/build-keyword-pages.mjs   then  node scripts/build-items.mjs (footer/nav/sitemap refresh).
   Sitemap: entries for these pages are added once here if missing; build-items.mjs keeps non-/rentals/ entries on reruns.
   TODO(prices): no prices are shown anywhere. Pending Lukasz's price list; do not add placeholder prices.
   TODO(delivery-timing): no order cut-off or delivery-timing promise. Add only after Lukasz confirms the exact policy. */
import fs from 'fs'; import path from 'path'; import vm from 'vm';
import { FOOTER_HTML, navify, deliverify } from './site-chrome.mjs';
import { absUrl, imgSized, imgTag, preloadLink, assetHints, HERO_SIZES, CARD_SIZES } from './img.mjs';

// Dec 13, 2026: link planning guides and recent-delivery posts from related service pages.
const GL = { layout: ['/blog/gallery-wall-layout-nyc-nj.html', 'Guide: gallery wall layout'], check: ['/blog/holiday-event-rental-checklist-nyc-nj.html', 'Guide: event rental checklist'], nye: ['/blog/nye-lounge-bar-rentals-nyc-nj.html', 'Guide: NYE lounge & bar'], bay: ['/blog/recent-delivery-bayonne-holiday-party.html', 'Recent delivery: Bayonne holiday party'], bk: ['/blog/recent-delivery-brooklyn-school-event-tables.html', 'Recent delivery: 45 tables in Brooklyn'], mh: ['/blog/recent-delivery-manhattan-gallery-reception.html', 'Recent delivery: Manhattan gallery glassware'] };
const GUIDE_LINKS = Object.fromEntries(Object.entries({ 'holiday-party-rentals.html': ['check', 'nye', 'bay'], 'bar-rental.html': ['nye'], 'corporate-event-lounge-rentals-nyc.html': ['nye'], 'catering-equipment-rental.html': ['bay', 'check'], 'table-rental.html': ['bk', 'check'], 'chair-rental.html': ['check'], 'glassware-rental-nyc.html': ['mh'], 'portable-gallery-walls.html': ['layout'], 'room-divider-partition-wall-rental-nyc.html': ['layout'], 'trade-show-wall-panel-rentals.html': ['layout'], 'employee-appreciation-company-event-rentals.html': ['check'], 'gala-fundraiser-event-rentals.html': ['check'] }).map(([f, ks]) => [f, ks.map((k) => GL[k])]));
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://zncsolutions.com';
const LASTMOD = process.env.LASTMOD || new Date().toISOString().slice(0, 10);
const PHONE = '917-536-1245', TEL = '+19175361245';
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'catalog.js'), 'utf8'), ctx);
const CATS = ctx.window.__ZNC_CATS, Z = ctx.window.__ZNC;
const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/google-reviews.json'), 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pretty = t => String(t).replace(/(\d)\s*(?:''|")/g, '$1″').replace(/(\d)'/g, '$1′').replace(/\s+/g, ' ').trim();
const catOf = {}; for (const c of CATS) for (const it of Z[c.key] || []) catOf[it.slug] = { c, it };
const get = slug => { const o = catOf[slug]; if (!o || o.it.hidden) throw new Error('Not in catalog: ' + slug); return { ...o.it, cat: o.c, url: `/rentals/${o.c.slug}/${o.it.slug}.html` }; };
const fullName = it => pretty(it.name + (it.variant ? ` (${it.variant})` : ''));
const addBtn = it => `<div class="ql-add"><input type="number" min="1" max="9999" value="1" data-ql-qty aria-label="Quantity for ${esc(fullName(it))}"><button type="button" class="ql-btn" data-ql-add data-ql-id="${esc(it.slug)}" data-ql-name="${esc(fullName(it))}" data-ql-cat="${esc(it.cat.label)}" data-ql-url="${it.url}">Add to quote</button></div>`;
const specLine = it => it.specs ? Object.entries(it.specs).filter(([k, v]) => k !== 'notes' && v && v !== true).map(([, v]) => esc(v)).join('<br>') : '';
/* TODO(prices): render a price line here once Lukasz supplies his price list. Nothing is rendered until then. */
const card = (it, i) => { const sp = specLine(it); const photo = imgTag({ img: it.img, name: it.slug, alt: `${esc(fullName(it))}, ${esc(it.cat.label)} rental from ZNC Solutions`, sizes: CARD_SIZES, widths: [400, 500], width: 500, height: 500, lazy: true, lcp: false }); return `<div class="p"><a class="p-link" href="${it.url}">${photo}<b>${esc(fullName(it))}</b></a>${sp ? `<span>${sp}</span>` : ''}${addBtn(it)}<a class="p-more" href="${it.url}">View details</a></div>`; };
const cards = slugs => `<div class="grid">${slugs.map((s, i) => card(get(s), i)).join('')}</div>`;
const stars = n => `<span class="tm-stars" role="img" aria-label="${n} out of 5 stars">${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span>`;
const review = name => { const r = R.find(x => x.name === name); if (!r || !r.text || r.text.trim().toLowerCase() === 'no text') throw new Error('No review text: ' + name); return r; };
const teaser = names => `<section class="feature tm-list"><div class="w"><h2>What customers say</h2><p class="small">From Google reviews, shown exactly as written.</p><div class="tm-grid">${names.map(review).map(r => `<article class="tm"><h3 class="tm-name">${esc(r.name)}</h3>${stars(r.stars)}<p class="tm-text">${esc(r.text)}</p></article>`).join('')}</div><p class="tm-more"><a href="/testimonials">Read all testimonials</a></p></div></section>`;
const callBtns = `<a class="btn" href="#contact">Request a Quote</a> <a class="btn btn-o" href="tel:${TEL}">Call ${PHONE}</a>`;
/* "What to send for a quote" checklist for the wall pages (PREVIEW). Event town only, never a street address. Links to the page's own quote form and a prefilled mailto. */
const WALL_CHECKLIST_LINES = ['Event town and venue name (no street address needed):', 'Delivery date and time window:', 'Pickup date and time window:', 'Panel count or wall length in feet:', 'Layout (straight run, corner or bays; freestanding or back to back):', 'Faces used (one side or both):', 'Access notes (stairs, elevator or loading dock, door widths, building delivery rules):', 'Other rentals:', 'On-site contact name and phone:'];
const wallChecklist = (formHref, heading = 'What to send for a wall panel quote') => `<h2>${heading}</h2><p>Send these details with your request, and we will confirm availability before anything is reserved.</p><ol class="checklist"><li><strong>Event town:</strong> the town or borough and the venue name. A street address is not needed to start.</li><li><strong>Delivery date and time:</strong> the day and the window when the panels can arrive.</li><li><strong>Pickup date and time:</strong> the day and the window after the event ends.</li><li><strong>Panel count:</strong> the number of panels, or the wall length in feet (each panel is 4′ wide, so a 20-foot wall is 5 panels).</li><li><strong>Layout:</strong> a straight run, a corner or bays, freestanding or back to back, and which faces you will use.</li><li><strong>Access notes:</strong> stairs, elevator or loading dock, door widths and any building delivery rules.</li><li><strong>Other rentals:</strong> tables, seating, lounge furniture or anything else for the room.</li><li><strong>On-site contact:</strong> a name and phone number for the delivery.</li></ol><p><a class="btn" href="${formHref}">Send this checklist with the quote form</a> <a class="btn btn-o" href="${esc('mailto:info@zncsolutions.com?subject=' + encodeURIComponent('Wall panel quote request') + '&body=' + encodeURIComponent(WALL_CHECKLIST_LINES.join('\n') + '\n'))}">Email the checklist</a></p>`;
const BUSINESS = { '@type': 'LocalBusiness', '@id': SITE + '/#business', name: 'ZNC Solutions', url: SITE + '/', telephone: '+1-917-536-1245', email: 'info@zncsolutions.com', address: { '@type': 'PostalAddress', addressLocality: 'Wayne', addressRegion: 'NJ', addressCountry: 'US' }, areaServed: [{ '@type': 'State', name: 'New York' }, { '@type': 'State', name: 'New Jersey' }, { '@type': 'State', name: 'Connecticut' }] };

const PAGES = [
{
  file: 'glassware-rental-nyc.html', crumb: 'Glassware Rental NYC', h1: 'Glassware Rental for NYC Events',
  title: 'Glassware Rental NYC | Wine, Coupe & Cocktail Glasses | ZNC',
  desc: 'Glassware rental for NYC, NJ and CT events: wine, flute, coupe, martini, rocks and highball glasses plus pitchers. Build a quote list or call 917-536-1245.',
  ey: 'Glassware · Bar service', hero: 'paris-coupe-glass-8-oz',
  heroAlt: 'Paris coupe glass, a glassware rental from ZNC Solutions for NYC, NJ and CT events',
  intro: `Wine, champagne, cocktail and spirits glasses for receptions, gallery openings, launches and dinners in New York City, New Jersey and Connecticut, delivered. Pick glasses by drink menu below and add each one to your quote list.`,
  specs: ['Stemmed and stemless wine glasses', 'Flutes and two coupe styles', 'Martini, rocks, highball and shot glasses', 'Pitchers, carafes and a beverage dispenser'],
  sections: [
    ['Wine &amp; champagne glasses', 'Red and white wine glasses in stemmed and stemless shapes, a flute for toasts and two coupe styles for champagne or cocktails served up.', ['red-wine-glass-16-oz', 'a-p-white-wine-glass-12-oz', 'stemless-red-wine-glass-17-oz', 'stemless-white-wine-glass-12-oz', 'flute-glass-7-oz', 'elegance-coupe-10-oz', 'paris-coupe-glass-8-oz']],
    ['Cocktail &amp; spirits glasses', 'Rocks, double rocks and highball glasses cover most bar menus. A stemless martini glass, a shot glass and a small sherbet glass handle the rest.', ['martini-glass-13-5-oz-stemless', 'old-fashioned-glass-8-oz', 'double-old-fashioned-13-oz', 'double-highball-glass-12-oz', 'charisma-glass-12-oz', 'shot-glass', 'sherbet-glass-5-oz']],
    ['Pitchers, carafes &amp; dispensers', 'For water service on the tables and batched drinks at the bar.', ['azul-glass-pitcher-53-oz', 'glass-carafe-24-oz', 'glass-beverage-dispenser-2-gal']],
  ],
  guide: `<h2>How to plan glassware for an event</h2><p>Start from the drink menu. A wine-and-champagne reception needs wine glasses and flutes or coupes. A full cocktail bar adds rocks and highball glasses, and a martini or coupe if drinks are served up. Water service at seated tables needs a water glass at each place plus pitchers or carafes.</p><p>Guests often take a fresh glass for each drink, so plan extras beyond your headcount, especially for a long cocktail hour without glass collection. Tell us the guest count, the length of the event and the drink menu, and we will help you settle the quantities on the quote.</p><h3>Glassware rental or full tabletop?</h3><p>This page is about drinking glasses for bar and toast service. For plates, bowls, platters, flatware and a complete place setting, see <a href="/tabletop-glassware-rentals.html">Tabletop &amp; Glassware Rentals</a>. For the bar itself, see <a href="/bar-rental.html">Bar Rental</a>.</p>`,
  faqs: [
    ['What glassware can I rent?', 'Red and white wine glasses (stemmed and stemless), a champagne flute, two coupe styles, a stemless martini glass, old fashioned, double old fashioned, highball, shot and sherbet glasses, plus a glass pitcher, carafe and beverage dispenser.'],
    ['Do you deliver glassware in New York City?', 'Yes. We deliver to events across New York City, New Jersey and Connecticut. Share your venue and load-in details with the quote request.'],
    ['How do I get a glassware quote?', 'Add glasses to your quote list on this page and send it with your date, venue and quantities, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  /* Visible in the planning guide, not in the FAQ block. Schema only — do not add to the visible FAQ list. */
  schemaOnlyFaqs: [
    ['Glassware rental or full tabletop?', 'This page is about drinking glasses for bar and toast service. For plates, bowls, platters, flatware and a complete place setting, see Tabletop & Glassware Rentals. For the bar itself, see Bar Rental.'],
  ],
  reviews: ['UK Mission Press Office', 'Camillya Lima'],
  related: [['/holiday-party-rentals.html', 'Holiday Party & NYE Rentals'], ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/rentals/glassware/', 'All glassware'], ['/rentals/barware/', 'Barware'], ['/catering-equipment-rental.html', 'Catering Equipment Rental'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Glasses you need, quantities, date, venue',
},
{
  file: 'catering-equipment-rental.html', crumb: 'Catering Equipment Rental', h1: 'Catering Equipment Rental',
  title: 'Catering Equipment Rental | Chafers, Buffet & Coffee | ZNC',
  desc: 'Catering equipment rental for NYC, NJ and CT: chafing dishes, food pans, heat lamps, buffet risers, trays, servers and coffee urns. Call 917-536-1245.',
  ey: 'Buffet · Hot holding · Coffee', hero: 'chafing-dish-8-qt',
  heroAlt: 'Chafing dish, a catering equipment rental from ZNC Solutions for NYC, NJ and CT events',
  intro: `Front-of-house catering equipment for buffets, family-style service and coffee stations: chafing dishes and food pans, hot-holding gear, display risers, trays, serving utensils and coffee makers, delivered across New York, New Jersey and Connecticut.`,
  specs: ['Chafing dishes, food pans and fuel', 'Heat lamp, bain-marie and warming cabinet', 'Buffet risers, trays and serving utensils', 'Coffee makers and a samovar'],
  sections: [
    ['Chafers &amp; hot holding', 'Keep food hot on the buffet line and behind it.', ['chafing-dish-8-qt', 'full-size-chafer-food-pan-8-qt', 'sterno-can-or-case', 'heat-lamp', 'bain-marie', 'warming-electric-cabinet']],
    ['Buffet display &amp; serving', 'Risers, trays and utensils to build a buffet or grazing table with height and a clear flow.', ['19-round-food-display', 'white-display-risers-set-of-6', 'glass-riser', 'hammered-tray-15', '12-gold-tray', 'black-square-resin-tray', 'silver-serving-spoon', 'silver-serving-fork', 'stainless-steel-scissor-tongs', '10-ladle']],
    ['Coffee service', 'For breakfast meetings, dessert courses and late-night coffee.', ['100-cup-coffee-maker', '30-cup-coffee-maker', 'stainless-steel-samovar', 'french-press-32-oz']],
    ['Back-of-house basics', 'Bus tubs and bins to keep service moving and the room clean.', ['bus-tub', '32-gallon-garbage-bin', 'cutting-boards']],
  ],
  guide: `<h2>Catering equipment rental vs. kitchen equipment</h2><p>This page covers the equipment guests see or that sits on the service line: chafers, buffet displays, serving pieces and coffee. If you are cooking on-site and need ovens, fryers, burners, proofing cabinets or refrigeration, see <a href="/kitchen-equipment-rentals.html">Kitchen Equipment Rentals</a>. Many caterers book both on one quote.</p><h3>Planning a buffet</h3><p>Count the hot dishes on the menu to set the number of chafers, then add fuel for the length of service. Risers and trays help the cold side of a buffet read as full. Let us know if the venue restricts open flames, so we can plan electric hot holding instead.</p>`,
  faqs: [
    ['What catering equipment do you rent?', 'Chafing dishes, full-size food pans, chafing fuel, a heat lamp, bain-marie, electric warming cabinet, buffet risers and displays, trays, serving utensils, 30- and 100-cup coffee makers and a samovar, plus ovens and other kitchen equipment on our kitchen equipment page.'],
    ['Do you work with caterers on repeat events?', 'Yes. See our trade accounts page, or call 917-536-1245 to talk about recurring orders.'],
    ['Where do you deliver catering equipment?', 'Across New York City, New Jersey and Connecticut. Share the venue and load-in details with your quote request.'],
  ],
  reviews: ['Annie Gonzalez', 'Kathleen Reddington'],
  related: [['/kitchen-equipment-rentals.html', 'Kitchen Equipment Rentals'], ['/rentals/serving-display/', 'Serving & display'], ['/rentals/coffee-tea-service/', 'Coffee & tea service'], ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], ['/glassware-rental-nyc.html', 'Glassware Rental NYC'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Equipment you need, quantities, date, venue, power',
  areas: `<h2>Catering equipment rental in New Jersey</h2><p>Caterers, venues and hosts across New Jersey book the same chafing dishes, food pans, buffet risers and coffee urns for weddings, galas, school and church events and office lunches. We deliver to Bergen, Essex, Hudson, Passaic and Morris Counties. See <a href="/event-rentals-new-jersey.html">event rentals in New Jersey</a>, <a href="/party-rentals-bergen-county-nj.html">party rentals in Bergen County</a>, <a href="/party-rentals-essex-county-newark-nj.html">party rentals in Newark and Essex County</a> and <a href="/party-rentals-morristown.html">party rentals in Morristown</a>.</p><h2>Chafing dish rental in NYC</h2><p>For buffets in Manhattan offices, Brooklyn lofts and Queens halls, 8 qt chafing dishes with full-size food pans and fuel keep hot dishes on the line through service. Tell us the number of hot dishes and the length of service and we suggest a count. See <a href="/event-rentals-nyc.html">event rentals NYC</a>, <a href="/party-rentals-manhattan.html">party rentals in Manhattan</a> and <a href="/party-rentals-brooklyn.html">party rentals in Brooklyn</a>.</p>`,
},
{
  file: 'bar-rental.html', crumb: 'Bar Rental', h1: 'Modern Bar Rentals in NYC, NJ & CT',
  title: 'Modern Bar Rentals NYC, NJ & CT | ZNC Solutions',
  desc: 'Event bar rental for NYC, NJ and CT: an 8′ wooden bar, a fabric bar screen, ice tubs, shakers, coolers, bar stools and cocktail tables. Call 917-536-1245.',
  ey: 'Bars · Barware · Stools', hero: '8-wooden-bar',
  heroAlt: '8 foot wooden bar, an event bar rental from ZNC Solutions for NYC, NJ and CT events',
  intro: `Everything for a working bar for a reception, opening, launch or private party: the bar itself, the tools behind it, and the stools and cocktail tables around it, delivered across New York, New Jersey and Connecticut.`,
  specs: ['8′ wooden bar or custom fabric bar screen', 'Ice tubs, buckets and a 150 qt cooler', 'Shakers, jiggers, scoops, mats and caddies', 'Bar stools and cocktail tables'],
  sections: [
    ['The bar', 'A wooden bar gives bartenders a proper station. A fabric-wrapped bar screen hides coolers and supplies.', ['8-wooden-bar', 'custom-fabric-bar-screen']],
    ['Ice &amp; chilling', 'Tubs and buckets for bottles on display, and a large cooler for backup ice.', ['gold-ice-tub', 'hammered-ice-tub-19', 'chrome-ice-bucket', 'gold-ice-bucket', '150qt-cooler', 'bar-scoop']],
    ['Bar tools', 'The working kit behind the bar.', ['cocktail-shaker', 'jigger', 'corkscrew-and-bottle-opener', 'bar-cutting-board', 'bar-floor-mat', 'bar-caddy', 'blender', 'glass-beverage-dispenser-2-gal', 'swing-bottle-34oz', 'paper-cocktail-napkins-50-ct']],
    ['Bar stools &amp; cocktail tables', 'Seating and standing tables for the bar area.', ['x-back-barstool', 'white-wooden-barstool', 'black-wooden-barstool', 'silver-chiavari-barstool', 'round-cocktail-tables']],
  ],
  guide: `<h2>Planning an event bar</h2><p>Start with where the bar goes and how many guests it serves at peak. Add ice tubs or buckets for bottles on display, a cooler for backup ice, and the tools your bartenders work with. Glassware comes next: see <a href="/glassware-rental-nyc.html">Glassware Rental NYC</a> for wine, coupe, martini, rocks and highball glasses.</p><p>For a lounge next to the bar, see <a href="/furniture-lounge-rentals.html">Event Furniture &amp; Lounge Rentals</a>. The full catalog listings are in <a href="/rentals/bars/">Bars</a> and <a href="/rentals/barware/">Barware</a>.</p>`,
  faqs: [
    ['What bars can I rent?', 'An 8′ wooden bar and a custom fabric bar screen, plus barware, ice tubs, a 150 qt cooler, bar stools and cocktail tables.'],
    ['Do you rent glassware with the bar?', 'Yes. Wine, champagne, cocktail and spirits glasses are on our glassware rental NYC page and can go on the same quote.'],
    ['How do I get a bar rental quote?', 'Add items to your quote list on this page and send it with your date and venue, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['UK Mission Press Office', 'Luke Heneghan'],
  related: [['/holiday-party-rentals.html', 'Holiday Party & NYE Rentals'], ['/glassware-rental-nyc.html', 'Glassware Rental NYC'], ['/rentals/bars/', 'Bars'], ['/rentals/barware/', 'Barware'], ['/furniture-lounge-rentals.html', 'Event Furniture & Lounge'], ['/chair-rental.html', 'Chair Rental'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Bar setup you need, quantities, date, venue',
  areas: `<h2>Event bar rental in NYC and New Jersey</h2><p>We rent bar furniture and equipment, not bartending or alcohol service: the 8′ wooden bar, a fabric bar screen, ice tubs, tools, stools and cocktail tables. The bar goes to Manhattan galleries and lofts, Brooklyn studios and New Jersey halls, homes and offices alike. See <a href="/party-rentals-nyc.html">party rentals NYC</a>, <a href="/party-rentals-manhattan.html">party rentals in Manhattan</a>, <a href="/event-rentals-new-jersey.html">event rentals in New Jersey</a>, <a href="/party-rentals-jersey-city.html">party rentals in Jersey City</a> and <a href="/party-rentals-bergen-county-nj.html">party rentals in Bergen County</a>.</p>`,
},
{
  file: 'chair-rental.html', crumb: 'Chair Rental', h1: 'Chair Rental for Events',
  title: 'Chair Rental | Chiavari, Folding & X-Back Chairs | ZNC',
  desc: 'Event chair rental for NYC, NJ and CT: Chiavari chairs in six finishes, white and black folding chairs, X-back chairs and bar stools. Call 917-536-1245.',
  ey: 'Chiavari · Folding · Bar stools', hero: 'gold-chiavari-chair',
  heroAlt: 'Gold Chiavari chair, an event chair rental from ZNC Solutions for NYC, NJ and CT events',
  intro: `Chairs for weddings, ceremonies, seated dinners, galas and big headcounts: Chiavari chairs in several finishes, folding chairs, a rustic X-back chair and bar stools, delivered across New York, New Jersey and Connecticut.`,
  specs: ['Chiavari chairs: white, black, gold, natural wood, dark wood, transparent', 'White and black folding chairs', 'X-back rustic chair', 'Bar stools for high-top tables'],
  sections: [
    ['Chiavari chairs', 'The classic choice for weddings and seated dinners. Pick the finish to match your linens.', ['white-chiavari-chair', 'black-chiavari-chair', 'gold-chiavari-chair', 'natural-wood-chiavari-chair', 'dark-wood-chiavari-chair', 'transparent-chiavari-chair']],
    ['Folding &amp; rustic chairs', 'Folding chairs cover ceremonies, talks and large headcounts. The X-back suits farmhouse tables.', ['white-folding-chair', 'black-folding-chair', 'x-back-rustic-chair']],
    ['Bar stools', 'For bars, high-top cocktail tables and counters.', ['x-back-barstool', 'white-chiavari-barstool', 'silver-chiavari-barstool', 'black-wooden-barstool', 'white-wooden-barstool', 'barstool']],
  ],
  guide: `<h2>Choosing chairs by event</h2><p><strong>Weddings and seated dinners:</strong> Chiavari chairs, with the finish chosen to match linens and décor. <strong>Ceremonies, talks and screenings:</strong> folding chairs set in rows. <strong>Rustic or family-style dinners:</strong> X-back chairs at farmhouse tables. <strong>Cocktail hours:</strong> bar stools at high-top tables.</p><p>Plan one chair per guest for seated events, and tell us if the ceremony and dinner are in different spaces so we can work out whether chairs move between them or you need two sets.</p><h3>Need tables too?</h3><p>This page is about chairs. For round, rectangular, farmhouse and cocktail tables and complete seating plans, see <a href="/table-chair-rentals.html">Table &amp; Chair Rentals</a>.</p>`,
  faqs: [
    ['What chairs do you rent?', 'Chiavari chairs in white, black, gold, natural wood, dark wood and transparent, white and black folding chairs, an X-back rustic chair, and several bar stools.'],
    ['Do you deliver and pick up chairs?', 'Yes. Chairs are delivered and picked up after the event. Tell us about the event and venue in your quote request and we will confirm the delivery details.'],
    ['How do I get a chair rental quote?', 'Add chairs to your quote list on this page and send it with your date, venue and headcount, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Zeena Arturo'],
  related: [['/holiday-party-rentals.html', 'Holiday Party & NYE Rentals'], ['/table-chair-rentals.html', 'Table & Chair Rentals'], ['/rentals/chairs-barstools/', 'All chairs & bar stools'], ['/rentals/tables/', 'Tables'], ['/linen-rentals.html', 'Linen Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Chairs you need, quantities, date, venue',
},
{
  file: 'table-rental.html', crumb: 'Table Rental', h1: 'Table Rental for Events',
  title: 'Table Rental | Rounds, Rectangular & Cocktail | ZNC',
  desc: 'Event table rental for NYC, NJ and CT: 48, 60 and 72 inch rounds, rectangular and farmhouse tables, plus 24 and 30 inch cocktail tables. Call 917-536-1245.',
  ey: 'Rounds · Rectangular · Farmhouse · Cocktail', hero: 'round-folding-table',
  heroAlt: 'Round folding table, an event table rental from ZNC Solutions for NYC, NJ and CT events',
  intro: `Tables for seated dinners, buffets, gift tables and standing receptions: round folding tables in three sizes, rectangular and farmhouse tables, and small round cocktail tables, delivered across New York, New Jersey and Connecticut.`,
  specs: ['Round folding tables: 48″, 60″ and 72″', 'Round cocktail tables: 24″ and 30″', 'Rectangular and farmhouse tables', 'Quoted with chairs and linens'],
  sections: [
    ['Round tables for seated dinners', 'The 48″ round seats 6, the 60″ round seats 8 to 10 and the 72″ round seats 10 to 12.', ['round-folding-table']],
    ['Rectangular &amp; farmhouse tables', 'For family-style meals, buffet lines, gift tables and long head tables. Ask for the length you need.', ['rectangular-tables', 'farmhouse-table']],
    ['Cocktail tables', 'Small round standing tables for receptions and openings. The 24″ top seats 2 to 3 people at a stool, the 30″ top seats 3 to 5.', ['round-cocktail-tables']],
  ],
  guide: `<h2>Counting tables for your guest list</h2><p>For a seated dinner, divide the guest count by the seats per table: a 60″ round fits 8 to 10 guests and a 72″ round fits 10 to 12. Leave room to walk between rounds, and tell us the room size when you quote so we can sanity-check the count. For a buffet, add a rectangular table for each food line plus a separate table for drinks, desserts or gifts. For a cocktail reception, add enough cocktail tables that guests always have somewhere to set down a glass. <a href="/chair-rental.html">Chair rental</a>, <a href="/linen-rentals.html">linens</a> and <a href="/bar-rental.html">bars</a> go on the same quote.</p><p>Exact sizes for the rectangular and farmhouse tables are confirmed when you ask for a quote. <a href="/table-chair-rentals.html">Table &amp; chair rentals</a> shows tables and chairs together, and the <a href="/rentals/tables/">full table catalog</a> lists every size.</p>`,
  faqs: [
    ['What tables do you rent?', 'Round folding tables in 48, 60 and 72 inch sizes, 24 and 30 inch round cocktail tables, rectangular tables and a farmhouse table.'],
    ['How many guests does a round table seat?', 'A 48 inch round seats 6, a 60 inch round seats 8 to 10 and a 72 inch round seats 10 to 12.'],
    ['How do I get a table rental quote?', 'Add tables to your quote list on this page and send it with your date, venue and guest count, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Kathleen Reddington', 'Zeena Arturo'],
  related: [['/chair-rental.html', 'Chair Rental'], ['/table-chair-rentals.html', 'Table & Chair Rentals'], ['/rentals/tables/', 'All tables'], ['/linen-rentals.html', 'Linen Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Tables you need, quantities, date, venue',
},
{
  file: 'corporate-event-lounge-rentals-nyc.html', crumb: 'Corporate Event Lounge Rentals NYC', h1: 'Corporate Event Lounge Rentals in NYC',
  title: 'Corporate Event Lounge Rentals NYC | Sofas & Bars | ZNC',
  desc: 'Lounge furniture, bars and cocktail tables for corporate events in NYC, NJ and CT: sofas, chairs, coffee tables, rugs and coat check. Call 917-536-1245.',
  ey: 'Lounge · Bars · Cocktail tables · Coat check', hero: 'mustard-velvet-tufted-couch',
  heroAlt: 'Mustard velvet tufted couch, a lounge furniture rental from ZNC Solutions for corporate events in NYC, NJ and CT',
  intro: `Lounge seating, bars, cocktail tables and coat check pieces for product launches, client receptions, offsites and holiday parties in New York City, New Jersey and Connecticut, delivered and picked up after the event.`,
  specs: ['Sofas, a chaise, armless chairs and coffee tables', 'Wooden bar and fabric bar screen', '24″ and 30″ round cocktail tables', 'Coat rack, hangers and ticket numbers'],
  sections: [
    ['Lounge seating', 'Sofas, a chaise and chairs to turn part of a floor into a place where clients and guests settle in.', ['mustard-velvet-tufted-couch', 'curved-green-velvet-chaise-lounge', 'green-corduroy-two-seater-sofa', 'green-corduroy-armless-chair', 'velowra-couch']],
    ['Coffee tables, side table, rug &amp; pillows', 'Low tables for drinks and a rug and pillows to pull a seating group together.', ['sculptural-glass-coffee-table', 'organic-carved-wood-coffee-table', 'fleetwood-black-coffee-table', 'glossy-green-cylindrical-side-table', '9-x12-area-rug', 'blue-velvet-accent-pillows-set-of-2']],
    ['Bar &amp; cocktail tables', 'A wooden bar for the drinks line, a fabric screen in any tablecloth fabric (optional logo), and small round tables for standing guests.', ['8-wooden-bar', 'custom-fabric-bar-screen', 'round-cocktail-tables', 'x-back-barstool', 'white-chiavari-barstool', 'black-wooden-barstool']],
    ['Coat check', 'For winter receptions and evening events where guests arrive in coats.', ['coat-rack', 'hangers', 'coat-check-ticket-numbers']],
    ['Terrace &amp; outdoor lounge', 'For a rooftop or terrace reception.', ['modern-5-piece-outdoor-set', 'propane-outdoor-heater', 'outdoor-umbrella', 'umbrella-stand']],
  ],
  guide: `<h2>Planning a lounge for a corporate event</h2><p>Start with what the lounge is for. A client reception needs small seating groups that make conversation easy, a product launch needs room to circulate around the product, and a holiday party mostly needs places to rest between the bar and the buffet. Choose a sofa or chaise as the anchor of each group, add one or two chairs facing it and a coffee table in the middle, then lay the rug under the whole group. Keep a clear path from the entrance to the bar.</p><p>Cocktail tables and a bar usually go on the same quote as the lounge, so the whole room is planned together. Bar rental here means the bar furniture and equipment, not bartending. For glassware, see <a href="/glassware-rental-nyc.html">glassware rental</a>, and for tables, chairs and linens, see <a href="/table-chair-rentals.html">table &amp; chair rentals</a> and <a href="/linen-rentals.html">linen rentals</a>. For a full list of sofas, chairs and tables, see <a href="/furniture-lounge-rentals.html">lounge furniture rentals</a>.</p><h2>What to send for a corporate quote</h2><p>Send the event date, the venue and the borough or town, the guest count, which pieces you want and how many, and the building's load-in rules such as a freight elevator, loading dock or delivery window. Corporate venues in NYC often set strict windows, so send these early. We reply with availability and a quote.</p>`,
  faqs: [
    ['What lounge furniture can I rent for a corporate event?', 'Sofas, a curved chaise, a two-seater sofa and armless chairs, glass, wood and black coffee tables, a side table, a 9 by 12 foot rug, accent pillows, and an outdoor set with a patio heater and umbrellas.'],
    ['Can lounge furniture, a bar and cocktail tables go on one quote?', 'Yes. Lounge pieces, the wooden bar, the fabric bar screen, cocktail tables, barstools and coat check items can all be quoted together.'],
    ['Do you deliver corporate event rentals in NYC?', 'Yes. We deliver across New York City, New Jersey and Connecticut and pick up after the event. Send the venue, the freight elevator or loading dock details and your load-in window with the quote request.'],
    ['Do you rent coat check items?', 'Yes. A coat rack, hangers and coat check ticket numbers are in the catalog.'],
    ['How do I get a corporate lounge rental quote?', 'Add pieces to your quote list on this page and send it with your date, venue and guest count, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['UK Mission Press Office', 'Kathleen Reddington'],
  related: [['/furniture-lounge-rentals.html', 'Lounge Furniture Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/event-rentals-nyc.html', 'Event Rentals NYC'], ['/party-rentals-manhattan.html', 'Manhattan Party Rentals'], ['/glassware-rental-nyc.html', 'Glassware Rental'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Lounge pieces, bar items, date, venue, guest count',
},
{
  file: 'trade-show-wall-panel-rentals.html', crumb: 'Trade Show Wall Panel Rentals', h1: 'Trade Show Wall Panel Rentals in NYC, NJ & CT',
  title: 'Trade Show Wall Panel Rentals | 4×7 Panels | ZNC',
  desc: 'Rent rigid, double-sided 4×7 wall panels for trade shows and exhibits in NYC, NJ and CT. Use our quote checklist for delivery and pickup. Call 917-536-1245.',
  ey: 'Trade shows · Exhibits · Pop-ups', hero: 'wall-panel-system',
  heroAlt: 'White 4 by 7 foot wall panels, rented by ZNC Solutions for trade shows and exhibits in NYC, NJ and CT',
  intro: `Rigid, double-sided 4′ × 7′ white wall panels for trade show booths, exhibits and brand activations, delivered and picked up on your show schedule across New York, New Jersey and Connecticut.`,
  specs: ['4′ wide × 7′ tall per panel, double-sided', 'Modular runs or freestanding walls', '20-ft run = 5 panels', 'Delivery and pickup windows on the quote'],
  sections: [
    ['Wall panels', 'The same rigid panels we rent to galleries, in white, as a run or as freestanding walls. A panel can also be covered in the fabric of your choice as a room divider.', ['wall-panel-system', 'room-divider']],
    ['Tables for the booth', 'A rectangular table for a counter or product display, and small round tables for standing conversations.', ['rectangular-tables', 'round-cocktail-tables']],
    ['A lounge corner', 'Seating and a coffee table for meetings with clients at the booth.', ['mustard-velvet-tufted-couch', 'green-corduroy-armless-chair', 'sculptural-glass-coffee-table', 'x-back-barstool']],
  ],
  guide: `<h2>Planning wall panels for a trade show</h2><p>Add up the wall length you want and divide by 4 feet to get a panel count: a 20-foot wall is 5 panels, and a 12-foot wall is 3. Decide whether the panels run in a straight line, turn a corner to make a booth, or stand on their own, and whether both faces will be used, since the panels are double-sided. Hang signage or graphics on the white face, or leave it clean. These are rigid freestanding panels, <a href="/wall-panels-vs-pipe-and-drape.html">not pipe and drape</a> and not printed step-and-repeats. Check the show organizer's rules for wall height and fire code before you order. To sketch a layout, use the <a href="/wall-builder.html">online wall planner</a> or the <a href="/wall-visualizer.html">photo visualizer</a>; both send your plan to us as a quote request. More detail is on the <a href="/wall-panels.html">wall panels page</a>.</p><h2>Trade show quote checklist</h2><p>Send us these details with your request, and we will confirm availability before anything is reserved.</p><ol class="checklist"><li><strong>Show and venue:</strong> the show name, the venue and hall or booth number, and the city.</li><li><strong>Delivery date and time:</strong> the day and the window when the panels can arrive at the venue.</li><li><strong>Pickup date and time:</strong> the day and the window after the show closes.</li><li><strong>Wall length or panel count:</strong> total feet, or the number of panels, and the layout.</li><li><strong>Faces used:</strong> one side or both sides of each panel.</li><li><strong>Venue access:</strong> loading dock or freight elevator, any delivery rules from the show, and how far the panels travel from the dock.</li><li><strong>Other rentals:</strong> tables, seating, a coffee table or anything else for the booth.</li><li><strong>On-site contact:</strong> a name and phone number for the delivery.</li></ol><p><a class="btn" href="#contact">Send this checklist with the quote form</a> <a class="btn btn-o" href="mailto:info@zncsolutions.com?subject=Trade%20show%20wall%20panel%20quote&amp;body=Show%20and%20venue%3A%0AHall%20or%20booth%20number%3A%0ADelivery%20date%20and%20time%20window%3A%0APickup%20date%20and%20time%20window%3A%0AWall%20length%20or%20panel%20count%3A%0ALayout%3A%0AFaces%20used%3A%0AVenue%20access%20(dock%20or%20freight%20elevator)%3A%0AOther%20rentals%3A%0AOn-site%20contact%3A">Email the checklist</a></p>`,
  faqs: [
    ['What size are the trade show wall panels?', 'Each panel is 4 feet wide and 7 feet tall, rigid and double-sided. A 20-foot run is 5 panels.'],
    ['What should I send for a trade show wall panel quote?', 'The show and venue, the delivery date and time window, the pickup date and time window, the wall length or panel count and layout, how you will use each face, the dock or freight elevator details and an on-site contact.'],
    ['Do you deliver and pick up on a trade show schedule?', 'Yes. We deliver across New York City, New Jersey and Connecticut and pick up after the event. Give us your delivery and pickup windows and we confirm what works.'],
    ['Can I hang graphics on the panels?', 'Yes, you can hang signage or graphics on the white face, or leave it clean.'],
    ['Do you rent booth furniture too?', 'Yes. Rectangular tables, cocktail tables, a sofa, chairs and coffee tables can go on the same quote as the panels.'],
  ],
  reviews: ['Annie Gonzalez', 'shauna saneinejad'],
  related: [['/wall-panels.html', 'Wall Panels'], ['/portable-gallery-walls.html', 'Portable Gallery Walls'], ['/room-divider-partition-wall-rental-nyc.html', 'Room Divider & Partition Wall'], ['/wall-builder.html', 'Wall Planner'], ['/table-chair-rentals.html', 'Table & Chair Rentals'], ['/trade-accounts.html', 'Trade Accounts']],
  form: 'Show, venue, delivery and pickup dates and times, panel count',
},
{
  file: 'wall-panels-vs-pipe-and-drape.html', crumb: 'Wall Panels vs Pipe and Drape', h1: 'Wall Panels vs Pipe and Drape for Events in NYC, NJ & CT',
  title: 'Wall Panels vs Pipe and Drape | Room Dividers | ZNC',
  desc: 'Comparing rigid 4×7 wall panels with pipe and drape for room dividers in NJ and modular event walls in NYC. Delivered across NYC, NJ and CT.',
  ey: 'Room dividers · Modular event walls', hero: 'wall-panel-system',
  heroAlt: 'Rigid white 4 by 7 foot wall panels, a ZNC Solutions rental and an alternative to pipe and drape',
  intro: `Pipe and drape is fabric hung from poles and crossbars. ZNC Solutions rents something different: rigid, solid, double-sided 4′ × 7′ white wall panels that stand on their own, and a fabric-covered room divider. Both are delivered across New York City, New Jersey and Connecticut. ZNC does not rent pipe and drape.`,
  specs: ['4′ wide × 7′ tall, rigid and double-sided', 'Freestanding, as a run or on their own', '20-ft wall = 5 panels', 'Delivery across NYC, NJ & CT'],
  sections: [
    ['Rigid wall panels', 'Solid white 4′ × 7′ panels. Run them in a line, turn a corner to close off a section, or stand them back to back.', ['wall-panel-system']],
    ['Fabric-covered room divider', 'A panel covered in the fabric of your choice, for a softer look.', ['room-divider']],
  ],
  guide: `<h2>Wall panels or pipe and drape?</h2><p>Both split a room, so the choice comes down to what the wall needs to do. Pipe and drape is a fabric hung on a frame of poles. ZNC's panels are solid, rigid and freestanding, with a white face you can hang signage, artwork or graphics on, or leave clean. Each panel is double-sided, so a run has two usable faces. Because the panels are solid, they are also sized in whole units: each is 4 feet wide, so a 20-foot wall is 5 panels and a 12-foot wall is 3. They are not pressurized apartment walls.</p><h2>A room divider for New Jersey events</h2><p>To divide a ballroom, hall or loft into zones in New Jersey, such as a reception area, a dining area and a registration area, run panels in a line or in an L-shape. Tell us the room dimensions and where doors and exits are, and we will help you work out the panel count. If you prefer fabric, the Room Divider can be covered in any fabric. We deliver across New Jersey: see <a href="/event-rentals-new-jersey.html">event rentals in New Jersey</a> and <a href="/room-divider-partition-wall-rental-nyc.html">Room Divider &amp; Partition Wall Rental</a>.</p><h2>A modular event wall for NYC brand activations</h2><p>For a pop-up, launch or brand activation in New York City, the panels connect into a continuous modular run. Hang signage or graphics on the white face, or leave it clean, and use the second face for another message or for artwork. See <a href="/wall-panels.html">wall panels</a>, <a href="/portable-gallery-walls.html">portable gallery walls</a> and <a href="/trade-show-wall-panel-rentals.html">trade show wall panels</a>. To plan a layout, use the <a href="/wall-builder.html">online wall planner</a>.</p>${wallChecklist('#contact', 'What to send for a quote')}`,
  faqs: [
    ['What is the difference between wall panels and pipe and drape?', 'Pipe and drape is fabric hung from poles and crossbars. ZNC rents rigid, solid, double-sided 4 foot by 7 foot white wall panels that stand on their own, plus a fabric-covered room divider.'],
    ['Does ZNC rent pipe and drape?', 'No. ZNC rents rigid wall panels and a fabric-covered room divider, not pipe and drape.'],
    ['Can the panels work as a room divider for an event in New Jersey?', 'Yes. The panels are rigid and freestanding, so they can run in a line or stand on their own to split a room. We deliver across New Jersey, New York and Connecticut. A fabric-covered room divider is also available.'],
    ['Can the panels be used as a modular event wall for a brand activation in NYC?', 'Yes. The panels connect in a modular run, and you can hang signage or graphics on the white face or leave it clean. Each panel is double-sided and 4 feet wide, so a 20-foot wall is 5 panels.'],
    ['Are these pressurized apartment walls?', 'No. These are rigid, freestanding 4 foot by 7 foot panels, solid panel walls and not pressurized apartment walls.'],
    ['What should I send for a quote?', 'The event town and venue name, the delivery date and time window, the pickup date and time window, the panel count or wall length, your layout and any access notes. A street address is not needed to start. See the checklist on this page.'],
  ],
  reviews: ['Annie Gonzalez', 'shauna saneinejad'],
  related: [['/wall-panels.html', 'Wall Panels'], ['/portable-gallery-walls.html', 'Portable Gallery Walls'], ['/room-divider-partition-wall-rental-nyc.html', 'Room Divider & Partition Wall Rental'], ['/trade-show-wall-panel-rentals.html', 'Trade Show Wall Panels'], ['/event-rentals-new-jersey.html', 'Event Rentals New Jersey'], ['/wall-builder.html', 'Wall Planner']],
  form: 'Event town, delivery and pickup dates and times, panel count',
},
{
  file: 'employee-appreciation-company-event-rentals.html', crumb: 'Employee Appreciation & Company Event Rentals', h1: 'Employee Appreciation and Company Event Rentals',
  title: 'Employee Appreciation & Company Event Rentals | ZNC',
  desc: 'Tables, chairs, linens, buffet gear, bars and lounge furniture for employee appreciation and company events in NYC, NJ and CT. Call 917-536-1245.',
  ey: 'Company events · Team lunches · Appreciation days', hero: 'round-folding-table',
  heroAlt: 'Round folding table, an event table rental from ZNC Solutions for company events in NYC, NJ and CT',
  intro: `Tables, chairs, linens, buffet equipment, bars and lounge seating for team lunches, appreciation days and company parties in New York City, New Jersey and Connecticut, delivered and picked up after the event.`,
  specs: ['Round, rectangular and cocktail tables', 'Folding and Chiavari chairs', 'Chafers, coffee makers and buffet risers', 'Wooden bar, lounge seating and wall panels'],
  sections: [
    ['Tables &amp; chairs', 'Seated lunches and standing mixers both start here. A 60″ round seats 8 to 10 and a 72″ round seats 10 to 12.', ['round-folding-table', 'rectangular-tables', 'round-cocktail-tables', 'white-folding-chair', 'black-folding-chair', 'white-chiavari-chair']],
    ['Buffet &amp; coffee', 'Chafers and a coffee station for a catered lunch, with risers to give the buffet height.', ['chafing-dish-8-qt', 'full-size-chafer-food-pan-8-qt', 'sterno-can-or-case', '100-cup-coffee-maker', '30-cup-coffee-maker', 'white-display-risers-set-of-6']],
    ['Plates &amp; flatware', 'Tabletop pieces for a plated or family-style meal.', ['white-coupe-round-plate', 'square-plate', 'eclipse-flatware', 'square-flatware']],
    ['Bar', 'A bar for a toast or a happy-hour style celebration. Bar rental means furniture and equipment, not bartending.', ['8-wooden-bar', 'custom-fabric-bar-screen', 'glass-beverage-dispenser-2-gal', '150qt-cooler']],
    ['Lounge seating', 'A place to sit and talk away from the tables.', ['mustard-velvet-tufted-couch', 'green-corduroy-two-seater-sofa', 'green-corduroy-armless-chair', 'sculptural-glass-coffee-table']],
    ['Wall panels', 'A solid 4′ × 7′ white wall to hang signage, a schedule or a photo display, or to divide the room.', ['wall-panel-system']],
  ],
  guide: `<h2>Planning a company event</h2><p>Start with the headcount and the format. For a seated lunch, divide the number of people by the seats per table: a 60″ round seats 8 to 10 and a 72″ round seats 10 to 12. For a standing mixer, add cocktail tables (24″ seats 2 to 3, 30″ seats 3 to 5) and a few seating groups. Add a buffet line with chafers and a coffee station if a caterer is not supplying equipment, and <a href="/linen-rentals.html">linens</a> to cover the tables. For a holiday or year-end gathering, see <a href="/holiday-party-rentals.html">holiday party rentals</a>.</p><h2>What to send for a company event quote</h2><p>Send the event date, the town and venue, the headcount, the pieces you want, your delivery and pickup time windows, and any building rules such as a freight elevator or loading dock. We reply with availability and a quote.</p>`,
  faqs: [
    ['What can I rent for an employee appreciation event?', 'Round, rectangular and cocktail tables, folding and Chiavari chairs, linens, plates and flatware, chafing dishes and coffee makers, a wooden bar, lounge furniture and 4 foot by 7 foot wall panels.'],
    ['Can tables, chairs, linens and buffet gear go on one quote?', 'Yes. Everything on this page can be quoted together, so the whole event is planned at once.'],
    ['How many tables do I need for my team?', 'Divide the headcount by the seats per table: a 48 inch round seats 6, a 60 inch round seats 8 to 10 and a 72 inch round seats 10 to 12. For a standing event, a 24 inch cocktail table seats 2 to 3 and a 30 inch seats 3 to 5.'],
    ['Do you deliver for company events in NYC, NJ and CT?', 'Yes. We deliver across New York City, New Jersey and Connecticut and pick up after the event. Send the town, the delivery and pickup windows and any building access notes with your quote request.'],
    ['How do I get a quote for a company event?', 'Add pieces to your quote list on this page and send it with your date, town and headcount, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Kathleen Reddington', 'Annie Gonzalez'],
  related: [['/table-chair-rentals.html', 'Table & Chair Rentals'], ['/catering-equipment-rental.html', 'Catering Equipment Rental'], ['/linen-rentals.html', 'Linen Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/furniture-lounge-rentals.html', 'Lounge Furniture Rentals'], ['/holiday-party-rentals.html', 'Holiday Party Rentals']],
  form: 'Pieces you need, date, town, headcount',
},
{
  file: 'gala-fundraiser-event-rentals.html', crumb: 'Gala & Fundraiser Event Rentals', h1: 'Gala and Fundraiser Event Rentals in NYC, NJ & CT',
  title: 'Gala & Fundraiser Event Rentals | Walls, Lounge, Bars | ZNC',
  desc: 'Wall panels for silent-auction and art displays, lounge seating, bars, high-top tables and stools for galas in NYC, NJ and CT. Call 917-536-1245.',
  ey: 'Galas · Fundraisers · Silent auctions', hero: 'wall-panel-system',
  heroAlt: 'White wall panels with framed art delivered to a gala for a silent-auction display, ZNC Solutions rentals for NYC, NJ and CT',
  intro: `Wall panels for silent-auction and art displays, lounge seating, a wooden bar, high-top cocktail tables and stools for galas and fundraisers in New York City, New Jersey and Connecticut, delivered and picked up after the event.`,
  specs: ['Double-sided 4′ × 7′ wall panels for auction and art displays', 'Lounge seating and a wooden bar', 'High-top cocktail tables and barstools', 'Coat racks, hangers and glassware'],
  sections: [
    ['Wall panels for silent-auction and art displays', 'Each panel is a rigid, freestanding white wall, 4′ wide and 7′ tall, with two usable faces. Hang artwork, item cards and bid sheets on them, or run them in a row to guide guests through the room.', ['wall-panel-system', 'room-divider']],
    ['Lounge seating', 'A place for guests to sit between the auction wall and the bar.', ['mustard-velvet-tufted-couch', 'curved-green-velvet-chaise-lounge', 'green-corduroy-two-seater-sofa', 'green-corduroy-armless-chair', 'sculptural-glass-coffee-table', 'glossy-green-cylindrical-side-table']],
    ['Bar, high-tops &amp; stools', 'A wooden bar and a fabric bar screen for the drinks area, with high-top cocktail tables and barstools for guests who stand and mingle. Bar rental means furniture and equipment, not bartending.', ['8-wooden-bar', 'custom-fabric-bar-screen', 'round-cocktail-tables', 'x-back-barstool', 'white-chiavari-barstool', 'black-wooden-barstool']],
    ['Registration, coat check &amp; glassware', 'Rectangular tables for check-in, coat racks and hangers for the door, and glassware for the toast.', ['rectangular-tables', 'coat-rack', 'hangers', 'coat-check-ticket-numbers', 'flute-glass-7-oz', 'red-wine-glass-16-oz']],
  ],
  guide: `<h2>Planning a gala or fundraiser</h2><p>Work backward from the order guests move through the room. Registration and coat check go at the door, the bar and high-top tables sit a few steps inside, and the silent-auction wall is where guests drift once they have a drink. A panel is 4′ wide, so five panels run 20 feet, and because both faces are usable a short run can hold items on each side. Count your auction items, decide how many fit on a face, and divide to get the panel count.</p><p>Keep a clear path along the panels so guests can read bid sheets without blocking the bar. Place lounge seating at the edges of the room and use <a href="/rentals/tables/">cocktail tables</a> near the bar so people have somewhere to set a glass. For a related display layout, see <a href="/wall-panels.html">gallery wall panels</a>, and for a seated dinner add <a href="/linen-rentals.html">linens</a> and <a href="/chair-rental.html">chairs</a> to the same quote.</p>`,
  faqs: [
    ['Can I use wall panels for a silent auction?', 'Yes. Our panels are rigid, freestanding white walls, 4 feet wide and 7 feet tall, with two usable faces. Hang artwork, item descriptions and bid sheets on them and arrange them in a row or a gentle zigzag.'],
    ['How many wall panels will a silent auction need?', 'Count the items you will display, decide how many fit on one face, and divide. Each panel is 4 feet wide, so five panels make a 20 foot wall, and both faces can be used if guests can walk around the run.'],
    ['Do you rent bars, high-top tables and stools for galas?', 'Yes. We rent a wooden bar, a fabric bar screen, round cocktail tables at 24 and 30 inches, and barstools. A bar rental is furniture and equipment, not bartending.'],
    ['What lounge furniture is available for a fundraiser?', 'Couches, a chaise lounge, a two-seater sofa, an armless chair and coffee and side tables, so guests have somewhere to sit away from the auction wall.'],
    ['How do I get a quote for a gala or fundraiser?', 'Add pieces to your quote list on this page and send it with your date, town and delivery and pickup windows, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Kathleen Reddington', 'Annie Gonzalez'],
  related: [['/wall-panels.html', 'Gallery Wall Panels'], ['/furniture-lounge-rentals.html', 'Lounge Furniture Rentals'], ['/bar-rental.html', 'Bar Rental'], ['/corporate-event-lounge-rentals-nyc.html', 'Corporate Event Lounge'], ['/party-rentals-nyc.html', 'Party Rentals NYC']],
  form: 'Pieces you need, date, town, delivery and pickup windows',
},
{
  file: 'wedding-rentals-nyc-nj.html', crumb: 'Wedding Rentals NYC & NJ', h1: 'Wedding Rentals in NYC and New Jersey',
  title: 'Wedding Rentals NYC & NJ | Chiavari Chairs, Lounge, Bars',
  desc: 'Chiavari chairs, linens, cocktail-hour lounge furniture, bars and wall panels for seating charts for weddings in NYC and NJ. Call 917-536-1245.',
  ey: 'Weddings · Receptions · Cocktail hour', hero: 'white-chiavari-chair',
  heroAlt: 'White Chiavari chair, a wedding chair rental from ZNC Solutions for NYC and New Jersey receptions',
  intro: `Chiavari chairs, tables, linens, cocktail-hour lounge furniture, a wooden bar and wall panels for seating charts and displays for weddings in New York City and New Jersey, delivered and picked up after the event.`,
  specs: ['Chiavari chairs in six finishes', 'Round, rectangular and cocktail tables with linens', 'Lounge seating and a wooden bar for cocktail hour', 'Wall panels for seating charts and displays'],
  sections: [
    ['Chairs', 'Chiavari chairs come in white, black, gold, natural wood, dark wood and transparent. We also rent a rustic X-back chair and white and black folding chairs.', ['white-chiavari-chair', 'gold-chiavari-chair', 'natural-wood-chiavari-chair', 'dark-wood-chiavari-chair', 'black-chiavari-chair', 'transparent-chiavari-chair', 'x-back-rustic-chair', 'white-folding-chair']],
    ['Tables', 'Rounds for guest tables, rectangles for a head table or cake table, and cocktail tables for the hour before dinner. A 60″ round seats 8 to 10 and a 72″ round seats 10 to 12. Table linens are quoted on the <a href="/linen-rentals.html">linen rentals</a> page.', ['round-folding-table', 'rectangular-tables', 'farmhouse-table', 'round-cocktail-tables']],
    ['Cocktail-hour lounge', 'Seating groups give guests a place to settle while the room turns over.', ['mustard-velvet-tufted-couch', 'curved-green-velvet-chaise-lounge', 'green-corduroy-two-seater-sofa', 'green-corduroy-armless-chair', 'sculptural-glass-coffee-table', 'organic-carved-wood-coffee-table']],
    ['Bar &amp; stools', 'A wooden bar and a fabric bar screen for cocktail hour, with barstools at the rail. Bar rental means furniture and equipment, not bartending.', ['8-wooden-bar', 'custom-fabric-bar-screen', 'white-chiavari-barstool', 'x-back-barstool']],
    ['Toast &amp; cake table', 'Glassware for the toast and stands and serving pieces for the cake.', ['flute-glass-7-oz', 'paris-coupe-glass-8-oz', 'elegance-coupe-10-oz', '12-cake-stand', '12-gold-cake-stand', '10-cake-server-knife-set']],
    ['Wall panels for seating charts &amp; displays', 'A rigid, freestanding white wall, 4′ wide and 7′ tall, to hang a seating chart, a welcome sign or a photo display near the entrance.', ['wall-panel-system']],
  ],
  guide: `<h2>Planning wedding rentals</h2><p>Start with the guest count and the room. Divide the guests by the seats per table to get the number of rounds, then match one chair to each guest. A 60″ round seats 8 to 10 and a 72″ round seats 10 to 12. Add a rectangular table for the cake and a few cocktail tables, which seat 2 to 3 at 24″ and 3 to 5 at 30″, for the cocktail hour.</p><p>For the hour before dinner, group a couch, a chaise and a coffee table into a lounge near the bar. A seating chart on a wall panel at the entrance helps guests find their tables without a line forming. Chairs, tables, <a href="/linen-rentals.html">linens</a>, lounge furniture and panels can go on one quote, and the same pieces work for a <a href="/party-rentals-nyc.html">party in the city</a> or a reception in New Jersey.</p>`,
  faqs: [
    ['Do you rent Chiavari chairs for weddings?', 'Yes. Chiavari chairs are available in white, black, gold, natural wood, dark wood and transparent. We also rent a rustic X-back chair, folding chairs and barstools.'],
    ['What can I rent for a wedding cocktail hour?', 'Lounge seating such as couches, a chaise lounge and coffee tables, a wooden bar, cocktail tables and barstools. A bar rental is furniture and equipment, not bartending.'],
    ['Can I use a wall panel for a seating chart?', 'Yes. A panel is a rigid, freestanding white wall, 4 feet wide and 7 feet tall, so you can hang a seating chart, a welcome sign or photos on it near the entrance.'],
    ['Do you deliver wedding rentals to NYC and New Jersey venues?', 'Yes. We deliver across New York City, New Jersey and Connecticut and pick up after the event. Send the venue town, the delivery and pickup windows and any building access notes with your quote request.'],
    ['How do I get a quote for wedding rentals?', 'Add pieces to your quote list on this page and send it with your date, town and guest count, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Zeena Arturo', 'Kathleen Reddington'],
  related: [['/chair-rental.html', 'Chair Rental'], ['/table-rental.html', 'Table Rental'], ['/linen-rentals.html', 'Linen Rentals'], ['/furniture-lounge-rentals.html', 'Lounge Furniture Rentals'], ['/bar-rental.html', 'Bar Rental']],
  form: 'Pieces you need, date, venue town, guest count',
},
{
  file: 'trade-accounts.html', crumb: 'Trade Accounts', h1: 'Trade Accounts for Caterers, Venues & Galleries',
  title: 'Trade Accounts for Caterers, Venues & Galleries | ZNC',
  desc: 'Trade accounts for caterers, venues and galleries in NYC, NJ and CT: one rental partner for kitchen gear, tabletop, bars, furniture and gallery walls.',
  ey: 'Trade · Repeat orders', hero: 'wall-panel-system',
  heroAlt: 'Modular 4 by 7 foot gallery wall panel system, rented by ZNC Solutions to galleries and venues',
  intro: `If you run events every month, not once a year, talk to us about a trade account. ZNC Solutions supplies caterers, venues and galleries across New York, New Jersey and Connecticut, with kitchen equipment, tabletop and glassware, bars, furniture and 4′ × 7′ gallery wall panels on one quote.`,
  specs: ['For caterers, venues, galleries and planners', 'Kitchen, tabletop, bars, furniture and walls on one quote', 'Talk to Lukasz directly: 917-536-1245', 'Delivery across NYC, NJ & CT'],
  /* TODO(trade-terms): billing terms, any trade pricing and ordering cut-offs are pending Lukasz. Do not publish terms until he confirms them. */
  sections: [
    ['For caterers', 'Hot holding, buffet service and on-site cooking equipment. See <a href="/catering-equipment-rental.html">Catering Equipment Rental</a> and <a href="/kitchen-equipment-rentals.html">Kitchen Equipment Rentals</a>.', ['chafing-dish-8-qt', 'warming-electric-cabinet', 'single-deck-full-size-electric-convection-oven', 'red-wine-glass-16-oz']],
    ['For venues', 'Seating, tables and bars to fill gaps in house inventory. See <a href="/chair-rental.html">Chair Rental</a> and <a href="/bar-rental.html">Bar Rental</a>.', ['white-folding-chair', 'round-cocktail-tables', '8-wooden-bar', 'rectangular-tables']],
    ['For galleries', 'Free-standing 4′ × 7′ walls for shows, art fairs and pop-ups, plus lounge seating for openings. See <a href="/wall-panels.html">Gallery Wall Panels</a>.', ['wall-panel-system', 'room-divider', 'mustard-velvet-tufted-couch', 'sculptural-glass-coffee-table']],
  ],
  guide: `<h2>How a trade account works</h2><p>Call or email with the kinds of events you run and how often. Lukasz will talk through what you rent most, your venues and load-in needs, and how ordering will work for you. Build a first quote list from the <a href="/rentals/">rental catalog</a> to get started.</p><p>Planners and exhibitors are welcome too: see <a href="/furniture-lounge-rentals.html#trade">Planners, Venues &amp; Exhibitors</a> on our furniture page.</p>`,
  faqs: [
    ['Who are trade accounts for?', 'Caterers, venues, galleries, planners and other businesses that rent event equipment regularly in New York, New Jersey and Connecticut.'],
    ['How do I open a trade account?', 'Call 917-536-1245 or email info@zncsolutions.com with your business name, the events you run and how often.'],
  ],
  reviews: ['Kathleen Reddington'],
  related: [['/catering-equipment-rental.html', 'Catering Equipment Rental'], ['/kitchen-equipment-rentals.html', 'Kitchen Equipment Rentals'], ['/wall-panels.html', 'Gallery Wall Panels'], ['/furniture-lounge-rentals.html', 'Event Furniture & Lounge'], ['/glassware-rental-nyc.html', 'Glassware Rental NYC'], ['/rentals/', 'Full rental catalog']],
  form: 'Your business, the events you run, how often',
},
{
  file: 'holiday-party-rentals.html', crumb: 'Holiday Party & NYE Rentals', h1: "Holiday Party & New Year's Eve Rentals – NY, NJ & CT",
  title: "Holiday Party & New Year's Eve Rentals – NY, NJ & CT",
  desc: "Holiday party and New Year's Eve rentals in NYC, NJ and CT: bars, champagne glassware, cocktail tables, chairs, lounge pieces and coat check. Request a quote.",
  ey: 'Holiday parties · New Year’s Eve', hero: '8-wooden-bar', noReviews: true,
  heroAlt: "8′ wooden bar for a holiday party or New Year's Eve event, a ZNC Solutions rental",
  intro: `Office holiday parties, family gatherings, gallery openings and New Year's Eve countdowns: ZNC Solutions rents the bar, glassware, tables, seating and coat check pieces, with delivery across NYC, NJ &amp; CT. Add what you need to your quote list below and send it with your date.`,
  specs: ['Bars, barware and champagne glassware', 'Cocktail tables, dining tables and chairs', 'Lounge seating, lanterns and votives', 'Coat check and 4′ × 7′ wall panels', 'Delivery across NYC, NJ & CT'],
  sections: [
    ['Bars &amp; bar service', 'A wooden bar or fabric bar screen gives the bartender a proper station. Ice tubs, a shaker and a beverage dispenser cover cocktails, beer and wine.', ['8-wooden-bar', 'custom-fabric-bar-screen', 'gold-ice-tub', 'hammered-ice-tub-19', 'cocktail-shaker', 'glass-beverage-dispenser-2-gal']],
    ['Champagne toast &amp; glassware', 'Flutes and coupes for the midnight toast, plus wine and martini glasses for the rest of the night.', ['flute-glass-7-oz', 'elegance-coupe-10-oz', 'paris-coupe-glass-8-oz', 'red-wine-glass-16-oz', 'stemless-white-wine-glass-12-oz', 'martini-glass-13-5-oz-stemless']],
    ['Tables &amp; chairs', 'Cocktail tables for a standing crowd, farmhouse and rectangular tables for dinner or a buffet, and Chiavari chairs and barstools in several finishes.', ['round-cocktail-tables', 'farmhouse-table', 'rectangular-tables', 'round-folding-table', 'gold-chiavari-chair', 'transparent-chiavari-chair', 'black-chiavari-chair', 'white-chiavari-barstool']],
    ['Lounge &amp; candlelight', 'Velvet seating for a cozy corner, and lanterns and votives for warm light on tables and bars.', ['mustard-velvet-tufted-couch', 'curved-green-velvet-chaise-lounge', 'glass-votive-for-candle', 'black-lantern', 'propane-outdoor-heater']],
    ['Coat check, walls &amp; extras', 'Winter coats need a home: a coat rack, hangers and ticket numbers make a simple coat check. Wall panels and a room divider can screen off back-of-house or hang signage and photos.', ['coat-rack', 'hangers', 'coat-check-ticket-numbers', 'wall-panel-system', 'room-divider', 'popcorn-machine']],
  ],
  guide: `<h2>Planning a holiday or New Year's Eve party</h2><p>Start with the guest count and the format. A cocktail-style party needs a bar, cocktail tables and glassware, with a few lounge pieces for people who want to sit. A seated dinner needs dining tables, chairs, <a href="/linen-rentals.html">linens</a> and a full place setting from our <a href="/tabletop-glassware-rentals.html">tabletop and glassware</a> range. For New Year's Eve, plan a flute or coupe for every guest for the midnight toast.</p><p>In winter, plan a coat check near the entrance: a coat rack, hangers and ticket numbers. Send your date, venue and guest count as early as you can and we will confirm availability.</p>`,
  faqs: [
    ['What can I rent for a holiday party?', 'Bars and barware, champagne flutes, coupes and wine glasses, cocktail and dining tables, Chiavari chairs and barstools, lounge seating, lanterns and votives, coat racks and hangers, and 4′ × 7′ wall panels.'],
    ["Do you deliver for New Year's Eve parties?", 'We deliver across New York City, New Jersey and Connecticut. Send your date and venue as early as you can and we will confirm availability.'],
    ['Can I rent what I need for a coat check?', 'Yes. Coat racks, hangers and coat check ticket numbers are all in the catalog. Tell us your guest count and we will suggest how many racks to plan for.'],
    ['How do I get a holiday party quote?', 'Add items to your quote list on this page and send it with your date, venue and guest count, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: [],
  related: [['/bar-rental.html', 'Bar Rental'], ['/glassware-rental-nyc.html', 'Glassware Rental NYC'], ['/table-chair-rentals.html', 'Table & Chair Rentals'], ['/linen-rentals.html', 'Linen Rentals'], ['/furniture-lounge-rentals.html', 'Event Furniture & Lounge'], ['/wall-panels.html', 'Gallery Wall Panels'], ['/rentals/', 'Full rental catalog']],
  form: 'Items, quantities and guest count',
},
{
  file: 'portable-gallery-walls.html', crumb: 'Portable Gallery Walls', h1: 'Portable Gallery Walls & Art Display Panel Rental in NYC',
  title: 'Portable Gallery Walls | Art Display Panel Rental NYC | ZNC',
  desc: 'Portable gallery walls and art display panel rental in NYC, NJ and CT: rigid freestanding 4x7 ft event walls for shows, openings and pop-ups. Call 917-536-1245.',
  ey: 'Portable gallery walls · Art display panels', hero: 'wall-panel-system',
  heroAlt: 'Portable white gallery wall panels for art display, a ZNC Solutions rental',
  intro: `Portable gallery walls turn an empty room, lobby or loft into a place to hang art for a show, opening or pop-up. ZNC Solutions rents rigid, freestanding white art display panels — event walls and temporary exhibition walls — each a standard 4′ wide × 7′ tall, delivered across New York City, New Jersey and Connecticut. These are solid panel walls, not pressurized apartment walls.`,
  specs: ['Standard panel: 4′ wide × 7′ tall', 'Rigid, freestanding, double-sided', 'Not pressurized apartment walls', 'Delivery across NYC, NJ & CT'],
  sections: [
    ['Art display panels', 'Rigid white 4′ × 7′ panels for hanging artwork, photography and graphics. These freestanding event walls can also serve as a temporary exhibition wall or photo wall.', ['wall-panel-system']],
  ],
  guide: `<h2>Planning portable gallery walls</h2><p>Count the works you want to hang and how much space each one needs, then add up the wall length. Each panel gives you 4′ of width, so 5 panels make a 20-ft hanging wall. Panels can run in a straight line, turn corners to make bays, or stand back to back for double-sided display. Pair the walls with <a href="/furniture-lounge-rentals.html">lounge furniture</a> for an opening night. See also the main <a href="/wall-panels.html">gallery wall panels</a> page and <a href="/room-divider-partition-wall-rental-nyc.html">Room Divider &amp; Partition Wall Rental NYC</a> for using the same rigid panels as a room divider or partition wall. Looking for a fabric-covered screen instead? See the <a href="/rentals/event-equipment/room-divider.html">fabric room divider</a>.</p>${wallChecklist('#contact', 'What to send for a portable gallery wall quote')}`,
  faqs: [
    ['What size are the portable gallery wall panels?', "Every panel is a standard 4' wide x 7' tall."],
    ['Do you rent art display panels in NYC?', 'Yes. We deliver art display panels across New York City, New Jersey and Connecticut.'],
    ['Are these pressurized apartment walls?', 'No. These are rigid, freestanding 4′ × 7′ event walls and temporary exhibition walls — solid panel walls, not pressurized apartment walls.'],
    ['Can the panels be used on both sides?', 'Yes. The panels are double-sided, and they can also be arranged back to back so there is hanging space on both sides of a run. Share your layout with the quote request and we will confirm the panel count.'],
    ['What should I send for a portable gallery wall quote?', 'The event town and venue name, the delivery date and time window, the pickup date and time window, the panel count or wall length, your layout, which faces you will use and any access notes such as stairs, an elevator or a loading dock. A street address is not needed to start.'],
    ['Can you deliver and pick up in a specific time window?', 'Yes. We deliver across New York City, New Jersey and Connecticut and pick up after the event. Give us your delivery and pickup windows with the quote request and we will confirm what works.'],
    ['How do I get a quote for portable gallery walls?', 'Add panels to your quote list on this page and send it with your dates, venue and layout, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  reviews: ['Kathleen Reddington'],
  related: [['/wall-panels.html', 'Gallery Wall Panels'], ['/room-divider-partition-wall-rental-nyc.html', 'Room Divider & Partition Wall Rental NYC'], ['/gallery-walls-brooklyn.html', 'Gallery walls Brooklyn'], ['/gallery-walls-hoboken-jersey-city.html', 'Gallery walls Hoboken & Jersey City'], ['/furniture-lounge-rentals.html', 'Event Furniture & Lounge']],
  form: 'Wall length or panel count, dates, venue',
},
{
  file: 'room-divider-partition-wall-rental-nyc.html', crumb: 'Room Divider & Partition Wall Rental NYC', h1: 'Room Divider & Partition Wall Rental NYC',
  title: 'Room Divider & Partition Wall Rental NYC | ZNC',
  desc: 'Room divider rental NYC: rigid, double-sided 4′ × 7′ partition walls for events, photo walls, event walls and trade show walls. Call 917-536-1245.',
  ey: 'Room divider rental NYC · Partition walls', hero: 'wall-panel-system',
  heroAlt: 'Rigid double-sided 4′ × 7′ wall panels used as a room divider and partition wall, a ZNC Solutions rental',
  intro: `Looking for a room divider rental in NYC that can also work as a partition wall, temporary wall, photo wall or event wall? ZNC Solutions rents rigid, double-sided, freestanding 4′ × 7′ wall panels for events, galleries and trade show walls across New York City, New Jersey and Connecticut. These are solid panel walls, not pressurized apartment walls.`,
  specs: ['Standard panel: 4′ wide × 7′ tall', 'Rigid, double-sided and freestanding', 'Solid panels, not pressurized apartment walls', 'Delivery across NYC, NJ & CT'],
  sections: [
    ['Rigid partition walls', 'The same 4′ × 7′ wall panels used for gallery hanging also work as a room divider, partition wall or temporary wall. Stand them in a run, turn a corner, or use both faces as a double-sided photo wall or event wall.', ['wall-panel-system']],
  ],
  guide: `<h2>Room divider, partition wall or temporary wall?</h2><p>These rigid 4′ × 7′ panels give you a solid, freestanding partition wall without a permanent build. Use a short run to divide a gallery, loft or event space, or join panels into a longer temporary wall for a trade show, opening or photo wall. Because each panel is double-sided, both faces can work as an event wall or display surface. See also the main <a href="/wall-panels.html">gallery wall panels</a> page and <a href="/portable-gallery-walls.html">portable gallery walls</a>.</p><p>This page is about the rigid wall panels. ZNC also rents a separate <a href="/rentals/event-equipment/room-divider.html">fabric-covered room divider</a> for screening off back-of-house space. Choose the solid panels when you need a partition wall or photo wall; choose the fabric divider when you need a fabric screen. Here is <a href="/wall-panels-vs-pipe-and-drape.html">how rigid panels compare with pipe and drape</a>.</p>`,
  faqs: [
    ['Do you offer room divider rental in NYC?', 'Yes. We deliver rigid 4′ × 7′ partition walls and temporary walls across New York City, New Jersey and Connecticut. Add panels to your quote list or call 917-536-1245.'],
    ['Are these pressurized apartment walls?', 'No. These are rigid, freestanding, double-sided 4′ × 7′ wall panels — solid event walls, not pressurized apartment walls.'],
    ['Can I use the panels as a photo wall or for trade show walls?', 'Yes. The same panels work as a photo wall, event wall or trade show walls, and both sides can be used. Share your layout, panel count and venue with the quote request.'],
    ['Is this the same as the fabric room divider?', 'No. This page covers the rigid 4′ × 7′ wall panels. The fabric-covered room divider is a separate rental for screening off a space. See the Room Divider page in Event Equipment if you need the fabric option.'],
    ['How do I get a quote for a partition wall or temporary wall?', 'Add the wall panels to your quote list on this page and send it with your dates, venue and layout, or call 917-536-1245 or email info@zncsolutions.com.'],
  ],
  noReviews: true,
  related: [['/wall-panels.html', 'Gallery Wall Panels'], ['/portable-gallery-walls.html', 'Portable Gallery Walls'], ['/rentals/gallery-walls/', 'Gallery Walls'], ['/rentals/event-equipment/room-divider.html', 'Fabric Room Divider'], ['/furniture-lounge-rentals.html', 'Event Furniture & Lounge']],
  form: 'Panel count or wall length, dates, venue',
},
];

for (const P of PAGES) {
  const URL = '/' + P.file, hero = get(P.hero), heroSrc = imgSized(hero.img, 1000, hero.slug, 'webp'), heroPreload = preloadLink({ img: hero.img, name: hero.slug, sizes: HERO_SIZES, widths: [640, 800, 1080], hrefWidth: 800 });
  if (P.title.length > 60) throw new Error(P.file + ' title ' + P.title.length);
  if (P.desc.length < 120 || P.desc.length > 160) throw new Error(P.file + ' desc ' + P.desc.length);
  const ld = { '@context': 'https://schema.org', '@graph': [BUSINESS,
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: P.crumb, item: SITE + URL }] },
    { '@type': 'WebPage', '@id': SITE + URL + '#webpage', url: SITE + URL, name: P.title, description: P.desc, primaryImageOfPage: absUrl(heroSrc), isPartOf: { '@id': SITE + '/#business' } },
    { '@type': 'Service', name: P.h1, url: SITE + URL, provider: { '@id': SITE + '/#business' }, areaServed: BUSINESS.areaServed },
    { '@type': 'FAQPage', mainEntity: [...P.faqs, ...(P.schemaOnlyFaqs || [])].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  const link = a => esc(a).replace('917-536-1245', `<a href="tel:${TEL}">917-536-1245</a>`).replace('info@zncsolutions.com', '<a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a>');
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(P.title)}</title><meta name="description" content="${esc(P.desc)}"><link rel="canonical" href="${SITE + URL}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0d4a34"><meta property="og:title" content="${esc(P.title)}"><meta property="og:description" content="${esc(P.desc)}"><meta property="og:url" content="${SITE + URL}"><meta property="og:type" content="website"><meta property="og:image" content="${absUrl(heroSrc)}">${assetHints(heroPreload)}<link rel="stylesheet" href="/site.css"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>` +
    `<header><div class="w"><nav><a class="brand" href="/">ZNC SOLUTIONS</a><div class="nav"><a href="/rentals/">Rentals</a><a href="/wall-panels.html">Wall Panels</a><a href="/testimonials">Testimonials</a><a class="btn" href="/contact.html">Quote</a></div></nav></div></header>` +
    `<main><div class="w"><nav aria-label="Breadcrumb"><ol class="bc"><li><a href="/">Home</a></li><li aria-current="page">${esc(P.crumb)}</li></ol></nav></div>` +
    `<section class="hero kw-hero"><div class="w hg"><div><div class="ey kw-ey">${P.ey}</div><h1>${esc(P.h1)}</h1><p>${P.intro}</p><p>${callBtns}</p><ul class="specs">${P.specs.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div><div class="hero-pic">${imgTag({ img: hero.img, name: hero.slug, alt: esc(P.heroAlt), sizes: HERO_SIZES, widths: [640, 800, 1080], width: 1000, height: 1000, lcp: true })}</div></div></section>` +
    (P.extra || '') + `<!-- TODO(prices): prices pending Lukasz's price list. Do not render placeholder prices. -->` +
    `<!-- TODO(delivery-timing): any order cut-off or delivery-timing line awaits Lukasz's confirmation. Not shown until confirmed. -->` +
    P.sections.map(([h, lead, slugs]) => `<section class="related"><div class="w"><h2>${h}</h2><p class="lead">${lead}</p>${cards(slugs)}</div></section>`).join('') +
    `<section class="feature"><div class="w">${P.guide}<p>${callBtns}</p></div></section>` +
    (P.areas ? `<section class="feature"><div class="w">${P.areas}</div></section>` : '') +
    (P.noReviews ? '' : teaser(P.reviews)) +
    `<section class="feature faq"><div class="w"><h2>FAQ</h2>${P.faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${link(a)}</p>`).join('')}</div></section>` +
    `<section class="related"><div class="w"><h2>Related rentals</h2><p class="cat-links">${[...P.related, ...(GUIDE_LINKS[P.file] || [])].map(([u, t]) => `<a href="${u}">${esc(t)}</a>`).join('')}</p></div></section>` +
    `<section id="contact" class="contact"><div class="w cg"><div><h2>Tell us about the event.</h2><p><a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a><br><a href="tel:${TEL}">${PHONE}</a><br>Delivery across NYC, NJ &amp; CT</p><p><a class="btn" href="tel:${TEL}">Call ${PHONE}</a></p></div><form id="quoteForm" class="form"><input id="n" placeholder="Your name" required><input id="e" type="email" placeholder="Email" required><input id="p" type="tel" placeholder="Phone" required><input id="d" type="date" aria-label="Event date"><input id="l" placeholder="Venue / neighborhood"><textarea id="x" placeholder="${esc(P.form)}"></textarea><button type="submit">Send Quote Request</button><p id="formStatus" class="form-status">We will email and call you back.</p></form></div></section></main>` +
    `${FOOTER_HTML}<a class="callbar" href="tel:${TEL}">${PHONE}</a><script src="/app.js"></script></body></html>\n`;
  fs.writeFileSync(path.join(ROOT, P.file), deliverify(navify(html), P.file));
  console.log('wrote', P.file, 'title', P.title.length, 'desc', P.desc.length);
}
/* Sitemap: add missing entries (build-items.mjs preserves them and bumps lastmod when the file changes). */
{
  const f = path.join(ROOT, 'sitemap.xml'); let s = fs.readFileSync(f, 'utf8');
  const add = PAGES.filter(p => !p.previewOnly).map(p => SITE + '/' + p.file).filter(u => !s.includes(`<loc>${u}</loc>`)).map(u => `<url><loc>${u}</loc><lastmod>${LASTMOD}</lastmod></url>`).join('');
  if (add) { s = s.replace(/(<url><loc>[^<]*\/rentals\/<\/loc>)/, add + '$1'); fs.writeFileSync(f, s); }
}

import { applyPack } from './apply-pack-dec25.mjs';
applyPack();
