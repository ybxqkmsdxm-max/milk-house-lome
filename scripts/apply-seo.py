"""Applique le socle SEO technique à toutes les pages statiques Milk House Lomé.

- Titles uniques (50–60 caractères) et meta descriptions uniques (120–160)
- Canonicals / og:url / og:image absolus
- Balise de validation Google Search Console
- JSON-LD : IceCreamShop, WebSite, WebPage, BreadcrumbList, Product/Article/ItemList
- Fil d'Ariane visible + lien « Plan du site » dans le footer
- Bio d'auteur E-E-A-T sur les actualités
- Liens internes cassés /roastery corrigés, lazy-loading des images secondaires

Usage : python scripts/apply-seo.py [--dry]
"""
from __future__ import annotations

import html as htmlmod
import json
import os
import re
import sys
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
BASE = "https://milk-house-lome.pages.dev"
SITE_NAME = "Milk House Lomé"
VERIFICATION = "U_8HxS2iRPnZfKbmWbHBRMCiG4Ytm3Lcrs3V1dlGn_g"
HERO_IMAGE = "/framer/images/WQa446DhAWns4kqj1FH4EqMKD0.jpg"
DRY = "--dry" in sys.argv

products = json.loads((ROOT / "scripts" / "seo-products.json").read_text(encoding="utf-8"))
MENU = {p["url"]: p for p in products["menu"]}
SHOP = {p["url"]: p for p in products["shop"]}

STATIC_META = {
    "/": {
        "title": "Milk House Lomé — Glacier & Bar à Milkshakes à Avénou",
        "desc": "Milk House Lomé : glacier artisanal et bar à milkshakes gourmands à Avénou (La Bodega), Lomé. Freakshakes, gaufres chaudes, commande et livraison à Lomé.",
        "label": "Accueil",
        "page_type": "WebPage",
    },
    "/menu": {
        "title": "Carte Milk House Lomé : Milkshakes, Gaufres & Glaces",
        "desc": "Découvrez la carte Milk House Lomé à Avénou : freakshakes, milkshakes aux fruits, gaufres chaudes, crêpes et glaces artisanales à emporter ou en livraison.",
        "label": "La carte",
        "page_type": "CollectionPage",
    },
    "/shop": {
        "title": "Packs & Box à Partager — Milk House Lomé à Avénou (Togo)",
        "desc": "Packs, coffrets et formules Milk House Lomé à partager ou à offrir : box de milkshakes, gaufres, accessoires et cartes cadeaux dès 5 000 FCFA, livraison à Lomé.",
        "label": "Packs & box",
        "page_type": "CollectionPage",
    },
    "/about": {
        "title": "L’histoire de Milk House Lomé — Glacier Artisanal à Avénou",
        "desc": "Découvrez Milk House Lomé, glacier artisanal et bar à milkshakes à Avénou (La Bodega) : recettes maison, produits frais et accueil chaleureux à Lomé.",
        "label": "Notre maison",
        "page_type": "AboutPage",
    },
    "/visit": {
        "title": "Nous Trouver à Avénou — Milk House Lomé (La Bodega)",
        "desc": "Retrouvez Milk House Lomé à Avénou (La Bodega), rue Pharmacie de la Cité : horaires, accès, carte et livraison à Lomé. Ouvert jusqu’à 23h, 7j/7.",
        "label": "Nous trouver",
        "page_type": "ContactPage",
    },
    "/community": {
        "title": "Actualités & Nouveautés à Avénou — Milk House Lomé",
        "desc": "Nouvelles recettes, éditions limitées et conseils milkshakes de Milk House Lomé à Avénou : suivez l’actualité du glacier et bar à milkshakes à Lomé.",
        "label": "Actualités",
        "page_type": "CollectionPage",
    },
    "/privacy": {
        "title": "Politique de Confidentialité & Données — Milk House Lomé",
        "desc": "Politique de confidentialité de Milk House Lomé : commandes, WhatsApp, livraison à Lomé, sécurité, conservation des données et exercice de vos droits.",
        "label": "Confidentialité",
        "page_type": "WebPage",
    },
    "/terms": {
        "title": "Conditions d’Utilisation & Commandes — Milk House Lomé",
        "desc": "Conditions d’utilisation de Milk House Lomé : commandes, horaires, retrait à Avénou, livraison à Lomé, prix en FCFA, réservations et mentions pratiques.",
        "label": "Conditions",
        "page_type": "WebPage",
    },
    "/plan-du-site": {
        "title": "Plan du Site Complet — Toutes les Pages Milk House Lomé",
        "desc": "Plan du site Milk House Lomé : carte complète, freakshakes, gaufres, glaces, packs boutique, actualités et infos pratiques pour commander à Lomé.",
        "label": "Plan du site",
        "page_type": "WebPage",
    },
}

