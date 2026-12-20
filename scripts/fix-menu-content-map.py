"""Aligne les traductions CMS du menu sur les noms/accroches de la grille /menu.

La grille statique `site/menu/index.html` fait foi (26 cartes). Les requetes
dynamiques (puces de filtre) lisent encore les enregistrements bruts du CMS
(noms anglais d'origine) et les traduisent via `CMS_MAP` dans
`site/framer/milkhouse-content.js`. Cette table avait derive : plusieurs
produits affichaient le nom d'un autre une fois filtres.

Le script compare, pour chaque slug, le nom/accroche bruts du CMS a ceux de la
carte statique, puis reecrit uniquement les valeurs de la section menu de
`CMS_MAP` (les descriptions longues et les autres sections ne sont pas
touchees).

Usage:
    python scripts/fix-menu-content-map.py           # apercu
    python scripts/fix-menu-content-map.py --apply   # ecriture + backup
"""

from __future__ import annotations

import re
import shutil
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GRID = ROOT / "site/menu/index.html"
CONTENT = ROOT / "site/framer/milkhouse-content.js"
CHUNK = ROOT / (
    "site/framer/cms/kn4Oq0nzVWTMhr4qivTn/VYWvG1k1yI5yp8R41l1R/"
    "WkkmaNJvJ-chunk-default-0.framercms"
)
IDX = CHUNK.with_name("WkkmaNJvJ-indexes-default-0.framercms")
BACKUP = ROOT / "RECON/content-backup-menu-map"

MENU_START = "// --- 26 Produits Menu (WkkmaNJvJ) ---"
MENU_END = "// Accords"


def grid_cards() -> dict[str, tuple[str, str]]:
    html = GRID.read_text(encoding="utf-8")
    cards: dict[str, tuple[str, str]] = {}
    for card in re.findall(
        r'<a[^>]*data-framer-name="Menu Card"[^>]*>.*?</a>', html, re.S
    ):
        slug = re.search(r'href="[^"]*?/menu/([a-z0-9\-]+)"', card).group(1)
        name = re.sub(
            r"<[^>]+>", "", re.search(r"<h2[^>]*>(.*?)</h2>", card, re.S).group(1)
        ).strip()
        ps = [
            re.sub(r"<[^>]+>", "", p).strip()
            for p in re.findall(r"<p[^>]*>(.*?)</p>", card, re.S)
        ]
        short = next((p for p in ps if p and not p.endswith("FCFA") and p != "commander"), "")
        cards[slug] = (name, short)
    return cards


def cms_records() -> dict[str, tuple[str, str]]:
    chunk = CHUNK.read_bytes()
    idx = IDX.read_bytes()
    pos = idx.find(b"\x00\x00\x00\x02id") + 6
    count = struct.unpack(">I", idx[pos:pos + 4])[0]
    pos += 4
    records: dict[str, tuple[str, str]] = {}
    for _ in range(count):
        size = struct.unpack(">I", idx[pos + 1:pos + 5])[0]
        pos += 5 + size
        _, off, length = struct.unpack(">HII", idx[pos:pos + 10])
        pos += 10
        seg = chunk[off:off + length]

        def field(name: str) -> str:
            m = re.search(
                rb"\x00\x00\x00\x09" + name.encode() + rb"\x0c\x00\x00\x00([\x00-\xff])",
                seg,
            )
            if not m:
                return ""
            return seg[m.end():m.end() + m.group(1)[0]].decode("utf-8")

        records[field("y2Q4Awl5i")] = (field("fG1NeQga1"), field("liXY1qKVX"))
    return records


def key_pattern(key: str) -> re.Pattern[str]:
    """Cle JS : brute (`chai`) ou entre guillemets (`"flat white"`)."""
    variants = [re.escape(key), '"' + re.escape(key) + '"', "'" + re.escape(key) + "'"]
    return re.compile(
        r"^(\s*)(?:" + "|".join(variants) + r"):\s*(?P<q>\"(?:[^\"\\]|\\.)*\")(,?)\s*$"
    )


def main() -> int:
    apply = "--apply" in sys.argv
    grid = grid_cards()
    records = cms_records()

    missing = [s for s in records if s not in grid]
    if missing:
        print("Cartes introuvables pour :", ", ".join(sorted(missing)))
        return 1

    wanted: dict[str, str] = {}
    for slug, (name, short) in grid.items():
        raw_name, raw_short = records[slug]
        if raw_name and raw_name != name:
            wanted[raw_name] = name
        if raw_short and raw_short != short:
            wanted[raw_short] = short

    lines = CONTENT.read_text(encoding="utf-8").splitlines(keepends=True)
    start = next(i for i, l in enumerate(lines) if MENU_START in l)
    end = next(i for i, l in enumerate(lines) if MENU_END in l and i > start)

    changes: list[tuple[str, str, str]] = []
    for i in range(start, end):
        for raw, target in wanted.items():
            m = key_pattern(raw).match(lines[i].rstrip("\r\n"))
            if not m:
                continue
            current = m.group("q")[1:-1]
            if current == target:
                break
            changes.append((raw, current, target))
            # Reconstruction : indentation + cle d'origine + nouvelle valeur.
            original = lines[i]
            indent = re.match(r"\s*", original).group(0)
            key_text = re.match(r"\s*(.+?):", original).group(1)
            ending = ",\n" if original.rstrip("\r\n").endswith(",") else "\n"
            lines[i] = f'{indent}{key_text}: "{target}"{ending}'
            break

    print(f"Paires a corriger : {len(changes)}")
    for raw, cur, target in changes:
        print(f"  {raw!r:58s} {cur!r:34s} -> {target!r}")

    if not changes:
        print("Rien a faire.")
        return 0
    if not apply:
        print("\nApercu seulement. Relancer avec --apply pour ecrire.")
        return 0

    BACKUP.mkdir(parents=True, exist_ok=True)
    shutil.copy2(CONTENT, BACKUP / CONTENT.name)
    CONTENT.write_text("".join(lines), encoding="utf-8", newline="")
    print(f"\nEcrit : {CONTENT.relative_to(ROOT)} (backup dans {BACKUP.relative_to(ROOT)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
