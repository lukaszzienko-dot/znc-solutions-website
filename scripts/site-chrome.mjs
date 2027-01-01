/* Shared site footer with crawlable links to every landing page.
   Used by build-items.mjs and build-furniture-page.mjs; build-items.mjs also re-applies it to the hand-written root pages
   so the footer stays in sync. Edit the lists below, then rerun the generators. */
import fs from 'fs'; import path from 'path';

const PHONE = '917-536-1245', TEL = '+19175361245';
const GROUPS = [
  ['Rentals', [
    ['/rentals/', 'All rentals'], ['/table-chair-rentals.html', 'Table & chair rentals'], ['/furniture-lounge-rentals.html', 'Event furniture & lounge'],
    ['/linen-rentals.html', 'Linen rentals'], ['/rentals/bars/', 'Bar rentals'], ['/tabletop-glassware-rentals.html', 'Tabletop & glassware'],
    ['/kitchen-equipment-rentals.html', 'Kitchen equipment'], ['/glassware-rental-nyc.html', 'Glassware rental'], ['/catering-equipment-rental.html', 'Catering equipment'],
    ['/bar-rental.html', 'Bars & barware'], ['/chair-rental.html', 'Chair rental'], ['/table-rental.html', 'Table rental'], ['/corporate-event-lounge-rentals-nyc.html', 'Corporate event lounge'], ['/trade-show-wall-panel-rentals.html', 'Trade show wall panels'], ['/wall-panels-vs-pipe-and-drape.html', 'Wall panels vs pipe and drape'], ['/employee-appreciation-company-event-rentals.html', 'Company event rentals'], ['/gala-fundraiser-event-rentals.html', 'Gala & fundraiser rentals'], ['/wedding-rentals-nyc-nj.html', 'Wedding rentals NYC & NJ'], ['/wall-panels.html', 'Gallery wall panels'], ['/holiday-party-rentals.html', 'Holiday party & NYE rentals']]],
  ['New Jersey', [
    ['/event-rentals-new-jersey.html', 'New Jersey event rentals'], ['/party-rentals-bergen-county-nj.html', 'Bergen County'], ['/party-rentals-essex-county-newark-nj.html', 'Newark & Essex County'],
    ['/event-rentals-wayne-nj.html', 'Wayne'], ['/party-rentals-north-jersey.html', 'North Jersey'], ['/party-rentals-paterson.html', 'Paterson'],
    ['/party-rentals-montclair.html', 'Montclair'], ['/party-rentals-morristown.html', 'Morristown'], ['/party-rentals-hoboken.html', 'Hoboken'],
    ['/party-rentals-jersey-city.html', 'Jersey City']]],
  ['New York & Connecticut', [
    ['/party-rentals-nyc.html', 'Party rentals NYC'], ['/event-rentals-nyc.html', 'Event rentals NYC'],
    ['/party-rentals-manhattan.html', 'Manhattan'], ['/party-rentals-brooklyn.html', 'Brooklyn'],
    ['/party-rentals-queens.html', 'Queens'], ['/party-rentals-bronx.html', 'The Bronx'],
    ['/party-rentals-staten-island.html', 'Staten Island'],
    ['/table-chair-rentals-manhattan.html', 'Manhattan tables & chairs'], ['/table-chair-rentals-brooklyn.html', 'Brooklyn tables & chairs'],
    ['/party-rentals-stamford-ct.html', 'Stamford, CT'], ['/party-rentals-greenwich-ct.html', 'Greenwich, CT'], ['/tri-state-event-rentals.html', 'Tri-state overview']]],
  ['Gallery walls', [
    ['/wall-panels.html', 'Gallery wall rentals'], ['/gallery-walls-chelsea.html', 'Chelsea'], ['/gallery-walls-manhattan.html', 'Manhattan'],
    ['/gallery-walls-brooklyn.html', 'Brooklyn'], ['/gallery-walls-hoboken-jersey-city.html', 'Hoboken & Jersey City'], ['/portable-gallery-walls.html', 'Portable gallery walls'], ['/room-divider-partition-wall-rental-nyc.html', 'Room divider & partition wall NYC']]],
  ['Company', [['/about.html', 'About ZNC Solutions'], ['/testimonials', 'Testimonials'], ['/trade-accounts.html', 'Trade accounts'], ['/blog/', 'Planning guides'], ['/contact.html', 'Request a quote']]],
];
const esc = s => s.replace(/&/g, '&amp;');
const PINTEREST_URL = 'https://www.pinterest.com/lzienko/';
const PINTEREST_LINK = `<a href="${PINTEREST_URL}" rel="noopener" target="_blank" aria-label="ZNC Solutions on Pinterest">Pinterest</a>`;
export const FOOTER_HTML = `<footer><div class="w fnav"><div class="fcol"><strong>ZNC SOLUTIONS</strong><br>Party rentals<br>Delivery across NYC, NJ &amp; CT<br><a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a><br><a href="tel:${TEL}">${PHONE}</a><br>${PINTEREST_LINK}</div>` +
  GROUPS.map(([h, l]) => `<div class="fcol"><p class="fh">${esc(h)}</p><ul>${l.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul></div>`).join('') +
  `</div><div class="w fcopy">© <span id="year"></span> ZNC Solutions · Wayne, NJ</div></footer>`;

