/* Milk House Lomé — correction des fiches produit /menu/<slug>.
 * Les données éditoriales de la fiche (nom, accroche, description, notes,
 * allergènes, accord, prix, visuel) sont réalignées sur la carte réelle
 * après hydratation Framer, sans toucher au panier ni à la configuration.
 */
(() => {
  const DATA = {
  "/menu/creation-du-chef": {
    "name": "création du chef",
    "shortLine": "vanille, chocolat, fraise, caramel, oréo, spéculos ou cookie bourbon.",
    "description": "La recette signature de Milk House Lomé sur base glacée vanille, chocolat, fraise, caramel, oréo, spéculos ou cookie bourbon, couronnée de chantilly et sauce maison.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "la gaufre nutella",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/VnwQPEc6V4U7LEz3pysLgLb4vMw.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/cookies-hookie": {
    "name": "cookies hookie",
    "shortLine": "cookies, M&M's et chamallows sur glace onctueuse.",
    "description": "Un freakshake ultra gourmand mixant glace vanille, chocolat ou fraise, cookies, M&M's et chamallows.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "la gaufre caramel beurre salé",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/rZPjjDwH8v0rJrJ7VUyRwh5xvaU.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/choco-ora": {
    "name": "choco ora",
    "shortLine": "cigarette russe, mini glace ou cornet.",
    "description": "Le choco ora signature de Milk House Lomé : pot chocolaté servi avec cigarette russe, mini glace ou cornet et chantilly.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "banana bread",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/6q3T6m1gftQ5N2nHh1tOvzrHv8.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/freak-magnum": {
    "name": "freak magnum",
    "shortLine": "cigarette russe, Magnum ou cornet et gaufre.",
    "description": "Notre grand classique spectacle : milkshake crémeux surmonté d’un bâtonnet Magnum entier, cigarette russe et éclat de gaufre.",
    "notes": "",
    "allergens": "lait",
    "pairsWith": "rainbow cake",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/DJiQRdN7T81t24rr214JTgfbU.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/kinder-delice": {
    "name": "kinder délice",
    "shortLine": "donut ou gaufre, Kinder et chantilly.",
    "description": "Douceur inspirée du célèbre goûter : base glacée garnie de Kinder, donut ou gaufre et généreuse chantilly.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "la gaufre « eclipse noire »",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/slgrxRxwPm1vJZ7CHKVGcep7jso.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/king-shake-caramel": {
    "name": "king shake caramel",
    "shortLine": "base caramel, barre chocolatée, Oréo et bretzels.",
    "description": "Le roi du comptoir : base caramel fondant, barre chocolatée, biscuits Oréo et bretzels croquants.",
    "notes": "végétarien",
    "allergens": "",
    "pairsWith": "choco ora",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/3lvkHFe6KkAuqclAOBmWfPtvGj4.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/freak-nutella-mms": {
    "name": "freak nutella m&m's",
    "shortLine": "mini pot Nutella, M&M's, chamallows et chantilly.",
    "description": "Pot généreux enrobé de M&M's et chamallows, couronné d’un mini pot de Nutella, biscuits et chantilly.",
    "notes": "végétarien",
    "allergens": "",
    "pairsWith": "la gaufre « choco-mangue »",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/UWycMLHCuLkL9XawDNsswrY1pEY.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/rainbow-shake": {
    "name": "rainbow shake",
    "shortLine": "donut ou gaufre, marshmallow et M&M's.",
    "description": "Un freakshake festif et coloré garni d’un donut ou gaufre, guimauves et M&M's.",
    "notes": "végétarien",
    "allergens": "glace, chantilly",
    "pairsWith": "la gaufre nutella",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/LwrXRnxHrIqrI8YFRm5chbmbdBQ.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/freakshake-speculos": {
    "name": "freakshake spéculos",
    "shortLine": "biscuits spéculos Lotus, chantilly et éclats cacao.",
    "description": "Milkshake généreux couronné de véritables biscuits Spéculos Lotus, chantilly et sauce chocolat.",
    "notes": "végétarien",
    "allergens": "",
    "pairsWith": "gaufre",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/Jt4UDBezSlyohaXmmN8JoMyr40.jpg",
    "categoryLabel": "Freakshakes"
  },
  "/menu/pina-shake": {
    "name": "piña shake",
    "shortLine": "base coco et ananas, cookies, toppings du Chef.",
    "description": "Alliance solaire d’ananas juteux et de lait de coco onctueux, garnie de cookies et toppings du Chef.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "banana bread",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/bN8dejDRiuTeQXoYc4bW2MQoY.jpg",
    "categoryLabel": "Fruits"
  },
  "/menu/tropical-passion": {
    "name": "tropical passion",
    "shortLine": "base mangue et fruits de la passion, toppings du Chef.",
    "description": "Pulpe de fruit de la passion et mangue fraîche sur base glacée, avec toppings du Chef.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "freak magnum",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/JCy8D5kL14v0kDfk7zzYS5rQjY.jpg",
    "categoryLabel": "Fruits"
  },
  "/menu/milkshake-fraise-velours": {
    "name": "milkshake fraise velours",
    "shortLine": "base fraise onctueuse, chantilly et toppings du Chef.",
    "description": "Le grand classique aux fraises : texture veloutée, chantilly maison et toppings du Chef.",
    "notes": "",
    "allergens": "lait",
    "pairsWith": "la gaufre caramel beurre salé",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/ovUMfAGqUth4ldRBCMDOyQYKzs.jpg",
    "categoryLabel": "Fruits"
  },
  "/menu/coco-passion": {
    "name": "coco passion",
    "shortLine": "base coco et fruits de la passion, toppings du Chef.",
    "description": "Mariage exotique de coco veloutée et de fruits de la passion, couronné des toppings du Chef.",
    "notes": "grand pot +2 000 FCFA",
    "allergens": "lait",
    "pairsWith": "la gaufre « choco-mangue »",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/ISzbjrWYNavGB8pH1MnMaOCrjKs.jpg",
    "categoryLabel": "Fruits"
  },
  "/menu/gaufre-traditionnelle-sucre": {
    "name": "la gaufre traditionnelle au sucre",
    "shortLine": "croustillante dehors, moelleuse dedans, sucre fin.",
    "description": "La gaufre classique dorée à souhait et légèrement poudrée de sucre, préparée à la minute.",
    "notes": "",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "création du chef",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/oddaewlgxPG7My07Ld6NDdDpr2k.jpg",
    "categoryLabel": "Gaufres"
  },
  "/menu/gaufre-nutella": {
    "name": "la gaufre nutella",
    "shortLine": "gaufre chaude nappée de Nutella fondant.",
    "description": "Notre gaufre gourmande garnie d’une généreuse couche de Nutella encore tiède.",
    "notes": "",
    "allergens": "gluten, lait, œuf, fruits à coque",
    "pairsWith": "création du chef",
    "priceText": "4 000 FCFA",
    "image": "/framer/images/aLB5YG9uShJqCeuePHewBB1Q5rA.jpg",
    "categoryLabel": "Gaufres"
  },
  "/menu/gaufre-eclipse-noire": {
    "name": "la gaufre « eclipse noire »",
    "shortLine": "glace à la vanille et toppings du Chef.",
    "description": "Gaufre Eclipse Noire servie tiède avec boule de glace à la vanille et toppings du Chef.",
    "notes": "",
    "allergens": "gluten, lait, œuf, soja",
    "pairsWith": "kinder délice",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/vxZFBNDBLhMFraZseBgpRmb9mqc.jpg",
    "categoryLabel": "Gaufres"
  },
  "/menu/gaufre-caramel-beurre-sale": {
    "name": "la gaufre caramel beurre salé",
    "shortLine": "gaufre tiède et caramel au beurre salé maison.",
    "description": "Pâte légère et croustillante arrosée d’un filet ambré de caramel au beurre salé.",
    "notes": "",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "cookies hookie",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/VnF7Lx6xbll8MzsGyXBbQqBjZU.jpg",
    "categoryLabel": "Gaufres"
  },
  "/menu/gaufre-speculos": {
    "name": "la gaufre « spéculos »",
    "shortLine": "pâte spéculos, Spéculos, glace vanille, toppings du Chef.",
    "description": "Gaufre croustillante nappée de pâte à tartiner Spéculos, éclats de biscuits Spéculos, glace vanille et toppings du Chef.",
    "notes": "",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "choco ora",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/8bAAfxLR7QobNNLSW8zAdK0ZFOk.jpg",
    "categoryLabel": "Gaufres"
  },
  "/menu/velours-baileys": {
    "name": "velours baileys (+18)",
    "shortLine": "base vanille, Baileys, liqueur de cacao, toppings.",
    "description": "Création signature pour vos soirées à La Bodega : base vanille, Baileys, liqueur de cacao et toppings (+18 uniquement).",
    "notes": "réservé aux adultes (+18)",
    "allergens": "lait, alcool",
    "pairsWith": "rainbow shake",
    "priceText": "6 000 FCFA",
    "image": "/framer/images/rXYJnsTVgrtNoFxHhzqWghaudU.jpg",
    "categoryLabel": "Alcoolisés (+18)"
  },
  "/menu/black-white-oreo": {
    "name": "black & white oréo (+18)",
    "shortLine": "base vanille, vodka, Oréo, toppings.",
    "description": "Alliance nocturne de base vanille glacée, vodka, biscuits Oréo écrasés et toppings (+18 uniquement).",
    "notes": "",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "création du chef",
    "priceText": "6 000 FCFA",
    "image": "/framer/images/hOM0piTaa3cLSC1eHzWTc1nUhI.jpg",
    "categoryLabel": "Alcoolisés (+18)"
  },
  "/menu/choco-rhum": {
    "name": "choco rhum (+18)",
    "shortLine": "base chocolat, rhum, liqueur de café, toppings.",
    "description": "Création nocturne pour vos soirées à La Bodega : base chocolat glacée, rhum, liqueur de café et toppings (+18 uniquement).",
    "notes": "réservé aux adultes (+18)",
    "allergens": "lait",
    "pairsWith": "piña shake",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/oZ0IsDUB4V8jXYjtk26ywTzCEw.jpg",
    "categoryLabel": "Alcoolisés (+18)"
  },
  "/menu/sunset-colada": {
    "name": "sunset colada (+18)",
    "shortLine": "base coco vanille, ananas, rhum blanc, toppings.",
    "description": "L’esprit piña colada version milkshake glacé : base coco vanille, ananas, rhum blanc et toppings (+18 uniquement).",
    "notes": "réservé aux adultes (+18)",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "milkshake fraise velours",
    "priceText": "6 000 FCFA",
    "image": "/framer/images/g4xd0pD4Xu2DXvTHS3lu9eadY.jpg",
    "categoryLabel": "Alcoolisés (+18)"
  },
  "/menu/gaufre-choco-mangue": {
    "name": "la gaufre « choco-mangue »",
    "shortLine": "glace mangue, chocolat, toppings du Chef.",
    "description": "Contraste chaud-froid irrésistible entre chocolat fondant, glace mangue et toppings du Chef.",
    "notes": "réservé aux adultes (+18)",
    "allergens": "gluten, lait, œuf, fruits à coque",
    "pairsWith": "freak nutella m&m's",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/29MxQx27baqrzPqdq9OnSuTGubc.jpg",
    "categoryLabel": "Douceurs"
  },
  "/menu/exotic-passion": {
    "name": "exotic passion (+18)",
    "shortLine": "base mangue et fruits de la passion, whisky, toppings.",
    "description": "Milkshake alcoolisé tropical : base mangue et fruits de la passion, whisky et toppings du Chef (+18 uniquement).",
    "notes": "",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "king shake caramel",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/oFVPqojDuwSYPuZZtsknNZkneHk.jpg",
    "categoryLabel": "Douceurs"
  },
  "/menu/peppermint-dream": {
    "name": "peppermint dream (+18)",
    "shortLine": "base vanille, liqueur de menthe, toppings.",
    "description": "Fraîcheur mentholée de soirée : base vanille glacée, liqueur de menthe et toppings du Chef (+18 uniquement).",
    "notes": "réservé aux adultes (+18)",
    "allergens": "milk, egg",
    "pairsWith": "freakshake spéculos",
    "priceText": "5 000 FCFA",
    "image": "/framer/images/Cp4M87EoK8GEGBLsuvHhmDwwNs.jpg",
    "categoryLabel": "Douceurs"
  },
  "/menu/rainbow-cake": {
    "name": "rainbow cake",
    "shortLine": "gâteau arc-en-ciel maison et crème légère.",
    "description": "Part généreuse de Rainbow Cake coloré à la crème légère, préparée pour vos goûters à La Bodega.",
    "notes": "réservé aux adultes (+18)",
    "allergens": "gluten, lait, œuf",
    "pairsWith": "freak magnum",
    "priceText": "3 500 FCFA",
    "image": "/framer/images/lUpwBVtB6F54scXgG8oTyKs193M.jpg",
    "categoryLabel": "Douceurs"
  }
};
  const path = (location.pathname || "").replace(/\/+$/, "") || "/";
  const p = DATA[path];
  if (!p) return;
  if (window.__mhProductFixPath === path) return;
  window.__mhProductFixPath = path;
  let initialName = "";
  let scheduled = false;

  const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const setText = (el, value) => {
    if (!el || value == null || value === "") return;
    if (norm(el.textContent) !== norm(value)) el.textContent = value;
  };

  const factValue = (root, rowClass) => {
    const row = root.querySelector("." + rowClass);
    if (!row) return null;
    const ps = row.querySelectorAll("p");
    return ps.length > 1 ? ps[ps.length - 1] : null;
  };

  const apply = () => {
    scheduled = false;
    const main = document.getElementById("main");
    if (!main) return;
    const h1 = main.querySelector("h1");
    if (!h1) return;
    if (!initialName) initialName = norm(h1.textContent);

    if (norm(h1.textContent).toLowerCase() !== p.name.toLowerCase()) {
      h1.textContent = p.name;
    }
    setText(main.querySelector(".framer-2qkm7j p"), p.shortLine);
    setText(main.querySelector(".framer-5jgull p"), p.description);
    setText(factValue(main, "framer-17ru6nr"), p.notes);
    setText(factValue(main, "framer-1v2oob6"), p.allergens);
    setText(factValue(main, "framer-1f3g6zz"), p.pairsWith);
    setText(main.querySelector(".framer-1pljzur p"), p.priceText);
    setText(main.querySelector(".framer-o23mf0 p"), p.categoryLabel);

    const heroImg = p.image + "?width=1024&height=1024";
    for (const img of main.querySelectorAll(".framer-gjowuz img, .framer-1jvo92n img")) {
      if (img.getAttribute("src") !== heroImg) img.setAttribute("src", heroImg);
      if (img.getAttribute("alt") !== p.name) img.setAttribute("alt", p.name);
    }

    const cfg = main.querySelector(".framer-1jvo92n");
    if (cfg && initialName && initialName.toLowerCase() !== p.name.toLowerCase()) {
      const needle = initialName.toLowerCase();
      const walker = document.createTreeWalker(cfg, NodeFilter.SHOW_TEXT);
      let n;
      const targets = [];
      while ((n = walker.nextNode())) {
        if (n.nodeValue && n.nodeValue.toLowerCase().includes(needle)) targets.push(n);
      }
      for (const t of targets) {
        const re = new RegExp(initialName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
        t.nodeValue = t.nodeValue.replace(re, p.name);
      }
      for (const el of cfg.querySelectorAll("[alt],[aria-label],[title]")) {
        for (const a of ["alt", "aria-label", "title"]) {
          const v = el.getAttribute(a);
          if (v && v.toLowerCase().includes(needle)) {
            const re = new RegExp(initialName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
            el.setAttribute(a, v.replace(re, p.name));
          }
        }
      }
    }
  };

  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(apply, 120);
  };

  const start = () => {
    apply();
    const main = document.getElementById("main");
    if (main) {
      new MutationObserver(schedule).observe(main, { childList: true, subtree: true, characterData: true });
    }
    for (const ms of [400, 1200, 2500, 5000]) window.setTimeout(apply, ms);
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
  window.addEventListener("load", apply);
})();
