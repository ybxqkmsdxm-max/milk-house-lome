"""Nettoie les routes héritées du modèle café et les liens sociaux.

1. Renomme les 26 fiches menu et les 10 packs qui utilisaient encore les slugs
   Dollop (flat-white, dollop-mocha, house-blend...) vers des slugs Milk House
   (creation-du-chef, freak-magnum, box-duo-classique...).
   - binaires CMS Framer (.framercms) : champ slug + index reconstruits
   - dossiers statiques site/menu/<slug> et site/shop/<slug>
   - HTML statiques (canonical, og:url, liens, données hydratées)
   - modules JS qui portent des pathVariables codés en dur
   - index de recherche
2. Pointe Instagram vers le vrai compte @milkhouse_lome et retire les liens
   factices TikTok / YouTube / LinkedIn (aucun compte confirmé).

Usage :
    python scripts/fix-routes-socials.py           # aperçu (aucune écriture)
    python scripts/fix-routes-socials.py --apply   # écrit les fichiers
"""

from __future__ import annotations

import json
import re
import shutil
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
FRAMER = SITE / "framer"
SITES_DIR = FRAMER / "sites" / "7LRzesjorz1wolLjjO9TaQ"

MENU_MAP = {
    "flat-white": "creation-du-chef",
    "cappuccino": "cookies-hookie",
    "latte": "choco-ora",
    "dollop-mocha": "freak-magnum",
    "cortado": "kinder-delice",
    "espresso": "king-shake-caramel",
    "filter-of-the-day": "freak-nutella-mms",
    "iced-oat-latte": "rainbow-shake",
    "cold-brew": "freakshake-speculos",
    "matcha-latte": "pina-shake",
    "iced-matcha": "tropical-passion",
    "hot-chocolate": "milkshake-fraise-velours",
    "chai": "coco-passion",
    "butter-croissant": "gaufre-traditionnelle-sucre",
    "almond-croissant": "gaufre-nutella",
    "pain-au-chocolat": "gaufre-eclipse-noire",
    "cinnamon-bun": "gaufre-caramel-beurre-sale",
    "blueberry-muffin": "gaufre-speculos",
    "avocado-toast": "velours-baileys",
    "eggs-benedict": "black-white-oreo",
    "granola-bowl": "choco-rhum",
    "pancake-stack": "sunset-colada",
    "carrot-cake": "gaufre-choco-mangue",
    "tiramisu": "exotic-passion",
    "basque-cheesecake": "peppermint-dream",
    "chocolate-chip-cookie": "rainbow-cake",
}

SHOP_MAP = {
    "house-blend": "box-duo-classique",
    "finca-la-esperanza": "box-fruits-tropicaux",
    "kochere": "coffret-soiree-cocktail",
    "decaf-dont-care": "pack-gaufres-shakes",
    "dollop-mug": "gobelet-collector",
    "keep-cup": "mug-isotherme",
    "tote-bag": "tote-bag-milk-house",
    "bean-canister": "pack-anniversaire-freaks",
    "monthly-subscription": "formule-3-freaks",
    "gift-card": "carte-cadeau",
}

IG_REAL = "https://instagram.com/milkhouse_lome"

CMS_COLLECTIONS = [
    # (chemin relatif dans site/framer/{cms,modules}, champ slug, map, module JS)
    (
        "kn4Oq0nzVWTMhr4qivTn/VYWvG1k1yI5yp8R41l1R/WkkmaNJvJ",
        "y2Q4Awl5i",
        MENU_MAP,
        "WkkmaNJvJ.Buv2cvwR.mjs",
    ),
    (
        "RMZReWCHUq3rvUfc2D0A/65WJ4nGxwxspBVclRBlG/gfF9jJiqA",
        "C3ywu19Wg",
        SHOP_MAP,
        "gfF9jJiqA.XtbBAM51.mjs",
    ),
]

# ---------- Binaire CMS Framer (.framercms) ----------

LEN_TYPES = {0x05, 0x07, 0x09, 0x0A, 0x0B, 0x0C}


def read_typed(buf: bytes, pos: int):
    start = pos
    t = buf[pos]
    pos += 1
    if t == 0:
        return buf[start:pos], None, pos
    if t in (1, 2, 3):
        return buf[start:pos + 1], buf[pos:pos + 1], pos + 1
    if t in (4, 6, 8):
        return buf[start:pos + 8], buf[pos:pos + 8], pos + 8
    if t in LEN_TYPES:
        n = struct.unpack(">I", buf[pos:pos + 4])[0]
        pos += 4
        raw_val = buf[pos:pos + n]
        pos += n
        return buf[start:pos], raw_val, pos
    raise ValueError(f"Type CMS inconnu 0x{t:02x} à l'offset {start}")


