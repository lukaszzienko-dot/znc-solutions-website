#!/usr/bin/env python3
"""Download selected Wix media, write compressed WebP (and JPEG fallbacks) under assets/img/opt/.
   Run from the repo root:  python3 scripts/optimize-images.py
   Does not commit originals. Safe to re-run (overwrites outputs)."""
from __future__ import annotations

import json, re, sys, hashlib, concurrent.futures
from pathlib import Path
from io import BytesIO
from urllib.request import Request, urlopen

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "img" / "opt"
SRC_CACHE = Path("/tmp/znc-img-src")
WIX = "https://static.wixstatic.com/media/"
UA = "Mozilla/5.0 (compatible; ZNC-image-optimizer/1.0)"

# Homepage LCP + rotating slides + wall-panel item LCP. Always self-host these.
HEROES = [
    # (wix file ending, slug, widths, jpeg_fallback)
    ("e06c28_bbba71eec96f4bec842418a79189b67e~mv2.jpg", "party-rentals-hero", [640, 800, 1080, 1400], True),
    ("e06c28_fe3a504cd4644d88b0ecd0c3ee54a27b~mv2.png", "wall-panels-1", [200, 400, 800, 1080, 1400], True),
    ("e06c28_fe2f6271d2474dd88315d9e3ce490e91~mv2.png", "wall-panels-2", [200, 400, 800, 1080, 1400], True),
    ("e06c28_8a2059f55dec4eea82cc6e43ab48fc60~mv2.png", "wall-panels-3", [200, 400, 800, 1080, 1400], True),
    ("e06c28_43074cfa6677487b8115be11d9908bfa~mv2.jpg", "wall-panels-4", [200, 400, 800, 1080, 1400], True),
]

LINEN = {
    "url": "https://rentallinenswatches.com/wp-content/uploads/sites/45/2019/04/Rattan-Mint-797.jpg",
    "dir": "rattan-mint",
    "widths": [88, 176],
    "jpeg": True,
}

WEBP_Q = 76
WEBP_METHOD = 6
JPEG_Q = 82
HEAVY_PNG_MIN = 35 * 1024  # optimize catalog PNGs whose Wix 800w webp is at least this big
HEAVY_WIDTHS = [200, 400, 800, 1080]


def hash_of(file_id: str) -> str:
    m = re.search(r"(?:e06c28_)?([a-f0-9]{32})", file_id)
    if not m:
        raise ValueError("no hash in " + file_id)
    return m.group(1)


def wix_file(file_id: str) -> str:
    return file_id if file_id.startswith("e06c28_") else "e06c28_" + file_id


def fetch(url: str) -> bytes:
    req = Request(url, headers={"User-Agent": UA})
    with urlopen(req, timeout=60) as r:
        return r.read()


def head_len(url: str) -> int:
    req = Request(url, method="HEAD", headers={"User-Agent": UA})
    try:
        with urlopen(req, timeout=30) as r:
            return int(r.headers.get("Content-Length") or 0)
    except Exception:
        return -1


def open_image(data: bytes) -> Image.Image:
    im = Image.open(BytesIO(data))
    im.load()
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        rgba = im.convert("RGBA")
        bg = Image.new("RGB", rgba.size, (255, 255, 255))
        bg.paste(rgba, mask=rgba.split()[-1])
        return bg
    return im.convert("RGB")


def save_webp(im: Image.Image, path: Path, quality: int = WEBP_Q):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=WEBP_METHOD)


def save_jpeg(im: Image.Image, path: Path, quality: int = JPEG_Q):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def resize_to(im: Image.Image, w: int) -> Image.Image:
    if im.width <= w and im.height <= w:
        return im
    # fit inside w x w, keep aspect
    ratio = min(w / im.width, w / im.height)
    nw, nh = max(1, int(round(im.width * ratio))), max(1, int(round(im.height * ratio)))
    return im.resize((nw, nh), Image.Resampling.LANCZOS)


def download_source(file_id: str) -> bytes:
    wf = wix_file(file_id)
    SRC_CACHE.mkdir(parents=True, exist_ok=True)
    cache = SRC_CACHE / wf
    if cache.exists() and cache.stat().st_size > 0:
        return cache.read_bytes()
    # Prefer a 2000px derivative when the original is a huge PNG.
    urls = [
        f"{WIX}{wf}/v1/fit/w_2000,h_2000,q_90/{hash_of(wf)}.jpg",
        f"{WIX}{wf}",
    ]
    last_err = None
    data = None
    for u in urls:
        try:
            data = fetch(u)
            if len(data) >= 1000:
                break
        except Exception as e:
            last_err = e
            data = None
    if not data:
        raise RuntimeError(f"download failed {wf}: {last_err}")
    cache.write_bytes(data)
    return data


def write_variants(im: Image.Image, dest: Path, widths: list[int], jpeg: bool) -> dict:
    dest.mkdir(parents=True, exist_ok=True)
    written = []
    jpeg_of = None
    for w in widths:
        resized = resize_to(im, w)
        wp = dest / f"{w}.webp"
        save_webp(resized, wp)
        written.append({"w": w, "webp": wp.stat().st_size, "iw": resized.width, "ih": resized.height})
    if jpeg:
        # fallback at the mid-large width (1080 if present else max)
        jw = 1080 if 1080 in widths else widths[-1]
        resized = resize_to(im, jw)
        jp = dest / f"{jw}.jpg"
        save_jpeg(resized, jp)
        jpeg_of = {"w": jw, "bytes": jp.stat().st_size}
    return {"sizes": written, "jpeg": jpeg_of, "src_w": im.width, "src_h": im.height}


