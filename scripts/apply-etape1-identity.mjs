import fs from "node:fs";
import path from "node:path";

const PROJECT = "C:/Users/User/.gemini/antigravity/scratch/milk-house-lome";
const SITE = path.join(PROJECT, "site");
const CHUNKS_DIR = path.join(SITE, "framer/sites/7LRzesjorz1wolLjjO9TaQ");
const ARCHIVE_DIR = path.join(PROJECT, "_archive/removed-routes");
const WA_ORDER = "https://wa.me/22870274343?text=Bonjour%20Milk%20House%20Lom%C3%A9%2C%20je%20souhaite%20passer%20une%20commande";
const WA_BASE = "https://wa.me/22870274343";
const MAPS_LOME = "https://maps.google.com/?q=Milk+House+Lome+Togo";
const IG_LOME = "https://instagram.com/milkhouse_lome";

// 1. Archive /roastery and /wholesale outside site/
fs.mkdirSync(ARCHIVE_DIR, { recursive: true });
for (const retired of ["roastery", "wholesale"]) {
  const src = path.join(SITE, retired);
  const dst = path.join(ARCHIVE_DIR, retired);
  if (fs.existsSync(src)) {
    if (fs.existsSync(dst)) fs.rmSync(dst, { recursive: true, force: true });
    fs.renameSync(src, dst);
    console.log("Archived route:", retired);
  }
}

// Color & token helpers
const TOKEN_MAP = [
  ["#33241a", "#2B1715"],
  ["#1f150f", "#1E0F0E"],
  ["#8b6c58", "#7C4D46"],
  ["#7a5844", "#663C36"],
  ["#5a4030", "#4F2C27"],
  ["#fff6a3", "#FFE999"],
  ["#fdf8e6", "#FFF8F0"],
  ["#efe5cf", "#F6E6DC"],
  ["#c8a98c", "#CFA69C"],
  ["#cfdc8f", "#C4E8A5"],
  ["#d9472b", "#E54666"],
];

function replaceColors(s) {
  let out = s;
  for (const [oldHex, newHex] of TOKEN_MAP) {
    const re = new RegExp(oldHex.replace("#", "#"), "gi");
    out = out.replace(re, newHex);
  }
  out = out
    .replaceAll("rgb(51, 36, 26)", "rgb(43, 23, 21)")
    .replaceAll("rgb(31, 21, 15)", "rgb(30, 15, 14)")
    .replaceAll("rgb(139, 108, 88)", "rgb(124, 77, 70)")
    .replaceAll("rgb(122, 88, 68)", "rgb(102, 60, 54)")
    .replaceAll("rgb(90, 64, 48)", "rgb(79, 44, 39)")
    .replaceAll("rgb(255, 246, 163)", "rgb(255, 233, 153)")
    .replaceAll("rgb(253, 248, 230)", "rgb(255, 248, 240)")
    .replaceAll("rgb(239, 229, 207)", "rgb(246, 230, 220)")
    .replaceAll("rgb(200, 169, 140)", "rgb(207, 166, 156)")
    .replaceAll("rgb(207, 220, 143)", "rgb(196, 232, 165)")
    .replaceAll("rgb(217, 71, 43)", "rgb(229, 70, 102)");
  return out;
}

