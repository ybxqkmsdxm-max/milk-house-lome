// Remplace les renvois WhatsApp par le système de commande / demande du site.
// Idempotent : peut être relancé sans effet de bord.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'site';
const D = 'site/framer/sites/7LRzesjorz1wolLjjO9TaQ';

let failures = 0;
const log = (...a) => console.log(...a);

function patchFile(file, pairs, { optional = false } = {}) {
  if (!fs.existsSync(file)) {
    if (!optional) {
      failures++;
      console.error('MISSING FILE', file);
    }
    return;
  }
  let s = fs.readFileSync(file, 'utf8');
  const before = s;
  for (const [from, to] of pairs) {
    const isRe = from instanceof RegExp;
    const found = isRe ? from.test(s) : s.includes(from);
    if (found) {
      s = isRe ? s.replace(from, to) : s.split(from).join(to);
    } else if (s.includes(to)) {
      // déjà appliqué
    } else if (!optional) {
      failures++;
      console.error(`PATTERN NOT FOUND in ${file}: ${String(from).slice(0, 90)}`);
    }
  }
  if (s !== before) fs.writeFileSync(file, s);
}

/* ---------------- 1. Modules Framer (.mjs) ---------------- */

patchFile(`${D}/Edx1eKgkmyzLFyT6wQ4Klu1p4UYOwoxpfa_hQJwbMpM.CYAIhOv9.mjs`, [
  ['ZCRo_C_Nj:`https://wa.me/22870274343`', 'ZCRo_C_Nj:`/visit`'],
]);
patchFile(`${D}/GlfR-iX3EPQHW5aPaJDITHW_1WsniPaLucYsRJcrkCY.Dy7Rh0d8.mjs`, [
  ['ZCRo_C_Nj:`https://wa.me/22870274343`', 'ZCRo_C_Nj:`/visit`'],
]);
patchFile(`${D}/wjFH-IeY80qIRl56BRzmzJ97ofjDI5eDqOu8WoEJZIw.D3uhIxYh.mjs`, [
  ['ZCRo_C_Nj:`https://wa.me/22870274343`', 'ZCRo_C_Nj:`/visit`'],
]);
patchFile(`${D}/irsam_UUhap7Hl5cx5ggCeqS6I2JJF171Xkn1oX_JyU.BWCgKSGh.mjs`, [
  [
    'irZPp9LWj:`https://wa.me/22870274343`,kquh923rZ:`écrire sur whatsapp`',
    'irZPp9LWj:`/visit`,kquh923rZ:`nous écrire`',
  ],
]);
patchFile(`${D}/viLMQdBZXaKytkpV8ZHS8ureEsXieLXstaDtGUseifk.C9l1e6dN.mjs`, [
  [
    'irZPp9LWj:`https://wa.me/22870274343`,kquh923rZ:`nous contacter sur whatsapp`',
    'irZPp9LWj:`/visit`,kquh923rZ:`nous contacter`',
  ],
]);
patchFile(`${D}/script_main.hEplJ-qy.mjs`, [
  ['i=`https://wa.me/22870274343`', 'i=`tel:+22870274343`'],
  [
    'une envie glacée ? commandez en direct sur whatsapp',
    'une envie glacée ? commandez en ligne, retrait ou livraison',
  ],
]);
patchFile(`${D}/DollopShop.RxgJfda-.mjs`, [
  ['email:{type:b.String,title:`WhatsApp`}', 'email:{type:b.String,title:`Téléphone`}'],
]);
patchFile(`${D}/DfmidKMGB1LbFW-bCR05-Dx6xJn5uBxxyMwEuFSzYO8.jnLQE9Q1.mjs`, [
  [
    'retrouvez-nous à Avénou (La Bodega) sans réservation ou commandez directement sur WhatsApp en livraison dans tout Lomé.',
    'retrouvez-nous à Avénou (La Bodega) sans réservation ou commandez en ligne, en livraison dans tout Lomé.',
  ],
  [
    'passez directement au comptoir pour une table ou envoyez-nous votre commande / demande de groupe en un clic sur WhatsApp.',
    'passez directement au comptoir pour une table ou envoyez-nous votre commande / demande de groupe via le formulaire ci-dessous.',
  ],
  ['commander ou réserver sur whatsapp.', 'commandez ou réservez en quelques secondes.'],
]);
patchFile(`${D}/wKN7Yx0j8j6L6N3GJW7QgtJBiOL5wodILDC91ykhPMM.DparfbVM.mjs`, [
  ['commander ou réserver sur whatsapp.', 'commandez ou réservez en quelques secondes.'],
]);
patchFile(`${D}/IcNav8lfJC9gbzls5cLR9HMHZUytmXMvU-4j1bjOaeY.D7PccZg8.mjs`, [
  [
    'lorsque vous préparez une commande ou une demande via notre site, les informations saisies servent uniquement à pré-remplir votre message WhatsApp vers +228 70 27 43 43.',
    'lorsque vous passez une commande ou envoyez une demande via notre site, les informations saisies (prénom, téléphone, note) servent uniquement à préparer et vous contacter au sujet de votre commande. Elles sont conservées de façon sécurisée et ne sont jamais revendues.',
  ],
  [
    'pour toute demande concernant vos échanges, contactez-nous directement au +228 70 27 43 43 sur WhatsApp.',
    'pour toute demande concernant vos données ou vos commandes, contactez-nous au +228 70 27 43 43.',
  ],
]);
patchFile(`${D}/z1gqNuWGKK_trUejt8bKKPCFP18bNjLz_w1v_OVF6Ms.PZJ9X4gQ.mjs`, [
  [
    'les tables réservées pour un groupe à La Bodega sont maintenues 20 minutes — prévenez-nous par WhatsApp en cas d’imprévu.',
    'les tables réservées pour un groupe à La Bodega sont maintenues 20 minutes — prévenez-nous au +228 70 27 43 43 en cas d’imprévu.',
  ],
  [
    'vous pouvez ajuster ou annuler une commande groupe sur WhatsApp avant le lancement en préparation.',
    'vous pouvez ajuster ou annuler votre commande en appelant le +228 70 27 43 43 avant le lancement en préparation.',
  ],
  [
    'Milk House Lomé · Avénou (La Bodega), Lomé · WhatsApp +228 70 27 43 43',
    'Milk House Lomé · Avénou (La Bodega), Lomé · +228 70 27 43 43',
  ],
]);
patchFile(`${D}/JAJX3ejjV.CTvyNRxj.mjs`, [
  [
    'Freakshakes, gaufres et commandes express WhatsApp.',
    'Freakshakes, gaufres et commandes en ligne, retrait ou livraison.',
  ],
]);
patchFile(`${D}/RYNfa7d8pkgjgQQ4sus8z29hYW_Hwuj2pbydh8RZyHY.nP9ui6lv.mjs`, [
  [
    'Freakshakes, gaufres et commandes express WhatsApp.',
    'Freakshakes, gaufres et commandes en ligne, retrait ou livraison.',
  ],
]);

