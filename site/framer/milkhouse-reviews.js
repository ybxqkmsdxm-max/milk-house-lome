/* Milk House Lomé — #14 Avis clients : Pinboard (PC) + Card Pro (mobile)
 * Web-clone des previews Marketplace (source réelle des bundles) :
 *  - PC (>= 1200px)     : « Testimonial Pinboard » — notes punaisées à formes
 *    square/tall/wide, spots seedés (seed 4, scatter 50, lean 7°), drag
 *    élastique 0.08, swing (±14° sur la vélocité), lift hover 1.035 / drag
 *    1.06, transitions de spot 0.8s.
 *  - Mobile & tablette  : « Testimonial Card Pro » (mode <= 520px du
 *    composant) — carrousel horizontal snap, cartes 256x320 radius 28,
 *    rotations par carte [-5,3,-2,4,-3,6], gap 16, padding vertical 40.
 * Adaptations DA Milk House : palette de teintes maison, polices du site,
 * textes/avatars Framer d'origine inchangés.
 */
(() => {
  if (window.__mhReviewsBooted) return;
  window.__mhReviewsBooted = true;

  const SECTION_SELECTOR = 'section[data-framer-name="Reviews"]';
  const BUBBLES_SELECTOR = '[data-framer-name="Bubbles"]';
  const CARD_SELECTOR = '[data-framer-name="Bubble"]';
  const MQ_DESKTOP = window.matchMedia("(min-width: 1200px)");
  const FALLBACK_HYDRATE_MS = 12000;

  // --- Source Pinboard : RNG seedé + grille de spots (valeurs de la preview) ---
  const io = (seed, index, slot) => {
    let r = (seed * 374761393 + index * 668265263 + slot * 1442695041) >>> 0;
    r = Math.imul(r ^ (r >>> 13), 1274126177);
    r ^= r >>> 16;
    r = Math.imul(r ^ (r >>> 7), 2246822519);
    return ((r ^ (r >>> 15)) >>> 0) / 4294967295;
  };
  const spots = (count, columns, scatter, lean, seed) => {
    const a = Math.max(1, Math.min(columns, count || 1));
    const o = Math.max(1, Math.ceil(count / a));
    const s = Math.max(0, Math.min(100, scatter)) / 100;
    const out = [];
    for (let t = 0; t < count; t++) {
      const row = Math.floor(t / a);
      const rowCount = Math.min(a, count - row * a);
      const col = (t % a) + (a - rowCount) / 2;
      const dx = (io(seed, t, 1) * 2 - 1) * 0.22 * s;
      const dy = (io(seed, t, 2) * 2 - 1) * 0.3 * s;
      const turn = (io(seed, t, 3) * 2 - 1) * lean;
      out.push({ left: ((col + 0.5 + dx) / a) * 100, top: ((row + 0.5 + dy) / o) * 100, turn });
    }
    return out;
  };
  const SHAPES = ["square", "tall", "wide", "tall", "wide", "square"];
  const shapeBox = (shape, size) =>
    shape === "tall"
      ? { w: size * 0.82, h: size * 1.14 }
      : shape === "wide"
        ? { w: size * 1.22, h: size * 0.9 }
        : { w: size, h: size };
  const PIN_COLORS = ["#E2483D", "#3F7BE0", "#F2C230"];
  // --- Source Card Pro : rotations et teintes adaptées à la palette Milk House ---
  const CARD_ROTATIONS = [-5, 3, -2, 4, -3, 6];
  const CARD_TINTS = ["#FFFFFF", "#FFE8F1", "#DFF7E8", "#FFF3C9", "#FFE8F1", "#DFF7E8"];

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  let currentSection = null;
  let teardown = null;

  function mount(section, stage, cards) {
    if (cards.length < 2) return null;
    section.classList.add("mh-reviews");

    let mode = "";
    let seedCounter = 0;
    let zTop = 100;
    let drag = null;
    const timers = new Set();
    const later = (fn, ms) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        fn();
      }, ms);
      timers.add(id);
      return id;
    };

    const clearCardInline = () => {
      for (const card of cards) {
        card.style.left = "";
        card.style.top = "";
        card.style.width = "";
        card.style.height = "";
        card.style.transform = "";
        card.style.zIndex = "";
        card.style.opacity = "";
        card.style.background = "";
        card.removeAttribute("data-mh-rot");
        card.style.setProperty("--mh-pin", "");
        card.classList.remove("is-dragging");
      }
      stage.classList.remove("is-animating");
      stage.scrollLeft = 0;
    };

    /* ---------- PC : Pinboard (source) ---------- */
    const noteSize = () => {
      const w = stage.clientWidth || 1100;
      return Math.max(200, Math.min(286, w * 0.27));
    };
    const placeSpot = (card, spot, box, animate) => {
      card.style.width = box.w + "px";
      card.style.height = box.h + "px";
      card.style.left = `clamp(${box.w / 2 + 6}px, ${spot.left}%, calc(100% - ${box.w / 2 + 6}px))`;
      card.style.top = `clamp(${box.h / 2 + 6}px, ${spot.top}%, calc(100% - ${box.h / 2 + 6}px))`;
      card.dataset.mhRot = String(spot.turn);
      card.style.transform = `translate(-50%, -50%) rotate(${spot.turn}deg)`;
      card.style.zIndex = String(++zTop);
      if (animate) {
        card.style.opacity = "1";
      }
    };
    const applyPinEntrance = () => {
      const list = spots(cards.length, 3, 50, 7, 4 + seedCounter * 97);
      const size = noteSize();
      cards.forEach((card, i) => {
        placeSpot(card, list[i], shapeBox(SHAPES[i % SHAPES.length], size), false);
        card.style.opacity = "0";
        const rot = Number(card.dataset.mhRot || 0);
        card.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(0.85)`;
        later(() => {
          if (mode !== "pin") return;
          stage.classList.add("is-animating");
          card.style.opacity = "1";
          card.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(1)`;
        }, i * 70);
      });
    };
    const setPinTransform = (card, scale) => {
      const rot = Number(card.dataset.mhRot || 0);
      const swing = drag && drag.card === card ? drag.swing : 0;
      card.style.transform = `translate(-50%, -50%) rotate(${rot + swing}deg) scale(${scale})`;
    };
    const onPinPointerDown = (e) => {
      if (mode !== "pin") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const card = e.target.closest && e.target.closest(CARD_SELECTOR);
      if (!card || !stage.contains(card)) return;
      const stageRect = stage.getBoundingClientRect();
      const rect = card.getBoundingClientRect();
      drag = {
        card,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        cx: rect.left + rect.width / 2 - stageRect.left,
        cy: rect.top + rect.height / 2 - stageRect.top,
        w: rect.width,
        h: rect.height,
        lastX: e.clientX,
        lastT: performance.now(),
        velX: 0,
        swing: 0,
      };
      card.style.zIndex = String(++zTop);
      card.classList.add("is-dragging");
      stage.classList.remove("is-animating");
      try {
        card.setPointerCapture(e.pointerId);
      } catch (_) {}
    };
    const onPinPointerMove = (e) => {
      if (!drag || e.pointerId !== drag.pointerId || mode !== "pin") return;
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      const dt = Math.max(1, now - drag.lastT);
      const vx = ((e.clientX - drag.lastX) / dt) * 1000; // px/s, comme la source
      drag.velX = drag.velX * 0.65 + vx * 0.35;
      drag.lastX = e.clientX;
      drag.lastT = now;
      const swingTarget = Math.max(-14, Math.min(14, -drag.velX * 0.012));
      drag.swing += (swingTarget - drag.swing) * 0.35;
      const stageRect = stage.getBoundingClientRect();
      const minCx = drag.w / 2 + 6;
      const maxCx = stageRect.width - drag.w / 2 - 6;
      const minCy = drag.h / 2 + 6;
      const maxCy = stageRect.height - drag.h / 2 - 6;
      let cx = drag.cx + (e.clientX - drag.startX);
      let cy = drag.cy + (e.clientY - drag.startY);
      // dragElastic 0.08 au-delà des contraintes (source).
      if (cx < minCx) cx = minCx + (cx - minCx) * 0.08;
      else if (cx > maxCx) cx = maxCx + (cx - maxCx) * 0.08;
      if (cy < minCy) cy = minCy + (cy - minCy) * 0.08;
      else if (cy > maxCy) cy = maxCy + (cy - maxCy) * 0.08;
      drag.card.style.left = cx + "px";
      drag.card.style.top = cy + "px";
      setPinTransform(drag.card, 1.06);
    };
    const endPinDrag = (e) => {
      if (!drag || e.pointerId !== drag.pointerId) return;
      const card = drag.card;
      const stageRect = stage.getBoundingClientRect();
      let cx = parseFloat(card.style.left) || 0;
      let cy = parseFloat(card.style.top) || 0;
      cx = Math.max(drag.w / 2 + 6, Math.min(stageRect.width - drag.w / 2 - 6, cx));
      cy = Math.max(drag.h / 2 + 6, Math.min(stageRect.height - drag.h / 2 - 6, cy));
      drag = null;
      card.classList.remove("is-dragging");
      stage.classList.add("is-animating");
      card.style.left = cx + "px";
      card.style.top = cy + "px";
      setPinTransform(card, 1);
    };
    const onPinHover = (e) => {
      if (mode !== "pin" || (drag && drag.card === e.currentTarget)) return;
      setPinTransform(e.currentTarget, 1.035);
    };
    const onPinHoverOut = (e) => {
      if (mode !== "pin" || (drag && drag.card === e.currentTarget)) return;
      setPinTransform(e.currentTarget, 1);
    };

    /* ---------- Mobile : Card Pro, carrousel snap (source) ---------- */
    const applyCarousel = () => {
      cards.forEach((card, i) => {
        card.style.transform = `rotate(${CARD_ROTATIONS[i % CARD_ROTATIONS.length]}deg)`;
        card.style.background = CARD_TINTS[i % CARD_TINTS.length];
        card.style.zIndex = String(i + 1);
      });
      stage.scrollLeft = 0;
    };

    /* ---------- Bascule PC / mobile ---------- */
    const applyMode = () => {
      const desktop = MQ_DESKTOP.matches;
      const next = desktop ? "pin" : "carousel";
      if (mode === next) return;
      mode = next;
      drag = null;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      clearCardInline();
      section.classList.toggle("mh-reviews--pin", desktop);
      section.classList.toggle("mh-reviews--carousel", !desktop);
      cards.forEach((card, i) => {
        card.style.setProperty("--mh-pin", PIN_COLORS[i % PIN_COLORS.length]);
      });
      if (desktop) applyPinEntrance();
      else applyCarousel();
    };
    const onResize = () => {
      if (mode !== "pin" || drag) return;
      // Préserve les positions relatives (% du panneau), comme les spots d'origine.
      const sr = stage.getBoundingClientRect();
      if (!sr.width || !sr.height) return;
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (!r.width) continue;
        const cx = ((r.left + r.width / 2 - sr.left) / sr.width) * 100;
        const cy = ((r.top + r.height / 2 - sr.top) / sr.height) * 100;
        const rot = Number(card.dataset.mhRot || 0);
        card.style.left = `clamp(${r.width / 2 + 6}px, ${cx}%, calc(100% - ${r.width / 2 + 6}px))`;
        card.style.top = `clamp(${r.height / 2 + 6}px, ${cy}%, calc(100% - ${r.height / 2 + 6}px))`;
        card.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
      }
    };

    stage.addEventListener("pointerdown", onPinPointerDown);
    stage.addEventListener("pointermove", onPinPointerMove, { passive: false });
    stage.addEventListener("pointerup", endPinDrag);
    stage.addEventListener("pointercancel", endPinDrag);
    for (const card of cards) {
      card.addEventListener("pointerenter", onPinHover);
      card.addEventListener("pointerleave", onPinHoverOut);
    }
    MQ_DESKTOP.addEventListener("change", applyMode);
    window.addEventListener("resize", onResize, { passive: true });

    applyMode();

    return () => {
      MQ_DESKTOP.removeEventListener("change", applyMode);
      window.removeEventListener("resize", onResize);
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      stage.removeEventListener("pointerdown", onPinPointerDown);
      stage.removeEventListener("pointermove", onPinPointerMove);
      stage.removeEventListener("pointerup", endPinDrag);
      stage.removeEventListener("pointercancel", endPinDrag);
      for (const card of cards) {
        card.removeEventListener("pointerenter", onPinHover);
        card.removeEventListener("pointerleave", onPinHoverOut);
      }
      clearCardInline();
      section.classList.remove("mh-reviews", "mh-reviews--pin", "mh-reviews--carousel");
    };
  }

  const teardownCurrent = () => {
    if (teardown) {
      try {
        teardown();
      } catch (_) {}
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
    if (currentSection === section && section.classList.contains("mh-reviews")) return true;
    if (currentSection && currentSection !== section) teardownCurrent();
    if (!isHydrated(section) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    const stage = section.querySelector(BUBBLES_SELECTOR);
    if (!stage) return false;
    const cards = [...stage.querySelectorAll(CARD_SELECTOR)];
    if (cards.length < 2) return false;
    const cleanup = mount(section, stage, cards);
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
  window.addEventListener("load", () => {
    tryInit();
  });

  const root = document.getElementById("main") || document.body;
  const observer = new MutationObserver(() => {
    if (currentSection && !document.contains(currentSection)) teardownCurrent();
    if (!currentSection) tryInit();
  });
  observer.observe(root, { childList: true, subtree: true });
})();
