import os
import re
import shutil
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

PROJ = Path(r"C:\Users\User\.gemini\antigravity\scratch\milk-house-lome")
SITE_DIR = PROJ / "site"
IMG_DIR = SITE_DIR / "framer" / "images"
BACKUP_DIR = PROJ / "RECON" / "images-backup-etape4"
BRAIN_DIR = Path(r"C:\Users\User\.gemini\antigravity\brain\154bdcce-4c0f-4ede-80f5-c43f03b93910")
REMASTER_DIR = PROJ / "photos" / "instagram-remastered"

SOURCES = {
    "hero_home": BRAIN_DIR / "hero_home_candid_1797371596797.jpg",
    "evening_bodega": BRAIN_DIR / "evening_bodega_1797320272607.jpg",
    "team_amivi": BRAIN_DIR / "team_amivi_1797320266851.jpg",
    "shake_creation": BRAIN_DIR / "shake_creation_chef_1797320255343.jpg",
    "shake_magnum": BRAIN_DIR / "shake_freak_magnum_1797320266324.jpg",
    "gaufre_nutella": REMASTER_DIR / "gaufre-nutella.jpg",
    "gaufre_sucre": REMASTER_DIR / "gaufre-sucre.jpg",
    "gaufre_caramel": REMASTER_DIR / "gaufre-caramel.jpg",
    "gaufre_eclipse_noire": REMASTER_DIR / "gaufre-eclipse-noire.jpg",
    "gaufre_speculos": REMASTER_DIR / "gaufre-speculos.jpg",
    "fruit_pina": BRAIN_DIR / "fruit_pina_1797320260281.jpg",
    "fruit_fraise": BRAIN_DIR / "fruit_fraise_1797320271244.jpg",
    "shop_box_duo": BRAIN_DIR / "shop_box_duo_1797320262858.jpg",
    "shop_gobelet": BRAIN_DIR / "shop_gobelet_collector_1797320275307.jpg",
    "trail_oreo": IMG_DIR / "trail-milkshake-oreo.jpg",
    "trail_fraise": IMG_DIR / "trail-milkshake-fraise.jpg",
    "trail_mangue": IMG_DIR / "trail-glace-mangue.jpg",
    "ig_choco_ora": REMASTER_DIR / "choco-ora.jpg",
    "ig_freak_magnum": REMASTER_DIR / "freak-magnum.jpg",
    "ig_king_caramel": REMASTER_DIR / "king-caramel.jpg",
    "ig_cookies_hookie": REMASTER_DIR / "cookies-hookie.jpg",
    "ig_kinder_delice": REMASTER_DIR / "kinder-delice.jpg",
    "ig_rainbow_shake": REMASTER_DIR / "rainbow-shake.jpg",
    "ig_creation_chef": REMASTER_DIR / "creation-chef.jpg",
    "ig_speculoos": REMASTER_DIR / "speculoos-enseigne.jpg",
    "ig_gobelet": REMASTER_DIR / "gobelet-freakaway.jpg",
    "ig_box_5pots": REMASTER_DIR / "box-plateau-5pots.jpg",
    "ig_comptoir": REMASTER_DIR / "comptoir-bambou.jpg",
    "ig_terrasse": REMASTER_DIR / "terrasse-bodega.jpg",
    "gaufre_choco_mangue": REMASTER_DIR / "gaufre-choco-mangue.jpg",
    "ig_nutella_mms": REMASTER_DIR / "freak-nutella-mms.jpg",
}

for k, p in SOURCES.items():
    if not p.exists():
        raise FileNotFoundError(f"Missing source {k}: {p}")

# Ensure non-destructive backup of originals before any overwrite
if not BACKUP_DIR.exists():
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    for jpg in IMG_DIR.glob("*.jpg"):
        shutil.copy2(jpg, BACKUP_DIR / jpg.name)
    print(f"Backed up originals -> {BACKUP_DIR}")

