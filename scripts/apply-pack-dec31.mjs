/* Applies and restores Marketer pack items 30–33 (NYC core rental pages). Idempotent. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPS = JSON.parse(fs.readFileSync(path.join(ROOT, 'scripts/pack-dec31-ops.json'), 'utf8'));

export function applyPackDec31(files) {
  for (const file of files || Object.keys(OPS)) {
    const list = OPS[file];
    if (!list) continue;
    const p = path.join(ROOT, file);
    const original = fs.readFileSync(p, 'utf8');
    let s = original;
    for (const op of list) {
      if (op.type === 'replace') {
        if (s.includes(op.old)) s = s.split(op.old).join(op.new);
        else if (!s.includes(op.new) && !(op.done && s.includes(op.done))) throw new Error(file + ': Dec 31 text missing: ' + op.old);
        continue;
      }
      if (s.includes(op.marker)) continue;
      const anchor = op.before + op.after;
      const n = s.split(anchor).length - 1;
      if (n !== 1) throw new Error(file + ': Dec 31 anchor count ' + n + ': ' + anchor);
      const at = s.indexOf(anchor) + op.before.length;
      s = s.slice(0, at) + op.text + s.slice(at);
    }
    if (s !== original) {
      fs.writeFileSync(p, s);
      console.log('pack-dec31: applied', file);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) applyPackDec31();
