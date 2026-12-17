import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";

const ROOT = "C:\\Users\\User\\.gemini\\antigravity\\scratch\\milk-house-lome\\site";
const MJS_DIR = path.join(ROOT, "framer", "sites", "7LRzesjorz1wolLjjO9TaQ");
const CONTENT_JS = path.join(ROOT, "framer", "milkhouse-content.js");
const VER = "mh2026v";

const SLUG_KEYS = new Set([
  "y2Q4Awl5i",
  "C3ywu19Wg",
  "xYlVY8aNn",
  "d4QZZA8cK",
  "aWIrZ9qRM",
  "JTcSiPe9R",
  "MC8dBrXGo",
  "fjPo6TjCJ",
  "oIijZOK26",
  "pP9vAmKLA",
]);

// Load __mhCmsMap & __mhFormatFcfa directly from milkhouse-content.js so HTML SSR === runtime JS
const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.runInNewContext(fs.readFileSync(CONTENT_JS, "utf8"), sandbox);
const CMS_MAP = sandbox.__mhCmsMap;
const FORMAT_FCFA = sandbox.__mhFormatFcfa;
const HTML_GBP_EXTRA = { "£7": "10 000 FCFA", "£30": "15 000 FCFA" };

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;");
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "_archive" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

// --- Static UI / Editorial / Legal pairs shared between .mjs bundles and HTML ---
const WORD_SPLIT_PAIRS = [
  [
    "a neighbourhood coffee house for good coffee, warm bakes and long sits. come in sleepy, leave with a pastry and probably a new favourite seat.",
    "milkshakes, glaces et gaufres chaudes à avénou, lomé. ouvert jusqu’à 23h.",
  ],
  [
    "un bar à milkshakes et glacier gourmand à avénou, lomé. entrez pour la fraîcheur, repartez avec le sourire et votre recette fétiche.",
    "milkshakes, glaces et gaufres chaudes à avénou, lomé. ouvert jusqu’à 23h.",
  ],
  [
    "coffee when you need it, food when you’re hungry, something sweet because obviously, and somewhere nice to be while the day figures itself out.",
    "freakshakes bien frappés quand il fait chaud, gaufres dorées pour le goûter, touches fruitées ou soirées à la bodega : tout est préparé à la commande.",
  ],
  [
    "what everyone orders (and you will too)",
    "ce que tout le monde commande à lomé",
  ],
  [
    "first sips, flaky layers, cravings, buttery crumbs, gooey middles, second coffees, warm cups.",
    "freakshakes, chantilly légère, gaufres chaudes, fruits frais, coulis fondant, soirées glacées.",
  ],
  [
    "first sips, flaky layers & second coffees.",
    "freakshakes, gaufres chaudes & fraîcheurs.",
  ],
  [
    "pull up a chair. stay a while.",
    "prenez place. profitez de la soirée.",
  ],
  [
    "from a farm in huila to your flat white, in four small steps.",
    "de la glace onctueuse jusqu’à votre gobelet, en quatre étapes.",
  ],
  [
    "what people say (unprompted)",
    "les avis clients à avénou",
  ],
  [
    "we make coffee and bake things, sometimes simultaneously. dollop is run by people who care about good drinks, good bakes and remembering your order.",
    "nous mixons des milkshakes et cuisons nos gaufres à la minute. milk house est animé par une équipe passionnée par les vraies saveurs à lomé.",
  ],
  [
    "a little corner for what’s fresh, interesting or just very us lately.",
    "nos nouveautés glacées, nos gaufres du moment et l’actualité à la bodega.",
  ],
  [
    "milk, allergies and other important things.",
    "parfums, suppléments, livraisons et infos utiles.",
  ],
  [
    "beans, mugs & the good stuff.",
    "box à partager, gobelets & formules.",
  ],
  [
    "fresh beans through your letterbox, every month.",
    "trois freakshakes préparés avec vos toppings offerts.",
  ],
  [
    "beans, freshness and wholesale.",
    "commandes, livraison à lomé et événements.",
  ],
  [
    "a café that started with one very good croissant.",
    "un bar à milkshakes né de la passion du goût à lomé.",
  ],
  [
    "three things we won’t compromise on.",
    "trois promesses sur chaque commande.",
  ],
  [
    "the people behind the bar.",
    "l’équipe derrière le comptoir.",
  ],
  [
    "two spots, one long table and a hatch.",
    "au cœur d’avénou, et partout en livraison à lomé.",
  ],
  [
    "some days need coffee. some need pastry. most days need both.",
    "certains jours appellent un freakshake. d’autres une gaufre chaude. souvent les deux.",
  ],
  [
    "before you pop in.",
    "avant de passer nous voir à avénou.",
  ],
  [
    "what’s fresh, interesting or just very us lately.",
    "les nouveautés glacées et soirées à la bodega.",
  ],
  [
    "how we look after your information.",
    "comment nous protégeons vos coordonnées de commande.",
  ],
  [
    "the small print, in plain english.",
    "les informations pratiques et conditions en toute simplicité.",
  ],
  ["house blend", "box duo"],
  ["pain au chocolat", "choco craquant"],
  ["flat white", "freak magnum"],
  ["iced oat latte", "caramel oréo"],
  ["cinnamon bun", "gaufre nutella"],
  ["almond croissant", "choco ora"],
  ["avocado toast", "rhum raisin"],
  ["eggs benedict", "baileys cream"],
  ["carrot cake", "gaufre lotus"],
  ["chocolate chip cookie", "cookies hookie"],
  ["blueberry muffin", "tropical passion"],
  ["butter croissant", "banane choco"],
  ["basque cheesecake", "fraise melba"],
  ["granola bowl", "pina colada"],
  ["hot chocolate", "choco fondant"],
  ["iced matcha", "menthe choco"],
  ["matcha latte", "vanille bourbon"],
  ["cold brew", "café liégeois"],
  ["dollop mocha", "nutella intense"],
  ["tiramisu", "king shake caramel"],
  ["espresso", "petit classique"],
  ["cafetière at home", "coffret duo"],
];