function replaceCommonTitles(s) {
  return s
    .replaceAll("Dollop — Coffee House &amp; Roastery, Manchester", "Milk House Lomé — Glacier &amp; Bar à Milkshakes")
    .replaceAll("Dollop — Coffee House & Roastery, Manchester", "Milk House Lomé — Glacier & Bar à Milkshakes")
    .replaceAll("Menu — Dollop Coffee House, Manchester", "La Carte — Milk House Lomé")
    .replaceAll("Shop — Dollop Coffee Roastery", "Packs & Box — Milk House Lomé")
    .replaceAll("About — Dollop Coffee House &amp; Roastery", "Notre Maison — Milk House Lomé")
    .replaceAll("About — Dollop Coffee House & Roastery", "Notre Maison — Milk House Lomé")
    .replaceAll("Visit &amp; Book — Dollop, Ancoats", "Nous Trouver — Milk House Lomé")
    .replaceAll("Visit & Book — Dollop, Ancoats", "Nous Trouver — Milk House Lomé")
    .replaceAll("Privacy — Dollop", "Confidentialité — Milk House Lomé")
    .replaceAll("Terms — Dollop", "Conditions — Milk House Lomé")
    .replaceAll("Shop — Dollop Coffee House, Manchester", "Packs & Box — Milk House Lomé")
    .replaceAll("About — Dollop Coffee House, Manchester", "Notre Maison — Milk House Lomé")
    .replaceAll("Visit — Dollop Coffee House, Manchester", "Nous Trouver — Milk House Lomé")
    .replaceAll("Community — Dollop Coffee House, Manchester", "Actus — Milk House Lomé")
    .replaceAll("Dollop Menu", "Carte Milk House Lomé")
    .replaceAll("Dollop Shop", "Packs Milk House Lomé")
    .replaceAll("Dollop Journal", "Actus Milk House Lomé")
    .replaceAll("Dollop Coffee House, Manchester", "Milk House Lomé")
    .replaceAll("Dollop — Coffee House", "Milk House Lomé")
    .replaceAll("Dollop home", "Accueil Milk House");
}

