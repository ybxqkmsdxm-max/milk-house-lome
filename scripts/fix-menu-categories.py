"""Corrige les categories CMS (filtres + fil d'Ariane) des fiches produit.

Les categories sont stockees dans le fichier CMS binaire Framer
(`site/framer/cms/.../WkkmaNJvJ-chunk-default-0.framercms`) sous forme
d'identifiants d'énumération de 9 caracteres. On remplace uniquement la
valeur du champ `kbuFGnOhW` de chaque fiche, sans toucher au reste du binaire
(les identifiants font tous exactement 9 caracteres, donc les longueurs
préfixées restent valides).

Usage :
    python scripts/fix-menu-categories.py           # apercu
    python scripts/fix-menu-categories.py --apply   # ecrit (backup auto)
"""

from __future__ import annotations

import re
import shutil
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHUNK = (ROOT / "site/framer/cms/kn4Oq0nzVWTMhr4qivTn/VYWvG1k1yI5yp8R41l1R"
         / "WkkmaNJvJ-chunk-default-0.framercms")
BACKUP = ROOT / "RECON/cms-backup-categories"

FREAKS = "AciDC8TZ8"
FRUITS = "TEmgVu2hu"
GAUFRES = "u2fZXATxS"
ALCOOL = "ggknwVirp"
DOUCEURS = "aE2FVHhpY"

NAMES = {
    FREAKS: "Freakshakes",
    FRUITS: "Fruits",
    GAUFRES: "Gaufres",
    ALCOOL: "Alcoolisés (+18)",
    DOUCEURS: "Douceurs",
}

# slug CMS -> categorie correcte (d'apres le produit reellement affiche)
TARGET = {
    "flat-white": FREAKS,             # creation du chef
    "cappuccino": FREAKS,             # cookies hookie
    "latte": FREAKS,                  # choco ora
    "dollop-mocha": FREAKS,           # freak magnum
    "cortado": FREAKS,                # kinder delice
    "espresso": FREAKS,               # petit classique
    "filter-of-the-day": GAUFRES,     # gaufre eclipse noire
    "iced-oat-latte": FREAKS,         # rainbow shake
    "cold-brew": FREAKS,              # grand pot chocolat glace
    "matcha-latte": FRUITS,           # pina shake
    "iced-matcha": FRUITS,            # tropical passion
    "hot-chocolate": GAUFRES,         # gaufre nutella chantilly
    "chai": GAUFRES,                  # gaufre caramel beurre sale
    "butter-croissant": GAUFRES,      # gaufre traditionnelle au sucre
    "almond-croissant": GAUFRES,      # gaufre nutella fondant
    "pain-au-chocolat": GAUFRES,      # gaufre pepites chocolat
    "cinnamon-bun": GAUFRES,          # gaufre cannelle miel
    "blueberry-muffin": FRUITS,       # milkshake fraise velours (fruit)
    "avocado-toast": ALCOOL,          # velours baileys (+18)
    "eggs-benedict": ALCOOL,          # black & white oreo (+18)
    "granola-bowl": FRUITS,           # coco passion
    "pancake-stack": ALCOOL,          # sunset colada (+18)
    "carrot-cake": GAUFRES,           # gaufre speculos
    "tiramisu": FREAKS,               # king shake caramel
    "basque-cheesecake": GAUFRES,     # gaufre choco-mangue
    "chocolate-chip-cookie": GAUFRES,  # gaufre croustillante
}

# slug + categorie actuelle, dans le binaire
RECORD = re.compile(
    rb"\x00\x00\x00\x09y2Q4Awl5i\x0c\x00\x00\x00([\x00-\xff])"
    rb"([a-z0-9\-]{1,40})"
    rb"\x00\x00\x00\x09kbuFGnOhW\x05\x00\x00\x00\x09([A-Za-z0-9_]{9})"
)


PAGE_ID = re.compile(r"AciDC8TZ8|TEmgVu2hu|u2fZXATxS|ggknwVirp|aE2FVHhpY")
IDX = CHUNK.with_name("WkkmaNJvJ-indexes-default-0.framercms")
SLUG_IN_RECORD = re.compile(
    rb"\x00\x00\x00\x09y2Q4Awl5i\x0c\x00\x00\x00[\x00-\xff]([a-z0-9\-]{1,40})"
)
ENTRY_SIZE = 24  # 0x05 + uint32 len + 9-char id + uint16 + uint32 offset + uint32 length


