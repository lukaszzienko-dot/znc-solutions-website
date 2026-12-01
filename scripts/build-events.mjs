#!/usr/bin/env node
/* Featured events section: /events/ index + a post template driven by scripts/events.json.
   Run from the repo root:  node scripts/build-events.mjs
   HARD RULES:
   - Do not publish any real client job until Lukasz approves that post directly.
   - Wall panel case studies stay held until that approval.
   - Leave the index with no posts, and keep /events/ out of the nav and sitemap
     until the first approved post exists.
   To add a job later, put an object in scripts/events.json like:
     {
       "slug": "short-url-name",
       "title": "Event title",
       "date": "2026-11-01",
       "venue": "Venue or space type only, no street address",
       "town": "Wayne, NJ",
       "summary": "Short description of the job.",
       "photos": [{ "src": "/path-or-wix-url", "alt": "Real ZNC photo description" }],
       "items": [{ "name": "8 qt chafing dish", "url": "/rentals/kitchen-equipment/chafing-dish-8-qt.html" }],
       "approved": true
     }
   Only posts with approved: true are written. */
import fs from 'fs';
import path from 'path';
import { FOOTER_HTML, navify } from './site-chrome.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SITE = 'https://zncsolutions.com';
const PHONE = '917-536-1245';
const TEL = '+19175361245';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/events.json'), 'utf8'));
const POSTS = (DATA.posts || []).filter(p => p && p.approved && p.slug && p.title);
const OUT = path.join(ROOT, 'events');
const HEADER = `<header><div class="w"><nav><a class="brand" href="/">ZNC SOLUTIONS</a><div class="nav"><a href="/rentals/">Rentals</a><a href="/wall-panels.html">Wall Panels</a><a href="/testimonials">Testimonials</a><a class="btn" href="/contact.html">Quote</a></div></nav></div></header>`;

function pageShell({ title, desc, canonical, robots, ogImage, body, ld }) {
  const robotsTag = robots ? `<meta name="robots" content="${esc(robots)}">` : '';
  const og = ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : '';
  const jsonld = ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : '';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}">${robotsTag}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><meta name="theme-color" content="#0d4a34"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}"><meta property="og:type" content="website">${og}<link rel="stylesheet" href="/site.css">${jsonld}</head><body>` +
    HEADER + `<main>${body}</main>` + `${FOOTER_HTML}<a class="callbar" href="tel:${TEL}">${PHONE}</a><script src="/app.js"></script></body></html>\n`;
  return navify(html);
}

function renderPost(p) {
  const url = `/events/${p.slug}.html`;
  const photos = (p.photos || []).map(ph => `<figure><img src="${esc(ph.src)}" alt="${esc(ph.alt || p.title)}" width="1000" height="750" loading="lazy" decoding="async"></figure>`).join('');
  const items = (p.items || []).length
    ? `<h2>Items used</h2><ul class="item-links">${p.items.map(it => `<li><a href="${esc(it.url)}">${esc(it.name)}</a></li>`).join('')}</ul>`
    : '';
  const loc = [p.venue, p.town].filter(Boolean).map(esc).join(' · ');
  const body = `<article class="ev-post"><div class="w"><nav aria-label="Breadcrumb"><ol class="bc"><li><a href="/">Home</a></li><li><a href="/events/">Featured events</a></li><li aria-current="page">${esc(p.title)}</li></ol></nav>` +
    `<header class="ev-head"><p class="ey">Featured event</p><h1>${esc(p.title)}</h1>` +
    `<p class="ev-meta">${p.date ? `<time datetime="${esc(p.date)}">${esc(p.date)}</time>` : ''}${loc ? ` · ${loc}` : ''}</p></header>` +
    (p.summary ? `<p class="lead">${esc(p.summary)}</p>` : '') +
    (photos ? `<div class="ev-gallery">${photos}</div>` : '') +
    items +
    `<p><a class="btn" href="/contact.html">Request a Quote</a> <a class="btn btn-o" href="tel:${TEL}">Call ${PHONE}</a></p>` +
    `<p>Delivery across NYC, NJ &amp; CT</p></div></article>`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'Featured events', item: SITE + '/events/' },
        { '@type': 'ListItem', position: 3, name: p.title, item: SITE + url }
      ] },
      { '@type': 'Article', headline: p.title, url: SITE + url, description: p.summary || p.title, datePublished: p.date || undefined, publisher: { '@type': 'Organization', name: 'ZNC Solutions', url: SITE + '/' } }
    ]
  };
  return { url, html: pageShell({ title: `${p.title} | Featured Events | ZNC`, desc: (p.summary || p.title).slice(0, 160), canonical: SITE + url, ogImage: p.photos && p.photos[0] && p.photos[0].src, body, ld }) };
}

fs.mkdirSync(OUT, { recursive: true });

if (POSTS.length === 0) {
  const body = `<section class="hero"><div class="w"><div class="ey">Coming later</div><h1>Featured Events</h1><p>This section is ready for real ZNC jobs: each approved event will get its own page with a photo gallery, the venue or town, and the rental pieces used, at a link venues and planners can share.</p><p>No events are listed yet. Client jobs, including wall panel case studies, stay off the site until they are approved for publication.</p><p><a class="btn" href="/contact.html">Request a Quote</a> <a class="btn btn-o" href="tel:${TEL}">Call ${PHONE}</a></p><p>Delivery across NYC, NJ &amp; CT</p></div></section>`;
  const html = pageShell({
    title: 'Featured Events | ZNC Solutions',
    desc: 'Featured events from ZNC Solutions will appear here once a real job is approved for publication. Request a quote at 917-536-1245.',
    canonical: SITE + '/events/',
    robots: 'noindex,nofollow',
    body
  });
  fs.writeFileSync(path.join(OUT, 'index.html'), html);
  console.log('wrote events/index.html (empty, noindex, not in sitemap or nav)');
} else {
  const cards = POSTS.map(p => {
    const href = `/events/${p.slug}.html`;
    const img = p.photos && p.photos[0] ? `<img src="${esc(p.photos[0].src)}" alt="${esc(p.photos[0].alt || p.title)}" width="800" height="600" loading="lazy">` : '';
    const loc = [p.venue, p.town].filter(Boolean).map(esc).join(' · ');
    return `<article class="ev-card"><a href="${href}">${img}<h2>${esc(p.title)}</h2></a><p class="ev-meta">${p.date ? esc(p.date) : ''}${loc ? ' · ' + loc : ''}</p>${p.summary ? `<p>${esc(p.summary)}</p>` : ''}</article>`;
  }).join('');
  const indexBody = `<section class="hero"><div class="w"><div class="ey">ZNC at work</div><h1>Featured Events</h1><p>Real jobs with a photo gallery, the venue or town, and the rental pieces used. Delivery across NYC, NJ &amp; CT.</p></div></section><section class="feature"><div class="w"><div class="ev-index">${cards}</div></div></section>`;
  fs.writeFileSync(path.join(OUT, 'index.html'), pageShell({
    title: 'Featured Events | ZNC Solutions',
    desc: 'Featured events from ZNC Solutions, with photos, venue or town, and the rental pieces used. Call 917-536-1245.',
    canonical: SITE + '/events/',
    body: indexBody
  }));
  for (const p of POSTS) {
    const out = renderPost(p);
    fs.writeFileSync(path.join(OUT, p.slug + '.html'), out.html);
    console.log('wrote', out.url);
  }
  console.log('wrote events/index.html with', POSTS.length, 'posts — add them to the sitemap and footer only after this count is above zero');
}
