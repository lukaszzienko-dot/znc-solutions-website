#!/usr/bin/env node
/* Generates the /blog/ section: blog/index.html plus the planning-guide posts below.
   Run from the repo root:  LASTMOD=YYYY-MM-DD node scripts/build-blog.mjs
   Linked from the inner-page footer ("Planning guides"), never from the homepage.
   Rules: no prices, no street address, no setup/installation claims, no tours, no invented numbers or names. */
import fs from 'fs';
import path from 'path';
import { FOOTER_HTML, navify } from './site-chrome.mjs';
import { imgTag } from './img.mjs';
// Article rich-result image: same 1200px ZNC photo used for og:image on the posts.
const ARTICLE_IMAGE = 'https://static.wixstatic.com/media/e06c28_bbba71eec96f4bec842418a79189b67e~mv2.jpg/v1/fit/w_1200,h_1200,q_80/zncsolutions.jpg';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://zncsolutions.com';
const LASTMOD = process.env.LASTMOD || new Date().toISOString().slice(0, 10);
const PUBLISHED = '2026-11-28';
const PHONE = '917-536-1245', TEL = '+19175361245';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const HEADER = `<header><div class="w"><nav><a class="brand" href="/">ZNC SOLUTIONS</a><div class="nav"><a href="/rentals/">Rentals</a><a href="/wall-panels.html">Wall Panels</a><a href="/testimonials">Testimonials</a><a class="btn" href="/contact.html">Quote</a></div></nav></div></header>`;
const img = (file, slug, alt) => `<figure style="margin:1rem 0">${imgTag({ img: file, name: slug, alt: esc(alt), sizes: '(max-width:560px) 100vw, 560px', widths: [400, 800, 1080], width: 1000, height: 1000, lazy: true, extra: 'style="display:block;width:100%;max-width:560px;height:auto;border-radius:12px"' })}</figure>`;
const step = (n, h, body) => `<h2>${n}. ${h}</h2><p>${body}</p>`;
const cta = `<section id="contact" class="contact"><div class="w"><h2>Ready to plan?</h2><p>Email <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a> with your date, venue and list, call <a href="tel:${TEL}" data-track="call_click">${PHONE}</a>, or use the <a href="/contact.html">quote form</a>. Delivery across NYC, NJ &amp; CT.</p><p><a class="btn" href="/contact.html">Request a quote</a></p></div></section>`;