def patch_index(chunk: bytes, apply: bool) -> list[tuple[str, str, str]]:
    """Remet l'index de categorie en phase avec le chunk.

    Le filtre du menu lit un index trie par valeur d'enumeration. Modifier le
    chunk sans l'index casse la requete (le filtre ne renvoie plus rien), d'ou
    la reecriture complete du bloc, avec la meme taille (entrees de 24 octets).
    """
    data = IDX.read_bytes()
    start = data.find(b"kbuFGnOhW")
    if start < 0:
        return []
    pos = start + len(b"kbuFGnOhW")
    count = struct.unpack(">I", data[pos:pos + 4])[0]
    pos += 4
    entries = []
    for k in range(count):
        raw = data[pos + k * ENTRY_SIZE:pos + (k + 1) * ENTRY_SIZE]
        if len(raw) < ENTRY_SIZE or raw[0] != 0x05:
            return []
        value = raw[5:14].decode("ascii")
        _, off, length = struct.unpack(">HII", raw[14:24])
        seg = chunk[off:off + length]
        m = SLUG_IN_RECORD.search(seg)
        slug = m.group(1).decode() if m else ""
        entries.append([value, off, raw, slug])

    changes = []
    for entry in entries:
        value, off, raw, slug = entry
        target = TARGET.get(slug)
        if target and target != value:
            changes.append((slug, value, target))
            entry[2] = raw[:5] + target.encode() + raw[14:]

    if not changes:
        return []

    entries.sort(key=lambda e: (e[2][5:14], e[1]))
    if apply:
        BACKUP.mkdir(parents=True, exist_ok=True)
        shutil.copy2(IDX, BACKUP / IDX.name)
        out = bytearray(data)
        blk = b"".join(e[2] for e in entries)
        out[pos:pos + count * ENTRY_SIZE] = blk
        IDX.write_bytes(out)
    return changes


def patch_pages(apply: bool) -> list[tuple[str, str, str]]:
    """Corrige l'identifiant de categorie present dans le HTML de chaque fiche.

    Chaque fiche produit embarque une seule fois l'id de sa categorie (dans les
    donnees de handover Framer). C'est cette valeur qui alimente le fil
    d'Ariane cote client, d'ou la double correction binaire + HTML.
    """
    todo = []
    for slug, target in sorted(TARGET.items()):
        page = ROOT / "site/menu" / slug / "index.html"
        if not page.exists():
            continue
        html = page.read_text(encoding="utf-8")
        ids = PAGE_ID.findall(html)
        if len(ids) != 1 or ids[0] == target:
            continue
        todo.append((slug, ids[0], target))
        if apply:
            BACKUP.mkdir(parents=True, exist_ok=True)
            dest = BACKUP / "pages" / slug
            dest.mkdir(parents=True, exist_ok=True)
            shutil.copy2(page, dest / "index.html")
            page.write_text(html.replace(ids[0], target, 1), encoding="utf-8")
    return todo


def main() -> int:
    apply = "--apply" in sys.argv
    data = CHUNK.read_bytes()
    out = bytearray(data)
    found = set()
    changes = []

    for m in RECORD.finditer(data):
        start, end = m.span()
        slug = m.group(2).decode()
        current = m.group(3).decode()
        found.add(slug)
        target = TARGET.get(slug)
        if not target or target == current:
            continue
        changes.append((slug, current, target))
        value_start = end - 9
        out[value_start:end] = target.encode()

    missing = sorted(set(TARGET) - found)

    print(f"Fiches lues : {len(found)} | a corriger : {len(changes)}")
    for slug, cur, tgt in changes:
        print(f"  {slug:24s} {NAMES.get(cur, cur):18s} -> {NAMES[tgt]}")
    if missing:
        print("Slugs introuvables :", ", ".join(missing))

    page_changes = patch_pages(apply)
    if page_changes:
        print(f"\nFils d'Ariane (HTML) a corriger : {len(page_changes)}")
        for slug, cur, tgt in page_changes:
            print(f"  {slug:24s} {NAMES.get(cur, cur):18s} -> {NAMES[tgt]}")

    index_changes = patch_index(data, apply)
    if index_changes:
        print(f"\nIndex de filtre a corriger : {len(index_changes)}")
        for slug, cur, tgt in index_changes:
            print(f"  {slug:24s} {NAMES.get(cur, cur):18s} -> {NAMES[tgt]}")

    if not changes and not missing and not page_changes and not index_changes:
        print("Rien a faire.")
        return 0

    if not apply:
        print("\nApercu seulement. Relancer avec --apply pour ecrire.")
        return 0

    if changes:
        BACKUP.mkdir(parents=True, exist_ok=True)
        shutil.copy2(CHUNK, BACKUP / CHUNK.name)
        CHUNK.write_bytes(out)
        print(f"\nEcrit : {CHUNK.relative_to(ROOT)} (backup dans {BACKUP.relative_to(ROOT)})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