COMMUNITY = {
    "/community/cupping-at-the-roastery": {
        "title": "Top 5 des Freakshakes Incontournables — Milk House Lomé",
        "desc": "Création du chef, cookies hookie, choco ora ou freak magnum : notre sélection des freakshakes incontournables à déguster à Avénou (La Bodega) à Lomé.",
        "label": "Les incontournables freakshakes",
    },
    "/community/iced-latte-the-right-way": {
        "title": "Fraîcheur Tropicale : Nos Milkshakes aux Fruits — Milk House",
        "desc": "Ananas, fruit de la passion, coco ou mangue : découvrez nos milkshakes aux fruits frais préparés minute à Avénou, parfaits pour les après-midis à Lomé.",
        "label": "Fraîcheur tropicale à Lomé",
    },
    "/community/latte-art-club": {
        "title": "Soirées Milkshake (+18) à La Bodega — Milk House Lomé",
        "desc": "Velours baileys, sunset colada, choco rhum ou black & white oréo : découvrez nos milkshakes alcoolisés (+18) à savourer en soirée à La Bodega, Avénou.",
        "label": "Soirées milkshake (+18)",
    },
    "/community/meet-marta-from-la-esperanza": {
        "title": "Zoom sur Nos Fruits Frais du Marché — Milk House Lomé",
        "desc": "Ananas, mangue, coco et fruits de la passion : comment nous sélectionnons chaque semaine les fruits frais du marché de Lomé pour nos milkshakes et glaces.",
        "label": "Zoom sur nos fruits frais",
    },
    "/community/our-brown-butter-cookie": {
        "title": "Classique ou Grand Pot : Choisir Son Format — Milk House",
        "desc": "Petit pot ou grand pot (+2 000 FCFA) : choisissez votre base glacée vanille, chocolat, fraise, caramel ou oréo pour composer votre milkshake à Lomé.",
        "label": "Classique ou grand pot",
    },
    "/community/pumpkin-bun-week": {
        "title": "Semaine Gaufres Chaudes : Nos Recettes — Milk House Lomé",
        "desc": "Gaufres dorées minute au Nutella, caramel beurre salé, spéculos ou choco-mangue : découvrez notre semaine gaufres chaudes à la carte Milk House Lomé.",
        "label": "Semaine gaufres chaudes",
    },
    "/community/the-best-cafetiere-at-home": {
        "title": "Composer le Milkshake Parfait à la Maison — Milk House",
        "desc": "Choisissez votre base glacée, votre format et vos toppings pour composer un milkshake onctueux comme au bar Milk House Lomé. Nos conseils simples pour réussir.",
        "label": "Composer le milkshake parfait",
    },
    "/community/why-we-roast-on-tuesdays": {
        "title": "Bienvenue à Avénou, au Cœur de La Bodega — Milk House",
        "desc": "Horaires, accès, terrasse et bonnes raisons de venir : notre guide pratique pour trouver Milk House Lomé à Avénou (La Bodega) et commander rapidement à Lomé.",
        "label": "Bienvenue à Avénou (La Bodega)",
    },
}

CAT_LABELS = {
    "Box & Packs": "Pack à partager",
    "Accessoires": "Accessoire",
    "Cartes Cadeaux": "Carte cadeau",
}


