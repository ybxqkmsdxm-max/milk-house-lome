# Audit — Images & contenu du menu (Milk House Lomé)

_Date : 16/12/2026 — page auditée : `http://127.0.0.1:4174/menu` (serveur local, rendu hydraté)_

## 1. Sources utilisées

- **Menu réel** : `photos/instagram/34-menu-ig-slide1.png` à `38-menu-ig-slide5.png` (5 captures du menu Instagram `@milkhouse_lome`).
- **Photos produits réelles** : `photos/instagram/` (39 photos) et `photos/instagram-remastered/` (12 photos retravaillées).
- **Planche de contrôle** : `RECON/menu-cards-contact-sheet.jpg` (26 cartes du site + titre + nom du fichier image).

Conclusion courte : **oui, il y a de vraies dissonances**. Sur les 26 cartes du menu, **6 seulement associent la bonne photo au bon produit**. Et plus largement, **la carte du site ne correspond pas à la carte réelle** (noms, prix, catégories, items manquants).

> **Correction appliquée le 16/12/2026** — voir la section 7 en bas de page. 16 cartes ont été réattribuées ; chaque carte montre désormais un produit de sa propre famille (plus de gaufre illustrée par un milkshake, plus de photo de groupe répétée).

---

## 2. Bilan images

| Verdict | Nombre | Détail |
|---|---:|---|
| ✅ Photo authentique + bon produit | **6 / 26** | création du chef, cookies hookie, choco ora, freak magnum, kinder délice, rainbow shake |
| ⚠️ Photo authentique mais placée sur le mauvais produit | **4** | king caramel sur « petit classique » ; création du chef sur « gaufre éclipse noire » ; spéculos sur « grand pot chocolat glacé » ; rainbow shake sur « gaufre croustillante » |
| ⚠️ Image IA plausible (bon sujet, mais pas une vraie photo Milk House) | **6** | piña shake, gaufre au sucre, gaufre nutella (×2), gaufre cannelle, gaufre spéculos |
| ❌ Image hors sujet (autre produit / autre catégorie / photo d’ambiance) | **10** | voir tableau ci-dessous |

### Les cas les plus visibles

| Carte du site | Image affichée | Problème |
|---|---|---|
| gaufre nutella chantilly (4 000 FCFA) | milkshake fraise (IA) | **Une gaufre illustrée par un milkshake** |
| gaufre caramel beurre salé (4 000 FCFA) | milkshake ananas (IA) | **Une gaufre illustrée par un milkshake** |
| milkshake fraise velours (3 500 FCFA) | gaufre au chocolat (IA) | **Un milkshake illustré par une gaufre** |
| gaufre éclipse noire (4 000 FCFA) | milkshake création du chef | **Une gaufre illustrée par un shake** |
| gaufre croustillante (3 500 FCFA) | rainbow shake | **Une gaufre illustrée par un shake** |
| grand pot chocolat glacé (4 000 FCFA) | shake spéculos devant l’enseigne | Mauvais produit + photo d’enseigne |
| velours baileys / black & white oréo / coco passion / sunset colada / king shake caramel / gaufre choco-mangue | **la même photo d’ambiance** (4 personnes à table, IA) | 6 cartes différentes = 6 fois la même image, aucune ne montre le produit |
| petit classique (3 500 FCFA) | photo du **King Shake Caramel** | Le visuel du roi du caramel est sur une carte qui n’en est pas |
| piña shake / gaufres | images IA (ananas, gaufres sur assiette rose) | Le sujet est bon mais **ce ne sont pas les produits réels** ; les gaufres IA sont réutilisées sur 5 cartes |

À noter : les fichiers `trail-*` (`trail-milkshake-fraise.jpg`, `trail-milkshake-oreo.jpg`, `trail-glace-mangue.jpg`) sont eux aussi des images générées, pas des photos du menu.

---

## 3. Le problème de fond : la carte du site n’est pas la carte réelle

Le menu réel comporte **7 familles** (freakshakes, fruits, alcoolisés, gaufres, crêpes, glaces, coupe glacée). Le site en affiche **26 cartes** dont plusieurs inventions, et il manque des familles entières.

### Items du site absents du menu réel

`petit classique` · `gaufre éclipse noire` · `rainbow shake` · `grand pot chocolat glacé` · `gaufre pépites chocolat` · `gaufre cannelle miel` · `milkshake fraise velours` · `gaufre choco-mangue` · `gaufre croustillante` · doublon `gaufre nutella fondant` / `gaufre nutella chantilly`.