/* Homepage footer: same New Jersey and New York & Connecticut location columns as the inner pages (footer only; no location
   section in the homepage body). The homepage footer links the blog as "Blog" in the Company column (Dec 12, 2026); inner pages use "Planning guides". */
const HOME_GROUPS = GROUPS.filter(([h]) => ['Rentals', 'New Jersey', 'New York & Connecticut', 'Company'].includes(h)).map(([h, l]) => [h, l.map(([u, x]) => u === '/blog/' ? [u, 'Blog'] : [u, x])]);
export const HOME_FOOTER_HTML = `<footer><div class="w fnav"><div class="fcol"><strong>ZNC SOLUTIONS</strong><br>Party rentals, gallery walls and event equipment<br><a href="mailto:info@zncsolutions.com">info@zncsolutions.com</a><br><a href="tel:${TEL}">${PHONE}</a><br>${PINTEREST_LINK}</div>` +
  HOME_GROUPS.map(([h, l]) => `<div class="fcol"><p class="fh">${esc(h)}</p><ul>${l.map(([u, t]) => `<li><a href="${u}">${esc(t)}</a></li>`).join('')}</ul></div>`).join('') +
  `</div><div class="w fcopy">© <span id="year"></span> ZNC Solutions</div></footer>`;


/* Standard quote form (same FormSubmit fields + event type and guests). Keeps each page's own location/needs placeholders.
   Only name, email and phone are required, as before. The wall-panel booking form (#np) is left as is. Idempotent. */
