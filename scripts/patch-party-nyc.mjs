// Preview-only: strengthen the hand-maintained party-rentals-nyc.html (not produced by build-nyc-pages).
// Idempotent: skips if the category section is already present.
import fs from 'node:fs';
import { HUB_SECTIONS, HUB_FAQS } from './nyc-hub-extra.mjs';
const f = 'party-rentals-nyc.html';
let h = fs.readFileSync(f, 'utf8');
if (!h.includes('Party rentals NYC by category')) {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const faqs = HUB_FAQS[f];
  const marker = '<section class="feature faq">';
  if (h.split(marker).length !== 2) throw new Error('faq marker');
  h = h.replace(marker, HUB_SECTIONS[f] + marker);
  // append visible FAQs just before the end of the faq section
  const i = h.indexOf(marker); const end = h.indexOf('</div></section>', i);
  h = h.slice(0, end) + faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('') + h.slice(end);
  // extend FAQPage JSON-LD
  h = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, j) => {
    const ld = JSON.parse(j);
    const nodes = ld['@graph'] || [ld];
    const fq = nodes.find(n => n['@type'] === 'FAQPage');
    if (!fq) return m;
    for (const [q, a] of faqs) fq.mainEntity.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } });
    return '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>';
  });
  fs.writeFileSync(f, h);
}
console.log('patched', f, 'FAQ q count in JSON-LD:', (h.match(/"@type":"Question"/g) || []).length, 'visible h3 in faq:', (h.split(marker_faq())[1] || '').split('<h3>').length - 1);
function marker_faq() { return '<section class="feature faq">'; }

import { applyPackDec31 } from './apply-pack-dec31.mjs';
applyPackDec31(["party-rentals-nyc.html"]);