### Items réels absents du site

- **Alcoolisés** : Exotic Passion (6 000 FCFA), Choco Rhum (6 000 FCFA)
- **Gaufres** : Gaufre Oréo (4 000), Gaufre Kinder (4 500), Gaufre Twix (4 500), Création du Chef gaufre (5 000)
- **Crêpes** : sucre (2 500), miel citron (2 500), nutella (3 000), caramel (3 000), spéculos (3 000)
- **Glaces** : vanille, chocolat, fraise, café, coco, mangue (1 000 chacune), passion (1 500), Coupe « La Copa Bodega » (4 500)
- **Toppings** : chantilly 500, Oréo 500, spéculos 500, barre chocolat 1 000 (les options du panier les ont, mais pas la carte)

### Prix faux ou incohérents

| Produit | Site | Menu réel |
|---|---:|---:|
| Kinder Délice | 3 500 | **5 000** |
| Gaufre Spéculos | 5 000 | **4 500** |
| Milkshake fraise velours | 3 500 | produit inexistant (fruits = 5 000) |

### Descriptions qui ne correspondent pas aux ingrédients du menu

Exemples :
- **Cookies Hookie** : le site dit « glace vanille, biscuits cookies et sauce chocolat » ; le menu dit « Cookies, m&m’s, chamallows ».
- **Choco Ora** : le site dit « double chocolat fondant, pépites, crème fouettée » ; le menu dit « Cigarette russe, mini glace ou cornet ».
- **Kinder Délice** : le site dit « chocolat au lait et biscuit génoise » ; le menu dit « Donut ou gaufre, Kinder ».
- **King Shake Caramel** : le site dit « caramel fondant et chantilly » ; le menu dit « Barre chocolatée, Oréo, bretzels ».

---

## 4. Autres dissonances repérées

- **URLs encore sur les slugs Dollop** : `/menu/flat-white`, `/menu/cappuccino`, `/menu/latte`, `/menu/cortado`, `/menu/espresso`, `/menu/cold-brew`, `/menu/hot-chocolate`, `/menu/chai`, `/menu/butter-croissant`… Un client qui partage le lien d’une « gaufre nutella » tombe sur `/menu/hot-chocolate`.
- **Meta descriptions en anglais Dollop** sur les fiches : par exemple `/menu/hot-chocolate` (titrée « gaufre nutella chantilly ») a encore `"thick, dark, marshmallows optional. hot chocolate at Milk House Lomé, a neighbourhood coffee house and roastery…"`.
- **`og:title` incohérent** : toujours sur `/menu/hot-chocolate`, l’`og:title` est « milkshake fraise velours » alors que le `h1` est « gaufre nutella chantilly ».
- **Images d’ambiance IA** : la photo de groupe `evening_bodega` est utilisée sur 6 cartes produit ; c’est le visuel le plus répété et le plus « faux » du menu.

---

## 5. Corrections possibles

### A. Correction rapide (sans nouvelles photos)

Réattribuer les bons assets existants :
1. `king-caramel.jpg` → carte **King Shake Caramel** (au lieu de « petit classique »).
2. `rainbow-shake.jpg` → **Rainbow Shake** uniquement ; retirer de « gaufre croustillante ».
3. `creation-chef.jpg` → **Création du Chef** uniquement ; retirer de « gaufre éclipse noire ».
4. `speculoos-enseigne.jpg` → retirer de « grand pot chocolat glacé ».
5. Remplacer la photo de groupe par des photos réelles par produit :
   - `16-freakshake-cococops-fishbowl.png` → Coco Passion
   - `17-freakshake-nutella-mms.png` ou `12/13/14` → cartes +18 / King
   - `28-freakshake-speculoos-enseigne.png` → Spéculos
6. Pour les gaufres, n’utiliser que les deux visuels gaufre existants et supprimer les cartes gaufre inventées (éclipse noire, pépites, cannelle, choco-mangue, croustillante) ou les fusionner avec les vraies gaufres du menu.

### B. Correction propre (recommandée)

Réécrire la carte à partir des 5 slides :
- 7 familles, ~35 items, noms/descriptions/prix exacts du menu réel.
- 1 photo authentique par item quand elle existe.
- Pour les items sans photo réelle (crêpes, glaces, gaufres Oréo/Kinder/Twix/Spéculos, Exotic Passion, Choco Rhum), soit :
  - utiliser la photo du menu Instagram recadrée (qualité limitée mais authentique), soit
  - faire générer/shooter un visuel dédié et cohérent, soit
  - afficher un placeholder de la charte (et non une photo d’un autre produit).

