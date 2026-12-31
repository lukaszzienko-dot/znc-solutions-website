#!/usr/bin/env node
/* Generates the static rental pages from catalog.js.
   Run from the repo root:  node scripts/build-items.mjs
   Writes:  rentals/index.html, rentals/<category>/index.html, rentals/<category>/<slug>.html
   Updates: sitemap.xml (rentals entries), item lists on landing pages (between <!--items:...--> markers),
            homepage category links, and vercel.json redirects for old Wix /product-page/<slug> URLs
            listed in scripts/wix-product-slugs.txt that match an item slug. */
import fs from 'fs'; import path from 'path'; import vm from 'vm';
import { FOOTER_HTML, applyFooters, navify } from './site-chrome.mjs';
import { absUrl, imgSized, imgTag, preloadLink, assetHints, ITEM_SIZES, CARD_SIZES } from './img.mjs';
import { itemDetailHtml, catGuideHtml } from './item-copy.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://zncsolutions.com';
const LASTMOD = process.env.LASTMOD || new Date().toISOString().slice(0, 10);
const PHONE = '917-536-1245', TEL = '+19175361245';

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'catalog.js'), 'utf8'), ctx);
const CATS = ctx.window.__ZNC_CATS, Z = ctx.window.__ZNC;

/* Landing pages that get an item list, and the landing page each category links back to. */
const LANDINGS = {
  'table-chair-rentals.html': { title: 'Tables & chairs we rent', cats: ['chairs', 'tables'] },
  'kitchen-equipment-rentals.html': { title: 'Kitchen equipment we rent', cats: ['kitchen'] },
  'tabletop-glassware-rentals.html': { title: 'Tabletop, glassware & silverware we rent', cats: ['china', 'glass', 'silver'], extra: ['coffee', 'display'] },
};
const CAT_LANDING = { chairs: ['/table-chair-rentals.html', 'Table & Chair Rentals'], tables: ['/table-chair-rentals.html', 'Table & Chair Rentals'], kitchen: ['/kitchen-equipment-rentals.html', 'Kitchen Equipment Rentals'], china: ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], glass: ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], silver: ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], coffee: ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], display: ['/tabletop-glassware-rentals.html', 'Tabletop & Glassware Rentals'], walls: ['/wall-panels.html', 'Gallery Wall Panels'] };
/* Keyword landing pages (scripts/build-keyword-pages.mjs) linked from category pages and their related hand-written landings. */
const CAT_KEYWORD = { glass: ['/glassware-rental-nyc.html', 'Glassware Rental NYC'], barware: ['/bar-rental.html', 'Bar Rental'], bars: ['/bar-rental.html', 'Bar Rental'], chairs: ['/chair-rental.html', 'Chair Rental'], kitchen: ['/catering-equipment-rental.html', 'Catering Equipment Rental'], display: ['/catering-equipment-rental.html', 'Catering Equipment Rental'], coffee: ['/catering-equipment-rental.html', 'Catering Equipment Rental'], walls: ['/room-divider-partition-wall-rental-nyc.html', 'Room Divider & Partition Wall Rental NYC'] };
const LANDING_KEYWORD = { 'tabletop-glassware-rentals.html': [['/glassware-rental-nyc.html', 'Glassware Rental NYC', 'drinking glasses for bar and toast service'], ['/catering-equipment-rental.html', 'Catering Equipment Rental', 'chafers, buffet displays and coffee service']], 'table-chair-rentals.html': [['/chair-rental.html', 'Chair Rental', 'every chair and bar stool we rent, by event type']], 'kitchen-equipment-rentals.html': [['/catering-equipment-rental.html', 'Catering Equipment Rental', 'front-of-house chafers, buffet displays and coffee service'], ['/trade-accounts.html', 'Trade Accounts', 'for caterers who rent regularly']], 'furniture-lounge-rentals.html': [['/bar-rental.html', 'Bar Rental', 'bars, barware and bar stools'], ['/trade-accounts.html', 'Trade Accounts', 'for caterers, venues and galleries']], 'wall-panels.html': [['/room-divider-partition-wall-rental-nyc.html', 'Room Divider & Partition Wall Rental NYC', 'rigid 4′ × 7′ partition walls and temporary walls'], ['/trade-accounts.html', 'Trade Accounts', 'for galleries and venues that rent walls regularly']] };
const SPEC_LABELS = [['dimensions', 'Dimensions'], ['seats', 'Seating'], ['colors', 'Colors'], ['material', 'Material'], ['stackable', 'Stackable'], ['minOrder', 'Minimum order'], ['notes', 'Notes']];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const jsonld = o => JSON.stringify(o).replace(/</g, '\\u003c');
const specVal = (k, v) => k === 'stackable' ? (v === true ? 'Yes' : v === false ? 'No' : String(v)) : String(v);
const filledSpecs = it => SPEC_LABELS.filter(([k]) => it.specs && it.specs[k] !== undefined && it.specs[k] !== null && it.specs[k] !== '').map(([k, l]) => [l, specVal(k, it.specs[k])]);