/* ---------------- 2. Scripts & styles du site ---------------- */

patchFile('site/framer/milkhouse-content.js', [
  [
    '"Commandez sur WhatsApp au +228 70 27 43 43 et précisez vos deux parfums + vos suppléments."',
    '"Choisissez vos deux parfums + vos suppléments directement sur le site."',
  ],
  [
    '"Disponible sur place à La Bodega ou sur commande WhatsApp en soirée."',
    '"Disponible sur place à La Bodega ou en commande en ligne pour la soirée."',
  ],
  [
    '"Précisez votre garniture de gaufre et votre parfum de shake lors de la commande WhatsApp."',
    '"Précisez votre garniture de gaufre et votre parfum de shake lors de votre commande en ligne."',
  ],
  [
    '"À réserver 1h à l’avance sur WhatsApp pour un retrait rapide ou livraison."',
    '"À réserver 1h à l’avance en ligne pour un retrait rapide ou la livraison."',
  ],
  [
    '"Personnalisez chaque parfum dans votre message WhatsApp."',
    '"Personnalisez chaque parfum dans votre commande en ligne."',
  ],
  [
    '"Utilisable sur place à Avénou ou sur commande WhatsApp."',
    '"Utilisable sur place à Avénou ou pour une commande en ligne."',
  ],
  ['"front of house": "accueil & whatsapp"', '"front of house": "accueil & comptoir"'],
  ['"the takeaway hatch": "commande directe whatsapp"', '"the takeaway hatch": "commande express en ligne"'],
  ['"hello@dollop.coffee": "WhatsApp +228 70 27 43 43"', '"hello@dollop.coffee": "+228 70 27 43 43"'],
  ['"hello@milkhouse_lome": "WhatsApp +228 70 27 43 43"', '"hello@milkhouse_lome": "+228 70 27 43 43"'],
  ['"\\"mailto:hello@dollop.coffee\\"": "\\"https://wa.me/22870274343\\""', '"\\"mailto:hello@dollop.coffee\\"": "\\"tel:+22870274343\\""'],
  ['"mailto:hello@dollop.coffee": "https://wa.me/22870274343"', '"mailto:hello@dollop.coffee": "tel:+22870274343"'],
  [
    '"mailto:hello@dollop.coffee?subject=Booking": "https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20r%C3%A9server"',
    '"mailto:hello@dollop.coffee?subject=Booking": "/visit"',
  ],
  [
    '"oui, vous pouvez venir directement sans réservation ou envoyer un message WhatsApp via le formulaire pour réserver votre table à La Bodega."',
    '"oui, vous pouvez venir directement sans réservation ou remplir le formulaire de réservation en ligne pour votre table à La Bodega."',
  ],
  [
    '"chaque fiche précise les allergènes (lait, gluten, œuf, fruits à coque). signalez-le sur WhatsApp avant préparation."',
    '"chaque fiche précise les allergènes (lait, gluten, œuf, fruits à coque). signalez-le dans la note de votre commande ou au bar avant préparation."',
  ],
  [
    '"oui, contactez-nous au +228 70 27 43 43 sur WhatsApp pour vos box multi-shakes et goûters privés à Lomé."',
    '"oui, appelez-nous au +228 70 27 43 43 ou envoyez votre demande via le formulaire pour vos box multi-shakes et goûters privés à Lomé."',
  ],
  [
    '"\\"https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20r%C3%A9server\\""',
    '"\\"/visit\\""',
  ],
  [
    'Directement au bar ou par message WhatsApp pour préparer votre venue en groupe.',
    'Directement au bar ou via le formulaire de demande en ligne pour préparer votre venue en groupe.',
  ],
]);

