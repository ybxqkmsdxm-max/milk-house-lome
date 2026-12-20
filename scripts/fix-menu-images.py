#!/usr/bin/env python3
"""Correction rapide des visuels du menu (attribution des photos existantes).

Objectif : chaque carte du menu doit montrer un produit de sa propre famille.
Aucun nom, prix ou texte n'est modifie ici : uniquement les fichiers JPG des
cartes, qui sont aussi ceux des fiches produit.

Usage:
    python scripts/fix-menu-images.py            # genere les apercus seulement
    python scripts/fix-menu-images.py --apply    # applique dans site/framer/images
"""
import sys
import shutil
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance, ImageFilter, ImageDraw, ImageFont

PROJ = Path(__file__).resolve().parent.parent
IMG_DIR = PROJ / "site" / "framer" / "images"
REMASTER = PROJ / "photos" / "instagram-remastered"
IG = PROJ / "photos" / "instagram"
BRAIN = Path(r"C:\Users\User\.gemini\antigravity\brain\154bdcce-4c0f-4ede-80f5-c43f03b93910")
OUT_PREVIEW = PROJ / "RECON" / "fixmenu-candidates"
OUT_BACKUP = PROJ / "RECON" / "images-backup-fixmenu"

SIZE = (1024, 1024)

SOURCES = {
    "creation": REMASTER / "creation-chef.jpg",
    "cookies": REMASTER / "cookies-hookie.jpg",
    "choco_ora": REMASTER / "choco-ora.jpg",
    "magnum": REMASTER / "freak-magnum.jpg",
    "kinder": REMASTER / "kinder-delice.jpg",
    "king": REMASTER / "king-caramel.jpg",
    "rainbow": REMASTER / "rainbow-shake.jpg",
    "speculoos": REMASTER / "speculoos-enseigne.jpg",
    "gobelet": REMASTER / "gobelet-freakaway.jpg",
    "gaufre_nut": BRAIN / "gaufre_nutella_1797320257304.jpg",
    "gaufre_sucre": BRAIN / "gaufre_sucre_1797320267622.jpg",
    "fruit_ananas": BRAIN / "fruit_pina_1797320260281.jpg",
    "fruit_fraise": BRAIN / "fruit_fraise_1797320271244.jpg",
    "trail_oreo": IMG_DIR / "trail-milkshake-oreo.jpg",
    "trail_glace": IMG_DIR / "trail-glace-mangue.jpg",
    "ig_pot_choco": IG / "20-freakshake-noel-sucre-orge.png",
    "ig_fishbowl": IG / "16-freakshake-cococops-fishbowl.png",
    "ig_festif": IG / "09-rainbow-shake-magnum-2cv.png",
    "ig_choco_cake": IG / "19-freakshake-noel-chocolat-duo.png",
}

# carte -> (fichier cible, source, crop normalise, options)
# crop = (x0, y0, x1, y1) ; options: flip, rot, color, contrast, brightness, sharpen
MAPPINGS = {
    # --- deja corrects, laisses tels quels ---
    "création du chef": (None, None, None, None),
    "cookies hookie": (None, None, None, None),
    "choco ora": (None, None, None, None),
    "freak magnum": (None, None, None, None),
    "kinder délice": (None, None, None, None),
    "rainbow shake": (None, None, None, None),
    "piña shake": (None, None, None, None),
    "tropical passion": (None, None, None, None),
    "gaufre traditionnelle au sucre": (None, None, None, None),
    "gaufre nutella fondant": (None, None, None, None),

    # --- corrections ---
    "petit classique": ("3lvkHFe6KkAuqclAOBmWfPtvGj4.jpg", "gobelet", None,
                        {"contrast": 1.04}),
    "gaufre éclipse noire": ("UWycMLHCuLkL9XawDNsswrY1pEY.jpg", "gaufre_nut",
                             (0.10, 0.08, 0.90, 0.88),
                             {"rot": 90, "contrast": 1.06, "brightness": 0.96}),
    "grand pot chocolat glacé": ("Jt4UDBezSlyohaXmmN8JoMyr40.jpg", "ig_pot_choco",
                                 None, {"contrast": 1.03}),
    "gaufre nutella chantilly": ("ovUMfAGqUth4ldRBCMDOyQYKzs.jpg", "gaufre_nut",
                                 (0.02, 0.02, 0.74, 0.74), {"brightness": 1.03}),
    "gaufre caramel beurre salé": ("ISzbjrWYNavGB8pH1MnMaOCrjKs.jpg", "gaufre_sucre",
                                   (0.16, 0.12, 0.98, 0.94),
                                   {"color": 1.10, "contrast": 1.04}),
    "gaufre pépites chocolat": ("vxZFBNDBLhMFraZseBgpRmb9mqc.jpg", "gaufre_nut",
                                (0.24, 0.18, 0.98, 0.92),
                                {"flip": True, "contrast": 1.05}),
    "gaufre cannelle miel": ("VnF7Lx6xbll8MzsGyXBbQqBjZU.jpg", "gaufre_sucre",
                             (0.06, 0.06, 0.88, 0.88),
                             {"flip": True, "color": 1.08}),
    "milkshake fraise velours": ("8bAAfxLR7QobNNLSW8zAdK0ZFOk.jpg", "fruit_fraise",
                                 None, {"color": 1.05}),
    "velours baileys (+18)": ("rXYJnsTVgrtNoFxHhzqWghaudU.jpg", "ig_choco_cake",
                              None, {"contrast": 1.03}),
    "black & white oréo (+18)": ("hOM0piTaa3cLSC1eHzWTc1nUhI.jpg", "trail_oreo",
                                 (0.02, 0.02, 0.92, 0.92),
                                 {"contrast": 1.04, "brightness": 1.02}),
    "coco passion": ("oZ0IsDUB4V8jXYjtk26ywTzCEw.jpg", "ig_fishbowl", None,
                     {"contrast": 1.03}),
    "sunset colada (+18)": ("g4xd0pD4Xu2DXvTHS3lu9eadY.jpg", "ig_festif", None,
                            {"color": 1.06}),
    "gaufre spéculos": ("29MxQx27baqrzPqdq9OnSuTGubc.jpg", "gaufre_nut",
                        (0.0, 0.10, 0.84, 0.94),
                        {"rot": 270, "contrast": 1.05, "color": 1.04}),
    "king shake caramel": ("oFVPqojDuwSYPuZZtsknNZkneHk.jpg", "king", (0.0, 0.0, 1.0, 1.0),
                           {}),
    "gaufre choco-mangue": ("Cp4M87EoK8GEGBLsuvHhmDwwNs.jpg", "gaufre_nut",
                            (0.0, 0.18, 0.78, 0.96),
                            {"brightness": 1.04, "color": 1.08}),
    "gaufre croustillante": ("lUpwBVtB6F54scXgG8oTyKs193M.jpg", "gaufre_sucre",
                             (0.18, 0.14, 0.90, 0.90),
                             {"flip": True, "contrast": 1.05,
                              "centering": (0.42, 0.52)}),
}