// Long / exact UI phrases safe across both .mjs and HTML text nodes
const UI_PHRASE_MAP = new Map([
  // Home static blocks
  [
    "specialty beans, roasted upstairs twice a week. careful sourcing, no snobbery. coffee people will get it. everyone else gets really good coffee.",
    "glace vanille, chocolat ou fraise mixée à la minute, gaufres dorées sur place et accueil chaleureux jusqu’à 23h à La Bodega.",
  ],
  ["hello, neighbour", "bienvenue à avénou"],
  ["take a sip", "goûter"],
  ["have a look", "voir"],
  ["read it", "lire"],
  ["meet the roastery", "découvrir notre maison"],
  ["the usual suspects", "les incontournables"],
  ["see the full menu", "voir toute la carte"],
  ["the full menu", "toute la carte"],
  ["everything in the shop", "voir toutes les box"],
  ["the space", "le lieu"],
  [
    "big windows, a long table for laptops on weekdays, a dog bowl by the door and a roastery humming upstairs.",
    "une terrasse conviviale au sein du restaurant La Bodega à Avénou pour savourer freakshakes et gaufres entre amis jusque tard le soir.",
  ],
  ["48 seats", "terrasse La Bodega"],
  ["dogs welcome", "ambiance conviviale"],
  ["wifi, obviously", "mixé à la minute"],
  ["roastery upstairs", "ouvert jusqu’à 23h"],
  ["bean to cup", "notre savoir-faire"],
  ["01 · source", "01 · bases glacées"],
  [
    "we start by finding coffees that genuinely get us excited.",
    "nous commençons par nos trois bases ultra onctueuses.",
  ],
  [
    "direct relationships with farms we visit, paying well above market.",
    "vanille douce, chocolat intense ou fraise veloutée : toujours préparées bien froides.",
  ],
  ["02 · roast", "02 · fruits & biscuits"],
  [
    "we develop the roast, dial in the recipe and taste every batch.",
    "nous marions fruits tropicaux de saison et biscuits croquants.",
  ],
  [
    "small batches every tuesday and friday, upstairs.",
    "ananas, mangue, passion, coco, oréo, spéculos ou kinder délice.",
  ],
  ["03 · brew", "03 · gaufres minute"],
  [
    "we brew for sweetness, clarity and balance.",
    "cuisson dorée et nappages fondants à la commande.",
  ],
  [
    "every espresso is weighed. every filter is timed.",
    "sucre, caramel beurre salé, nutella ou éclipse noire servie tiède.",
  ],
  ["04 · pour", "04 · vos envies"],
  [
    "after that, it’s yours to order however you like.",
    "à personnaliser selon votre humeur du jour.",
  ],
  [
    "oat, extra shot, half sweet — we really don’t judge.",
    "extra chantilly, double oréo ou supplément barre chocolatée : faites-vous plaisir.",
  ],
  ["follow us on instagram", "suivez-nous sur instagram"],
  ["say hi on instagram", "nous écrire sur instagram"],
  ["the crew", "l’équipe"],
  // Alts
  ["laughing over a croissant at Dollop", "plaisir glacé chez Milk House Lomé"],
  ["the café at night with warm lights", "Milk House Lomé en soirée à La Bodega"],
  ["holding two iced lattes", "deux milkshakes frais Milk House Lomé"],
  ["the busy coffee bar at dollop", "le comptoir gourmand Milk House à Avénou"],
  ["a bag of coffee held in the street", "box Milk House Lomé à emporter"],
  // Menu page & detail
  ["the menu", "la carte"],
  [
    "everything is made here: coffee roasted upstairs, pastries laminated over three days, cakes baked every morning. tap anything for allergens and what it pairs with.",
    "freakshakes, milkshakes aux fruits ou alcoolisés (+18) et gaufres chaudes préparés minute à Avénou. cliquez sur commander pour ajouter au panier.",
  ],
  [
    "tout est préparé minute à Avénou (La Bodega) : freakshakes, milkshakes aux fruits frais ou alcoolisés (+18) et gaufres chaudes. touchez un produit pour personnaliser et commander.",
    "freakshakes, milkshakes aux fruits ou alcoolisés (+18) et gaufres chaudes préparés minute à Avénou. cliquez sur commander pour ajouter au panier.",
  ],
  ["nothing here yet — try another tab.", "aucun produit dans cette catégorie."],
  ["vg = vegan", "glacé = servi très frais"],
  ["veg = vegetarian", "minute = cuit à la commande"],
  ["gf = gluten free", "+18 = gamme alcoolisée"],
  ["oat milk +40p", "grand pot +2 000 FCFA"],
  ["good questions", "questions fréquentes"],
  ["hungry already? come and sit down.", "une envie sucrée maintenant ?"],
  ["book a table", "commander"],
  ["commander sur whatsapp", "commander"],
  ["pairs with", "à accompagner avec"],
  ["back to the menu", "retour à la carte"],
  ["while you’re here", "et pour compléter"],
  ["you might also fancy", "vous aimerez aussi"],
  ["dietary", "notes"],
  ["allergens", "allergènes"],
  ["order", "commander"],
  // Shop page & detail
  ["the shop", "les packs & box"],
  [
    "coffee roasted upstairs on tuesdays and fridays, plus a few things we use every day behind the bar. pick up in store or we’ll post it.",
    "coffrets duo, packs anniversaire et accessoires Milk House Lomé à retirer à La Bodega ou en livraison dans toute la ville.",
  ],
  ["buy now", "commander"],
  ["voir & commander", "commander"],
  ["nothing in this aisle yet.", "aucun pack dans cette catégorie."],
  [
    "two 250g bags of whatever we’re most excited about, roasted the week they ship. tasting notes and a brew card included. pause or cancel whenever.",
    "trois grands formats au choix avec supplément chantilly, Oréo ou spéculos offert pour vos pauses gourmandes à Lomé.",
  ],
  ["from £18 a month", "dès 14 000 FCFA"],
  ["from £30 a month", "dès 14 000 FCFA"],
  ["from 14 000 FCFA a month", "dès 14 000 FCFA"],
  ["free uk delivery", "livraison offerte dès 15 000 FCFA"],
  ["start a subscription", "commander ce pack"],
  [
    "roasted tuesdays · roasted fridays · never more than three weeks old",
    "préparé à la minute · retrait Avénou ou livraison express Lomé",
  ],
  ["how to use it", "conseil de dégustation"],
  ["more from the shop", "autres packs"],
  ["goes nicely with", "à découvrir aussi"],
  ["or 1kg for ", "ou Box 4 pour "],
  ["free uk delivery over £30 · or collect from the café", "livraison offerte dès 15 000 FCFA à Lomé · ou retrait à Avénou (La Bodega)"],
  ["free uk delivery over 15 000 FCFA · or collect from the café", "livraison offerte dès 15 000 FCFA à Lomé · ou retrait à Avénou (La Bodega)"],
  ["Free uk delivery over £30", "Livraison offerte dès 15 000 FCFA"],
  ["origin", "provenance / base"],
  ["process", "préparation"],
  ["roast", "format"],
  ["tasting", "saveurs"],
  ["bag size", "format"],
  ["grind", "option"],
  ["whole bean", "vanille"],
  ["espresso", "petit classique"],
  ["filter", "fraise"],
  ["cafetière", "oréo"],
  // About page
  ["about us", "notre maison"],
  [
    "dollop opened in 2019 in an old textile warehouse in ancoats. we wanted somewhere that took coffee seriously without taking itself seriously.",
    "installé à La Bodega à Avénou, Milk House prépare ses milkshakes et ses gaufres à la minute jusqu’à 23h.",
  ],
  [
    "installé au sein du restaurant La Bodega à Avénou, Milk House Lomé réunit gourmandise généreuse, accueil chaleureux et soirées animées jusqu’à 23h.",
    "installé à La Bodega à Avénou, Milk House prépare ses milkshakes et ses gaufres à la minute jusqu’à 23h.",
  ],
  ["what we care about", "nos engagements"],
  ["make it here", "préparé minute"],
  [
    "we roast our own coffee, laminate our own pastry and bake every cake in the kitchen downstairs.",
    "chaque milkshake est mixé à la commande et chaque gaufre cuit sur place pour rester croustillante et tiède.",
  ],
  ["pay people properly", "des ingrédients choisis"],
  [
    "everyone on the team earns the real living wage or above, and tips go straight to the bar.",
    "fruits tropicaux de saison, crèmes glacées onctueuses et véritables biscuits Oréo, Spéculos ou Magnum.",
  ],
  ["be nice to sit in", "ouvert jusque tard"],
  [
    "no rushing, no laptop police on weekdays, dogs welcome, music at a level you can talk over.",
    "en semaine dès 15h et le week-end dès 14h jusqu’à 23h à Avénou — ou livré chez vous à Lomé.",
  ],
  [
    "we’re hiring baristas who like people as much as coffee.",
    "envie de collaborer ou d’organiser un événement privé chez Milk House ?",
  ],
  ["send us a note", "écrire sur whatsapp"],
  // Visit page
  ["come and visit", "nous trouver"],
  [
    "the café and roastery in ancoats, plus a takeaway hatch in the northern quarter. walk-ins always welcome; bookings for groups of up to eight.",
    "retrouvez-nous à Avénou (La Bodega) sans réservation ou commandez directement sur WhatsApp en livraison dans tout Lomé.",
  ],
  ["get directions", "itinéraire google maps"],
  [
    "tables for one to four are walk-in only — there’s nearly always room. book for groups of five to eight, or for the long table on weekday afternoons.",
    "passez directement au comptoir pour une table ou envoyez-nous votre commande / demande de groupe en un clic sur WhatsApp.",
  ],
  ["dogs very welcome", "terrasse la bodega · jusqu’à 23h"],
  ["ask us anything", "nous contacter"],
  // Community pages
  ["community board", "actualités & recettes"],
  ["barista classes, cuppings, recipes you can make at home and the odd story from the farms we buy from.", "nouveautés gourmandes, éditions fruitées, soirées et astuces de notre comptoir à Avénou."],
  ["nothing on the board here yet.", "aucune actualité dans cette rubrique."],
  ["want to run something at dollop? we love a good idea.", "un anniversaire ou événement à fêter à Lomé ?"],
  ["get in touch", "nous contacter sur whatsapp"],
  ["want a spot?", "envie d’y goûter ?"],
  ["book a spot", "commander"],
  ["more from the board", "à lire aussi"],
  ["keep reading", "lire la suite"],
  // Legal pages
  ["privacy policy", "politique de confidentialité"],
  ["last updated october 2026.", "dernière mise à jour : décembre 2026."],
  ["what we collect", "données transmises"],
  [
    "when you book a table, send a wholesale enquiry or buy from the shop we collect your name, email address, phone number and anything you choose to tell us in the message.",
    "lorsque vous préparez une commande ou une demande via notre site, les informations saisies servent uniquement à pré-remplir votre message WhatsApp vers +228 70 27 43 43.",
  ],
  ["how we use it", "utilisation"],
  [
    "only to reply to you, manage your booking or order, and — if you ask us to — send you the occasional newsletter. we never sell your data.",
    "aucune donnée n’est vendue ni exploitée à des fins publicitaires ; vos précisions servent exclusivement au retrait à Avénou ou à la livraison à Lomé.",
  ],
  ["how long we keep it", "conservation"],
  [
    "booking details are deleted after twelve months. order records are kept for six years for tax purposes.",
    "le panier local reste stocké uniquement dans votre navigateur pour faciliter vos commandes.",
  ],
  ["your rights", "vos droits"],
  [
    "you can ask to see, correct or delete anything we hold about you. email hello@milkhouse_lome and we’ll sort it within a month.",
    "pour toute demande concernant vos échanges, contactez-nous directement au +228 70 27 43 43 sur WhatsApp.",
  ],
  [
    "we use a small number of cookies to keep the site working and to understand which pages are popular. no advertising trackers.",
    "aucun traceur publicitaire tiers : uniquement la sauvegarde locale de votre panier.",
  ],
  ["terms & conditions", "conditions d’utilisation"],
  [
    "tables are held for fifteen minutes. if you’re running late, give us a call and we’ll do our best.",
    "les tables réservées pour un groupe à La Bodega sont maintenues 20 minutes — prévenez-nous par WhatsApp en cas d’imprévu.",
  ],
  ["orders & delivery", "commandes & livraison"],
  [
    "beans are roasted to order and posted within three working days. if something arrives damaged, tell us within fourteen days and we’ll replace it.",
    "tous les milkshakes et gaufres sont préparés minute. livraison dans Lomé aux horaires d’ouverture (gratuite dès 15 000 FCFA).",
  ],
  [
    "you can pause, change or cancel your subscription at any time before the next roast date.",
    "vous pouvez ajuster ou annuler une commande groupe sur WhatsApp avant le lancement en préparation.",
  ],
  [
    "event tickets are refundable up to 48 hours before the start time.",
    "les commandes anniversaire ou événements sont confirmées directement par téléphone au +228 70 27 43 43.",
  ],
  [
    "dollop coffee house & roastery, 18 blossom street, ancoats, manchester m4 6aj · hello@milkhouse_lome",
    "Milk House Lomé · Avénou (La Bodega), Lomé · WhatsApp +228 70 27 43 43",
  ],
  // Links
  ["mailto:hello@milkhouse_lome?subject=Jobs", "https://wa.me/22870274343"],
  ["mailto:hello@milkhouse_lome", "https://wa.me/22870274343"],
  ["mailto:hello@dollop.coffee", "https://wa.me/22870274343"],
  ["hello@milkhouse_lome", "WhatsApp +228 70 27 43 43"],
  ["Made in Framer", "Avénou · La Bodega"],
  [
    "Create a free website with Framer, the website builder loved by startups, designers and agencies.",
    "Milk House Lomé — Avénou (La Bodega)",
  ],
  ["a moment at dollop", "un instant gourmand chez Milk House Lomé"],
  ["sipping a coffee", "dégustation d’un milkshake chez Milk House Lomé"],
]);

