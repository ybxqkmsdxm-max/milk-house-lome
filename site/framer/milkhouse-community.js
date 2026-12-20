/* Milk House Lomé — #17 Communauté : Wire Grid Board (PC) + Sticker Board (mobile)
 * Web-clone des previews Marketplace (source réelle des bundles) :
 *  - PC (>= 1200px)     : « Wire Grid Board » — grille de fils cuivre
 *    (cellule 28px, marge 16, fond #F5F1EA, rayon 16), cartes accrochées
 *    par une punaise en haut-centre (origine haut-centre, ombre portée).
 *    Source statique : nos 3 tuiles deviennent les cartes épinglées.
 *  - Mobile & tablette  : « Sticker Board Lite » — stickers die-cut
 *    (bordure blanche 5px, ombre portée) seminés (seed 7), drag avec
 *    peel au coin (60%), lift ×1.08, lean vélocité ±14°, slap ±6° à la
 *    relâche, clavier (flèches, Entrée/Espace), double-clic = reset.
 * Adaptations DA Milk House : heading/CTA Framer conservés, tuiles et
 * titres récents extraits du DOM d'origine, palette du site.
 */
(() => {
  if (window.__mhCommunityBooted) return;
  window.__mhCommunityBooted = true;

  const SECTION_SELECTOR = 'section[data-framer-name="Community Board"]';
  const GRID_SELECTOR = '[data-framer-name="Grid"]';
  const MQ_DESKTOP = window.matchMedia("(min-width: 1200px)");
  const FALLBACK_HYDRATE_MS = 12000;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // --- Source Sticker : paramètres par défaut du composant ---
  const STK = { size: 140, variance: 20, maxTilt: 14, peel: 60, lift: 1.08, lean: 14, slap: 6, seed: 7 };

  // RNG seedé (mulberry32) — source : fabrique N(seed*131+n).
  const mulberry = (seed) => {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  let currentSection = null;
  let teardown = null;

  function mount(section, grid) {
    const tiles = [...grid.querySelectorAll(":scope > a")];
    if (tiles.length < 2) return null;
    section.classList.add("mh-community");

    const categories = tiles.map((tile) => ({
      tile,
      name: (tile.querySelector("h2")?.textContent || "").trim(),
      posts: [...tile.querySelectorAll('[data-framer-name="Post Line"]')]
        .map((p) => p.textContent.trim().replace(/\s+/g, " "))
        .filter(Boolean),
    }));
    if (categories.some((c) => !c.name)) return null;

    const reduced = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ================= PC : Wire Grid Board ================= */
    const wireBoard = document.createElement("div");
    wireBoard.className = "mh-wire-board";
    wireBoard.setAttribute("aria-label", "Nos catégories épinglées au tableau");

    const WIRE_POS = [
      { left: "16.5%", top: "64px", rot: -3 },
      { left: "50%", top: "84px", rot: 2 },
      { left: "83.5%", top: "64px", rot: -1.5 },
    ];
    // Wrapper de positionnement : Framer anime le transform de la tuile
    // (entrée au scroll), on ne doit pas poser notre placement dessus.
    const wrapEls = categories.map(() => {
      const wrap = document.createElement("div");
      wrap.className = "mh-wire-wrap";
      const pin = document.createElement("span");
      pin.className = "mh-wire-pin";
      pin.setAttribute("aria-hidden", "true");
      wrap.appendChild(pin);
      return wrap;
    });

    const placeTilesOnWire = () => {
      categories.forEach((c, i) => {
        const pos = WIRE_POS[i % WIRE_POS.length];
        const wrap = wrapEls[i];
        c.tile.classList.add("mh-wire-item");
        wrap.style.left = pos.left;
        wrap.style.top = pos.top;
        wrap.style.transform = `translate(-50%, 0%) rotate(${pos.rot}deg)`;
        wrap.appendChild(c.tile);
        wireBoard.appendChild(wrap);
      });
    };
    const restoreTilesToGrid = () => {
      categories.forEach((c, i) => {
        c.tile.classList.remove("mh-wire-item");
        grid.appendChild(c.tile);
        if (wrapEls[i].parentElement === wireBoard) wireBoard.removeChild(wrapEls[i]);
      });
    };

    /* ================= Mobile : Sticker Board ================= */
    const stickerBoard = document.createElement("div");
    stickerBoard.className = "mh-sticker-board";
    stickerBoard.setAttribute("role", "group");
    stickerBoard.setAttribute("aria-label", "Nos nouveautés en stickers déplaçables");

    const CAT_STYLE = [
      { shape: "pill", bg: "#FF6EA8", fg: "#2A1220", scale: 1.0 },
      { shape: "rect", bg: "#2A1220", fg: "#FFF4F8", scale: 0.95 },
      { shape: "pill", bg: "#FFE8F1", fg: "#2A1220", scale: 1.0 },
    ];
    const POST_BG = ["#FFF4F8", "#FFDCEB", "#FFF4F8", "#FFE8F1"];

    // Données stickers : 3 catégories + leurs titres récents.
    const stickerData = [];
    categories.forEach((c, ci) => {
      const st = CAT_STYLE[ci % CAT_STYLE.length];
      stickerData.push({
        label: c.name,
        shape: st.shape,
        bg: st.bg,
        fg: st.fg,
        baseScale: st.scale,
        kind: "cat",
        zBase: 100,
        aria: c.name + " — voir tout le board",
      });
      c.posts.forEach((post, pi) => {
        stickerData.push({
          label: post,
          shape: "pill",
          bg: POST_BG[(ci + pi) % POST_BG.length],
          fg: "#2A1220",
          baseScale: 0.72,
          kind: "post",
          zBase: 10,
          aria: post + " — catégorie " + c.name,
        });
      });
    });

    // Layout seedé (source de()) : scatter poisson + rotation ±maxTilt,
    // adapté au portrait mobile : dispersion sur toute la planche
    // (x 8–92 %, y 10–90 %) avec métrique tenant compte du ratio du board.
    const layoutStickers = (items) => {
      const rng = mulberry(STK.seed * 131 + items.length);
      const minDist = 150 / Math.sqrt(Math.max(1, items.length));
      const aspect = window.matchMedia("(min-width: 761px)").matches ? 1.25 : 0.54;
      const placed = [];
      return items.map((it, idx) => {
        // Taille : variance alternée ±20% (source c()).
        const raw = it.baseScale ?? 1;
        const v = (STK.variance / 100) * ((idx % 2 ? 1 : -1) * 0.5 + (rng() - 0.5));
        const s = clamp(raw * (1 + v), 0.3, 3);
        let best = { x: 50, y: 50 }, bestD = -1;
        for (let k = 0; k < 48; k++) {
          const x = 8 + rng() * 84, y = 10 + rng() * 80;
          let d = Infinity;
          for (const p of placed) d = Math.min(d, Math.hypot((x - p.x) * aspect, (y - p.y) * 1.3));
          if (d > bestD) { bestD = d; best = { x, y }; }
          if (d >= minDist) break;
        }
        placed.push(best);
        return { ...best, r: (rng() - 0.5) * 2 * STK.maxTilt, s };
      });
    };
    const layout = layoutStickers(stickerData);

    const shadowFor = (held) => {
      const t = 0.5; // shadow 50 (source)
      return held
        ? `drop-shadow(0 ${10 + 14 * t}px ${10 + 18 * t}px rgba(42,18,32,${0.18 + 0.3 * t}))`
        : `drop-shadow(0 ${1 + 4 * t}px ${2 + 6 * t}px rgba(42,18,32,${0.08 + 0.22 * t}))`;
    };
    const transformFor = (st, held) =>
      `translate(-50%, -50%) rotate(${st.r}deg) scale(${st.s * (held && !reduced() ? STK.lift : 1)})`;
    const peelClip = (st, leg) => {
      const otherX = st.cornerX === 0 ? leg : 100 - leg;
      const otherY = st.cornerY === 0 ? leg : 100 - leg;
      return `polygon(${st.cornerX}% ${st.cornerY}%, ${otherX}% ${st.cornerY}%, ${st.cornerX}% ${otherY}%)`;
    };
    const peelGradient = (st) => {
      const deg = st.cornerX === 0 ? (st.cornerY === 0 ? 135 : 45) : st.cornerY === 0 ? 225 : 315;
      return `linear-gradient(${deg}deg, #ffffff 0%, #ededed 45%, #b9b9b9 100%)`;
    };

    const states = stickerData.map((d, i) => ({
      data: d,
      ...layout[i],
      vx: 0, vy: 0, held: false, kbGrab: false, moved: false,
      downT: 0, downX: 0, downY: 0, prevX: 0, prevY: 0, prevT: 0,
      cornerX: 100, cornerY: 0,
      el: null, tiltEl: null, peelEl: null,
    }));
    let zCounter = 200;
    let suppressClick = false;

    const clampInside = (st) => {
      if (!st.el) return;
      const bw = stickerBoard.clientWidth || 1;
      const bh = stickerBoard.clientHeight || 1;
      const r = st.el.getBoundingClientRect();
      // Débordement partiel autorisé (35% de la demi-taille) : les stickers
      // couvrent toute la largeur de l'écran au lieu d'une colonne centrale.
      const hw = ((r.width / 2 / bw) * 100) * 0.35;
      const hh = ((r.height / 2 / bh) * 100) * 0.35;
      st.x = hw >= 50 ? 50 : clamp(st.x, hw, 100 - hw);
      st.y = hh >= 50 ? 50 : clamp(st.y, hh, 100 - hh);
    };
    const placeEl = (st) => {
      if (!st.el) return;
      st.el.style.left = st.x + "%";
      st.el.style.top = st.y + "%";
    };
    const bringToFront = (st) => {
      if (st.el) st.el.style.zIndex = String(++zCounter);
    };
    const setTransform = (st, held, fast) => {
      if (!st.el) return;
      st.el.style.transition = reduced()
        ? "none"
        : fast
          ? "transform .28s cubic-bezier(.2,1.3,.4,1), filter .28s ease"
          : "transform .45s cubic-bezier(.2,1.6,.35,1), filter .35s ease";
      st.el.style.transform = transformFor(st, held);
      st.el.style.filter = shadowFor(held);
    };
    const dropPeel = (st) => {
      if (st.peelEl) st.peelEl.style.clipPath = peelClip(st, 0);
    };
    const liftPeel = (st) => {
      if (!st.peelEl || reduced()) return;
      st.peelEl.style.background = peelGradient(st);
      st.peelEl.style.clipPath = peelClip(st, 0);
      const leg = clamp(STK.peel, 0, 100) * (st.data.shape === "circle" ? 0.95 : 0.55);
      requestAnimationFrame(() => {
        if ((st.held || st.kbGrab) && st.peelEl) st.peelEl.style.clipPath = peelClip(st, leg);
      });
    };

    const onDown = (e, st) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      st.held = true; st.moved = false; st.vx = 0; st.vy = 0;
      st.downX = st.prevX = e.clientX;
      st.downY = st.prevY = e.clientY;
      st.downT = st.prevT = e.timeStamp || performance.now();
      const r = st.el.getBoundingClientRect();
      const relX = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
      const relY = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
      st.cornerX = relX < 50 ? 0 : 100;
      st.cornerY = relY < 50 ? 0 : 100;
      bringToFront(st);
      st.el.style.cursor = "grabbing";
      setTransform(st, true, true);
      liftPeel(st);
      try { st.el.setPointerCapture(e.pointerId); } catch (_) {}
    };
    const onMove = (e, st) => {
      if (!st.held) return;
      const bw = stickerBoard.clientWidth || 1;
      const bh = stickerBoard.clientHeight || 1;
      const now = e.timeStamp || performance.now();
      const dx = e.clientX - st.prevX;
      const dy = e.clientY - st.prevY;
      const dt = Math.max(0.004, (now - st.prevT) / 1000);
      st.vx = st.vx * 0.6 + (dx / dt) * 0.4;
      st.vy = st.vy * 0.6 + (dy / dt) * 0.4;
      st.prevX = e.clientX; st.prevY = e.clientY; st.prevT = now;
      if (Math.hypot(e.clientX - st.downX, e.clientY - st.downY) > 6) st.moved = true;
      if (st.moved && e.cancelable) e.preventDefault();
      st.x += (dx / bw) * 100;
      st.y += (dy / bh) * 100;
      clampInside(st);
      placeEl(st);
      if (st.tiltEl && !reduced()) {
        const rx = clamp(-st.vy / 60, -STK.lean, STK.lean);
        const ry = clamp(st.vx / 60, -STK.lean, STK.lean);
        st.tiltEl.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
      }
    };
    const onUp = (e, st, idx) => {
      if (!st.held) return;
      st.held = false;
      const speed = Math.hypot(st.vx, st.vy);
      const dir = Math.abs(st.vx) > 20 ? Math.sign(st.vx) : idx % 2 ? 1 : -1;
      const slapAmt = reduced() ? 0 : dir * clamp(STK.slap, 0, 30) * clamp(speed / 900, 0.35, 1);
      st.r += slapAmt;
      st.el.style.cursor = "grab";
      setTransform(st, false, false);
      if (st.tiltEl) st.tiltEl.style.transform = "rotateX(0deg) rotateY(0deg)";
      dropPeel(st);
      if (st.moved) suppressClick = true;
      st.vx = 0; st.vy = 0;
    };
    const onKeyDown = (e, st, idx) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        if (st.kbGrab) {
          st.kbGrab = false;
          st.r += reduced() ? 0 : (idx % 2 ? 1 : -1) * clamp(STK.slap, 0, 30) * 0.5;
          st.el.setAttribute("aria-pressed", "false");
          setTransform(st, false, false);
          dropPeel(st);
        } else {
          st.kbGrab = true;
          bringToFront(st);
          st.el.setAttribute("aria-pressed", "true");
          setTransform(st, true, true);
          liftPeel(st);
        }
        return;
      }
      if (e.key === "Escape") {
        if (st.kbGrab) {
          st.kbGrab = false;
          st.el.setAttribute("aria-pressed", "false");
          setTransform(st, false, false);
          dropPeel(st);
        }
        return;
      }
      const step = e.shiftKey ? 5 : 1;
      let dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;
      e.preventDefault();
      st.x += dx; st.y += dy;
      clampInside(st);
      bringToFront(st);
      if (st.el && !reduced()) st.el.style.transition = "left .15s ease, top .15s ease, transform .28s cubic-bezier(.2,1.3,.4,1), filter .28s ease";
      placeEl(st);
    };

    for (const [idx, st] of states.entries()) {
      const a = document.createElement("a");
      a.href = "/community";
      a.className = "mh-sticker mh-sticker--" + st.data.shape + (st.data.kind === "cat" ? " mh-sticker--cat" : "");
      a.setAttribute("aria-label", st.data.aria);
      a.setAttribute("aria-pressed", "false");
      a.style.background = st.data.bg;
      a.style.color = st.data.fg;
      const tilt = document.createElement("span");
      tilt.className = "mh-sticker-tilt";
      const face = document.createElement("span");
      face.className = "mh-sticker-face";
      face.textContent = st.data.label;
      const peel = document.createElement("span");
      peel.className = "mh-sticker-peel";
      peel.setAttribute("aria-hidden", "true");
      tilt.append(face, peel);
      a.appendChild(tilt);
      st.el = a; st.tiltEl = tilt; st.peelEl = peel;
      a.addEventListener("pointerdown", (e) => onDown(e, st));
      a.addEventListener("pointermove", (e) => onMove(e, st));
      a.addEventListener("pointerup", (e) => onUp(e, st, idx));
      a.addEventListener("pointercancel", (e) => onUp(e, st, idx));
      a.addEventListener("keydown", (e) => onKeyDown(e, st, idx));
      a.addEventListener("dragstart", (e) => e.preventDefault());
      stickerBoard.appendChild(a);
    }
    // Click après drag : ne pas naviguer (source : boutons, pas de navigation).
    stickerBoard.addEventListener("click", (e) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    }, true);
    // Double-clic board : reset au layout seedé (source resetOnDoubleClick).
    stickerBoard.addEventListener("dblclick", () => {
      if (reduced()) return;
      states.forEach((st, i) => {
        st.x = layout[i].x; st.y = layout[i].y; st.r = layout[i].r;
        if (st.el) st.el.style.transition = "left .4s ease, top .4s ease, transform .45s cubic-bezier(.2,1.6,.35,1)";
        placeEl(st);
        setTransform(st, false, false);
      });
    });

    const placeStickers = () => {
      for (const [idx, st] of states.entries()) {
        clampInside(st);
        placeEl(st);
        if (st.el) {
          st.el.style.transform = transformFor(st, st.held);
          st.el.style.filter = shadowFor(st.held);
          st.el.style.zIndex = String((st.data.zBase ?? 10) + idx);
        }
      }
    };

    /* ================= Bascule PC / mobile ================= */
    let mode = "";
    const applyMode = () => {
      const desktop = MQ_DESKTOP.matches;
      const next = desktop ? "wire" : "stickers";
      if (mode === next) return;
      mode = next;
      section.classList.toggle("mh-community--wire", desktop);
      section.classList.toggle("mh-community--stickers", !desktop);
      grid.before(wireBoard);
      grid.after(stickerBoard);
      if (desktop) {
        placeTilesOnWire();
      } else {
        restoreTilesToGrid();
        // Le board sticker se mesure une fois visible.
        requestAnimationFrame(placeStickers);
      }
    };

    const onResize = () => {
      if (mode === "stickers") {
        for (const st of states) { clampInside(st); placeEl(st); }
      }
    };

    MQ_DESKTOP.addEventListener("change", applyMode);
    window.addEventListener("resize", onResize, { passive: true });
    applyMode();

    return () => {
      MQ_DESKTOP.removeEventListener("change", applyMode);
      window.removeEventListener("resize", onResize);
      restoreTilesToGrid();
      wireBoard.remove();
      stickerBoard.remove();
      section.classList.remove("mh-community", "mh-community--wire", "mh-community--stickers");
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
    if (currentSection === section && section.classList.contains("mh-community")) return true;
    if (currentSection && currentSection !== section) teardownCurrent();
    if (!isHydrated(section) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    const grid = section.querySelector(GRID_SELECTOR);
    if (!grid) return false;
    const cleanup = mount(section, grid);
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
      if (tryInit() || tries > 160) {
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
