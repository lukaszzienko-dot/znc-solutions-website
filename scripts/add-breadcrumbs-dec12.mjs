// Adds BreadcrumbList JSON-LD to hand-edited landing/info pages that lacked it. Idempotent.
import fs from 'fs';
const B = 'https://zncsolutions.com/';
const WP = ['Wall Panel Rental', 'wall-panels.html'];
const TC = ['Table & Chair Rentals', 'table-chair-rentals.html'];
const TS = ['Tri-State Event Rentals', 'tri-state-event-rentals.html'];
const pages = {
  'about.html': [['About ZNC Solutions']],
  'wall-panels.html': [['Wall Panel Rental']],
  'gallery-walls-brooklyn.html': [WP, ['Gallery Wall Rentals Brooklyn']],
  'gallery-walls-chelsea.html': [WP, ['Gallery Wall Rentals Chelsea']],
  'gallery-walls-manhattan.html': [WP, ['Gallery Wall Rentals Manhattan']],
  'gallery-walls-hoboken-jersey-city.html': [WP, ['Gallery Wall Rentals Hoboken & Jersey City']],
  'table-chair-rentals.html': [['Table & Chair Rentals']],
  'table-chair-rentals-brooklyn.html': [TC, ['Table & Chair Rentals Brooklyn']],
  'table-chair-rentals-manhattan.html': [TC, ['Table & Chair Rentals Manhattan']],
  'kitchen-equipment-rentals.html': [['Kitchen Equipment Rentals']],
  'linen-rentals.html': [['Linen Rentals']],
  'tabletop-glassware-rentals.html': [['Tabletop & Glassware Rentals']],
  'tri-state-event-rentals.html': [['Tri-State Event Rentals']],
  'party-rentals-stamford-ct.html': [TS, ['Party Rentals Stamford, CT']],
  'party-rentals-greenwich-ct.html': [TS, ['Party Rentals Greenwich, CT']],
};
for (const [file, trail] of Object.entries(pages)) {
  let h = fs.readFileSync(file, 'utf8');
  if (h.includes('"BreadcrumbList"')) { console.log('skip', file); continue; }
  const items = [{ name: 'Home', url: B }, ...trail.map(([name, f]) => ({ name, url: B + (f || file) }))];
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })) };
  if (h.split('</head>').length !== 2) throw new Error('head ' + file);
  h = h.replace('</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script></head>`);
  fs.writeFileSync(file, h);
  console.log('added', file);
}