def product_category(item, is_menu: bool) -> str:
    n = item["name"].lower()
    if not is_menu:
        return CAT_LABELS.get(item["category"], "Pack Milk House")
    if "gaufre" in n:
        return "Gaufre"
    if "crêpe" in n or "crepe" in n:
        return "Crêpe"
    if n.startswith("glace"):
        return "Glace artisanale"
    if "cake" in n:
        return "Dessert"
    if "(+18)" in n:
        return "Milkshake (+18)"
    return "Milkshake"


USED_TITLES = set()


def choose_title(candidates: list[str]) -> str:
    for v in candidates:
        v = re.sub(r"\s+", " ", v).strip()
        if 50 <= len(v) <= 60 and v not in USED_TITLES:
            USED_TITLES.add(v)
            return v
    raise ValueError(f"Title introuvable 50-60 pour {candidates[0]!r}")


def meta_for(url: str, html: str):
    if url in STATIC_META:
        m = STATIC_META[url]
        return m["title"], m["desc"], m["label"], m["page_type"], "static"
    if url in COMMUNITY:
        m = COMMUNITY[url]
        return m["title"], m["desc"], m["label"], "Article", "article"
    if url in MENU:
        p = MENU[url]
        nm = p["name"]
        nm_cap = nm[0].upper() + nm[1:]
        cat = product_category(p, True)
        cat_short = cat.replace(" (+18)", "").replace("Glace artisanale", "Glace")
        cores = [
            f"{nm_cap} — {cat_short} à Lomé",
            f"{nm_cap}, {cat_short} à Lomé",
            f"{nm_cap} — {cat_short} à Avénou",
            f"{nm_cap} — {cat_short}",
        ]
        suffixes = ["", " (Togo)", " | Milk House", " — Milk House", " | Milk House Lomé", " — Milk House Lomé", " à Avénou (Lomé)", " à Avénou", ", Togo", " | MH Lomé", " maison", " préparé minute", " artisanal", " à emporter", " en livraison", " | Glacier Lomé", " — Glacier & Bar", " (La Bodega)", " à Lomé (Togo)", " | Milk House Lomé (Togo)"]
        title = choose_title([c + s for c in cores for s in suffixes])
        desc = f"{nm_cap} à Milk House Lomé : {p['shortLine']} {p['priceText']} sur la carte, préparé minute à Avénou, à emporter ou en livraison à Lomé."
        if not (120 <= len(desc) <= 160):
            desc = f"{nm_cap} à Milk House Lomé : {p['shortLine']} {p['priceText']}, préparé minute à Avénou et livré partout à Lomé."
        while len(desc) < 120:
            desc += " Commandez en ligne."
        if len(desc) > 160:
            desc = desc[:157].rsplit(" ", 1)[0] + "…"
        return title, desc, nm_cap, "Product", "product"
    if url in SHOP:
        p = SHOP[url]
        nm = p["name"]
        nm_cap = nm[0].upper() + nm[1:]
        cat = product_category(p, False)
        cat_short = cat.replace("Pack à partager", "Pack")
        cores = [
            f"{nm_cap} — {cat_short} à Lomé",
            f"{nm_cap}, {cat_short} à Lomé",
            f"{nm_cap} — {cat_short} à Avénou",
            f"{nm_cap} — {cat_short}",
        ]
        suffixes = ["", " (Togo)", " | Milk House", " — Milk House", " | Milk House Lomé", " — Milk House Lomé", " à Avénou (Lomé)", " à Avénou", ", Togo", " | MH Lomé", " à offrir", " à partager", " en livraison", " à emporter", " | Packs Lomé", " (La Bodega)", " à Lomé (Togo)", " | Milk House Lomé (Togo)"]
        title = choose_title([c + s for c in cores for s in suffixes])
        desc = f"{nm_cap} chez Milk House Lomé : {p['shortLine']} {p['priceText']}, à retirer à Avénou ou à recevoir en livraison rapide dans tout Lomé."
        if not (120 <= len(desc) <= 160):
            desc = f"{nm_cap} chez Milk House Lomé : {p['shortLine']} {p['priceText']}. Retrait à Avénou (La Bodega) ou livraison à Lomé."
        while len(desc) < 120:
            desc += " Commandez en ligne."
        if len(desc) > 160:
            desc = desc[:157].rsplit(" ", 1)[0] + "…"
        return title, desc, nm_cap, "Product", "shop-product"
    if url == "/menu/_item":
        return "La Carte — Milk House Lomé", "Modèle de fiche produit de la carte Milk House Lomé.", "La carte", "WebPage", "template"
    raise KeyError(f"Page sans métadonnées SEO : {url}")