/* Build item index */
const cats = CATS.filter(c => (Z[c.key] || []).length);
const ITEMS = [], BY_SLUG = {};
for (const c of cats) for (const it of Z[c.key]) {
  if (!it.slug) throw new Error('Missing slug: ' + it.name);
  if (BY_SLUG[it.slug]) throw new Error('Duplicate slug: ' + it.slug);
  const o = { ...it, cat: c, url: `/rentals/${c.slug}/${it.slug}.html` };
  BY_SLUG[it.slug] = o; if (!it.hidden) ITEMS.push(o);
}
for (const k of Object.keys(Z)) if (!cats.find(c => c.key === k) && Z[k].length) throw new Error('Category missing from __ZNC_CATS: ' + k);
const itemsOf = c => ITEMS.filter(i => i.cat === c);
const catTitle = c => c.title || `${c.label} Rentals`;
const pretty = t => String(t).replace(/(\d)\s*(?:''|")/g, '$1″').replace(/(\d)'/g, '$1′').replace(/\s+/g, ' ').trim();
const fullName = it => pretty(it.name + (it.variant ? ` (${it.variant})` : ''));

function titleFor(n) {
  for (const t of [`${n} Rental | ZNC Solutions NJ/NY`, `${n} Rental | ZNC Solutions`, `${n} Rental | ZNC`]) if (t.length <= 60) return t;
  return n.slice(0, 54).trim() + ' | ZNC';
}
function descFor(it) {
  // Preserve selection of the original description, then replace its phone call to action.
  return withoutMetaPhone(baseDescFor(it));
}
function withoutMetaPhone(d) {
  const suffix = ' Call ' + PHONE + '.';
  if (!d.endsWith(suffix)) return d;
  const base = d.slice(0, -suffix.length);
  const next = base + ' Request a quote.';
  return next.length < 120 ? base + ' Request a quote for your event.' : next;
}
function baseDescFor(it) {
  if (it.description) {
    const d = String(it.description).trim();
    const extra = ` Delivery across NYC, NJ & CT. Call ${PHONE}.`;
    if ((d + extra).length <= 160) return d + extra;
    if (d.length <= 160) return d;
    return d.slice(0, 157).trim() + '...';
  }
  const n = fullName(it);
  for (const d of [`Rent the ${n} for your event from ZNC Solutions. ${it.cat.label} rentals with delivery across NYC, NJ & CT. Call ${PHONE}.`,
    `Rent the ${n} from ZNC Solutions. ${it.cat.label} rentals for NYC, NJ & CT. Call ${PHONE}.`,
    `Rent the ${n} from ZNC Solutions. Delivery across NYC, NJ & CT. Call ${PHONE}.`,
    `Rent the ${n} from ZNC Solutions. Delivery across NYC, NJ & CT.`]) if (d.length <= 160) return d;
  return `Rent the ${n} from ZNC Solutions.`;
}

const HEADER = `<header><div class="w"><nav><a class="brand" href="/">ZNC SOLUTIONS</a><div class="nav"><a href="/rentals/">Rentals</a><a href="/wall-panels.html">Wall Panels</a><a href="/testimonials">Testimonials</a><a class="btn" href="/contact.html">Quote</a></div></nav></div></header>`;
const FOOTER = FOOTER_HTML + `<a class="callbar" href="tel:${TEL}">${PHONE}</a><script src="/app.js"></script>`;

function head({ title, desc, canonical, ogImage, ogType, ld, preload }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0d4a34"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}"><meta property="og:type" content="${ogType || 'website'}">${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : ''}${assetHints(preload)}<link rel="stylesheet" href="/site.css"><script type="application/ld+json">${jsonld(ld)}</script></head><body>`;
}
function crumbs(list) {
  const html = `<div class="w"><nav aria-label="Breadcrumb"><ol class="bc">${list.map(([n, u], i) => i === list.length - 1 ? `<li aria-current="page">${esc(n)}</li>` : `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ol></nav></div>`;
  const ld = { '@type': 'BreadcrumbList', itemListElement: list.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + u })) };
  return { html, ld };
}
function addBtn(it, cls) {
  return `<div class="ql-add${cls ? ' ' + cls : ''}"><input type="number" min="1" max="9999" value="1" data-ql-qty aria-label="Quantity for ${esc(fullName(it))}"><button type="button" class="ql-btn" data-ql-add data-ql-id="${esc(it.slug)}" data-ql-name="${esc(fullName(it))}" data-ql-cat="${esc(it.cat.label)}" data-ql-url="${it.url}">Add to quote</button></div>`;
}
function card(it, withAdd, opts = {}) {
  const sp = filledSpecs(it).filter(([l]) => l !== 'Notes').map(([, v]) => esc(v)).join('<br>');
  const photo = imgTag({ img: it.img, name: it.slug, alt: esc(it.alt || `${fullName(it)}, ${it.cat.label} rental from ZNC Solutions`), sizes: CARD_SIZES, widths: [400, 500], width: 500, height: 500, lazy: !opts.lcp, lcp: !!opts.lcp });
  return `<div class="p"><a class="p-link" href="${it.url}">${photo}<b>${esc(pretty(it.name))}</b></a>${sp ? `<span>${sp}</span>` : ''}${withAdd ? addBtn(it) : ''}<a class="p-more" href="${it.url}">View details</a></div>`;
}
const seeAll = list => `<details class="see-all"><summary>See all ${list.length} item${list.length === 1 ? '' : 's'}</summary><ul class="item-links">${list.map(it => `<li><a href="${it.url}">${esc(fullName(it))}</a></li>`).join('')}</ul></details>`;
/* Dec 27: item pages carry FAQPage JSON-LD that mirrors their visible "rental questions" section. */
const decodeEnt = t => t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const faqText = t => decodeEnt(t.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
function withItemFaq(html) {
  if (html.includes('"FAQPage"')) return html;
  const sec = html.match(/<section class="feature faq">([\s\S]*?)<\/section>/);
  if (!sec) return html;
  const pairs = [...sec[1].matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)];
  if (!pairs.length) return html;
  const faq = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: pairs.map(([, q, a]) => ({ '@type': 'Question', name: faqText(q), acceptedAnswer: { '@type': 'Answer', text: faqText(a) } })) };
  return html.replace('</head>', `<script type="application/ld+json">${jsonld(faq)}</script></head>`);
}
function write(rel, html) { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, navify(html)); }