const POSTS = [
  {
    slug: 'gallery-wall-layout-nyc-nj',
    title: 'How to Plan a Gallery Wall Layout for an NYC or NJ Pop-Up',
    desc: 'Plan a gallery wall for an opening or pop-up in NYC or New Jersey: count your works, do the panel math, check door and elevator access, pick a layout.',
    h1: 'How to Plan a Gallery Wall Layout for a Pop-Up or Opening in NYC and New Jersey',
    ey: 'Gallery walls · Planning guide',
    body: () =>
      `<p class="lead">A temporary show lives or dies on wall space. Whether you are filling a loft in Brooklyn, a storefront in Jersey City or a hall in Bergen County, the planning steps are the same. Here is the order we suggest.</p>` +
      img('e06c28_8a2059f55dec4eea82cc6e43ab48fc60~mv2.png', 'gallery-wall-panels-event', 'White 4-by-7-foot gallery wall panels at an event') +
      step(1, 'Count the works and group them', 'List every piece you plan to hang, then group them by series or size. Groups tell you how many separate bays or runs you need.') +
      step(2, 'Do the panel math', 'Our wall panels are 4′ wide by 7′ tall. Each panel adds 4 feet of hanging width, so 5 panels make a 20-foot wall. Divide your total hanging width by 4 to get a panel count, then add a panel or two if you want breathing room at the ends of a run.') +
      step(3, 'Pick the layout', 'Panels can run in a straight line, turn corners to make bays, or stand back to back for double-sided display. Modular runs connect panels into one continuous wall. Stationary panels stand alone and work well for short dividers. A double-sided run lets you hang two groups of work in the same footprint.') +
      step(4, 'Check how the panels get in the room', 'In NYC and in older NJ buildings, access decides the plan: door widths, stairs, the freight elevator and the loading window. Send these details with your request so the delivery is planned around them.') +
      step(5, 'Plan the rest of the room', 'Leave circulation space in front of every wall. Many openings add a bar, lounge seating and cocktail tables so guests have somewhere to stand and talk. See our <a href="/wall-panels.html">wall panels</a>, <a href="/furniture-lounge-rentals.html">lounge furniture</a> and <a href="/bar-rental.html">event bars</a>.') +
      step(6, 'Send us the plan', 'Email <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a> with the date, venue, wall length or panel count and your layout idea. We confirm availability before anything is reserved. You can also sketch the wall with our <a href="/wall-builder.html">online wall planner</a>.') +
      `<p><em>Related:</em> <a href="/gallery-walls-chelsea.html">Gallery wall rentals in Chelsea</a> · <a href="/gallery-walls-manhattan.html">Manhattan</a> · <a href="/gallery-walls-brooklyn.html">Brooklyn</a> · <a href="/gallery-walls-hoboken-jersey-city.html">Hoboken and Jersey City</a> · <a href="/portable-gallery-walls.html">Portable gallery walls</a></p>`
  },
  {
    slug: 'holiday-event-rental-checklist-nyc-nj',
    title: 'Event Rental Checklist for NYC & NJ Planners | ZNC',
    desc: 'An event rental checklist for NYC and NJ planners: tables and chairs by guest count, lounge, bar, catering gear, and what to send for a quote.',
    h1: 'Event Rental Checklist for NYC and New Jersey Planners',
    ey: 'Holiday & year-end events · Planning guide',
    body: () =>
      `<p class="lead">Year-end and early-winter events book up first, and December dates go early. Use this checklist to build one complete list before you ask for a quote.</p>` +
      img('e06c28_bbba71eec96f4bec842418a79189b67e~mv2.jpg', 'event-bar-rental-znc', 'Wooden bar and party rental setting by ZNC Solutions') +
      step(1, 'Start with guest count and seating style', 'Round tables come in 48″ (seats 6), 60″ (seats 8 to 10) and 72″ (seats 10 to 12). Cocktail tables come in 24″ (seats 2 to 3) and 30″ (seats 3 to 5). Seated dinner needs a seat for every guest. A standing reception needs cocktail tables plus some seating for those who want it. See <a href="/table-chair-rentals.html">table and chair rental</a>.') +
      step(2, 'Choose the chair', 'Chiavari chairs suit formal rooms, folding chairs suit large counts and community halls, and barstools go with cocktail tables.') +
      step(3, 'Add a lounge corner', 'A sofa, a chaise, chairs, coffee tables and a rug give guests a place to settle in. See <a href="/furniture-lounge-rentals.html">lounge furniture rental</a>.') +
      step(4, 'Plan the bar', 'Decide where guests will line up, then pick the bar and the supporting pieces: ice tubs, shakers, coolers and bar stools. Note that bar rental here means furniture and equipment, not bartending. See <a href="/bar-rental.html">event bar rental</a>.') +
      step(5, "Don't forget the food side", 'If a caterer is not supplying equipment, check chafing dishes, food pans, heat lamps, buffet risers, trays and coffee urns. See <a href="/catering-equipment-rental.html">catering equipment rental</a>.') +
      step(6, 'Linens and glassware', 'Match linen colors to the room and confirm glass types for each drink. See <a href="/linen-rentals.html">linens</a> and <a href="/glassware-rental-nyc.html">glassware</a>.') +
      step(7, 'Add a wall if the room needs one', 'White 4′ × 7′ wall panels can divide a space, hang signage or show art. See <a href="/wall-panels.html">wall panels</a>.') +
      step(8, 'Gather the logistics before you ask for a quote', 'Event date, venue, town or borough, guest count, the pieces you want, the load-in window, and any building rules such as a freight elevator or loading dock. Venues in NYC and many NJ buildings set strict windows, so send these early.') +
      step(9, 'Send one request', 'Email <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a> with the list above. We confirm availability by email before anything is reserved.') +
      `<p><em>Related:</em> <a href="/holiday-party-rentals.html">Holiday party rentals</a> · <a href="/event-rentals-nyc.html">Event rentals NYC</a> · <a href="/event-rentals-new-jersey.html">Event rentals New Jersey</a></p>`
  },
  {
    slug: 'nye-lounge-bar-rentals-nyc-nj',
    published: '2026-12-05',
    title: "NYE Lounge & Bar Rentals: A Planning Guide | ZNC",
    desc: "Plan a New Year's Eve lounge and bar in NYC, NJ or CT: cocktail tables, sofas, a wooden bar, ice tubs, toast glassware and coat check from our catalog.",
    h1: "How to Plan a New Year's Eve Lounge and Bar Party in NYC, NJ and CT",
    ey: "New Year's Eve · Planning guide",
    body: () =>
      `<p class="lead">A New Year's Eve party needs two things: somewhere to sit and somewhere to get a drink. Here is how to plan the lounge and the bar, using pieces from the ZNC catalog, whether the party is in a Manhattan loft, a Brooklyn warehouse or a living room in New Jersey.</p>` +
      img('e06c28_bbba71eec96f4bec842418a79189b67e~mv2.jpg', 'nye-bar-rental-znc', 'Wooden bar and party rental setting by ZNC Solutions') +
      step(1, 'Decide who sits and who stands', 'Most NYE parties are standing receptions. Round cocktail tables come in 24″ (seats 2 to 3) and 30″ (seats 3 to 5), and barstools go with them. Add seating for guests who want a break, and keep the walking path from the door to the bar clear.') +
      step(2, 'Build one or two lounge groups', 'Anchor each group with a sofa or chaise, add an armless chair or two and a coffee table, and lay the rug under the group. The catalog has a mustard velvet tufted couch, a curved green velvet chaise, a green corduroy two-seater sofa and armless chair, a Velowra couch, glass, carved wood and black coffee tables, a green side table, blue velvet pillows and a 9′ × 12′ rug. See <a href="/furniture-lounge-rentals.html">lounge furniture rentals</a>.') +
      step(3, 'Plan the bar', 'Pick the bar and the pieces around it. We rent an 8′ wooden bar and a custom fabric bar screen in 6′ or 8′ lengths, in any tablecloth fabric with an optional logo. For the drinks, add a gold or hammered ice tub, a 150 qt cooler, a cocktail shaker, a jigger, a bar floor mat and a 2-gallon glass beverage dispenser. Bar rental here means furniture and equipment, not bartending. See <a href="/bar-rental.html">event bar rental</a>.') +
      step(4, 'Choose the toast glasses', 'A 7 oz flute and two coupes, 8 oz and 10 oz, cover a champagne toast, and wine, rocks and highball glasses cover the rest of the bar. See <a href="/glassware-rental-nyc.html">glassware rental</a>.') +
      step(5, 'Handle coats at the door', 'A coat rack, hangers and coat check ticket numbers keep winter coats in one place. They are in the event equipment category of the catalog.') +
      step(6, 'Think about a terrace', 'If the venue has an outdoor space, the catalog has a modern 5-piece outdoor set, a propane outdoor heater, outdoor umbrellas and umbrella stands. Ask the venue about its rules for heaters before you order one.') +
      step(7, 'Send the details early', 'Email <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a> with the date, venue, guest count, the pieces you want and the building\'s load-in rules, such as a freight elevator or loading window. We confirm availability by email before anything is reserved.') +
      `<p><em>Related:</em> <a href="/holiday-party-rentals.html">Holiday party and NYE rentals</a> · <a href="/bar-rental.html">Bar rental</a> · <a href="/furniture-lounge-rentals.html">Lounge furniture</a> · <a href="/event-rentals-nyc.html">Event rentals NYC</a></p>`
  },
  {
    slug: 'recent-delivery-manhattan-gallery-reception',
    section: 'Recent deliveries', published: '2026-12-08',
    title: 'Recent Delivery: Manhattan Gallery Reception Glassware',
    desc: 'Recent deliveries to a Manhattan gallery: wine glasses, flutes, serving trays, tablecloths and a six-foot table, with notes for planning a reception.',
    h1: 'Recent Delivery: Glassware and a Table for Manhattan Gallery Receptions',
    ey: 'Recent deliveries · Manhattan',
    body: () =>
      `<p class="lead">Gallery receptions are mostly about glassware, a place to set things down and clean linens. Here is what a recent run of deliveries to a Manhattan gallery included, and how to plan the same kind of evening.</p>` +
      `<h2>Recent deliveries: what went to the gallery</h2><p>Since early 2025 we have made a series of deliveries to a Manhattan gallery. The orders were small and specific: wine glasses, champagne flutes, serving trays, tablecloths, and on one date a six-foot table.</p>` +
      `<h2>Why these pieces suit a gallery</h2><p>A reception in an art space is a standing event. Guests hold a glass, walk the room and stop at the work, so the room needs few tables and plenty of glassware. Flutes cover a toast, wine glasses cover the pour, and a single long table gives the bar or the food a home that stays out of the way of the walls.</p>` +
      `<h2>Planning a gallery reception in NYC</h2><p>Start with the guest count and the pour. See the <a href="/rentals/glassware/flute-glass-7-oz.html">7 oz flute</a> and the <a href="/glassware-rental-nyc.html">glassware rentals</a> for the sizes we carry, and add <a href="/linen-rentals.html">linens</a> for any table. If the show needs more wall space, <a href="/gallery-walls-manhattan.html">gallery wall panels in Manhattan</a> are 4′ wide and 7′ tall. Send the date, address, delivery and pickup windows and any freight elevator rules to <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a>.</p>` +
      `<p><em>Related:</em> <a href="/party-rentals-manhattan.html">Party rentals in Manhattan</a> · <a href="/gala-fundraiser-event-rentals.html">Gala and fundraiser rentals</a> · <a href="/event-rentals-nyc.html">Event rentals NYC</a></p>`
  },
  {
    slug: 'recent-delivery-bayonne-holiday-party',
    section: 'Recent deliveries', published: '2026-12-08',
    title: 'Recent Delivery: Bayonne, NJ Holiday Party Rentals | ZNC',
    desc: 'A recent holiday party in Bayonne, NJ: two round tables, 14 folding chairs and an electric warming cabinet, delivered the day before and picked up after.',
    h1: 'Recent Delivery: Round Tables, Chairs and a Warming Cabinet for a Bayonne Holiday Party',
    ey: 'Recent deliveries · Bayonne, NJ',
    body: () =>
      `<p class="lead">Not every holiday party needs a truck full of furniture. This one, in Bayonne, New Jersey, needed seating for a group of about 14 and a way to keep the food warm.</p>` +
      `<h2>Recent deliveries: what went to Bayonne</h2><p>For a holiday party in late November we delivered a 4 ft round table, a 5 ft round table, 14 white folding chairs and an electric warming cabinet. The pieces arrived the day before the party and were picked up the day after.</p>` +
      `<h2>How the numbers work</h2><p>A 48″ round seats 6 and a 60″ round seats 8 to 10, so two tables and 14 chairs fit a group of about 14 comfortably. The <a href="/rentals/kitchen-equipment/warming-electric-cabinet.html">warming electric cabinet</a> lets a host cook ahead and serve when everyone sits down, which is useful for a home party where the kitchen is small.</p>` +
      `<h2>Planning a holiday party in New Jersey</h2><p>Divide your headcount by the seats per table, then match one <a href="/rentals/chairs-barstools/white-folding-chair.html">folding chair</a> to each guest. Add <a href="/linen-rentals.html">linens</a> to cover the tables and check <a href="/catering-equipment-rental.html">catering equipment</a> if you are serving a hot meal. Send the date, town, headcount and delivery and pickup windows to <a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a>.</p>` +
      `<p><em>Related:</em> <a href="/holiday-party-rentals.html">Holiday party rentals</a> · <a href="/table-rental.html">Table rental</a> · <a href="/event-rentals-new-jersey.html">Event rentals in New Jersey</a></p>`
  },
  {
    slug: 'recent-delivery-brooklyn-school-event-tables',
    section: 'Recent deliveries', published: '2026-12-08',
    title: 'Recent Delivery: Tables for a Brooklyn School Event | ZNC',
    desc: 'A recent delivery of 45 rectangular tables to a school in Brooklyn, with notes on counting tables and planning access for a large order.',
    h1: 'Recent Delivery: 45 Rectangular Tables for a Brooklyn School Event',
    ey: 'Recent deliveries · Brooklyn',
    body: () =>
      `<p class="lead">Large table orders are mostly a logistics problem. Here is what a recent delivery of 45 rectangular tables to a school in Brooklyn involved, and what to settle before you place a similar order.</p>` +
      `<h2>Recent deliveries: what went to Brooklyn</h2><p>In October 2026 we delivered 45 rectangular tables to a school in Brooklyn for an event. The order was a single delivery of one table type, which keeps counting and loading simple.</p>` +
      `<h2>Planning a large table order</h2><p>Count the tables you need, then confirm how they reach the room. <a href="/rentals/tables/rectangular-tables.html">Rectangular tables</a> come in multiple sizes and exact dimensions are confirmed with your quote, so tell us the room layout or the table length you want. For a seated meal, add <a href="/rentals/chairs-barstools/">chairs</a> and <a href="/linen-rentals.html">linens</a> to the same quote.</p>` +
      `<h2>Logistics for a campus or school delivery</h2><p>Ask the building where the delivery can park, whether there is a loading dock or freight elevator, which doors are wide enough for a long table, and when the room is free. Put those details in your request along with the delivery and pickup windows. For other Brooklyn events, see <a href="/party-rentals-brooklyn.html">party rentals in Brooklyn</a> and <a href="/table-chair-rentals-brooklyn.html">Brooklyn table and chair rentals</a>.</p>` +
      `<p><em>Related:</em> <a href="/table-rental.html">Table rental</a> · <a href="/event-rentals-nyc.html">Event rentals NYC</a> · <a href="/employee-appreciation-company-event-rentals.html">Company event rentals</a></p>`
  }
];

