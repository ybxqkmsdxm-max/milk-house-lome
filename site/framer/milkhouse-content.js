/* Milk House Lomé — Étape 3 : Contenu FR réel 2025–2026 & conversion FCFA */
(() => {
  const FCFA_BY_EUR_GBP = new Map([
    ["2.6", 3500],
    ["2.8", 3500],
    ["2.9", 3500],
    ["3", 3500],
    ["3.2", 3500],
    ["3.4", 3500],
    ["3.5", 3500],
    ["3.6", 3500],
    ["3.8", 4000],
    ["3.9", 4000],
    ["4", 4000],
    ["4.2", 5000],
    ["4.4", 5000],
    ["4.8", 5000],
    ["5.2", 5000],
    ["6.5", 5000],
    ["8.5", 6000],
    ["9", 6000],
    ["10.5", 6000],
    ["9.5", 7000],
    ["10", 8500],
    ["11.5", 9500],
    ["12", 5000],
    ["12.5", 11000],
    ["14", 6000],
    ["16", 7500],
    ["18", 14000],
    ["24", 18000],
    ["25", 15000],
    ["32", 22000],
  ]);

  const toFcfaNum = (raw, kind = "auto") => {
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return kind === "shop" ? 5000 : 3500;
    if (n >= 100) return Math.round(n / 50) * 50;
    const key = String(Math.round(n * 100) / 100);
    if (FCFA_BY_EUR_GBP.has(key)) return FCFA_BY_EUR_GBP.get(key);
    if (n >= 11 || kind === "shop") {
      return Math.min(25000, Math.max(5000, Math.round((n * 750) / 500) * 500));
    }
    if (n >= 7) return 6000;
    if (n >= 4.1) return 5000;
    if (n >= 3.7) return 4000;
    return 3500;
  };

  const formatFcfa = (raw, kind = "auto") => {
    const num = toFcfaNum(raw, kind);
    const s = String(Math.round(num)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return `${s} FCFA`;
  };

  // Dictionnaire exact des chaînes CMS (hors slugs d'URL)
  const CMS_MAP = {
    // --- Accueil Promos (jIwI0_UJT) ---
    "new: pistachio cruffin": "freak magnum signature",
    "out of the oven at 10": "best-seller · 5 000 FCFA",
    "a croissant dough muffin filled with pistachio cream. limited to 30 a day, so be quick.":
      "milkshake onctueux surmonté d’un bâtonnet Magnum craquant et sauce chocolat.",
    "two iced lattes": "duo milkshakes fruits",
    "2 for £7": "frais · 5 000 FCFA",
    "bring a friend before noon, any milk, every weekday.":
      "piña shake, tropical passion et coco passion préparés avec des fruits frais.",
    "bun + flat white": "combo shake + gaufre",
    "best seller combo · £5.80": "formule goûter · 7 500 FCFA",
    "the breakfast most of ancoats runs on.":
      "le duo préféré des fins d’après-midi à Avénou.",
    "latte art club": "soirées milkshake (+18)",
    "every saturday · 10:00": "ven – dim · jusqu’à 23h",
    "a not-very-serious barista class. milk, a few attempts, one heart (almost).":
      "velours baileys, sunset colada ou choco rhum à savourer à La Bodega.",
    "a not-very-serious barista class. milk, a few attempts, some questionable pours and one heart (almost).":
      "velours baileys, sunset colada ou choco rhum à savourer à La Bodega.",
    "zero crumbs left": "gaufres chaudes minute",
    "tiramisu, made daily": "dès 3 500 FCFA",
    "soaked in our house espresso every morning. usually gone by three.":
      "pâte dorée à la commande : nutella, caramel beurre salé, spéculos ou mangue.",

    // --- 26 Produits Menu (WkkmaNJvJ) ---
    "flat white": "création du chef",
    "double shot, silky milk, no fuss.": "vanille, chocolat, fraise, caramel, oréo, spéculos ou cookie bourbon.",
    "oat +40p": "grand pot +2 000 FCFA",
    "Our house espresso pulled short and topped with a thin, glossy layer of steamed milk. The one most of our regulars order without looking up.":
      "La recette signature de Milk House Lomé sur base glacée vanille, chocolat, fraise, caramel, oréo, spéculos ou cookie bourbon, couronnée de chantilly et sauce maison.",
    milk: "lait",

    cappuccino: "cookies hookie",
    "big foam, cocoa dust, very cosy.": "cookies, M&M's et chamallows sur glace onctueuse.",
    "A third espresso, a third milk, a third foam you could rest a spoon on. Finished with a little cocoa because we like it that way.":
      "Un freakshake ultra gourmand mixant glace vanille, chocolat ou fraise, cookies, M&M's et chamallows.",

    latte: "choco ora",
    "mild, milky, endlessly drinkable.": "cigarette russe, mini glace ou cornet.",
    "A double shot in plenty of silky milk. Gentle enough for the afternoon, still tastes like coffee.":
      "Le choco ora signature de Milk House Lomé : pot chocolaté servi avec cigarette russe, mini glace ou cornet et chantilly.",

    "dollop mocha": "freak magnum",
    "dark chocolate, espresso, a dollop of cream.": "cigarette russe, Magnum ou cornet et gaufre.",
    "70% chocolate melted into a double shot and steamed milk, then finished with the dollop of whipped cream we are named after.":
      "Notre grand classique spectacle : milkshake crémeux surmonté d’un bâtonnet Magnum entier, cigarette russe et éclat de gaufre.",

    cortado: "kinder délice",
    "equal parts espresso and warm milk.": "donut ou gaufre, Kinder et chantilly.",
    "Small, strong and smooth. Served in a glass, ideally drunk standing at the bar.":
      "Douceur inspirée du célèbre goûter : base glacée garnie de Kinder, donut ou gaufre et généreuse chantilly.",

    espresso: "king shake caramel",
    "this week’s house blend, short and sweet.": "base caramel, barre chocolatée, Oréo et bretzels.",
    "A double ristretto of whatever the roastery is most excited about this week. Ask the bar what it is today.":
      "Le roi du comptoir : base caramel fondant, barre chocolatée, biscuits Oréo et bretzels croquants.",
    vg: "végétarien",

    "filter of the day": "freak nutella m&m's",
    "single origin, brewed by hand.": "mini pot Nutella, M&M's, chamallows et chantilly.",
    "A rotating single origin brewed on the V60 — lighter, brighter and a good way to taste what the roastery is up to.":
      "Pot généreux enrobé de M&M's et chamallows, couronné d’un mini pot de Nutella, biscuits et chantilly.",

    "iced oat latte": "rainbow shake",
    "double shot over ice, creamy oat.": "donut ou gaufre, marshmallow et M&M's.",
    "Espresso poured over ice and Oatly Barista. The summer order that never quite went away.":
      "Un freakshake festif et coloré garni d’un donut ou gaufre, guimauves et M&M's.",
    oats: "glace, chantilly",

    "cold brew": "freakshake spéculos",
    "steeped 18 hours, served long.": "biscuits spéculos Lotus, chantilly et éclats cacao.",
    "Coarse ground and steeped overnight for a smooth, chocolatey glass with no bitterness. Add tonic for 60p.":
      "Milkshake généreux couronné de véritables biscuits Spéculos Lotus, chantilly et sauce chocolat.",
    cookie: "gaufre",

    "matcha latte": "piña shake",
    "ceremonial matcha, whisked to order.": "base coco et ananas, cookies, toppings du Chef.",
    "Ceremonial grade matcha from Uji, whisked by hand and topped with steamed milk. Sweetened only if you ask.":
      "Alliance solaire d’ananas juteux et de lait de coco onctueux, garnie de cookies et toppings du Chef.",

    "iced matcha": "tropical passion",
    "green over white, very photogenic.": "base mangue et fruits de la passion, toppings du Chef.",
    "Whisked matcha poured over cold milk and ice. Stir it, or don’t — we won’t judge.":
      "Pulpe de fruit de la passion et mangue fraîche sur base glacée, avec toppings du Chef.",

    "hot chocolate": "milkshake fraise velours",
    "thick, dark, marshmallows optional.": "base fraise onctueuse, chantilly et toppings du Chef.",
    "Proper hot chocolate made with 54% chocolate and whole milk. Comes with two marshmallows; more on request.":
      "Le grand classique aux fraises : texture veloutée, chantilly maison et toppings du Chef.",

    chai: "coco passion",
    "house spice blend, steamed milk.": "base coco et fruits de la passion, toppings du Chef.",
    "Our own blend of black tea, cardamom, ginger, clove and pepper, simmered and steamed with milk.":
      "Mariage exotique de coco veloutée et de fruits de la passion, couronné des toppings du Chef.",

    "butter croissant": "la gaufre traditionnelle au sucre",
    "laminated for three days, worth it.": "croustillante dehors, moelleuse dedans, sucre fin.",
    "French butter, three days of folding and an early bake. Crisp shell, honeycomb middle, crumbs everywhere.":
      "La gaufre classique dorée à souhait et légèrement poudrée de sucre, préparée à la minute.",
    "gluten, milk, egg": "gluten, lait, œuf",

    "almond croissant": "la gaufre nutella",
    "twice-baked, frangipane, flaked almonds.": "gaufre chaude nappée de Nutella fondant.",
    "Yesterday’s croissant, filled with almond frangipane, topped with flaked almonds and baked again. Better than the first time.":
      "Notre gaufre gourmande garnie d’une généreuse couche de Nutella encore tiède.",
    "gluten, milk, egg, nuts": "gluten, lait, œuf, fruits à coque",

    "pain au chocolat": "la gaufre « eclipse noire »",
    "two batons of dark chocolate inside.": "glace à la vanille et toppings du Chef.",
    "The same three-day dough rolled around two sticks of dark chocolate.":
      "Gaufre Eclipse Noire servie tiède avec boule de glace à la vanille et toppings du Chef.",
    "gluten, milk, egg, soy": "gluten, lait, œuf, soja",

    "cinnamon bun": "la gaufre caramel beurre salé",
    "cardamom dough, brown butter glaze.": "gaufre tiède et caramel au beurre salé maison.",
    "A soft cardamom dough rolled with cinnamon sugar and finished with a brown-butter glaze while it’s still warm.":
      "Pâte légère et croustillante arrosée d’un filet ambré de caramel au beurre salé.",

    "blueberry muffin": "la gaufre « spéculos »",
    "crumble top, burst berries.": "pâte spéculos, Spéculos, glace vanille, toppings du Chef.",
    "Buttermilk batter, lots of blueberries and a crunchy demerara crumble.":
      "Gaufre croustillante nappée de pâte à tartiner Spéculos, éclats de biscuits Spéculos, glace vanille et toppings du Chef.",

    "avocado toast": "velours baileys (+18)",
    "sourdough, lime, chilli, seeds.": "base vanille, Baileys, liqueur de cacao, toppings.",
    veg: "réservé aux adultes (+18)",
    "Smashed avocado on toasted sourdough with lime, chilli flakes, toasted seeds and a little feta. Add a poached egg for £1.80.":
      "Création signature pour vos soirées à La Bodega : base vanille, Baileys, liqueur de cacao et toppings (+18 uniquement).",
    "gluten, milk": "lait, alcool",

    "eggs benedict": "black & white oréo (+18)",
    "muffin, ham hock, brown butter hollandaise.": "base vanille, vodka, Oréo, toppings.",
    "Two poached eggs on a toasted muffin with pulled ham hock and brown-butter hollandaise. Swap ham for spinach to make it florentine.":
      "Alliance nocturne de base vanille glacée, vodka, biscuits Oréo écrasés et toppings (+18 uniquement).",

    "granola bowl": "choco rhum (+18)",
    "house granola, yoghurt, seasonal fruit.": "base chocolat, rhum, liqueur de café, toppings.",
    "veg · vg option": "réservé aux adultes (+18)",
    "Maple and olive oil granola with thick yoghurt, seasonal fruit and a drizzle of honey.":
      "Création nocturne pour vos soirées à La Bodega : base chocolat glacée, rhum, liqueur de café et toppings (+18 uniquement).",
    "nuts, milk, oats": "lait",

    "pancake stack": "sunset colada (+18)",
    "three buttermilk pancakes, berries, syrup.": "base coco vanille, ananas, rhum blanc, toppings.",
    "Fluffy buttermilk pancakes with berries, whipped butter and plenty of maple syrup.":
      "L’esprit piña colada version milkshake glacé : base coco vanille, ananas, rhum blanc et toppings (+18 uniquement).",

    "carrot cake": "la gaufre « choco-mangue »",
    "spiced sponge, cream cheese frosting.": "glace mangue, chocolat, toppings du Chef.",
    "Three layers of spiced carrot sponge with walnuts and a thick cream cheese frosting.":
      "Contraste chaud-froid irrésistible entre chocolat fondant, glace mangue et toppings du Chef.",

    tiramisu: "exotic passion (+18)",
    "espresso-soaked, mascarpone, cocoa.": "base mangue et fruits de la passion, whisky, toppings.",
    "Savoiardi soaked in our house espresso, layered with mascarpone cream and finished with cocoa. Made every morning.":
      "Milkshake alcoolisé tropical : base mangue et fruits de la passion, whisky et toppings du Chef (+18 uniquement).",

    "basque cheesecake": "peppermint dream (+18)",
    "burnt top, soft middle.": "base vanille, liqueur de menthe, toppings.",
    "veg · gf": "réservé aux adultes (+18)",
    "A crustless cheesecake baked hot until the top caramelises and the middle stays just set.":
      "Fraîcheur mentholée de soirée : base vanille glacée, liqueur de menthe et toppings du Chef (+18 uniquement).",

    "chocolate chip cookie": "rainbow cake",
    "brown butter, sea salt, gooey.": "gâteau arc-en-ciel maison et crème légère.",
    "Brown butter dough rested for 48 hours, loaded with dark chocolate and finished with flaky salt.":
      "Part généreuse de Rainbow Cake coloré à la crème légère, préparée pour vos goûters à La Bodega.",

    // Accords ("pairs with") résiduels
    biscotti: "choco ora",
    cheesecake: "freak magnum",

    // --- 10 Packs / Boutique (gfF9jJiqA) ---
    "house blend": "box duo classique",
    "the one in your flat white.": "2 milkshakes au choix (vanille, chocolat ou fraise).",
    "Brazil & Colombia": "Vanille, Chocolat ou Fraise",
    "Natural & washed": "Mixé minute au bar",
    Medium: "Format duo",
    "milk chocolate · hazelnut · caramel": "vanille bourbon · cacao fondant · fraise",
    "Our everyday espresso: a natural Brazil for body and a washed Colombian for sweetness. Built for milk, happy on its own.":
      "La box idéale à partager à deux à Avénou ou en livraison : deux milkshakes signatures au choix avec chantilly.",
    "Espresso: 18g in, 38g out, 28–30 seconds. Cafetière: 30g to 500ml, four minutes, then press gently.":
      "Choisissez vos deux parfums directement sur le site.",

    "finca la esperanza": "box fruits tropicaux",
    "bright, juicy, a little bit fancy.": "duo ananas, coco et fruit de la passion frais.",
    "Huila, Colombia": "Ananas & Passion du Togo",
    Washed: "Mixé avec fruits frais",
    Light: "100 % fruité",
    "red apple · panela · orange": "piña shake · tropical passion · coco",
    "A washed Caturra from the Ramírez family farm at 1,750m. Clean and sweet, with the crunch of a red apple.":
      "Deux milkshakes aux fruits ultra rafraîchissants préparés à la commande pour vos après-midis à Lomé.",
    "V60: 15g to 250ml at 94°C, three pours, about 2:45.":
      "À déguster bien glacé dans les 30 minutes suivant la préparation.",

    kochere: "coffret soirée cocktail (+18)",
    "smells like a flower shop.": "2 milkshakes alcoolisés au choix (Baileys, Colada, Oréo).",
    "Yirgacheffe, Ethiopia": "Avénou — Soirées La Bodega",
    "jasmine · peach · bergamot": "velours baileys · sunset colada · choco rhum",
    "Heirloom varieties grown by smallholders around the Kochere washing station. Floral, delicate and our favourite on filter.":
      "Le coffret festif réservé aux majeurs (+18) : deux créations alcoolisées bien frappées pour vos soirées.",
    "Aeropress: 15g to 230ml, inverted, 1:45, then press slowly.":
      "Disponible sur place à La Bodega ou en commande en ligne pour la soirée.",

    "decaf don’t care": "pack gaufres & shakes",
    "all the taste, none of the jitters.": "1 gaufre gourmande + 1 milkshake signature.",
    "Cauca, Colombia": "Préparé chaud & glacé",
    "Sugarcane decaf": "Gaufre minute + Shake",
    "cocoa · red grape · brown sugar": "gaufre nutella · caramel · milkshake au choix",
    "A sugarcane-processed decaf that genuinely tastes like coffee. We drink it after 3pm and so should you.":
      "Le combo parfait chaud et glacé : une gaufre au Nutella ou spéculos accompagnée d’un milkshake onctueux.",
    "Brew it exactly like the house blend — nobody will know.":
      "Précisez votre garniture de gaufre et votre parfum de shake lors de votre commande en ligne.",

    "dollop mug": "gobelet collector milk house",
    "stoneware, holds a proper flat white.": "le gobelet iconique pour emporter vos shakes partout.",
    "Hand-thrown by Studio Pell in Stockport. Speckled glaze, chunky handle, 240ml — the exact size of our flat white.":
      "Gobelet réutilisable inspiré de notre identité rose et corail, idéal pour garder votre boisson bien fraîche.",
    "Dishwasher safe, but it’ll last longer if you hand wash it.":
      "Lavable facilement à l’eau tiède après chaque utilisation.",

    "keep cup": "mug isotherme glacé",
    "bring it back, get 30p off.": "garde vos milkshakes bien frais pendant vos trajets.",
    "A double-walled, leak-proof reusable cup in Dollop butter yellow. Every drink in it is 30p cheaper, forever.":
      "Double paroi isolante pour conserver la fraîcheur de vos shakes d’Avénou jusqu’au centre-ville.",
    "Fits under every machine we know of.":
      "Compatible avec tous nos formats petit pot et grand pot.",

    "tote bag": "tote bag milk house",
    "heavy canvas, fits a lot of pastries.": "toile épaisse rose & mûre, pratique au quotidien.",
    "A heavyweight cotton tote printed with our wordmark. Big enough for beans, a laptop and a box of buns.":
      "Sac en coton robuste aux couleurs de Milk House Lomé pour transporter vos packs et vos achats.",
    "Wash cold, inside out.": "Lavage doux à froid recommandé.",

    "bean canister": "pack anniversaire 4 freaks",
    "keeps your beans happy for longer.": "4 freakshakes complets au choix.",
    "An airtight stainless canister with a one-way valve, sized for a 250g bag. Your beans stay fresh, your kitchen smells nice.":
      "L’assortiment festif idéal pour partager entre amis à Lomé : quatre freakshakes garnis de chantilly et biscuits.",
    "Fill it, close it, keep it out of the sun.":
      "À réserver 1h à l’avance en ligne pour un retrait rapide ou la livraison.",

    "monthly subscription": "formule 3 freaks",
    "fresh beans through your letterbox.": "3 créations au choix parmi nos recettes signature.",
    Varies: "Au choix",
    "Light & medium": "Freaks + Fruits",
    "a new coffee every month": "3 créations au choix",
    "Two 250g bags a month, roasted the week they ship, with tasting notes and a brew card. Pause or cancel whenever.":
      "Trois grands formats au choix parmi Création du Chef, Cookies Hookie, King Caramel ou Tropical Passion.",
    "Choose whole bean or ground for espresso, filter or cafetière at checkout.":
      "Personnalisez chaque parfum dans votre commande en ligne.",

    "gift card": "carte cadeau milk house",
    "for the friend who’s always tired.": "le cadeau gourmand à savourer à La Bodega.",
    "A Dollop gift card for drinks, bakes, beans or the barista class. Sent by email, never expires.":
      "Offrez un bon valable sur toute la carte de Milk House Lomé : freakshakes, gaufres et crêpes.",
    "Redeem in the café or online.": "Utilisable sur place à Avénou ou pour une commande en ligne.",

    // --- Équipe (KaEFgq_C_) ---
    ellie: "amivi",
    "head barista": "cheffe comptoir shakes",
    "emotionally attached to oat milk.": "dosage parfait sur chaque Freak Magnum.",
    sam: "kodjo",
    "head roaster": "maître gaufrier",
    "can tell a roast day by the smell on the stairs.": "ne rate jamais une pâte croustillante à la minute.",
    nadia: "afi",
    pastry: "créations & toppings",
    "always knows what’s coming out of the oven.": "imagine chaque nouvelle recette de gaufre et coulis.",
    theo: "komi",
    "bar & brunch": "mixologie & cocktails (+18)",
    "the reason your latte looks cute.": "soigne les touches Baileys, Colada et Oréo du soir.",
    priya: "essivi",
    "front of house": "accueil & comptoir",
    "remembers your order before you do.": "prépare vos commandes avec le sourire à Avénou.",
    jonah: "yann",
    "weekend bar": "ambiance & week-end",
    "will convince you to try the filter.": "vous fait découvrir le Tropical Passion sans hésiter.",

    // --- Avis Google Maps réels, positifs uniquement (relevés le 29 décembre 2026) ---
    sofia: "TRIX-CHANEL",
    "came in for a flat white, stayed three hours. the almond croissant is a personality trait now.":
      "Le plus important ce sont les milkshakes : ils sont incroyablement bons et beaux, les meilleurs que j’ai bus, je vous le conseille vivement !",
    marcus: "karline N",
    "the cold brew fixed my monday. the staff remembered my name on the second visit, which felt illegal.":
      "Très belle découverte et service impeccable",
    hana: "Glory GNAGNIKO",
    "tiramisu is coffee-forward and not too sweet, which is exactly what i want from a dessert at 11am.":
      "Les milkshakes sont délicieux 🥺🥺🤤😭…. j’espère revenir bientôt 🥺…. faites-y un tour ❤️",
    olly: "Ad",
    "best decaf in manchester, and i will die on that hill. also great music.":
      "Super accueil et très jolies glaces (et bonnes bien sûr) ! L’endroit est très sympathique, au calme, parfait pour une pause détente et gourmande.",
    charlotte: "Rozenne Tossou",
    "perfect place for a solo coffee that turns into two hours and a second bun. no one rushes you.":
      "Les milkshakes sont superbes et j’adore bien le cadre de dégustation est très bien.",
    dev: "Brenda AMAH",
    "did the latte art class with my sister. made one heart, eleven blobs, zero regrets.":
      "Les milkshakes de milk house sont à tomber, pas trop sucrés, l’équilibre est bien trouvé et ils ne sont pas écœurants, je recommande",
    // --- Adresse / Visite (Q2qR3hR4K & lPpyveOVz) ---
    "dollop ancoats": "milk house · avénou (la bodega)",
    "the original café & roastery": "comptoir principal & terrasse",
    "18 Blossom Street, Ancoats, Manchester M4 6AJ":
      "Avénou, Lomé — au sein du restaurant La Bodega (rue Pharmacie de la Cité)",
    "mon – fri · 7:30 – 18:00": "lun – ven · 15h – 23h",
    "sat – sun · 8:30 – 17:00": "sam – dim · 14h – 23h",
    "+44 161 555 0142": "+228 70 27 43 43",
    "48 seats · dogs welcome": "terrasse La Bodega · sur place & à emporter",
    "\"https://maps.google.com\"":
      "\"https://www.google.com/maps/dir/?api=1&destination=6.1711747,1.189189\"",
    "dollop little": "livraison express · grand lomé",
    "the takeaway hatch": "commande express en ligne",
    "Unit 4, Stevenson Square, Northern Quarter, Manchester M1 1FB":
      "Livraison rapide dans tout Lomé · Offerte dès 10 000 FCFA",
    "mon – fri · 7:00 – 15:00": "lun – ven · 15h – 23h",
    "sat · 9:00 – 14:00": "sam – dim · 14h – 23h",
    "+44 161 555 0177": "+228 70 27 43 43",
    "standing room only": "retrait minute ou livraison à domicile",

    Dollop: "Milk House",
    dollop: "milk house",
    "coffee house & roastery": "glacier & bar à milkshakes",
    Ancoats: "Avénou",
    "a neighbourhood coffee house for good coffee, warm bakes and long sits. come in sleepy, leave with a pastry and probably a new favourite seat.":
      "glacier artisanal et bar à milkshakes à Avénou (La Bodega), Lomé. freakshakes généreux, gaufres chaudes minute et fraîcheur jusqu’à 23h.",
    "\"tel:+441615550142\"": "\"tel:+22870274343\"",
    "tel:+441615550142": "tel:+22870274343",
    "hello@dollop.coffee": "+228 70 27 43 43",
    "hello@milkhouse_lome": "+228 70 27 43 43",
    "\"mailto:hello@dollop.coffee\"": "\"tel:+22870274343\"",
    "mailto:hello@dollop.coffee": "tel:+22870274343",
    "mailto:hello@dollop.coffee?subject=Booking": "/visit",
    "\"https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester\"":
      "\"https://www.google.com/maps/dir/?api=1&destination=6.1711747,1.189189\"",
    "https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester":
      "https://www.google.com/maps/dir/?api=1&destination=6.1711747,1.189189",
    "https://maps.google.com":
      "https://www.google.com/maps/dir/?api=1&destination=6.1711747,1.189189",
    "we roast on tuesdays and fridays, so your beans are never more than a few days old.":
      "préparés à la minute tous les jours à Avénou au sein de La Bodega, de l’après-midi jusque tard en soirée.",
    "\"https://dollop.coffee/shop\"": "\"/shop\"",
    "https://dollop.coffee/shop": "/shop",

    // --- FAQ (sEm_U8uei) ---
    "can i book a table?": "peut-on réserver une table ou commander pour un groupe ?",
    "yes, for groups of up to eight at the ancoats café. use the form on this page and we’ll confirm by email. smaller groups can just walk in.":
      "oui : vous pouvez venir directement sans réservation (selon les places disponibles), ou remplir le formulaire en ligne en choisissant « Réservation table / groupe » pour réserver une table, seul ou en groupe, ou préparer une commande de groupe. Nous confirmons votre demande sur WhatsApp.",
    "are you dog friendly?": "faites-vous la livraison à lomé ?",
    "very. water bowls by the door, biscuits behind the bar.":
      "oui, dans tout Lomé aux heures d’ouverture (15h–23h en semaine, 14h–23h le week-end), et la livraison est offerte dès 10 000 FCFA.",
    "do you have wifi and plugs?": "quels parfums proposez-vous ?",
    "yes to both. we keep the long table laptop-free at weekends so everyone gets a seat.":
      "nos bases sont vanille, chocolat, fraise, caramel, oréo, spéculos ou cookie bourbon, selon la recette.",
    "what plant milks do you have?": "avez-vous des options sans alcool ?",
    "oat, soy and almond. oat is 40p extra; the others are free.":
      "tous nos freakshakes, milkshakes aux fruits et gaufres sont 100 % sans alcool ; notre gamme soirée (+18) est clairement séparée.",
    "do you cater for allergies?": "et en cas d’allergie alimentaire ?",
    "every dish lists its allergens, and the team can talk you through it. our kitchen handles nuts and gluten, so we can’t promise zero traces.":
      "chaque fiche précise les allergènes (lait, gluten, œuf, fruits à coque). signalez-le dans la note de votre commande ou au bar avant préparation.",
    "how fresh are the beans?": "les milkshakes et gaufres sont-ils faits minute ?",
    "we roast on tuesdays and fridays, and nothing goes on the shelf more than three weeks after roasting.":
      "oui, chaque milkshake est mixé à la commande et chaque gaufre est cuite chaude sur place à Avénou.",
    "do you sell wholesale?": "proposez-vous des formules anniversaire ou événements ?",
    "yes — to cafés, restaurants and offices around the north west. see the wholesale page or drop us a line.":
      "oui, appelez-nous au +228 70 27 43 43 ou envoyez votre demande via le formulaire pour vos box multi-shakes et goûters privés à Lomé.",

    // --- Journal / Actualités (ahXKhoVHq) ---
    "\"mailto:hello@dollop.coffee?subject=Booking\"":
      "\"/visit\"",
    "sat · 10:00 – 12:00": "ven – dim · 19h – 23h",
    "10 spots": "sur place (+18)",
    "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Grab a seat at the long table, we’ll provide the milk, the coffee and a lot of encouragement. You’ll learn how to steam silky milk, pour a heart and (maybe) a tulip.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Booking is £15 and includes two drinks and a pastry. Spaces are small on purpose, so book early.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"What to bring\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Nothing but curiosity. Aprons provided, mess forgiven.\"]]]":
      "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Retrouvez notre carte spéciale de milkshakes alcoolisés au sein de La Bodega à Avénou : Velours Baileys, Sunset Colada, Black & White Oréo et Choco Rhum.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Tarif unique 6 000 FCFA, servis très frais en soirée (réservé aux personnes majeures).\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"Comment commander\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Directement au bar ou via le formulaire de demande en ligne pour préparer votre venue en groupe.\"]]]",
    "cupping at the roastery": "les incontournables freakshakes",
    "sat · 15:00 – 16:30": "tous les jours · dès 14h/15h",
    "12 spots": "dès 3 500 FCFA",
    "taste five new coffees side by side with our head roaster. slurping strongly encouraged.":
      "création du chef, cookies hookie, choco ora ou freak magnum : tour d’horizon des recettes les plus commandées.",
    "pumpkin bun week": "semaine gaufres chaudes",
    "all week · while they last": "chaque fin d’après-midi",
    "spiced pumpkin buns with maple glaze, only for one week. we will not be making them again until next year.":
      "gaufres dorées minute au nutella, caramel beurre salé, spéculos ou choco-mangue fraîche.",
    "the best cafetière at home": "composer le milkshake parfait",
    "5 min read": "lecture · 2 min",
    "the most forgiving brew method there is, and four small changes that make it taste like we made it.":
      "comment choisir votre base glacée et votre format pour un équilibre onctueux.",
    "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Good coffee at home is mostly about ratios and freshness. Start with beans roasted in the last month and grind them just before you brew.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Weigh your coffee and water — 60g per litre is a great place to start — and use water just off the boil.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"The steps\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Add coffee, pour half the water, stir, wait thirty seconds, add the rest, wait four minutes, skim the crust, press gently and pour straight away.\"]]]":
      "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Commencez par choisir votre base : vanille douce, chocolat intense ou fraise veloutée.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Choisissez ensuite votre format : classique, ou grand pot (+2 000 FCFA) pour les grandes soifs.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"Le secret\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Nos gobelets sont mixés à la minute et servis bien frappés pour garder toute leur tenue.\"]]]",
    "our brown butter cookie": "classique ou grand pot : à vous de choisir",
    "the actual recipe": "deux formats, une même gourmandise",
    "yes, the one by the till. rest the dough for 48 hours and you’ll understand why.":
      "choisissez votre base et votre format, du classique au grand pot +2 000 FCFA.",
    "iced latte, the right way": "fraîcheur tropicale à lomé",
    "3 min read": "lecture · 2 min",
    "ice first, milk second, espresso last. the order matters and here’s why.":
      "ananas, fruit de la passion et coco : nos recettes fruitées à 5 000 FCFA.",
    "why we roast on tuesdays": "bienvenue à avénou (la bodega)",
    "4 min read": "notre adresse",
    "small batches, two days a week, and the reason your beans are never older than a few days.":
      "comment nous trouver rue de la Pharmacie de la Cité et commander rapidement.",
    "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"We started roasting in the back of the café with a five-kilo roaster and a lot of optimism. Today we roast twice a week, in small batches, so nothing sits on the shelf for long.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Small batches mean we can taste every roast the next morning and adjust. It is slower, and we like it that way.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"What changes for you\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Fresher beans, more sweetness and coffee that tastes the same in your kitchen as it does at our bar.\"]]]":
      "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Milk House vous accueille au sein du restaurant La Bodega à Avénou, tous les jours jusqu’à 23h.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Venez en terrasse savourer un freakshake entre amis ou commandez votre box à livrer partout à Lomé.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"Horaires\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Lundi au vendredi de 15h à 23h, samedi et dimanche dès 14h jusqu’à 23h.\"]]]",
    "meet marta from la esperanza": "zoom sur nos fruits frais",
    "6 min read": "lecture · 3 min",
    "the woman behind our favourite colombian, on fermentation, family and finally visiting manchester.":
      "ananas, mangue et passion sélectionnés chaque semaine sur les marchés de Lomé.",

    // --- Origines / Ingrédients (X3InQFwSC) ---
    "la esperanza": "freakshakes signature",
    "the Ramírez family": "base vanille · chocolat · fraise",
    "1,750m": "3 500 – 5 000 FCFA",
    Caturra: "Petit ou Grand pot",
    "We’ve bought from Luis and Marta Ramírez since our second year. They ferment in small tanks and dry slowly under shade, and it shows in the cup.":
      "Mixés à la commande avec glace onctueuse, sauce gourmande et chantilly légère.",
    "smallholders of Kochere": "fruits frais de saison",
    "1,900–2,100m": "5 000 FCFA",
    Heirloom: "Ananas · Passion · Coco",
    "Around 600 smallholders deliver cherry to the Kochere washing station. We buy the same lot each spring through an importer we trust.":
      "Préparations fruitées fraîches et désaltérantes pour vos après-midis à Lomé.",
    "fazenda pinhal": "gaufres chaudes minute",
    "Minas Gerais, Brazil": "Avénou — La Bodega",
    "the Pereira family": "cuisson dorée minute",
    "1,100m": "3 500 – 5 000 FCFA",
    "Yellow Catuaí": "Sucre · Nutella · Spéculos",
    Natural: "Croustillant & fondant",
    "The chocolatey backbone of our house blend. Dried on raised patios for three weeks, which gives it all that body.":
      "Servies tièdes dès la sortie du gaufrier avec coulis et morceaux de fruits.",
    "el progreso": "soirs & cocktails (+18)",
    "Cauca, Colombia": "En soirée à La Bodega",
    "Cooperativa El Progreso": "Baileys · Rhum · Colada",
    "1,700m": "6 000 FCFA",
    "Sugarcane decaf": "Réservé aux majeurs (+18)",
    Castillo: "Recettes signature",
    "Decaffeinated in Colombia using ethyl acetate from local sugarcane — gentle on the beans and the reason our decaf tastes of something.":
      "Des recettes onctueuses et rafraîchissantes réservées à nos soirées à Avénou.",
  };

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

  const translateStr = (s) => {
    if (typeof s !== "string" || !s) return s;
    if (Object.prototype.hasOwnProperty.call(CMS_MAP, s)) return CMS_MAP[s];
    return s;
  };

  const translateRecord = (rec) => {
    if (!rec || typeof rec !== "object") return rec;
    for (const key of Object.keys(rec)) {
      if (key === "id" || SLUG_KEYS.has(key)) continue;
      const cell = rec[key];
      if (!cell || typeof cell !== "object") continue;
      if ((cell.type === "string" || cell.type === "richtext" || cell.type === "link") && typeof cell.value === "string") {
        cell.value = translateStr(cell.value);
      }
    }
    return rec;
  };

  const EXTRA_MENU_ITEMS = [
    // --- Freakshakes spéciaux Insta (+5 -> 14 total) ---
    {
      id: "mh-extra-01",
      slug: "le-tueur-de-cereales",
      name: "le tueur de céréales",
      category: "AciDC8TZ8",
      shortLine: "glace vanille-oréo, céréales fruitées, mini magnum, nutella, donut & sucette.",
      price: 5000,
      image: "/framer/images/mh-extra/le-tueur-de-cereales.jpg",
      order: 27,
      dietary: "grand format gourmand",
      description:
        "Édition spéciale « Freak Friday » ultra généreuse : crème glacée vanille-oréo bordée de céréales fruitées, cookies, cornet rempli de M&M’s, mini Magnum, mini pot de Nutella, donut glacé et sucette fête foraine.",
      allergens: "lait, gluten, œuf, soja, fruits à coque",
      pairsWith: "gaufre oréo",
      featured: false,
    },
    {
      id: "mh-extra-02",
      slug: "pot-de-noel-sucre-orge",
      name: "pot de noël sucre d’orge",
      category: "AciDC8TZ8",
      shortLine: "pot chocolat-vanille, cannes en sucre d’orge, kinder, tablette & chips sucré-salé.",
      price: 5500,
      image: "/framer/images/mh-extra/pot-de-noel-sucre-orge.jpg",
      order: 28,
      dietary: "édition festive",
      description:
        "Recette festive signature de décembre à Avénou : bocal chocolat-vanille couronné de chantilly, cannes en sucre d’orge, chocolat noir, guimauves, M&M’s, cookie et Kinder, accompagné de chips croustillantes sucré-salé.",
      allergens: "lait, gluten, œuf, soja",
      pairsWith: "crêpe au caramel",
      featured: false,
    },
    {
      id: "mh-extra-03",
      slug: "pot-de-noel-gateau-choco",
      name: "pot de noël gâteau choco",
      category: "AciDC8TZ8",
      shortLine: "bocal vanille-chocolat surmonté d’une part de gâteau au chocolat fourré.",
      price: 5500,
      image: "/framer/images/mh-extra/pot-de-noel-gateau-choco.jpg",
      order: 29,
      dietary: "édition festive",
      description:
        "Le pot festif le plus gourmand du comptoir à La Bodega : base glacée vanille bordée de billes cacaotées et bonbons smiley, coiffée d’une vraie tranche de gâteau au chocolat fourré et d’un mini moelleux.",
      allergens: "lait, gluten, œuf, soja",
      pairsWith: "la copa bodega",
      featured: false,
    },
    {
      id: "mh-extra-04",
      slug: "freakshake-chocolat-noir",
      name: "freakshake chocolat noir",
      category: "AciDC8TZ8",
      shortLine: "base chocolat noir intense, cigarettes russes, barre cacao, perles choco & M&M’s.",
      price: 5000,
      image: "/framer/images/mh-extra/freakshake-chocolat-noir.jpg",
      order: 30,
      dietary: "chocolat intense",
      description:
        "Pensé pour les amateurs de vrai cacao : bocal glacé au chocolat noir, perles croquantes, mini donut au chocolat, cigarettes russes, tablette de chocolat noir, guimauves et M&M’s.",
      allergens: "lait, gluten, soja, fruits à coque",
      pairsWith: "gaufre « eclipse noire »",
      featured: false,
    },
    {
      id: "mh-extra-05",
      slug: "freakshake-vanille-chocapic",
      name: "freakshake vanille-chocapic",
      category: "AciDC8TZ8",
      shortLine: "milkshake vanille bordé de Chocapic, mini donut glacé, tablette & guimauves.",
      price: 4500,
      image: "/framer/images/mh-extra/freakshake-vanille-chocapic.jpg",
      order: 31,
      dietary: "classique du comptoir",
      description:
        "Milkshake à la vanille crémeuse habillé de pétales chocolatées Chocapic sur le bord, surmonté d’un mini donut glacé, bâtonnets gaufrés roulés, mini guimauves, M&M’s et carré de chocolat noir.",
      allergens: "lait, gluten, soja",
      pairsWith: "gaufre traditionnelle au sucre",
      featured: false,
    },

    // --- Gaufres gourmandes & coquines (+6 -> 11 total) ---
    {
      id: "mh-extra-06",
      slug: "gaufre-creation-du-chef",
      name: "gaufre « création du chef »",
      category: "u2fZXATxS",
      shortLine: "gaufre chaude signature, glace vanille, chantilly, coulis cacao & éclats oréo.",
      price: 5000,
      image: "/framer/images/mh-extra/gaufre-creation-du-chef.jpg",
      order: 32,
      dietary: "cuit minute",
      description:
        "Notre gaufre la plus généreuse à la carte d’Avénou : pâte dorée à la minute garnie de glace à la vanille, d’un tourbillon de chantilly, de coulis chocolat et des toppings du Chef.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "création du chef",
      featured: false,
    },
    {
      id: "mh-extra-07",
      slug: "gaufre-oreo",
      name: "gaufre oréo",
      category: "u2fZXATxS",
      shortLine: "gaufre chaude, boule de glace vanille, biscuits oréo & toppings gourmands.",
      price: 4000,
      image: "/framer/images/mh-extra/gaufre-oreo.jpg",
      order: 33,
      dietary: "cuit minute",
      description:
        "Gaufre croustillante servie tiède avec glace onctueuse, coulis chocolat, chantilly légère et biscuits Oréo croquants.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "cookies hookie",
      featured: false,
    },
    {
      id: "mh-extra-08",
      slug: "gaufre-kinder",
      name: "gaufre kinder",
      category: "u2fZXATxS",
      shortLine: "gaufre tiède, boule de glace, barres kinder fondantes & toppings du chef.",
      price: 4500,
      image: "/framer/images/mh-extra/gaufre-kinder.jpg",
      order: 34,
      dietary: "cuit minute",
      description:
        "Association irrésistible de pâte dorée chaude, glace vanille, coulis choco-noisette et généreux morceaux de Kinder.",
      allergens: "gluten, lait, œuf, fruits à coque, soja",
      pairsWith: "kinder délice",
      featured: false,
    },
    {
      id: "mh-extra-09",
      slug: "gaufre-twix",
      name: "gaufre twix",
      category: "u2fZXATxS",
      shortLine: "gaufre chaude, glace onctueuse, barres twix chocolat-caramel & toppings.",
      price: 4500,
      image: "/framer/images/mh-extra/gaufre-twix.jpg",
      order: 35,
      dietary: "cuit minute",
      description:
        "Pour les fans de caramel et biscuit sablé : gaufre chaude nappée de caramel, glace vanille et éclats de barres Twix.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "king shake caramel",
      featured: false,
    },
    {
      id: "mh-extra-10",
      slug: "gaufre-coquine-pune",
      name: "gaufre coquine « pune »",
      category: "u2fZXATxS",
      shortLine: "gaufre bâtonnet ludique cuite minute, glaçage chocolat au lait fondant.",
      price: 2000,
      image: "/framer/images/mh-extra/gaufre-coquine-pune.jpg",
      order: 36,
      dietary: "format bâtonnet",
      description:
        "Nouveauté fun du comptoir Milk House Lomé : gaufre sur bâtonnet croustillante et dorée, enrobée d’un glaçage lisse au chocolat.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "piña shake",
      featured: false,
    },
    {
      id: "mh-extra-11",
      slug: "gaufre-coquine-minette",
      name: "gaufre coquine « minette »",
      category: "u2fZXATxS",
      shortLine: "gaufre bâtonnet gourmande, chocolat fondu, chantilly & toppings colorés.",
      price: 3500,
      image: "/framer/images/mh-extra/gaufre-coquine-minette.jpg",
      order: 37,
      dietary: "format bâtonnet garni",
      description:
        "La version extra gourmande des gaufres coquines sur bâtonnet : enrobage chocolat fondant, pointes de chantilly et coulis gourmand.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "milkshake fraise velours",
      featured: false,
    },

    // --- Nouvelle catégorie : Crêpes (mhCrepes01 -> 5 total) ---
    {
      id: "mh-extra-12",
      slug: "crepe-sucre",
      name: "crêpe au sucre",
      category: "mhCrepes01",
      shortLine: "crêpe fine dorée minute et pluie légère de sucre fin cristallisé.",
      price: 2500,
      image: "/framer/images/mh-extra/crepe-sucre.jpg",
      order: 38,
      dietary: "cuit minute",
      description:
        "La recette simple et réconfortante préparée à la commande sur bilig chaud, pliée et poudrée de sucre fin.",
      allergens: "gluten, lait, œuf",
      pairsWith: "choco ora",
      featured: false,
    },
    {
      id: "mh-extra-13",
      slug: "crepe-miel-citron",
      name: "crêpe miel citron",
      category: "mhCrepes01",
      shortLine: "crêpe chaude arrosée de miel doré et d’un trait de citron frais pressé.",
      price: 2500,
      image: "/framer/images/mh-extra/crepe-miel-citron.jpg",
      order: 39,
      dietary: "frais & acidulé",
      description:
        "Équilibre parfait entre douceur du miel ambré et fraîcheur acidulée du jus de citron vert/jaune sur crêpe tiède.",
      allergens: "gluten, lait, œuf",
      pairsWith: "tropical passion",
      featured: false,
    },
    {
      id: "mh-extra-14",
      slug: "crepe-nutella",
      name: "crêpe au nutella",
      category: "mhCrepes01",
      shortLine: "crêpe dorée garnie généreusement de pâte à tartiner Nutella fondante.",
      price: 3000,
      image: "/framer/images/mh-extra/crepe-nutella.jpg",
      order: 40,
      dietary: "best-seller",
      description:
        "L’incontournable du goûter à Avénou : crêpe souple et dorée nappée intérieurement et extérieurement de Nutella tiède.",
      allergens: "gluten, lait, œuf, fruits à coque, soja",
      pairsWith: "freak nutella m&m's",
      featured: false,
    },
    {
      id: "mh-extra-15",
      slug: "crepe-caramel",
      name: "crêpe au caramel",
      category: "mhCrepes01",
      shortLine: "crêpe tiède nappée d’un caramel ambré fondant préparé minute.",
      price: 3000,
      image: "/framer/images/mh-extra/crepe-caramel.jpg",
      order: 41,
      dietary: "cuit minute",
      description:
        "Crêpe chaude délicatement dorée servie avec un coulis onctueux de caramel au beurre salé.",
      allergens: "gluten, lait, œuf",
      pairsWith: "king shake caramel",
      featured: false,
    },
    {
      id: "mh-extra-16",
      slug: "crepe-speculoos",
      name: "crêpe au spéculoos",
      category: "mhCrepes01",
      shortLine: "crêpe chaude, pâte à tartiner spéculoos Lotus & éclats de biscuits croquants.",
      price: 3000,
      image: "/framer/images/mh-extra/crepe-speculoos.jpg",
      order: 42,
      dietary: "cuit minute",
      description:
        "Double plaisir Lotus : pâte à tartiner spéculoos fondante sur crêpe tiède et brisures de biscuits caramélisés.",
      allergens: "gluten, lait, œuf, soja",
      pairsWith: "freakshake spéculos",
      featured: false,
    },

    // --- Nouvelle catégorie : Glaces & Coupe Bodega (mhGlaces01 -> 8 total) ---
    {
      id: "mh-extra-17",
      slug: "copa-bodega",
      name: "la copa bodega",
      category: "mhGlaces01",
      shortLine: "coupe 3 boules de glace au choix, chantilly maison, cerise & toppings.",
      price: 4500,
      image: "/framer/images/mh-extra/copa-bodega.jpg",
      order: 43,
      dietary: "coupe à partager",
      description:
        "La grande coupe signature servie à La Bodega : trois boules artisanales au choix (vanille, chocolat, fraise, café, coco, mangue ou passion), chantilly et toppings gourmands.",
      allergens: "lait, gluten (biscuit)",
      pairsWith: "gaufre traditionnelle au sucre",
      featured: false,
    },
    {
      id: "mh-extra-18",
      slug: "glace-vanille",
      name: "glace vanille",
      category: "mhGlaces01",
      shortLine: "glace artisanale onctueuse à la vanille douce en pot ou en boule.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-vanille.jpg",
      order: 44,
      dietary: "parfum classique",
      description:
        "Boule de glace à la vanille crémeuse préparée dans le respect du goût, idéale nature ou avec une gaufre chaude.",
      allergens: "lait",
      pairsWith: "la gaufre traditionnelle au sucre",
      featured: false,
    },
    {
      id: "mh-extra-19",
      slug: "glace-chocolat",
      name: "glace chocolat",
      category: "mhGlaces01",
      shortLine: "glace fondante au cacao noir intense, texture veloutée.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-chocolat.jpg",
      order: 45,
      dietary: "parfum classique",
      description:
        "Boule de glace au chocolat riche et onctueuse, sans amertume, parfaite seule ou avec notre gaufre chaude.",
      allergens: "lait",
      pairsWith: "la gaufre nutella",
      featured: false,
    },
    {
      id: "mh-extra-20",
      slug: "glace-fraise",
      name: "glace fraise",
      category: "mhGlaces01",
      shortLine: "glace fruitée et douce aux fraises mûres, fraîcheur immédiate.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-fraise.jpg",
      order: 46,
      dietary: "parfum fruité",
      description:
        "Boule de glace à la fraise douce et parfumée, appréciée à toute heure de la journée à Avénou.",
      allergens: "lait",
      pairsWith: "rainbow cake",
      featured: false,
    },
    {
      id: "mh-extra-21",
      slug: "glace-cafe",
      name: "glace café",
      category: "mhGlaces01",
      shortLine: "glace crémeuse infusée au café torréfié, note corsée et douce.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-cafe.jpg",
      order: 47,
      dietary: "parfum classique",
      description:
        "Boule de glace au café aromatique, équilibre entre douceur lactée et caractère espresso.",
      allergens: "lait",
      pairsWith: "la gaufre caramel beurre salé",
      featured: false,
    },
    {
      id: "mh-extra-22",
      slug: "glace-coco",
      name: "glace coco",
      category: "mhGlaces01",
      shortLine: "glace veloutée à la noix de coco fraîche râpée.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-coco.jpg",
      order: 48,
      dietary: "saveur locale",
      description:
        "Boule de glace noix de coco inspirée des saveurs côtières de Lomé, rafraîchissante et onctueuse.",
      allergens: "lait",
      pairsWith: "piña shake",
      featured: false,
    },
    {
      id: "mh-extra-23",
      slug: "glace-mangue",
      name: "glace mangue",
      category: "mhGlaces01",
      shortLine: "glace sorbet solaire préparée à partir de mangues mûres du Togo.",
      price: 1000,
      image: "/framer/images/mh-extra/glace-mangue.jpg",
      order: 49,
      dietary: "fruit frais du Togo",
      description:
        "Boule glacée à la mangue fraîche gorgée de soleil : douce, veloutée et ultra rafraîchissante.",
      allergens: "aucun",
      pairsWith: "la gaufre « choco-mangue »",
      featured: false,
    },
    {
      id: "mh-extra-24",
      slug: "glace-passion",
      name: "glace passion",
      category: "mhGlaces01",
      shortLine: "glace sorbet vive et parfumée aux fruits de la passion frais.",
      price: 1500,
      image: "/framer/images/mh-extra/glace-passion.jpg",
      order: 50,
      dietary: "fruit de la passion frais",
      description:
        "Parfum signature ultra désaltérant aux fruits de la passion sélectionnés à Lomé, touche acidulée irrésistible.",
      allergens: "aucun",
      pairsWith: "tropical passion",
      featured: false,
    },
  ];

  globalThis.__mhToFcfaNum = toFcfaNum;
  globalThis.__mhFormatFcfa = formatFcfa;
  globalThis.__mhCmsStr = translateStr;
  globalThis.__mhCmsRecord = translateRecord;
  globalThis.__mhCmsMap = CMS_MAP;
  globalThis.__mhExtraMenuItems = EXTRA_MENU_ITEMS;
})();