/* Snapshot previous output so sitemap lastmod only moves for pages whose HTML actually changed. */
const OLD = {};
(function snap(dir) { if (!fs.existsSync(dir)) return; for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) snap(p); else if (e.name.endsWith('.html')) OLD['/' + path.relative(ROOT, p)] = fs.readFileSync(p, 'utf8'); } })(path.join(ROOT, 'rentals'));
for (const f of fs.readdirSync(ROOT)) if (f.endsWith('.html')) OLD['/' + f] = fs.readFileSync(path.join(ROOT, f), 'utf8');
const SM_OLD = {}; for (const m of fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>https:\/\/(?:www\.)?zncsolutions\.com([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod>/g)) SM_OLD[m[1]] = m[2];
const fileOf = u => u.endsWith('/') ? (u === '/' ? '/index.html' : u + 'index.html') : u;
const lastmodFor = u => { const f = path.join(ROOT, fileOf(u)); const prev = OLD[fileOf(u)]; return (prev !== undefined && fs.existsSync(f) && fs.readFileSync(f, 'utf8') === prev && SM_OLD[u]) ? SM_OLD[u] : LASTMOD; };

/* Clean previous output */
fs.rmSync(path.join(ROOT, 'rentals'), { recursive: true, force: true });
const urls = [];

/* Item pages */
for (const it of ITEMS) {
  const c = it.cat, n = fullName(it), peers = itemsOf(c), idx = peers.indexOf(it);
  const related = []; for (let k = 1; k < peers.length && related.length < 8; k++) related.push(peers[(idx + k) % peers.length]);
  const pairs = (it.pairsWith || []).map(s => BY_SLUG[s]).filter(p => p && !p.hidden);
  const bc = crumbs([['Home', '/'], ['Rentals', '/rentals/'], [c.label, `/rentals/${c.slug}/`], [n, it.url]]);
  const specs = filledSpecs(it);
  const photos = [it.img, ...(it.gallery || []).filter(g => g !== it.img)];
  const product = { '@type': 'Product', '@id': SITE + it.url + '#product', name: n, url: SITE + it.url, image: photos.map(p => absUrl(imgSized(p, 1000, it.slug))), description: it.description ? `${it.description} Delivery across NYC, NJ & CT.` : `${n} available to rent from ZNC Solutions for events across New York, New Jersey and Connecticut.`, brand: { '@type': 'Brand', name: 'ZNC Solutions' }, category: c.label };
  if (specs.length) product.additionalProperty = specs.map(([l, v]) => ({ '@type': 'PropertyValue', name: l, value: v }));
  const landing = CAT_LANDING[c.key];
  const title = titleFor(n), desc = descFor(it);
  const html = head({ title, desc, canonical: SITE + it.url, ogImage: absUrl(imgSized(it.img, 1000, it.slug)), ogType: 'product', ld: { '@context': 'https://schema.org', '@graph': [bc.ld, product] }, preload: preloadLink({ img: it.img, name: it.slug, sizes: ITEM_SIZES, widths: [400, 800, 1080], hrefWidth: 800 }) }) + HEADER +
    `<main>${bc.html}<section class="item"><div class="w item-g"><div class="item-media">${imgTag({ img: it.img, name: it.slug, alt: esc(it.alt || `${n} for rent from ZNC Solutions`), sizes: it.img.startsWith('/') ? undefined : ITEM_SIZES, widths: [400, 800, 1080], width: 800, height: 800, lcp: true, id: 'itemPhoto' })}` +
    (photos.some(p => p.startsWith('/')) ? `<p id="itemPhotoCap" class="small" style="margin:.3rem 0 0;color:#888;font-size:.75rem"></p>` : '') + (photos.length > 1 ? `<div class="thumbs">${photos.map((p, i) => `<button type="button" data-photo="${imgSized(p, 800, it.slug)}"${p.startsWith('/') ? ' data-cap="Styling concept" title="Styling concept"' : ''} aria-label="Show photo ${i + 1} of ${esc(n)}${p.startsWith('/') ? ' (styling concept)' : ''}"><img loading="lazy" decoding="async" width="160" height="160" src="${imgSized(p, 200, it.slug, 'webp')}" alt="${esc(n)} rental, photo ${i + 1} of ${photos.length}"></button>`).join('')}</div>` : '') +
    `</div><div class="item-info"><div class="ey">${esc(c.label)}</div><h1>${esc(pretty(it.name))}</h1>${it.variant ? `<p class="variant">${esc(it.variant)}</p>` : ''}<p class="lead">${esc(it.description || (c.key === 'walls' ? (c.short || c.blurb.split('. ')[0] + '.') : c.blurb))}</p>` +
    (specs.length ? `<dl class="spec-list">${specs.map(([l, v]) => `<dt>${esc(l)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>` : '') +
    `${addBtn(it, 'ql-add-lg')}` +
    `<p class="item-cta"><a class="btn" href="/contact.html">Request a quote</a> <a class="btn btn-o" href="tel:${TEL}">Call ${PHONE}</a></p>` +
    (it.slug === 'wall-panel-system' ? `<p class="item-cta wall-tools"><a class="btn" href="/wall-builder.html">Plan Your Wall Online</a> <a href="/wall-visualizer.html">See it in your space</a></p>` : '') +
    `<p class="small">Delivered across North Jersey, New York City and Connecticut.${landing ? ` See also <a href="${landing[0]}">${esc(landing[1])}</a>.` : ''}${it.slug === 'wall-panel-system' ? ` These rigid, freestanding panels work as an event wall or temporary exhibition wall, not as pressurized apartment walls. See also <a href="/room-divider-partition-wall-rental-nyc.html">Room Divider &amp; Partition Wall Rental NYC</a>. Looking for a fabric-covered screen? See the <a href="/rentals/event-equipment/room-divider.html">Room Divider</a>.` : ''}</p></div></div></section>` +
    itemDetailHtml(it, { fullName, peers, specs, landing }) +
    (pairs.length ? `<section class="related"><div class="w"><h2>Pairs well with</h2><div class="grid">${pairs.map(p => card(p, true)).join('')}</div></div></section>` : '') +
    (related.length ? `<section class="related"><div class="w"><h2>More ${esc(c.label)}</h2><div class="grid">${related.map(p => card(p, true)).join('')}</div><p><a class="btn btn-o" href="/rentals/${c.slug}/">View all ${esc(c.label)}</a></p></div></section>` : '') +
    `</main>` + FOOTER + `</body></html>\n`;
  write(it.url.slice(1), withItemFaq(html)); urls.push(it.url);
}

const WALL_STYLING = '<section class="feature wstyle"><div class="w"><h2>Real ZNC wall panels at events</h2><div class="wstyle-g wreal"><figure><img src="/assets/img/opt/fe3a504cd4644d88b0ecd0c3ee54a27b/800.webp" srcset="/assets/img/opt/fe3a504cd4644d88b0ecd0c3ee54a27b/400.webp 400w, /assets/img/opt/fe3a504cd4644d88b0ecd0c3ee54a27b/800.webp 800w, /assets/img/opt/fe3a504cd4644d88b0ecd0c3ee54a27b/1080.webp 1080w" sizes="(max-width:700px) 100vw, 25vw" alt="White 4x7 ZNC gallery wall panels delivered and placed behind lounge seating" width="800" height="800" loading="lazy" decoding="async" style="aspect-ratio:1;object-fit:cover"></figure><figure><img src="/assets/img/opt/fe2f6271d2474dd88315d9e3ce490e91/800.webp" srcset="/assets/img/opt/fe2f6271d2474dd88315d9e3ce490e91/400.webp 400w, /assets/img/opt/fe2f6271d2474dd88315d9e3ce490e91/800.webp 800w, /assets/img/opt/fe2f6271d2474dd88315d9e3ce490e91/1080.webp 1080w" sizes="(max-width:700px) 100vw, 25vw" alt="ZNC modular gallery wall panels joined into a freestanding wall" width="800" height="800" loading="lazy" decoding="async" style="aspect-ratio:1;object-fit:cover"></figure><figure><img src="/assets/img/opt/8a2059f55dec4eea82cc6e43ab48fc60/800.webp" srcset="/assets/img/opt/8a2059f55dec4eea82cc6e43ab48fc60/400.webp 400w, /assets/img/opt/8a2059f55dec4eea82cc6e43ab48fc60/800.webp 800w, /assets/img/opt/8a2059f55dec4eea82cc6e43ab48fc60/1080.webp 1080w" sizes="(max-width:700px) 100vw, 25vw" alt="ZNC gallery wall panels delivered at an event" width="800" height="800" loading="lazy" decoding="async" style="aspect-ratio:1;object-fit:cover"></figure><figure><img src="/assets/img/opt/43074cfa6677487b8115be11d9908bfa/800.webp" srcset="/assets/img/opt/43074cfa6677487b8115be11d9908bfa/400.webp 400w, /assets/img/opt/43074cfa6677487b8115be11d9908bfa/800.webp 800w, /assets/img/opt/43074cfa6677487b8115be11d9908bfa/1080.webp 1080w" sizes="(max-width:700px) 100vw, 25vw" alt="ZNC stationary gallery walls in an event space" width="800" height="800" loading="lazy" decoding="async" style="aspect-ratio:1;object-fit:cover"></figure></div><h2 style="margin-top:2rem">Wall panel styling ideas</h2><div class="wstyle-g"><figure><img src="/assets/img/wall-styling/gallery-run-800.webp" srcset="/assets/img/wall-styling/gallery-run-800.webp 800w, /assets/img/wall-styling/gallery-run.webp 1024w" sizes="(max-width:700px) 100vw, 33vw" alt="White 4x7 freestanding gallery wall panels joined in a straight run with returns, hung with three abstract artworks in a bright minimalist gallery" width="1024" height="768" loading="lazy" decoding="async"><figcaption>Styling concept</figcaption></figure><figure><img src="/assets/img/wall-styling/loft-braced-800.webp" srcset="/assets/img/wall-styling/loft-braced-800.webp 800w, /assets/img/wall-styling/loft-braced.webp 1024w" sizes="(max-width:700px) 100vw, 33vw" alt="White 4x7 freestanding gallery wall panels with braced return panels at both ends, hung with framed black-and-white photographs in a sunlit loft" width="1024" height="768" loading="lazy" decoding="async"><figcaption>Styling concept</figcaption></figure><figure><img src="/assets/img/wall-styling/lounge-backdrop-800.webp" srcset="/assets/img/wall-styling/lounge-backdrop-800.webp 800w, /assets/img/wall-styling/lounge-backdrop.webp 1024w" sizes="(max-width:700px) 100vw, 33vw" alt="White 4x7 freestanding wall panels in an L-shape with a large abstract canvas behind a lounge seating area" width="1024" height="768" loading="lazy" decoding="async"><figcaption>Styling concept</figcaption></figure></div></div></section><style>.wstyle-g{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-top:1rem}.wstyle-g figure{margin:0}.wstyle-g img{display:block;width:100%;height:auto;border-radius:12px}.wreal{grid-template-columns:repeat(4,1fr)}.wstyle-g figcaption{font-size:.75rem;color:#888;margin-top:.35rem}@media(max-width:700px){.wstyle-g{grid-template-columns:1fr}}</style>';
/* Category pages */
for (const c of cats) {
  const list = itemsOf(c); if (!list.length) continue;
  const u = `/rentals/${c.slug}/`;
  const bc = crumbs([['Home', '/'], ['Rentals', '/rentals/'], [c.label, u]]);
  const title = c.key === 'walls' ? 'Gallery Wall Rental NYC, NJ & CT | ZNC Solutions' : (t => t.length <= 60 ? t : `${catTitle(c)} | ZNC Solutions`)(`${catTitle(c)} in NYC, NJ & CT | ZNC`);
  const desc = c.key === 'walls' ? `Gallery wall rental NYC: rigid 4′ × 7′ event walls and temporary exhibition walls for events across NYC, NJ and CT. Request a quote.` : `${catTitle(c)} for events across NYC, NJ & CT: ${list.length} items to add to your quote list. Choose your rentals and request a quote online.`;
  const itemList = { '@type': 'ItemList', name: `${c.label} rentals`, numberOfItems: list.length, itemListElement: list.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: SITE + it.url, name: fullName(it) })) };
  const landing = CAT_LANDING[c.key];
  const html = head({ title, desc, canonical: SITE + u, ogImage: absUrl(imgSized(list[0].img, 1000, list[0].slug)), ld: { '@context': 'https://schema.org', '@graph': [bc.ld, itemList] }, preload: preloadLink({ img: list[0].img, name: list[0].slug, sizes: CARD_SIZES, widths: [400, 500], hrefWidth: 400 }) }) + HEADER +
    `<main>${bc.html}<section class="cat-head"><div class="w"><div class="ey">ZNC Rentals</div><h1>${esc(catTitle(c))}</h1><p class="lead">${esc(c.blurb)}</p><p class="price-note">Add items to your quote list, then send it.</p>${c.key === 'walls' ? `<p class="item-cta"><a class="btn" href="/wall-panels.html#book">Book wall panels</a> <a class="btn btn-o" href="/wall-panels.html">Wall panel rental details</a></p>` : ''}${landing || CAT_KEYWORD[c.key] ? `<p class="small">See also ${[landing, CAT_KEYWORD[c.key]].filter(Boolean).map(l => `<a href="${l[0]}">${esc(l[1])}</a>`).join(' and ')}.</p>` : ''}</div></section>` +
    `<section class="related"><div class="w"><div class="grid">${list.map((it, i) => card(it, true, { lcp: i < 2 })).join('')}</div>${seeAll(list)}</div></section>` + (c.key === 'walls' ? WALL_STYLING : '') + catGuideHtml(c) +
    `<section class="related"><div class="w"><h2>Other rental categories</h2><p class="cat-links">${cats.filter(o => o !== c && itemsOf(o).length).map(o => `<a href="/rentals/${o.slug}/">${esc(o.label)}</a>`).join('')}</p></div></section></main>` + FOOTER + `</body></html>\n`;
  write(u.slice(1) + 'index.html', html); urls.push(u);
}

/* Rentals index */
{
  const u = '/rentals/';
  const bc = crumbs([['Home', '/'], ['Rentals', u]]);
  const html = head({ title: 'Party Rental Catalog NYC | Tables, Chairs & Bars | ZNC', desc: `Browse ${ITEMS.length} party rental items for NYC, New Jersey and Connecticut: chairs, tables, lounge, bars, tabletop, kitchen gear and gallery walls. Request a quote.`, canonical: SITE + u, ld: { '@context': 'https://schema.org', '@graph': [bc.ld, { '@type': 'ItemList', name: 'Rental categories', itemListElement: cats.filter(c => itemsOf(c).length).map((c, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/rentals/${c.slug}/`, name: c.label })) }] } }) + HEADER +
    `<main>${bc.html}<section class="cat-head"><div class="w"><div class="ey">ZNC Rentals</div><h1>Party Rental Catalog for NYC</h1><p class="lead">Every item we rent, by category. Delivery across NYC, NJ &amp; CT.</p></div></section>` +
    cats.filter(c => itemsOf(c).length).map(c => `<section class="related"><div class="w"><h2><a href="/rentals/${c.slug}/">${esc(c.label)}</a></h2><div class="grid">${itemsOf(c).slice(0, 4).map((it, i) => card(it, false, { lcp: i < 2 && c === cats.filter(x => itemsOf(x).length)[0] })).join('')}</div>${seeAll(itemsOf(c))}<p><a class="btn btn-o" href="/rentals/${c.slug}/">View all ${esc(c.label)}</a></p></div></section>`).join('') +
    `</main>` + FOOTER + `</body></html>\n`;
  write('rentals/index.html', html); urls.push(u);
}

