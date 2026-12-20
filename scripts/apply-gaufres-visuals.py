#!/usr/bin/env python3
"""Installe les 10 visuels distincts de gaufres dans site/framer/images.

Chaque carte gaufre de la grille /menu a desormais sa propre photo dans
RECON/gaufres-gen/<nom>.<ext>. Le script recadre en 1024x1024, sauvegarde
l'ancien JPG (RECON/images-backup-gaufres/) puis ecrit le nouveau.

Usage:
    python scripts/apply-gaufres-visuals.py            # apercu + planche contact
    python scripts/apply-gaufres-visuals.py --apply    # ecriture dans site/
"""
from __future__ import annotations

import sys
import shutil
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / "RECON" / "gaufres-gen"
IMG_DIR = ROOT / "site" / "framer" / "images"
BACKUP = ROOT / "RECON" / "images-backup-gaufres"
SHEET = GEN / "contact-sheet.jpg"
SIZE = (1024, 1024)

# nom de generation -> (slug de la grille, fichier JPG cible, libelle court)
TARGETS = {
    "01-eclipse-noire": ("filter-of-the-day", "UWycMLHCuLkL9XawDNsswrY1pEY.jpg", "éclipse noire"),
    "02-nutella-chantilly": ("hot-chocolate", "ovUMfAGqUth4ldRBCMDOyQYKzs.jpg", "nutella chantilly"),
    "03-caramel-beurre-sale": ("chai", "ISzbjrWYNavGB8pH1MnMaOCrjKs.jpg", "caramel beurre salé"),
    "04-traditionnelle-sucre": ("butter-croissant", "oddaewlgxPG7My07Ld6NDdDpr2k.jpg", "traditionnelle"),
    "05-nutella-fondant": ("almond-croissant", "aLB5YG9uShJqCeuePHewBB1Q5rA.jpg", "nutella fondant"),
    "06-pepites-chocolat": ("pain-au-chocolat", "vxZFBNDBLhMFraZseBgpRmb9mqc.jpg", "pépites chocolat"),
    "07-cannelle-miel": ("cinnamon-bun", "VnF7Lx6xbll8MzsGyXBbQqBjZU.jpg", "cannelle miel"),
    "08-speculos": ("carrot-cake", "29MxQx27baqrzPqdq9OnSuTGubc.jpg", "spéculos"),
    "09-choco-mangue": ("basque-cheesecake", "Cp4M87EoK8GEGBLsuvHhmDwwNs.jpg", "choco-mangue"),
    "10-croustillante": ("chocolate-chip-cookie", "lUpwBVtB6F54scXgG8oTyKs193M.jpg", "croustillante"),
}
EXTS = (".png", ".jpg", ".jpeg", ".webp")


def find_generated(name: str) -> Path | None:
    for ext in EXTS:
        p = GEN / f"{name}{ext}"
        if p.exists():
            return p
    return None


def load_square(path: Path) -> Image.Image:
    im = ImageOps.exif_transpose(Image.open(path)).convert("RGB")
    return ImageOps.fit(im, SIZE, method=Image.Resampling.LANCZOS)


def contact_sheet(thumbs: list[tuple[str, Image.Image]]) -> None:
    cell, label_h, cols = 340, 30, 5
    rows = (len(thumbs) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell, rows * (cell + label_h)), (247, 228, 236))
    draw = ImageDraw.Draw(sheet)
    for i, (label, im) in enumerate(thumbs):
        x, y = (i % cols) * cell, (i // cols) * (cell + label_h)
        sheet.paste(im.resize((cell - 8, cell - 8), Image.Resampling.LANCZOS), (x + 4, y + 4))
        draw.text((x + 8, y + cell + 4), label, fill=(42, 18, 32))
    sheet.save(SHEET, format="JPEG", quality=86, optimize=True)


def main() -> int:
    apply = "--apply" in sys.argv
    thumbs: list[tuple[str, Image.Image]] = []
    missing: list[str] = []
    for name, (slug, target, label) in TARGETS.items():
        src = find_generated(name)
        if src is None:
            missing.append(name)
            continue
        im = load_square(src)
        thumbs.append((label, im))
        if apply:
            dst = IMG_DIR / target
            BACKUP.mkdir(parents=True, exist_ok=True)
            if not (BACKUP / target).exists():
                shutil.copy2(dst, BACKUP / target)
            im.save(dst, format="JPEG", quality=87, optimize=True, progressive=True)
            print(f"OK  {slug:22s} {label:20s} -> {target}")
        else:
            print(f"APERCU {slug:22s} {label:20s} <- {src.name}")

    if thumbs:
        contact_sheet(thumbs)
        print(f"Planche : {SHEET.relative_to(ROOT)}")
    if missing:
        print(f"\nManquants ({len(missing)}) : {', '.join(missing)}")
        return 1
    print(f"\n{len(thumbs)}/10 visuels {'appliques' if apply else 'prets'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