// Short single/double-word labels applied ONLY on .mjs explicit props & safe HTML text nodes
const SHORT_LABEL_MAP = new Map([
  ["all", "tout"],
  ["coffee", "freakshakes"],
  ["not coffee", "fruits"],
  ["pastries", "gaufres"],
  ["brunch", "alcoolisés (+18)"],
  ["sweets", "douceurs"],
  ["beans", "box & packs"],
  ["merch", "accessoires"],
  ["gifts", "cartes cadeaux"],
  ["drinks", "boissons glacées"],
  ["food", "gaufres & douceurs"],
  ["menu", "la carte"],
  ["shop", "packs"],
  ["says…", "témoigne…"],
  ["weekdays", "en semaine"],
  ["weekends", "week-end"],
  ["seats", "cadre"],
  ["phone", "téléphone"],
  ["subscription", "formule gourmande"],
  ["Beans", "Box & Packs"],
  ["Menu", "La Carte"],
  ["Shop", "Packs"],
  ["Visit", "Nous trouver"],
  ["About", "Notre maison"],
  ["Terms", "Conditions"],
  ["Privacy", "Confidentialité"],
  ["MENU", "La Carte"],
  ["SHOP", "Packs"],
  ["VISIT", "Nous trouver"],
  ["ABOUT", "Notre maison"],
  ["Coffee", "Freakshakes"],
  ["Not Coffee", "Fruits"],
  ["Pastry", "Gaufres"],
  ["Brunch", "Alcoolisés (+18)"],
  ["Sweets", "Douceurs"],
  ["Coffee Beans", "Box & Packs"],
  ["Merch", "Accessoires"],
  ["Gifts", "Cartes Cadeaux"],
]);

