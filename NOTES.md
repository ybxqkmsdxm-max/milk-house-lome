# dollop-cafe-clone · Notes de clonage 1:1 (Milk House Lomé)

## 1. Source d'origine
- **URL d'origine** : https://dollop-cafe.framer.website/
- **Domaine canonique Framer** : `https://eternal-ability-228399.framer.app/` (Site ID `7LRzesjorz1wolLjjO9TaQ`)
- **Dossier du projet** : `C:\Users\User\.gemini\antigravity\scratch\milk-house-lome\`
- **Objectif de cette phase** : Clone local fidèle 1:1 avant transformation de marque, textes, catalogue et visuels pour **Milk House Lomé**.

## 2. Stack & architecture du clone
- **Serveur local** : `server.mjs` (Node.js `v24.11.0`, port `4174`) servant `site/` en routes propres, compression gzip/br, types MIME complets et support multi-plages d'octets (`?range=start-end,...`) pour les fichiers binaires `.framercms`.
- **Pages HTML** : **54 pages** miroitées dans `site/` (`sitemap.xml` d'origine = 55 entrées ; `/404` renvoie HTTP 404 sur l'origine) :
  - **10 pages statiques / légales** : `/`, `/menu`, `/shop`, `/roastery`, `/wholesale`, `/community`, `/visit`, `/about`, `/privacy`, `/terms`
  - **26 pages CMS `/menu/*`** (collection `WkkmaNJvJ`, ex. `/menu/almond-croissant`, `/menu/avocado-toast`, `/menu/basque-cheesecake`…)
  - **10 pages CMS `/shop/*`** (collection `gfF9jJiqA`, ex. `/shop/bean-canister`, `/shop/decaf-dont-care`, `/shop/dollop-mug`…)
  - **8 pages CMS `/community/*`** (collection `ahXKhoVHq`, ex. `/community/cupping-at-the-roastery`, `/community/iced-latte-the-right-way`, `/community/latte-art-club`…)
- **Assets & modules locaux** :
  - **259 assets** `framerusercontent.com` téléchargés localement dans `site/framer/` (modules `.mjs`/`.js`/`.css`, images, Fontshare `.woff2`, et **13 fichiers `.framercms`** dupliqués dans `site/framer/modules/...` et `site/framer/cms/...`).
  - **Polices auto-hébergées (`site/fonts/`)** : 4 feuilles Google Fonts + fichiers `.woff2` (`Modak`, `Unbounded`, `Darumadrop One`, `Familjen Grotesk`, `Inter`) + patch dans `site/framer/sites/7LRzesjorz1wolLjjO9TaQ/DollopMotion.BMUggCHC.mjs` vers `/fonts/gfont-4619617e0b.css`.
  - **Physique des stickers** : `esm.sh/matter-js@0.19.0/es2022/matter-js.mjs` miroiré localement dans `site/vendor/matter-js.mjs`.
  - **Proxy CMS runtime & nettoyage** : `site/framer/local-cms-proxy.js` (injecté dans `<head>` des 54 pages) réécrit les URLs `framerusercontent.com` / `eternal-ability-228399.framer.app` extraites des `.framercms` binaires et neutralise `events.framer.com`.
  - **Correctifs JS** : 66 appels `new URL('./...framercms', '/framer/...')` corrigés avec `location.origin+`, et import vide de la barre d'édition Framer neutralisé dans `script_main.hEplJ-qy.mjs`.

## 3. Palette calculée & typographie
- **Fond principal (`body`)** : `rgb(139, 108, 88)` (cacao chaud)
- **Pied de page (`footer`)** : `rgb(122, 88, 68)`
- **Accent jaune beurre** : `#fff6a3`
- **Polices chargées** : `Modak`, `Unbounded`, `Darumadrop One`, `Familjen Grotesk`, `Inter` (28 règles `@font-face`, 8 fichiers de police chargés au premier écran).

## 4. Lancement en local
```powershell
cd C:\Users\User\.gemini\antigravity\scratch\milk-house-lome
node server.mjs
```
Puis ouvrir : http://127.0.0.1:4174/

## 5. Résultats de vérification & scores de fidélité
- **Reconnaissance (`RECON/clone-summary.md` & `CLONE_REPORT.md`)** :
  - `title` : `Dollop — Coffee House & Roastery, Manchester` (identique)
  - `lang` : `en-GB` (identique)
  - `scrollHeight` (1440px) : `17417px` vs `17417px` (identique)
  - `sections` : `16/16`, `links` : `104/104`, `images` : `88/88`, `forms` : `1/1`, `buttons` : `2/2`, `inputs` : `18/18` (`5/5` structurel)
  - `Console errors` : **0** | `Page errors` : **0**
- **Diff visuel 1440px (`RECON/visual-diff-1440.json`)** :
  - `diffPixelRatio` : **1,43 %** (`0.014298`, `visualScore: 4.5/5`) — écarts limités au bandeau défilant et au timing d'animation/stickers Matter.js.
  - Captures inspectées visuellement : `RECON/screenshots/clone-1440.png` et `RECON/screenshots/clone-390.png` vs `original-1440.png` et `original-390.png`.
- **Test multi-routes Playwright (22 contrôles : 11 routes × Desktop `1440×900` + Mobile `390×844`)** :
  - Routes testées : `/`, `/menu`, `/shop`, `/roastery`, `/wholesale`, `/community`, `/visit`, `/about`, `/menu/almond-croissant`, `/shop/dollop-mug`, `/community/latte-art-club`.
  - Résultat : **22/22 `ok=True`** — HTTP `200`, `0` erreur console, `0` erreur page, `0` réponse locale >= 400, **`0` requête réseau sortante**, `0` image cassée (`naturalWidth === 0`), `0` débordement horizontal (`overflowX=False`).
  - Navigation cliquable vérifiée (`/` → `/menu`), bouton `add to basket` présent sur `/shop/dollop-mug`.
- **Audit (`CLONE_AUDIT.md`)** :
  - `保真度硬伤 (polices / images / couleurs)` : **aucun**
  - `Trackers / pixels espions` : **aucun**
  - Résidus attendus à ce stade (clone 1:1 avant rebranding) : marque `Dollop` et liens externes HTML (Instagram, TikTok, YouTube, LinkedIn, Google Maps Manchester, `schema.org`).

## 6. Checklist de transformation vers Milk House Lomé (prochaine phase)
Avant tout déploiement pour le prospect **Milk House Lomé**, remplacer méthodiquement :
- [ ] **Identité & SEO (`site/**/*.html`, `local-cms-proxy.js`, `manifest`)** : remplacer *Dollop* / *Manchester* par **Milk House Lomé** (Bè Kpéhénou, près de l'église EEPT Lom-Nava / marché St Michel, Lomé, Togo), `lang="fr"`, métadonnées et JSON-LD `schema.org`.
- [ ] **Direction artistique / Palette & logo** : adapter le logo-titre géant (`Modak`), la palette glacier / bar à milkshakes et les badges animés (`DollopMotion.BMUggCHC.mjs`).
- [ ] **Catalogue Menu & Boutique (`.mjs` / pages HTML + tarifs)** : remplacer les cafés/pâtisseries en £ par la carte **Milk House Lomé** en **FCFA** (`500–3 000 FCFA` : milkshakes, glaces artisanales, yaourts, toppings, desserts) et brancher le panier (`DollopShop.RxgJfda-.mjs`) sur une commande rapide **WhatsApp (`+228 70 27 43 43`)**.
- [ ] **Horaires, contact & réseaux** : Lun–Ven `15h–23h`, Sam–Dim `14h–23h`, WhatsApp `+228 70 27 43 43`, Instagram `@milkhouse_lome`, lien Google Maps Lomé (supprimer LinkedIn / TikTok / YouTube factices et formulaires sans backend).
- [ ] **Photos (`site/framer/images/` & `photos/`)** : remplacer les photos stock café Manchester par les photos/visuels Milk House Lomé.
- [ ] **Nettoyage Framer** : renommer les dossiers/références `/framer/` et retirer toute mention Framer visible avant mise en ligne (leçon apprise sur *Villa la Palmeraie*).
