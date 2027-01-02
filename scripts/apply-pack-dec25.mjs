/* Re-applies the Dec 25 implementation-pack insertions after a generator rewrites a page.
   Idempotent: an insertion is skipped when its text is already on the page.
   Two location pages are regenerated without a later "Popular ..." block, so those
   insertions use a fallback anchor that sits at the same place in the generated page. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applyPackDec31 } from './apply-pack-dec31.mjs';
import { applyPackJan1 } from './apply-pack-jan1.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/pack-dec25-ops.json'), 'utf8'));

const FALLBACK = {
  'event-rentals-nyc.html': [{
    textIncludes: 'Buffets and coffee service for NYC events',
    before: 'nd <a href="/gallery-walls-brooklyn.html">Brooklyn',
    after: '</a>.</p></div></section><section class="feature"><div class="w"><h2>How NYC event load-ins usually work',
  }],
  'party-rentals-north-jersey.html': [{
    textIncludes: 'North Jersey parties by occasion',
    before: '</div></section><section class="feature',
    after: ' faq"><div class="w"><h2>FAQ — Party Rentals North Jersey',
  }],
};

function insertAt(s, before, after, text, file) {
  const anchor = before + after;
  const n = s.split(anchor).length - 1;
  if (n !== 1) return null;
  const at = s.indexOf(anchor) + before.length;
  return s.slice(0, at) + text + s.slice(at);
}

function applyPackDec25(files) {
  const names = files || Object.keys(OPS);
  for (const file of names) {
    const list = OPS[file];
    if (!list) continue;
    const p = path.join(ROOT, file);
    let s = fs.readFileSync(p, 'utf8');
    let changed = false;
    for (const op of list) {
      if (s.includes(op.text) || (op.present && s.includes(op.present))) continue;
      let next = insertAt(s, op.before, op.after, op.text, file);
      if (next == null) {
        const fb = (FALLBACK[file] || []).find(f => op.text.includes(f.textIncludes));
        if (fb) next = insertAt(s, fb.before, fb.after, op.text, file);
      }
      if (next == null) throw new Error(file + ': pack anchor missing for ' + JSON.stringify((op.before + op.after).slice(0, 90)));
      s = next;
      changed = true;
    }
    if (changed) {
      fs.writeFileSync(p, s);
      console.log('pack-dec25: restored', file);
    }
  }
  const morristown = path.join(ROOT, 'party-rentals-morristown.html');
  let m = fs.readFileSync(morristown, 'utf8');
  const oldTitle = '<title>Party Rentals Morristown NJ | Tables, Chairs &amp; Linens</title>';
  const newTitle = '<title>Party Rentals Morristown &amp; Morris County NJ | ZNC</title>';
  if (m.includes(oldTitle)) {
    m = m.replace(oldTitle, newTitle);
    fs.writeFileSync(morristown, m);
    console.log('pack-dec25: restored party-rentals-morristown.html title');
  }
}

export function applyPack(files) {
  applyPackDec25(files);
  applyPackDec31(files);
  applyPackJan1();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) applyPack();