// Build sorted full-phrase list combining CMS_MAP + WORD_SPLIT_PAIRS + UI_PHRASE_MAP (longest first)
const FULL_TEXT_MAP = new Map();
for (const [k, v] of Object.entries(CMS_MAP)) {
  if (k.startsWith("[1,[") || k.startsWith('"')) continue;
  // Never add "milk" to HTML text maps (keeps "milk house" intact)
  if (/^milk$/i.test(k)) continue;
  // Do not replace standalone single words like "menu"/"shop" via blanket substring map; handled via SHORT_LABEL_MAP
  if (/^(oats|natural|light|medium|washed|cheese|cookie)$/i.test(k)) {
    SHORT_LABEL_MAP.set(k, v);
    continue;
  }
  FULL_TEXT_MAP.set(k, v);
}
for (const [k, v] of WORD_SPLIT_PAIRS) FULL_TEXT_MAP.set(k, v);
for (const [k, v] of UI_PHRASE_MAP) FULL_TEXT_MAP.set(k, v);

// Extra plain CMS single-word keys for text nodes / exact `.mjs` literals
const EXACT_NODE_MAP = new Map([
  ...Object.entries(CMS_MAP).filter(([k]) => !k.startsWith("[1,[") && !k.startsWith('"') && !/^milk$/i.test(k)),
  ...WORD_SPLIT_PAIRS,
  ...UI_PHRASE_MAP,
  ...SHORT_LABEL_MAP,
  ...Object.entries(HTML_GBP_EXTRA),
]);

const SORTED_LONG_KEYS = [...FULL_TEXT_MAP.keys()]
  .filter((k) => k.length >= 6)
  .sort((a, b) => b.length - a.length);

function replaceGbpInText(txt) {
  let out = txt;
  for (const [k, v] of Object.entries(HTML_GBP_EXTRA)) {
    out = out.split(k).join(v);
  }
  return out.replace(/£(\d+(?:\.\d+)?)/g, (_, num) => FORMAT_FCFA(Number(num), "auto"));
}

function replaceWordSplitsInHtml(html) {
  let out = html;
  // Fix accidental "milk" -> "lait" before "house" from prior pass
  out = out.replace(
    /(<span[^>]*display:inline-block[^>]*>)lait(<\/span>\s*<span[^>]*display:inline-block[^>]*>house<\/span>)/g,
    "$1milk$2",
  );
  // Fix already-replaced multi-word CMS titles inside single-span <h1>
  out = out.replace(
    /(<h1[^>]*>)(<span[^>]*display:inline-block[^>]*>)(king shake caramel|chocolat)<\/span>(<\/h1>)/g,
    (_, hOpen, sOpen, title, hClose) => {
      const target = title === "chocolat" ? "petit classique" : title;
      const spans = target.split(" ").map((w) => `${sOpen}${w}</span>`).join(" ");
      return `${hOpen}${spans}${hClose}`;
    },
  );
  for (const [oldSent, newSent] of WORD_SPLIT_PAIRS) {
    const variants = [oldSent, escapeHtml(oldSent)];
    for (const vSent of variants) {
      const words = vSent.split(/\s+/);
      if (words.length < 2) continue;
      const pattern = words
        .map((w, idx) =>
          idx === 0
            ? `(<span[^>]*display:inline-block[^>]*>)\\s*${escapeRegExp(w)}\\s*</span>`
            : `<span[^>]*display:inline-block[^>]*>\\s*${escapeRegExp(w)}\\s*</span>`,
        )
        .join("\\s*");
      const rx = new RegExp(pattern, "g");
      out = out.replace(rx, (_, firstOpenSpan) => {
        const newWords = escapeHtml(newSent).split(/\s+/);
        return newWords.map((nw) => `${firstOpenSpan}${nw}</span>`).join(" ");
      });
    }
  }
  return out;
}