def collect_catalog_pngs() -> list[str]:
    text = (ROOT / "catalog.js").read_text()
    ids = sorted(set(re.findall(r"[a-f0-9]{32}~mv2\.png", text, re.I)))
    return ids


def collect_html_pngs() -> list[str]:
    ids = set()
    for p in ROOT.rglob("*"):
        if p.suffix.lower() not in {".html", ".mjs", ".js"}:
            continue
        if "node_modules" in p.parts or ".git" in p.parts:
            continue
        t = p.read_text(errors="ignore")
        for m in re.findall(r"e06c28_([a-f0-9]{32}~mv2\.png)", t, re.I):
            ids.add(m)
        for m in re.findall(r"(?<!e06c28_)([a-f0-9]{32}~mv2\.png)", t, re.I):
            ids.add(m)
    return sorted(ids)


def main():
    manifest: dict = {}
    jobs = []

    for file_id, slug, widths, jpeg in HEROES:
        jobs.append(("hero", file_id, slug, widths, jpeg, True))

    # Linen swatch (not Wix)
    linen_path = SRC_CACHE / "Rattan-Mint-797.jpg"
    SRC_CACHE.mkdir(parents=True, exist_ok=True)
    if not linen_path.exists():
        linen_path.write_bytes(fetch(LINEN["url"]))
    lim = open_image(linen_path.read_bytes())
    dest = OUT / LINEN["dir"]
    info = write_variants(lim, dest, LINEN["widths"], True)
    manifest["linen:rattan-mint"] = {
        "dir": LINEN["dir"],
        "slug": "rattan-mint",
        "width": info["src_w"],
        "height": info["src_h"],
        "sizes": [s["w"] for s in info["sizes"]],
        "jpeg": info["jpeg"]["w"] if info["jpeg"] else None,
        "bytes": {str(s["w"]): s["webp"] for s in info["sizes"]},
        "kind": "linen",
    }
    print(f"linen  {info['src_w']}x{info['src_h']}  " +
          " ".join(f"{s['w']}={s['webp']}B" for s in info["sizes"]) +
          (f"  jpg{info['jpeg']['w']}={info['jpeg']['bytes']}B" if info["jpeg"] else ""))

    # Heavy catalog / page PNGs (Wix quality param does not shrink these)
    pngs = set(collect_catalog_pngs()) | set(collect_html_pngs())
    hero_hashes = {hash_of(h[0]) for h in HEROES}
    candidates = []
    for pid in sorted(pngs):
        h = hash_of(pid)
        if h in hero_hashes:
            continue
        wf = wix_file(pid)
        url = f"{WIX}{wf}/v1/fit/w_800,h_800,q_80/item.webp"
        cl = head_len(url)
        if cl >= HEAVY_PNG_MIN:
            candidates.append((pid, cl))
            print(f"heavy png {pid} wix800={cl/1024:.1f}KB")
        else:
            print(f"skip png  {pid} wix800={cl/1024:.1f}KB")

    for pid, cl in candidates:
        jobs.append(("heavy", wix_file(pid), hash_of(pid)[:10], HEAVY_WIDTHS, False, True))

    def run_job(job):
        kind, file_id, slug, widths, jpeg, _ = job
        raw = download_source(file_id)
        im = open_image(raw)
        h = hash_of(file_id)
        dest = OUT / h
        info = write_variants(im, dest, widths, jpeg)
        rec = {
            "dir": h,
            "file": wix_file(file_id),
            "slug": slug,
            "width": info["src_w"],
            "height": info["src_h"],
            "sizes": [s["w"] for s in info["sizes"]],
            "jpeg": info["jpeg"]["w"] if info["jpeg"] else None,
            "bytes": {str(s["w"]): s["webp"] for s in info["sizes"]},
            "kind": kind,
            "src_bytes": len(raw),
        }
        print(f"{kind:5} {h} {im.width}x{im.height} src={len(raw)/1024:.0f}KB  " +
              " ".join(f"{s['w']}={s['webp']/1024:.1f}KB" for s in info["sizes"]) +
              (f"  jpg={info['jpeg']['bytes']/1024:.1f}KB" if info["jpeg"] else ""))
        return h, rec

    # Sequential downloads already cached; process jobs (I/O + CPU)
    with concurrent.futures.ThreadPoolExecutor(6) as ex:
        futs = [ex.submit(run_job, j) for j in jobs]
        for fut in concurrent.futures.as_completed(futs):
            h, rec = fut.result()
            manifest[h] = rec
            manifest[rec["file"]] = rec  # alias by full wix filename

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n")
    total = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file() and p.name != "manifest.json")
    print(f"WROTE manifest with {sum(1 for k,v in manifest.items() if k==v.get('dir'))} unique images, {total/1024/1024:.2f} MB")


if __name__ == "__main__":
    main()
