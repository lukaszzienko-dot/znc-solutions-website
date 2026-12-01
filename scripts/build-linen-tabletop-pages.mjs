#!/usr/bin/env node
/* Generates the strengthened linen and tabletop/glassware landings.
   Unique body copy lives in this file. Run from the repo root:
     LASTMOD=YYYY-MM-DD node scripts/build-linen-tabletop-pages.mjs
   then  node scripts/build-items.mjs  (footer/nav, item lists, sitemap refresh).
   tabletop-glassware-rentals.html keeps <!--items--> and <!--kwlinks--> markers for build-items.mjs.
   Linens are not a catalog category on main, so this page uses ZNC event and table photos
   already on the site (no stock, no generated images, no unpublished linen-sizes listings). */
import fs from 'fs';
import path from 'path';
import { FOOTER_HTML, navify, deliverify, quoteFormHtml, planningCluster } from './site-chrome.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://zncsolutions.com';
const LASTMOD = process.env.LASTMOD || new Date().toISOString().slice(0, 10);
const PHONE = '917-536-1245';
const TEL = '+19175361245';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const BUSINESS = {
  '@type': 'LocalBusiness',
  '@id': SITE + '/#business',
  name: 'ZNC Solutions',
  url: SITE + '/',
  telephone: '+1-917-536-1245',
  email: 'info@zncsolutions.com',
  address: { '@type': 'PostalAddress', addressLocality: 'Wayne', addressRegion: 'NJ', addressCountry: 'US' },
  areaServed: [
    { '@type': 'City', name: 'New York City' },
    { '@type': 'AdministrativeArea', name: 'North New Jersey' },
    { '@type': 'State', name: 'Connecticut' },
    { '@type': 'State', name: 'New York' },
    { '@type': 'State', name: 'New Jersey' }
  ]
};

const HEADER = `<header><div class="w"><nav><a class="brand" href="/">ZNC SOLUTIONS</a><div class="nav"><a href="/rentals/">Rentals</a><a href="/wall-panels.html">Wall Panels</a><a href="/testimonials">Testimonials</a><a class="btn" href="/contact.html">Quote</a></div></nav></div></header>`;
const callBtns = `<a class="btn" href="/contact.html">Request a Quote</a> <a class="btn btn-o" href="tel:${TEL}" data-track="call_click">Call ${PHONE}</a>`;
const linkify = a => esc(a)
  .replaceAll('917-536-1245', `<a href="tel:${TEL}" data-track="call_click">917-536-1245</a>`)
  .replaceAll('info@zncsolutions.com', '<a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a>');
const section = (h2, html) => `<section class="feature"><div class="w"><h2>${h2}</h2>${html}</div></section>`;
const faqBlock = (heading, faqs) => `<section class="feature faq"><div class="w"><h2>${esc(heading)}</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${linkify(a)}</p>`).join('')}</div></section>`;
const contactBlock = (h2, locPh, needsPh) => `<section id="contact" class="contact"><div class="w cg"><div><h2>${esc(h2)}</h2><p><a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a><br><a href="tel:${TEL}">${PHONE}</a></p><p>Delivery across NYC, NJ &amp; CT</p><p><a class="btn" href="tel:${TEL}" data-track="call_click">Call ${PHONE}</a></p></div>${quoteFormHtml(locPh, needsPh)}</div></section>`;

const wix = (hash, slug, w = 800) => `https://static.wixstatic.com/media/e06c28_${hash}/v1/fit/w_${w},h_${w},q_80/${slug}.webp`;
const figure = (src, alt, w = 800, h = 800, eager = false) =>
  `<figure><img src="${src}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}></figure>`;