def crumbs_for(url: str, label: str):
    if url == "/":
        return []
    if url == "/menu":
        return [("Accueil", "/"), ("La carte", "/menu")]
    if url.startswith("/menu/"):
        return [("Accueil", "/"), ("La carte", "/menu"), (label, url)]
    if url == "/shop":
        return [("Accueil", "/"), ("Packs & box", "/shop")]
    if url.startswith("/shop/"):
        return [("Accueil", "/"), ("Packs & box", "/shop"), (label, url)]
    if url == "/community":
        return [("Accueil", "/"), ("Actualités", "/community")]
    if url.startswith("/community/"):
        return [("Accueil", "/"), ("Actualités", "/community"), (label, url)]
    return [("Accueil", "/"), (label, url)]


def replace_meta_tag(html: str, pattern: str, replacement: str) -> str:
    if re.search(pattern, html, re.I):
        return re.sub(pattern, lambda m: replacement, html, count=1, flags=re.I)
    return html.replace("</head>", replacement + "\n</head>", 1)


def add_attr(tag: str, attr: str) -> str:
    if re.search(rf"\s{attr}(=|\s|>)", tag):
        return tag
    return re.sub(r"\s*/?>$", lambda m: f' {attr}' + m.group(0), tag, count=1)


def breadcrumb_html(crumbs):
    parts = ['<nav class="mh-breadcrumb" aria-label="Fil d’Ariane">']
    for i, (name, url) in enumerate(crumbs):
        if i:
            parts.append('<span class="sep" aria-hidden="true">›</span>')
        if i == len(crumbs) - 1:
            parts.append(f'<span aria-current="page">{htmlmod.escape(name)}</span>')
        else:
            parts.append(f'<a href="{htmlmod.escape(url)}">{htmlmod.escape(name)}</a>')
    parts.append("</nav>")
    return "".join(parts)