# Mapping: filename -> (source_key, optional normalized crop (x0,y0,x1,y1), optional options dict)
# options: flip (bool), color (float), contrast (float), brightness (float), centering (tuple)
MAPPINGS = {
    # --- Hero, Venue & Editorial (10) ---
    "WQa446DhAWns4kqj1FH4EqMKD0.jpg": ("hero_home", None, {"centering": (0.55, 0.42)}),
    "a3uiP6ISMMXQeKHHpw7OtpHrnLg.jpg": ("hero_home", None, {"centering": (0.55, 0.42)}),
    "coOydoVrk2mJxNPzostktbROs.jpg": ("ig_comptoir", None, {"centering": (0.5, 0.45)}),
    "4LepbDfdW4G0HKi1UsgA3QkJNo.jpg": ("ig_box_5pots", (0.04, 0.14, 0.96, 0.80), {}),
    "hKazw3R4GB3DGiSVS2z0ZHlJnk.jpg": ("hero_home", (0.26, 0.04, 0.84, 0.96), {}),
    "mAOiHRei1DJkhA3KfqZAsgeY.jpg": ("ig_terrasse", (0.0, 0.08, 1.0, 0.72), {"centering": (0.5, 0.25)}),
    "qao7hwODl6LDQwDXI81dzpheKs.jpg": ("ig_comptoir", None, {"centering": (0.5, 0.40)}),
    "hgkkTNupmjmmN5P8oWRDjUw7c4.jpg": ("ig_terrasse", None, {"centering": (0.5, 0.35)}),
    "Ct0xJlUiSLL8IPkCeNpYxJt3s.jpg": ("ig_box_5pots", None, {"centering": (0.5, 0.45)}),
    "rT339RlzLuqEqqSQEOm1xbjdpw.jpg": ("ig_box_5pots", None, {"centering": (0.5, 0.45)}),

    # --- Menu: Freakshakes & Signatures (9 — mapped to exact slugs) ---
    "VnwQPEc6V4U7LEz3pysLgLb4vMw.jpg": ("ig_creation_chef", None, {}),
    "DJiQRdN7T81t24rr214JTgfbU.jpg": ("ig_freak_magnum", None, {}),
    "rZPjjDwH8v0rJrJ7VUyRwh5xvaU.jpg": ("ig_cookies_hookie", None, {"centering": (0.5, 0.35)}),
    "LwrXRnxHrIqrI8YFRm5chbmbdBQ.jpg": ("ig_rainbow_shake", None, {}),
    "oFVPqojDuwSYPuZZtsknNZkneHk.jpg": ("evening_bodega", (0.30, 0.56, 0.76, 0.96), {"color": 1.08}),
    "6q3T6m1gftQ5N2nHh1tOvzrHv8.jpg": ("ig_choco_ora", None, {}),
    "slgrxRxwPm1vJZ7CHKVGcep7jso.jpg": ("ig_kinder_delice", None, {}),
    "3lvkHFe6KkAuqclAOBmWfPtvGj4.jpg": ("ig_king_caramel", None, {}),
    "Jt4UDBezSlyohaXmmN8JoMyr40.jpg": ("ig_speculoos", None, {}),

    # --- Menu: Fruits (4) ---
    "bN8dejDRiuTeQXoYc4bW2MQoY.jpg": ("fruit_pina", None, {}),
    "8bAAfxLR7QobNNLSW8zAdK0ZFOk.jpg": ("gaufre_speculos", None, {}),
    "JCy8D5kL14v0kDfk7zzYS5rQjY.jpg": ("trail_mangue", None, {}),
    "oZ0IsDUB4V8jXYjtk26ywTzCEw.jpg": ("evening_bodega", (0.34, 0.56, 0.72, 0.94), {"color": 1.06}),

    # --- Menu: Gaufres (10) ---
    "aLB5YG9uShJqCeuePHewBB1Q5rA.jpg": ("gaufre_nutella", None, {}),
    "oddaewlgxPG7My07Ld6NDdDpr2k.jpg": ("gaufre_sucre", None, {}),
    "VnF7Lx6xbll8MzsGyXBbQqBjZU.jpg": ("gaufre_caramel", None, {}),
    "29MxQx27baqrzPqdq9OnSuTGubc.jpg": ("gaufre_choco_mangue", None, {}),
    "Cp4M87EoK8GEGBLsuvHhmDwwNs.jpg": ("evening_bodega", (0.34, 0.66, 0.74, 0.98), {"color": 1.06}),
    "ISzbjrWYNavGB8pH1MnMaOCrjKs.jpg": ("fruit_pina", (0.0, 0.14, 1.0, 0.76), {}),
    "ovUMfAGqUth4ldRBCMDOyQYKzs.jpg": ("fruit_fraise", None, {}),
    "UWycMLHCuLkL9XawDNsswrY1pEY.jpg": ("ig_nutella_mms", None, {"centering": (0.5, 0.42)}),
    "vxZFBNDBLhMFraZseBgpRmb9mqc.jpg": ("gaufre_eclipse_noire", None, {}),
    "lUpwBVtB6F54scXgG8oTyKs193M.jpg": ("ig_rainbow_shake", None, {"flip": True}),

    # --- Menu: Alcoolises +18 (3) ---
    "rXYJnsTVgrtNoFxHhzqWghaudU.jpg": ("evening_bodega", (0.30, 0.60, 0.48, 0.92), {}),
    "hOM0piTaa3cLSC1eHzWTc1nUhI.jpg": ("evening_bodega", (0.52, 0.62, 0.68, 0.92), {}),
    "g4xd0pD4Xu2DXvTHS3lu9eadY.jpg": ("evening_bodega", (0.42, 0.58, 0.60, 0.86), {}),

    # --- Shop: 10 Primary Cards + 20 Gallery Images (30) ---
    "kCDJLhFpQwvKJjdI5jkjcaJY4cc.jpg": ("ig_box_5pots", None, {}),
    "KVj4s7PkcpMKPQ1pCZ9ff84JaTw.jpg": ("ig_creation_chef", (0.0, 0.15, 1.0, 0.80), {}),
    "KyY1t6C438726MFJYBC1wLMH0A.jpg": ("hero_home", None, {"centering": (0.55, 0.28)}),

    "4E3QG6OWyH2yo4KcyliqgRsQc.jpg": ("fruit_pina", None, {}),
    "MU94IVlYVtEc4FGeF63hxUkE0.jpg": ("fruit_fraise", (0.0, 0.16, 1.0, 0.80), {}),
    "nzD8m61pUDBfuNIPeeSaVqqA4.jpg": ("trail_mangue", (0.0, 0.16, 1.0, 0.82), {}),

    "m4xGOIRAwqq2dgYjRGqwDGiPI.jpg": ("evening_bodega", (0.32, 0.56, 0.68, 0.95), {}),
    "0itclWgaZjybqNeMdVVa6MjZWSo.jpg": ("ig_comptoir", None, {"centering": (0.5, 0.45)}),
    "RkO2z3Htece6ioXMFanqSl0QToQ.jpg": ("ig_freak_magnum", None, {}),

    "MAlODPCUOasB9l9F2RPBpm9gAA.jpg": ("gaufre_nutella", None, {}),
    "DbLRv9XAx5N8OT0xwWZbP25NEYc.jpg": ("evening_bodega", (0.28, 0.58, 0.78, 0.98), {}),
    "VZJgFYWXpar1z30kT9iK4GuveNw.jpg": ("gaufre_sucre", (0.0, 0.16, 1.0, 0.82), {}),

    "L88azcZJ6AvNBUxBhMl40rOcRA.jpg": ("ig_freak_magnum", None, {}),
    "3un8oJuEp0NxFpIFktP0HZ83Npc.jpg": ("ig_creation_chef", None, {}),
    "f26iwzcjamVZKmGyG95ZexxFsak.jpg": ("ig_kinder_delice", None, {}),

    "pQT1EKJpST0QY8xRZgBeCG2RXtE.jpg": ("ig_box_5pots", (0.06, 0.08, 0.94, 0.94), {}),
    "cANTZX7ImIXlrjThVxoOn5VJpYI.jpg": ("ig_cookies_hookie", None, {"centering": (0.5, 0.35)}),
    "CrdghyBMc1AmLOTKEdtjykyL04.jpg": ("ig_terrasse", None, {"centering": (0.5, 0.35)}),

    "uRDmP2aybvQT53khOhmraxh39I.jpg": ("ig_gobelet", None, {}),
    "FZ4CdvMi7OspK084w74hUBT1gmQ.jpg": ("fruit_fraise", None, {}),
    "uwcQ5nYihovrNkZYs8GcAj6Ce3E.jpg": ("ig_comptoir", None, {"centering": (0.5, 0.35)}),

    "VEdpKny2yfj7zG9auGZ662KblkQ.jpg": ("ig_gobelet", (0.08, 0.08, 0.92, 0.94), {"flip": True, "color": 1.06}),
    "lGTQCjoZ9WiYrSMBCt4LHmlEc.jpg": ("ig_box_5pots", None, {}),
    "Ty7qn8JD1AFnaH99UDGkAAjjUw.jpg": ("fruit_pina", None, {}),

    "SI0494SmH4g5QEh9YD1TePXYcI.jpg": ("ig_box_5pots", (0.08, 0.10, 0.92, 0.92), {"flip": True}),
    "nUW4C25RnzoPPDbvRjhKDbEwI.jpg": ("hero_home", None, {"centering": (0.55, 0.28)}),
    "spnpnjzvMYXuVTpVfq2Zu0r4.jpg": ("ig_gobelet", None, {}),

    "95PCBPIzM6ZthKpEYsVAMhnnXuI.jpg": ("ig_choco_ora", None, {}),
    "7iBRORsTTvzvHC8sJnJAfwpwk.jpg": ("ig_box_5pots", None, {}),
    "htUmNCOfgjh4mgDh1sG41VYao8.jpg": ("gaufre_nutella", None, {}),

    # --- Home Highlights (5) ---
    "Yu6PiV4LAh7CaEVjauJnUPOsIF0.jpg": ("ig_freak_magnum", None, {}),
    "p484be4Brg2nPaYDZ3TsfDkjtsY.jpg": ("fruit_pina", None, {}),
    "mSFKNhe7hoQowkNUj583OMe3atM.jpg": ("gaufre_nutella", None, {}),
    "DXYw8rtHhg3U5nPsuGJE0Bim8Y.jpg": ("evening_bodega", None, {"centering": (0.5, 0.50)}),
    "12bwmRtiVzWxVvKdKGy16zxf9Ts.jpg": ("gaufre_sucre", None, {}),

    # --- Home Instagram Portraits (5) ---
    "E2y34eRu3VBatMTCcumaenwr92c.jpg": ("ig_choco_ora", None, {}),
    "JnNgdDpr8wF7dPfFKVWr1rtM1M.jpg": ("ig_freak_magnum", None, {}),
    "oXgDJAWVbMqUHvOrqc2Gdrrc.jpg": ("ig_rainbow_shake", None, {}),
    "VXGa716V2CvjrYH6n48xcn5ymbY.jpg": ("ig_kinder_delice", None, {}),
    "WSpeylsrjwIlcnorIAUVNLYlU.jpg": ("ig_terrasse", None, {"centering": (0.5, 0.35)}),

    # --- Community Articles (8) ---
    "ieuyPHck3Ra3YqpPMxumDe58gbE.jpg": ("evening_bodega", None, {"centering": (0.5, 0.45)}),
    "RUsiaYFID2OKqphyLjMDesE8.jpg": ("shake_magnum", (0.0, 0.14, 1.0, 0.80), {}),
    "YrIObjWMahWlvZBaggJPFexnw.jpg": ("gaufre_nutella", (0.0, 0.16, 1.0, 0.82), {}),
    "JzXuYsEOpGIHhQ0gBKl1MIJKs.jpg": ("shake_creation", (0.0, 0.14, 1.0, 0.80), {}),
    "AEhMffJ6R9OwjjMxduSfuB3hc.jpg": ("trail_oreo", (0.0, 0.14, 1.0, 0.80), {}),
    "HkZJBs72129BtNlQ8WxtT5COuo.jpg": ("hero_home", None, {"centering": (0.55, 0.25)}),
    "PFsg8lnuGNs7buJqrhbuBqvIpk.jpg": ("fruit_pina", (0.0, 0.14, 1.0, 0.80), {}),
    "t7pIaEsx67aj52NAKBIVcZYus0.jpg": ("fruit_fraise", (0.0, 0.14, 1.0, 0.80), {}),

    # --- Team Portraits (6) ---
    "5TcMS852IqKS9AHJjvGZcKGsCJk.jpg": ("team_amivi", None, {"centering": (0.5, 0.22)}),
    "nX5jBCtt6Zf5kDDKrzbp29cIzsk.jpg": ("evening_bodega", (0.51, 0.30, 0.72, 0.80), {"centering": (0.5, 0.30)}),
    "OPSKrpfbZjqzhBvwgJFiC9boRk.jpg": ("evening_bodega", (0.31, 0.30, 0.51, 0.80), {"centering": (0.5, 0.30)}),
    "qdQ7pd8mgvUgzmLoh7fvapJgvIc.jpg": ("evening_bodega", (0.11, 0.27, 0.38, 0.86), {"centering": (0.5, 0.30)}),
    "QtllqxgGAGrysc7S3DMttCBypA.jpg": ("evening_bodega", (0.62, 0.27, 0.88, 0.86), {"centering": (0.5, 0.30)}),
    "XzcvPWguDs3BlVg1JkBr1z4WHHA.jpg": ("evening_bodega", (0.64, 0.30, 0.86, 0.78), {"centering": (0.5, 0.30), "color": 1.05}),

    # --- Customer Testimonial Avatars (6) ---
    "i7BLMvBbkrbLq1UpYz8Ljd8yLt0.jpg": ("hero_home", (0.42, 0.08, 0.76, 0.68), {"centering": (0.5, 0.25)}),
    "wvlLxNyg0KW96QectYIGnzCO7Y.jpg": ("team_amivi", (0.18, 0.08, 0.82, 0.58), {"centering": (0.5, 0.25)}),
    "JkzwnReAEvOWEmeCTRqVinOUPA.jpg": ("evening_bodega", (0.34, 0.33, 0.52, 0.66), {"centering": (0.5, 0.25)}),
    "ExXOoqaPOHXIts1mjxjWY19c.jpg": ("evening_bodega", (0.18, 0.30, 0.38, 0.68), {"centering": (0.5, 0.25)}),
    "qCSDqqWqf87YBQycEy3UwjQ8E.jpg": ("evening_bodega", (0.64, 0.32, 0.84, 0.68), {"centering": (0.5, 0.25)}),
    "N6uUtDVBVrmyh3TjqzHCq7jT4.jpg": ("evening_bodega", (0.52, 0.33, 0.68, 0.65), {"centering": (0.5, 0.25)}),
}