patchFile('site/framer/milkhouse-theme.css', [['wa.me', '#commander']]);

patchFile('site/framer/milkhouse-nav.js', [
  ['[role="dialog"], [data-mh-wa-form="1"]', '[role="dialog"], [data-mh-request-form="1"]'],
  [
    '(anchorHref === "#commander" ||\n          (anchorHref.includes("wa.me") && /\\bcommander\\b/i.test(anchorText)) ||\n          /^commander$/i.test(anchorText));',
    '(anchorHref === "#commander" || /^commander$/i.test(anchorText));',
  ],
]);

/* ---------------- 3. Pages HTML ---------------- */

const walk = (dir, out = []) => {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};

const htmlFiles = walk(SITE).filter(
  (p) => p.endsWith('.html') && !p.includes(`${path.sep}admin${path.sep}`)
);

const htmlPairs = [
  // Liens du pied de page
  [
    'framer-styles-preset-i78s0k" data-styles-preset="q7_djeNCk" href="#commander" rel>',
    'framer-styles-preset-i78s0k" data-styles-preset="q7_djeNCk" href="tel:+22870274343" rel>',
  ],
  [
    'framer-styles-preset-w7rdnw" data-styles-preset="sN4VB6419" href="#commander" rel>WhatsApp +228 70 27 43 43</a>',
    'framer-styles-preset-w7rdnw" data-styles-preset="sN4VB6419" href="#commander" rel>commander en ligne</a>',
  ],
  [
    '"#commanderse%20Lom%C3%A9%2C%20je%20souhaite%20passer%20une%20commande"',
    '"#commander"',
  ],
  ['"string","WhatsApp +228 70 27 43 43"', '"string","commander en ligne"'],
  ['tel:+441615550142', 'tel:+22870274343'],
  // Textes visibles / données CMS
  [/WhatsApp \+228 70 27 43 43/g, '+228 70 27 43 43'],
  [
    /une envie glacée \? commandez en direct sur whatsapp/gi,
    'une envie glacée ? commandez en ligne, retrait ou livraison',
  ],
  [/commander ou réserver sur whatsapp\./gi, 'commandez ou réservez en quelques secondes.'],
  [/nous contacter sur whatsapp/gi, 'nous contacter'],
  [/écrire sur whatsapp/gi, 'nous écrire'],
  [/accueil & whatsapp/gi, 'accueil & comptoir'],
  [/commande directe whatsapp/gi, 'commande express en ligne'],
  [
    /retrouvez-nous à Avénou \(La Bodega\) sans réservation ou commandez directement sur WhatsApp en livraison dans tout Lomé\./gi,
    'retrouvez-nous à Avénou (La Bodega) sans réservation ou commandez en ligne, en livraison dans tout Lomé.',
  ],
  [
    /passez directement au comptoir pour une table ou envoyez-nous votre commande \/ demande de groupe en un clic sur WhatsApp\./gi,
    'passez directement au comptoir pour une table ou envoyez-nous votre commande / demande de groupe via le formulaire ci-dessous.',
  ],
  [
    /Directement au bar ou par message WhatsApp pour préparer votre venue en groupe\./g,
    'Directement au bar ou via le formulaire de demande en ligne pour préparer votre venue en groupe.',
  ],
  [
    /prévenez-nous par WhatsApp en cas d’imprévu\./g,
    'prévenez-nous au +228 70 27 43 43 en cas d’imprévu.',
  ],
  [
    /vous pouvez ajuster ou annuler une commande groupe sur WhatsApp avant le lancement en préparation\./g,
    'vous pouvez ajuster ou annuler votre commande en appelant le +228 70 27 43 43 avant le lancement en préparation.',
  ],
  [
    /lorsque vous préparez une commande ou une demande via notre site, les informations saisies servent uniquement à pré-remplir votre message WhatsApp vers \+228 70 27 43 43\./g,
    'lorsque vous passez une commande ou envoyez une demande via notre site, les informations saisies (prénom, téléphone, note) servent uniquement à préparer et vous contacter au sujet de votre commande. Elles sont conservées de façon sécurisée et ne sont jamais revendues.',
  ],
  [
    /pour toute demande concernant vos échanges, contactez-nous directement au \+228 70 27 43 43 sur WhatsApp\./g,
    'pour toute demande concernant vos données ou vos commandes, contactez-nous au +228 70 27 43 43.',
  ],
  [
    /signalez-le sur WhatsApp avant préparation\./g,
    'signalez-le dans la note de votre commande ou au bar avant préparation.',
  ],
  [
    /oui, vous pouvez venir directement sans réservation ou envoyer un message WhatsApp via le formulaire pour réserver votre table à La Bodega\./g,
    'oui, vous pouvez venir directement sans réservation ou remplir le formulaire de réservation en ligne pour votre table à La Bodega.',
  ],
  [/commandes express WhatsApp/gi, 'commandes en ligne, retrait ou livraison'],
  [
    /Disponible sur place à La Bodega ou sur commande WhatsApp en soirée\./gi,
    'Disponible sur place à La Bodega ou en commande en ligne pour la soirée.',
  ],
  [
    /Précisez votre garniture de gaufre et votre parfum de shake lors de la commande WhatsApp\./gi,
    'Précisez votre garniture de gaufre et votre parfum de shake lors de votre commande en ligne.',
  ],
  [
    /À réserver 1h à l’avance sur WhatsApp pour un retrait rapide ou livraison\./gi,
    'À réserver 1h à l’avance en ligne pour un retrait rapide ou la livraison.',
  ],
  [
    /Personnalisez chaque parfum dans votre message WhatsApp\./gi,
    'Personnalisez chaque parfum dans votre commande en ligne.',
  ],
  [
    /Utilisable sur place à Avénou ou sur commande WhatsApp\./gi,
    'Utilisable sur place à Avénou ou pour une commande en ligne.',
  ],
  [
    /Commandez sur WhatsApp au \+228 70 27 43 43 et précisez vos deux parfums \+ vos suppléments\./gi,
    'Choisissez vos deux parfums + vos suppléments directement sur le site.',
  ],
  [
    /contactez-nous au \+228 70 27 43 43 sur WhatsApp pour vos box multi-shakes et goûters privés à Lomé\./gi,
    'appelez-nous au +228 70 27 43 43 ou envoyez votre demande via le formulaire pour vos box multi-shakes et goûters privés à Lomé.',
  ],
];

let changed = 0;
for (const f of htmlFiles) {
  const before = fs.readFileSync(f, 'utf8');
  let s = before;
  for (const [from, to] of htmlPairs) {
    s = from instanceof RegExp ? s.replace(from, to) : s.split(from).join(to);
  }
  if (s !== before) {
    fs.writeFileSync(f, s);
    changed++;
  }
}
log(`HTML modifiés : ${changed}/${htmlFiles.length}`);

// Pages _item : mêmes textes de pied de page (générées à partir du template)
if (failures) {
  console.error(`\n${failures} motif(s) introuvable(s).`);
  process.exitCode = 1;
} else {
  log('Terminé sans échec.');
}