function head(P, ld, ogImage) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(P.title)}</title><meta name="description" content="${esc(P.desc)}"><link rel="canonical" href="${SITE + '/' + P.file}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0d4a34"><meta property="og:title" content="${esc(P.title)}"><meta property="og:description" content="${esc(P.desc)}"><meta property="og:url" content="${SITE + '/' + P.file}"><meta property="og:type" content="website"><meta property="og:image" content="${ogImage}"><link rel="stylesheet" href="/site.css"><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head><body>`;
}

function visibleText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<form[\s\S]*?<\/form>/gi, ' ')
    .replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

const PAGES = [
  {
    file: 'linen-rentals.html',
    crumb: 'Linen Rentals',
    title: 'Linen Rentals | Cotton Tablecloths & Napkins | ZNC',
    desc: 'Cotton linen rentals for NYC, NJ and CT: tablecloths and napkins from the ZNC swatch library, quoted with your tables. Call 917-536-1245.',
    h1: 'Cotton Linen Rentals',
    ey: 'Tablecloths · Napkins · Swatch library',
    intro: 'Cotton tablecloths and napkins, plus other textures from the linen swatch library, quoted to fit the tables you are renting for events in New York City, New Jersey and Connecticut. Call 917-536-1245.',
    locPh: 'Town, venue or neighborhood',
    needsPh: 'Table sizes and counts, color direction, napkins, date',
    formH2: 'Tell us about the linens.',
    faqH2: 'Cotton linen rentals: frequently asked questions',
    faqs: [
      ['Do you rent cotton linens?', 'Yes. Cotton tablecloths and napkins are quoted from the linen swatch library, along with other textures. Share a color direction and your table plan with the quote request.'],
      ['How do I choose linen colors?', 'Pick colors and textures from the linen swatch library and include them in your quote request.'],
      ['Do you quote linens with tables?', 'Yes. Linens are quoted alongside the tables and chairs so everything is confirmed together.'],
      ['Can a bar screen match my linens?', 'Yes. The custom fabric bar screen can be made in any tablecloth fabric.'],
      ['How do I get a linen quote?', 'Call 917-536-1245, email info@zncsolutions.com, or use the quote form with your date, venue, guest count and table sizes.']
    ],
    heroSrc: wix('bbba71eec96f4bec842418a79189b67e~mv2.jpg', 'znc-party-rentals', 1000),
    heroAlt: 'A ZNC Solutions party rental setting where table linens are quoted with the furniture',
    body() {
      const grid = `<div class="phgrid">` +
        figure(wix('bbba71eec96f4bec842418a79189b67e~mv2.jpg', 'znc-party-rentals'), 'ZNC Solutions event rental setting with furniture that linens are quoted to complement') +
        figure(wix('d6749b4108704a2995da600ac34cd104~mv2.png', 'farmhouse-table'), 'Farmhouse table from the ZNC catalog, one of the table shapes cotton linens are quoted to fit') +
        figure(wix('d2bb76065b2241e6b32cb365107f0a0f~mv2.png', 'round-cocktail-tables'), 'Round cocktail tables from the ZNC catalog, often dressed with linens at a standing reception') +
        `</div>`;
      return section('Cotton tablecloths and napkins from the swatch library',
        `<p>Linens set the color of a room before the first guest sits down. ZNC Solutions quotes cotton tablecloths and napkins, along with other textures in the linen swatch library, for parties, weddings, dinners and corporate events across New York City, New Jersey and Connecticut.</p>
<p>Tell us the table plan and a color direction. We match cloths to the 48″, 60″ and 72″ rounds, the 24″ and 30″ cocktail tables, and the rectangular and farmhouse tables in the catalog, then add dinner or cocktail napkins so the place setting reads as one order.</p>`) +
        `<section class="feature"><div class="w"><h2>From the ZNC catalog</h2><p>Individual tablecloth product photos are not yet listed as their own catalog items on this site. The photographs below are real ZNC rental pieces and event settings already used on the site, shown so you can see the tables linens are quoted to fit.</p>${grid}</div></section>` +
        section('Match linens to your tables',
          `<p>Linens are ordered against the tables on the same quote. A 60″ round that seats 8–10 needs a different cloth than a 30″ cocktail table or a long farmhouse table. Send how many of each table you are renting, and we quote the cloths and napkins to match. See <a href="/table-chair-rentals.html">table and chair rentals</a> for sizes and seating counts.</p>`) +
        section('Coordinate with chairs, glassware and the bar',
          `<p>Pick a linen color alongside the chair finish: Chiavari chairs come in white, gold, black, silver, transparent, natural wood and dark wood. Then add china, glassware and flatware from <a href="/tabletop-glassware-rentals.html">glassware and tabletop rentals</a>, or go deeper on drinking glasses with <a href="/glassware-rental-nyc.html">glassware rental NYC</a>.</p>
