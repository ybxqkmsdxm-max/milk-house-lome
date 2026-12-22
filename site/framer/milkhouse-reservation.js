/* Milk House Lomé — #18 Réservation : Tactile Forms (PC) + Tear-Off Booking (mobile)
 * Web-clone des previews Marketplace (source réelle des bundles) :
 *  - PC (>= 1200px)     : « Tactile Forms » — chaque formulaire est un objet
 *    tactile. Adaptation DA : un blender dont le smoothie monte au fur et à
 *    mesure que le formulaire se remplit (SVG, aucune 3D), champs chunky
 *    à ombre portée qui s'enfoncent au focus/press.
 *  - Mobile & tablette  : « Tear-Off Booking » — bloc de feuilles à déchirer
 *    (reliure, perforation zigzag, drag > 110px = feuille arrachée, feuille
 *    suivante révélée), créneaux en pills sous le jour.
 * Le formulaire d'origine (milkhouse-forms.js, POST /api/request) est
 * conservé tel quel : on le déplace dans notre ligne, on ne le reconstruit pas.
 */
(() => {
  if (window.__mhReservationBooted) return;
  window.__mhReservationBooted = true;

  const SECTION_SELECTOR = 'section[data-framer-name="Book"]';
  const CARD_SELECTOR = '[data-framer-name="Booking Card"]';
  const MQ_DESKTOP = window.matchMedia("(min-width: 1200px)");
  const FALLBACK_HYDRATE_MS = 12000;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  let currentSection = null;
  let teardown = null;

  const FR_WEEK = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const FR_WEEK_SHORT = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  const FR_MONTH = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const FR_MONTH_SHORT = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const SLOTS = ["15h00", "16h00", "17h00", "18h00", "19h00", "20h00", "21h00", "22h00", "23h00"];

  function mount(section, card, form) {
    section.classList.add("mh-reservation");
    const reduced = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const findInputs = () => ({
      name:
        form.querySelector('input[placeholder*="Koffi"]') ||
        form.querySelector('input[autocomplete="name"]'),
      phone: form.querySelector('input[type="tel"]'),
      time:
        form.querySelector('input[placeholder*="18h30"]') ||
        [...form.querySelectorAll('input[type="text"]')].pop(),
      msg: form.querySelector("textarea:not(.mh-order-note)"),
    });

    /* ================= PC : pot smoothie tactile ================= */
    const potWrap = document.createElement("div");
    potWrap.className = "mh-pot-wrap";
    potWrap.innerHTML = `<svg class="mh-pot-svg" viewBox="0 0 400 550" role="img" aria-label="Blender qui se remplit au fur et à mesure du formulaire">
  <defs>
    
    <filter id="floor-shadow-blur" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="10" />
    </filter>
    <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0D040A" flood-opacity="0.45" />
    </filter>
    <filter id="led-glow" x="-120%" y="-120%" width="340%" height="340%">
      <feGaussianBlur stdDeviation="2.4" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id="grain-filter" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" result="noise" />
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.045 0" in="noise" result="softNoise" />
      <feComposite in="softNoise" in2="SourceGraphic" operator="atop" />
    </filter>

    
    <linearGradient id="base-body-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#190A13" />
      <stop offset="14%" stop-color="#351829" />
      <stop offset="32%" stop-color="#4A223A" />
      <stop offset="52%" stop-color="#2D1322" />
      <stop offset="78%" stop-color="#3E1B30" />
      <stop offset="93%" stop-color="#210E19" />
      <stop offset="100%" stop-color="#14070F" />
    </linearGradient>

    <linearGradient id="base-sheen-vert" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16" />
      <stop offset="25%" stop-color="#FFFFFF" stop-opacity="0.03" />
      <stop offset="75%" stop-color="#000000" stop-opacity="0.15" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.45" />
    </linearGradient>

    
    <linearGradient id="chrome-collar-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#585B64" />
      <stop offset="12%" stop-color="#B8BEC9" />
      <stop offset="24%" stop-color="#F7F9FC" />
      <stop offset="38%" stop-color="#8A909C" />
      <stop offset="55%" stop-color="#E4E8F0" />
      <stop offset="74%" stop-color="#767C88" />
      <stop offset="88%" stop-color="#D3D8E2" />
      <stop offset="100%" stop-color="#4A4D56" />
    </linearGradient>

    
    <linearGradient id="panel-inset-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#11060D" />
      <stop offset="100%" stop-color="#230E1B" />
    </linearGradient>

    <linearGradient id="button-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#3B2332" />
      <stop offset="100%" stop-color="#180B13" />
    </linearGradient>

    <linearGradient id="mh-plate-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FF9CC4" />
      <stop offset="50%" stop-color="#F05E99" />
      <stop offset="100%" stop-color="#C83D77" />
    </linearGradient>

    
    <radialGradient id="knob-face-grad" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#FFFFFF" />
      <stop offset="25%" stop-color="#DCE2EC" />
      <stop offset="62%" stop-color="#89909E" />
      <stop offset="88%" stop-color="#535863" />
      <stop offset="100%" stop-color="#2D3038" />
    </radialGradient>

    <linearGradient id="knob-rim-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F3F6FA" />
      <stop offset="35%" stop-color="#7D8390" />
      <stop offset="70%" stop-color="#D4DAE4" />
      <stop offset="100%" stop-color="#3B3E47" />
    </linearGradient>

    
    <linearGradient id="jar-glass-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#C4D4E2" stop-opacity="0.52" />
      <stop offset="9%" stop-color="#EFF6FC" stop-opacity="0.34" />
      <stop offset="22%" stop-color="#9EB2C4" stop-opacity="0.14" />
      <stop offset="50%" stop-color="#DCE8F2" stop-opacity="0.08" />
      <stop offset="78%" stop-color="#98AEC2" stop-opacity="0.16" />
      <stop offset="92%" stop-color="#E7F1F8" stop-opacity="0.36" />
      <stop offset="100%" stop-color="#8FA4B8" stop-opacity="0.55" />
    </linearGradient>

    <linearGradient id="glass-streak-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72" />
      <stop offset="50%" stop-color="#FFFFFF" stop-opacity="0.36" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.06" />
    </linearGradient>

    
    <linearGradient id="chocolate-liquid-grad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#8A5A33" />
      <stop offset="30%" stop-color="#6F4322" />
      <stop offset="75%" stop-color="#472611" />
      <stop offset="100%" stop-color="#2E1608" />
    </linearGradient>

    <linearGradient id="liquid-surface-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#6F4423" />
      <stop offset="22%" stop-color="#A67144" />
      <stop offset="55%" stop-color="#8A5A33" />
      <stop offset="85%" stop-color="#9F6B3F" />
      <stop offset="100%" stop-color="#5B3519" />
    </linearGradient>

    
    <linearGradient id="matte-black-grad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#141518" />
      <stop offset="20%" stop-color="#2E3036" />
      <stop offset="48%" stop-color="#1E2025" />
      <stop offset="80%" stop-color="#32353C" />
      <stop offset="100%" stop-color="#111215" />
    </linearGradient>

    
    <linearGradient id="blade-steel-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#F2F5F8" />
      <stop offset="45%" stop-color="#9AA2AE" />
      <stop offset="100%" stop-color="#4B505A" />
    </linearGradient>

    
    <clipPath id="jar-interior-clip">
      <path d="M 113 118
               L 287 118
               L 297 308
               Q 298 326 278 334
               L 122 334
               Q 102 326 103 308 Z" />
    </clipPath>

    
    <clipPath id="liquid-clip">
      <rect x="98" y="258" width="204" height="82" />
    </clipPath>

    
    <g id="knob-ticks">
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(30 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(60 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(90 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(120 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(150 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(180 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(210 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(240 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(270 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(300 200 478)" />
      <line x1="200" y1="428" x2="200" y2="435" stroke="#B694A8" stroke-width="1.5" stroke-linecap="round" transform="rotate(330 200 478)" />
    </g>
  </defs>

  
  <ellipse cx="200" cy="532" rx="124" ry="13" fill="#0B0308" opacity="0.42" filter="url(#floor-shadow-blur)" />

  
  <g id="blender-base" filter="url(#grain-filter)">
    
    <rect x="92" y="514" width="38" height="13" rx="5" fill="#12080E" />
    <rect x="270" y="514" width="38" height="13" rx="5" fill="#12080E" />
    <rect x="184" y="518" width="32" height="10" rx="4" fill="#0E060A" opacity="0.7" />

    
    <path d="M 106 348
             L 294 348
             L 322 504
             Q 324 518 308 520
             L 92 520
             Q 76 518 78 504 Z" fill="url(#base-body-grad)" stroke="#13070E" stroke-width="1.5" />

    
    <path d="M 106 348
             L 294 348
             L 322 504
             Q 324 518 308 520
             L 92 520
             Q 76 518 78 504 Z" fill="url(#base-sheen-vert)" />

    
    <g opacity="0.14" stroke="#F4D3E6" stroke-width="0.7">
      <line x1="94" y1="382" x2="306" y2="382" />
      <line x1="90" y1="418" x2="310" y2="418" />
      <line x1="86" y1="454" x2="314" y2="454" />
      <line x1="83" y1="490" x2="317" y2="490" />
    </g>

    
    <path d="M 102 334
             Q 200 348 298 334
             L 302 356
             Q 200 370 98 356 Z" fill="url(#chrome-collar-grad)" stroke="#3B3F48" stroke-width="1" filter="url(#soft-shadow)" />
    <ellipse cx="200" cy="340" rx="98" ry="8" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.2" />

    
    <rect x="115" y="372" width="170" height="136" rx="14" fill="url(#panel-inset-grad)" stroke="#552943" stroke-width="1.2" />

    
    <g fill="#6E5A67" stroke="#180A12" stroke-width="0.8">
      <circle cx="129" cy="386" r="3.4" />
      <line x1="126.8" y1="386" x2="131.2" y2="386" stroke="#1A0B14" stroke-width="0.9" />
      <circle cx="271" cy="386" r="3.4" />
      <line x1="268.8" y1="386" x2="273.2" y2="386" stroke="#1A0B14" stroke-width="0.9" />
    </g>

    
    <rect x="174" y="378" width="52" height="18" rx="4" fill="url(#mh-plate-grad)" stroke="#FFBCE0" stroke-width="0.7" />
    <text x="200" y="391" text-anchor="middle" font-family="system-ui, -apple-system, &#39;Segoe UI&#39;, sans-serif" font-size="10.5" font-weight="800" letter-spacing="1.4" fill="#220814">MH</text>

    
    <g font-family="system-ui, -apple-system, &#39;Segoe UI&#39;, sans-serif" font-size="7.2" font-weight="700" letter-spacing="0.6" text-anchor="middle">
      <rect x="128" y="405" width="42" height="19" rx="4" fill="url(#button-grad)" stroke="#573148" stroke-width="0.9" />
      <text x="149" y="417.2" fill="#E9D6E2">ICE</text>

      <g class="mh-btn-pulse"><rect x="179" y="405" width="42" height="19" rx="4" fill="url(#button-grad)" stroke="#573148" stroke-width="0.9" />
      <text x="200" y="417.2" fill="#E9D6E2">PULSE</text></g>

      <rect x="230" y="405" width="42" height="19" rx="4" fill="url(#button-grad)" stroke="#573148" stroke-width="0.9" />
      <text x="251" y="417.2" fill="#E9D6E2">CLEAN</text>
    </g>

    
    <use href="#knob-ticks" />
  </g>

  
  <circle id="led" class="mh-pot-led" cx="268" cy="437" r="4.5" fill="#FF6EA8" stroke="#FFD6E8" stroke-width="1" filter="url(#led-glow)" />

  
  <g id="knob" transform="translate(200, 478)"><g class="mh-pot-dial">
    
    <circle cx="0" cy="0" r="34" fill="url(#knob-rim-grad)" stroke="#23252C" stroke-width="1.2" filter="url(#soft-shadow)" />
    
    <circle cx="0" cy="0" r="28.5" fill="url(#knob-face-grad)" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="0.8" />
    
    <circle cx="0" cy="0" r="21" fill="none" stroke="#4D525D" stroke-opacity="0.4" stroke-width="0.8" />
    
    <line x1="0" y1="-25" x2="0" y2="-11" stroke="#FF6EA8" stroke-width="3.2" stroke-linecap="round" />
    </g>
  </g>

  
  <g class="mh-jar-shake">
  <g id="blades" filter="url(#soft-shadow)">
    
    <ellipse cx="200" cy="322" rx="18" ry="7" fill="#32353D" stroke="#14161A" stroke-width="1" />
    <ellipse cx="200" cy="319" rx="11" ry="4.5" fill="url(#blade-steel-grad)" />
    
    <path d="M 150 322 L 192 318 L 192 325 Z" fill="url(#blade-steel-grad)" />
    <path d="M 250 322 L 208 318 L 208 325 Z" fill="url(#blade-steel-grad)" />
    <path d="M 168 311 L 197 318 L 194 323 Z" fill="#C9D1DC" />
    <path d="M 232 311 L 203 318 L 206 323 Z" fill="#C9D1DC" />
  </g>

  
  
        <g id="liquid" clip-path="url(#jar-interior-clip)">
          <rect class="mh-liquid-rect" x="96" y="334" width="208" height="0" fill="url(#chocolate-liquid-grad)"/>
          <g class="mh-wave-pos"><g class="mh-wave-slide"><path class="mh-wave" d="M90 0 Q105 -7 120 0 T150 0 T180 0 T210 0 T240 0 T270 0 T300 0 L310 10 L90 10 Z" fill="#9C6B43"/></g></g>
          <ellipse class="mh-crema" cx="200" cy="0" rx="52" ry="6" fill="#C89B6A" opacity="0.85"/>
          <ellipse class="mh-foam" cx="200" cy="0" rx="58" ry="8" fill="none" stroke="#C89B6A" stroke-width="2.5"/>
          <g class="mh-vortex-pos mh-vortex"><g transform="scale(1 0.32)"><g class="mh-vortex-spin">
            <circle cx="0" cy="0" r="42" fill="none" stroke="#C89B6A" stroke-width="4" stroke-dasharray="52 30" stroke-linecap="round"/>
            <circle cx="0" cy="0" r="27" fill="none" stroke="#3A1E0E" stroke-width="3.5" stroke-dasharray="34 22" stroke-linecap="round"/>
            <path d="M-34 8 Q0 26 36 6" fill="none" stroke="#E8C49A" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
          </g></g></g>
          <g class="mh-bubbles" fill="#E8C49A">
            <circle class="mh-bubble b1" cx="170" cy="328" r="4"/>
            <circle class="mh-bubble b2" cx="197" cy="330" r="3"/>
            <circle class="mh-bubble b3" cx="222" cy="327" r="5"/>
            <circle class="mh-bubble b4" cx="184" cy="331" r="2.4"/>
            <circle class="mh-bubble b5" cx="238" cy="329" r="2.8"/>
          </g>
        </g>
        

  
  <g id="blender-jar" filter="url(#grain-filter)">
    
    <path d="M 289 138
             Q 354 138 354 218
             Q 354 294 294 304
             L 292 282
             Q 332 276 332 218
             Q 332 162 288 162 Z" fill="url(#matte-black-grad)" stroke="#0D0E11" stroke-width="1.4" filter="url(#soft-shadow)" />

    
    <path d="M 110 112
             L 290 112
             L 302 310
             Q 304 332 280 340
             L 120 340
             Q 96 332 98 310 Z" fill="url(#jar-glass-grad)" stroke="#A7BDCE" stroke-width="1.8" />

    
    <g clip-path="url(#jar-interior-clip)">
      <rect x="118" y="114" width="14" height="224" rx="5" fill="url(#glass-streak-grad)" opacity="0.65" />
      <rect x="139" y="114" width="4.5" height="224" rx="2" fill="#FFFFFF" opacity="0.28" />
      <rect x="268" y="114" width="11" height="224" rx="4" fill="url(#glass-streak-grad)" opacity="0.48" />
      <rect x="255" y="114" width="3" height="224" rx="1.5" fill="#FFFFFF" opacity="0.18" />
    </g>

    
    <g font-family="system-ui, -apple-system, &#39;Segoe UI&#39;, sans-serif" font-size="8.5" font-weight="600" fill="#DCE8F2" opacity="0.86">
      
      <line x1="116" y1="146" x2="136" y2="146" stroke="#E8F2FA" stroke-width="1.4" />
      <line x1="116" y1="160" x2="128" y2="160" stroke="#E8F2FA" stroke-width="1" opacity="0.7" />
      <text x="140" y="149">1500 ml</text>

      
      <line x1="114" y1="194" x2="135" y2="194" stroke="#E8F2FA" stroke-width="1.4" />
      <line x1="113" y1="208" x2="126" y2="208" stroke="#E8F2FA" stroke-width="1" opacity="0.7" />
      <text x="139" y="197">1000 ml</text>

      
      <line x1="111" y1="242" x2="133" y2="242" stroke="#E8F2FA" stroke-width="1.4" />
      <line x1="110" y1="256" x2="124" y2="256" stroke="#E8F2FA" stroke-width="1" opacity="0.7" />
      <text x="137" y="245">500 ml</text>
    </g>

    
    <rect x="105" y="106" width="190" height="10" rx="4" fill="#DCE8F2" fill-opacity="0.45" stroke="#C5D8E8" stroke-width="1.2" />

    
    <path d="M 103 108
             L 114 68
             Q 118 58 130 58
             L 270 58
             Q 282 58 286 68
             L 297 108 Z" fill="url(#matte-black-grad)" stroke="#0F1013" stroke-width="1.4" filter="url(#soft-shadow)" />

    
    <rect x="101" y="101" width="198" height="9" rx="3" fill="#18191D" stroke="#3B3E47" stroke-width="0.8" />

    
    <path d="M 171 58
             L 176 34
             Q 178 29 184 29
             L 216 29
             Q 222 29 224 34
             L 229 58 Z" fill="url(#matte-black-grad)" stroke="#484C57" stroke-width="1" />
    <ellipse cx="200" cy="31" rx="18" ry="4" fill="#3D404A" stroke="#6E7482" stroke-width="0.7" />
  </g>
  </g>
</svg>
      <div class="mh-pot-status"><strong class="mh-pot-pct">0%</strong><span class="mh-pot-label">à toi de mixer</span></div>`;
    const pctEl = potWrap.querySelector(".mh-pot-pct");
    const labelEl = potWrap.querySelector(".mh-pot-label");

    let fillPct = 0; // valeur affichée (animée)
    let fillTarget = 0;
    let fillRaf = 0;
    const INNER_BOTTOM = 334, INNER_TOP = 122, INNER_H = INNER_BOTTOM - INNER_TOP;
    // Le liquide lui-même est dessiné par le moteur procédural ci-dessous
    // (niveau = surface courante) ; ici seul le compteur suit la progression.
    const renderFill = () => {
      pctEl.textContent = Math.round(fillPct) + "%";
      labelEl.textContent = mixing
        ? "ça mixe…"
        : fillPct >= 100 ? "prêt à envoyer !" : fillPct > 0 ? "ça se remplit…" : "à toi de mixer";
    };
    const animateFill = () => {
      fillRaf = requestAnimationFrame(() => {
        const diff = fillTarget - fillPct;
        if (Math.abs(diff) < 0.4) {
          fillPct = fillTarget;
          renderFill();
          fillRaf = 0;
          return;
        }
        fillPct += diff * 0.14;
        renderFill();
        animateFill();
      });
    };
    const setFill = (pct) => {
      fillTarget = clamp(pct, 0, 100);
      if (reduced()) {
        fillPct = fillTarget;
        renderFill();
        return;
      }
      if (!fillRaf) animateFill();
    };

    const computeFill = () => {
      const inp = findInputs();
      let pct = 0;
      if (inp.name && inp.name.value.trim().length >= 2) pct += 25;
      if (inp.phone && inp.phone.value.replace(/\D/g, "").length >= 6) pct += 30;
      if (inp.time && inp.time.value.trim().length >= 2) pct += 20;
      if (inp.msg && inp.msg.value.trim().length >= 3) pct += 25;
      setFill(pct);
    };

    /* Moteur procédural du liquide (portage du script fourni pour ce SVG :
       surface 3D simulée, vortex central, spirales, bulles, éclaboussures,
       vibrations machine, inertie au démarrage/à l'arrêt). Le niveau de
       base suit la progression du formulaire ; la puissance suit le cycle
       d'envoi (mixing). Aucune librairie externe. */
    const ENG = { speed: 7.8, vortexDepth: 95, wallRise: 28, vibration: 0.48, bubbles: 36, droplets: 12, spirals: 10 };
    let engineRunning = false;
    {
      const svgEl = potWrap.querySelector("svg");
      const NS = "http://www.w3.org/2000/svg";
      const defsEl = svgEl.querySelector("defs");
      const liquidEl = svgEl.querySelector("#liquid");
      const jarEl = svgEl.querySelector("#blender-jar");
      const baseEl = svgEl.querySelector("#blender-base");
      const bladesEl = svgEl.querySelector("#blades");
      const knobEl = svgEl.querySelector("#knob");
      const ledEl = svgEl.querySelector("#led");
      const indicator = knobEl.querySelector("line");
      const PI = Math.PI, TAU = PI * 2;
      const create = (tag, attrs, parent) => {
        const el = document.createElementNS(NS, tag);
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
        parent.appendChild(el);
        return el;
      };
      const setAttrs = (el, attrs) => {
        for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      };
      const rand = (a, b) => a + Math.random() * (b - a);

      // Groupe machine (vibrations) : rassemble les pièces dans l'ordre du fichier.
      const machine = create("g", { id: "blender-animation" }, svgEl);
      for (const el of [baseEl, ledEl, knobEl, bladesEl, liquidEl, jarEl]) machine.appendChild(el);
      const jarShakeEl = svgEl.querySelector(".mh-jar-shake");
      if (jarShakeEl) jarShakeEl.remove();

      // Le moteur remplace le liquide statique.
      liquidEl.replaceChildren();

      const gradient = (id, type, attrs, stops) => {
        const g = create(type, { id, ...attrs }, defsEl);
        for (const [off, col, op = 1] of stops) create("stop", { offset: off, "stop-color": col, "stop-opacity": op }, g);
        return g;
      };
      gradient("animated-chocolate", "linearGradient", { x1: "0%", y1: "0%", x2: "0%", y2: "100%" },
        [["0%", "#A66A40"], ["18%", "#89512C"], ["45%", "#693717"], ["75%", "#4C250F"], ["100%", "#2B1308"]]);
      gradient("chocolate-side-shading", "linearGradient", { x1: "0%", y1: "0%", x2: "100%", y2: "0%" },
        [["0%", "#210C04", 0.58], ["12%", "#FFD29A", 0.12], ["35%", "#FFD29A", 0.02], ["65%", "#160803", 0.03], ["89%", "#FFB875", 0.10], ["100%", "#210C04", 0.52]]);
      gradient("chocolate-vortex", "radialGradient", { cx: "50%", cy: "59%", r: "58%" },
        [["0%", "#321507"], ["22%", "#55270F"], ["50%", "#86502B"], ["80%", "#AD7044"], ["100%", "#73401F"]]);
      gradient("vortex-highlight", "linearGradient", { x1: "0%", y1: "0%", x2: "100%", y2: "0%" },
        [["0%", "#FFD6A2", 0], ["30%", "#FFD6A2", 0.8], ["65%", "#F2B27C", 0.5], ["100%", "#FFD6A2", 0]]);
      gradient("bubble-chocolate", "radialGradient", { cx: "32%", cy: "25%", r: "75%" },
        [["0%", "#FFE1BC", 0.9], ["35%", "#D99A65", 0.42], ["80%", "#8B4E28", 0.25], ["100%", "#4D220D", 0.65]]);

      const liquidBody = create("path", { fill: "url(#animated-chocolate)" }, liquidEl);
      const bodyClip = create("clipPath", { id: "animated-body-clip" }, defsEl);
      const bodyClipPath = create("path", {}, bodyClip);
      const internalFlow = create("g", { "clip-path": "url(#animated-body-clip)" }, liquidEl);
      const flowLines = [];
      for (let i = 0; i < 17; i++) {
        const line = create("path", {
          fill: "none", stroke: i % 3 === 0 ? "#321405" : "#D49762",
          "stroke-width": rand(0.7, 3.3), "stroke-linecap": "round", opacity: 0.1,
        }, internalFlow);
        flowLines.push({ element: line, frac: i / 16, phase: rand(0, TAU), speed: rand(0.65, 1.4), amplitude: rand(2, 7) });
      }
      const bubbleGroup = create("g", {}, internalFlow);
      const bubbles = [];
      for (let i = 0; i < ENG.bubbles; i++) {
        const bubble = create("circle", { fill: "url(#bubble-chocolate)", stroke: "#E3AA77", "stroke-width": 0.35, "stroke-opacity": 0.35 }, bubbleGroup);
        bubbles.push({ element: bubble, x: rand(115, 285), y: rand(245, 335), radius: rand(0.55, 2.4), phase: rand(0, TAU), speed: rand(9, 30), horizontalSpeed: rand(0.6, 1.5) });
      }
      const sideShading = create("path", { fill: "url(#chocolate-side-shading)" }, liquidEl);
      const surfacePath = create("path", { fill: "url(#chocolate-vortex)" }, liquidEl);
      const vortexLayers = [];
      const layerColors = ["#A96B3E", "#A36539", "#985A31", "#8F502A", "#824522", "#753B1C", "#673116", "#58270F", "#471E0A", "#351406"];
      for (const col of layerColors) vortexLayers.push(create("path", { fill: col, opacity: 0.65 }, liquidEl));
      const spiralGroup = create("g", {}, liquidEl);
      const spirals = [];
      for (let i = 0; i < ENG.spirals; i++) {
        const bright = i % 3 !== 0;
        const spiral = create("path", {
          fill: "none", stroke: bright ? "#E8AB72" : "#381506",
          "stroke-width": rand(0.65, 2.1), "stroke-linecap": "round", "stroke-linejoin": "round",
        }, spiralGroup);
        spirals.push({ element: spiral, phase: (i / ENG.spirals) * TAU, length: rand(0.35, 0.78), start: rand(0.12, 0.42), opacity: rand(0.16, 0.48), speed: rand(0.92, 1.08) });
      }
      const vortexCore = create("ellipse", { fill: "#2A0E04", opacity: 0 }, liquidEl);
      const vortexReflection = create("ellipse", { fill: "none", stroke: "#D99056", "stroke-width": 1.1, opacity: 0 }, liquidEl);
      const surfaceHighlights = [];
      for (let i = 0; i < 7; i++) {
        const highlight = create("path", { fill: "none", stroke: i % 2 === 0 ? "#FFD1A1" : "#F0B17A", "stroke-width": rand(0.8, 2.1), "stroke-linecap": "round" }, liquidEl);
        surfaceHighlights.push({ element: highlight, phase: rand(0, TAU), radius: rand(0.69, 0.98), length: rand(0.2, 0.72) });
      }
      const foamBubbles = [];
      for (let i = 0; i < 34; i++) {
        const bubble = create("ellipse", { fill: "#DFA16F", stroke: "#F4C596", "stroke-width": 0.35 }, liquidEl);
        foamBubbles.push({ element: bubble, angle: rand(0, TAU), radius: rand(0.28, 0.98), size: rand(0.45, 1.8), speed: rand(0.8, 1.25) });
      }
      const splashGroup = create("g", {}, liquidEl);
      const droplets = [];
      const resetDroplet = (drop, initial = false) => {
        drop.side = Math.random() > 0.5 ? 1 : -1;
        drop.x = 200 + drop.side * rand(65, 91);
        drop.height = rand(9, 54);
        drop.size = rand(0.7, 2.5);
        drop.duration = rand(0.4, 1.05);
        drop.life = initial ? rand(-2.8, 0.8) : -rand(0.25, 2.6);
        drop.drift = rand(-10, 10);
      };
      for (let i = 0; i < ENG.droplets; i++) {
        const group = create("g", { opacity: 0 }, splashGroup);
        const shape = create("ellipse", { fill: "#8E5129" }, group);
        const shine = create("ellipse", { fill: "#F3BD8D", opacity: 0.58 }, group);
        const drop = { group, shape, shine };
        resetDroplet(drop, true);
        droplets.push(drop);
      }

      let engPower = 0, engSpeed = 0, engPhase = 0, engTime = 0;
      let engPrev = performance.now();
      let engRaf = 0;
      let engLevel = INNER_BOTTOM;

      const surfacePoint = (radius, angle) => {
        const wave =
          Math.sin(angle * 3 + engPhase * 0.75) * 2.7 +
          Math.sin(angle * 5 - engPhase * 0.45) * 1.45 +
          Math.sin(angle * 7 + engPhase * 0.31) * 0.65;
        const centerX = 200 + Math.sin(engTime * 3.1) * 2.4 * engSpeed;
        const level = engLevel - ENG.wallRise * engSpeed;
        // Le vortex descend jusqu'aux lames (y≈322), quel que soit le niveau.
        const depth = Math.max(0, 322 - engLevel) * engSpeed * Math.pow(1 - radius, 0.9);
        const perspective = (2.5 + engSpeed * 9.5) * radius * Math.sin(angle);
        return {
          x: centerX + Math.cos(angle) * radius * 97,
          y: level + perspective + depth + wave * engSpeed * radius,
        };
      };
      const ptStr = (p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`;
      const surfaceRing = (radius, steps = 52) => {
        let path = "";
        for (let i = 0; i <= steps; i++) {
          const p = surfacePoint(radius, (TAU * i) / steps);
          path += (i === 0 ? "M" : "L") + ptStr(p);
        }
        return path + "Z";
      };

      const animateEngine = (now) => {
        engRaf = requestAnimationFrame(animateEngine);
        const dt = Math.min((now - engPrev) / 1000, 0.04);
        engPrev = now;
        const revealed = section.classList.contains("is-revealed") || section.getClientRects().length > 0;
        if (!revealed && !engineRunning && engSpeed === 0) return;
        engTime += dt;
        const targetPower = engineRunning ? 1 : 0;
        engPower += (targetPower - engPower) * (1 - Math.exp(-dt * 4.2));
        const accel = engineRunning ? 1.85 : 1.35;
        engSpeed += (engPower - engSpeed) * (1 - Math.exp(-dt * accel));
        if (!engineRunning && engSpeed < 0.001) { engSpeed = 0; engPower = 0; }
        engPhase += dt * ENG.speed * engSpeed * (1 + Math.sin(engTime * 2.8) * 0.045);
        engLevel = INNER_BOTTOM - (fillPct / 100) * INNER_H;

        // Corps du liquide
        let bodyPath = "";
        for (let i = 0; i <= 44; i++) {
          const p = surfacePoint(1, PI + (PI * i) / 44);
          bodyPath += (i === 0 ? "M" : "L") + ptStr(p);
        }
        bodyPath += " L305 345 L95 345 Z";
        liquidBody.setAttribute("d", bodyPath);
        sideShading.setAttribute("d", bodyPath);
        bodyClipPath.setAttribute("d", bodyPath);
        surfacePath.setAttribute("d", surfaceRing(1));
        vortexLayers.forEach((layer, i) => {
          setAttrs(layer, { d: surfaceRing(0.95 - i * 0.095, 36), opacity: 0.72 * engSpeed });
        });
        // Courants internes
        for (const line of flowLines) {
          const baseY = engLevel + line.frac * Math.max(0, 332 - engLevel);
          let path = "";
          for (let j = 0; j <= 22; j++) {
            const x = 96 + j * 9.5;
            const y =
              baseY +
              Math.sin(x * 0.038 - engPhase * line.speed + line.phase) * line.amplitude * engSpeed +
              Math.sin(x * 0.076 + engPhase * 0.55) * 1.6 * engSpeed +
              Math.exp(-Math.pow((x - 200) / 45, 2)) * 13 * engSpeed;
            path += (j === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(1);
          }
          setAttrs(line.element, { d: path, opacity: (0.07 + (flowLines.indexOf(line) % 4) * 0.025) * engSpeed });
        }
        // Bulles internes
        for (const bubble of bubbles) {
          bubble.y -= bubble.speed * engSpeed * dt;
          if (bubble.y < engLevel + 8) {
            const lo = Math.min(engLevel + 60, 328);
            bubble.y = rand(lo, 336);
            bubble.x = rand(115, 285);
          }
          const bx = bubble.x + Math.sin(engPhase * bubble.horizontalSpeed + bubble.phase) * 13 * engSpeed;
          const br = bubble.radius * (1 + Math.sin(engTime * 5 + bubble.phase) * 0.13);
          setAttrs(bubble.element, { cx: bx, cy: bubble.y, r: br, opacity: engSpeed * 0.65 });
        }
        // Spirales du vortex
        for (const spiral of spirals) {
          let path = "";
          for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const radius = clamp(spiral.start + t * spiral.length, 0.08, 0.99);
            const angle = engPhase * spiral.speed + spiral.phase + t * 2.65;
            path += (i === 0 ? "M" : "L") + ptStr(surfacePoint(radius, angle));
          }
          setAttrs(spiral.element, { d: path, opacity: spiral.opacity * engSpeed });
        }
        const center = surfacePoint(0, 0);
        setAttrs(vortexCore, {
          cx: center.x, cy: center.y,
          rx: (11 + Math.sin(engTime * 7) * 2) * engSpeed,
          ry: (5 + Math.sin(engTime * 5) * 1) * engSpeed,
          opacity: 0.88 * engSpeed,
        });
        setAttrs(vortexReflection, {
          cx: center.x, cy: center.y - 1.5,
          rx: 14 * engSpeed, ry: 6 * engSpeed, opacity: engSpeed * 0.45,
        });
        for (const hl of surfaceHighlights) {
          let path = "";
          for (let i = 0; i <= 12; i++) {
            const angle = engPhase * 0.83 + hl.phase + (hl.length * i) / 12;
            path += (i === 0 ? "M" : "L") + ptStr(surfacePoint(hl.radius, angle));
          }
          setAttrs(hl.element, { d: path, opacity: (0.35 + Math.sin(engTime * 4 + hl.phase) * 0.13) * engSpeed });
        }
        for (const bubble of foamBubbles) {
          const angle = bubble.angle + engPhase * bubble.speed;
          const radius = bubble.radius + Math.sin(engTime * 2 + bubble.angle) * 0.035;
          const p = surfacePoint(radius, angle);
          setAttrs(bubble.element, {
            cx: p.x, cy: p.y, rx: bubble.size, ry: bubble.size * 0.58,
            opacity: engSpeed * (0.42 + Math.sin(angle * 2) * 0.16),
          });
        }
        // Éclaboussures
        for (const drop of droplets) {
          if (engSpeed < 0.35) { drop.group.setAttribute("opacity", 0); continue; }
          drop.life += dt;
          if (drop.life > drop.duration) resetDroplet(drop);
          if (drop.life < 0) { drop.group.setAttribute("opacity", 0); continue; }
          const prog = drop.life / drop.duration;
          const height = 4 * prog * (1 - prog) * drop.height * engSpeed;
          const lvl = engLevel - ENG.wallRise * engSpeed;
          const dx = drop.x + drop.drift * prog;
          const dy = lvl - height;
          const stretch = 1 + Math.abs(prog - 0.5) * 1.8;
          const op = Math.pow(Math.max(0, Math.sin(prog * PI)), 0.42) * engSpeed;
          setAttrs(drop.group, { transform: `translate(${dx} ${dy})`, opacity: op });
          setAttrs(drop.shape, { rx: drop.size, ry: drop.size * stretch });
          setAttrs(drop.shine, { cx: -drop.size * 0.3, cy: -drop.size * 0.45, rx: drop.size * 0.35, ry: drop.size * 0.5 });
        }
        // Vibrations machine + molette + LED
        const strength = ENG.vibration * engSpeed;
        const vx = (Math.sin(engTime * 117) * 0.68 + Math.sin(engTime * 163) * 0.32) * strength;
        const vy = (Math.sin(engTime * 131) * 0.44 + Math.cos(engTime * 97) * 0.25) * strength;
        const rot = Math.sin(engTime * 81) * 0.105 * engSpeed;
        machine.setAttribute("transform", `translate(${vx} ${vy}) rotate(${rot} 200 520)`);
        const fillAngle = -120 + fillPct * 2.4;
        const indicatorRot = fillAngle * (1 - engPower) + 120 * engPower + Math.sin(engTime * 81) * 2 * engSpeed;
        indicator.setAttribute("transform", `rotate(${indicatorRot})`);
        const pulse = 0.85 + Math.sin(engTime * 5.3) * 0.15;
        setAttrs(ledEl, {
          opacity: engPower > 0.02 ? 0.25 + engPower * pulse * 0.75 : fillTarget >= 100 ? 1 : 0.55,
          r: 3.6 + engPower * 0.9 + engPower * Math.sin(engTime * 5.3) * 0.28,
          fill: engPower > 0.15 ? "#FF6EA8" : fillTarget >= 100 ? "#7CE8B2" : "#B45A82",
        });
      };
      engRaf = requestAnimationFrame(animateEngine);
      potWrap._cancelEngine = () => cancelAnimationFrame(engRaf);
    }

    /* Mixage à l'envoi : le blender se met en marche quand la demande part
       réellement (mêmes règles de validation que milkhouse-forms.js),
       s'arrête au succès ou à l'erreur affichés par le formulaire. */
    let mixing = false;
    let mixStartedAt = 0;
    let mixTimeout = 0;
    let mixObserver = null;
    const MIX_MIN_MS = 4200; // durée minimale du mixage, même si l'envoi est rapide
    const actuallyStopMixing = () => {
      if (!mixing) return;
      mixing = false;
      engineRunning = false;
      potWrap.classList.remove("is-mixing");
      cabinet.classList.remove("is-sending");
      // Suivi d'amorti : la surface retombe en douceur avant de se calmer.
      potWrap.classList.add("is-settling");
      window.setTimeout(() => potWrap.classList.remove("is-settling"), 760);
      if (mixTimeout) { window.clearTimeout(mixTimeout); mixTimeout = 0; }
      if (mixObserver) { mixObserver.disconnect(); mixObserver = null; }
      computeFill();
    };
    const stopMixing = (force) => {
      if (!mixing) return;
      const wait = force ? 0 : MIX_MIN_MS - (performance.now() - mixStartedAt);
      if (wait > 0) {
        window.setTimeout(() => actuallyStopMixing(), wait);
        return;
      }
      actuallyStopMixing();
    };
    const startMixing = () => {
      if (mixing || reduced()) return;
      mixing = true;
      mixStartedAt = performance.now();
      engineRunning = true;
      potWrap.classList.remove("is-settling");
      potWrap.classList.add("is-mixing");
      cabinet.classList.add("is-sending");
      launchFly();
      labelEl.textContent = "ça mixe…";
      mixObserver = new MutationObserver(() => {
        const success = form.querySelector('[role="status"]');
        const error = form.querySelector('[role="alert"]');
        if ((success && !success.hidden) || (error && !error.hidden)) stopMixing();
      });
      mixObserver.observe(form, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
      mixTimeout = window.setTimeout(stopMixing, 9000);
    };
    const onSubmitMix = () => {
      const inp = findInputs();
      const valid =
        inp.name && inp.name.value.trim() &&
        inp.phone && inp.phone.value.replace(/\D/g, "").length >= 6 &&
        inp.msg && inp.msg.value.trim();
      if (valid) startMixing();
    };
    // Capture : milkhouse-forms.js écoute aussi en capture et stoppe la
    // propagation — même phase, notre handler reste appelé après le sien.
    form.addEventListener("submit", onSubmitMix, true);

    /* ================= Mobile : tear-off booking ================= */
    const tear = document.createElement("div");
    tear.className = "mh-tear";
    tear.setAttribute("role", "group");
    tear.setAttribute("aria-label", "Choisir le jour en déchirant la feuille");
    tear.innerHTML = `
      <div class="mh-tear-binding">
        <span class="mh-tear-month"></span>
        <span class="mh-tear-arrows">
          <button type="button" class="mh-tear-arrow mh-tear-prev" aria-label="Jour précédent">‹</button>
          <button type="button" class="mh-tear-arrow mh-tear-next" aria-label="Jour suivant, déchirer la feuille">›</button>
        </span>
      </div>
      <div class="mh-tear-stage">
        <div class="mh-tear-underlay" aria-hidden="true"></div>
        <div class="mh-tear-sheet">
          <div class="mh-tear-top"><span class="mh-tear-weekday"></span><span class="mh-tear-ym"></span></div>
          <div class="mh-tear-dayline"><span class="mh-tear-day"></span><span class="mh-tear-monthname"></span></div>
          <div class="mh-tear-slotslabel">créneaux (15h–23h)</div>
          <div class="mh-tear-slots" role="group" aria-label="Choisir un créneau"></div>
          <div class="mh-tear-pullhint">tire la feuille ↓</div>
          <div class="mh-tear-curlshade" aria-hidden="true"></div>
        </div>
      </div>`;
    const sheet = tear.querySelector(".mh-tear-sheet");
    const underlay = tear.querySelector(".mh-tear-underlay");
    underlay.innerHTML = `
      <div class="mh-tear-top"><span class="mh-tear-weekday"></span><span class="mh-tear-ym"></span></div>
      <div class="mh-tear-dayline"><span class="mh-tear-day"></span><span class="mh-tear-monthname"></span></div>`;
    const monthEl = tear.querySelector(".mh-tear-month");
    const weekdayEl = tear.querySelector(".mh-tear-weekday");
    const ymEl = tear.querySelector(".mh-tear-ym");
    const dayEl = tear.querySelector(".mh-tear-day");
    const monthNameEl = tear.querySelector(".mh-tear-monthname");
    const slotsEl = tear.querySelector(".mh-tear-slots");
    const curlEl = tear.querySelector(".mh-tear-curlshade");
    const prevBtn = tear.querySelector(".mh-tear-prev");
    const nextBtn = tear.querySelector(".mh-tear-next");

    const SHEET_COLORS = ["#FF6EA8", "#2A1220", "#FFDCEB", "#FFF4F8"];
    const slotBtns = SLOTS.map((slot) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mh-tear-slot";
      b.textContent = slot;
      b.dataset.slot = slot;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => selectSlot(slot));
      slotsEl.appendChild(b);
      return b;
    });

    const today0 = () => {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      return d;
    };
    let dayOffset = 0;
    let selectedSlot = "18h00";
    const dateFor = (off) => {
      const d = today0();
      d.setDate(d.getDate() + off);
      return d;
    };
    const syncTimeInput = (force) => {
      const inp = findInputs();
      if (!inp.time || !selectedSlot) return;
      // Sans force (montage/bascule) : ne jamais écraser une heure déjà tapée.
      if (!force && inp.time.value.trim()) return;
      const d = dateFor(dayOffset);
      inp.time.value = `${FR_WEEK_SHORT[d.getDay()]} ${d.getDate()} ${FR_MONTH_SHORT[d.getMonth()]} · ${selectedSlot}`;
      inp.time.dispatchEvent(new Event("input", { bubbles: true }));
    };
    const renderSheet = (sheetEl, off) => {
      const d = dateFor(off);
      const color = SHEET_COLORS[((off % SHEET_COLORS.length) + SHEET_COLORS.length) % SHEET_COLORS.length];
      const dark = color === "#2A1220";
      sheetEl.dataset.dark = dark ? "true" : "false";
      sheetEl.style.background = color;
      sheetEl.style.color = dark ? "#FFF4F8" : "#2A1220";
      sheetEl.querySelector(".mh-tear-weekday").textContent = FR_WEEK[d.getDay()];
      sheetEl.querySelector(".mh-tear-ym").textContent =
        FR_MONTH_SHORT[d.getMonth()].replace(".", "") + " " + d.getFullYear();
      sheetEl.querySelector(".mh-tear-day").textContent = String(d.getDate());
      sheetEl.querySelector(".mh-tear-monthname").textContent = FR_MONTH[d.getMonth()];
    };
    const renderTear = () => {
      const d = dateFor(dayOffset);
      monthEl.textContent = `${FR_MONTH[d.getMonth()]} ${d.getFullYear()}`;
      renderSheet(sheet, dayOffset);
      renderSheet(underlay, dayOffset + 1);
      for (const b of slotBtns) {
        const on = b.dataset.slot === selectedSlot;
        b.setAttribute("aria-pressed", on ? "true" : "false");
      }
      prevBtn.disabled = dayOffset <= 0;
    };
    function selectSlot(slot) {
      selectedSlot = slot;
      renderTear();
      syncTimeInput(true);
    }

    // Drag de déchirure (source : tearDistance 110px, feuille qui se déforme).
    const TEAR_DIST = 110;
    let tearDrag = null;
    const tearTransform = (dx, dy) => {
      const p = clamp(dy / TEAR_DIST, 0, 1);
      const rot = clamp(dx * 0.04, -8, 8) + p * 5;
      const skew = clamp(dx * 0.02, -6, 6);
      const ty = Math.max(0, dy) * 0.9;
      return `translate(${clamp(dx * 0.3, -30, 30)}px, ${ty}px) rotate(${rot}deg) skewX(${skew}deg)`;
    };
    sheet.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      tearDrag = { id: e.pointerId, startX: e.clientX, startY: e.clientY };
      sheet.style.transition = "none";
      try { sheet.setPointerCapture(e.pointerId); } catch (_) {}
    });
    sheet.addEventListener("pointermove", (e) => {
      if (!tearDrag || e.pointerId !== tearDrag.id) return;
      const dx = e.clientX - tearDrag.startX;
      const dy = e.clientY - tearDrag.startY;
      if (dy > 6 && e.cancelable) e.preventDefault();
      sheet.style.transform = tearTransform(dx, dy);
      curlEl.style.opacity = String(clamp(dy / TEAR_DIST, 0, 1) * 0.55);
    });
    const endTear = (e) => {
      if (!tearDrag || e.pointerId !== tearDrag.id) return;
      const dy = e.clientY - tearDrag.startY;
      const startX = tearDrag.startX;
      tearDrag = null;
      if (reduced()) {
        if (dy >= TEAR_DIST) { dayOffset++; renderTear(); syncTimeInput(true); }
        sheet.style.transform = "";
        curlEl.style.opacity = "0";
        return;
      }
      if (dy >= TEAR_DIST) {
        sheet.style.transition = "transform .5s cubic-bezier(.5,-0.1,.8,.4), opacity .5s ease";
        sheet.style.transform = `translate(${clamp((e.clientX - startX) * 0.3, -30, 30)}px, 150%) rotate(7deg)`;
        sheet.style.opacity = "0";
        window.setTimeout(() => {
          dayOffset = Math.min(dayOffset + 1, 30);
          sheet.style.transition = "none";
          sheet.style.opacity = "0";
          sheet.style.transform = "translateY(-14px)";
          renderTear();
          syncTimeInput(true);
          requestAnimationFrame(() => {
            sheet.style.transition = "transform .45s cubic-bezier(.2,1.6,.35,1), opacity .35s ease";
            sheet.style.opacity = "1";
            sheet.style.transform = "";
            curlEl.style.opacity = "0";
          });
        }, 360);
      } else {
        sheet.style.transition = "transform .45s cubic-bezier(.2,1.6,.35,1)";
        sheet.style.transform = "";
        curlEl.style.opacity = "0";
      }
    };
    sheet.addEventListener("pointerup", endTear);
    sheet.addEventListener("pointercancel", endTear);
    prevBtn.addEventListener("click", () => {
      if (dayOffset <= 0) return;
      dayOffset--;
      renderTear();
      syncTimeInput(true);
    });
    nextBtn.addEventListener("click", () => {
      if (dayOffset >= 30) return;
      dayOffset++;
      renderTear();
      syncTimeInput(true);
    });

    /* Sélecteur d'heure desktop : pills par demi-heures (15h–23h) tactiles,
       synchronisées sur le champ texte existant (envoi inchangé). */
    const timePills = document.createElement("div");
    timePills.className = "mh-time-pills";
    timePills.setAttribute("role", "group");
    timePills.setAttribute("aria-label", "Choisir l'heure souhaitée");
    const DESKTOP_SLOTS = [];
    for (let h = 15; h <= 22; h++) DESKTOP_SLOTS.push(`${h}h00`, `${h}h30`);
    DESKTOP_SLOTS.push("23h00");
    const timePillBtns = DESKTOP_SLOTS.map((slot) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mh-time-pill";
      b.textContent = slot;
      b.dataset.slot = slot;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        for (const x of timePillBtns) x.setAttribute("aria-pressed", x === b ? "true" : "false");
        const inp = findInputs();
        if (inp.time) {
          inp.time.value = slot;
          inp.time.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
      timePills.appendChild(b);
      return b;
    });
    {
      const inp0 = findInputs();
      if (inp0.time && inp0.time.parentElement) inp0.time.before(timePills);
    }

    /* ================= PC : casiers façon Tactile Forms ================= */
    /* PC : clone fidèle du premier objet Tactile Forms (casiers .tf-ph de la
       preview, DOM + <style> d'origine injectés tels quels), puis adaptation
       contenu : 3 casiers = nos 3 types de demande, champs réels du
       formulaire branchés dans le papier, enveloppe volante à l'envoi. */
    /* PC : copie conforme du premier objet Tactile Forms (.tf-ph de la preview) —
       DOM + <style> d'origine injectés tels quels, aucun contenu modifié.
       Seul le câblage d'état de la source est réimplémenté ici :
       sélection d'un casier (glow + FOR), envol du papier, état terminé. */
    const cabinet = document.createElement("div");
    cabinet.className = "mh-cubby-cabinet";
    cabinet.setAttribute("aria-label", "Casiers à messages façon Tactile Forms");
    cabinet.innerHTML = `<div class="tf-ph" style="width:100%;--ph-stage:rgb(14, 90, 67)"><style>@font-face { font-family: 'fpArchivo'; font-style: normal; font-weight: 400 900; font-stretch: 62% 125%; font-display: swap; src: url(https://fonts.gstatic.com/s/archivo/v25/k3kQo8UDI-1M0wlSfdnoLmvDIaI.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCormorant'; font-style: italic; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/cormorantgaramond/v21/co3ZmX5slCNuHLi8bLeY9MK7whWMhyjYrEtImSqn7B6D.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCormorant'; font-style: italic; font-weight: 600; font-display: swap; src: url(https://fonts.gstatic.com/s/cormorantgaramond/v21/co3ZmX5slCNuHLi8bLeY9MK7whWMhyjYrEtImSqn7B6D.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCormorant'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/cormorantgaramond/v21/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtKky2F7g.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCormorant'; font-style: normal; font-weight: 600; font-display: swap; src: url(https://fonts.gstatic.com/s/cormorantgaramond/v21/co3bmX5slCNuHLi8bLeY9MK7whWMhyjYqXtKky2F7g.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCourier'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/courierprime/v11/u-450q2lgwslOqpF_6gQ8kELawFpWs39pvk.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpCourier'; font-style: normal; font-weight: 700; font-display: swap; src: url(https://fonts.gstatic.com/s/courierprime/v11/u-4k0q2lgwslOqpF_6gQ8kELY7pMT-Dfq9PrNX0.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpInter'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpInter'; font-style: normal; font-weight: 500; font-display: swap; src: url(https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpInter'; font-style: normal; font-weight: 600; font-display: swap; src: url(https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpInter'; font-style: normal; font-weight: 700; font-display: swap; src: url(https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpJetBrains'; font-style: normal; font-weight: 500; font-display: swap; src: url(https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwgknk-4.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpJetBrains'; font-style: normal; font-weight: 700; font-display: swap; src: url(https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPxDcwgknk-4.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpMarker'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/permanentmarker/v16/Fh4uPib9Iyv2ucM6pGQMWimMp004La2Cf5b6jlg.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpPinyon'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/pinyonscript/v24/6xKpdSJbL9-e9LuoeQiDRQR8WOXaOqTimDc.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpShareTech'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/sharetechmono/v16/J7aHnp1uDWRBEqV98dVQztYldFcLowEFA87Heg.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
@font-face { font-family: 'fpVT323'; font-style: normal; font-weight: 400; font-display: swap; src: url(https://fonts.gstatic.com/s/vt323/v18/pxiKyp0ihIEF2isfFJXUdVNF.woff2) format('woff2'); unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD; }
.tf-ph{position:relative;display:block;width:100%;container-type:inline-size}
.tf-ph,.tf-ph *,.tf-ph *::before,.tf-ph *::after{box-sizing:border-box}
.tf-ph .ph-stage{--ink:#1D2130;--red:#8E3B22;--err:#B42318;--r0:-1.8deg;--sh:color-mix(in srgb,var(--ph-stage) 25%,#000);
  position:relative;overflow:hidden;width:100%;min-height:660px;padding:78px max(16px,env(safe-area-inset-right,0px)) 54px max(16px,env(safe-area-inset-left,0px));
  background:radial-gradient(120% 90% at 50% 10%,rgba(255,255,255,.42),rgba(255,255,255,0) 55%),radial-gradient(120% 90% at 50% 10%,rgba(0,0,0,0) 55%,rgba(0,0,0,.4)),var(--ph-stage);
  background-blend-mode:overlay,normal,normal;
  font:400 15px/1.6 fpInter,system-ui,-apple-system,"Segoe UI",sans-serif;color:var(--ink);text-align:left;letter-spacing:normal;text-transform:none;font-style:normal}
.tf-ph .ph-defs{position:absolute;width:0;height:0;overflow:hidden}
.tf-ph .ph-tex{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.55;will-change:transform}
.tf-ph .ph-sr{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}
.tf-ph .ph-form{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;max-width:880px;margin:0 auto}

.tf-ph .ph-wall{position:relative;width:min(var(--ph-ww),100%);min-width:0;margin:14px 0 0;padding:22px 22px 0;border-radius:5px;
  box-shadow:0 2px 0 rgba(20,10,0,.4),0 28px 46px -14px rgba(0,22,12,.8),0 80px 100px -40px rgba(0,16,9,.75);
  box-shadow:0 2px 0 rgba(20,10,0,.4),0 28px 46px -14px color-mix(in srgb,var(--sh) 80%,transparent),0 80px 100px -40px color-mix(in srgb,var(--sh) 75%,transparent)}
.tf-ph .ph-wood{position:absolute;inset:0;border-radius:inherit;overflow:hidden;will-change:transform}
.tf-ph .ph-wood svg,.tf-ph .ph-cap svg{display:block;width:100%;height:100%}
.tf-ph .ph-wall::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:2;
  box-shadow:inset 0 2px 0 rgba(255,228,184,.38),inset 2px 0 0 rgba(255,228,184,.16),inset -2px 0 0 rgba(30,12,0,.25),inset 0 -2px 0 rgba(30,12,0,.4)}
.tf-ph .ph-cap{position:absolute;left:-12px;right:-12px;top:-14px;height:18px;border-radius:3px;overflow:hidden;z-index:3;box-shadow:0 5px 9px rgba(25,10,0,.5),0 1px 0 rgba(0,0,0,.3)}
.tf-ph .ph-cap::after{content:"";position:absolute;inset:0;box-shadow:inset 0 2px 0 rgba(255,236,204,.5),inset 0 -3px 0 rgba(40,18,0,.3)}
.tf-ph .ph-grid{position:relative;z-index:1;display:grid;grid-template-columns:repeat(var(--ph-gd),minmax(0,1fr));column-gap:16px}
.tf-ph .ph-plinth{position:relative;z-index:1;height:40px;margin:0 -22px;border-radius:0 0 5px 5px;
  background:linear-gradient(rgba(26,12,2,.55),rgba(26,12,2,.3) 35%,rgba(26,12,2,.42));box-shadow:inset 0 10px 12px -7px rgba(0,0,0,.75)}

.tf-ph .ph-cub{position:relative;display:flex;flex-direction:column;min-width:0;cursor:pointer;outline:none;-webkit-tap-highlight-color:transparent;
  grid-column:span var(--sd);--dl:var(--dld);--dr:var(--drd);--dt:var(--dtd);--db:var(--dbd);--f:var(--fd)}
.tf-ph .ph-open{position:relative;display:block;aspect-ratio:var(--ard);isolation:isolate;border-radius:2px}
.tf-ph .ph-open::before{content:"";position:absolute;inset:-5px;z-index:9;pointer-events:none;border:5px solid;border-radius:4px;
  border-color:rgba(28,12,2,.62) rgba(255,214,160,.22) rgba(255,222,172,.45) rgba(40,18,4,.38)}
.tf-ph .ph-open>i{position:absolute;inset:0;display:block}
.tf-ph .ph-bk{background:linear-gradient(rgba(18,9,2,.88),rgba(30,15,4,.78) 60%,rgba(44,23,7,.7));clip-path:inset(var(--dt) var(--dr) var(--db) var(--dl))}
.tf-ph .ph-ceil{background:linear-gradient(rgba(8,4,1,.95),rgba(20,10,2,.9));clip-path:polygon(0 0,100% 0,calc(100% - var(--dr)) var(--dt),var(--dl) var(--dt))}
.tf-ph .ph-lw{background:linear-gradient(90deg,rgba(34,17,4,.74),rgba(16,8,2,.9));clip-path:polygon(0 0,var(--dl) var(--dt),var(--dl) calc(100% - var(--db)),0 100%)}
.tf-ph .ph-rw{background:linear-gradient(270deg,rgba(60,32,10,.6),rgba(24,12,3,.88));clip-path:polygon(100% 0,100% 100%,calc(100% - var(--dr)) calc(100% - var(--db)),calc(100% - var(--dr)) var(--dt))}
.tf-ph .ph-flr{background:linear-gradient(rgba(26,13,3,.75),rgba(86,48,16,.4));clip-path:polygon(0 100%,var(--dl) calc(100% - var(--db)),calc(100% - var(--dr)) calc(100% - var(--db)),100% 100%)}
.tf-ph .ph-amb{background:radial-gradient(70% 70% at 50% 0%,rgba(255,214,160,.12),rgba(255,214,160,0) 70%),radial-gradient(90% 55% at 50% 100%,rgba(255,206,150,.2),rgba(255,206,150,0) 72%)}
.tf-ph .ph-glow,.tf-ph .ph-bre,.tf-ph .ph-flash{mix-blend-mode:screen;opacity:0;pointer-events:none}
.tf-ph .ph-glow{background:radial-gradient(58% 85% at 50% 0%,rgba(255,198,106,.95),rgba(255,150,48,.5) 45%,rgba(255,120,30,0) 78%),radial-gradient(64% 46% at 50% 100%,rgba(255,176,80,.55),rgba(255,140,40,0) 75%);transition:opacity .5s ease}
.tf-ph .ph-bre{background:radial-gradient(60% 90% at 50% 0%,rgba(255,196,104,.9),rgba(255,150,48,.35) 50%,rgba(255,120,30,0) 80%)}
.tf-ph .ph-flash{background:radial-gradient(70% 90% at 50% 10%,rgba(255,236,180,.95),rgba(255,180,80,.5) 50%,rgba(255,150,40,0) 85%)}
.tf-ph .ph-wash{background:radial-gradient(70% 90% at 50% 0%,rgba(255,190,100,.42),rgba(255,160,60,0) 75%);mix-blend-mode:screen;opacity:0;transition:opacity .5s ease}
.tf-ph .ph-ao{box-shadow:inset 0 10px 16px -4px rgba(0,0,0,.62),inset 0 0 0 1px rgba(0,0,0,.5),inset 9px 0 12px -7px rgba(0,0,0,.45),inset -9px 0 12px -7px rgba(0,0,0,.45);border-radius:2px}
.tf-ph .ph-cub .ph-glow{opacity:.13}
.tf-ph .ph-cub.ph-on .ph-glow{opacity:1}
.tf-ph .ph-cub.ph-on .ph-wash{opacity:1}
.tf-ph .ph-cub:not(.ph-on):hover .ph-glow{opacity:.36}
.tf-ph .ph-cub.ph-breath .ph-bre{animation:ph-breath 4.6s ease-in-out infinite alternate}
.tf-ph.ph-paused .ph-bre{animation-play-state:paused}
@keyframes ph-breath{0%{opacity:.08}100%{opacity:.3}}
.tf-ph .ph-open>i.ph-lamp{inset:auto;left:50%;top:0;width:38px;height:8px;margin-left:-19px;z-index:8;border-radius:0 0 10px 10px;
  background:linear-gradient(#ECCF82,#B48A35 60%,#77561C);box-shadow:0 2px 3px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,246,210,.7)}
.tf-ph .ph-lamp::after{content:"";position:absolute;left:6px;right:6px;bottom:-2px;height:3px;border-radius:2px;background:#4E3913;transition:background .4s,box-shadow .4s}
.tf-ph .ph-cub.ph-on .ph-lamp::after{background:#FFEAB0;box-shadow:0 0 8px 2px rgba(255,196,96,.95),0 0 24px 7px rgba(255,160,60,.55)}

.tf-ph .ph-files{position:absolute;inset:0;display:block}
.tf-ph .ph-fc{position:absolute;display:block;left:var(--x);bottom:calc(var(--db) * var(--z) + 2%);width:calc(var(--w) / var(--f));height:var(--h);
  transform-origin:50% 100%;transform:rotate(var(--r)) scale(calc(1 - var(--z) * .14));border-radius:1.5px;
  background:linear-gradient(rgba(142,59,34,.6),rgba(142,59,34,.6)) 50% 12%/74% 1.5px no-repeat,repeating-linear-gradient(rgba(142,59,34,0) 0 8px,rgba(142,59,34,.17) 8px 9px) 50% 88%/80% 64% no-repeat,
    linear-gradient(rgba(255,250,236,.55),rgba(255,250,236,0) 30%,rgba(60,36,10,0) 66%,rgba(60,36,10,.24)),#F5EBD3;
  box-shadow:-4px 3px 9px rgba(0,0,0,.5),0 0 0 .5px rgba(90,60,20,.35);filter:brightness(.8) saturate(.92);transition:filter .5s ease}
.tf-ph .ph-fc.ph-flat{bottom:-4%;height:42%;z-index:1;transform-origin:50% 100%;transform:perspective(260px) rotateX(64deg) rotate(var(--r));filter:brightness(.9);
  background:linear-gradient(#F7EED9,#E6D7B6);box-shadow:0 0 0 .5px rgba(90,60,20,.35)}
.tf-ph .ph-fc.ph-new{bottom:auto;transform-origin:50% 50%;transform:rotate(var(--r));display:flex;align-items:center;justify-content:center;
  background:linear-gradient(rgba(255,255,255,.7),rgba(255,255,255,0)) 0 0/100% 2px no-repeat,linear-gradient(#F6EDD8,#FBF6EA 35%,#F1E5CA);box-shadow:-2px 3px 6px rgba(0,0,0,.5),0 0 0 .5px rgba(90,60,20,.4)}
.tf-ph .ph-fc.ph-new b,.tf-ph .ph-flip b{font-family:fpCourier,"Courier New",monospace;font-weight:700;color:#2A2E3C;white-space:nowrap;letter-spacing:.02em}
.tf-ph .ph-cub.ph-on .ph-fc{filter:brightness(1.02)}

.tf-ph .ph-rail{position:relative;display:flex;align-items:center;justify-content:center;height:44px}
.tf-ph .ph-rail::before,.tf-ph .ph-rail::after{content:"";flex:1 1 0;min-width:0}
.tf-ph .ph-rail::after{min-width:37px}
.tf-ph .ph-plate{position:relative;display:inline-flex;align-items:center;gap:8px;min-width:0;height:26px;padding:1px 17px 0 18px;border:1px solid #876722;border-radius:3px;
  background:linear-gradient(100deg,rgba(255,255,235,0) 30%,rgba(255,252,230,.5) 44%,rgba(255,255,235,0) 58%) -130% 0/260% 100% no-repeat,linear-gradient(#F3DA8E,#E2C06C 24%,#C9A24B 56%,#B38B37 82%,#A57E2E);
  box-shadow:inset 0 1px 0 rgba(255,250,222,.85),inset 0 -1px 0 rgba(90,60,10,.45),0 1px 0 rgba(255,226,180,.22),0 2px 4px rgba(30,14,0,.55);
  font:800 12.5px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:75%;letter-spacing:.155em;text-transform:uppercase;white-space:nowrap;
  color:#44300B;text-shadow:0 1px 0 rgba(255,246,210,.65),0 -1px 0 rgba(80,52,8,.3);transition:filter .45s ease,box-shadow .45s ease}
.tf-ph .ph-plate::before,.tf-ph .ph-plate::after{content:"";position:absolute;top:50%;width:6px;height:6px;margin-top:-3px;border-radius:50%;
  background:linear-gradient(45deg,transparent 40%,rgba(70,45,5,.85) 41% 59%,transparent 60%),radial-gradient(circle at 35% 35%,#FFF3C4,#C9A24B 60%,#7A5A1C);box-shadow:0 0 0 .5px rgba(70,45,5,.55)}
.tf-ph .ph-plate::before{left:5px}
.tf-ph .ph-plate::after{right:5px}
.tf-ph .ph-plate .ph-no{flex:none;padding-right:8px;font-weight:700;letter-spacing:.08em;border-right:1px solid rgba(90,60,10,.5);box-shadow:1px 0 0 rgba(255,244,205,.55)}
.tf-ph .ph-pl{min-width:0;overflow:hidden;text-overflow:ellipsis}
.tf-ph .ph-cub:hover .ph-plate{filter:brightness(1.06)}
.tf-ph .ph-cub.ph-on .ph-plate{filter:brightness(1.17) saturate(1.12);box-shadow:inset 0 1px 0 rgba(255,250,222,.95),inset 0 -1px 0 rgba(90,60,10,.4),0 2px 4px rgba(30,14,0,.5),0 0 16px rgba(255,196,96,.5)}
.tf-ph .ph-cub:active .ph-plate{transform:translateY(1px)}
.tf-ph .ph-flag{position:absolute;right:11px;bottom:10px;width:4px;height:25px;border-radius:2px;transform-origin:50% calc(100% - 2px);transform:rotate(-90deg);
  background:linear-gradient(90deg,#8C6A26,#F0D488 45%,#A57E2E);box-shadow:1px 1px 2px rgba(20,10,0,.55);transition:transform .5s cubic-bezier(.3,1.7,.55,1)}
.tf-ph .ph-flag::before{content:"";position:absolute;left:3px;top:0;width:14px;height:10px;border-radius:1px 3px 3px 1px;
  background:linear-gradient(#F6E09A,#C9A24B 55%,#A57E2E);box-shadow:inset 0 0 0 1px rgba(90,60,10,.45);clip-path:polygon(0 0,100% 0,70% 50%,100% 100%,0 100%)}
.tf-ph .ph-flag::after{content:"";position:absolute;left:-2px;bottom:-2px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#FFF1BF,#C9A24B 55%,#6D4F17)}
.tf-ph .ph-cub.ph-on .ph-flag{transform:rotate(0deg)}
.tf-ph .ph-cub:focus-visible .ph-open{outline:3px solid #FFE3A0;outline-offset:5px}
.tf-ph .ph-cub:focus-visible .ph-plate{outline:2px solid #FFE3A0;outline-offset:3px}

.tf-ph .ph-note{position:relative;z-index:4;width:min(520px,100%);margin-top:-40px;transform:rotate(var(--r0))}
.tf-ph .ph-note.ph-away{visibility:hidden;opacity:0}
.tf-ph .ph-curl{position:absolute;inset:0;pointer-events:none}
.tf-ph .ph-curl::before,.tf-ph .ph-curl::after{content:"";position:absolute;bottom:16px;width:46%;height:30%;
  box-shadow:0 18px 22px rgba(0,22,12,.6);box-shadow:0 18px 22px color-mix(in srgb,var(--sh) 60%,transparent)}
.tf-ph .ph-curl::before{left:14px;transform:rotate(-4deg)}
.tf-ph .ph-curl::after{right:14px;transform:rotate(4deg)}
.tf-ph .ph-paper{position:relative;padding:20px 32px 22px;border-radius:2px;
  background:linear-gradient(172deg,rgba(255,255,255,.6),rgba(255,255,255,0) 28%,rgba(120,90,40,0) 70%,rgba(120,90,40,.08)),#FBF6EA;
  box-shadow:0 1px 1px rgba(40,25,0,.2),0 5px 12px rgba(0,30,15,.24),0 20px 36px rgba(0,25,12,.34);
  box-shadow:0 1px 1px rgba(40,25,0,.2),0 5px 12px color-mix(in srgb,var(--sh) 24%,transparent),0 20px 36px color-mix(in srgb,var(--sh) 34%,transparent)}
.tf-ph .ph-grain{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.5;mix-blend-mode:multiply;will-change:transform}
.tf-ph .ph-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding-bottom:8px;margin-bottom:6px;border-bottom:2px solid var(--red);box-shadow:0 3px 0 #FBF6EA,0 4px 0 var(--red)}
.tf-ph .ph-brand{min-width:0;font:800 13px/1.1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:78%;letter-spacing:.26em;text-transform:uppercase;color:var(--red)}
.tf-ph .ph-brand i{font-style:normal;margin:0 .25em}
.tf-ph .ph-serial{font:700 15px/1 fpCourier,"Courier New",monospace;color:#B23A26;letter-spacing:.05em;white-space:nowrap}
.tf-ph .ph-serial b{font-weight:700}
.tf-ph .ph-body{display:grid}
.tf-ph .ph-fields,.tf-ph .ph-done{grid-area:1/1;min-width:0}
.tf-ph .ph-row{position:relative;display:grid;grid-template-columns:78px minmax(0,1fr);align-items:end;min-height:46px;border-bottom:1px solid rgba(142,59,34,.32)}
.tf-ph .ph-lab{align-self:end;margin:0;padding-bottom:13px;font:800 11.5px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:80%;letter-spacing:.2em;text-transform:uppercase;color:var(--red);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tf-ph .ph-row input{display:block;width:100%;min-width:0;height:44px;margin:0;padding:12px 4px 6px;border:0;border-radius:0;outline:none;background:transparent;box-shadow:none;-webkit-appearance:none;appearance:none;
  font:400 17px/1.2 fpCourier,"Courier New",monospace;letter-spacing:normal;color:var(--ink);caret-color:#B23A26}
.tf-ph .ph-row input:-webkit-autofill{-webkit-text-fill-color:#1D2130;box-shadow:inset 0 0 0 60px #FBF6EA;transition:background-color 99999s}
.tf-ph .ph-row input::placeholder,.tf-ph .ph-row textarea::placeholder{color:#9A8E7A;opacity:1}
.tf-ph .ph-row:focus-within{background:linear-gradient(rgba(214,160,40,0) 15%,rgba(214,160,40,.14));border-bottom-color:#B07A12;box-shadow:0 1px 0 #B07A12}
.tf-ph .ph-row:focus-within::before{content:"";position:absolute;left:-15px;top:10px;bottom:8px;width:3px;border-radius:2px;background:#C98B16}
.tf-ph .ph-forv{align-self:end;padding:0 4px 11px;font:400 17px/1.2 fpCourier,"Courier New",monospace;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tf-ph .ph-forv.ph-hint{color:#8F836F;font-style:italic}
.tf-ph .ph-msg{display:block;padding-top:12px;border-bottom:0}
.tf-ph .ph-msg .ph-lab{display:block;padding:0 0 4px}
.tf-ph .ph-msg textarea{display:block;width:100%;height:94px;margin:0;padding:2px 4px 0;border:0;border-radius:0;outline:none;resize:none;overflow:auto;box-shadow:none;-webkit-appearance:none;appearance:none;
  font:400 17px/30px fpCourier,"Courier New",monospace;letter-spacing:normal;color:var(--ink);caret-color:#B23A26;
  background:transparent linear-gradient(rgba(142,59,34,0) 29px,rgba(142,59,34,.32) 29px) 0 2px/100% 30px local}
.tf-ph .ph-msg textarea[readonly]{caret-color:transparent;cursor:default}
.tf-ph .ph-msg.mh-order-mode textarea.ph-msg-locked{position:absolute;width:1px;height:1px;margin:0;padding:0;opacity:0;overflow:hidden;pointer-events:none}
.tf-ph .mh-order-ui{display:block;min-width:0;max-width:100%}
.tf-ph .ph-msg{min-width:0;max-width:100%}
.tf-ph #demande{width:100%;min-width:0;max-width:100%}
.tf-ph #demande > *{min-width:0;max-width:100%}
.tf-ph .mh-order-lock{display:block;width:100%;max-width:100%;min-width:0;padding:2px 4px 0;white-space:pre-wrap;overflow-wrap:anywhere;user-select:none;-webkit-user-select:none;cursor:default;
  font:400 17px/30px fpCourier,"Courier New",monospace;letter-spacing:normal;color:var(--ink);
  background:transparent linear-gradient(rgba(142,59,34,0) 29px,rgba(142,59,34,.32) 29px) 0 2px/100% 30px local}
.tf-ph .mh-order-lock .mh-orow{display:flex;align-items:baseline;gap:8px;height:30px;line-height:30px;min-width:0;max-width:100%;overflow:hidden;white-space:nowrap}
.tf-ph .mh-order-lock .mh-otext{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
.tf-ph .mh-order-lock .mh-oprice{flex:none;white-space:nowrap}
.tf-ph .mh-order-lock .mh-omore{display:block;font-style:italic;color:#8F836F;overflow:hidden;text-overflow:ellipsis}
.tf-ph .mh-order-lock .mh-ototal{font-weight:800}
.tf-ph .mh-order-lock .mh-ototal .mh-oprice{color:#B23A26}
.tf-ph .mh-order-note-lab{display:block;margin-top:10px;font:800 11.5px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:80%;letter-spacing:.2em;text-transform:uppercase;color:var(--red)}
.tf-ph .ph-msg textarea.mh-order-note{display:block;width:100%;height:34px;min-height:34px;margin:0;padding:2px 4px 0;border:0;border-bottom:1px solid rgba(142,59,34,.32);border-radius:0;outline:none;resize:none;overflow:hidden;box-shadow:none;-webkit-appearance:none;appearance:none;
  font:400 17px/30px fpCourier,"Courier New",monospace;letter-spacing:normal;color:var(--ink);caret-color:#B23A26;background:transparent}
.tf-ph .ph-msg textarea.mh-order-note::placeholder{color:#8F836F;font-style:italic}
.tf-ph .ph-msg:focus-within{box-shadow:none}
.tf-ph .ph-err{position:absolute;right:2px;bottom:13px;font:700 14px/1 fpCourier,"Courier New",monospace;color:var(--err);white-space:nowrap;pointer-events:none;
  opacity:0;transform:translateY(3px) rotate(-1.5deg);transition:opacity .2s ease,transform .2s ease}
.tf-ph .ph-bad .ph-err{opacity:1;transform:rotate(-1.5deg)}
.tf-ph .ph-row.ph-bad{border-bottom-color:rgba(180,35,24,.75)}
.tf-ph .ph-bad input::placeholder,.tf-ph .ph-bad textarea::placeholder{color:transparent}
.tf-ph .ph-for .ph-err{left:82px;right:auto;bottom:12px}
.tf-ph .ph-for.ph-bad .ph-forv{visibility:hidden}
.tf-ph .ph-msg .ph-err{top:12px;bottom:auto}
.tf-ph .ph-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-top:14px}
.tf-ph .ph-foot .ph-brass{margin-left:auto}
.tf-ph .ph-fine{flex:none;white-space:nowrap;font:700 10.5px/1.6 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:85%;letter-spacing:.18em;text-transform:uppercase;color:var(--red)}
.tf-ph .ph-fine i{font:400 14px/1 fpCourier,"Courier New",monospace;font-style:normal;letter-spacing:0;text-transform:none;color:var(--ink);margin:0 10px 0 4px}
.tf-ph .ph-brass{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:48px;margin:0;padding:0 22px;border:1px solid #7C5B1D;border-radius:7px;cursor:pointer;-webkit-appearance:none;appearance:none;
  background:linear-gradient(100deg,rgba(255,255,235,0) 35%,rgba(255,252,228,.55) 48%,rgba(255,255,235,0) 60%) -160% 0/260% 100% no-repeat,linear-gradient(#F6E3A0,#DDB862 30%,#C39A45 62%,#A57E2E);
  box-shadow:inset 0 1px 0 rgba(255,252,226,.9),inset 0 -2px 0 rgba(90,60,10,.25),0 2px 0 #6E5019,0 7px 14px rgba(60,38,0,.32);
  font:800 14px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:80%;letter-spacing:.16em;text-transform:uppercase;color:#3A2808;text-shadow:0 1px 0 rgba(255,244,205,.7);
  transition:transform .12s ease,box-shadow .12s ease,background-position .7s ease}
.tf-ph .ph-brass svg{width:15px;height:15px;flex:none}
.tf-ph .ph-brass:hover{background-position:130% 0,0 0}
.tf-ph .ph-brass:active,.tf-ph .ph-brass.ph-press{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,252,226,.9),inset 0 -1px 0 rgba(90,60,10,.25),0 0 0 #6E5019,0 3px 6px rgba(60,38,0,.3)}
.tf-ph .ph-brass:focus-visible{outline:3px solid var(--ph-stage);outline-offset:3px}

.tf-ph .ph-done{visibility:hidden;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:12px;padding:10px 0 2px}
.tf-ph .ph-isdone .ph-fields{visibility:hidden}
.tf-ph .ph-isdone .ph-done{visibility:visible}
.tf-ph .ph-done-top{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;width:100%}
.tf-ph .ph-done-h{min-width:0;margin:6px 0 0;font:800 40px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:78%;letter-spacing:-.005em;color:var(--ink);text-wrap:balance;overflow-wrap:anywhere}
.tf-ph .ph-done-h span{color:var(--red)}
.tf-ph .ph-done-p{margin:0;max-width:34ch;font:400 17px/1.5 fpCourier,"Courier New",monospace;color:var(--ink)}
.tf-ph .ph-done-to{margin:0 0 6px;font:700 10.5px/1.5 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:85%;letter-spacing:.18em;text-transform:uppercase;color:var(--red)}
.tf-ph .ph-done-to span{font:400 15px/1 fpCourier,"Courier New",monospace;letter-spacing:0;text-transform:none;color:var(--ink);margin-left:6px;word-break:break-all}
.tf-ph .ph-stamp{flex:none;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 12px 6px;margin:2px 4px 0 0;border:3px solid currentColor;border-radius:5px;color:#B42318;
  opacity:.82;transform:rotate(-8deg);mix-blend-mode:multiply;box-shadow:inset 0 0 0 2px #FBF6EA,inset 0 0 0 3px currentColor}
.tf-ph .ph-stamp b{font:900 26px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:75%;letter-spacing:.2em;text-transform:uppercase;margin-right:-.2em}
.tf-ph .ph-stamp span{font:700 10px/1 fpArchivo,"Arial Narrow",Arial,sans-serif;font-stretch:85%;letter-spacing:.2em;white-space:nowrap}

.tf-ph .ph-fly{position:absolute;z-index:30;display:none;pointer-events:none;transform-origin:50% 25%;will-change:transform;
  filter:drop-shadow(0 14px 16px rgba(0,22,12,.42));filter:drop-shadow(0 14px 16px color-mix(in srgb,var(--sh) 42%,transparent))}
.tf-ph .ph-fh{position:absolute;left:0;width:100%;height:50%}
.tf-ph .ph-fh-t{top:0;overflow:hidden}
.tf-ph .ph-fh-b{top:50%;transform-origin:50% 0;transform-style:preserve-3d}
.tf-ph .ph-face{position:absolute;inset:0;overflow:hidden;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.tf-ph .ph-face.ph-flip{transform:rotateX(180deg);display:flex;align-items:center;justify-content:center;
  background:linear-gradient(rgba(255,255,255,.8),rgba(255,255,255,0)) 0 0/100% 3px no-repeat,linear-gradient(#F6EDD8,#FBF6EA 35%,#F1E5CA)}
.tf-ph .ph-flip b{font-size:26px}
.tf-ph .ph-shade{position:absolute;inset:0;background:linear-gradient(rgba(70,45,10,.55),rgba(70,45,10,.2));opacity:0}

.tf-ph .ph-demo{position:absolute;top:16px;right:max(16px,env(safe-area-inset-right,0px));z-index:20;display:inline-flex;align-items:center;gap:8px;height:40px;margin:0;padding:0 15px;border:0;border-radius:999px;
  background:rgba(255,255,255,.94);color:#121212;font:700 13px/1 fpInter,system-ui,sans-serif;letter-spacing:normal;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.25);-webkit-appearance:none;appearance:none}
.tf-ph .ph-demo:hover{background:#fff}
.tf-ph .ph-demo:focus-visible{outline:3px solid #fff;outline-offset:3px}

@container (min-width:700px) and (max-width:900px){
  .tf-ph .ph-plate{gap:6px;padding:1px 14px 0 15px;font-size:11.5px;letter-spacing:.09em}
  .tf-ph .ph-plate::before{left:4px}
  .tf-ph .ph-plate::after{right:4px}
  .tf-ph .ph-flag{right:6px;height:21px}
  .tf-ph .ph-rail::after{min-width:28px}
}
@container (max-width:699px){
  .tf-ph .ph-stage{--r0:-1deg;padding-top:72px;padding-bottom:36px}
  .tf-ph .ph-wall{width:100%;padding:12px 12px 0;margin-top:10px}
  .tf-ph .ph-cap{left:-6px;right:-6px;top:-10px;height:13px}
  .tf-ph .ph-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px}
  .tf-ph .ph-cub{grid-column:span var(--sn);--dl:var(--dln);--dr:var(--drn);--dt:var(--dtn);--db:var(--dbn);--f:var(--fn)}
  .tf-ph .ph-open{aspect-ratio:var(--arn)}
  .tf-ph .ph-rail{height:34px;justify-content:flex-start;padding-left:4px}
  .tf-ph .ph-rail::before{display:none}
  .tf-ph .ph-rail::after{min-width:24px}
  .tf-ph .ph-plate{height:22px;gap:6px;padding:1px 12px 0 13px;font-size:11px;letter-spacing:.08em}
  .tf-ph .ph-plate::before{left:3px}
  .tf-ph .ph-plate::after{right:3px}
  .tf-ph .ph-plate .ph-no{padding-right:6px}
  .tf-ph .ph-flag{right:5px;bottom:7px;height:18px}
  .tf-ph .ph-flag::before{width:11px;height:8px}
  .tf-ph .ph-open>i.ph-lamp{width:28px;height:6px;margin-left:-14px}
  .tf-ph .ph-plinth{height:18px;margin:0 -12px}
  .tf-ph .ph-note{margin-top:28px;width:100%}
  .tf-ph .ph-paper{padding:18px 18px 20px}
  .tf-ph .ph-brand{font-size:12px;letter-spacing:.2em}
  .tf-ph .ph-row{grid-template-columns:66px minmax(0,1fr)}
  .tf-ph .ph-for .ph-err{left:70px}
  .tf-ph .ph-row:focus-within::before{left:-11px}
  .tf-ph .ph-brass{padding:0 18px}
  .tf-ph .ph-done-h{font-size:31px}
  .tf-ph .ph-stamp b{font-size:21px}
}
@container (max-width:389px){
  .tf-ph .ph-plate{gap:5px;padding:1px 11px 0 12px;font-size:10px;letter-spacing:.05em}
  .tf-ph .ph-plate::before,.tf-ph .ph-plate::after{width:5px;height:5px;margin-top:-2.5px}
  .tf-ph .ph-plate .ph-no{padding-right:5px}
}
@container (max-width:359px){
  .tf-ph .ph-foot{column-gap:10px}
  .tf-ph .ph-brass{gap:7px;padding:0 11px;font-size:13px;letter-spacing:.1em}
  .tf-ph .ph-fine i{margin-right:8px}
}
@container (max-width:351px){
  .tf-ph .ph-plate .ph-no{display:none}
}
@media (prefers-reduced-motion:reduce){
  .tf-ph .ph-bre{animation:none!important}
  .tf-ph .ph-cub.ph-breath .ph-bre{opacity:.16}
  .tf-ph .ph-flag,.tf-ph .ph-brass,.tf-ph .ph-err{transition:none}
}
.tf-ph.ph-static *,.tf-ph.ph-static *::before,.tf-ph.ph-static *::after{animation:none!important;transition:none!important}
.tf-ph.ph-static .ph-cub.ph-breath .ph-bre{opacity:.16}
</style><div class="ph-stage"><svg class="ph-defs" aria-hidden="true" focusable="false"><defs><linearGradient id="phRr6lp-oak" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="#D6A96E"></stop><stop offset=".45" stop-color="#C18B50"></stop><stop offset="1" stop-color="#AA7442"></stop></linearGradient><linearGradient id="phRr6lp-capoak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9AD74"></stop><stop offset="1" stop-color="#A06B3A"></stop></linearGradient><linearGradient id="phRr6lp-sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0D2" stop-opacity=".24"></stop><stop offset=".18" stop-color="#FFF0D2" stop-opacity="0"></stop><stop offset=".8" stop-color="#1E0A00" stop-opacity="0"></stop><stop offset="1" stop-color="#1E0A00" stop-opacity=".2"></stop></linearGradient><filter id="phRr6lp-grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.0042 0.072" numOctaves="4" seed="4"></feTurbulence><feColorMatrix type="matrix" values="0 0 0 0 .27  0 0 0 0 .14  0 0 0 0 .05  1.3 0 0 0 -.15"></feColorMatrix><feComponentTransfer><feFuncA type="table" tableValues="0 .1 .55 .14 0 .1 .5 .12 0 .12 .58 .1 0"></feFuncA></feComponentTransfer></filter><filter id="phRr6lp-pore" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.6" numOctaves="2" seed="9"></feTurbulence><feColorMatrix type="matrix" values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .03  1.7 0 0 0 -.62"></feColorMatrix></filter><filter id="phRr6lp-paper" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"></feTurbulence><feColorMatrix type="matrix" values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .2  -.9 0 0 0 .52"></feColorMatrix></filter><filter id="phRr6lp-plaster" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="6"></feTurbulence><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 .05  0 0 0 0 .03  .7 0 0 0 -.3"></feColorMatrix></filter><filter id="phRr6lp-rough" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="2" result="t"></feTurbulence><feDisplacementMap in="SourceGraphic" in2="t" scale="2.4" xChannelSelector="R" yChannelSelector="G" result="d"></feDisplacementMap><feComponentTransfer in="t" result="m"><feFuncA type="discrete" tableValues="1 1 1 .55 1 1 1"></feFuncA></feComponentTransfer><feComposite in="d" in2="m" operator="in"></feComposite></filter></defs></svg><svg class="ph-tex" aria-hidden="true" focusable="false"><rect width="100%" height="100%" filter="url(#phRr6lp-plaster)"></rect></svg><div class="ph-form" role="form" aria-label="Harbor &amp; Pine Message"><div class="ph-wall" role="radiogroup" aria-label="For: pick a cubby above" aria-describedby="phRr6lp-e-department" aria-invalid="false" style="--ph-ww:832px"><span class="ph-wood" aria-hidden="true"><svg focusable="false"><rect width="100%" height="100%" fill="url(#phRr6lp-oak)"></rect><rect width="100%" height="100%" filter="url(#phRr6lp-grain)" opacity=".6"></rect><rect width="100%" height="100%" filter="url(#phRr6lp-pore)" opacity=".45"></rect><rect width="100%" height="100%" fill="url(#phRr6lp-sheen)"></rect></svg></span><span class="ph-cap" aria-hidden="true"><svg focusable="false"><rect width="100%" height="100%" fill="url(#phRr6lp-capoak)"></rect><rect width="100%" height="100%" filter="url(#phRr6lp-grain)" opacity=".5"></rect></svg></span><div class="ph-grid" style="--ph-gd:3"><div class="ph-cub" role="radio" aria-checked="false" aria-label="New Project" tabindex="0" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:3.50%;--drd:11.50%;--dtd:16.00%;--dbd:9.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:4.00%;--drn:11.00%;--dtn:15.00%;--dbn:7.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"><i class="ph-fc" style="--x:54%;--z:0.9;--w:27%;--h:56%;--r:5deg"></i><i class="ph-fc" style="--x:24%;--z:0.55;--w:29%;--h:58%;--r:-5deg"></i></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">01</span><span class="ph-pl">New Project</span></span><i class="ph-flag" aria-hidden="true"></i></span></div><div class="ph-cub ph-breath" role="radio" aria-checked="false" aria-label="Support" tabindex="-1" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:7.50%;--drd:7.50%;--dtd:16.00%;--dbd:9.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:11.00%;--drn:4.00%;--dtn:15.00%;--dbn:7.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"><i class="ph-fc" style="--x:58%;--z:0.95;--w:26%;--h:54%;--r:7deg"></i><i class="ph-fc" style="--x:38%;--z:0.7;--w:28%;--h:57%;--r:-3deg"></i><i class="ph-fc" style="--x:15%;--z:0.3;--w:27%;--h:55%;--r:-8deg"></i></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">02</span><span class="ph-pl">Support</span></span><i class="ph-flag" aria-hidden="true"></i></span></div><div class="ph-cub" role="radio" aria-checked="false" aria-label="Press" tabindex="-1" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:11.50%;--drd:3.50%;--dtd:16.00%;--dbd:9.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:4.00%;--drn:11.00%;--dtn:11.00%;--dbn:12.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"><i class="ph-fc" style="--x:62%;--z:0.8;--w:26%;--h:54%;--r:7deg"></i></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">03</span><span class="ph-pl">Press</span></span><i class="ph-flag" aria-hidden="true"></i></span></div><div class="ph-cub" role="radio" aria-checked="false" aria-label="Careers" tabindex="-1" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:3.50%;--drd:11.50%;--dtd:8.00%;--dbd:19.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:11.00%;--drn:4.00%;--dtn:11.00%;--dbn:12.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"><i class="ph-fc" style="--x:22%;--z:0.85;--w:28%;--h:52%;--r:-4deg"></i><i class="ph-fc ph-flat" style="--x:50%;--z:0;--w:36%;--h:0%;--r:-3deg"></i></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">04</span><span class="ph-pl">Careers</span></span><i class="ph-flag" aria-hidden="true"></i></span></div><div class="ph-cub" role="radio" aria-checked="false" aria-label="Partnerships" tabindex="-1" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:7.50%;--drd:7.50%;--dtd:8.00%;--dbd:19.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:4.00%;--drn:11.00%;--dtn:7.00%;--dbn:17.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">05</span><span class="ph-pl">Partnerships</span></span><i class="ph-flag" aria-hidden="true"></i></span></div><div class="ph-cub" role="radio" aria-checked="false" aria-label="Just Hello" tabindex="-1" style="--sd:1;--fd:1.0000;--ard:1.6154;--dld:11.50%;--drd:3.50%;--dtd:8.00%;--dbd:19.00%;--sn:1;--fn:1.0000;--arn:1.7188;--dln:11.00%;--drn:4.00%;--dtn:7.00%;--dbn:17.70%"><span class="ph-open" aria-hidden="true"><i class="ph-bk"></i><i class="ph-ceil"></i><i class="ph-lw"></i><i class="ph-rw"></i><i class="ph-flr"></i><i class="ph-amb"></i><i class="ph-glow"></i><i class="ph-bre"></i><span class="ph-files"><i class="ph-fc" style="--x:30%;--z:0.75;--w:27%;--h:54%;--r:-5deg"></i></span><i class="ph-wash"></i><i class="ph-flash"></i><i class="ph-ao"></i><i class="ph-lamp"></i></span><span class="ph-rail"><span class="ph-plate"><span class="ph-no" aria-hidden="true">06</span><span class="ph-pl">Just Hello</span></span><i class="ph-flag" aria-hidden="true"></i></span></div></div><div class="ph-plinth" aria-hidden="true"></div></div><input type="hidden" name="department" value=""><div class="ph-note"><div class="ph-curl" aria-hidden="true"></div><div class="ph-paper"><svg class="ph-grain" aria-hidden="true" focusable="false"><rect width="100%" height="100%" filter="url(#phRr6lp-paper)"></rect></svg><div class="ph-head"><span class="ph-brand">Harbor &amp; Pine<i>·</i>Message</span><span class="ph-serial">No.<!-- -->&nbsp;<b>0418</b></span></div><div class="ph-body"><div class="ph-fields"><div class="ph-row ph-for"><span class="ph-lab" aria-hidden="true">For</span><span class="ph-forv ph-hint">pick a cubby above</span><span class="ph-err" id="phRr6lp-e-department"></span></div><div class="ph-row"><label class="ph-lab" for="phRr6lp-name">Name</label><input id="phRr6lp-name" name="name" placeholder="Your name" aria-required="true" aria-invalid="false" aria-describedby="phRr6lp-e-name" type="text" autocomplete="name" value=""><span class="ph-err" id="phRr6lp-e-name"></span></div><div class="ph-row"><label class="ph-lab" for="phRr6lp-email">Email</label><input id="phRr6lp-email" name="email" placeholder="you@company.com" aria-required="true" aria-invalid="false" aria-describedby="phRr6lp-e-email" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" value=""><span class="ph-err" id="phRr6lp-e-email"></span></div><div class="ph-row ph-msg"><label class="ph-lab" for="phRr6lp-note">Message</label><span class="ph-err" id="phRr6lp-e-note"></span><textarea id="phRr6lp-note" name="note" placeholder="What's it about?" aria-required="true" aria-invalid="false" aria-describedby="phRr6lp-e-note" rows="3"></textarea></div><div class="ph-foot"><span class="ph-fine">Date<i>19 déc</i><br>Time<i>16:31</i></span><button type="button" class="ph-brass">Leave note<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M8 13.5V3M3.5 7.5 8 3l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg></button></div></div><div class="ph-done"><div class="ph-done-top"><p class="ph-done-h">Filed with <span></span>.</p><div class="ph-stamp" aria-hidden="true" style="filter:url(#phRr6lp-rough)"><b>Filed</b><span>19 DÉC 2026</span></div></div><p class="ph-done-p">Someone from Harbor &amp; Pine replies within one working day.</p><p class="ph-done-to">Reply goes to<span></span></p><button type="button" class="ph-brass">Leave another note</button></div></div></div></div></div><div class="ph-fly" aria-hidden="true"><div class="ph-fh ph-fh-t"></div><div class="ph-fh ph-fh-b"><div class="ph-face"><div></div><i class="ph-shade"></i></div><div class="ph-face ph-flip"><b></b><i class="ph-shade" style="opacity:0.5"></i></div></div></div><p class="ph-sr" aria-live="polite"></p><input name="tf_trap" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none" value=""></div></div>`;

    // Mur bois du clone remplacé par le meuble glacière généré (SVG asset) :
    // le papier cloné en dessous reste tel quel.
    cabinet.querySelector(".ph-wall")?.remove();
    const cubEls = [];
    const CUB_NAMES = ["Commande express", "Livraison Lomé", "Réservation groupe"];
    const forEl = cabinet.querySelector(".ph-for");
    const forValueEl = cabinet.querySelector(".ph-forv");
    const deptEl = cabinet.querySelector('input[name="department"]');
    let selectedCubby = -1;
    let pendingNameFocus = false;
    let cartLocked = false;
    let lockedOrderText = "";
    let orderGuardAttached = false;
    // Le textarea « Message » grandit avec son contenu : en arrivée panier,
    // le pré-remplissage (plusieurs lignes) doit rester entièrement lisible.
    const fitMsgHeight = () => {
      const inp = findInputs();
      const ta = inp && inp.msg;
      if (!ta || !ta.closest(".ph-msg")) return;
      if (cartLocked) {
        // Commande verrouillée : le vrai textarea est masqué (il ne sert qu'à
        // l'envoi) ; c'est le champ « Précision » facultatif qui grandit.
        const pn = section.querySelector(".mh-order-note");
        if (pn && pn.offsetWidth) {
          pn.style.height = "auto";
          pn.style.height = `${Math.max(34, Math.min(180, pn.scrollHeight + 2))}px`;
        }
        return;
      }
      if (!ta.offsetWidth) return;
      ta.style.height = "auto";
      ta.style.height = `${Math.max(94, Math.min(320, ta.scrollHeight + 2))}px`;
    };
    /* Commande issue du panier : bloc figé (texte non éditable, rendu en dur
       hors champ de saisie) + champ séparé « Précision (facultatif) ».
       Le vrai textarea du formulaire reste dans le DOM, masqué, et reçoit le
       texte complet (commande + précision) pour l'envoi /api/request. */
    /* Affichage compact de la commande figée : si le détail est long, on ne
       montre que le début de chaque ligne (ellipsis) et les 2 premiers
       articles, mais le PRIX TOTAL reste toujours visible. Le texte complet
       reste dans le textarea masqué pour l'envoi /api/request. */
    const renderOrderLock = (lock, text) => {
      lock.textContent = "";
      const all = String(text || "").split("\n");
      const headIdx = all.findIndex((l) => /^Ma commande\s*:/i.test(l.trim()));
      const totalIdx = all.map((l) => /^Total\s*:/i.test(l.trim())).lastIndexOf(true);
      if (headIdx === -1 || totalIdx <= headIdx) {
        lock.textContent = text;
        return;
      }
      const addRow = (cls, label, price) => {
        const row = document.createElement("div");
        row.className = `mh-orow${cls ? ` ${cls}` : ""}`;
        const t = document.createElement("span");
        t.className = "mh-otext";
        t.textContent = label;
        row.append(t);
        if (price) {
          const p = document.createElement("span");
          p.className = "mh-oprice";
          p.textContent = price;
          row.append(p);
        }
        lock.append(row);
        return row;
      };
      // Message éventuel saisi avant l'arrivée du panier (cas rare) : aperçu.
      const pre = all.slice(0, headIdx).join(" ").trim();
      if (pre) addRow("mh-omore", pre, "");
      addRow("mh-ohead", all[headIdx].trim(), "");
      const items = all.slice(headIdx + 1, totalIdx).map((l) => l.trim()).filter(Boolean);
      const splitLine = (line) => {
        const k = line.lastIndexOf(" — ");
        if (k === -1) return [line, ""];
        return [line.slice(0, k), line.slice(k + 3)];
      };
      const MAX_ITEMS = 2;
      items.slice(0, MAX_ITEMS).forEach((line) => {
        const [label, price] = splitLine(line);
        addRow("mh-oitem", label, price);
      });
      const hidden = items.length - MAX_ITEMS;
      if (hidden > 0) addRow("mh-omore", `… + ${hidden} autre${hidden > 1 ? "s" : ""} article${hidden > 1 ? "s" : ""}`, "");
      const totalLine = all[totalIdx].trim().replace(/^Total\s*:\s*/i, "");
      addRow("mh-ototal", "Total :", totalLine);
    };
    const lockOrderField = (text) => {
      const inp = findInputs();
      if (!inp || !inp.msg) return;
      const wrap = inp.msg.closest(".ph-msg") || inp.msg.parentElement;
      inp.msg.readOnly = true;
      inp.msg.tabIndex = -1;
      inp.msg.setAttribute("aria-readonly", "true");
      inp.msg.setAttribute("aria-hidden", "true");
      inp.msg.classList.add("ph-msg-locked");
      inp.msg.title = "Commande issue du panier — non modifiable";
      let ui = wrap.querySelector(".mh-order-ui");
      if (!ui) {
        ui = document.createElement("div");
        ui.className = "mh-order-ui";
        const lock = document.createElement("div");
        lock.className = "mh-order-lock";
        lock.setAttribute("aria-label", "Commande issue du panier, non modifiable");
        const lab = document.createElement("label");
        lab.className = "mh-order-note-lab";
        lab.htmlFor = "mh-order-note";
        lab.textContent = "Précision (facultatif)";
        const pn = document.createElement("textarea");
        pn.id = "mh-order-note";
        pn.className = "mh-order-note";
        pn.rows = 1;
        pn.maxLength = 600;
        pn.placeholder = "adresse, heure, allergies…";
        pn.setAttribute("aria-label", "Précision (facultatif)");
        ui.append(lock, lab, pn);
        wrap.insertBefore(ui, inp.msg);
        pn.addEventListener("input", () => {
          if (!cartLocked || !lockedOrderText) return;
          const extra = pn.value.trim();
          inp.msg.value = extra ? `${lockedOrderText}\n\nPrécision : ${extra}` : lockedOrderText;
          computeFill();
          fitMsgHeight();
        });
      }
      const lock = ui.querySelector(".mh-order-lock");
      if (lock) renderOrderLock(lock, text);
      const pn = ui.querySelector(".mh-order-note");
      if (pn) pn.value = "";
      inp.msg.value = text;
      wrap.classList.add("mh-order-mode");
    };
    function revealPaper(note) {
      const el = note || cabinet.querySelector(".ph-note");
      if (!el || !el.classList.contains("mh-paper-hidden")) return;
      // Délai : le couvercle s'ouvre d'abord (.65s), le papier sort ensuite.
      window.setTimeout(() => {
        if (!el.classList.contains("mh-paper-hidden")) return;
        el.classList.remove("mh-paper-hidden");
        el.classList.add("mh-paper-entering");
        void el.offsetWidth;
        requestAnimationFrame(() => {
          el.classList.remove("mh-paper-entering");
          fitMsgHeight();
          if (pendingNameFocus) {
            pendingNameFocus = false;
            // Arrivée via le panier : le focus nom suit la sortie du papier
            // (une reprise au cas où la fermeture du drawer vole le focus).
            const focusAfterPaper = () => {
              try {
                const inp = findInputs();
                if (inp && inp.name) {
                  inp.name.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" });
                  inp.name.focus({ preventScroll: true });
                }
              } catch (_) {}
            };
            window.setTimeout(focusAfterPaper, 450);
            const refocusIfStolen = () => {
              try {
                const ae = document.activeElement;
                if (ae && section.contains(ae)) return;
                focusAfterPaper();
              } catch (_) {}
            };
            window.setTimeout(refocusIfStolen, 1700);
            window.setTimeout(refocusIfStolen, 3400);
          }
        });
      }, 550);
    }
    function selectCubby(i, force) {
      if (cartLocked && !force) return;
      selectedCubby = i;
      // Le papier ne sort que quand un type de demande est choisi.
      revealPaper();
      cubEls.forEach((el, j) => {
        el.classList.toggle("is-open", j === i);
        el.setAttribute("aria-pressed", j === i ? "true" : "false");
      });
      if (forEl) forEl.classList.remove("ph-bad");
      if (forValueEl) {
        forValueEl.textContent = CUB_NAMES[i] || "";
        forValueEl.classList.remove("ph-hint");
      }
      if (deptEl) deptEl.value = CUB_NAMES[i] || "";
      // Le champ « type » du formulaire est masqué dans le papier : on
      // synchronise sa pastille pour que /api/request reçoive le bon type.
      const typeBtn = form.querySelector(`button[data-val="${CUB_NAMES[i]}"]`);
      if (typeBtn) typeBtn.click();
    }
    function unlockOrderField() {
      const inp = findInputs();
      if (!inp || !inp.msg) return;
      inp.msg.readOnly = false;
      inp.msg.removeAttribute("tabindex");
      inp.msg.removeAttribute("aria-readonly");
      inp.msg.removeAttribute("aria-hidden");
      inp.msg.classList.remove("ph-msg-locked");
      inp.msg.removeAttribute("title");
      const wrap = inp.msg.closest(".ph-msg") || inp.msg.parentElement;
      if (wrap) {
        wrap.classList.remove("mh-order-mode");
        wrap.querySelectorAll(".mh-order-ui").forEach((el) => el.remove());
      }
      inp.msg.style.height = "";
    }
    /* Clic direct sur Commande express / Livraison, avant toute sélection et
       sans être passé par le panier : panier vide -> menu, panier plein ->
       ouverture directe du panier. Réservation groupe : jamais de renvoi. */
    function handleCellPick(i) {
      const noteEl = cabinet.querySelector(".ph-note");
      const paperHidden = noteEl && noteEl.classList.contains("mh-paper-hidden");
      if (paperHidden && (i === 0 || i === 1) && !pendingNameFocus && !cartLocked) {
        let count = 0;
        try {
          const c = window.__mhCartApi && window.__mhCartApi.count();
          if (typeof c === "number") count = c;
        } catch (_) {}
        if (!count) {
          try {
            const arr = JSON.parse(localStorage.getItem("milkhouse_basket_v1") || "[]");
            if (Array.isArray(arr)) count = arr.reduce((s, it) => s + (Number(it && it.qty) || 1), 0);
          } catch (_) {}
        }
        if (count > 0) {
          try { window.__mhCartApi && window.__mhCartApi.open(); } catch (_) {}
        } else {
          window.location.href = "/menu";
        }
        return;
      }
      selectCubby(i);
    }
    fetch("/framer/milkhouse-freezer.svg?v=mh2026am")
      .then((r) => r.text())
      .then((txt) => {
        if (!document.contains(section)) return;
        const wrap = document.createElement("div");
        wrap.className = "mh-freezer-wrap";
        wrap.innerHTML = txt;
        const noteEl0 = cabinet.querySelector(".ph-note");
        const hostEl = (noteEl0 && noteEl0.parentNode) || cabinet.querySelector(".ph-stage") || cabinet;
        hostEl.insertBefore(wrap, noteEl0);
        wrap.querySelectorAll(".mh-freezer-cell").forEach((cell, i) => {
          cubEls.push(cell);
          cell.setAttribute("role", "button");
          cell.setAttribute("tabindex", i === 0 ? "0" : "-1");
          cell.setAttribute("aria-pressed", "false");
          cell.setAttribute("aria-label", CUB_NAMES[i] || "");
          cell.addEventListener("click", () => handleCellPick(i));
          cell.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleCellPick(i);
            }
          });
        });
        if (selectedCubby >= 0) selectCubby(selectedCubby);
      })
      .catch(() => {});

    /* Adaptation contenu (phase 2, sur la copie) : les vrais champs du
       formulaire vivent dans le papier cloné ; l'heure se choisit dans un
       pop-up au clic sur sa ligne (rien ne s'étale sur le papier). */
    const phFieldsEl = cabinet.querySelector(".ph-fields");
    const rootEl = form.querySelector('[data-mh-request-form="1"]');
    let stampTimer = 0;
    if (phFieldsEl && rootEl) {
      // Papier masqué au départ : il sort quand un compartiment est choisi.
      const noteStart = cabinet.querySelector(".ph-note");
      if (noteStart) noteStart.classList.add("mh-paper-hidden");
      // Lignes du clone retirées (sauf FOR + department caché conservés).
      phFieldsEl.querySelectorAll(".ph-row:not(.ph-for)").forEach((el) => el.remove());
      phFieldsEl.querySelectorAll('input:not([name="department"])').forEach((el) => el.remove());
      phFieldsEl.querySelectorAll("textarea").forEach((el) => el.remove());
      cabinet.querySelectorAll(".ph-brass").forEach((el) => el.remove());
      // En-tête du papier : logo Milk House à la place de la marque du clone.
      const brandEl = cabinet.querySelector(".ph-brand");
      if (brandEl) {
        const logoImg = document.createElement("img");
        logoImg.className = "mh-paper-logo";
        logoImg.src = "framer/milkhouse-logo.svg?v=mh2026am";
        logoImg.alt = "Milk House Lomé";
        brandEl.innerHTML = "";
        brandEl.appendChild(logoImg);
        brandEl.setAttribute("aria-label", "Milk House Lomé");
      }
      // Le formulaire ENTIER entre dans le papier (via applyMode) : son root
      // reste dedans, sinon milkhouse-forms.js le reconstruit en double.
      rootEl.removeAttribute("style");
      const realFields = rootEl.firstElementChild;
      if (realFields) realFields.removeAttribute("style");
      const inpA = findInputs();
      const toPaperRow = (wrap, labelText) => {
        if (!wrap) return;
        wrap.classList.add("ph-row");
        wrap.removeAttribute("style");
        const lab = wrap.querySelector(":scope > span");
        if (lab) {
          lab.classList.add("ph-lab");
          lab.removeAttribute("style");
          if (labelText) lab.textContent = labelText;
        }
      };
      toPaperRow(inpA.name && inpA.name.parentElement, "Nom");
      toPaperRow(inpA.phone && inpA.phone.parentElement, "Téléphone");
      if (inpA.msg && inpA.msg.parentElement) {
        const mw = inpA.msg.parentElement;
        mw.classList.add("ph-msg");
        mw.removeAttribute("style");
        const lab = mw.querySelector(":scope > span");
        if (lab) {
          lab.classList.add("ph-lab");
          lab.removeAttribute("style");
          lab.textContent = "Message";
        }
        inpA.msg.removeAttribute("style");
      }
      // Ligne Heure : déclencheur + pop-up de créneaux (demi-heures 15h–23h).
      const heureRow = document.createElement("div");
      heureRow.className = "ph-row mh-heure-row";
      heureRow.innerHTML = '<span class="ph-lab">Heure</span>';
      const heureBtn = document.createElement("button");
      heureBtn.type = "button";
      heureBtn.className = "mh-heure-trigger ph-forv ph-hint";
      heureBtn.textContent = "choisir l'heure";
      heureBtn.setAttribute("aria-haspopup", "true");
      heureBtn.setAttribute("aria-label", "Choisir l'heure souhaitée");
      const heurePop = document.createElement("div");
      heurePop.className = "mh-heure-pop";
      heurePop.hidden = true;
      const HEURE_SLOTS = [];
      for (let h = 15; h <= 22; h++) HEURE_SLOTS.push(`${h}h00`, `${h}h30`);
      HEURE_SLOTS.push("23h00");
      const heureBtns = HEURE_SLOTS.map((slot) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "mh-heure-slot";
        b.textContent = slot;
        b.dataset.slot = slot;
        b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", () => {
          for (const x of heureBtns) x.setAttribute("aria-pressed", x === b ? "true" : "false");
          heureBtn.textContent = slot;
          heureBtn.classList.remove("ph-hint");
          const inp2 = findInputs();
          if (inp2.time) {
            inp2.time.value = slot;
            inp2.time.dispatchEvent(new Event("input", { bubbles: true }));
          }
          heurePop.hidden = true;
          heureBtn.focus();
        });
        heurePop.appendChild(b);
        return b;
      });
      heureRow.append(heureBtn, heurePop);
      const rowEl = inpA.phone && inpA.phone.parentElement && inpA.phone.parentElement.parentElement;
      if (rowEl) {
        rowEl.removeAttribute("style");
        rowEl.classList.add("mh-fields-row");
      }
      const typeFieldEl2 = (() => {
        const b = form.querySelector("button[data-val]");
        return b && b.parentElement && b.parentElement.parentElement;
      })();
      if (typeFieldEl2) typeFieldEl2.classList.add("mh-typefield-hidden");
      const phoneWrap = inpA.phone && inpA.phone.parentElement;
      if (phoneWrap && phoneWrap.parentElement) phoneWrap.after(heureRow);
      if (inpA.time && inpA.time.parentElement) inpA.time.parentElement.classList.add("mh-timewrap-hidden");
      const closeHeurePop = (e) => {
        if (!document.contains(heureRow)) {
          document.removeEventListener("click", closeHeurePop, true);
          return;
        }
        if (!heurePop.hidden && !heureRow.contains(e.target)) heurePop.hidden = true;
      };
      heureBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        heurePop.hidden = !heurePop.hidden;
      });
      document.addEventListener("click", closeHeurePop, true);
      heureRow.addEventListener("keydown", (e) => {
        if (e.key === "Escape") heurePop.hidden = true;
      });
      // Tampon date/heure du pied, en direct.
      const fineIs = cabinet.querySelectorAll(".ph-fine i");
      const updateStamp = () => {
        const d = new Date();
        const hh = String(d.getHours()).padStart(2, "0");
        const mm = String(d.getMinutes()).padStart(2, "0");
        if (fineIs[0]) fineIs[0].textContent = `${d.getDate()} ${FR_MONTH_SHORT[d.getMonth()].replace(/\.$/u, "")}`;
        if (fineIs[1]) fineIs[1].textContent = `${hh}:${mm}`;
      };
      updateStamp();
      stampTimer = window.setInterval(updateStamp, 30000);
    }


    const noteEl = cabinet.querySelector(".ph-note");
    const fieldsEl = cabinet.querySelector(".ph-fields");
    const doneEl = cabinet.querySelector(".ph-done");
    const launchFly = (onDone) => {
      const done = () => { if (onDone) onDone(); };
      if (reduced()) { done(); return; }
      const cub = cubEls[selectedCubby > 0 ? selectedCubby : 0];
      const fly = cabinet.querySelector(".ph-fly");
      const files = cub && cub.querySelector(".mh-freezer-tubs");
      if (!cub || !fly || !files) { done(); return; }
      const stageEl = cabinet.querySelector(".ph-stage") || cabinet;
      const sr = stageEl.getBoundingClientRect();
      const nr = noteEl.getBoundingClientRect();
      const cr = cub.getBoundingClientRect();
      if (!nr.width || !cr.width) { done(); return; }
      if (noteEl) noteEl.classList.add("ph-away");
      const fw = Math.min(150, nr.width * 0.34);
      const fh = fw * 1.18;
      const startX = nr.left - sr.left + nr.width * 0.62;
      const startY = nr.top - sr.top + nr.height * 0.4;
      fly.style.display = "block";
      fly.style.width = fw + "px";
      fly.style.height = fh + "px";
      fly.style.left = startX + "px";
      fly.style.top = startY + "px";
      const bottomHalf = fly.querySelector(".ph-fh-b");
      if (bottomHalf) {
        bottomHalf.style.transition = "transform .42s cubic-bezier(.6,.05,.4,1)";
        window.setTimeout(() => { bottomHalf.style.transform = "rotateX(68deg)"; }, 180);
        window.setTimeout(() => { bottomHalf.style.transform = "rotateX(8deg)"; }, 620);
      }
      const dx = cr.left + cr.width / 2 - 60 - (sr.left + startX);
      const dy = cr.top + cr.height * 0.66 - 75 - (sr.top + startY);
      const anim = fly.animate(
        [
          { transform: "translate(0,0) rotate(-1.8deg) scale(1)", opacity: 1 },
          { transform: `translate(${dx * 0.55}px, ${dy * 0.45 - 90}px) rotate(6deg) scale(0.84)`, opacity: 1, offset: 0.55 },
          { transform: `translate(${dx}px, ${dy}px) rotate(-3deg) scale(0.55)`, opacity: 0.95 },
        ],
        { duration: 1060, easing: "cubic-bezier(.3,.7,.3,1)" }
      );
      anim.onfinish = () => {
        fly.style.display = "none";
        if (bottomHalf) bottomHalf.style.transform = "";
        if (noteEl) noteEl.classList.remove("ph-away");
        const spots = [
          { x: 24, y: 92 }, { x: 96, y: 80 }, { x: 168, y: 94 }, { x: 60, y: 114 },
        ];
        const spot = spots[files.children.length % spots.length];
        const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        rect.setAttribute("x", String(spot.x));
        rect.setAttribute("y", String(spot.y));
        rect.setAttribute("width", "52");
        rect.setAttribute("height", "34");
        rect.setAttribute("rx", "5");
        rect.setAttribute("fill", "#FBF6EA");
        rect.setAttribute("stroke", "rgba(122,58,36,.45)");
        rect.setAttribute("transform", `rotate(-4 ${spot.x + 26} ${spot.y + 17})`);
        rect.classList.add("mh-landed-paper");
        files.appendChild(rect);
        rect.animate(
          [
            { transform: "rotate(-4deg) translateY(14px) scale(.7)", opacity: 0 },
            { transform: "rotate(-4deg) translateY(0) scale(1)", opacity: 1 },
          ],
          { duration: 450, easing: "cubic-bezier(.2,1.6,.35,1)" }
        );
        const flash = cub.querySelector(".ph-flash");
        if (flash) {
          flash.animate(
            [{ opacity: 0 }, { opacity: 0.95, offset: 0.25 }, { opacity: 0 }],
            { duration: 900, easing: "ease-out" }
          );
        }
        done();
      };
    };

    const brassBtn = cabinet.querySelector(".ph-brass");
    if (brassBtn) {
      brassBtn.addEventListener("click", () => {
        if (selectedCubby < 0) {
          if (forEl) forEl.classList.add("ph-bad");
          const first = cubEls[0];
          if (first) first.focus();
          return;
        }
        launchFly(() => {
          if (fieldsEl) fieldsEl.style.visibility = "hidden";
          if (doneEl) {
            doneEl.style.visibility = "visible";
            doneEl.style.opacity = "1";
          }
        });
      });
    }
    const againBtn = doneEl && doneEl.querySelector(".ph-brass");
    if (againBtn) {
      againBtn.addEventListener("click", () => {
        if (fieldsEl) fieldsEl.style.visibility = "";
        if (doneEl) {
          doneEl.style.visibility = "";
          doneEl.style.opacity = "";
        }
        cabinet.querySelectorAll(".ph-fields input, .ph-fields textarea").forEach((el) => { el.value = ""; });
        unlockOrderField();
      });
    }


    /* ================= Assemblage + bascule ================= */
    const row = document.createElement("div");
    row.className = "mh-book-row";
    card.insertBefore(row, form);
    row.append(potWrap, tear, form);
    row.insertBefore(cabinet, form);

    const onFormEvent = () => {
      fitMsgHeight();
      computeFill();
    };
    form.addEventListener("input", onFormEvent);
    form.addEventListener("click", onFormEvent);
    form.addEventListener("change", onFormEvent);

    /* Pont panier → formulaire : « valider ma commande » du drawer ferme le
       panier, défile ici et pré-remplit la demande avec les articles du
       panier (localStorage milkhouse_basket_v1, même source que le drawer). */
    const formatFcfa = (n) =>
      `${Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} FCFA`;
    const prefillFromBasket = () => {
      let items = [];
      try {
        const parsed = JSON.parse(localStorage.getItem("milkhouse_basket_v1") || "[]");
        if (Array.isArray(parsed)) items = parsed.filter((it) => it && it.name);
      } catch (_) {}
      if (!items.length) return false;
      const inp = findInputs();
      if (!inp.msg) return false;
      const total = items.reduce((s, it) => s + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);
      const lines = items.map(
        (it) =>
          `${Number(it.qty) || 1}x ${it.name}${it.detail ? ` (${it.detail})` : ""} — ${formatFcfa((Number(it.price) || 0) * (Number(it.qty) || 1))}`
      );
      const block = `Ma commande :\n${lines.join("\n")}\nTotal : ${formatFcfa(total)}`;
      const cur = inp.msg.value.trim();
      inp.msg.value = !cur || cur.startsWith("Ma commande") ? block : `${cur}\n\n${block}`;
      if (inp.msg.rows < 4) inp.msg.rows = 4;
      inp.msg.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    };
    /* Arrivée via le panier : scroll vers les glacières, puis compartiment
       choisi programmé (panier = Livraison, verrouillée), couvercle ouvert,
       papier sorti ensuite, focus nom à la sortie du papier. Sans cubbyIdx :
       aucune sélection automatique, la personne choisit elle-même. */
    const revealSection = (instant, cubbyIdx, locked) => {
      section.classList.add("is-revealed");
      pendingNameFocus = true;
      section.scrollIntoView({ behavior: instant || reduced() ? "auto" : "smooth", block: "start" });
      if (locked) {
        // Verrouillage IMMÉDIAT (avant toute interaction possible) : type figé
        // sur Livraison + commande issue du panier strictement non modifiable.
        cartLocked = true;
        section.classList.add("mh-cart-locked");
        const inp = findInputs();
        if (inp && inp.msg) {
          lockedOrderText = inp.msg.value.trimEnd();
          lockOrderField(lockedOrderText);
          if (!orderGuardAttached && lockedOrderText) {
            orderGuardAttached = true;
            inp.msg.addEventListener("input", () => {
              if (!cartLocked || !lockedOrderText) return;
              if (!inp.msg.value.startsWith(lockedOrderText)) {
                const suffix =
                  inp.msg.value.length > lockedOrderText.length
                    ? inp.msg.value.slice(lockedOrderText.length)
                    : "";
                inp.msg.value = lockedOrderText + suffix;
                const end = inp.msg.value.length;
                try { inp.msg.setSelectionRange(end, end); } catch (_) {}
              }
            });
          }
        }
      }
      if (typeof cubbyIdx !== "number") return;
      window.setTimeout(() => {
        // Sélection programmée : on force malgré le verrouillage immédiat.
        selectCubby(cubbyIdx, true);
      }, 900);
    };
    const onDrawerValidate = (e) => {
      const btn = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!btn) return;
      const aside = btn.closest('aside[role="dialog"]');
      if (!aside || btn.textContent.trim().toLowerCase() !== "valider ma commande") return;
      if (!prefillFromBasket()) return;
      e.preventDefault();
      e.stopPropagation();
      const closeBtn = aside.querySelector('button[aria-label="Fermer le panier"]');
      if (closeBtn) closeBtn.click();
      revealSection(false, 1, true);
    };
    document.addEventListener("click", onDrawerValidate, true);

    /* Porte d'entrée sans commande : lien injecté dans le panier vide. */
    const injectSpecialLink = () => {
      const aside = document.querySelector('aside[role="dialog"]');
      if (!aside || aside.querySelector(".mh-cart-special-link")) return;
      if (!/panier vide/i.test(aside.textContent)) return;
      const link = document.createElement("button");
      link.type = "button";
      link.className = "mh-cart-special-link";
      link.textContent = "ou une demande particulière / réservation groupe ↗";
      link.addEventListener("click", () => {
        const a = document.querySelector('aside[role="dialog"]');
        const closeBtn = a && a.querySelector('button[aria-label="Fermer le panier"]');
        if (closeBtn) closeBtn.click();
        revealSection(false, 2);
      });
      const walker = document.createTreeWalker(aside, NodeFilter.SHOW_TEXT);
      let node = null;
      while ((node = walker.nextNode())) {
        if (/panier vide/i.test(node.textContent)) break;
      }
      const host =
        node && node.parentElement && node.parentElement.parentElement
          ? node.parentElement.parentElement
          : aside;
      host.appendChild(link);
    };
    const specialPoll = window.setInterval(injectSpecialLink, 700);
    injectSpecialLink();

    let mode = "";
    const applyMode = () => {
      // Glacière (casiers + papier) sur tous les écrans : le blender n'est
      // plus affiché. Le clone Tactile gère déjà son responsive (container
      // queries < 700px / < 390px) pour la feuille de papier.
      const next = "tactile";
      if (mode === next) return;
      mode = next;
      section.classList.toggle("mh-reservation--tactile", true);
      section.classList.toggle("mh-reservation--tearoff", false);
      if (phFieldsEl && form.parentElement !== phFieldsEl) phFieldsEl.appendChild(form);
      computeFill();
    };
    MQ_DESKTOP.addEventListener("change", applyMode);
    applyMode();
    renderTear();
    renderFill();
    // Lien externe vers le formulaire (#demande) : on révèle la section.
    if (window.location.hash === "#demande") revealSection(true);
    // Arrivée via « valider ma commande » depuis une autre page : le panier
    // est conservé et le drapeau sessionStorage déclenche le pont ici.
    let cartArrival = false;
    try {
      cartArrival = sessionStorage.getItem("mh_cart_checkout") === "1";
      if (cartArrival) sessionStorage.removeItem("mh_cart_checkout");
    } catch (_) {}
    if (cartArrival && prefillFromBasket()) {
      revealSection(true, 1, true);
    }

    // Commande panier envoyée : on déverrouille les glacières pour une
    // éventuelle nouvelle commande sans recharger la page.
    const onOrderSent = () => {
      cartLocked = false;
      lockedOrderText = "";
      section.classList.remove("mh-cart-locked");
      unlockOrderField();
    };
    window.addEventListener("milkhouse:order-sent", onOrderSent);

    return () => {
      cancelAnimationFrame(fillRaf);
      if (potWrap._cancelEngine) potWrap._cancelEngine();
      stopMixing(true);
      MQ_DESKTOP.removeEventListener("change", applyMode);
      form.removeEventListener("submit", onSubmitMix, true);
      document.removeEventListener("click", onDrawerValidate, true);
      window.removeEventListener("milkhouse:order-sent", onOrderSent);
      if (stampTimer) window.clearInterval(stampTimer);
      window.clearInterval(specialPoll);
      form.removeEventListener("input", onFormEvent);
      form.removeEventListener("click", onFormEvent);
      form.removeEventListener("change", onFormEvent);
      // Le formulaire retourne à sa place d'origine dans la carte.
      card.insertBefore(form, null);
      row.remove();
      section.classList.remove("mh-reservation", "mh-reservation--tactile", "mh-reservation--tearoff", "is-revealed");
    };
  }

  const teardownCurrent = () => {
    if (teardown) {
      try { teardown(); } catch (_) {}
    }
    teardown = null;
    currentSection = null;
  };

  const bootedAt = performance.now();

  const tryInit = () => {
    const section = document.querySelector(SECTION_SELECTOR);
    if (!section) {
      if (currentSection && !document.contains(currentSection)) teardownCurrent();
      return false;
    }
    if (currentSection === section && section.classList.contains("mh-reservation")) return true;
    if (currentSection && currentSection !== section) teardownCurrent();
    const card = section.querySelector(CARD_SELECTOR);
    const form = card && card.querySelector("form");
    if (!card || !form) return false;
    const formsReady = !!form.querySelector('[data-mh-request-form="1"]');
    const waitForms = performance.now() - bootedAt < FALLBACK_HYDRATE_MS;
    if (!formsReady && waitForms) return false;
    if (!isHydrated(section) && waitForms) return false;
    const cleanup = mount(section, card, form);
    if (!cleanup) return false;
    teardown = cleanup;
    currentSection = section;
    return true;
  };

  let pollId = 0;
  const startPolling = () => {
    if (tryInit()) return;
    let tries = 0;
    pollId = window.setInterval(() => {
      tries++;
      if (tryInit() || tries > 200) {
        window.clearInterval(pollId);
        pollId = 0;
      }
    }, 120);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startPolling, { once: true });
  } else {
    startPolling();
  }
  window.addEventListener("load", () => { tryInit(); });

  const root = document.getElementById("main") || document.body;
  const observer = new MutationObserver(() => {
    if (currentSection && !document.contains(currentSection)) teardownCurrent();
    if (!currentSection) tryInit();
  });
  observer.observe(root, { childList: true, subtree: true });
})();
