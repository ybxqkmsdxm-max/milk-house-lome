"""Génère site/sitemap.xml à partir des routes réellement servies par le site.

Routes incluses :
- pages principales (/, /menu, /shop, /about, /visit, /community, /privacy, /terms, /plan-du-site)
- fiches menu : uniquement les dossiers statiques (les fiches EXTRA_MENU_ITEMS
  sont rendues par le même modèle /menu/_item et canonicalisées : elles ne
  doivent pas être listées dans le sitemap pour éviter le contenu dupliqué)
- packs boutique : dossiers statiques de site/shop
- actualités : dossiers statiques de site/community

Usage :
    python scripts/generate-sitemap.py
"""

from __future__ import annotations

import re
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CONTENT_JS = SITE / "framer" / "milkhouse-content.js"

# Domaine Cloudflare Pages actuel. À adapter si un domaine personnalisé est branché.
BASE_URL = "https://milk-house-lome.pages.dev"

STATIC_PAGES = [
    ("/", "1.0", "weekly"),
    ("/menu", "0.9", "weekly"),
    ("/shop", "0.8", "weekly"),
    ("/visit", "0.8", "monthly"),
    ("/about", "0.7", "monthly"),
    ("/community", "0.6", "weekly"),
    ("/terms", "0.3", "yearly"),
    ("/privacy", "0.3", "yearly"),
    ("/plan-du-site", "0.2", "monthly"),
]

# Dossiers techniques à ne pas indexer
EXCLUDED_DIRS = {"_item", "_shots"}


def folder_slugs(collection: str) -> list[str]:
    base = SITE / collection
    return sorted(
        p.parent.name
        for p in base.glob("*/index.html")
        if p.parent.name not in EXCLUDED_DIRS
    )


def extra_menu_slugs() -> list[str]:
    source = CONTENT_JS.read_text(encoding="utf-8")
    start = source.find("const EXTRA_MENU_ITEMS")
    end = source.find("globalThis.__mhExtraMenuItems", start)
    if start < 0 or end < 0:
        return []
    return re.findall(r'slug:\s*"([^"]+)"', source[start:end])


def main() -> int:
    menu = folder_slugs("menu")
    shop = folder_slugs("shop")
    community = folder_slugs("community")

    entries: list[tuple[str, str, str]] = []
    entries.extend(STATIC_PAGES)
    for slug in menu:
        entries.append((f"/menu/{slug}", "0.6", "monthly"))
    for slug in shop:
        entries.append((f"/shop/{slug}", "0.6", "monthly"))
    for slug in community:
        entries.append((f"/community/{slug}", "0.5", "monthly"))

    # Dédoublonnage défensif en conservant l'ordre
    seen = set()
    unique = []
    for path, priority, changefreq in entries:
        if path in seen:
            continue
        seen.add(path)
        unique.append((path, priority, changefreq))

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for path, priority, changefreq in unique:
        loc = escape(BASE_URL.rstrip("/") + path)
        lines.append("  <url>")
        lines.append(f"    <loc>{loc}</loc>")
        lines.append(f"    <changefreq>{changefreq}</changefreq>")
        lines.append(f"    <priority>{priority}</priority>")
        lines.append("  </url>")
    lines.append("</urlset>")
    lines.append("")

    out = SITE / "sitemap.xml"
    out.write_text("\n".join(lines), encoding="utf-8", newline="\n")
    print(f"sitemap.xml : {len(unique)} URLs ({len(menu)} menu, {len(shop)} packs, {len(community)} actus)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