def encode_string_key(value: str, type_byte: int = 0x0C) -> bytes:
    raw = value.encode("utf-8")
    return bytes([type_byte]) + struct.pack(">I", len(raw)) + raw


def parse_blocks(data: bytes):
    pos = 0
    blocks = []
    while pos < len(data):
        hlen = struct.unpack(">I", data[pos:pos + 4])[0]
        hdr = data[pos + 4:pos + 4 + hlen]
        pos += 4 + hlen
        nfields = data[pos]
        pos += 1
        fields = []
        for _ in range(nfields):
            n = struct.unpack(">I", data[pos:pos + 4])[0]
            pos += 4
            fields.append(data[pos:pos + n].decode("utf-8"))
            pos += n
        count = struct.unpack(">I", data[pos:pos + 4])[0]
        pos += 4
        entries = []
        for _ in range(count):
            keys_raw = []
            keys_val = []
            for _ in fields:
                kraw, kval, pos = read_typed(data, pos)
                keys_raw.append(kraw)
                keys_val.append(kval)
            u16, off, length = struct.unpack(">HII", data[pos:pos + 10])
            pos += 10
            entries.append(
                {"keys_raw": keys_raw, "keys_val": keys_val, "u16": u16, "off": off, "len": length}
            )
        blocks.append({"hdr": hdr, "fields": fields, "entries": entries})
    return blocks


def serialize_blocks(blocks) -> bytes:
    out = bytearray()
    for block in blocks:
        hdr = block["hdr"]
        fields = block["fields"]
        out += struct.pack(">I", len(hdr)) + hdr
        out += bytes([len(fields)])
        for field in fields:
            fb = field.encode("utf-8")
            out += struct.pack(">I", len(fb)) + fb
        out += struct.pack(">I", len(block["entries"]))
        for entry in block["entries"]:
            for raw in entry["keys_raw"]:
                out += raw
            out += struct.pack(">HII", entry["u16"], entry["off"], entry["len"])
    return bytes(out)


def parse_record(buf: bytes, off: int, length: int):
    end = off + length
    pos = off
    nfields = struct.unpack(">H", buf[pos:pos + 2])[0]
    pos += 2
    fields = []
    for _ in range(nfields):
        name_start = pos
        n = struct.unpack(">I", buf[pos:pos + 4])[0]
        pos += 4
        name = buf[pos:pos + n].decode("utf-8")
        pos += n
        val_raw, val_bytes, pos = read_typed(buf, pos)
        fields.append(
            {
                "name": name,
                "header": buf[name_start:name_start + 4 + n],
                "val_raw": val_raw,
                "val": val_bytes if isinstance(val_bytes, (bytes, type(None))) else val_bytes,
                "val_type": val_raw[0],
            }
        )
    if pos != end:
        raise ValueError(f"Record incohérent: attendu {end}, lu {pos}")
    return fields


def serialize_record(fields) -> bytes:
    out = bytearray(struct.pack(">H", len(fields)))
    for field in fields:
        out += field["header"] + field["val_raw"]
    return bytes(out)


def block_ranges(data: bytes):
    """Bornes [début, fin) de chaque bloc d'un fichier index Framer."""
    pos = 0
    ranges = []
    while pos < len(data):
        start = pos
        hlen = struct.unpack(">I", data[pos:pos + 4])[0]
        pos += 4 + hlen
        nfields = data[pos]
        pos += 1
        for _ in range(nfields):
            n = struct.unpack(">I", data[pos:pos + 4])[0]
            pos += 4 + n
        count = struct.unpack(">I", data[pos:pos + 4])[0]
        pos += 4
        for _ in range(count):
            for _ in range(nfields):
                t = data[pos]
                pos += 1
                if t == 0:
                    pass
                elif t in (1, 2, 3):
                    pos += 1
                elif t in (4, 6, 8):
                    pos += 8
                else:
                    n = struct.unpack(">I", data[pos:pos + 4])[0]
                    pos += 4 + n
            pos += 10
        ranges.append((start, pos))
    return ranges