/* Replace content between markers in a file (adds the block before `before` if markers are missing). */
function inject(file, name, block, before) {
  const f = path.join(ROOT, file); let s = fs.readFileSync(f, 'utf8');
  const a = `<!--${name}:start-->`, b = `<!--${name}:end-->`, full = a + block + b;
  if (s.includes(a)) s = s.replace(new RegExp(a + '[\\s\\S]*?' + b), () => full);
  else { const i = s.indexOf(before); if (i < 0) throw new Error(`${file}: anchor ${before} not found`); s = s.slice(0, i) + full + s.slice(i); }
  fs.writeFileSync(f, s);
}
for (const [file, cfg] of Object.entries(LANDINGS)) {
  const block = `<section class="related item-index"><div class="w"><h2>${esc(cfg.title)}</h2>` +
    cfg.cats.map(k => cats.find(c => c.key === k)).filter(Boolean).map(c => `<h3><a href="/rentals/${c.slug}/">${esc(c.label)}</a></h3>${seeAll(itemsOf(c))}`).join('') +
    (cfg.extra ? `<p class="cat-links">${cfg.extra.map(k => cats.find(c => c.key === k)).filter(Boolean).map(c => `<a href="/rentals/${c.slug}/">${esc(c.label)}</a>`).join('')}</p>` : '') +
    `</div></section>`;
  inject(file, 'items', block, '</main>');
}
for (const [file, links] of Object.entries(LANDING_KEYWORD)) inject(file, 'kwlinks', `<section class="related"><div class="w"><h2>More ways to browse</h2><ul class="item-links">${links.map(([u, t, d]) => `<li><a href="${u}">${esc(t)}</a>: ${esc(d)}</li>`).join('')}</ul></div></section>`, '</main>');
inject('index.html', 'catlinks', `<p class="cat-links home-cat-links"><span>Browse by category:</span>${cats.filter(c => itemsOf(c).length).map(c => `<a href="/rentals/${c.slug}/">${esc(c.label)}</a>`).join('')}<a href="/rentals/">All rentals</a></p>`, '</section>\n\n<section class="feature faq">');