function replaceCharSplitsInHtml(html) {
  const rx = /<span style="white-space:unset">((?:<span[^>]*display:inline-block[^>]*>[^<]<\/span>)+)<\/span>/g;
  return html.replace(rx, (full, inner) => {
    const chars = [];
    const spanRx = /(<span[^>]*display:inline-block[^>]*>)([^<])<\/span>/g;
    let firstOpen = null;
    let sm;
    while ((sm = spanRx.exec(inner)) !== null) {
      if (!firstOpen) firstOpen = sm[1];
      chars.push(sm[2]);
    }
    const text = chars.join("");
    if (
      text === "hello@dollop.coffee" ||
      text === "hello@mollop.coffee" ||
      text === "hello@milkhouse_lome"
    ) {
      return "+228 70 27 43 43"
        .split(" ")
        .map((word) => {
          const ws = word.length <= 12 ? "nowrap" : "unset";
          const wrapped = [...word].map((ch) => `${firstOpen}${ch}</span>`).join("");
          return `<span style="white-space:${ws}">${wrapped}</span>`;
        })
        .join(" ");
    }
    return full;
  });
}

function transformHtmlTextNode(text) {
  if (!text || !text.trim()) return text;
  const trimmed = text.trim();
  const lead = text.slice(0, text.indexOf(trimmed));
  const trail = text.slice(text.indexOf(trimmed) + trimmed.length);

  // Decode &amp; temporarily for exact match
  const decodedTrim = trimmed.replace(/&amp;/g, "&");
  if (EXACT_NODE_MAP.has(decodedTrim)) {
    const rep = EXACT_NODE_MAP.get(decodedTrim);
    return lead + (trimmed.includes("&amp;") ? escapeHtml(rep) : rep) + trail;
  }

  let s = replaceGbpInText(text);
  // Check exact after GBP replacement (e.g. "or 1kg for 22 000 FCFA")
  const sTrim = s.trim();
  if (sTrim.startsWith("or 1kg for ")) {
    return s.replace("or 1kg for ", "ou Box 4 pour ");
  }
  for (const k of SORTED_LONG_KEYS) {
    const rep = FULL_TEXT_MAP.get(k);
    if (rep && rep.includes(k) && s.includes(rep)) continue;
    if (s.includes(k)) {
      s = s.split(k).join(rep);
    } else {
      const ek = escapeHtml(k);
      const erep = rep ? escapeHtml(rep) : rep;
      if (ek !== k && (!erep || !erep.includes(ek) || !s.includes(erep)) && s.includes(ek)) {
        s = s.split(ek).join(erep);
      }
    }
  }
  s = s.replace(/tote bag(?:\s+milk house){2,}/gi, "tote bag milk house");
  // Remove Manchester / Dollop leftovers if embedded inside longer strings
  s = s.replace(/\bin Ancoats,\s*Manchester\b/gi, "à Avénou, Lomé");
  s = s.replace(/\bAncoats,\s*Manchester\b/gi, "Avénou, Lomé");
  return s;
}

function translateHandoverJson(rawJson) {
  let arr;
  try {
    arr = JSON.parse(rawJson);
  } catch {
    return rawJson;
  }
  if (!Array.isArray(arr) || arr.length < 2) return rawJson;

  // Reload full CMS_MAP including latest URL keys
  const protectedValIndices = new Set();
  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    for (const sk of SLUG_KEYS) {
      const cellIdx = item[sk];
      if (typeof cellIdx === "number") {
        protectedValIndices.add(cellIdx);
        const cell = arr[cellIdx];
        if (cell && typeof cell === "object" && typeof cell.value === "number") {
          protectedValIndices.add(cell.value);
        }
      }
    }
  }

  for (const item of arr) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    for (const [k, cellIdx] of Object.entries(item)) {
      if (k === "id" || SLUG_KEYS.has(k) || typeof cellIdx !== "number") continue;
      const cell = arr[cellIdx];
      if (!cell || typeof cell !== "object" || Array.isArray(cell)) continue;
      if (typeof cell.value !== "number") continue;
      const val = arr[cell.value];
      if (typeof val !== "string" || !val) continue;
      const mapped = CMS_MAP[val];
      if (!mapped || mapped === val) continue;

      if (protectedValIndices.has(cell.value)) {
        const newValIdx = arr.length;
        arr.push(mapped);
        const newCellIdx = arr.length;
        arr.push({ ...cell, value: newValIdx });
        item[k] = newCellIdx;
      } else {
        arr[cell.value] = mapped;
      }
    }
  }

  // Also translate standalone non-protected strings (alt fields on image objects or unlinked rich texts)
  for (let idx = 0; idx < arr.length; idx++) {
    if (protectedValIndices.has(idx)) continue;
    const v = arr[idx];
    if (typeof v === "string" && CMS_MAP[v]) {
      arr[idx] = CMS_MAP[v];
    }
  }

  return JSON.stringify(arr);
}

