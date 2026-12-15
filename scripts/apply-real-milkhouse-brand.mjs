import fs from "node:fs";
import path from "node:path";

const ROOT = "C:\\Users\\User\\.gemini\\antigravity\\scratch\\milk-house-lome\\site";
const MJS_DIR = path.join(ROOT, "framer", "sites", "7LRzesjorz1wolLjjO9TaQ");
const VER = "mh2026b";

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "_archive" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

const HEX_MAP = [
  [/#18151C(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#FFF4F8"],
  [/#111014(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#2A1220"],
  [/#09080B(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#1B0A14"],
  [/#4A3F52(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#3D1A2D"],
  [/#FF3B8D(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#FF6EA8"],
  [/#FFF0F6(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#FFFFFF"],
  [/#FFE1EE(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#FFDCEB"],
  [/#D4C6D2(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#E6A8C3"],
  [/#14D97B(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#7CE8B2"],
  [/#FF4B3E(?=[0-9a-fA-F]{2}|[^0-9a-fA-F]|$)/gi, "#E82E6F"],
  [/rgb\(17,\s*16,\s*20\)/g, "rgb(42, 18, 32)"],
  [/rgb\(255,\s*59,\s*141\)/g, "rgb(255, 110, 168)"],
  [/rgb\(255,\s*240,\s*246\)/g, "rgb(255, 255, 255)"],
  [/rgb\(20,\s*217,\s*123\)/g, "rgb(124, 232, 178)"],
  [/rgb\(255,\s*75,\s*62\)/g, "rgb(232, 46, 111)"],
  [/rgba\(17,\s*16,\s*20,/g, "rgba(42, 18, 32,"],
  [/--token-5778d79e-27d5-449d-a087-080afd1dfced:\s*#[0-9a-fA-F]{3,8}/gi, "--token-5778d79e-27d5-449d-a087-080afd1dfced:#FFE3EE"],
];

const LOCATION_AND_META_MAP = [
  // Real Google Maps coordinates & Avénou — La Bodega location
  [
    /https:\/\/maps\.google\.com\/\?q=Milk\+House\+Lome\+Togo/g,
    "https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189",
  ],
  [
    "Bè Kpéhénou (près de l’église EEPT Lom-Nava / marché St Michel), Lomé",
    "Avénou, Lomé — au sein du restaurant La Bodega (rue Pharmacie de la Cité)",
  ],
  ["Bè Kpéhénou · Lomé, Togo", "Avénou · La Bodega, Lomé"],
  ["Bè Kpéhénou, Lomé", "Avénou (La Bodega), Lomé"],
  ["à Bè Kpéhénou", "à Avénou (La Bodega)"],
  // Handle & remaining Dollop metadata titles
  ["@dollop.coffee", "@milkhouse_lome"],
  ["Roastery — Dollop Coffee, Manchester", "Maison — Milk House Lomé"],
  ["Wholesale — Dollop Coffee Roastery", "Commandes Groupes — Milk House Lomé"],
  [" — Dollop Community", " — Actualités Milk House Lomé"],
  ["Community Board — Dollop", "Actualités & Événements — Milk House Lomé"],
  ["Terms & Conditions — Dollop", "Conditions — Milk House Lomé"],
  ["Terms &amp; Conditions — Dollop", "Conditions — Milk House Lomé"],
  ["Privacy Policy — Dollop", "Confidentialité — Milk House Lomé"],
  // SEO descriptions referencing Manchester / Dollop
  [
    "A neighbourhood coffee house and small-batch roastery in Ancoats, Manchester. Good coffee, fresh bakes, beans to take home and somewhere nice to sit.",
    "Milk House Lomé : glacier artisanal et bar à milkshakes gourmands à Avénou (La Bodega), Lomé. Freakshakes, gaufres et commandes express WhatsApp.",
  ],
  [
    "The story and the people behind Dollop, a neighbourhood café and roastery in Ancoats, Manchester.",
    "L’histoire de Milk House Lomé : glacier et bar à milkshakes faits minute au sein de La Bodega à Avénou, Lomé.",
  ],
  [
    "Coffee, matcha, pastries, brunch and cakes at Dollop in Ancoats. Everything made in-house, with allergens on every item.",
    "La carte Milk House Lomé : freakshakes, milkshakes aux fruits ou alcoolisés, gaufres gourmandes et toppings dès 3 500 FCFA.",
  ],
  [
    "Find Dollop in Ancoats and the Northern Quarter, check opening hours and claim a corner for brunch or group bookings.",
    "Retrouvez Milk House Lomé à Avénou (La Bodega). Ouvert Lun–Ven 15h–23h, Sam–Dim 14h–23h. Commande et réservation WhatsApp.",
  ],
  [
    "Freshly roasted coffee beans, subscriptions, mugs and gifts from Dollop, a small-batch roastery in Manchester.",
    "Packs, coffrets et formules Milk House Lomé à partager ou offrir dès 3 500 FCFA, livraison à Lomé.",
  ],
  [
    "Events, barista classes, recipes and stories from Dollop coffee house and roastery in Manchester.",
    "Nouvelles recettes, éditions limitées et temps forts de Milk House Lomé à Avénou.",
  ],
];

function applyTextTransforms(txt) {
  let out = txt;
  for (const [pat, rep] of HEX_MAP) {
    out = out.replace(pat, rep);
  }
  for (const [pat, rep] of LOCATION_AND_META_MAP) {
    if (typeof pat === "string") {
      out = out.split(pat).join(rep);
    } else {
      out = out.replace(pat, rep);
    }
  }
  return out;
}

let htmlChanged = 0;
for (const file of walkHtml(ROOT)) {
  const orig = fs.readFileSync(file, "utf8");
  let next = applyTextTransforms(orig);
  // Permanent cache-busting for local Framer ESM modules and Milk House assets
  next = next.replace(
    /(\/framer\/sites\/7LRzesjorz1wolLjjO9TaQ\/[A-Za-z0-9_.-]+\.mjs)(?:\?v=[A-Za-z0-9_-]+)?/g,
    `$1?v=${VER}`,
  );
  next = next.replace(
    /(\/framer\/(?:milkhouse-theme\.css|milkhouse-nav\.js|milkhouse-forms\.js|local-cms-proxy\.js|images\/milkhouse-favicon\.svg))(?:\?v=[A-Za-z0-9_-]+)?/g,
    `$1?v=${VER}`,
  );
  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
    htmlChanged++;
  }
}

let mjsChanged = 0;
for (const name of fs.readdirSync(MJS_DIR)) {
  if (!name.endsWith(".mjs")) continue;
  const file = path.join(MJS_DIR, name);
  const orig = fs.readFileSync(file, "utf8");
  let next = applyTextTransforms(orig);
  // Add uniform ?v=mh2026 to all internal ./xyz.mjs ES module specifiers (matches modulepreload)
  next = next.replace(
    /(['"`])(\.\/[A-Za-z0-9_.-]+\.mjs)(?:\?v=[A-Za-z0-9_-]+)?\1/g,
    `$1$2?v=${VER}$1`,
  );
  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
    mjsChanged++;
  }
}

console.log(
  JSON.stringify({
    htmlChanged,
    mjsChanged,
    cacheVersion: VER,
  }),
);