---

## 6. Fichiers utiles

- Planche de contrôle des 26 cartes : `RECON/menu-cards-contact-sheet.jpg`
- Menu réel : `photos/instagram/34-menu-ig-slide1.png` → `38-menu-ig-slide5.png`
- Photos produits réelles : `photos/instagram/` et `photos/instagram-remastered/`
- Script de remplacement actuel : `scripts/apply-etape4-images.py` (la table `MAPPINGS` est la source des mauvaises associations)

---

## 7. Correction rapide appliquée (16/12/2026)

Script : `scripts/fix-menu-images.py` (relançable, `--apply` pour écrire, sans option pour générer des aperçus
dans `RECON/fixmenu-candidates/`). Sauvegarde des anciens visuels : `RECON/images-backup-fixmenu/`.
Aucun nom, prix ou description n’a été touché : seuls les JPG des cartes ont été réattribués.

| Carte | Avant | Après |
|---|---|---|
| petit classique | photo du King Shake Caramel | gobelet Milk House |
| gaufre éclipse noire | shake création du chef | gaufre chocolat |
| grand pot chocolat glacé | shake devant l’enseigne | grand pot glacé (photo réelle) |
| gaufre nutella chantilly | milkshake fraise | gaufre Nutella |
| gaufre caramel beurre salé | milkshake ananas | gaufre (photo gaufre) |
| gaufre pépites chocolat | gaufre Nutella recadrée | gaufre chocolat, cadrage différent |
| gaufre cannelle miel | gaufre au sucre | gaufre au sucre, cadrage différent |
| milkshake fraise velours | gaufre au chocolat | milkshake fraise |
| velours baileys (+18) | photo de groupe | shake chocolat (photo réelle) |
| black & white oréo (+18) | photo de groupe | milkshake Oréo |
| coco passion | photo de groupe | fishbowl Coco Pops (photo réelle) |
| sunset colada (+18) | photo de groupe | shake festif (photo réelle) |
| gaufre spéculos | gaufre Nutella | gaufre, autre cadrage |
| king shake caramel | photo de groupe | King Shake Caramel (vraie photo) |
| gaufre choco-mangue | photo de groupe | gaufre chocolat |
| gaufre croustillante | rainbow shake | gaufre au sucre |

Résultat : **plus aucune carte n’affiche un produit d’une autre famille**, et la photo de groupe n’est plus
utilisée comme visuel produit. Planche après correction : `RECON/menu-cards-fixed-contact-sheet.jpg`.

### Ce qui reste ouvert

- **Répétition** : 10 cartes gaufre reposent sur 2 visuels (gaufre Nutella / gaufre au sucre), retravaillés par
  recadrage. Il faudra de vraies photos par gaufre pour supprimer la répétition.
- **Carte ≠ menu réel** : items inventés, crêpes/glaces absentes, prix Kinder Délice (3 500 au lieu de 5 000)
  et Gaufre Spéculos (5 000 au lieu de 4 500).
- **Catégories / fil d’Ariane faux** : corrigé le 16/12/2026 — voir §8.
- **Meta en anglais** : descriptions SEO et `og:title` encore issus de Dollop sur plusieurs fiches.


---

## 8. Catégories, filtres et fils d’Ariane (16/12/2026)

Les slugs d’URL sont restés ceux du thème Dollop (cafés, viennoiseries) : chaque fiche porte donc un
identifiant de catégorie hérité, d’où des fils d’Ariane faux (« gaufre nutella chantilly » rangée en
« fruits ») et des puces de filtre qui listaient les mauvais produits.

Script : `scripts/fix-menu-categories.py` (aperçu par défaut, `--apply` pour écrire). Il corrige les trois
endroits qui portent la catégorie :

1. **Les 26 enregistrements CMS** (champ `kbuFGnOhW`) dans
   `WkkmaNJvJ-chunk-default-0.framercms` ;
2. **L’index de filtre** `kbuFGnOhW` dans `WkkmaNJvJ-indexes-default-0.framercms` — sans lui, la requête
   du menu ne renvoie plus rien (le bloc est réécrit à taille constante et retrié) ;
3. **Le fil d’Ariane** de chaque fiche `site/menu/<slug>/index.html` (une occurrence par page).

Sauvegardes : `RECON/cms-backup-categories/` (binaires + pages).