const EVENT_TYPES = ['Holiday party / NYE', 'Birthday or private party', 'Wedding or engagement', 'Corporate or office event', 'Gallery, art show or exhibit', 'Other'];
export function quoteFormHtml(locPh, needsPh) {
  const fld = (lab, inner, full) => `<label class="fld${full ? ' full' : ''}"><span>${lab}</span>${inner}</label>`;
  return `<form id="quoteForm" class="form qf" data-qf="2">` +
    fld('Name', `<input id="n" name="name" autocomplete="name" placeholder="Your name" required>`) +
    fld('Email', `<input id="e" name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com" required>`) +
    fld('Phone', `<input id="p" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Best number to reach you" required>`) +
    fld('Event date <em>(optional)</em>', `<input id="d" name="date" type="date">`) +
    fld('Event type <em>(optional)</em>', `<select id="t" name="event_type"><option value="">Choose one</option>${EVENT_TYPES.map(t => `<option>${t}</option>`).join('')}</select>`) +
    fld('Guest count <em>(optional)</em>', `<input id="g" name="guests" inputmode="numeric" placeholder="e.g. 60 or 50-80">`) +
    fld('Delivery town or venue <em>(optional)</em>', `<input id="l" name="location" autocomplete="address-level2" placeholder="${locPh}">`, true) +
    fld('What do you need? <em>(optional)</em>', `<textarea id="x" name="needs" placeholder="${needsPh}"></textarea>`, true) +
    `<button type="submit">Send Quote Request</button><p id="formStatus" class="form-status" role="status" aria-live="polite">We will email and call you back.</p></form>`;
}
export function formify(html) {
  return html.replace(/<form id="?quoteForm"?[\s\S]*?<\/form>/, m => {
    if (/id="?np"?[\s>]/.test(m) || /data-qf="2"/.test(m)) return m;
    const ph = re => { const r = m.match(re); return r ? r[1].replace(/^"|"$/g, '') : ''; };
    const loc = ph(/id="?l"?[^>]*?placeholder=("[^"]*"|[^\s>]+)/) || 'Town, venue or neighborhood';
    const needs = ph(/<textarea[^>]*?placeholder=("[^"]*"|[^\s>]+)/) || 'Items, quantities and anything we should know';
    return quoteFormHtml(loc, needs);
  });
}


/* ---------- Seasonal look (holiday 2026) ----------
   ONE switch: set SEASONAL = false and rerun the generators (build-keyword-pages, build-items, build-testimonials, build-furniture-page)
   to strip everything: <html class="seasonal">, the Santa hat + sleigh SVGs in the logo, the reindeer nav separators, the Holiday ribbon under the header and /seasonal.js.
   All seasonal CSS in site.css is scoped to html.seasonal, so it goes inert on its own. */
export const SEASONAL = true;
const S_HAT = `<svg class="s-hat" aria-hidden="true" focusable="false" viewBox="0 0 40 32" width="28" height="22"><path d="M5 25C9 12 18 3 31 6c-4 3-5 9-4 17z" fill="#c8102e"/><path d="M27 23c-1-6 0-12 4-17 3 2 4 6 3 10" fill="#a50d26"/><rect x="2" y="22" width="29" height="7" rx="3.5" fill="#fff" stroke="#e3e3e3"/><circle cx="34" cy="17" r="4" fill="#fff" stroke="#e3e3e3"/></svg>`;
/* Santa + sleigh + five reindeer (lead one with a red nose), flat SVG in the site palette. viewBox 210x42. */
const DEER = (x, y, nose) => `<g transform="translate(${x} ${y})"><ellipse cx="15" cy="20" rx="10" ry="4.6"/><path d="M21 18 26 9h4l-3 3-2 7z"/><ellipse cx="28" cy="10" rx="3.6" ry="2.4"/><path d="M26 8l-2-5m1 2h-3m6 3 1-5m.5 2 2-1M8 22l-6 4m9-2 -2 6m9-6 5 4m2-3 6 1" fill="none" stroke="#0d4a34" stroke-width="1.5" stroke-linecap="round"/>${nose ? '<circle cx="31.6" cy="10.4" r="2" fill="#c8102e"/>' : ''}</g>`;
const SLEIGH_SVG = cls => `<svg class="${cls}" aria-hidden="true" focusable="false" viewBox="0 0 210 42" width="250" height="50"><path d="M42 21 Q110 26 192 13" stroke="#e2b33c" stroke-width="1.3" fill="none"/><g fill="#0d4a34">${DEER(50, 4)}${DEER(80, 2)}${DEER(110, 3)}${DEER(140, 1)}${DEER(170, 0, 1)}</g><circle cx="20" cy="15" r="6.5" fill="#c8102e"/><circle cx="24" cy="8" r="3.2" fill="#f2c7a5"/><circle cx="25" cy="11" r="2.6" fill="#fff"/><path d="M20.5 7q3-7 8-3.5l-1.5 2z" fill="#c8102e"/><circle cx="29" cy="4" r="1.3" fill="#fff"/><path d="M28 14l8-3 1 6-6 1z" fill="#8a5a2b"/><path d="M4 18h30q7 0 9-8h3q-1 15-14 16H8q-4 0-4-4z" fill="#c8102e"/><path d="M4 21h37" stroke="#e2b33c" stroke-width="1.6"/><path d="M2 33h36q6 0 8-5M11 26v7M31 26v7" stroke="#e2b33c" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
const S_SLEIGH = SLEIGH_SVG('s-sleigh');
const S_SLEIGH_HERO = SLEIGH_SVG('s-sleigh s-sleigh-hero');
const S_SEP = `<svg class="s-sep" aria-hidden="true" focusable="false" viewBox="0 0 36 32" width="15" height="13"><g fill="#0d4a34"><ellipse cx="15" cy="20" rx="10" ry="4.5"/><path d="M21 18 26 9h4l-3 3-2 7z"/><ellipse cx="28" cy="10" rx="3.6" ry="2.4"/><path d="M26 8l-2-5m1 2h-3m6 3 1-5m.5 2 2-1M9 23l-3 6m6-6 1 6m5-6-2 6m5-7 4 5" fill="none" stroke="#0d4a34" stroke-width="1.8" stroke-linecap="round"/></g><circle cx="31.6" cy="10.4" r="2.2" fill="#c8102e"/></svg>`;
const S_RIBBON = `<a class="s-ribbon" href="/holiday-party-rentals.html"><span class="s-star" aria-hidden="true">✦</span> Holiday Party &amp; NYE Rentals <span aria-hidden="true">→</span></a>`;
export function seasonify(html) {
  html = html.replace(/<a class="s-ribbon"[^>]*>[\s\S]*?<\/a>/g, '').replace(/<svg class="s-(?:hat|sleigh|sep)[^"]*"[\s\S]*?<\/svg>/g, '')
    .replace(/<script src="\/seasonal\.js" defer><\/script>/g, '').replace(/<html lang="?en"?(?: class="seasonal")?>/, '<html lang="en">');
  if (!SEASONAL) return html;
  html = html.replace('<html lang="en">', '<html lang="en" class="seasonal">');
  html = html.replace(/(<a class="?brand"? href="?\/"?>)/, '$1' + S_HAT);
  /* Santa's sleigh right after the logo text; tiny reindeer separators between Rentals · Wall Panels · Contact. */
  html = html.replace(/(<a class="?brand"? href="?\/"?>[\s\S]*?)(<\/a>)/, '$1' + S_SLEIGH + '$2');
  /* Homepage only, phones/tablets: a big sleigh flies across the top of the hero photo (shown by CSS at <=900px only). */
  if (/<link rel="?canonical"? href="?https:\/\/zncsolutions\.com\/"?>/.test(html)) html = html.replace(/(<div class="?hero-pic"?>)/, '$1' + S_SLEIGH_HERO);
  html = html.replace(/<div class="?nav"?>[\s\S]*?<\/div>/, nav => nav.replace(/(<a href="?[^">]*"?>(?:Rentals|Wall Panels)<\/a>)(?=<a href="?[^">]*"?>(?:Wall Panels|Contact)<\/a>)/g, '$1' + S_SEP));
  html = html.replace('</header>', '</header>' + S_RIBBON);
  return html.replace('</body>', '<script src="/seasonal.js" defer></script></body>');
}

/* Header nav: Testimonials link + a prominent "Call" link (desktop), and the sticky mobile call bar. Idempotent. */
const NAV_CALL = `<a class="nav-call" href="tel:${TEL}" data-track="call_click">Call ${PHONE}</a>`;
const CALLBAR = `<a class="callbar" href="tel:${TEL}" data-track="call_click">Call ${PHONE}</a>`;
/* Mobile sticky "Get a Quote" button beside the call bar (CSS shows it on phones only). */
const QUOTEBAR = `<a class="quotebar" href="/contact.html" data-track="quote_click">Get a Quote</a>`;
/* Social share image: first ZNC photo on the page (Wix media), resized to 1200px JPG; falls back to the homepage photo. */
const OG_DEFAULT = 'bbba71eec96f4bec842418a79189b67e~mv2.jpg';
function ogify(html) {
  if (/og:image/.test(html)) return html;
  const body = html.slice(Math.max(0, html.indexOf('<main')));
  const m = body.match(/static\.wixstatic\.com\/media\/e06c28_([0-9a-f]+~mv2\.(?:jpe?g|png))/);
  const url = `https://static.wixstatic.com/media/e06c28_${m ? m[1] : OG_DEFAULT}/v1/fit/w_1200,h_1200,q_80/zncsolutions.jpg`;
  return html.replace('</head>', `<meta property="og:image" content="${url}"></head>`);
}
export function navify(html) {
  html = html.replace(/<div class="?nav"?>([\s\S]*?)<\/div>/, (m, inner) => {
    let out = inner;
    if (!out.includes('href="/testimonials"') && !out.includes('href=/testimonials')) {
      const link = '<a href="/testimonials">Testimonials</a>'; const i = out.search(/<a class="?btn/);
      out = i < 0 ? out + link : out.slice(0, i) + link + out.slice(i);
    }
    if (!out.includes('nav-call')) { const i = out.search(/<a class="?btn/); out = i < 0 ? out + NAV_CALL : out.slice(0, i) + NAV_CALL + out.slice(i); }
    return m.replace(inner, out);
  });
  html = html.replace(/<a class="?callbar"?[^>]*>[^<]*<\/a>/, CALLBAR);
  if (!html.includes('class="callbar"')) html = html.replace(/(<script src="?\/app\.js"?>|<\/body>)/, m => CALLBAR + m);
  /* Pages with their own quote form (#contact) scroll to it; others go to /contact.html. */
  const QB = /id="?contact"?[\s>]/.test(html) ? QUOTEBAR.replace('href="/contact.html"', 'href="#contact"') : QUOTEBAR;
  html = html.replace(/<a class="quotebar"[^>]*>[^<]*<\/a>/, '');
  html = html.replace(CALLBAR, CALLBAR + QB);
  return mobilebarify(schemify(telify(speedify(seasonify(ogify(formify(html)))))));
}

/* Slim bottom contact bar for non-home pages, shown at <=560px by site.css. Idempotent. */
function mobilebarify(html) {
  html = html.replace(/<div id="znc-mobile-bar" class="znc-mobile-bar">[\s\S]*?<\/div>/g, '');
  if (/<link rel="?canonical"? href="?https:\/\/zncsolutions\.com\/"?>/.test(html)) return html;
  const href = /id="?quoteForm"?[\s>]/.test(html) ? '#quoteForm' : '/contact.html#quoteForm';
  const bar = '<div id="znc-mobile-bar" class="znc-mobile-bar">' +
    '<a class="znc-mb-call" href="tel:' + TEL + '" data-track="call">Call</a>' +
    '<a class="znc-mb-quote" href="' + href + '" data-track="quote">Get a Quote</a></div>';
  const i = html.lastIndexOf('</footer>');
  if (i >= 0) return html.slice(0, i + 9) + bar + html.slice(i + 9);
  return html.replace('</body>', () => bar + '</body>');
}

/* Sitewide performance hints: defer catalog/app scripts, preconnect Wix when a page still loads Wix images. Idempotent. */
export function speedify(html) {
  html = html.replace(/<script src="(\/(?:catalog|app)\.js)"(?![^>]*defer)><\/script>/g, '<script src="$1" defer><\/script>');
  html = html.replace(/<script src=(\/(?:catalog|app)\.js)>/g, '<script src="$1" defer>');
  if (/<(?:img|source)\b[^>]*static\.wixstatic\.com/.test(html) && !/rel="?preconnect"? href="?https:\/\/static\.wixstatic\.com/.test(html)) {
    html = html.replace(/<link rel="?stylesheet"? href="?\/site\.css"?>/, '<link rel="preconnect" href="https://static.wixstatic.com"><link rel="stylesheet" href="/site.css">');
  }
  return html;
}

/* Honest delivery line below the hero (never inside it) on the homepage and key rental pages. No setup claim, no prices. */
export const DELIVERY_PAGES = ['index.html', 'table-chair-rentals.html', 'furniture-lounge-rentals.html', 'linen-rentals.html', 'tabletop-glassware-rentals.html',
  'kitchen-equipment-rentals.html', 'wall-panels.html', 'party-rentals-nyc.html', 'event-rentals-nyc.html', 'glassware-rental-nyc.html', 'catering-equipment-rental.html', 'bar-rental.html',
  'chair-rental.html', 'trade-accounts.html', 'tri-state-event-rentals.html',
  'party-rentals-manhattan.html', 'party-rentals-brooklyn.html', 'party-rentals-queens.html', 'party-rentals-bronx.html', 'party-rentals-staten-island.html'];
const STRIP = `<div class="dstrip"><div class="w">Delivery and pickup across NY, NJ and CT · <a href="tel:${TEL}" data-track="call_click">Call ${PHONE}</a> · <a href="#contact">Request a quote</a></div></div>`;
export function deliverify(html, file) {
  if (!DELIVERY_PAGES.includes(file) || html.includes('class="dstrip"')) return html;
  const strip = html.includes('id="contact"') || html.includes('id=contact') ? STRIP : STRIP.replace('href="#contact"', 'href="/contact.html"');
  const mi = html.indexOf('<main'); const si = html.indexOf('</section>', mi < 0 ? 0 : mi);
  if (si < 0) return html;
  return html.slice(0, si + 10) + strip + html.slice(si + 10);
}

/* Replace the <footer>…</footer> block in every root-level .html file (idempotent). */
export function applyFooters(root) {
  const out = [];
  for (const f of fs.readdirSync(root)) {
    if (!f.endsWith('.html')) continue;
    const p = path.join(root, f); const s = fs.readFileSync(p, 'utf8');
    const foot = f === 'index.html' ? HOME_FOOTER_HTML : FOOTER_HTML;
    let n = /<footer[\s>]/.test(s) ? s.replace(/<footer[\s\S]*?<\/footer>/, () => foot) : s.replace(/(<a class="?callbar|<script src="?\/app\.js|<\/body>)/, m => foot + m);
    n = schemify(telify(deliverify(navify(n), f)), f);
    if (n !== s) { fs.writeFileSync(p, n); out.push(f); }
  }
  return out;
}

/* ---------- Technical consistency passes (no visible copy changes) ---------- */
/* 1) Tap-to-call: wrap already-visible "917-536-1245" text (outside any link, button, form field, script or style) in a tel: link. Idempotent. */
export function telify(html) {
  const hi = html.indexOf('</head>'); if (hi < 0) return html;
  const head = html.slice(0, hi), rest = html.slice(hi);
  let out = '', depth = { a: 0, skip: 0 };
  const SKIP = /^(script|style|textarea|option|button|label|title|noscript)$/i;
  for (const tok of rest.split(/(<[^>]+>)/)) {
    if (tok.startsWith('<') && tok.endsWith('>')) {
      const m = tok.match(/^<(\/?)([a-zA-Z0-9]+)/);
      if (m) {
        const closing = m[1] === '/', name = m[2].toLowerCase();
        if (name === 'a') depth.a += closing ? -1 : 1;
        else if (SKIP.test(name)) depth.skip += closing ? -1 : 1;
      }
      out += tok; continue;
    }
    out += (depth.a > 0 || depth.skip > 0) ? tok : tok.replace(/917-536-1245/g, `<a href="tel:${TEL}" data-track="call_click">${PHONE}</a>`);
  }
  return head + out;
}

/* 2) One LocalBusiness identity everywhere: same @id, name, url, email, telephone, address (Wayne, NJ only, no street) and the NY/NJ/CT service area.
   Pages that already declare a LocalBusiness are normalized; the main service/info pages that had none get the shared node. */
const SITE = 'https://zncsolutions.com';
const LB_BASE = () => ({ '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': `${SITE}/#business`, name: 'ZNC Solutions', url: `${SITE}/`, email: 'info@zncsolutions.com', telephone: '+1-917-536-1245',
  address: { '@type': 'PostalAddress', addressLocality: 'Wayne', addressRegion: 'NJ', addressCountry: 'US' } });
const STATES = ['New York', 'New Jersey', 'Connecticut'];
const LB_PAGES = new Set(['about.html', 'table-chair-rentals.html', 'linen-rentals.html', 'tabletop-glassware-rentals.html', 'kitchen-equipment-rentals.html', 'tri-state-event-rentals.html', 'testimonials.html']);
function normLB(n) {
  const b = LB_BASE(); const o = { ...n };
  o['@id'] = b['@id']; o.name = b.name; o.url = b.url; o.email = b.email; o.telephone = b.telephone; o.address = b.address;
  const as = Array.isArray(o.areaServed) ? o.areaServed.slice() : (o.areaServed ? [o.areaServed] : []);
  const has = s => as.some(x => (typeof x === 'string' ? x : x && x.name) === s);
  for (const s of STATES) if (!has(s)) as.push({ '@type': 'State', name: s });
  o.areaServed = as; return o;
}
export function schemify(html, file) {
  let found = false;
  html = html.replace(/<script type="?application\/ld\+json"?>([\s\S]*?)<\/script>/g, (m, json) => {
    if (!/"@type":\s*"LocalBusiness"/.test(json)) return m;
    let d; try { d = JSON.parse(json); } catch { return m; }
    const fix = n => (n && n['@type'] === 'LocalBusiness') ? normLB(n) : n;
    const nd = Array.isArray(d) ? d.map(fix) : d['@graph'] ? { ...d, '@graph': d['@graph'].map(fix) } : fix(d);
    found = true;
    if (JSON.stringify(nd) === JSON.stringify(d)) return m;
    return m.replace(json, JSON.stringify(nd));
  });
  if (!found && file && LB_PAGES.has(file) && !/"@type":\s*"LocalBusiness"/.test(html)) {
    const node = normLB(LB_BASE());
    html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(node)}</script></head>`);
  }
  return html;
}