// 2. Patch DollopMotion.BMUggCHC.mjs
{
  const p = path.join(CHUNKS_DIR, "DollopMotion.BMUggCHC.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = replaceColors(s);
  // Format hour helper in French ("15h" or "15h30")
  s = s.replace(
    /function J\(e\)\{let t=Math\.floor\(e\),n=Math\.round\(\(e-t\)\*60\);return`\$\{t\}:\$\{n<10\?`0`:``\}\$\{n\}`\}/,
    "function J(e){let t=Math.floor(e),n=Math.round((e-t)*60);return`${t}h${n?`${n<10?`0`:``}${n}`:``}`}"
  );
  // Live Hours component Y status strings + default fallback
  s = s
    .replace("let C=`--:--`,w=!0,T=`open now`;", "let C=`--:--`,w=!0,T=`ouvert maintenant`;")
    .replace("w?`open now \\xb7 till ${J(f)}`:p<d?`closed \\xb7 opens ${J(d)}`:`closed · see you tomorrow`", "w?`ouvert maintenant · jusqu’à ${J(f)}`:p<d?`fermé · ouvre à ${J(d)}`:`fermé · à demain`")
    .replace(/w\?`open now[^`]*`:p<d\?`closed[^`]*`:`closed[^`]*`/, "w?`ouvert maintenant · jusqu’à ${J(f)}`:p<d?`fermé · ouvre à ${J(d)}`:`fermé · à demain`")
    .replaceAll("city:`manchester`", "city:`lomé`")
    .replaceAll("timeZone:`Europe/London`", "timeZone:`Africa/Lome`")
    .replace("openWeek:7.5,closeWeek:18,openWeekend:8.5,closeWeekend:17", "openWeek:15,closeWeek:23,openWeekend:14,closeWeekend:23")
    .replace("text:`dollop shop · beans · merch · gift cards`", "text:`milkshakes · glaces · yaourts · desserts · lomé`")
    .replace("words:`flat white · cinnamon bun · iced oat latte · pistachio cruffin · cortado · brown butter cookie · almond croissant · dollop mocha · matcha latte · tiramisu`", "words:`milkshake vanille · oréo crunch · glace mangue · yaourt glacé · coulis fraise · choco intense · milk house lomé`");
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched DollopMotion.BMUggCHC.mjs");
}

// 3. Patch HoUSzSb23.CEB40P9o.mjs (Button component)
{
  const p = path.join(CHUNKS_DIR, "HoUSzSb23.CEB40P9o.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = replaceColors(s).replaceAll("`book a table`", "`commander`");
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched HoUSzSb23.CEB40P9o.mjs");
}

// 4. Patch DollopShop.RxgJfda-.mjs (colors only in Étape 1; commerce logic is Étape 2)
{
  const p = path.join(CHUNKS_DIR, "DollopShop.RxgJfda-.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = replaceColors(s);
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched DollopShop.RxgJfda-.mjs (colors)");
}

// 5. Patch wKN7Yx...mjs (Home hero wordmark, trail, badge, live hours, CTA buttons, ticker)
{
  const p = path.join(CHUNKS_DIR, "wKN7Yx0j8j6L6N3GJW7QgtJBiOL5wodILDC91ykhPMM.DparfbVM.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = replaceColors(s);
  // Hero wordmark SVG + Trail
  s = s
    .replace("String(r||`dollop`)", "String(r||`milk house`)")
    .replaceAll("String(r||`dollop`).toLowerCase()", "String(r||`milk house`).toLowerCase()")
    .replace("pn.defaultProps={images:mn,text:`dollop`", "pn.defaultProps={images:mn,text:`milk house`")
    .replace("text:`dollop`,touch:!0", "text:`milk house`,touch:!0")
    .replace("children:`dollop`})}),className:`framer-1yygknz`,fonts:[`GF;Modak-regular`],verticalAlignment:`top`,viewBox:`0 0 827 300`", "children:`milk house`})}),className:`framer-1yygknz`,fonts:[`GF;Modak-regular`],verticalAlignment:`top`,viewBox:`0 0 1360 300`")
    .replaceAll("`fresh bakes from 7:30`", "`glaces & shakes · 15h–23h`")
    .replaceAll("`glaces & milkshakes · 15h–23h`", "`glaces & shakes · 15h–23h`")
    .replaceAll("`see the menu`", "`voir la carte`")
    .replaceAll("`book a table`", "`commander`")
    .replace("text:`dollop shop · beans · merch · gift cards`", "text:`milkshakes · glaces · yaourts · desserts · lomé`")
    .replaceAll("city:`manchester`", "city:`lomé`")
    .replaceAll("timeZone:`Europe/London`", "timeZone:`Africa/Lome`")
    .replaceAll("openWeek:7.5", "openWeek:15")
    .replaceAll("closeWeek:18", "closeWeek:23")
    .replaceAll("openWeekend:8.5", "openWeekend:14")
    .replaceAll("closeWeekend:17", "closeWeekend:23");
  // Update Hero "commander" CTA link cs8re36Ef -> WA_ORDER directly
  s = s.replace(
    /id:`cs8re36Ef`,irZPp9LWj:e\[0\],kquh923rZ:`commander`,layoutId:`cs8re36Ef`,variant:J\(`M1FnWHmsI`\),width:`100%`\}\)\)\}\)/,
    "id:`cs8re36Ef`,irZPp9LWj:`" + WA_ORDER + "`,kquh923rZ:`commander`,layoutId:`cs8re36Ef`,variant:J(`M1FnWHmsI`),width:`100%`})})})"
  );
  s = s.replace(
    /overrides:\{khiWrughW:\{irZPp9LWj:e\[1\]\},S9PBGDnbW:\{irZPp9LWj:e\[2\],style:\{width:`100%`\}\}\},children:f\(tt,\{height:`100%`,id:`cs8re36Ef`/,
    "overrides:{khiWrughW:{irZPp9LWj:`" + WA_ORDER + "`},S9PBGDnbW:{irZPp9LWj:`" + WA_ORDER + "`,style:{width:`100%`}}},children:f(tt,{height:`100%`,id:`cs8re36Ef`"
  );
  fs.writeFileSync(p, s, "utf8");
  console.log("Patched Home chunk wKN7Yx...mjs");
}

// 6. Patch script_main.hEplJ-qy.mjs (Navigation Desktop + Mobile Drawer + Footer)
{
  const p = path.join(CHUNKS_DIR, "script_main.hEplJ-qy.mjs");
  let s = fs.readFileSync(p, "utf8");
  s = replaceColors(s);
  s = replaceCommonTitles(s);

  // Brand logo in Nav (3 responsive occurrences)
  s = s.replaceAll("children:`dollop`", "children:`milk house`");

  // Desktop nav links
  // menu -> la carte
  s = s.replace(
    /(nodeId:`xlx_yj4Ae`[\s\S]{0,200}children:`)menu(`)/,
    "$1la carte$2"
  );
  // shop -> packs
  s = s.replace(
    /(nodeId:`R8tlYAPoN`[\s\S]{0,200}children:`)shop(`)/,
    "$1packs$2"
  );
  // roastery (WRXPnulWn) -> notre maison (smasJwj4_)
  s = s.replace(
    /href:\{webPageId:`WRXPnulWn`\},motionChild:!0,nodeId:`wH0m_pD6V`([\s\S]{0,200}children:`)roastery(`)/,
    "href:{webPageId:`smasJwj4_`},motionChild:!0,nodeId:`wH0m_pD6V`$1notre maison$2"
  );
  // community (rQsChkpmG) -> hidden slot in CSS, clear label + safe href /menu
  s = s.replace(
    /href:\{webPageId:`rQsChkpmG`\},motionChild:!0,nodeId:`EyN61Ndd6`([\s\S]{0,200}children:`)community(`)/,
    "href:{webPageId:`DcARbGbQN`},motionChild:!0,nodeId:`EyN61Ndd6`$1$2"
  );
  // visit -> nous trouver
  s = s.replace(
    /(nodeId:`XHXJ7oV2n`[\s\S]{0,200}children:`)visit(`)/,
    "$1nous trouver$2"
  );

  // Desktop & Drawer CTA buttons ("book a table" -> "commander" + WhatsApp link + wrapping link array)
  s = s.replace(
    /links:\[\{href:\{webPageId:`Ld8RHbRlp`\},implicitPathVariables:void 0\}\],children:e=>x\(H,\{height:54,y:\(c\?\.y\|\|0\)\+14\+0\+-68\+73[\s\S]{0,300}?id:`hbAgiS3Kw`/,
    (m) => m.replace("{webPageId:`Ld8RHbRlp`}", "`" + WA_ORDER + "`")
  );
  s = s.replace(
    /links:\[\{href:\{webPageId:`Ld8RHbRlp`\},implicitPathVariables:void 0\},\{href:\{webPageId:`Ld8RHbRlp`\},implicitPathVariables:void 0\},\{href:\{webPageId:`Ld8RHbRlp`\},implicitPathVariables:void 0\}\],children:e=>x\(H,\{height:54[\s\S]{0,400}?id:`oRMBVJk4U`/,
    (m) => m.replaceAll("{webPageId:`Ld8RHbRlp`}", "`" + WA_ORDER + "`")
  );
  s = s.replace(
    /id:`hbAgiS3Kw`,irZPp9LWj:e\[0\],kquh923rZ:`book a table`/,
    "id:`hbAgiS3Kw`,irZPp9LWj:`" + WA_ORDER + "`,kquh923rZ:`commander`"
  );
  s = s.replace(
    /id:`oRMBVJk4U`,irZPp9LWj:e\[0\],kquh923rZ:`book a table`,layoutId:`oRMBVJk4U`,variant:bn\(`rXNQVOh7z`\),width:`100%`,\.\.\.G\(\{uFEyfdcro:\{irZPp9LWj:e\[2\]\},WmZNj_gye:\{irZPp9LWj:e\[1\]\}\},h,b\)/,
    "id:`oRMBVJk4U`,irZPp9LWj:`" + WA_ORDER + "`,kquh923rZ:`commander`,layoutId:`oRMBVJk4U`,variant:bn(`rXNQVOh7z`),width:`100%`,...G({uFEyfdcro:{irZPp9LWj:`" + WA_ORDER + "`},WmZNj_gye:{irZPp9LWj:`" + WA_ORDER + "`}},h,b)"
  );

  // Mobile Drawer rows (exact className anchors)
  s = s
    .replace("children:`home`})}),className:`framer-u1ajuo`", "children:`accueil`})}),className:`framer-u1ajuo`")
    .replace("children:`menu`})}),className:`framer-1al9vri`", "children:`la carte`})}),className:`framer-1al9vri`")
    .replace("children:`shop`})}),className:`framer-15are64`", "children:`packs`})}),className:`framer-15are64`")
    .replace("href:{webPageId:`WRXPnulWn`},motionChild:!0,nodeId:`lHR3hbdAB`", "href:{webPageId:`smasJwj4_`},motionChild:!0,nodeId:`lHR3hbdAB`")
    .replace("children:`roastery`})}),className:`framer-1jerjfx`", "children:`notre maison`})}),className:`framer-1jerjfx`")
    .replace("href:{webPageId:`rQsChkpmG`},motionChild:!0,nodeId:`A1Sgm1SzJ`", "href:{webPageId:`Ld8RHbRlp`},motionChild:!0,nodeId:`A1Sgm1SzJ`")
    .replace("children:`community`})}),className:`framer-wp3t82`", "children:`nous trouver`})}),className:`framer-wp3t82`")
    .replace("children:`visit`})}),className:`framer-1ci6toz`", "children:``})}),className:`framer-1ci6toz`")
    .replace("children:`about us`})}),className:`framer-1qbnxtt`", "children:``})}),className:`framer-1qbnxtt`")
    .replace("href:{webPageId:`lonC1QDOT`},motionChild:!0,nodeId:`Cu5aYGKgE`", "href:{webPageId:`augiA20Il`},motionChild:!0,nodeId:`Cu5aYGKgE`")
    .replace("children:`wholesale`})}),className:`framer-1q0azov`", "children:``})}),className:`framer-1q0azov`");

  // Live Hours in Drawer & Footer
  s = s
    .replaceAll("city:`manchester`", "city:`lomé`")
    .replaceAll("timeZone:`Europe/London`", "timeZone:`Africa/Lome`")
    .replace("openWeek:7.5,openWeekend:8.5", "openWeek:15,openWeekend:14")
    .replace("closeWeek:18,closeWeekend:17", "closeWeek:23,closeWeekend:23");

  // Footer CMS overrides right after nullish coalescing inside Footer Xi map
  s = s.replace(
    "(e??=``,d??=``,p??=``,v??=``,h??=``,o??=``,f??=``,i??=``,m??=``,u??=``,t??=``,r??=0,_??=0,a??=0,c??=0,l??=``,",
    "(e=`" + WA_ORDER + "`,d=`+228 70 27 43 43`,p=`" + IG_LOME + "`,v=`" + IG_LOME + "`,h=`" + MAPS_LOME + "`,o=`" + MAPS_LOME + "`,f=`Bè Kpéhénou, Lomé`,i=`" + WA_BASE + "`,m=`+228 70 27 43 43`,u=`lun – ven · 15h – 23h`,t=`sam – dim · 14h – 23h`,r=15,_=23,a=14,c=23,l=`" + MAPS_LOME + "`,"
  );

  // Footer static text & links
  s = s
    .replace("words:`flat white · cinnamon bun · iced oat latte · pistachio cruffin · cortado · brown butter cookie · almond croissant · dollop mocha · matcha latte · tiramisu`", "words:`milkshake vanille · oréo crunch · glace mangue · yaourt glacé · coulis fraise · choco intense · milk house lomé`")
    .replace("children:`say hi, book a table, ask about beans`", "children:`une envie glacée ? commandez en direct sur whatsapp`")
    .replaceAll("children:`hello@dollop.coffee`", "children:`+228 70 27 43 43`")
    .replaceAll("email:`hello@dollop.coffee`", "email:`contact@mikhouselome.tg`")
    .replace(/(nodeId:`hPoH1dWgW`[\s\S]{0,120}children:`)Menu(`)/, "$1La Carte$2")
    .replace(/(nodeId:`[A-Za-z0-9_]+`[\s\S]{0,120}children:`)Shop(`)/, "$1Packs$2")
    .replace(/href:\{webPageId:`WRXPnulWn`\},motionChild:!0,nodeId:`[A-Za-z0-9_]+`([\s\S]{0,150}children:`)Roastery(`)/, "href:{webPageId:`augiA20Il`},motionChild:!0,nodeId:`$1`")
    .replace(/(nodeId:`BF_SEYBna`[\s\S]{0,120}children:`)Visit(`)/, "$1Nous trouver$2")
    .replace(/href:\{webPageId:`rQsChkpmG`\},motionChild:!0,nodeId:`KchWBbX9n`([\s\S]{0,150}children:`)Community(`)/, "href:{webPageId:`augiA20Il`},motionChild:!0,nodeId:`KchWBbX9n`$1$2")
    .replace(/href:\{webPageId:`lonC1QDOT`\},motionChild:!0,nodeId:`sceSguu3R`([\s\S]{0,150}children:`)Wholesale(`)/, "href:{webPageId:`augiA20Il`},motionChild:!0,nodeId:`sceSguu3R`$1$2")
    .replace(/(nodeId:`YKzxG2Hu1`[\s\S]{0,120}children:`)About(`)/, "$1Notre maison$2")
    .replaceAll("children:`d`", "children:`m`")
    .replace("children:`© 2026 Dollop ·`", "children:`© 2026 Milk House Lomé ·`")
    .replace(/href:`https:\/\/www\.framer\.com`,motionChild:!0,nodeId:`P2wzo3QYj`([\s\S]{0,150}children:`)Made in Framer(`)/, "href:`" + WA_ORDER + "`,motionChild:!0,nodeId:`P2wzo3QYj`$1WhatsApp +228 70 27 43 43$2")
    .replace(/(nodeId:`c1Am1PryS`[\s\S]{0,120}children:`)Terms(`)/, "$1Conditions$2")
    .replace(/(nodeId:`cJSC0Z6M8`[\s\S]{0,120}children:`)Privacy(`)/, "$1Confidentialité$2")
    .replace("children:`Designed by Pankaj Human`", "children:`Bè Kpéhénou · Lomé, Togo`")
    // Ensure remaining Home footer link isn't left unlocalized
    .replace(/children:`Home`(?![\s\S]{0,40}className:`framer-1vkzmp1`)/g, "children:`Accueil`");

  fs.writeFileSync(p, s, "utf8");
  console.log("Patched script_main.hEplJ-qy.mjs");
}

// 7. Patch remaining .mjs chunks (colors, live hours props, and metadata titles)
for (const fname of fs.readdirSync(CHUNKS_DIR).filter((x) => x.endsWith(".mjs"))) {
  if (["DollopMotion.BMUggCHC.mjs", "HoUSzSb23.CEB40P9o.mjs", "DollopShop.RxgJfda-.mjs", "wKN7Yx0j8j6L6N3GJW7QgtJBiOL5wodILDC91ykhPMM.DparfbVM.mjs", "script_main.hEplJ-qy.mjs"].includes(fname)) {
    continue;
  }
  const p = path.join(CHUNKS_DIR, fname);
  let s = fs.readFileSync(p, "utf8");
  const orig = s;
  s = replaceColors(s);
  s = replaceCommonTitles(s);
  if (s.includes("Europe/London") || s.includes("manchester")) {
    s = s
      .replaceAll("city:`manchester`", "city:`lomé`")
      .replaceAll("timeZone:`Europe/London`", "timeZone:`Africa/Lome`")
      .replaceAll("openWeek:7.5", "openWeek:15")
      .replaceAll("closeWeek:18", "closeWeek:23")
      .replaceAll("openWeekend:8.5", "openWeekend:14")
      .replaceAll("closeWeekend:17", "closeWeekend:23");
  }
  if (s !== orig) {
    fs.writeFileSync(p, s, "utf8");
    console.log("Patched auxiliary chunk:", fname);
  }
}

// 8. Patch all remaining HTML files under site/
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

  // lang + tokens + titles + favicon
  h = h.replace(/<html([^>]*)\slang="[^"]*"/, '<html$1 lang="fr"');
  h = replaceColors(h);
  h = replaceCommonTitles(h);

  // Replace favicon links cleanly with local SVG favicon
  h = h.replace(
    /<link href="\/framer\/images\/[^"]+" rel="icon"[^>]*>/g,
    '<link href="/framer/images/milkhouse-favicon.svg" rel="icon" type="image/svg+xml">'
  );

  // Inject milkhouse-theme.css & milkhouse-nav.js once before </head>
  if (!h.includes("/framer/milkhouse-theme.css")) {
    h = h.replace(
      "</head>",
      '<link rel="stylesheet" href="/framer/milkhouse-theme.css">\n<script defer src="/framer/milkhouse-nav.js"></script>\n</head>'
    );
  }

  // Replace pre-rendered Navbar brand & desktop links
  h = h
    .replaceAll('aria-label="Dollop home"', 'aria-label="Accueil Milk House"')
    .replaceAll(">dollop</p>", ">milk house</p>")
    .replaceAll('href="./menu">menu</a>', 'href="./menu">la carte</a>')
    .replaceAll('href="../menu">menu</a>', 'href="../menu">la carte</a>')
    .replaceAll('href="./shop">shop</a>', 'href="./shop">packs</a>')
    .replaceAll('href="../shop">shop</a>', 'href="../shop">packs</a>')
    .replaceAll('href="./roastery">roastery</a>', 'href="./about">notre maison</a>')
    .replaceAll('href="../roastery">roastery</a>', 'href="../about">notre maison</a>')
    .replaceAll('href="./community">community</a>', 'href="./menu"></a>')
    .replaceAll('href="../community">community</a>', 'href="../menu"></a>')
    .replaceAll('href="./visit">visit</a>', 'href="./visit">nous trouver</a>')
    .replaceAll('href="../visit">visit</a>', 'href="../visit">nous trouver</a>')
    .replaceAll(">book a table</p>", ">commander</p>");

  // Replace pre-rendered Mobile Drawer rows (must match script_main.hEplJ-qy.mjs 1:1 for zero React #425 hydration mismatch!)
  h = h
    .replace(/(class="framer-121jkjk[\s\S]{0,950}?)>home<\/p>/g, "$1>accueil</p>")
    .replace(/(class="framer-15hvjfs[\s\S]{0,950}?)>menu<\/p>/g, "$1>la carte</p>")
    .replace(/(class="framer-16x9t13[\s\S]{0,950}?)>shop<\/p>/g, "$1>packs</p>")
    .replace(/class="framer-5fotaj framer-1l3psmr"([^>]*)href="(?:\.\/roastery|\.\.\/roastery)"([\s\S]{0,950}?)>roastery<\/p>/g, (_, a, b) => `class="framer-5fotaj framer-1l3psmr"${a}href="${h.includes('href="../menu"') ? '../about' : './about'}"${b}>notre maison</p>`)
    .replace(/class="framer-1umk0l0 framer-1l3psmr"([^>]*)href="(?:\.\/community|\.\.\/community)"([\s\S]{0,950}?)>community<\/p>/g, (_, a, b) => `class="framer-1umk0l0 framer-1l3psmr"${a}href="${h.includes('href="../menu"') ? '../visit' : './visit'}"${b}>nous trouver</p>`)
    .replace(/(class="framer-8pbazw[\s\S]{0,950}?)>visit<\/p>/g, "$1></p>")
    .replace(/(class="framer-g0prkr[\s\S]{0,950}?)>about us<\/p>/g, "$1></p>")
    .replace(/class="framer-css6ok framer-1l3psmr"([^>]*)href="(?:\.\/wholesale|\.\.\/wholesale)"([\s\S]{0,950}?)>wholesale<\/p>/g, (_, a, b) => `class="framer-css6ok framer-1l3psmr"${a}href="${h.includes('href="../menu"') ? '../' : './'}"${b}></p>`);

  // Replace Home Hero H1 SVG viewBox + wordmark + badge + hero buttons
  h = h
    .replace('viewBox="0 0 827 300" style="transform:none"><foreignObject width="100%" height="100%" class="framer-fit-text" transform="scale(1)" style="overflow:visible;transform-origin:center center"><h1 dir="auto"', 'viewBox="0 0 1360 300" style="transform:none"><foreignObject width="100%" height="100%" class="framer-fit-text" transform="scale(1)" style="overflow:visible;transform-origin:center center"><h1 dir="auto"')
    .replace(">dollop</h1>", ">milk house</h1>")
    .replaceAll(">fresh bakes from 7:30</p>", ">glaces &amp; shakes · 15h–23h</p>")
    .replaceAll(">glaces &amp; milkshakes · 15h–23h</p>", ">glaces &amp; shakes · 15h–23h</p>")
    .replaceAll(">see the menu</p>", ">voir la carte</p>");

  // Replace Live Hours SSR badge
  h = h
    .replaceAll("<span>manchester<!-- --> · ", "<span>lomé<!-- --> · ")
    .replaceAll("</span>open now</span>", "</span>ouvert maintenant</span>");

  // Replace pre-rendered Footer items & brand
  h = h
    .replaceAll(
      "flat white · cinnamon bun · iced oat latte · pistachio cruffin · cortado · brown butter cookie · almond croissant · dollop mocha · matcha latte · tiramisu",
      "milkshake vanille · oréo crunch · glace mangue · yaourt glacé · coulis fraise · choco intense · milk house lomé"
    )
    .replaceAll(">say hi, book a table, ask about beans</p>", ">une envie glacée ? commandez en direct sur whatsapp</p>")
    .replaceAll(">hello@dollop.coffee</a>", ">+228 70 27 43 43</a>")
    .replaceAll(">18 Blossom Street, Ancoats, Manchester M4 6AJ</a>", ">Bè Kpéhénou, Lomé</a>")
    .replaceAll(">0161 555 0148</a>", ">+228 70 27 43 43</a>")
    .replaceAll('href="tel:01615550148"', 'href="' + WA_BASE + '"')
    .replaceAll('href="mailto:hello@dollop.coffee"', 'href="' + WA_ORDER + '"')
    .replaceAll("https://maps.google.com/?q=Blossom+Street+Ancoats+Manchester", MAPS_LOME)
    .replaceAll(">mon – fri · 7:30 – 18:00</p>", ">lun – ven · 15h – 23h</p>")
    .replaceAll(">sat – sun · 8:30 – 17:00</p>", ">sam – dim · 14h – 23h</p>")
    .replaceAll('href="./">Home</a>', 'href="./">Accueil</a>')
    .replaceAll('href="../">Home</a>', 'href="../">Accueil</a>')
    .replaceAll('href="./menu">Menu</a>', 'href="./menu">La Carte</a>')
    .replaceAll('href="../menu">Menu</a>', 'href="../menu">La Carte</a>')
    .replaceAll('href="./shop">Shop</a>', 'href="./shop">Packs</a>')
    .replaceAll('href="../shop">Shop</a>', 'href="../shop">Packs</a>')
    .replaceAll('href="./roastery">Roastery</a>', 'href="./"></a>')
    .replaceAll('href="../roastery">Roastery</a>', 'href="../"></a>')
    .replaceAll('href="./visit">Visit</a>', 'href="./visit">Nous trouver</a>')
    .replaceAll('href="../visit">Visit</a>', 'href="../visit">Nous trouver</a>')
    .replaceAll('href="./community">Community</a>', 'href="./"></a>')
    .replaceAll('href="../community">Community</a>', 'href="../"></a>')
    .replaceAll('href="./wholesale">Wholesale</a>', 'href="./"></a>')
    .replaceAll('href="../wholesale">Wholesale</a>', 'href="../"></a>')
    .replaceAll('href="./about">About</a>', 'href="./about">Notre maison</a>')
    .replaceAll('href="../about">About</a>', 'href="../about">Notre maison</a>')
    .replaceAll(">d</p>", ">m</p>")
    .replaceAll(">© 2026 Dollop ·</p>", ">© 2026 Milk House Lomé ·</p>")
    .replaceAll('>Made in Framer</a>', '>WhatsApp +228 70 27 43 43</a>')
    .replaceAll('href="https://www.framer.com"', 'href="' + WA_ORDER + '"')
    .replaceAll(">Designed by Pankaj Human</p>", ">Bè Kpéhénou · Lomé, Togo</p>")
    .replaceAll(">Terms</a>", ">Conditions</a>")
    .replaceAll(">Privacy</a>", ">Confidentialité</a>");

  // Also ensure header/hero/drawer "commander" CTA anchors match WhatsApp href identically to JS
  h = h.replace(
    /(<a[^>]*class="[^"]*framer-Xnznq[^"]*"[^>]*href=")(?:\.\/visit|\.\.\/visit)("[\s\S]{0,1200}?>commander<\/p>)/g,
    `$1${WA_ORDER}$2`
  );

  fs.writeFileSync(file, h, "utf8");
}

console.log("Patched HTML files:", htmlFiles.length);