Répartition finale (26 cartes) :

| Catégorie | Items |
|---|---|
| freakshakes | 9 |
| fruits | 4 |
| gaufres | 10 |
| alcoolisés (+18) | 3 |
| douceurs | 0 |

La puce « douceurs » ne correspond plus à aucun produit : elle est masquée sur `/menu` par
`site/framer/milkhouse-content.js` (la catégorie reste dans le CMS, sans item).

### Traductions des résultats filtrés

Les cartes filtrées ne viennent pas du HTML statique mais d’une requête CMS : elles affichent les noms
anglais bruts traduits par `CMS_MAP` (`milkhouse-content.js`). Cette table avait dérivé de plusieurs
crans, si bien que « hot chocolate » s’affichait « milkshake fraise velours » une fois filtré.
`scripts/fix-menu-content-map.py` (aperçu, puis `--apply`) réaligne les 26 noms et les 26 accroches sur
la grille `/menu` (source de vérité). Sauvegarde : `RECON/content-backup-menu-map/`.

Vérifié en navigateur : les 5 puces renvoient exactement les bonnes cartes, avec le bon nom, la bonne
accroche, le bon prix et la bonne image ; les fils d’Ariane des 26 fiches correspondent.

### Toujours hors périmètre

- La carte elle-même (crêpes, glaces, items manquants, prix) n’a pas été réalignée sur les 5 slides
  Instagram — c’est le chantier « carte réelle », pas commencé.
- Descriptions longues de `CMS_MAP` : encore alignées sur l’ancien ordre pour une partie des produits.
  Elles ne sont pas affichées par les cartes filtrées (nom + accroche + prix seulement) mais le seraient
  si un bloc dynamique les reprenait.
- Meta descriptions anglaises et `og:title` incohérents sur plusieurs fiches.

## 9. Visuels distincts des 10 gaufres (16-17/12/2026)

Les 10 cartes gaufres ne reposaient que sur 2 photos réelles recadrées, d'où une forte répétition
signalée par le client. Aucune autre photo de gaufre n'existe sur l'Instagram officiel
`@milkhouse_lome` (73 publications parcourues : freakshakes, événements, devanture, panneaux menu ;
seule une photo de comptoir avec une personne montre une gaufre, inutilisable en carte).

10 visuels distincts ont donc été générés (un par gaufre, même style : assiette rose, lumière
naturelle, vue plongeante) puis installés :

- Script : `scripts/apply-gaufres-visuals.py` (aperçu puis `--apply`) ;
- Sources pleine résolution : `RECON/gaufres-gen/01-…` à `10-…` + planche `contact-sheet.jpg` ;
- Anciens JPG sauvegardés : `RECON/images-backup-gaufres/` ;
- Fichiers cibles dans `site/framer/images/` (mêmes noms qu'avant, donc `/menu` **et** les fiches
  produit sont à jour) :

| Carte `/menu` | Fichier JPG |
|---|---|
| gaufre éclipse noire (`filter-of-the-day`) | `UWycMLHCuLkL9XawDNsswrY1pEY.jpg` |
| gaufre nutella chantilly (`hot-chocolate`) | `ovUMfAGqUth4ldRBCMDOyQYKzs.jpg` |
| gaufre caramel beurre salé (`chai`) | `ISzbjrWYNavGB8pH1MnMaOCrjKs.jpg` |
| gaufre traditionnelle au sucre (`butter-croissant`) | `oddaewlgxPG7My07Ld6NDdDpr2k.jpg` |
| gaufre nutella fondant (`almond-croissant`) | `aLB5YG9uShJqCeuePHewBB1Q5rA.jpg` |
| gaufre pépites chocolat (`pain-au-chocolat`) | `vxZFBNDBLhMFraZseBgpRmb9mqc.jpg` |
| gaufre cannelle miel (`cinnamon-bun`) | `VnF7Lx6xbll8MzsGyXBbQqBjZU.jpg` |
| gaufre spéculos (`carrot-cake`) | `29MxQx27baqrzPqdq9OnSuTGubc.jpg` |
| gaufre choco-mangue (`basque-cheesecake`) | `Cp4M87EoK8GEGBLsuvHhmDwwNs.jpg` |
| gaufre croustillante (`chocolate-chip-cookie`) | `lUpwBVtB6F54scXgG8oTyKs193M.jpg` |

Vérifié en navigateur sur `/menu` : les 10 cartes affichent chacune un visuel distinct et chargé
(`naturalWidth > 0`).
