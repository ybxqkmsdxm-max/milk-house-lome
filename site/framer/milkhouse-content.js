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
    "zero crumbs left": "gaufres chaudes minute",
    "tiramisu, made daily": "dès 3 500 FCFA",
    "soaked in our house espresso every morning. usually gone by three.":
      "pâte dorée à la commande : nutella, caramel beurre salé, spéculos ou mangue.",

    // --- 26 Produits Menu (WkkmaNJvJ) ---
    "flat white": "création du chef",
    "double shot, silky milk, no fuss.": "milkshake vanille, chocolat ou fraise, chantilly.",
    "oat +40p": "grand pot +2 000 FCFA",
    "Our house espresso pulled short and topped with a thin, glossy layer of steamed milk. The one most of our regulars order without looking up.":
      "La recette signature de Milk House Lomé sur base glacée vanille, chocolat ou fraise, couronnée de chantilly et de sauce maison.",
    milk: "lait",

    cappuccino: "cookies hookie",
    "big foam, cocoa dust, very cosy.": "glace vanille, biscuits cookies et sauce chocolat.",
    "A third espresso, a third milk, a third foam you could rest a spoon on. Finished with a little cocoa because we like it that way.":
      "Un freakshake ultra gourmand mixant glace onctueuse, éclats de cookies croquants, chantilly et coulis chocolat.",

    latte: "choco ora",
    "mild, milky, endlessly drinkable.": "double chocolat fondant, pépites et crème fouettée.",
    "A double shot in plenty of silky milk. Gentle enough for the afternoon, still tastes like coffee.":
      "Le favori des amateurs de cacao intense : base chocolat veloutée, copeaux fondants et tourbillon de chantilly.",

    "dollop mocha": "freak magnum",
    "dark chocolate, espresso, a dollop of cream.": "esquimau Magnum entier, chantilly et éclats chocolat.",
    "70% chocolate melted into a double shot and steamed milk, then finished with the dollop of whipped cream we are named after.":
      "Notre grand classique spectacle : milkshake crémeux surmonté d’un bâtonnet Magnum craquant, sauce chocolat et chantilly.",

    cortado: "kinder délice",
    "equal parts espresso and warm milk.": "saveur chocolat au lait et biscuit génoise fondant.",
    "Small, strong and smooth. Served in a glass, ideally drunk standing at the bar.":
      "Douceur inspirée du célèbre goûter : lait glacé vanille-cacao, éclats chocolat au lait et généreuse chantilly.",

    espresso: "petit classique",
    "this week’s house blend, short and sweet.": "format 3 500 FCFA : vanille, chocolat ou fraise.",
    "A double ristretto of whatever the roastery is most excited about this week. Ask the bar what it is today.":
      "La formule idéale pour se rafraîchir : votre parfum préféré mixé minute bien frais à La Bodega.",
    vg: "végétarien",

    "filter of the day": "freak oréo intense",
    "single origin, brewed by hand.": "biscuits oréo écrasés, glace vanille, chantilly et coulis cacao.",
    "A rotating single origin brewed on the V60 — lighter, brighter and a good way to taste what the roastery is up to.":
      "Un freakshake ultra généreux mixant crème glacée vanille, biscuits Oréo croquants, sauce chocolat et chantilly.",

    "iced oat latte": "rainbow shake",
    "double shot over ice, creamy oat.": "milkshake festif coloré, chantilly et billes croquantes.",
    "Espresso poured over ice and Oatly Barista. The summer order that never quite went away.":
      "Un freakshake joyeux et photogénique garni de perles sucrées, coulis fruité et nuage de chantilly.",
    oats: "glace, chantilly",

    "cold brew": "grand pot chocolat glacé",
    "steeped 18 hours, served long.": "grand format généreux bien glacé, coulis cacao.",
    "Coarse ground and steeped overnight for a smooth, chocolatey glass with no bitterness. Add tonic for 60p.":
      "Format généreux bien frappé pour affronter la chaleur de Lomé, personnalisable avec chantilly ou Oréo.",
    cookie: "gaufre",

    "matcha latte": "piña shake",
    "ceremonial matcha, whisked to order.": "milkshake frais ananas mûr et lait glacé.",
    "Ceremonial grade matcha from Uji, whisked by hand and topped with steamed milk. Sweetened only if you ask.":
      "Alliance solaire d’ananas juteux et de crème glacée onctueuse, mixée à la minute pour une fraîcheur tropicale.",

    "iced matcha": "tropical passion",
    "green over white, very photogenic.": "fruit de la passion, mangue et fraîcheur glacée.",
    "Whisked matcha poured over cold milk and ice. Stir it, or don’t — we won’t judge.":
      "Pulpe de fruit de la passion acidulée mariée à la douceur lactée : le milkshake fruité le plus demandé.",

    "hot chocolate": "milkshake fraise velours",
    "thick, dark, marshmallows optional.": "base fraise onctueuse, coulis rouge et chantilly.",
    "Proper hot chocolate made with 54% chocolate and whole milk. Comes with two marshmallows; more on request.":
      "Le grand classique aux fraises : texture veloutée, couleur rose bonbon et douceur fruitée.",

    chai: "coco passion",
    "house spice blend, steamed milk.": "noix de coco crémeuse et fruit de la passion frais.",
    "Our own blend of black tea, cardamom, ginger, clove and pepper, simmered and steamed with milk.":
      "Mariage exotique de lait de coco velouté et de fruit de la passion acidulé servi très frais.",

    "butter croissant": "gaufre traditionnelle au sucre",
    "laminated for three days, worth it.": "croustillante dehors, moelleuse dedans, sucre fin.",
    "French butter, three days of folding and an early bake. Crisp shell, honeycomb middle, crumbs everywhere.":
      "La gaufre classique dorée à souhait et légèrement poudrée de sucre, à déguster seule ou avec une boule de glace.",
    "gluten, milk, egg": "gluten, lait, œuf",

    "almond croissant": "gaufre nutella fondant",
    "twice-baked, frangipane, flaked almonds.": "nappage généreux au Nutella et pépites.",
    "Yesterday’s croissant, filled with almond frangipane, topped with flaked almonds and baked again. Better than the first time.":
      "Notre gaufre signature garnie d’une belle couche de Nutella encore tiède.",
    "gluten, milk, egg, nuts": "gluten, lait, œuf, fruits à coque",

    "pain au chocolat": "gaufre pépites chocolat",
    "two batons of dark chocolate inside.": "pâte dorée et pépites de chocolat fondant.",
    "The same three-day dough rolled around two sticks of dark chocolate.":
      "Gaufre gourmande parsemée de pépites de chocolat qui fondent au cœur de la pâte chaude.",
    "gluten, milk, egg, soy": "gluten, lait, œuf, soja",

    "cinnamon bun": "gaufre cannelle miel",
    "cardamom dough, brown butter glaze.": "note douce de cannelle et filet de miel doré.",
    "A soft cardamom dough rolled with cinnamon sugar and finished with a brown-butter glaze while it’s still warm.":
      "Gaufre parfumée à la cannelle douce avec un glaçage tiède sucré.",

    "blueberry muffin": "gaufre nutella chantilly",
    "crumble top, burst berries.": "gaufre chaude nappée de Nutella et crème fouettée.",
    "Buttermilk batter, lots of blueberries and a crunchy demerara crumble.":
      "Gaufre dorée sortie du fer, généreusement tartinée de Nutella fondant et coiffée d’une pointe de chantilly.",

    "avocado toast": "velours baileys (+18)",
    "sourdough, lime, chilli, seeds.": "milkshake adulte au Baileys et crème chocolat.",
    veg: "réservé aux adultes (+18)",
    "Smashed avocado on toasted sourdough with lime, chilli flakes, toasted seeds and a little feta. Add a poached egg for £1.80.":
      "Création signature pour vos soirées à La Bodega : milkshake glacé délicatement relevé au Baileys. L’abus d’alcool est dangereux pour la santé.",
    "gluten, milk": "lait, alcool",

    "eggs benedict": "black & white oréo (+18)",
    "muffin, ham hock, brown butter hollandaise.": "milkshake alcoolisé Oréo et note lactée intense.",
    "Two poached eggs on a toasted muffin with pulled ham hock and brown-butter hollandaise. Swap ham for spinach to make it florentine.":
      "Alliance nocturne de biscuits Oréo écrasés, crème glacée vanille et touche spiritueuse (+18 uniquement).",

    "granola bowl": "choco rhum (+18)",
    "house granola, yoghurt, seasonal fruit.": "milkshake cacao fondant et note rhum ambré (+18).",
    "veg · vg option": "réservé aux adultes (+18)",
    "Maple and olive oil granola with thick yoghurt, seasonal fruit and a drizzle of honey.":
      "Création nocturne pour vos soirées à La Bodega : glace cacao intense délicatement relevée au rhum ambré. L’abus d’alcool est dangereux pour la santé.",
    "nuts, milk, oats": "lait",

    "pancake stack": "sunset colada (+18)",
    "three buttermilk pancakes, berries, syrup.": "milkshake alcoolisé ananas, coco et note rhum.",
    "Fluffy buttermilk pancakes with berries, whipped butter and plenty of maple syrup.":
      "L’esprit piña colada version milkshake glacé, préparé pour les soirées à Avénou (+18 uniquement).",

    "carrot cake": "gaufre spéculos",
    "spiced sponge, cream cheese frosting.": "gaufre tiède, pâte à tartiner spéculos et biscuits.",
    "Three layers of spiced carrot sponge with walnuts and a thick cream cheese frosting.":
      "Gaufre croustillante nappée de crème de spéculos fondante et éclats croquants.",

    tiramisu: "king shake caramel",
    "espresso-soaked, mascarpone, cocoa.": "milkshake grand format au caramel fondant et chantilly.",
    "Savoiardi soaked in our house espresso, layered with mascarpone cream and finished with cocoa. Made every morning.":
      "Le roi du comptoir : glace vanille-caramel beurre salé, nappage doré et topping généreux.",

    "basque cheesecake": "gaufre choco-mangue",
    "burnt top, soft middle.": "gaufre dorée, dés de mangue fraîche et chocolat.",
    "veg · gf": "fait minute",
    "A crustless cheesecake baked hot until the top caramelises and the middle stays just set.":
      "Contraste chaud-froid irrésistible entre chocolat fondant et mangue fraîche de saison.",

    "chocolate chip cookie": "gaufre croustillante",
    "brown butter, sea salt, gooey.": "pâte dorée légère, vanille et sucre perlé.",
    "Brown butter dough rested for 48 hours, loaded with dark chocolate and finished with flaky salt.":
      "Gaufre maison dorée à la minute, parfaite pour accompagner un milkshake bien frais.",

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
      "Commandez sur WhatsApp au +228 70 27 43 43 et précisez vos deux parfums + vos suppléments.",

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
      "Disponible sur place à La Bodega ou sur commande WhatsApp en soirée.",

    "decaf don’t care": "pack gaufres & shakes",
    "all the taste, none of the jitters.": "1 gaufre gourmande + 1 milkshake signature.",
    "Cauca, Colombia": "Préparé chaud & glacé",
    "Sugarcane decaf": "Gaufre minute + Shake",
    "cocoa · red grape · brown sugar": "gaufre nutella · caramel · milkshake au choix",
    "A sugarcane-processed decaf that genuinely tastes like coffee. We drink it after 3pm and so should you.":
      "Le combo parfait chaud et glacé : une gaufre au Nutella ou spéculos accompagnée d’un milkshake onctueux.",
    "Brew it exactly like the house blend — nobody will know.":
      "Précisez votre garniture de gaufre et votre parfum de shake lors de la commande WhatsApp.",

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
    "keeps your beans happy for longer.": "4 freakshakes complets avec toppings au choix.",
    "An airtight stainless canister with a one-way valve, sized for a 250g bag. Your beans stay fresh, your kitchen smells nice.":
      "L’assortiment festif idéal pour partager entre amis à Lomé : quatre freakshakes garnis de chantilly et biscuits.",
    "Fill it, close it, keep it out of the sun.":
      "À réserver 1h à l’avance sur WhatsApp pour un retrait rapide ou livraison.",

    "monthly subscription": "formule 3 freaks + toppings",
    "fresh beans through your letterbox.": "3 créations au choix avec Oréo, chantilly ou spéculos.",
    Varies: "Au choix",
    "Light & medium": "Freaks + Fruits",
    "a new coffee every month": "3 créations + toppings offerts",
    "Two 250g bags a month, roasted the week they ship, with tasting notes and a brew card. Pause or cancel whenever.":
      "Trois grands formats au choix parmi Création du Chef, Cookies Hookie, King Caramel ou Tropical Passion.",
    "Choose whole bean or ground for espresso, filter or cafetière at checkout.":
      "Personnalisez chaque parfum dans votre message WhatsApp.",

    "gift card": "carte cadeau milk house",
    "for the friend who’s always tired.": "le cadeau gourmand à savourer à La Bodega.",
    "A Dollop gift card for drinks, bakes, beans or the barista class. Sent by email, never expires.":
      "Offrez un bon valable sur toute la carte de Milk House Lomé : freakshakes, gaufres et suppléments.",
    "Redeem in the café or online.": "Utilisable sur place à Avénou ou sur commande WhatsApp.",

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
    "front of house": "accueil & whatsapp",
    "remembers your order before you do.": "prépare vos commandes avec le sourire à Avénou.",
    jonah: "yann",
    "weekend bar": "ambiance & week-end",
    "will convince you to try the filter.": "vous fait découvrir le Tropical Passion sans hésiter.",

    // --- Avis clients (RVNR91KUa) ---
    sofia: "akouvi",
    "came in for a flat white, stayed three hours. the almond croissant is a personality trait now.":
      "je suis passée pour un freak magnum à La Bodega, on est restés toute la soirée. la gaufre nutella est incroyable.",
    marcus: "kokou",
    "the cold brew fixed my monday. the staff remembered my name on the second visit, which felt illegal.":
      "le king shake caramel bien glacé a sauvé ma fin d’après-midi à Avénou. service ultra rapide et souriant.",
    hana: "nadège",
    "tiramisu is coffee-forward and not too sweet, which is exactly what i want from a dessert at 11am.":
      "les milkshakes aux fruits sont vraiment frais et pas écœurants, gros coup de cœur pour le tropical passion.",
    olly: "éric",
    "best decaf in manchester, and i will die on that hill. also great music.":
      "meilleur bar à milkshakes de Lomé, et le cadre chez La Bodega le soir est juste parfait.",
    "perfect place for a solo coffee that turns into two hours and a second bun. no one rushes you.":
      "super adresse pour se poser entre amis après le boulot avec un cookies hookie et une gaufre spéculos.",
    dev: "séverin",
    "did the latte art class with my sister. made one heart, eleven blobs, zero regrets.":
      "on a testé le velours baileys et la gaufre éclipse noire le week-end dernier, zéro regret.",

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
      "\"https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189\"",
    "dollop little": "livraison express · grand lomé",
    "the takeaway hatch": "commande directe whatsapp",
    "Unit 4, Stevenson Square, Northern Quarter, Manchester M1 1FB":
      "Livraison rapide dans tout Lomé · Offerte dès 15 000 FCFA",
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
    "hello@dollop.coffee": "WhatsApp +228 70 27 43 43",
    "hello@milkhouse_lome": "WhatsApp +228 70 27 43 43",
    "\"mailto:hello@dollop.coffee\"": "\"https://wa.me/22870274343\"",
    "mailto:hello@dollop.coffee": "https://wa.me/22870274343",
    "mailto:hello@dollop.coffee?subject=Booking": "https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20r%C3%A9server",
    "\"https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester\"":
      "\"https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189\"",
    "https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester":
      "https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189",
    "https://maps.google.com":
      "https://www.google.com/maps/search/?api=1&query=6.1711747,1.189189",
    "we roast on tuesdays and fridays, so your beans are never more than a few days old.":
      "préparés à la minute tous les jours à Avénou au sein de La Bodega, de l’après-midi jusque tard en soirée.",
    "\"https://dollop.coffee/shop\"": "\"/shop\"",
    "https://dollop.coffee/shop": "/shop",

    // --- FAQ (sEm_U8uei) ---
    "can i book a table?": "peut-on réserver une table ou commander pour un groupe ?",
    "yes, for groups of up to eight at the ancoats café. use the form on this page and we’ll confirm by email. smaller groups can just walk in.":
      "oui, vous pouvez venir directement sans réservation ou envoyer un message WhatsApp via le formulaire pour réserver votre table à La Bodega.",
    "are you dog friendly?": "faites-vous la livraison à lomé ?",
    "very. water bowls by the door, biscuits behind the bar.":
      "oui, dans tout Lomé aux heures d’ouverture (15h–23h en semaine, 14h–23h le week-end), et la livraison est offerte dès 15 000 FCFA.",
    "do you have wifi and plugs?": "quels parfums et suppléments proposez-vous ?",
    "yes to both. we keep the long table laptop-free at weekends so everyone gets a seat.":
      "nos bases sont vanille, chocolat et fraise, avec suppléments chantilly, Oréo (x3), spéculos (x3) ou barres chocolatées.",
    "what plant milks do you have?": "avez-vous des options sans alcool ?",
    "oat, soy and almond. oat is 40p extra; the others are free.":
      "tous nos freakshakes, milkshakes aux fruits et gaufres sont 100 % sans alcool ; notre gamme soirée (+18) est clairement séparée.",
    "do you cater for allergies?": "et en cas d’allergie alimentaire ?",
    "every dish lists its allergens, and the team can talk you through it. our kitchen handles nuts and gluten, so we can’t promise zero traces.":
      "chaque fiche précise les allergènes (lait, gluten, œuf, fruits à coque). signalez-le sur WhatsApp avant préparation.",
    "how fresh are the beans?": "les milkshakes et gaufres sont-ils faits minute ?",
    "we roast on tuesdays and fridays, and nothing goes on the shelf more than three weeks after roasting.":
      "oui, chaque milkshake est mixé à la commande et chaque gaufre est cuite chaude sur place à Avénou.",
    "do you sell wholesale?": "proposez-vous des formules anniversaire ou événements ?",
    "yes — to cafés, restaurants and offices around the north west. see the wholesale page or drop us a line.":
      "oui, contactez-nous au +228 70 27 43 43 sur WhatsApp pour vos box multi-shakes et goûters privés à Lomé.",

    // --- Journal / Actualités (ahXKhoVHq) ---
    "\"mailto:hello@dollop.coffee?subject=Booking\"":
      "\"https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20r%C3%A9server\"",
    "sat · 10:00 – 12:00": "ven – dim · 19h – 23h",
    "10 spots": "sur place (+18)",
    "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Grab a seat at the long table, we’ll provide the milk, the coffee and a lot of encouragement. You’ll learn how to steam silky milk, pour a heart and (maybe) a tulip.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Booking is £15 and includes two drinks and a pastry. Spaces are small on purpose, so book early.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"What to bring\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Nothing but curiosity. Aprons provided, mess forgiven.\"]]]":
      "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Retrouvez notre carte spéciale de milkshakes alcoolisés au sein de La Bodega à Avénou : Velours Baileys, Sunset Colada, Black & White Oréo et Choco Rhum.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Tarif unique 6 000 FCFA, servis très frais en soirée (réservé aux personnes majeures).\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"Comment commander\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Directement au bar ou par message WhatsApp pour préparer votre venue en groupe.\"]]]",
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
      "comment choisir votre base glacée et vos suppléments pour un équilibre croquant-fondant.",
    "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Good coffee at home is mostly about ratios and freshness. Start with beans roasted in the last month and grind them just before you brew.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Weigh your coffee and water — 60g per litre is a great place to start — and use water just off the boil.\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"The steps\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Add coffee, pour half the water, stir, wait thirty seconds, add the rest, wait four minutes, skim the crust, press gently and pour straight away.\"]]]":
      "[1,[4,\"p\",{\"dir\":\"auto\"},[5,\"Commencez par choisir votre base : vanille douce, chocolat intense ou fraise veloutée.\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Ajoutez ensuite un supplément chantilly (+500 FCFA) et du croquant Oréo ou spéculos (+500 FCFA).\"]],[4,\"h2\",{\"dir\":\"auto\"},[5,\"Le secret\"]],[4,\"p\",{\"dir\":\"auto\"},[5,\"Nos gobelets sont mixés à la minute et servis bien frappés pour garder toute leur tenue.\"]]]",
    "our brown butter cookie": "focus topping : oréo & spéculos",
    "the actual recipe": "suppléments dès 500 FCFA",
    "yes, the one by the till. rest the dough for 48 hours and you’ll understand why.":
      "personnalisez n’importe quel pot avec 3 biscuits oréo, spéculos ou une double barre chocolatée.",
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

  globalThis.__mhToFcfaNum = toFcfaNum;
  globalThis.__mhFormatFcfa = formatFcfa;
  globalThis.__mhCmsStr = translateStr;
  globalThis.__mhCmsRecord = translateRecord;
  globalThis.__mhCmsMap = CMS_MAP;
})();
