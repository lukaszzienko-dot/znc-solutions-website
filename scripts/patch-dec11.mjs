// Dec 11 preview: Stamford CT page (hand-edited HTML, not produced by a generator). Idempotent.
import fs from 'fs';
import { STAMFORD_LOUNGE, STAMFORD_FAQ } from './dec11-extra.mjs';
const f = 'party-rentals-stamford-ct.html';
let h = fs.readFileSync(f, 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const OLD_T = 'Party Rentals Stamford CT | Tables, Chairs &amp; Glassware';
const NEW_T = 'Lounge Furniture, Bar &amp; Party Rentals Stamford CT | ZNC'; // full "| ZNC Solutions" form is 65 chars, over the 60 limit
const NEW_D = 'Lounge furniture, bars and party rentals delivered to Stamford, CT: sofas, a chaise, a wooden bar, tables, chairs and 4×7 gallery walls. Call 917-536-1245.';
if (NEW_T.replace(/&amp;/g, '&').length > 60) throw new Error('title too long');
if (NEW_D.length > 160) throw new Error('desc too long ' + NEW_D.length);
if (!h.includes('Lounge furniture and bars for Stamford and Greenwich events')) {
  if (h.split(OLD_T).length !== 3) throw new Error('title occurrences');
  h = h.split(OLD_T).join(NEW_T);
  const OLD_D = 'Party rentals delivered to Stamford, CT: tables, Chiavari chairs, linens, bars, glassware and 4×7 gallery walls. Call 917-536-1245.';
  if (!h.includes(OLD_D)) throw new Error('desc');
  h = h.split(OLD_D).join(NEW_D);
  h = h.replace('Corporate cocktail setups', 'Corporate cocktail receptions');
  const marker = '<section class="feature faq">';
  if (h.split(marker).length !== 2) throw new Error('faq marker');
  h = h.replace(marker, STAMFORD_LOUNGE + marker);
  const i = h.indexOf(marker); const end = h.indexOf('</div></section>', i);
  h = h.slice(0, end) + `<h3>${esc(STAMFORD_FAQ[0])}</h3><p>${esc(STAMFORD_FAQ[1])}</p>` + h.slice(end);
  h = h.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (m, j) => {
    const ld = JSON.parse(j); const nodes = ld['@graph'] || [ld];
    const fq = nodes.find(n => n['@type'] === 'FAQPage'); if (!fq) throw new Error('no FAQPage');
    fq.mainEntity.push({ '@type': 'Question', name: STAMFORD_FAQ[0], acceptedAnswer: { '@type': 'Answer', text: STAMFORD_FAQ[1] } });
    return '<script type="application/ld+json">' + JSON.stringify(ld) + '</script>';
  });
  fs.writeFileSync(f, h);
}
console.log('stamford patched; title:', (h.match(/<title>(.*?)<\/title>/) || [])[1]);