def jsonld_for(url: str, title: str, desc: str, page_type: str, kind: str, label: str, crumbs, html: str):
    page_url = BASE + url
    graph = [
        {
            "@type": "IceCreamShop",
            "@id": BASE + "/#restaurant",
            "name": SITE_NAME,
            "url": BASE + "/",
            "description": "Glacier artisanal et bar à milkshakes à Avénou (La Bodega), Lomé : freakshakes, gaufres, crêpes et glaces préparés minute.",
            "image": BASE + HERO_IMAGE,
            "logo": BASE + "/framer/images/milkhouse-favicon.svg",
            "telephone": "+228 70 27 43 43",
            "priceRange": "3 500–18 000 FCFA",
            "servesCuisine": ["Milkshakes", "Freakshakes", "Gaufres", "Crêpes", "Glaces"],
            "address": {
                "@type": "PostalAddress",
                "streetAddress": "Avénou — La Bodega, rue Pharmacie de la Cité",
                "addressLocality": "Lomé",
                "addressCountry": "TG",
            },
            "geo": {"@type": "GeoCoordinates", "latitude": 6.1711747, "longitude": 1.189189},
            "hasMap": "https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189",
            "sameAs": ["https://instagram.com/milkhouse_lome"],
            "openingHoursSpecification": [
                {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], "opens": "15:00", "closes": "23:00"},
                {"@type": "OpeningHoursSpecification", "dayOfWeek": ["Saturday", "Sunday"], "opens": "14:00", "closes": "23:00"},
            ],
            "aggregateRating": {"@type": "AggregateRating", "ratingValue": "4.2", "reviewCount": "119", "bestRating": "5"},
        },
        {
            "@type": "WebSite",
            "@id": BASE + "/#website",
            "url": BASE + "/",
            "name": SITE_NAME,
            "inLanguage": "fr-TG",
            "publisher": {"@id": BASE + "/#restaurant"},
        },
        {
            "@type": page_type,
            "@id": page_url + "#webpage",
            "url": page_url,
            "name": title,
            "description": desc,
            "inLanguage": "fr-TG",
            "isPartOf": {"@id": BASE + "/#website"},
            "about": {"@id": BASE + "/#restaurant"},
        },
    ]
    if crumbs:
        graph.append({
            "@type": "BreadcrumbList",
            "@id": page_url + "#breadcrumb",
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + u}
                for i, (n, u) in enumerate(crumbs)
            ],
        })
    if kind in ("product", "shop-product"):
        p = MENU.get(url) or SHOP[url]
        graph.append({
            "@type": "Product",
            "@id": page_url + "#product",
            "name": label,
            "description": desc,
            "image": BASE + p["image"],
            "brand": {"@type": "Brand", "name": SITE_NAME},
            "category": p["category"] if kind == "shop-product" else product_category(p, True),
            "offers": {
                "@type": "Offer",
                "url": page_url,
                "priceCurrency": "XOF",
                "price": str(p["price"]),
                "availability": "https://schema.org/InStock",
                "itemCondition": "https://schema.org/NewCondition",
                "seller": {"@id": BASE + "/#restaurant"},
            },
        })
    elif kind == "article":
        h1m = re.search(r"<h1[^>]*>(.*?)</h1>", html, re.S)
        h1 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", htmlmod.unescape(h1m.group(1)))).strip() if h1m else label
        dm = re.search(r'"date","(\d{4}-\d{2}-\d{2})', html)
        date = dm.group(1) if dm else "2026-12-01"
        graph.append({
            "@type": "Article",
            "@id": page_url + "#article",
            "headline": h1[:110],
            "description": desc,
            "datePublished": date,
            "dateModified": date,
            "inLanguage": "fr-TG",
            "author": {"@type": "Organization", "name": "Équipe Milk House Lomé", "url": BASE + "/about"},
            "publisher": {"@id": BASE + "/#restaurant"},
            "mainEntityOfPage": page_url,
            "image": BASE + HERO_IMAGE,
        })
    elif url == "/menu":
        graph.append({
            "@type": "ItemList",
            "@id": page_url + "#itemlist",
            "name": "La carte Milk House Lomé",
            "numberOfItems": len(products["menu"]),
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": p["name"], "url": BASE + p["url"]}
                for i, p in enumerate(products["menu"])
            ],
        })
    elif url == "/shop":
        graph.append({
            "@type": "ItemList",
            "@id": page_url + "#itemlist",
            "name": "Packs et box Milk House Lomé",
            "numberOfItems": len(products["shop"]),
            "itemListElement": [
                {"@type": "ListItem", "position": i + 1, "name": p["name"], "url": BASE + p["url"]}
                for i, p in enumerate(products["shop"])
            ],
        })
    data = {"@context": "https://schema.org", "@graph": graph}
    return json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def patch_page(url: str, path: Path, all_pages: list[str]) -> dict:
    html = path.read_text(encoding="utf-8")
    title, desc, label, page_type, kind = meta_for(url, html)
    crumbs = crumbs_for(url, label)
    page_url = BASE + url
    info = {"url": url, "title": title, "tlen": len(title), "dlen": len(desc)}

    # Head : title, description, canonical, OG/Twitter
    html = re.sub(r"<title[^>]*>.*?</title>", lambda m: f"<title>{htmlmod.escape(title)}</title>", html, count=1, flags=re.S)
    html = replace_meta_tag(html, r'<meta[^>]*name="description"[^>]*>', f'<meta name="description" content="{htmlmod.escape(desc, quote=True)}">')
    canonical_url = page_url
    if url == "/menu/_item":
        canonical_url = BASE + "/menu/creation-du-chef"
    canonical_tag = f'<link rel="canonical" href="{canonical_url}">'
    if re.search(r'<link[^>]*rel="canonical"[^>]*>', html, re.I):
        html = re.sub(r'<link[^>]*rel="canonical"[^>]*>', lambda m: canonical_tag, html, count=1, flags=re.I)
    else:
        html = html.replace("</head>", canonical_tag + "\n</head>", 1)
    if url == "/menu/_item":
        html = replace_meta_tag(html, r'<meta[^>]*name="robots"[^>]*>', '<meta name="robots" content="noindex, follow">')
    og_title = htmlmod.escape(title, quote=True)
    og_desc = htmlmod.escape(desc, quote=True)
    og_image = BASE + HERO_IMAGE
    for prop, val in (("og:url", page_url), ("og:title", og_title), ("og:description", og_desc), ("og:image", og_image)):
        tag = f'<meta property="{prop}" content="{val}">'
        if re.search(rf'<meta[^>]*property="{prop}"[^>]*>', html, re.I):
            html = re.sub(rf'<meta[^>]*property="{prop}"[^>]*>', lambda m: tag, html, count=1, flags=re.I)
        else:
            html = html.replace("</head>", tag + "\n</head>", 1)
    for name, val in (("twitter:title", og_title), ("twitter:description", og_desc), ("twitter:image", og_image)):
        tag = f'<meta name="{name}" content="{val}">'
        if re.search(rf'<meta[^>]*name="{name}"[^>]*>', html, re.I):
            html = re.sub(rf'<meta[^>]*name="{name}"[^>]*>', lambda m: tag, html, count=1, flags=re.I)
        else:
            html = html.replace("</head>", tag + "\n</head>", 1)
    if 'property="og:site_name"' not in html:
        html = html.replace("</head>", f'<meta property="og:site_name" content="{SITE_NAME}">\n<meta property="og:locale" content="fr_FR">\n<meta name="theme-color" content="#FF6EA8">\n</head>', 1)
    if url == "/" and "google-site-verification" not in html:
        html = html.replace("</head>", f'<meta name="google-site-verification" content="{VERIFICATION}">\n</head>', 1)

    # JSON-LD
    html = re.sub(r'\s*<script[^>]*type="application/ld\+json"[^>]*>.*?</script>', "", html, flags=re.S | re.I)
    ld = jsonld_for(url, title, desc, page_type, kind, label, crumbs, html)
    html = html.replace("</head>", f'<script type="application/ld+json">{ld}</script>\n</head>', 1)

    # Fil d'Ariane visible
    html = re.sub(r'\s*<nav class="mh-breadcrumb"[\s\S]*?</nav>', "", html)
    if crumbs:
        nav = breadcrumb_html(crumbs)
        html = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + "\n" + nav, html, count=1, flags=re.I)

    # Bio d'auteur E-E-A-T sur les actualités
    html = re.sub(r'\s*<aside class="mh-author"[\s\S]*?</aside>', "", html)
    if kind == "article":
        author = (
            '<aside class="mh-author" aria-label="À propos de l’auteur">'
            '<div class="mh-author-badge" aria-hidden="true">MH</div>'
            '<div><p class="mh-author-kicker">Rédigé par l’équipe Milk House Lomé</p>'
            '<p class="mh-author-bio">L’équipe du glacier et bar à milkshakes d’Avénou (La Bodega) partage recettes, conseils et nouveautés pour savourer nos freakshakes, gaufres et glaces à Lomé. '
            '<a href="/about">Découvrir notre maison</a> · <a href="/visit">Nous trouver à Lomé</a></p></div></aside>'
        )
        html = html.replace("</body>", author + "\n</body>", 1)

    # Barre de liens pratiques persistante (hors #main : survit à l'hydratation Framer)
    html = re.sub(r'\s*<nav class="mh-plan-fallback"[\s\S]*?</nav>', "", html)
    html = re.sub(r'\s*<a[^>]*class="[^"]*mh-plan-link[^"]*"[^>]*>.*?</a>', "", html, flags=re.S)
    if url != "/plan-du-site":
        fallback = (
            '<nav class="mh-plan-fallback" aria-label="Liens pratiques">'
            '<a class="mh-plan-link" href="/plan-du-site">Plan du site</a>'
            '<span aria-hidden="true">·</span><a href="/privacy">Confidentialité</a>'
            '<span aria-hidden="true">·</span><a href="/terms">Conditions</a></nav>'
        )
        html = html.replace("</body>", fallback + "\n</body>", 1)

    # Garde du title SEO face aux réécritures de titre par le runtime Framer
    html = re.sub(r'\s*<script[^>]*milkhouse-seo\.js[^>]*></script>', "", html)
    html = re.sub(r'\s*<script[^>]*milkhouse-product\.js[^>]*></script>', "", html)
    seo_scripts = '<script defer src="/framer/milkhouse-seo.js?v=mh2026br"></script>\n'
    if kind == "product":
        seo_scripts += '<script defer src="/framer/milkhouse-product.js?v=mh2026br"></script>\n'
    html = html.replace("</head>", seo_scripts + "</head>", 1)

    # Corrections liens cassés hérités
    if url == "/":
        html = html.replace('href="./roastery"', 'href="./about"', 1)
        html = html.replace('href="./roastery"', 'href="./visit"', 1)
    if url.startswith("/shop/"):
        html = html.replace('href="../roastery"', 'href="../menu"')

    # Images : lazy-loading secondaire + priorité LCP
    idx = {"n": 0}

    def img_repl(mm):
        tag = mm.group(0)
        idx["n"] += 1
        t = tag
        if "decoding=" not in t:
            t = add_attr(t, 'decoding="async"')
        wm = re.search(r'width="(\d+)"', t)
        w = int(wm.group(1)) if wm else 0
        if idx["n"] <= 2 and w >= 600 and "fetchpriority=" not in t:
            t = add_attr(t, 'fetchpriority="high"')
        if idx["n"] > 3 and "loading=" not in t:
            t = add_attr(t, 'loading="lazy"')
        return t

    html = re.sub(r"<img\b[^>]*>", img_repl, html, flags=re.I)

    if not DRY:
        path.write_text(html, encoding="utf-8", newline="")
    return info


