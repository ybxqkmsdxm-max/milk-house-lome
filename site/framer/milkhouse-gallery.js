/* Milk House Lomé — Galerie Instagram mobile : carrousel + lightbox
 * Mobile & tablette (< 1200px) : l'éventail Framer devient un carrousel
 * horizontal à snap en boucle infinie (copies en début/fin) ; un tap sur
 * une photo ouvre une lightbox plein écran
 * (fermeture, flèches, swipe, clavier). Desktop (>= 1200px) : éventail
 * d'origine inchangé. Adapté de « CMS Scroll Gallery » + « CMS Gallery
 * Lightbox » (Framer Marketplace) aux cartes déjà rendues.
 */
(() => {
  if (window.__mhGalleryBooted) return;
  window.__mhGalleryBooted = true;

  const SECTION_SELECTOR = 'section[data-framer-name="Instagram"]';
  const STAGE_SELECTOR = '[data-framer-name="Fan Stage"]';
  const CARD_SELECTOR = '[data-framer-name="Photo Card"], [data-framer-name="Front Card"]';
  const MQ_MOBILE = window.matchMedia("(max-width: 1199.98px)");
  const FALLBACK_HYDRATE_MS = 12000;
  // Ordre visuel du carrousel (éventail : extrême gauche → centre → extrême droite)
  // appliqué sur l'ordre DOM [gauche loin, droite loin, gauche près, droite près, avant].
  const VISUAL_ORDER = [0, 2, 4, 3, 1];

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  let currentSection = null;
  let teardown = null;

  function mount(section, stage, cardsDom) {
    if (cardsDom.length < 2) return null;

    const items = VISUAL_ORDER.filter((i) => cardsDom[i]).map((i) => cardsDom[i]);
    const photos = items.map((card) => {
      const img = card.querySelector("img");
      return {
        card,
        src: img ? img.currentSrc || img.getAttribute("src") || "" : "",
        srcset: img ? img.getAttribute("srcset") || "" : "",
        alt: img ? img.alt || "Photo Instagram Milk House Lomé" : "Photo Instagram Milk House Lomé",
      };
    });

    section.classList.add("mh-gallery");

    // --- Cards du carrousel : ordre visuel + activation clavier/tactile ---
    const rankOf = new Map(items.map((card, rank) => [card, rank]));
    for (const card of cardsDom) {
      card.style.order = String(rankOf.get(card) ?? 0);
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute(
        "aria-label",
        "Agrandir la photo Instagram " + (rankOf.get(card) + 1) + " sur " + photos.length
      );
    }
    // --- Boucle infinie : copies de la série avant et après la série réelle.
    // Quand le défilement atteint une copie, on saute (± une série) à la
    // position équivalente : le saut est invisible, la boucle est sans fin.
    const prependClones = [];
    const appendClones = [];
    photos.forEach((photo, rank) => {
      const mkClone = (order) => {
        const clone = photo.card.cloneNode(true);
        clone.style.order = String(order);
        clone.removeAttribute("role");
        clone.removeAttribute("tabindex");
        clone.removeAttribute("aria-label");
        clone.setAttribute("aria-hidden", "true");
        return clone;
      };
      prependClones[rank] = mkClone(rank - photos.length);
      appendClones[rank] = mkClone(rank + photos.length);
    });
    for (let r = prependClones.length - 1; r >= 0; r--) {
      stage.insertBefore(prependClones[r], stage.firstChild);
    }
    for (const clone of appendClones) stage.appendChild(clone);
    const setWidthOf = () =>
      prependClones[0] && items[0] ? items[0].offsetLeft - prependClones[0].offsetLeft : 0;

    // Le centre d'origine (Front Card) arrive en premier plan du carrousel.
    requestAnimationFrame(() => {
      const front = photos.find((p) => p.card.getAttribute("data-framer-name") === "Front Card");
      if (!front) return;
      const target =
        front.card.offsetLeft - (stage.clientWidth - front.card.clientWidth) / 2;
      stage.scrollLeft = Math.max(0, target);
    });

    /* ---------- Lightbox ---------- */
    const overlay = document.createElement("div");
    overlay.className = "mh-lightbox";
    overlay.hidden = true;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Photo Instagram Milk House Lomé en plein écran");
    overlay.innerHTML =
      '<button type="button" class="mh-lightbox-btn mh-lightbox-close" aria-label="Fermer">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>' +
      '<button type="button" class="mh-lightbox-btn mh-lightbox-prev" aria-label="Photo précédente">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M15 18l-6-6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<figure class="mh-lightbox-figure"><img alt=""></figure>' +
      '<button type="button" class="mh-lightbox-btn mh-lightbox-next" aria-label="Photo suivante">' +
      '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    document.body.appendChild(overlay);
    const lbImg = overlay.querySelector("img");
    const closeBtn = overlay.querySelector(".mh-lightbox-close");
    let index = 0;
    let lastFocus = null;
    let dragStart = null;

    const render = () => {
      const photo = photos[index];
      if (!photo || !photo.src) return;
      lbImg.src = photo.src;
      if (photo.srcset) lbImg.setAttribute("srcset", photo.srcset);
      else lbImg.removeAttribute("srcset");
      lbImg.alt = photo.alt;
    };
    const step = (dir) => {
      index = (index + dir + photos.length) % photos.length;
      render();
    };
    const open = (i) => {
      index = i;
      lastFocus = document.activeElement;
      render();
      overlay.hidden = false;
      document.body.style.overflow = "hidden";
      try {
        closeBtn.focus({ preventScroll: true });
      } catch (_) {}
    };
    const close = () => {
      overlay.hidden = true;
      document.body.style.overflow = "";
      if (lastFocus && typeof lastFocus.focus === "function") {
        try {
          lastFocus.focus({ preventScroll: true });
        } catch (_) {}
      }
    };
    const onOverlayClick = (e) => {
      if (e.target === overlay) close();
    };
    const onCloseClick = () => close();
    const onPrevClick = () => step(-1);
    const onNextClick = () => step(1);
    const onKeyDown = (e) => {
      if (overlay.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    };
    const onPointerDown = (e) => {
      dragStart = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      if (!dragStart) return;
      const dx = e.clientX - dragStart.x;
      const dy = e.clientY - dragStart.y;
      dragStart = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy)) return;
      step(dx < 0 ? 1 : -1);
    };

    overlay.addEventListener("click", onOverlayClick);
    closeBtn.addEventListener("click", onCloseClick);
    overlay.querySelector(".mh-lightbox-prev").addEventListener("click", onPrevClick);
    overlay.querySelector(".mh-lightbox-next").addEventListener("click", onNextClick);
    overlay.addEventListener("keydown", onKeyDown);
    overlay.addEventListener("pointerdown", onPointerDown);
    overlay.addEventListener("pointerup", onPointerUp);

    /* ---------- Activation des cartes (tap / clic / Entrée / Espace) ---------- */
    let downPos = null;
    const cloneHandlers = [];
    const cardHandlers = photos.map((photo, rank) => {
      const onPointerDownCard = (e) => {
        downPos = { x: e.clientX, y: e.clientY };
      };
      const onClickCard = (e) => {
        // Ignore le clic qui suit un vrai drag horizontal du carrousel.
        if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 12) {
          downPos = null;
          return;
        }
        downPos = null;
        open(photos.indexOf(photo));
      };
      const onKeyDownCard = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open(photos.indexOf(photo));
        }
      };
      photo.card.addEventListener("pointerdown", onPointerDownCard);
      photo.card.addEventListener("click", onClickCard);
      photo.card.addEventListener("keydown", onKeyDownCard);
      // Les copies de boucle ouvrent la même photo dans la lightbox.
      for (const clone of [prependClones[rank], appendClones[rank]]) {
        if (!clone) continue;
        clone.addEventListener("pointerdown", onPointerDownCard);
        clone.addEventListener("click", onClickCard);
        clone.addEventListener("keydown", onKeyDownCard);
        cloneHandlers.push({ clone, onPointerDownCard, onClickCard, onKeyDownCard });
      }
      return { onPointerDownCard, onClickCard, onKeyDownCard };
    });

    /* ---------- Boucle infinie du défilement ---------- */
    let jumping = false;
    let scrollTicking = false;
    const normalizeScroll = () => {
      const w = setWidthOf();
      if (!w) return;
      const x = stage.scrollLeft;
      let target = null;
      if (x < w) target = x + w;
      else if (x >= 2 * w) target = x - w;
      if (target === null) return;
      jumping = true;
      stage.style.scrollSnapType = "none";
      stage.scrollLeft = target;
      requestAnimationFrame(() => {
        stage.style.scrollSnapType = "";
        jumping = false;
      });
    };
    const onStageScroll = () => {
      if (jumping || scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        normalizeScroll();
      });
    };
    const onResize = () => normalizeScroll();
    stage.addEventListener("scroll", onStageScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const onModeChange = () => {
      if (!MQ_MOBILE.matches) teardownSelf();
    };
    MQ_MOBILE.addEventListener("change", onModeChange);

    function teardownSelf() {
      MQ_MOBILE.removeEventListener("change", onModeChange);
      stage.removeEventListener("scroll", onStageScroll);
      window.removeEventListener("resize", onResize);
      if (!overlay.hidden) close();
      overlay.remove();
      for (const h of cloneHandlers) {
        h.clone.removeEventListener("pointerdown", h.onPointerDownCard);
        h.clone.removeEventListener("click", h.onClickCard);
        h.clone.removeEventListener("keydown", h.onKeyDownCard);
        h.clone.remove();
      }
      for (const [i, photo] of photos.entries()) {
        const h = cardHandlers[i];
        photo.card.removeEventListener("pointerdown", h.onPointerDownCard);
        photo.card.removeEventListener("click", h.onClickCard);
        photo.card.removeEventListener("keydown", h.onKeyDownCard);
        photo.card.style.order = "";
        photo.card.removeAttribute("role");
        photo.card.removeAttribute("tabindex");
        photo.card.removeAttribute("aria-label");
      }
      section.classList.remove("mh-gallery");
    }

    return teardownSelf;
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
    if (!MQ_MOBILE.matches) return false;
    if (currentSection === section && section.classList.contains("mh-gallery")) return true;
    if (currentSection && currentSection !== section) teardownCurrent();
    // Attendre l'hydratation React de Framer pour ne pas perturber le rendu SSR.
    if (!isHydrated(section) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    const stage = section.querySelector(STAGE_SELECTOR);
    if (!stage) return false;
    const cards = [...stage.querySelectorAll(CARD_SELECTOR)];
    if (cards.length < 2) return false;
    const cleanup = mount(section, stage, cards);
    if (!cleanup) return false;
    teardown = cleanup;
    currentSection = section;
    return true;
  };

  const onModeMaybe = () => {
    if (MQ_MOBILE.matches) tryInit();
    else if (currentSection) teardownCurrent();
  };

  /* Démarrage : après parsing, on sonde l'hydratation puis on s'arrête. */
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
  MQ_MOBILE.addEventListener("change", onModeMaybe);

  /* Retour SPA sur la home : si Framer remplace la section, on réinitialise. */
  const root = document.getElementById("main") || document.body;
  const observer = new MutationObserver(() => {
    if (currentSection && !document.contains(currentSection)) teardownCurrent();
    if (!currentSection) tryInit();
  });
  observer.observe(root, { childList: true, subtree: true });
})();
