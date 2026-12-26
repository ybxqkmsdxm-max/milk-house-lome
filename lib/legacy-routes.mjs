// Anciens slugs hérités du modèle café -> nouvelles routes Milk House (redirections 301).
export const LEGACY_ROUTES = {
  "/menu/flat-white": "/menu/creation-du-chef",
  "/menu/cappuccino": "/menu/cookies-hookie",
  "/menu/latte": "/menu/choco-ora",
  "/menu/dollop-mocha": "/menu/freak-magnum",
  "/menu/cortado": "/menu/kinder-delice",
  "/menu/espresso": "/menu/king-shake-caramel",
  "/menu/filter-of-the-day": "/menu/freak-nutella-mms",
  "/menu/iced-oat-latte": "/menu/rainbow-shake",
  "/menu/cold-brew": "/menu/freakshake-speculos",
  "/menu/matcha-latte": "/menu/pina-shake",
  "/menu/iced-matcha": "/menu/tropical-passion",
  "/menu/hot-chocolate": "/menu/milkshake-fraise-velours",
  "/menu/chai": "/menu/coco-passion",
  "/menu/butter-croissant": "/menu/gaufre-traditionnelle-sucre",
  "/menu/almond-croissant": "/menu/gaufre-nutella",
  "/menu/pain-au-chocolat": "/menu/gaufre-eclipse-noire",
  "/menu/cinnamon-bun": "/menu/gaufre-caramel-beurre-sale",
  "/menu/blueberry-muffin": "/menu/gaufre-speculos",
  "/menu/avocado-toast": "/menu/velours-baileys",
  "/menu/eggs-benedict": "/menu/black-white-oreo",
  "/menu/granola-bowl": "/menu/choco-rhum",
  "/menu/pancake-stack": "/menu/sunset-colada",
  "/menu/carrot-cake": "/menu/gaufre-choco-mangue",
  "/menu/tiramisu": "/menu/exotic-passion",
  "/menu/basque-cheesecake": "/menu/peppermint-dream",
  "/menu/chocolate-chip-cookie": "/menu/rainbow-cake",
  "/shop/house-blend": "/shop/box-duo-classique",
  "/shop/finca-la-esperanza": "/shop/box-fruits-tropicaux",
  "/shop/kochere": "/shop/coffret-soiree-cocktail",
  "/shop/decaf-dont-care": "/shop/pack-gaufres-shakes",
  "/shop/dollop-mug": "/shop/gobelet-collector",
  "/shop/keep-cup": "/shop/mug-isotherme",
  "/shop/tote-bag": "/shop/tote-bag-milk-house",
  "/shop/bean-canister": "/shop/pack-anniversaire-freaks",
  "/shop/monthly-subscription": "/shop/formule-3-freaks",
  "/shop/gift-card": "/shop/carte-cadeau",
};

export function legacyRedirectTarget(pathname) {
  const clean = (pathname || "/").replace(/\/+$/, "") || "/";
  return LEGACY_ROUTES[clean] || null;
}