<p>A custom fabric bar screen can be made in any tablecloth fabric, with an optional logo, so a bar can match the linens. See <a href="/bar-rental.html">event bar rental</a> and <a href="/furniture-lounge-rentals.html">event furniture and lounge rentals</a>.</p>`) +
        section('Napkins, overlays and a color direction',
          `<p>Dinner napkins and smaller cocktail napkins finish the table. If you already have a color in mind — ivory, a deep tone, or something that matches a Chiavari finish — send a note or a photo of the room with the quote request. Overlays and other textures from the swatch library can sit over a cotton cloth when the table needs a second layer. We confirm what is available for your date before anything is reserved.</p>
<p>A small order is welcome: many hosts only need cloths for a cake table, a gift table and a few cocktail stations, and those can share a quote with a lounge grouping or an 8′ wooden bar.</p>`) +
        section('Where cotton linens are delivered',
          `<p>The same swatch library serves <a href="/event-rentals-nyc.html">event rentals in NYC</a>, <a href="/event-rentals-new-jersey.html">party rentals in New Jersey</a> and <a href="/event-rentals-wayne-nj.html">event rentals in Wayne, NJ</a>. For a buffet in the same room, add <a href="/chafer-rental.html">chafer rental</a> to the list. Delivery across NYC, NJ &amp; CT.</p>`) +
        planningCluster('/linen-rentals.html');
    }
  },
  {
    file: 'tabletop-glassware-rentals.html',
    crumb: 'Glassware and Tabletop Rentals',
    title: 'Glassware & Tabletop Rentals | China & Flatware | ZNC',
    desc: 'Glassware and tabletop rental for NYC, NJ and CT: wine and cocktail glasses, china, flatware and coffee service. Call 917-536-1245.',
    h1: 'Glassware and Tabletop Rentals',
    ey: 'Glasses · China · Flatware · Coffee',
    intro: 'Wine, champagne and cocktail glasses, china plates and bowls, flatware, coffee service and serving pieces for events in New York City, New Jersey and Connecticut. Call 917-536-1245.',
    locPh: 'Town, venue or neighborhood',
    needsPh: 'Drink menu, courses, guest count and date',
    formH2: 'Tell us about the tabletop.',
    faqH2: 'Glassware and tabletop rentals: frequently asked questions',
    faqs: [
      ['What glassware do you rent?', 'Red and white wine glasses in stemmed and stemless shapes, flutes, two coupe styles, a stemless martini glass, rocks and double rocks glasses, highball and shot glasses, plus pitchers, a carafe and a beverage dispenser.'],
      ['How is this page different from glassware rental NYC?', 'This page is the full place setting: glasses plus china, flatware, coffee service and serving pieces, delivered across NYC, NJ and CT. The glassware rental NYC page goes deeper on drinking glasses for city events. Both can go on one quote.'],
      ['How do I decide how many plates and glasses to rent?', 'Quantities depend on your menu, courses and drink types. Share your guest count and menu style and we confirm the counts.'],
      ['Do you rent flatware?', 'Yes. Gold Silverware, Eclipse Flatware and Square Flatware.'],
      ['Do you rent coffee service?', 'Yes. Coffee makers, a French press, samovar, tea pot, creamers, cups and saucers.'],
      ['How do I get a quote?', 'Call 917-536-1245, email info@zncsolutions.com, or use the quote form with your date, venue and guest count.']
    ],
    heroSrc: wix('258faaeeec0149f88be6afd5eed743bb~mv2.png', 'paris-coupe-glass-8-oz', 1000),
    heroAlt: 'Paris coupe glass, a glassware rental from ZNC Solutions for NYC, NJ and CT events',
    extraMarkers: '<!--items:start--><!--items:end--><!--kwlinks:start--><!--kwlinks:end-->',
    body() {
      const grid = `<div class="phgrid">` +
        figure(wix('258faaeeec0149f88be6afd5eed743bb~mv2.png', 'paris-coupe-glass-8-oz'), 'Paris coupe glass, 8 oz, a ZNC glassware rental') +
        figure(wix('d4e57279e78e413199099c1cedd166b3~mv2.png', 'red-wine-glass-16-oz'), 'Red wine glass, 16 oz, a ZNC glassware rental') +
        figure(wix('c6982658240b4792ae7447546ac0143d~mv2.png', 'flute-glass-7-oz'), 'Flute glass, 7 oz, a ZNC glassware rental') +
        figure(wix('def835c44a1841df9741534e79b76465~mv2.jpg', 'white-coupe-round-plate'), 'White coupe round plate, a ZNC china rental') +
        figure(wix('c1d71f2c0c2946c99f3ffe8889aaa359~mv2.png', 'gold-silverware'), 'Gold silverware, a ZNC flatware rental') +
        figure(wix('ae619608cbf44670830fcf2fb1887ee5~mv2.png', 'eclipse-flatware'), 'Eclipse flatware, a ZNC flatware rental') +
        `</div>`;
      return section('Glassware for bar service and the table',
        `<p>ZNC Solutions rents drinking glasses, china, flatware, coffee service and serving pieces for events in New York City, New Jersey and Connecticut. Start from the drink menu: a wine-and-champagne reception needs wine glasses and flutes or coupes; a full cocktail bar adds rocks and highball glasses, and a martini or coupe if drinks are served up. Water service at seated tables needs a glass at each place plus pitchers or carafes.</p>