def patch_index_ranges(module_name: str, index_bytes: bytes, apply: bool) -> None:
    """Réaligne les range:{from,to} codés en dur dans le module de collection."""
    module_path = SITES_DIR / module_name
    text = module_path.read_text(encoding="utf-8")
    matches = list(re.finditer(r"range:\{from:(\d+),to:(\d+)\}", text))
    ranges = block_ranges(index_bytes)
    if not matches:
        return
    if len(matches) != len(ranges):
        raise RuntimeError(
            f"{module_name}: {len(matches)} ranges dans le module, {len(ranges)} blocs dans l'index"
        )
    parts = []
    last = 0
    for match, (start, end) in zip(matches, ranges):
        parts.append(text[last:match.start()])
        parts.append(f"range:{{from:{start},to:{end}}}")
        last = match.end()
    parts.append(text[last:])
    print(f"  Ranges index : {module_name}")
    if apply:
        module_path.write_text("".join(parts), encoding="utf-8", newline="")


def patch_collection(rel_base: str, slug_field: str, mapping: dict[str, str], apply: bool) -> bytes:
    new_index = b""
    for folder in ("cms", "modules"):
        base = FRAMER / folder / rel_base
        chunk_path = base.with_name(base.name + "-chunk-default-0.framercms")
        idx_path = base.with_name(base.name + "-indexes-default-0.framercms")
        chunk = chunk_path.read_bytes()
        index_data = idx_path.read_bytes()

        blocks = parse_blocks(index_data)
        if serialize_blocks(blocks) != index_data:
            raise RuntimeError(f"Round-trip index impossible pour {idx_path}")

        # Records physiques : bloc 0 (index id), trié par offset.
        id_block = blocks[0]
        ranges = sorted((e["off"], e["len"]) for e in id_block["entries"])
        count = struct.unpack(">I", chunk[:4])[0]
        if count != len(ranges):
            raise RuntimeError(f"{chunk_path}: {count} records annoncés, {len(ranges)} dans l'index")
        if ranges[0][0] != 4 or ranges[-1][0] + ranges[-1][1] != len(chunk):
            raise RuntimeError(f"{chunk_path}: plage de records inattendue")

        new_chunk = bytearray(struct.pack(">I", count))
        range_map = {}
        changed = {}
        for off, length in ranges:
            fields = parse_record(chunk, off, length)
            if serialize_record(fields) != chunk[off:off + length]:
                raise RuntimeError(f"Round-trip record impossible dans {chunk_path} @{off}")
            slug_field_rec = next((f for f in fields if f["name"] == slug_field), None)
            if slug_field_rec:
                old_slug = slug_field_rec["val"].decode("utf-8")
                if old_slug in mapping:
                    new_slug = mapping[old_slug]
                    slug_field_rec["val"] = new_slug.encode("utf-8")
                    slug_field_rec["val_raw"] = (
                        bytes([0x0C]) + struct.pack(">I", len(slug_field_rec["val"])) + slug_field_rec["val"]
                    )
                    changed[old_slug] = new_slug
            record_bytes = serialize_record(fields)
            new_off = len(new_chunk)
            new_chunk += record_bytes
            range_map[(off, length)] = (new_off, len(record_bytes))

        if set(changed) != set(mapping):
            missing = sorted(set(mapping) - set(changed))
            raise RuntimeError(f"{chunk_path}: slugs introuvables dans le binaire: {missing}")

        # Index : mettre à jour les clés slug + tous les offsets/longueurs.
        for block in blocks:
            fields = block["fields"]
            for entry in block["entries"]:
                for i, field_name in enumerate(fields):
                    if field_name == slug_field:
                        old_slug = entry["keys_val"][i].decode("utf-8")
                        if old_slug in mapping:
                            new_slug = mapping[old_slug]
                            type_byte = entry["keys_raw"][i][0]
                            entry["keys_raw"][i] = encode_string_key(new_slug, type_byte)
                            entry["keys_val"][i] = new_slug.encode("utf-8")
                try:
                    entry["off"], entry["len"] = range_map[(entry["off"], entry["len"])]
                except KeyError as exc:
                    raise RuntimeError(
                        f"{idx_path}: entrée index (off={entry['off']}, len={entry['len']}) introuvable"
                    ) from exc
            if fields and fields[0] == slug_field:
                block["entries"].sort(key=lambda e: tuple(v for v in e["keys_val"]))

        new_index = serialize_blocks(blocks)
        # Vérifie que le nouvel index se relit intégralement.
        parse_blocks(new_index)

        print(
            f"  {folder}/{rel_base.rsplit('/', 1)[-1]}: "
            f"chunk {len(chunk)} -> {len(new_chunk)} o, index {len(index_data)} -> {len(new_index)} o, "
            f"{len(changed)} slugs renommés"
        )
        if apply:
            chunk_path.write_bytes(bytes(new_chunk))
            idx_path.write_bytes(new_index)
    return new_index