function banned(html, file) {
  const checks = [/\bshowroom\b/i, /\bwalkthrough\b/i, /\btours?\b/i, /\binstall/i, /\bprice/i, /\$/, /from Wayne,\s*NJ/i, /www\.zncsolutions/i, /47 Monterey/i, /\bpipe and drape\b/i, /\bflorist/i, /\bbackdrop\b/i, /"priceRange"|"openingHours"|"aggregateRating"/];
  const hit = checks.find(re => re.test(html.replace(/<footer[\s\S]*?<\/footer>/, '')));
  if (hit) throw new Error(file + ' banned: ' + hit);
}
function page({ url, title, desc, crumbs, ld, main }) {
  if (title.length > 60) throw new Error(url + ' title ' + title.length);
  if (desc.length > 160) throw new Error(url + ' desc ' + desc.length);
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) }, ...ld];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE + url}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0d4a34"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE + url}"><meta property="og:type" content="${url === '/blog/' ? 'website' : 'article'}"><link rel="stylesheet" href="/site.css"><script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script></head><body>` +
    HEADER + `<main><div class="w"><nav aria-label="Breadcrumb"><ol class="bc">${crumbs.map(([n, u], i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ol></nav></div>${main}${cta}</main>` +
    `${FOOTER_HTML}<a class="callbar" href="tel:${TEL}">${PHONE}</a><script src="/app.js"></script></body></html>\n`;
}
const write = (file, html) => { banned(html, file); fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true }); fs.writeFileSync(path.join(ROOT, file), navify(html)); console.log('wrote', file); };

for (const P of POSTS) {
  const url = `/blog/${P.slug}.html`;
  write(`blog/${P.slug}.html`, page({
    url, title: P.title, desc: P.desc, crumbs: [['Home', '/'], [P.section || 'Planning guides', P.section ? '/blog/#recent-deliveries' : '/blog/'], [P.h1, url]],
    ld: [{ '@type': 'Article', headline: P.h1, description: P.desc, url: SITE + url, mainEntityOfPage: SITE + url, datePublished: P.published || PUBLISHED, dateModified: LASTMOD, image: ARTICLE_IMAGE, author: { '@type': 'Organization', name: 'ZNC Solutions', url: SITE + '/' }, publisher: { '@id': SITE + '/#business' } }],
    main: `<section class="hero"><div class="w"><div class="ey">${P.ey}</div><h1>${esc(P.h1)}</h1></div></section><section class="feature"><div class="w">${P.body()}</div></section>`
  }));
}
write('blog/index.html', page({
  url: '/blog/', title: 'Event Planning Guides for NYC & NJ | ZNC Solutions',
  desc: 'Planning guides from ZNC Solutions for NYC and New Jersey events: gallery wall layouts, event rental checklists and what to send for a quote.',
  crumbs: [['Home', '/'], ['Planning guides', '/blog/']],
  ld: [{ '@type': 'Blog', name: 'ZNC Solutions planning guides', url: SITE + '/blog/', publisher: { '@id': SITE + '/#business' }, blogPost: POSTS.map(P => ({ '@type': 'BlogPosting', headline: P.h1, url: SITE + `/blog/${P.slug}.html`, datePublished: P.published || PUBLISHED })) }],
  main: `<section class="hero"><div class="w"><div class="ey">Planning guides</div><h1>Event Planning Guides for NYC and New Jersey</h1><p>Practical notes for planners, galleries and hosts booking event rentals in New York City, New Jersey and Connecticut.</p></div></section>` +
    POSTS.filter(P => !P.section).map(P => `<section class="feature"><div class="w"><h2><a href="/blog/${P.slug}.html">${esc(P.h1)}</a></h2><p>${esc(P.desc)}</p><p><a class="btn btn-o" href="/blog/${P.slug}.html">Read the guide</a></p></div></section>`).join('') +
    `<section class="feature" id="recent-deliveries"><div class="w"><h2>Recent deliveries</h2><p>Short notes on recent jobs across NYC and New Jersey, with the pieces that went out and how to plan something similar.</p></div></section>` +
    POSTS.filter(P => P.section).map(P => `<section class="feature"><div class="w"><h3><a href="/blog/${P.slug}.html">${esc(P.h1)}</a></h3><p>${esc(P.desc)}</p><p><a class="btn btn-o" href="/blog/${P.slug}.html">Read more</a></p></div></section>`).join('')
}));

/* sitemap: add or refresh the blog URLs (before the rentals block) */
{
  const f = path.join(ROOT, 'sitemap.xml'); let s = fs.readFileSync(f, 'utf8');
  for (const u of ['/blog/', ...POSTS.filter(P => !P.previewOnly).map(P => `/blog/${P.slug}.html`)]) {
    const loc = `<url><loc>${SITE + u}</loc><lastmod>`;
    const i = s.indexOf(loc);
    if (i >= 0) s = s.slice(0, i + loc.length) + LASTMOD + s.slice(i + loc.length + 10);
    else s = s.replace(/(<url><loc>[^<]*\/rentals\/<\/loc>)/, `<url><loc>${SITE + u}</loc><lastmod>${LASTMOD}</lastmod></url>$1`);
  }
  fs.writeFileSync(f, s);
}

/* Jan 1, 2027: restore the NYC party-planning guide card, new pages and sitemap entries (pack items 34–38). */
import { applyPackJan1 } from './apply-pack-jan1.mjs';
applyPackJan1();
