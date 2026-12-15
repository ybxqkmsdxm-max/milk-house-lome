import fs from "node:fs";
import path from "node:path";

const PROJECT = "C:/Users/User/.gemini/antigravity/scratch/milk-house-lome";
const SITE = path.join(PROJECT, "site");
const CHUNKS = path.join(SITE, "framer/sites/7LRzesjorz1wolLjjO9TaQ");
const WA_ORDER = "https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20passer%20une%20commande";
const WA_FIDELITY = "https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20profiter%20de%20la%20carte%20fid%C3%A9lit%C3%A9";
const WA_BASE = "https://wa.me/22870274343";
const MAPS_LOME = "https://maps.google.com/?q=Milk+House+Lome+Togo";
const LOME_ADDR = "Bè Kpéhénou (près de l’église EEPT Lom-Nava / marché St Michel), Lomé";

function splitWordSpans(sentence) {
  return sentence
    .split(" ")
    .map(
      (w) =>
        `<span style="display:inline-block;opacity:0.001;filter:blur(6px);transform:translateX(0px) translateY(26px) scale(1) rotate(0deg) skewX(0deg) skewY(0deg)">${w}</span>`
    )
    .join(" ");
}

// 1. Patch script_main.hEplJ-qy.mjs (Footer falling SVG sprites + Basket Drawer props)
{
  const p = path.join(CHUNKS, "script_main.hEplJ-qy.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = s
    .replace(
      "Mn=[`/framer/images/yzR3WmfNI1yHaU4ivEqTpHtYTU.png`,`/framer/images/yoz3iDpMbpk5gnxbx4GFhdRrEjc.png`,`/framer/images/dfjFNPuzsiIp6rQoBTD5WC6dW2s.png`,`/framer/images/TJsfAyiRiu9rQJePFyZihHkIM4A.png`]",
      "Mn=[`/framer/images/drop-milkshake.svg`,`/framer/images/drop-cone.svg`,`/framer/images/drop-oreo.svg`,`/framer/images/drop-strawberry.svg`]"
    )
    .replace(
      /email:`[^`]*`,freeOver:30/,
      "email:`+228 70 27 43 43`,freeOver:10000"
    );
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched script_main.hEplJ-qy.mjs (drop sprites + basket props)");
}

// 2. Patch Home chunk (Hero Trail, Stickers, Stamp Card, Section 15)
{
  const p = path.join(CHUNKS, "wKN7Yx0j8j6L6N3GJW7QgtJBiOL5wodILDC91ykhPMM.DparfbVM.mjs");
  let s = fs.readFileSync(p, "utf8");

  // Hero Trail mn images -> Milk House Lomé generated visuals
  s = s.replace(
    /mn=\[`\/framer\/images\/oddaewlgxPG7My07Ld6NDdDpr2k\.jpg[^\]]+\]/,
    "mn=[`/framer/images/trail-milkshake-oreo.jpg`,`/framer/images/trail-milkshake-fraise.jpg`,`/framer/images/trail-glace-mangue.jpg`]"
  );

  // Stickers section heading & 5 pills
  s = s
    .replaceAll("`your order, your way`", "`votre commande, à votre goût`")
    .replaceAll("`oat? extra shot? no ice? we don’t judge.`", "`extra chantilly ? double oréo ? sans sucre ? on ne juge pas.`")
    .replaceAll("MhxDBrDfB:`oat milk`", "MhxDBrDfB:`extra chantilly`")
    .replaceAll("MhxDBrDfB:`extra shot`", "MhxDBrDfB:`double oréo`")
    .replaceAll("MhxDBrDfB:`no ice`", "MhxDBrDfB:`bien glacé`")
    .replaceAll("MhxDBrDfB:`half sweet`", "MhxDBrDfB:`sans sucre ajouté`")
    .replaceAll("MhxDBrDfB:`decaf please`", "MhxDBrDfB:`mangue fraîche`");

  // Stamp card section copy, buttons & component props
  s = s
    .replaceAll("`the stamp card`", "`la carte fidélité`")
    .replaceAll("`nine coffees, the tenth is on us.`", "`9 milkshakes, le 10e offert.`")
    .replace(
      "`no app, no sign-up. grab a card at the bar (or we’ll stamp the one on your phone) and every hot or iced drink earns a stamp. gift cards work for beans, bakes and the barista class too.`",
      "`sans appli, sans inscription. demandez votre carte au comptoir à Bè Kpéhénou : 9 milkshakes achetés, le 10e est offert.`"
    )
    .replace(
      "`ask for a card at the bar, or we’ll stamp the one on your phone. stamps never expire.`",
      "`demandez votre carte au comptoir à Bè Kpéhénou — vos tampons n’expirent jamais.`"
    )
    .replaceAll("`the dollop stamp card`", "`9 milkshakes, le 10e offert.`")
    .replaceAll("link:`/shop/gift-card`", "link:`" + WA_FIDELITY + "`")
    .replace(
      /id:`GUe0nIgRk`,irZPp9LWj:e\[0\],kquh923rZ:`buy a gift card`,layoutId:`GUe0nIgRk`,variant:J\(`jJt6DJAAZ`\),width:`100%`\}/,
      "id:`GUe0nIgRk`,irZPp9LWj:`" + WA_FIDELITY + "`,kquh923rZ:`commander sur whatsapp`,layoutId:`GUe0nIgRk`,variant:J(`jJt6DJAAZ`),width:`100%`}"
    )
    .replace(
      /overrides:\{khiWrughW:\{irZPp9LWj:e\[1\]\},S9PBGDnbW:\{irZPp9LWj:e\[2\]\}\},children:f\(tt,\{height:`100%`,id:`GUe0nIgRk`/,
      "overrides:{khiWrughW:{irZPp9LWj:`" + WA_FIDELITY + "`},S9PBGDnbW:{irZPp9LWj:`" + WA_FIDELITY + "`}},children:f(tt,{height:`100%`,id:`GUe0nIgRk`"
    )
    .replaceAll("kquh923rZ:`visit us`", "kquh923rZ:`nous trouver`");

  // Section 15 (Location + WhatsApp Order/Corner Form)
  s = s
    .replaceAll("`some days need coffee. some need pastry. most days need both.`", "`une envie de milkshake ou de glace fraîche à lomé ?`")
    .replaceAll("`18 Blossom Street, Ancoats, Manchester M4 6AJ`", "`" + LOME_ADDR + "`")
    .replaceAll("`open in maps`", "`ouvrir dans google maps`")
    .replaceAll("https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester", MAPS_LOME)
    .replaceAll("`claim your favourite corner.`", "`commander ou réserver sur whatsapp.`");

  fs.writeFileSync(p, s, "utf8");
  console.log("Patched Home chunk (Trail, Stickers, Stamp Card, Section 15)");
}

// 3. Patch /visit chunk
{
  const p = path.join(CHUNKS, "DfmidKMGB1LbFW-bCR05-Dx6xJn5uBxxyMwEuFSzYO8.jnLQE9Q1.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = s
    .replaceAll("`claim your favourite corner.`", "`commander ou réserver sur whatsapp.`")
    .replaceAll("`open in maps`", "`ouvrir dans google maps`")
    .replaceAll("https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester", MAPS_LOME)
    .replaceAll("mailto:hello@dollop.coffee", WA_ORDER)
    .replaceAll("`18 Blossom Street, Ancoats, Manchester M4 6AJ`", "`" + LOME_ADDR + "`")
    .replaceAll("`say hi, book a table, ask about beans`", "`commandes express & réservations de groupes à lomé`");
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched /visit chunk");
}

// 4. Patch all HTML files under site/
function collectHtml(dir, list = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["framer", "fonts", "vendor"].includes(e.name)) continue;
      collectHtml(p, list);
    } else if (e.name === "index.html") {
      list.push(p);
    }
  }
  return list;
}

