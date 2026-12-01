#!/usr/bin/env node
/**
 * Builds /quote-catalog.json from catalog.js for the quote-form item picker.
 * Re-run this after catalog.js changes: node scripts/build-quote-catalog.mjs
 *
 * Unavailable items: set `unavailable: true` (or `outOfStock: true`, or `inStock: false`)
 * on an item in catalog.js. This script copies that to quote-catalog.json as
 * `unavailable: true`. The form greys the tile out and disables Add
 * ("Currently unavailable"). Items can also be flagged directly in
 * quote-catalog.json, but a rebuild from catalog.js will overwrite it.
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "catalog.js"), "utf8"), ctx);
const CATS = ctx.window.__ZNC_CATS || [];
const CAT = ctx.window.__ZNC || {};

function isUnavailable(it) {
  return !!(it && (it.unavailable || it.outOfStock || it.inStock === false));
}

function itemsOf(key, pred) {
  return (CAT[key] || [])
    .filter((it) => !it.hidden && (!pred || pred(it)))
    .map((it) => {
      const name = it.name + (it.variant ? " (" + it.variant + ")" : "");
      const slug = it.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const cat = CATS.find((c) => c.key === key);
      const pack = (it.specs && it.specs.minOrder) ? String(it.specs.minOrder) : "";
      const out = {
        id: slug,
        name,
        img: it.img || "",
        url: cat ? "/rentals/" + cat.slug + "/" + slug + ".html" : "",
        cat: cat ? cat.label : key
      };
      if (pack) out.pack = pack;
      if (isUnavailable(it)) out.unavailable = true;
      return out;
    });
}

const used = new Set();
function take(key, pred) {
  const list = itemsOf(key, pred);
  list.forEach((it) => used.add(it.id));
  return list;
}
function leftover(key) {
  const list = itemsOf(key).filter((it) => !used.has(it.id));
  list.forEach((it) => used.add(it.id));
  return list;
}
const chaferRe = /chafer|chafing|sterno/i;

/* Sizes and shapes already listed on the linen-sizes-nov18 catalog (tablecloths, overlays, napkins). */
const LINEN_TABLECLOTH_SHAPES = [
  { id: "round", label: "Round", sizes: ["84″", "90″", "96″", "108″", "114″", "120″", "132″"] },
  { id: "square", label: "Square", sizes: ["48″ × 48″", "72″ × 72″", "85″ × 85″", "90″ × 90″", "108″ × 108″"] },
  { id: "rectangular", label: "Rectangular", sizes: ["72″ × 120″", "90″ × 108″", "90″ × 120″", "90″ × 132″", "90″ × 156″", "102″ × 132″", "102″ × 144″", "108″ × 156″", "114″ × 156″", "114″ × 180″"] }
];
const LINEN_OVERLAY_SHAPES = [
  { id: "square", label: "Square", sizes: ["54″ × 54″", "84″ × 84″"] }
];
const LINEN_NAPKIN_SHAPES = [
  { id: "square", label: "Square", sizes: ["18″ × 18″ dinner napkin", "6″ × 6″ cocktail napkin (pack of 30)", "4.5″ × 4.5″ cocktail napkin"] }
];

const linenItems = [
  {
    id: "cotton-tablecloth",
    name: "Cotton tablecloth",
    img: "/assets/img/linens/round.svg",
    url: "/linen-rentals.html",
    cat: "Cotton linens",
    linen: true,
    shapes: LINEN_TABLECLOTH_SHAPES
  },
  {
    id: "cotton-overlay",
    name: "Linen overlay",
    img: "/assets/img/linens/overlay.svg",
    url: "/linen-rentals.html",
    cat: "Cotton linens",
    linen: true,
    shapes: LINEN_OVERLAY_SHAPES
  },
  {
    id: "cotton-napkin",
    name: "Cotton napkin",
    img: "/assets/img/linens/napkin.svg",
    url: "/linen-rentals.html",
    cat: "Cotton linens",
    linen: true,
    shapes: LINEN_NAPKIN_SHAPES
  }
];

const groups = [
  { id: "glass", label: "Glassware", items: take("glass") },
  {
    id: "linens",
    label: "Cotton linens",
    note: "Choose a size and shape, then add to your quote cart. Color can be noted from the swatch library.",
    href: "/linen-rentals.html",
    hrefLabel: "Linen rentals",
    items: linenItems
  },
  { id: "chafers", label: "Chafers & catering", items: take("kitchen", (it) => chaferRe.test((it.name || "") + " " + (it.variant || ""))) },
  { id: "bar", label: "Bar", items: take("bars").concat(take("barware")) },
  { id: "tables", label: "Tables", items: take("tables") },
  { id: "chairs", label: "Chiavari and other chairs", items: take("chairs") },
  { id: "lounge", label: "Lounge furniture", items: take("lounge") },
  { id: "walls", label: "Wall panels / gallery walls", items: take("walls") },
  { id: "kitchen", label: "Kitchen", items: leftover("kitchen") },
  { id: "china", label: "China & tabletop", items: leftover("china") },
  { id: "silver", label: "Silverware", items: leftover("silver") },
  { id: "coffee", label: "Coffee & tea service", items: leftover("coffee") },
  { id: "display", label: "Serving & display", items: leftover("display") },
  { id: "event", label: "Event equipment", items: leftover("event") }
];

const unused = [];
CATS.forEach((c) => leftover(c.key).forEach((it) => unused.push(it)));
if (unused.length) {
  groups.push({ id: "other", label: "Other rentals", items: unused });
}

const out = { generated: new Date().toISOString().slice(0, 10), groups };
const dest = path.join(root, "quote-catalog.json");
fs.writeFileSync(dest, JSON.stringify(out));
const n = groups.reduce((s, g) => s + g.items.length, 0);
const u = groups.reduce((s, g) => s + g.items.filter((it) => it.unavailable).length, 0);
console.log("wrote quote-catalog.json:", n, "items in", groups.length, "groups;", u, "unavailable");
