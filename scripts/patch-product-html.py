"""Aligne le HTML SSR des fiches menu sur les données réelles de la carte.

Corrige le H1, l'accroche, la description, les notes/allergènes/accord et les
textes alternatifs de l'image principale. Le runtime Framer est ensuite
stabilisé par site/framer/milkhouse-product.js.

Usage : python scripts/patch-product-html.py
"""
from __future__ import annotations

import html as htmlmod
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
products = json.loads((ROOT / "scripts" / "seo-products.json").read_text(encoding="utf-8"))


def replace_p_content(html: str, anchor: int, new_text: str) -> str:
    seg = html[anchor:anchor + 3000]
    ps = list(re.finditer(r'(<p\b[^>]*>)(.*?)(</p>)', seg, re.S))
    if len(ps) < 2:
        return html
    m = ps[1]
    start = anchor + m.start()
    end = anchor + m.end()
    new_p = m.group(1) + htmlmod.escape(new_text) + m.group(3)
    return html[:start] + new_p + html[end:]


def patch_file(path: Path, p: dict) -> list[str]:
    s = path.read_text(encoding="utf-8")
    notes = []

    # H1
    def h1_repl(m):
        return m.group(1) + htmlmod.escape(p["name"]) + m.group(3)
    s2, n = re.subn(r'(<h1\b[^>]*>)(.*?)(</h1>)', h1_repl, s, count=1, flags=re.S)
    s = s2

    # Accroche
    def p_repl(text):
        def _r(m):
            return m.group(1) + htmlmod.escape(text) + m.group(3)
        return _r
    s, n = re.subn(r'(<p class="framer-text framer-styles-preset-1l9d8d0"[^>]*>)(.*?)(</p>)', p_repl(p["shortLine"]), s, count=1, flags=re.S)
    # Description
    s, n = re.subn(r'(<p class="framer-text framer-styles-preset-1958ace"[^>]*>)(.*?)(</p>)', p_repl(p["description"]), s, count=1, flags=re.S)

    # Faits : notes, allergènes, accord
    for row_cls, value in (("framer-17ru6nr", p.get("notes", "")), ("framer-1v2oob6", p.get("allergens", "")), ("framer-1f3g6zz", p.get("pairsWith", ""))):
        if not value:
            continue
        j = s.find('class="' + row_cls + '"')
        if j < 0:
            continue
        seg = s[j:j + 3000]
        ps = list(re.finditer(r'(<p\b[^>]*>)(.*?)(</p>)', seg, re.S))
        if len(ps) < 2:
            continue
        m = ps[1]
        start = j + m.start()
        end = j + m.end()
        s = s[:start] + m.group(1) + htmlmod.escape(value) + m.group(3) + s[end:]

    # Image principale : alt
    j = s.find('class="framer-gjowuz"')
    if j >= 0:
        seg = s[j:j + 3500]
        m = re.search(r'<img\b[^>]*>', seg)
        if m:
            tag = m.group(0)
            new_tag = re.sub(r'\balt="[^"]*"', 'alt="' + htmlmod.escape(p["name"], quote=True) + '"', tag, count=1)
            if new_tag == tag and 'alt=' not in tag:
                new_tag = tag[:-1].rstrip() + ' alt="' + htmlmod.escape(p["name"], quote=True) + '">'
            s = s[:j + m.start()] + new_tag + s[j + m.end():]

    # Texte du configurateur « personnaliser votre <ancien nom> »
    m = re.search(r'personnaliser votre (?:<!-- -->)?([^<]+)', s)
    if m:
        old = m.group(1).strip()
        if old and old.lower() != p["name"].lower():
            s = s[:m.start(1)] + htmlmod.escape(p["name"]) + s[m.end(1):]

    path.write_text(s, encoding="utf-8", newline="")
    return notes


def main():
    for p in products["menu"]:
        path = SITE / p["url"].strip("/") / "index.html"
        patch_file(path, p)
    print(f"fiches menu alignées : {len(products['menu'])}")


if __name__ == "__main__":
    main()