const htmlFiles = collectHtml(SITE);
for (const file of htmlFiles) {
  let h = fs.readFileSync(file, "utf8");

  if (!h.includes("/framer/milkhouse-forms.js")) {
    h = h.replace(
      "</head>",
      '<script defer src="/framer/milkhouse-forms.js"></script>\n</head>'
    );
  }

  // Common SSR text replacements across HTML pages
  h = h
    .replaceAll(">claim your favourite corner.</h3>", ">commander ou réserver sur whatsapp.</h3>")
    .replaceAll(">claim your favourite corner.</p>", ">commander ou réserver sur whatsapp.</p>")
    .replaceAll(">open in maps</p>", ">ouvrir dans google maps</p>")
    .replaceAll("18 Blossom Street, Ancoats, Manchester M4 6AJ", LOME_ADDR)
    .replaceAll("https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester", MAPS_LOME)
    .replaceAll("mailto:hello@dollop.coffee", WA_ORDER);

  // Home page specific SSR hydration sync
  if (file.endsWith(path.join("site", "index.html"))) {
    h = h
      .replaceAll(">your order, your way</p>", ">votre commande, à votre goût</p>")
      .replace(
        /(<div class="framer-famsb3"[^>]*><h2[^>]*>)[\s\S]*?(<\/h2><\/div>)/,
        `$1${splitWordSpans("extra chantilly ? double oréo ? sans sucre ? on ne juge pas.")}$2`
      )
      .replaceAll(">oat milk</p>", ">extra chantilly</p>")
      .replaceAll(">extra shot</p>", ">double oréo</p>")
      .replaceAll(">no ice</p>", ">bien glacé</p>")
      .replaceAll(">half sweet</p>", ">sans sucre ajouté</p>")
      .replaceAll(">decaf please</p>", ">mangue fraîche</p>")
      // Stamp Card Section
      .replaceAll(">the stamp card</p>", ">la carte fidélité</p>")
      .replace(
        /(<div class="framer-9ww4h0"[^>]*><h2[^>]*>)[\s\S]*?(<\/h2><\/div>)/,
        `$1${splitWordSpans("9 milkshakes, le 10e offert.")}$2`
      )
      .replace(
        ">no app, no sign-up. grab a card at the bar (or we’ll stamp the one on your phone) and every hot or iced drink earns a stamp. gift cards work for beans, bakes and the barista class too.</p>",
        ">sans appli, sans inscription. demandez votre carte au comptoir à Bè Kpéhénou : 9 milkshakes achetés, le 10e est offert.</p>"
      )
      .replaceAll(">buy a gift card</p>", ">commander sur whatsapp</p>")
      .replaceAll('href="./shop/gift-card"', 'href="' + WA_FIDELITY + '"')
      .replaceAll(">visit us</p>", ">nous trouver</p>")
      // Stamp card SSR markup from DollopShop
      .replaceAll("LOYALTY CARD · NO APP NEEDED", "CARTE FIDÉLITÉ · SANS APPLI")
      .replaceAll(">the dollop stamp card</span>", ">9 milkshakes, le 10e offert.</span>")
      .replaceAll(">d</span>", ">m</span>")
      .replaceAll(">free!</span>", ">offert !</span>")
      .replaceAll(
        "ask for a card at the bar, or we’ll stamp the one on your phone. stamps never expire.",
        "demandez votre carte au comptoir à Bè Kpéhénou — vos tampons n’expirent jamais."
      )
      // Section 15 heading
      .replace(
        /(<div class="framer-v6ahcv"[^>]*><h2[^>]*>)[\s\S]*?(<\/h2><\/div>)/,
        `$1${splitWordSpans("une envie de milkshake ou de glace fraîche à lomé ?")}$2`
      );
  }

  fs.writeFileSync(file, h, "utf8");
}

console.log("Patched HTML files:", htmlFiles.length);