<p>Guests often take a fresh glass for each drink, so plan extras beyond the headcount, especially for a long cocktail hour. Share the guest count, the length of the event and the drink menu, and we help settle the quantities on the quote. For a glasses-only list aimed at city events, see <a href="/glassware-rental-nyc.html">glassware rental NYC</a>.</p>
<p>Stemmed and stemless wine glasses, flutes, the Paris and Elegance coupes, a stemless martini glass, rocks and highball shapes and a shot glass cover most bar menus. Pitchers, a carafe and a beverage dispenser handle water and batched drinks. Capacity is listed on each glass in the catalog.</p>`) +
        `<section class="feature"><div class="w"><h2>From the ZNC catalog</h2>${grid}<p><a href="/rentals/glassware/">All glassware</a> · <a href="/rentals/china-tabletop/">China and tabletop</a> · <a href="/rentals/silverware/">Silverware</a></p></div></section>` +
        section('China and serving pieces',
          `<p>China includes tasting plates and bowls in many sizes — listed in inches on each item, such as the 4″ round ceramic white tasting plate — plus round and square plates and oval, angle and round platters. Serving pieces include trays, cake stands, risers, forks, spoons, tongs and ladles. Sizes are in each item name so you can plan a plated dinner or a buffet.</p>`) +
        section('Flatware, coffee and the rest of the place setting',
          `<p>Flatware comes in Gold Silverware, Eclipse Flatware and Square Flatware. Coffee makers in 30-cup and 100-cup sizes, a French press, a samovar, a tea pot, creamers, cups and saucers round out dessert or breakfast service. Browse the lists below, or add <a href="/linen-rentals.html">cotton linens</a> and <a href="/table-chair-rentals.html">tables and chairs</a> so the whole table arrives together.</p>`) +
        section('Buffets, bars and where we deliver',
          `<p>When the meal is served hot, add 8 qt <a href="/chafer-rental.html">chafing dishes</a> or the wider <a href="/catering-equipment-rental.html">catering equipment</a> line. A rented bar pairs with this glassware; see <a href="/bar-rental.html">event bar rental</a>.</p>