/* sitemap.xml: keep non-rentals entries (hand-maintained lastmod), refresh touched landings, replace rentals ones */
applyFooters(ROOT);
{
  const f = path.join(ROOT, 'sitemap.xml'); let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<url><loc>https:\/\/(?:www\.)?zncsolutions\.com\/rentals\/[^<]*<\/loc><lastmod>[^<]*<\/lastmod><\/url>/g, '');
  s = s.replace(/<url><loc>https:\/\/(?:www\.)?zncsolutions\.com([^<]*)<\/loc><lastmod>([^<]*)<\/lastmod><\/url>/g, (m, p, lm) => {
    const prev = OLD[fileOf(p)], cur = fs.existsSync(path.join(ROOT, fileOf(p))) ? fs.readFileSync(path.join(ROOT, fileOf(p)), 'utf8') : null;
    return (prev !== undefined && cur !== null && prev !== cur) ? `<url><loc>${SITE}${p}</loc><lastmod>${LASTMOD}</lastmod></url>` : m;
  });
  const add = urls.sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b)).map(u => `<url><loc>${SITE}${u}</loc><lastmod>${lastmodFor(u)}</lastmod></url>`).join('');
  s = s.replace('</urlset>', add + '</urlset>');
  fs.writeFileSync(f, s);
}