function replaceJsPlainTemplateLiterals(code, onLiteral) {
  let out = "";
  let i = 0;
  const n = code.length;
  let lastFlush = 0;

  function skipQuoted(q) {
    i++;
    while (i < n) {
      if (code[i] === "\\") {
        i += 2;
        continue;
      }
      if (code[i] === q) {
        i++;
        return;
      }
      i++;
    }
  }

  function scanTemplate() {
    const openIdx = i;
    i++;
    let hasInterp = false;
    while (i < n) {
      const ch = code[i];
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === "`") {
        const closeIdx = i;
        i++;
        if (!hasInterp) {
          const inner = code.slice(openIdx + 1, closeIdx);
          const preCtx = code.slice(Math.max(0, openIdx - 32), openIdx);
          const propM = preCtx.match(/([A-Za-z0-9_$]+:)\s*$/);
          const prop = propM ? propM[1] : "";
          const rep = onLiteral(inner, prop);
          if (rep !== null && rep !== inner) {
            out += code.slice(lastFlush, openIdx + 1) + rep + "`";
            lastFlush = i;
          }
        }
        return;
      }
      if (ch === "$" && code[i + 1] === "{") {
        hasInterp = true;
        i += 2;
        let depth = 1;
        while (i < n && depth > 0) {
          const c2 = code[i];
          if (c2 === "'" || c2 === '"') skipQuoted(c2);
          else if (c2 === "`") scanTemplate();
          else if (c2 === "/" && code[i + 1] === "/") {
            while (i < n && code[i] !== "\n") i++;
          } else if (c2 === "/" && code[i + 1] === "*") {
            i += 2;
            while (i < n - 1 && !(code[i] === "*" && code[i + 1] === "/")) i++;
            i += 2;
          } else {
            if (c2 === "{") depth++;
            else if (c2 === "}") depth--;
            i++;
          }
        }
        continue;
      }
      i++;
    }
  }

  while (i < n) {
    const ch = code[i];
    if (ch === "'" || ch === '"') skipQuoted(ch);
    else if (ch === "`") scanTemplate();
    else if (ch === "/" && code[i + 1] === "/") {
      while (i < n && code[i] !== "\n") i++;
    } else if (ch === "/" && code[i + 1] === "*") {
      i += 2;
      while (i < n - 1 && !(code[i] === "*" && code[i + 1] === "/")) i++;
      i += 2;
    } else {
      i++;
    }
  }
  out += code.slice(lastFlush);
  return out;
}

