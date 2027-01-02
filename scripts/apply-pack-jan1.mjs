/* Applies Marketer pack items 34–38 and 40–47 (Jan 1, 2027): new NYC party-planning guide, birthday page,
   stage page upgrade, table & chair depth, internal links, blog card, llms.txt and sitemap.
   Idempotent: safe to run directly or after a generator rewrites a page. Never touches index.html. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { navify } from './site-chrome.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/pack-jan1-ops.json'), 'utf8'));
const SITE = 'https://zncsolutions.com';
const LASTMOD = '2027-01-01';
const NEW_PAGES = {
  'blog/how-to-plan-party-rentals-for-an-nyc-party.html': 'scripts/jan1-pages/how-to-plan-party-rentals-for-an-nyc-party.html',
  'birthday-party-rentals-nyc.html': 'scripts/jan1-pages/birthday-party-rentals-nyc.html',
};

export function applyPackJan1() {
  for (const [file, tpl] of Object.entries(NEW_PAGES)) {
    const p = path.join(ROOT, file);
    if (fs.existsSync(p)) continue;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, navify(fs.readFileSync(path.join(ROOT, tpl), 'utf8')));
    console.log('pack-jan1: created', file);
  }
  for (const [file, list] of Object.entries(OPS)) {
    const p = path.join(ROOT, file);
    const original = fs.readFileSync(p, 'utf8');
    let s = original;
    for (const op of list) {
      if (op.type === 'replace') {
        if (s.includes(op.old)) s = s.split(op.old).join(op.new);
        else if (!s.includes(op.new) && !(op.done && s.includes(op.done))) throw new Error(file + ': Jan 1 text missing: ' + op.old);
        continue;
      }
      if (s.includes(op.marker)) continue;
      const anchor = op.before + op.after;
      const n = s.split(anchor).length - 1;
      if (n !== 1) throw new Error(file + ': Jan 1 anchor count ' + n + ': ' + anchor);
      const at = s.indexOf(anchor) + op.before.length;
      s = s.slice(0, at) + op.text + s.slice(at);
    }
    if (s !== original) { fs.writeFileSync(p, s); console.log('pack-jan1: applied', file); }
  }
  /* sitemap */
  {
    const p = path.join(ROOT, 'sitemap.xml');
    const original = fs.readFileSync(p, 'utf8');
    let s = original;
    for (const u of ['/blog/how-to-plan-party-rentals-for-an-nyc-party.html', '/birthday-party-rentals-nyc.html']) {
      if (!s.includes('<loc>' + SITE + u + '</loc>')) s = s.replace('</urlset>', '<url><loc>' + SITE + u + '</loc><lastmod>' + LASTMOD + '</lastmod></url></urlset>');
    }
    for (const u of ['/rentals/event-equipment/portable-stage-unit-4-x4.html', '/table-chair-rentals.html', '/party-rentals-nyc.html', '/event-rentals-nyc.html', '/blog/', '/table-chair-rentals-brooklyn.html', '/contact.html', '/rentals/chairs-barstools/transparent-chiavari-chair.html', '/chair-rental.html', '/furniture-lounge-rentals.html', '/linen-rentals.html', '/party-rentals-brooklyn.html', '/party-rentals-queens.html', '/portable-gallery-walls.html', '/rentals/event-equipment/room-divider.html', '/rentals/gallery-walls/', '/rentals/gallery-walls/wall-panel-system.html', '/room-divider-partition-wall-rental-nyc.html', '/table-chair-rentals-manhattan.html', '/table-rental.html', '/trade-show-wall-panel-rentals.html', '/wall-panels.html', '/wedding-rentals-nyc-nj.html']) {
      const loc = '<url><loc>' + SITE + u + '</loc><lastmod>';
      const i = s.indexOf(loc);
      if (i < 0) throw new Error('sitemap missing ' + u);
      const cur = s.slice(i + loc.length, i + loc.length + 10);
      if (cur < LASTMOD) s = s.slice(0, i + loc.length) + LASTMOD + s.slice(i + loc.length + 10);
    }
    if (s !== original) { fs.writeFileSync(p, s); console.log('pack-jan1: sitemap updated'); }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) applyPackJan1();