# ---------- HTML, routes et modules JS ----------

def all_html_files():
    return [p for p in SITE.rglob("*.html") if "_shots" not in p.parts]


def apply_slug_map_to_html(text: str, mapping: dict[str, str], collection: str) -> str:
    """Remplace les liens, métadonnées et valeurs sérialisées d'une collection."""
    for old, new in mapping.items():
        esc = re.escape(old)
        # /menu/<slug>, /shop/<slug>, ./menu/<slug>, ../menu/<slug>...
        text = re.sub(
            rf"(/(?:{collection}/)?){esc}(?![A-Za-z0-9_\-])",
            lambda m: m.group(1) + new,
            text,
        )
        # Liens frères ./<slug> (fiches d'une même collection)
        text = re.sub(
            rf"(?<![\w/\-])\./{esc}(?![A-Za-z0-9_\-])",
            f"./{new}",
            text,
        )
        # Valeurs sérialisées (JSON, attributs échappés, entités HTML)
        text = text.replace(f'"{old}"', f'"{new}"')
        text = text.replace(f'\\"{old}\\"', f'\\"{new}\\"')
        text = text.replace(f"&quot;{old}&quot;", f"&quot;{new}&quot;")
    return text


def patch_html(apply: bool) -> None:
    targets = []
    for path in all_html_files():
        text = path.read_text(encoding="utf-8")
        orig = text
        is_menu = "menu" in path.parts
        is_shop = "shop" in path.parts
        if path == SITE / "index.html":
            text = apply_slug_map_to_html(text, MENU_MAP, "menu")
            text = apply_slug_map_to_html(text, SHOP_MAP, "shop")
        elif is_menu:
            text = apply_slug_map_to_html(text, MENU_MAP, "menu")
        elif is_shop:
            text = apply_slug_map_to_html(text, SHOP_MAP, "shop")
        if text != orig:
            targets.append(path)
            if apply:
                path.write_text(text, encoding="utf-8", newline="")
    print(f"  HTML mis à jour : {len(targets)} fichiers")
    for path in targets:
        print(f"    - {path.relative_to(ROOT)}")


def rename_directories(apply: bool) -> None:
    for collection, mapping, prefix in (
        ("menu", MENU_MAP, "/menu/"),
        ("shop", SHOP_MAP, "/shop/"),
    ):
        for old, new in mapping.items():
            src = SITE / collection / old
            dst = SITE / collection / new
            if not src.exists() and not dst.exists():
                raise RuntimeError(f"Dossier introuvable: {src}")
            print(f"  {src.relative_to(ROOT)} -> {dst.relative_to(ROOT)}")
            if apply:
                if dst.exists():
                    raise RuntimeError(f"Destination déjà existante: {dst}")
                src.rename(dst)


def patch_js_chunks(apply: bool) -> None:
    chunk_dir = SITES_DIR
    menu_pats = [
        (rf"(pathVariables:\{{y2Q4Awl5i:`){re.escape(old)}(`\}})", new)
        for old, new in MENU_MAP.items()
    ]
    shop_pats = [
        (rf"(pathVariables:\{{C3ywu19Wg:`){re.escape(old)}(`\}})", new)
        for old, new in SHOP_MAP.items()
    ]
    for path in sorted(chunk_dir.glob("*.mjs")):
        text = path.read_text(encoding="utf-8")
        orig = text
        for pat, new in menu_pats + shop_pats:
            text = re.sub(pat, lambda m, n=new: m.group(1) + n + m.group(2), text)
        if text != orig:
            print(f"  Chunk JS : {path.name}")
            if apply:
                path.write_text(text, encoding="utf-8", newline="")


def patch_search_indexes(apply: bool) -> None:
    for path in sorted(SITES_DIR.glob("searchIndex-*.json")):
        text = path.read_text(encoding="utf-8")
        orig = text
        for old, new in MENU_MAP.items():
            text = text.replace(f'"/menu/{old}":', f'"/menu/{new}":')
        for old, new in SHOP_MAP.items():
            text = text.replace(f'"/shop/{old}":', f'"/shop/{new}":')
        if text != orig:
            print(f"  Index de recherche : {path.name}")
            if apply:
                path.write_text(text, encoding="utf-8", newline="")


# ---------- Réseaux sociaux ----------

FAKE_NETWORKS = ("TikTok", "YouTube", "LinkedIn")