function transformHtmlFile(orig) {
  let html = orig;

  // 1. Update HTML comment + inject milkhouse-content.js right after local-cms-proxy.js
  html = html.replace(/<!-- Made in Framer · framer\.com ✨ -->/g, "<!-- Milk House Lomé · Avénou (La Bodega) -->");
  if (!html.includes("/framer/milkhouse-content.js")) {
    html = html.replace(
      /(<script[^>]*src="\/framer\/local-cms-proxy\.js(?:\?v=[^"]*)?"[^>]*><\/script>)/i,
      `$1\n    <script src="/framer/milkhouse-content.js?v=${VER}"></script>`,
    );
  }

  // 2. Translate SVG marquee old coffee items & replace word-split / char-split animated headings symmetrically
  html = html.replace(
    /flat white &#xb7; cinnamon bun &#xb7; iced oat latte &#xb7; pistachio cruffin &#xb7; cortado &#xb7; brown butter cookie &#xb7; almond croissant &#xb7; dollop mocha &#xb7; matcha latte &#xb7; tiramisu  &#xb7;  /g,
    "milkshake vanille &#xb7; oréo crunch &#xb7; glace mangue &#xb7; yaourt glacé &#xb7; coulis fraise &#xb7; choco intense &#xb7; milk house lomé  &#xb7;  ",
  );
  html = html.replace(
    /flat white · cinnamon bun · iced oat latte · pistachio cruffin · cortado · brown butter cookie · almond croissant · dollop mocha · matcha latte · tiramisu  ·  /g,
    "milkshake vanille · oréo crunch · glace mangue · yaourt glacé · coulis fraise · choco intense · milk house lomé  ·  ",
  );
  html = html.replace(
    /flat white &#xb7; cinnamon bun &#xb7; iced oat latte &#xb7; dollop mocha &#xb7; matcha latte &#xb7; tiramisu/g,
    "milkshake vanille &#xb7; oréo crunch &#xb7; glace mangue &#xb7; yaourt glacé &#xb7; coulis fraise &#xb7; choco intense &#xb7; milk house lomé",
  );
  html = html.replace(
    /flat white · cinnamon bun · iced oat latte · dollop mocha · matcha latte · tiramisu/g,
    "milkshake vanille · oréo crunch · glace mangue · yaourt glacé · coulis fraise · choco intense · milk house lomé",
  );
  html = html.replace(
    /roasted tuesdays &#xb7; roasted fridays &#xb7; never more than three weeks old  &#xb7;  /g,
    "préparé à la minute &#xb7; retrait Avénou ou livraison express Lomé  &#xb7;  ",
  );
  html = html.replace(
    /roasted tuesdays · roasted fridays · never more than three weeks old/g,
    "préparé à la minute · retrait Avénou ou livraison express Lomé",
  );
  html = html.replace(
    /(<div[^>]*data-framer-name="(?:Title|Name|Heading|Card|Product)"[^>]*>[\s\S]{0,180}?)>(chocolat)<\/(h2|p)>/g,
    "$1>petit classique</$3>",
  );
  html = html.replace(
    /(<(?:h2|p) class="framer-text[^"]*"[^>]*>)chocolat<\/(h2|p)>/g,
    "$1petit classique</$2>",
  );
  html = html.replace(/build your <!-- -->chocolat<\/span>/g, "build your <!-- -->petit classique</span>");
  html = replaceWordSplitsInHtml(html);
  html = replaceCharSplitsInHtml(html);

  // 3. Walk HTML protecting <script>, <style>, <svg>, and tags (+ translating handoverData!)
  const parts = [];
  const tokenRx = /(<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<svg\b[^>]*>[\s\S]*?<\/svg>|<!--[\s\S]*?-->|<[^>]+>)/gi;
  let last = 0;
  let inTitle = false;
  let m;
  while ((m = tokenRx.exec(html)) !== null) {
    if (m.index > last) {
      let chunk = html.slice(last, m.index);
      if (inTitle) {
        chunk = chunk
          .replace(/^(.*?)\s+—\s+/, (_, slugTitle) => {
            const mapped = CMS_MAP[slugTitle.replace(/&amp;/g, "&")] || FULL_TEXT_MAP.get(slugTitle) || slugTitle;
            return `${mapped} — `;
          })
          .replace(/Dollop/g, "Milk House Lomé");
      } else {
        chunk = transformHtmlTextNode(chunk);
      }
      parts.push(chunk);
    }
    let tag = m[0];
    if (/^<script\b[^>]*id="__framer__handoverData"[^>]*>([\s\S]*?)<\/script>$/i.test(tag)) {
      tag = tag.replace(
        /^(<script\b[^>]*id="__framer__handoverData"[^>]*>)([\s\S]*?)(<\/script>)$/i,
        (_, openT, body, closeT) => openT + translateHandoverJson(body) + closeT,
      );
    } else if (/^<title\b/i.test(tag)) {
      inTitle = true;
    } else if (/^<\/title>/i.test(tag)) {
      inTitle = false;
    } else if (/^<meta\b/i.test(tag) && /(?:description|og:title|twitter:title)/i.test(tag)) {
      tag = tag.replace(/content="([^"]*)"/i, (_, val) => {
        let nv = val
          .replace(/^([a-z0-9 ’'&-]+)\s+—\s+/, (__, st) => `${CMS_MAP[st.replace(/&amp;/g, "&")] || st} — `)
          .replace(/^(Carte|Shop)\s+([a-z0-9 ’'&-]+)\s+/i, (__, pfx, st) => `${pfx} ${CMS_MAP[st.replace(/&amp;/g, "&")] || st} `)
          .replace(/Dollop/gi, "Milk House Lomé")
          .replace(/in Ancoats, Manchester/gi, "à Avénou, Lomé")
          .replace(/Manchester/gi, "Lomé");
        return `content="${nv}"`;
      });
    } else if (/^<img\b/i.test(tag)) {
      tag = tag.replace(/\balt="([^"]*)"/i, (_, altVal) => {
        const rep = CMS_MAP[altVal] || FULL_TEXT_MAP.get(altVal) || altVal;
        return `alt="${rep}"`;
      });
    } else if (/^<a\b/i.test(tag)) {
      if (tag.includes("hello@")) {
        tag = tag.replace(/mailto:hello@(?:milkhouse_lome|dollop\.coffee)[^"]*/g, "https://wa.me/22870274343");
      }
      if (tag.includes("wa.me/22870274343?text=Bonjour")) {
        tag = tag
          .replace(/https:\/\/wa\.me\/22870274343\?text=Bonjour[^"]*/g, "#commander")
          .replace(/\s+target="_blank"/gi, "")
          .replace(/\s+rel="noopener(?:\s+noreferrer)?"/gi, "");
      }
      if (tag.includes("Create a free website with Framer")) {
        tag = tag.replace(
          /Create a free website with Framer, the website builder loved by startups, designers and agencies\./g,
          "Milk House Lomé — Avénou (La Bodega)",
        );
      }
    }
    parts.push(tag);
    last = tokenRx.lastIndex;
  }
  if (last < html.length) {
    parts.push(transformHtmlTextNode(html.slice(last)));
  }

  let next = parts.join("");
  next = next.replace(/tote bag(?:\s+milk house){2,}/gi, "tote bag milk house");
  next = next.replace(/https:\/\/maps\.google\.com\/\?q=Blossom\+Street\+Ancoats\+Manchester/g, "https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189");
  next = next.replace(/https:\/\/wa\.me\/22870274343\?text=Bonjour[^"'`\\s<>]+/g, "#commander");

  next = next.replace(
    /(\/framer\/sites\/7LRzesjorz1wolLjjO9TaQ\/[A-Za-z0-9_.-]+\.mjs)(?:\?v=[A-Za-z0-9_-]+)?/g,
    `$1?v=${VER}`,
  );
  next = next.replace(/<script\s+defer\s+src="\/framer\/milkhouse-nav\.js/g, '<script src="/framer/milkhouse-nav.js');
  next = next.replace(
    /(\/framer\/(?:milkhouse-theme\.css|milkhouse-nav\.js|milkhouse-forms\.js|milkhouse-content\.js|local-cms-proxy\.js|images\/milkhouse-favicon\.svg))(?:\?v=[A-Za-z0-9_-]+)?/g,
    `$1?v=${VER}`,
  );
  return next;
}

const SLUG_HEAD_FIX = {
  espresso: ["petit classique", "king shake caramel"],
  "filter-of-the-day": ["création du chef — grand pot", "freak nutella m&m's"],
  "cold-brew": ["grand pot chocolat glacé", "freakshake spéculos"],
  "butter-croissant": ["gaufre traditionnelle au sucre", "la gaufre traditionnelle au sucre"],
  "almond-croissant": ["gaufre nutella fondant", "la gaufre nutella"],
  "pain-au-chocolat": ["gaufre pépites chocolat", "la gaufre « eclipse noire »"],
  "cinnamon-bun": ["gaufre cannelle miel", "la gaufre caramel beurre salé"],
  "blueberry-muffin": ["gaufre nutella chantilly", "la gaufre « spéculos »"],
  "carrot-cake": ["gaufre spéculos", "la gaufre « choco-mangue »"],
  tiramisu: ["king shake caramel", "exotic passion (+18)"],
  "basque-cheesecake": ["gaufre choco-mangue", "peppermint dream (+18)"],
  "chocolate-chip-cookie": ["gaufre croustillante", "rainbow cake"],
};

let htmlChanged = 0;
let handoverPatched = 0;
for (const file of walkHtml(ROOT)) {
  const orig = fs.readFileSync(file, "utf8");
  if (orig.includes('id="__framer__handoverData"')) handoverPatched++;
  let next = transformHtmlFile(orig);
  const slug = path.basename(path.dirname(file));
  if (SLUG_HEAD_FIX[slug]) {
    const [oldTitle, newTitle] = SLUG_HEAD_FIX[slug];
    next = next.replace(/(<title>)([\s\S]*?)(<\/title>)/gi, (m, a, b, c) =>
      b.includes(newTitle) ? m : `${a}${b.replaceAll(oldTitle, newTitle)}${c}`
    );
    next = next.replace(/content="([^"]*)"/gi, (m, val) =>
      val.includes(newTitle) ? m : `content="${val.replaceAll(oldTitle, newTitle)}"`
    );
  }
  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
    htmlChanged++;
  }
}

// --- Transform .mjs modules cleanly ---
let mjsChanged = 0;
let geHooks = 0;
let fmtHooks = 0;

const MJS_SKIP_LITERALS = new Set([
  "flat-white",
  "almond-croissant",
  "pain-au-chocolat",
  "cinnamon-bun",
  "blueberry-muffin",
  "avocado-toast",
  "eggs-benedict",
  "granola-bowl",
  "pancake-stack",
  "carrot-cake",
  "basque-cheesecake",
  "chocolate-chip-cookie",
  "butter-croissant",
  "iced-oat-latte",
  "cold-brew",
  "matcha-latte",
  "iced-matcha",
  "hot-chocolate",
  "dollop-mocha",
  "filter-of-the-day",
  "house-blend",
  "finca-la-esperanza",
  "decaf-dont-care",
  "dollop-mug",
  "keep-cup",
  "tote-bag",
  "bean-canister",
  "monthly-subscription",
  "gift-card",
  "dollop-ancoats",
  "dollop-little",
]);

const UI_PROP_SET = new Set([
  "children:",
  "tr5oSSdRB:",
  "kquh923rZ:",
  "irZPp9LWj:",
  "ZCRo_C_Nj:",
  "MhxDBrDfB:",
  "alt:",
  "placeholder:",
  "title:",
]);

for (const name of fs.readdirSync(MJS_DIR)) {
  if (!name.endsWith(".mjs")) continue;
  const file = path.join(MJS_DIR, name);
  const orig = fs.readFileSync(file, "utf8");
  let next = orig;

  const isCustomOrVendor =
    name === "DollopShop.RxgJfda-.mjs" ||
    name === "DollopMotion.BMUggCHC.mjs" ||
    name.startsWith("react.") ||
    name.startsWith("motion.") ||
    name.startsWith("framer.") ||
    name.startsWith("rolldown-runtime.");

  if (!isCustomOrVendor) {
    // 1. Hook Ge(e) binary record deserializer idempotently
    const geRx = /(function \w+\(e\)\{let t=\{\},n=e\.readUint16\(\);for\(let r=0;r<n;r\+\+\)\{let n=e\.readString\(\);t\[n\]=(\w+)\.read\(e\)\}return )t(\})/g;
    next = next.replace(geRx, (_, pre, _reader, post) => {
      geHooks++;
      return `${pre}globalThis.__mhCmsRecord?globalThis.__mhCmsRecord(t):t${post}`;
    });

    // 2. Hook GBP currency formatter idempotently
    const fmtRx = /(=\(e,t=\{\},n\)=>\{)(let r=`en-US`)/g;
    next = next.replace(fmtRx, (_, pre, body) => {
      fmtHooks++;
      return `${pre}if(t&&t.currency===\`GBP\`&&globalThis.__mhFormatFcfa)return globalThis.__mhFormatFcfa(e);${body}`;
    });

    // 3. Category enums in WkkmaNJvJ & gfF9jJiqA
    if (name.startsWith("WkkmaNJvJ")) {
      next = next
        .replace(/`Coffee`/g, "`Freakshakes`")
        .replace(/`Not Coffee`/g, "`Fruits`")
        .replace(/`Pastries`/g, "`Gaufres`")
        .replace(/`Brunch`/g, "`Alcoolisés (+18)`")
        .replace(/`Sweets`/g, "`Douceurs`");
    }
    if (name.startsWith("gfF9jJiqA")) {
      next = next
        .replace(/`Beans`/g, "`Box & Packs`")
        .replace(/`Merch`/g, "`Accessoires`")
        .replace(/`Gifts`/g, "`Cartes Cadeaux`");
    }

    // 4. Proper JS lexer replacement of plain backtick literals (zero length limit!)
    next = replaceJsPlainTemplateLiterals(next, (inner, prop) => {
      if (!inner || inner.length < 2 || MJS_SKIP_LITERALS.has(inner)) return inner;
      if (/^(?:AciDC8TZ8|TEmgVu2hu|u2fZXATxS|ggknwVirp|aE2FVHhpY|tui0W8cFt|VMacCs3n9|qLrjCzrrf)$/.test(inner)) {
        return inner;
      }
      if (FULL_TEXT_MAP.has(inner)) {
        return FULL_TEXT_MAP.get(inner);
      }
      if (prop && UI_PROP_SET.has(prop) && SHORT_LABEL_MAP.has(inner)) {
        return SHORT_LABEL_MAP.get(inner);
      }
      if (inner.includes("Create a free website with Framer")) {
        return "Milk House Lomé — Avénou (La Bodega)";
      }
      if (inner.includes("flat white · cinnamon bun")) {
        return inner.replace(
          "flat white · cinnamon bun · iced oat latte · dollop mocha · matcha latte · tiramisu",
          "freak magnum · cookies hookie · gaufre nutella · king caramel · tropical passion · choco ora",
        );
      }
      if (inner.includes("at Dollop, a neighbourhood coffee house and roastery in Ancoats, Manchester.")) {
        return inner.replace("at Dollop, a neighbourhood coffee house and roastery in Ancoats, Manchester.", "chez Milk House Lomé à Avénou (La Bodega).");
      }
      if (inner.includes("from Dollop, a small-batch coffee roastery in Ancoats, Manchester.")) {
        return inner.replace("from Dollop, a small-batch coffee roastery in Ancoats, Manchester.", "chez Milk House Lomé à Avénou (La Bodega).");
      }
      if (/£\d+/.test(inner)) {
        return inner.replace(/£(\d+(?:\.\d+)?)/g, (_, num) => FORMAT_FCFA(Number(num), "auto"));
      }
      return inner;
    });
  }

  // Replace order CTA WhatsApp links across all modules with in-site #commander (keeping plain wa.me contact links)
  next = next.replace(/https:\/\/wa\.me\/22870274343\?text=Bonjour[^"'`\s\\)]+/g, "#commander");

  // Update internal ?v= cache-busting uniformly across ', ", and ` specifiers
  next = next.replace(
    /(['"`])(\.\/[A-Za-z0-9_.-]+\.mjs)(?:\?v=[A-Za-z0-9_-]+)?\1/g,
    `$1$2?v=${VER}$1`,
  );

  if (next !== orig) {
    fs.writeFileSync(file, next, "utf8");
    execFileSync(process.execPath, ["--check", file]);
    mjsChanged++;
  }
}

console.log(
  JSON.stringify({
    htmlChanged,
    handoverPatched,
    mjsChanged,
    geHooks,
    fmtHooks,
    cacheVersion: VER,
  }),
);