/* vercel.json: 301s from old Wix product URLs whose slug matches an item (manual aliases below). */
{
  const ALIAS = { 'white-chiavari-chair': 'white-chiavari-barstool', 'white-chiavari-chair-1': 'white-chiavari-chair', 'bar-kitcken-towel': 'bar-kitchen-towel', 'chome-ice-bucket': 'chrome-ice-bucket', 'white-icetub': 'white-ice-tub', 'rectangular-table': 'rectangular-tables', 'round-cocktail-table': 'round-cocktail-tables', 'swing-bottle': 'swing-bottle-34oz', 'pop-corn-machine': 'popcorn-machine', 'stainless-steel-bar-scoop': 'bar-scoop', 'copy-of-angle-platter-18-x12': 'angle-platter-18-x12', '72-round-foldingtable': 'round-folding-table', 'half-baker-rack-1': 'half-baker-rack', 'samovar': 'stainless-steel-samovar', 'silver-creamer': 'silver-creamer-20-oz', 'coupe-cup': 'coupe-coffee-cup', 'large-serving-bowl': 'large-serving-salad-bowl' };
  /* Old Wix slugs with no exact item: send to the closest item (same product, typo/size label) or its category page. */
  const TO_URL = { '0': '/rentals/', '0-1': '/rentals/', 'chiavari-chair': '/rentals/chairs-barstools/', 'couch': '/rentals/lounge-furniture/',
    'double-old-fashion-14-oz': '/rentals/glassware/double-old-fashioned-13-oz.html', 'french-press-64-oz': '/rentals/coffee-tea-service/',
    'glass-pitcher-32-oz': '/rentals/glassware/', 'oval-platter': '/rentals/china-tabletop/', 'round-elegance-tray-15': '/rentals/serving-display/',
    '14-round-wooden-tray': '/rentals/serving-display/' };
  const f = path.join(ROOT, 'vercel.json'); const v = JSON.parse(fs.readFileSync(f, 'utf8'));
  const wixFile = path.join(ROOT, 'scripts/wix-product-slugs.txt');
  const wix = fs.existsSync(wixFile) ? fs.readFileSync(wixFile, 'utf8').split(/\s+/).filter(Boolean) : [];
  v.redirects = (v.redirects || []).filter(r => !r.source.startsWith('/product-page/'));
  const seen = new Set(), unmatched = [];
  for (const w of wix) {
    const t = BY_SLUG[ALIAS[w] || w] || (TO_URL[w] ? { url: TO_URL[w] } : null);
    if (!t || t.hidden) { unmatched.push(w); continue; }
    if (seen.has(w)) continue; seen.add(w);
    v.redirects.push({ source: '/product-page/' + w, destination: t.url, statusCode: 301 });
  }
  /* Any other old /product-page/* URL goes to the catalog (was a homepage rewrite = soft 404). Must stay last. */
  v.redirects.push({ source: '/product-page/:path*', destination: '/rentals/', statusCode: 301 });
  v.rewrites = (v.rewrites || []).filter(r => !r.source.startsWith('/product-page/'));
  fs.writeFileSync(f, JSON.stringify(v, null, 1) + '\n');
  console.log(`wix redirects: ${seen.size}, unmatched: ${unmatched.length} (${unmatched.join(' ')})`);
}
console.log(`items: ${ITEMS.length}, categories: ${cats.filter(c => itemsOf(c).length).length}, urls: ${urls.length}`);

import { applyPack } from './apply-pack-dec25.mjs';
applyPack();