def strip_fake_social_anchors(text: str) -> str:
    for network in FAKE_NETWORKS:
        text = re.sub(
            rf'<a\b[^>]*aria-label="{network}"[^>]*>.*?</a>',
            "",
            text,
            flags=re.S,
        )
    return text


def fix_instagram_urls(text: str) -> str:
    # Remplace uniquement les URLs nues (sans chemin), pas /milkhouse_lome déjà présent.
    return re.sub(
        r"https://(?:www\.)?instagram\.com(?![A-Za-z0-9._\-/])",
        IG_REAL,
        text,
    )


def remove_js_social_node(text: str, node_id: str, tail_marker: str) -> str:
    marker = f"nodeId:`{node_id}`"
    i = text.find(marker)
    if i < 0:
        return text
    start = text.rfind("x(V,{", 0, i)
    if start < 0:
        raise RuntimeError(f"Début du nœud social {node_id} introuvable")
    end_marker = tail_marker
    j = text.find(end_marker, i)
    if j < 0:
        raise RuntimeError(f"Fin du nœud social {node_id} introuvable")
    end = j + len(end_marker)
    # Retire aussi la virgule qui précédait le nœud dans le tableau children.
    if start > 0 and text[start - 1] == ",":
        start -= 1
    elif end < len(text) and text[end] == ",":
        end += 1
    return text[:start] + text[end:]


def patch_socials(apply: bool) -> None:
    # 1. HTML : Instagram réel + retrait des faux réseaux.
    html_changed = 0
    for path in all_html_files():
        text = path.read_text(encoding="utf-8")
        orig = text
        text = strip_fake_social_anchors(text)
        text = fix_instagram_urls(text)
        if text != orig:
            html_changed += 1
            if apply:
                path.write_text(text, encoding="utf-8", newline="")
    print(f"  HTML sociaux : {html_changed} fichiers")

    # 2. Chunks JS : Instagram réel + retrait des icônes factices du footer.
    for path in sorted(SITES_DIR.glob("*.mjs")):
        text = path.read_text(encoding="utf-8")
        orig = text
        text = fix_instagram_urls(text)
        if path.name.startswith("script_main"):
            text = remove_js_social_node(
                text, "YTFOfWY60",
                "children:x(Ut,{animated:!1,className:`framer-8izu2q`,ezTt3ayMo:!0,layoutId:`NHUx_mbYi`,lschgej4H:!0,qxTvv_EBh:!0})})})",
            )
            text = remove_js_social_node(
                text, "CVWtpBbYb",
                "children:x(yt,{animated:!1,className:`framer-19errvp`,ezTt3ayMo:!0,layoutId:`LAAW4TzBP`,lschgej4H:!0,qxTvv_EBh:!0})})})",
            )
            text = remove_js_social_node(
                text, "one3AX84o",
                "children:x(Dt,{animated:!1,className:`framer-1dakicf`,ezTt3ayMo:!0,layoutId:`aTalQqp0m`,lschgej4H:!0,qxTvv_EBh:!0})})})",
            )
        if text != orig:
            print(f"  Chunk JS sociaux : {path.name}")
            if apply:
                path.write_text(text, encoding="utf-8", newline="")


def bump_chunk_version(apply: bool) -> None:
    """Force le rechargement des modules JS modifiés (?v=mh2026bb)."""
    changed = 0
    for path in all_html_files():
        text = path.read_text(encoding="utf-8")
        orig = text
        text = re.sub(r"(\?v=)mh2026b[a-z0-9]*", r"\1mh2026bb", text)
        if text != orig:
            changed += 1
            if apply:
                path.write_text(text, encoding="utf-8", newline="")
    print(f"  Version des chunks passée à mh2026bb : {changed} fichiers HTML")


def main() -> int:
    apply = "--apply" in sys.argv
    print("== Binaires CMS ==")
    for rel_base, slug_field, mapping, module_name in CMS_COLLECTIONS:
        new_index = patch_collection(rel_base, slug_field, mapping, apply)
        patch_index_ranges(module_name, new_index, apply)
    print("== HTML ==")
    patch_html(apply)
    print("== Dossiers de routes ==")
    rename_directories(apply)
    print("== Modules JS ==")
    patch_js_chunks(apply)
    patch_search_indexes(apply)
    print("== Réseaux sociaux ==")
    patch_socials(apply)
    bump_chunk_version(apply)
    print("\nAperçu seulement. Relancer avec --apply pour écrire." if not apply else "\nTerminé.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