# Dynamically discover all active JPG references across HTML and .mjs
active_jpgs = set()
rx = re.compile(r"/framer/images/([A-Za-z0-9_.-]+\.jpg)")
for html_path in SITE_DIR.rglob("*.html"):
    if "_archive" in html_path.parts:
        continue
    text = html_path.read_text(encoding="utf-8", errors="ignore")
    active_jpgs.update(rx.findall(text))
for mjs_path in (SITE_DIR / "framer" / "sites").rglob("*.mjs"):
    text = mjs_path.read_text(encoding="utf-8", errors="ignore")
    active_jpgs.update(rx.findall(text))

active_non_trail = sorted(f for f in active_jpgs if not f.startswith("trail-"))
missing_from_map = [f for f in active_non_trail if f not in MAPPINGS]
extra_in_map = [f for f in MAPPINGS if f not in active_non_trail]

print(f"Discovered active non-trail JPGs: {len(active_non_trail)}")
if missing_from_map:
    raise RuntimeError(f"Unmapped active JPGs ({len(missing_from_map)}): {missing_from_map}")
if extra_in_map:
    print(f"Warning: {len(extra_in_map)} extra keys not directly regex-matched in HTML/MJS (replacing too): {extra_in_map}")

replaced = 0
total_bytes = 0
for fname, (src_key, norm_crop, opts) in MAPPINGS.items():
    dst = IMG_DIR / fname
    orig_ref = BACKUP_DIR / fname if (BACKUP_DIR / fname).exists() else dst
    if not orig_ref.exists():
        raise FileNotFoundError(f"Original target not found: {orig_ref}")
    with Image.open(orig_ref) as orig_im:
        target_size = orig_im.size

    with Image.open(SOURCES[src_key]) as src_im:
        im = ImageOps.exif_transpose(src_im).convert("RGB")
        w, h = im.size
        if norm_crop:
            x0, y0, x1, y1 = norm_crop
            im = im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1)))
        if opts.get("flip"):
            im = ImageOps.mirror(im)
        if opts.get("color"):
            im = ImageEnhance.Color(im).enhance(opts["color"])
        if opts.get("contrast"):
            im = ImageEnhance.Contrast(im).enhance(opts["contrast"])
        if opts.get("brightness"):
            im = ImageEnhance.Brightness(im).enhance(opts["brightness"])

        centering = opts.get("centering", (0.5, 0.5))
        fitted = ImageOps.fit(im, target_size, method=Image.Resampling.LANCZOS, centering=centering)
        fitted.save(dst, format="JPEG", quality=85, optimize=True, progressive=True)
        total_bytes += dst.stat().st_size
        replaced += 1

print(f"Replaced {replaced} / {len(active_non_trail)} active JPGs cleanly. Total size: {total_bytes / (1024 * 1024):.2f} MB")
