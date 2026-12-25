/* Shared image URLs, srcset, preload and <picture> helpers.
   Prefers locally compressed WebP under assets/img/opt/ (see scripts/optimize-images.py)
   and falls back to the Wix CDN. Used by the page generators so a rebuild keeps the speed hints. */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MAN_PATH = path.join(ROOT, 'assets/img/opt/manifest.json');
const MAN = fs.existsSync(MAN_PATH) ? JSON.parse(fs.readFileSync(MAN_PATH, 'utf8')) : {};
export const WIX = 'https://static.wixstatic.com/media/';
/* og:image and JSON-LD need absolute URLs; local images are root-relative. */
export const absUrl = u => (u && u.startsWith('/') ? 'https://zncsolutions.com' + u : u);
export const HERO_SIZES = '(max-width:850px) 100vw, 50vw';
export const ITEM_SIZES = '(max-width:850px) 92vw, 560px';
export const CARD_SIZES = '(max-width:560px) 92vw, (max-width:850px) 45vw, 22vw';
export const HERO_WIDTHS = [640, 800, 1080, 1400];
export const ITEM_WIDTHS = [400, 800, 1080];
export const CARD_WIDTHS = [400, 500];

export function mediaHash(img) {
  if (!img || typeof img !== 'string' || img.startsWith('/')) return null;
  const m = img.match(/([a-f0-9]{32})/i);
  return m ? m[1].toLowerCase() : null;
}

export function optRec(img) {
  const h = mediaHash(img);
  if (h && MAN[h]) return MAN[h];
  if (img && MAN[img]) return MAN[img];
  return null;
}

export function wixFile(img) {
  if (!img) return img;
  if (img.startsWith('http') || img.startsWith('e06c28_')) return img;
  return 'e06c28_' + img;
}

export function wixSized(img, w, name, fmt, q) {
  const file = wixFile(img);
  const url = file.startsWith('http') ? file : WIX + file;
  const ext = fmt || 'webp';
  const slug = name || 'image';
  return `${url}/v1/fit/w_${w},h_${w},q_${q || 80}/${slug}.${ext}`;
}

export function pickSize(rec, w) {
  const sizes = rec.sizes || [];
  if (!sizes.length) return w;
  let pick = sizes[0];
  for (const s of sizes) {
    if (s >= w) return s;
    pick = s;
  }
  return pick;
}

export function optUrl(img, w, fmt) {
  const rec = optRec(img);
  if (!rec) return null;
  if (fmt === 'jpg' || fmt === 'jpeg') {
    if (!rec.jpeg) return null;
    return `/assets/img/opt/${rec.dir}/${rec.jpeg}.jpg`;
  }
  return `/assets/img/opt/${rec.dir}/${pickSize(rec, w)}.webp`;
}

/* Drop-in replacement for the old Wix-only imgSized() helpers. */
export function imgSized(img, w, name, fmt) {
  if (typeof img === 'string' && img.startsWith('/')) {
    return w <= 800 && img.endsWith('.webp') ? img.replace(/\.webp$/, '-800.webp') : img;
  }
  const wantJpg = fmt === 'jpg' || fmt === 'jpeg';
  const local = optUrl(img, w, wantJpg ? 'jpg' : 'webp');
  if (local) return local;
  return wixSized(img, w, name, fmt || 'webp');
}

export function srcsetFor(img, name, widths, fmt) {
  if (typeof img === 'string' && img.startsWith('/')) {
    if (img.endsWith('.webp')) {
      const base = img.replace(/-800\.webp$/, '.webp');
      const sm = base.replace(/\.webp$/, '-800.webp');
      return sm !== base ? `${sm} 800w, ${base} 1024w` : `${img} ${widths?.[0] || 800}w`;
    }
    return `${img} ${widths?.[0] || 800}w`;
  }
  const rec = optRec(img);
  if (rec) return rec.sizes.map(s => `/assets/img/opt/${rec.dir}/${s}.webp ${s}w`).join(', ');
  const ws = widths && widths.length ? widths : HERO_WIDTHS;
  return ws.map(w => `${wixSized(img, w, name, fmt || 'webp')} ${w}w`).join(', ');
}

export function preloadLink({ img, name, sizes, widths, hrefWidth }) {
  if (!img || img.startsWith('/')) return '';
  const ws = widths || HERO_WIDTHS;
  const href = imgSized(img, hrefWidth || 1080, name, 'webp');
  const ss = srcsetFor(img, name, ws);
  return `<link rel="preload" as="image" href="${href}" imagesrcset="${ss}" imagesizes="${sizes || HERO_SIZES}" fetchpriority="high">`;
}

export function assetHints(preload) {
  return `<link rel="preconnect" href="https://static.wixstatic.com">` + (preload || '');
}

function attrs(list) { return list.filter(Boolean).join(' '); }

export function imgTag({
  img, name, alt, sizes, widths, width, height, lazy, lcp, id, decoding, extra,
}) {
  const w = width || 800, h = height || 800;
  const dec = decoding || 'async';
  const ss = (typeof img === 'string' && img.startsWith('/'))
    ? (srcsetFor(img, name, widths) || '')
    : srcsetFor(img, name, widths || (lcp ? ITEM_WIDTHS : CARD_WIDTHS));
  const rec = optRec(img);
  const webpSrc = imgSized(img, lcp ? 800 : (w <= 500 ? 400 : 800), name, 'webp');
  const common = [
    id ? `id="${id}"` : '',
    `alt="${alt}"`,
    `width="${w}"`,
    `height="${h}"`,
    lcp ? 'fetchpriority="high"' : '',
    (lazy && !lcp) ? 'loading="lazy"' : '',
    `decoding="${dec}"`,
    extra || '',
  ];
  if (rec && rec.jpeg) {
    const jpg = `/assets/img/opt/${rec.dir}/${rec.jpeg}.jpg`;
    return `<picture><source type="image/webp" srcset="${ss}"${sizes ? ` sizes="${sizes}"` : ''}><img ${attrs([`src="${jpg}"`, ...common])}></picture>`;
  }
  return `<img ${attrs([`src="${webpSrc}"`, ss ? `srcset="${ss}"` : '', sizes ? `sizes="${sizes}"` : '', ...common])}>`;
}