def load_ig_photo(path: Path) -> Image.Image:
    """Recadre la zone photo d'une capture d'ecran Instagram (barres UI exclues)."""
    im = Image.open(path).convert("RGB")
    w, h = im.size
    px = im.load()
    means = []
    for y in range(h):
        step = max(1, w // 24)
        vals = [sum(px[x, y]) for x in range(0, w, step)]
        means.append(sum(vals) / len(vals))
    best = (0, 0)
    start = None
    for y, m in enumerate(means + [0]):
        if m > 60:
            if start is None:
                start = y
        else:
            if start is not None:
                if y - start > best[1] - best[0]:
                    best = (start, y)
                start = None
    y0, y1 = best
    if y1 - y0 < 250:
        raise RuntimeError(f"Zone photo introuvable dans {path.name}")
    # retirer la barre de defilement et les coins arrondis de la capture
    return im.crop((int(w * 0.008), y0 + int((y1 - y0) * 0.008),
                    int(w * 0.960), y1 - int((y1 - y0) * 0.008)))


def build(name, fname, src_key, crop, opts):
    src_path = SOURCES[src_key]
    if src_key.startswith("ig_"):
        im = load_ig_photo(src_path)
    else:
        im = ImageOps.exif_transpose(Image.open(src_path)).convert("RGB")

    if crop:
        w, h = im.size
        x0, y0, x1, y1 = crop
        im = im.crop((int(w * x0), int(h * y0), int(w * x1), int(h * y1)))
    if opts.get("rot"):
        im = im.rotate(opts["rot"], expand=True)
    if opts.get("angle"):
        im = im.rotate(opts["angle"], expand=True, resample=Image.Resampling.BICUBIC)
    if opts.get("flip"):
        im = ImageOps.mirror(im)
    if opts.get("color"):
        im = ImageEnhance.Color(im).enhance(opts["color"])
    if opts.get("contrast"):
        im = ImageEnhance.Contrast(im).enhance(opts["contrast"])
    if opts.get("brightness"):
        im = ImageEnhance.Brightness(im).enhance(opts["brightness"])

    out = ImageOps.fit(im, SIZE, method=Image.Resampling.LANCZOS,
                       centering=opts.get("centering", (0.5, 0.5)))
    if src_key.startswith("ig_"):
        out = out.filter(ImageFilter.UnsharpMask(radius=2, percent=55, threshold=3))
    return out


def main():
    apply = "--apply" in sys.argv
    OUT_PREVIEW.mkdir(parents=True, exist_ok=True)
    stats = []
    for name, spec in MAPPINGS.items():
        if spec[0] is None:
            continue
        fname, src_key, crop, opts = spec
        im = build(name, fname, src_key, crop, opts)
        if apply:
            dst = IMG_DIR / fname
            OUT_BACKUP.mkdir(parents=True, exist_ok=True)
            if not (OUT_BACKUP / fname).exists():
                shutil.copy2(dst, OUT_BACKUP / fname)
            im.save(dst, format="JPEG", quality=87, optimize=True, progressive=True)
            stats.append((name, fname, dst.stat().st_size))
        else:
            im.save(OUT_PREVIEW / f"{name.replace(' ', '-').replace('/', '-')}.jpg",
                    format="JPEG", quality=87)
            stats.append((name, fname, 0))

    for name, fname, size in stats:
        print(f"{'OK' if apply else 'APERCU'} {name:34} {fname} {size//1024 if size else ''}")
    print(f"\n{len(stats)} visuels {'appliques' if apply else 'prepares'}")


if __name__ == "__main__":
    main()