def main():
    pages = []
    for dirpath, dirnames, filenames in os.walk(SITE):
        dirnames[:] = [d for d in dirnames if d not in ("_shots", "framer", "fonts", "vendor")]
        if "index.html" in filenames:
            rel = "/" + os.path.relpath(dirpath, SITE).replace("\\", "/")
            rel = "/" if rel == "/." else rel
            pages.append(rel)
    pages = sorted(set(pages))
    infos = []
    for url in pages:
        p = SITE / url.strip("/") / "index.html" if url != "/" else SITE / "index.html"
        if not p.is_file():
            continue
        infos.append(patch_page(url, p, pages))
    checked = [i for i in infos if i["url"] != "/menu/_item"]
    bad_t = [i for i in checked if not (50 <= i["tlen"] <= 60)]
    bad_d = [i for i in checked if not (120 <= i["dlen"] <= 160)]
    titles = [i["title"] for i in checked]
    print(f"pages traitées : {len(infos)}")
    print("titres hors 50-60 :", len(bad_t))
    for i in bad_t:
        print("  T", i["tlen"], i["url"], "=>", i["title"])
    print("descriptions hors 120-160 :", len(bad_d))
    for i in bad_d:
        print("  D", i["dlen"], i["url"])
    # doublons
    dups = sorted({t for t in titles if titles.count(t) > 1})
    print("titres dupliqués :", len(dups), dups[:5])
    if dups:
        sys.exit(1)
    if DRY:
        for i in infos:
            print(i["url"], "|", i["tlen"], i["title"])
    if bad_t or bad_d:
        sys.exit(1)


if __name__ == "__main__":
    main()