<p>The same catalog serves <a href="/event-rentals-nyc.html">event rentals in NYC</a>, <a href="/event-rentals-new-jersey.html">party rentals in New Jersey</a> and <a href="/event-rentals-wayne-nj.html">event rentals in Wayne, NJ</a>. Delivery across NYC, NJ &amp; CT.</p>`) +
        planningCluster('/tabletop-glassware-rentals.html');
    }
  }
];

for (const P of PAGES) {
  if (P.title.length > 60) throw new Error(P.file + ' title ' + P.title.length);
  if (P.desc.length < 120 || P.desc.length > 160) throw new Error(P.file + ' desc ' + P.desc.length);
  const URL = '/' + P.file;
  const body = P.body() + (P.extraMarkers || '');
  const mainInner = `<section class="hero kw-hero"><div class="w hg"><div><div class="ey kw-ey">${P.ey}</div><h1>${esc(P.h1)}</h1><p>${P.intro}</p><p>${callBtns}</p></div><div class="hero-pic"><img src="${P.heroSrc}" alt="${esc(P.heroAlt)}" width="1000" height="1000" fetchpriority="high"></div></div></section>` +
    body + faqBlock(P.faqH2, P.faqs) + contactBlock(P.formH2, P.locPh, P.needsPh);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      BUSINESS,
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: P.crumb, item: SITE + URL }
      ] },
      { '@type': 'WebPage', '@id': SITE + URL + '#webpage', url: SITE + URL, name: P.title, description: P.desc, isPartOf: { '@id': SITE + '/#business' } },
      { '@type': 'Service', '@id': SITE + URL + '#service', name: P.h1, url: SITE + URL, serviceType: [P.h1, P.crumb], provider: { '@id': SITE + '/#business' }, areaServed: BUSINESS.areaServed },
      { '@type': 'FAQPage', '@id': SITE + URL + '#faq', mainEntity: P.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ]
  };
  const html = head(P, ld, P.heroSrc.replace('/w_1000,h_1000,', '/w_1200,h_1200,').replace('.webp', '.jpg')) +
    HEADER + `<main>${mainInner}</main>` + `${FOOTER_HTML}<a class="callbar" href="tel:${TEL}">${PHONE}</a><script src="/app.js"></script></body></html>\n`;
  const words = visibleText(`<main>${mainInner}</main>`).split(/\s+/).filter(Boolean).length;
  if (words < 600) throw new Error(P.file + ' too thin: ' + words + ' words');
  const out = deliverify(navify(html), P.file);
  fs.writeFileSync(path.join(ROOT, P.file), out);
  console.log('wrote', P.file, 'title', P.title.length, 'desc', P.desc.length, 'words', words);
}

{
  const f = path.join(ROOT, 'sitemap.xml');
  let xml = fs.readFileSync(f, 'utf8');
  for (const page of PAGES) {
    const u = SITE + '/' + page.file;
    const entry = `<url><loc>${u}</loc><lastmod>${LASTMOD}</lastmod></url>`;
    const startTag = `<url><loc>${u}</loc><lastmod>`;
    const i = xml.indexOf(startTag);
    if (i >= 0) {
      const j = xml.indexOf('</url>', i);
      xml = xml.slice(0, i) + entry + xml.slice(j + 6);
    } else if (!xml.includes(`<loc>${u}</loc>`)) {
      xml = xml.replace(/(<url><loc>[^<]*\/rentals\/<\/loc>)/, entry + '$1');
    }
  }
  fs.writeFileSync(f, xml);
}
