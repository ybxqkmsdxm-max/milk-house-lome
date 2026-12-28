/* Milk House Lomé — #7 Pile de promos
 * PC (>= 1200px)   : Card Stack Reveal (hover / click / clavier, pile + dépliage)
 * Mobile / tablette: Swipe Card Stack (drag, clavier, boucle)
 * Les deux comportements sont adaptés aux cartes promos Framer déjà rendues (aucune
 * photo de démo importée). Sans JS ou avant hydratation, la section reste intacte.
 */
(() => {
  if (window.__mhPromosBooted) return;
  window.__mhPromosBooted = true;

  const STACK_SELECTOR = '[data-framer-name="Specials Stack"]';
  const CARD_SELECTOR = 'a.framer-aa2uun, [data-framer-name="Special Card"]';
  const MQ_DESKTOP = window.matchMedia("(min-width: 1200px)");
  const FALLBACK_HYDRATE_MS = 12000;

  /* Card Stack Reveal — valeurs source (ao / csr-shared-lib) adaptées aux cartes Milk House */
  const CSR = {
    cardH: 112,
    peek: 68,
    gap: 12,
    controls: 56,
    depthOffset: 45,
    scaleFalloff: 0.02,
    blurAmount: 1.5,
    opacityFalloff: 0.12,
    minOpacity: 0.35,
    stagger: 50,
  };

  /* Swipe Card Stack — valeurs source (yo / swipe-shared-lib) */
  const SWIPE = {
    offsetX: 0,
    offsetY: 10,
    scaleStep: 5,
    opacityStep: 0.14,
    minOpacity: 0.15,
    rotation: 4,
    swipeThreshold: 100,
    velocityThreshold: 700,
    swipeRotation: 16,
    exitDuration: 420,
    // Tap vs glissement : au-delà de ce seuil (px), le geste n'active plus le lien.
    tapSlop: 8,
    // Durée pendant laquelle un clic synthétique tardif (iOS Safari) est ignoré.
    clickGuardMs: 800,
  };

  const reduceMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const baseRotation = (index) => {
    const n = Math.sin((index + 1) * 12.9898) * 43758.5453;
    const frac = n - Math.floor(n);
    return (frac * 2 - 1) * SWIPE.rotation;
  };

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  let currentStack = null;
  let teardown = null;

  function mount(stack, cards) {
    const count = cards.length;
    if (count < 2) return null;

    stack.classList.add("mh-promos");
    stack.dataset.mhPromos = "1";
    if (!stack.hasAttribute("role")) stack.setAttribute("role", "group");
    stack.setAttribute("aria-label", "Promotions Milk House");
    stack.setAttribute("id", "mh-promos-stack");

    /* ---------- UI injectée (après hydratation pour ne pas gêner React) ---------- */
    const ui = document.createElement("div");
    ui.className = "mh-promos-ui";
    ui.innerHTML =
      '<span class="mh-promos-hint" aria-hidden="true"></span>' +
      '<button type="button" class="mh-promos-toggle" aria-expanded="false" aria-controls="mh-promos-stack">' +
      '<span class="mh-promos-toggle-label"></span>' +
      '<svg class="mh-promos-chevron" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false">' +
      '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg></button>";
    const toggleBtn = ui.querySelector(".mh-promos-toggle");
    const toggleLabel = ui.querySelector(".mh-promos-toggle-label");
    const hintEl = ui.querySelector(".mh-promos-hint");

    stack.insertBefore(ui, stack.firstChild);

    /* ---------- État ---------- */
    let mode = "";
    let swipeToken = 0;

    // Desktop — Card Stack Reveal
    let pinned = false;
    let hovered = false;
    let hoverSuppressed = false;
    let focusWithin = false;
    let expanded = false;

    // Mobile — Swipe Card Stack
    let head = 0;
    let exiting = null;
    let animating = false;
    let drag = null;
    let suppressUntil = 0;
    let gesture = null; // geste en cours (tap potentiel ou glissement), suivi dès pointerdown
    let lastDown = null; // point de départ du dernier geste (contrôle des clics retardés iOS)
    let touchTrack = null; // doigt suivi via touch events (filet Safari iOS)

    const isDesktop = () => MQ_DESKTOP.matches;

    /* ---------- Utilitaires ---------- */
    const clearCardInline = () => {
      for (const card of cards) {
        card.style.transform = "";
        card.style.filter = "";
        card.style.opacity = "";
        card.style.zIndex = "";
        card.style.transition = "";
        card.style.transitionDelay = "";
        card.style.pointerEvents = "";
        card.classList.remove("is-dragging");
        card.removeAttribute("aria-hidden");
        card.removeAttribute("tabindex");
        card.removeAttribute("data-mh-depth");
      }
      stack.style.height = "";
      stack.classList.remove("is-expanded", "is-static");
    };

    /* Un glissement (au-delà de tapSlop) neutralise l'activation du lien pour
       tout le geste, y compris le clic synthétique qu'iOS Safari peut émettre
       après coup. Le prochain pointerdown / touchstart réarme un tap normal. */
    const isClickGuarded = () => performance.now() < suppressUntil;
    const armClickGuard = () => {
      suppressUntil = performance.now() + SWIPE.clickGuardMs;
    };
    const releaseClickGuard = () => {
      suppressUntil = 0;
    };

    /* ---------- Desktop : Card Stack Reveal ---------- */
    const applyDesktop = () => {
      if (mode !== "csr") return;
      const D = cards.length;
      const eff = pinned || (hovered && !hoverSuppressed) || focusWithin;
      expanded = eff;
      const collapsedH = (D - 1) * CSR.peek + CSR.cardH + CSR.controls;
      const expandedH = D * CSR.cardH + (D - 1) * CSR.gap + CSR.controls;
      stack.style.height = `${eff ? expandedH : collapsedH}px`;
      stack.classList.toggle("is-expanded", eff);

      cards.forEach((card, r) => {
        const s = D - 1 - r;
        const ty = eff ? r * (CSR.cardH + CSR.gap) : r * CSR.peek;
        const tz = eff ? 0 : -s * CSR.depthOffset;
        const scale = 1 - s * CSR.scaleFalloff;
        const blur = eff ? 0 : Math.max(s * CSR.blurAmount, 0);
        const opacity = eff ? 1 : Math.max(CSR.minOpacity, 1 - s * CSR.opacityFalloff);
        card.style.transform = `translate3d(0, ${ty}px, ${tz}px) scale(${scale})`;
        card.style.filter = `blur(${blur}px)`;
        card.style.opacity = String(opacity);
        card.style.zIndex = String(r + 1);
        card.style.transitionDelay = `${r * CSR.stagger}ms`;
      });

      toggleBtn.setAttribute("aria-expanded", String(eff));
      toggleLabel.textContent = pinned
        ? "replier les promos"
        : eff
          ? "garder ouvert"
          : "déplier les promos";
      hintEl.textContent = eff
        ? "cliquez sur une promo pour découvrir la carte"
        : "survolez la pile pour déplier";
    };

    const onMouseEnter = () => {
      if (mode !== "csr") return;
      hovered = true;
      hoverSuppressed = false;
      applyDesktop();
    };
    const onMouseLeave = () => {
      if (mode !== "csr") return;
      hovered = false;
      hoverSuppressed = false;
      applyDesktop();
    };
    const onFocusIn = (e) => {
      if (mode !== "csr") return;
      const card = e.target.closest && e.target.closest(CARD_SELECTOR);
      if (!card || !stack.contains(card)) return;
      focusWithin = true;
      applyDesktop();
    };
    const onFocusOut = (e) => {
      if (mode !== "csr" || !focusWithin) return;
      const next = e.relatedTarget;
      const stillOnCard =
        next && next.closest && stack.contains(next) && next.closest(CARD_SELECTOR);
      if (!stillOnCard) {
        focusWithin = false;
        applyDesktop();
      }
    };
    const onToggleClick = () => {
      if (mode !== "csr") return;
      if (pinned) {
        // Replier : on neutralise aussi le survol courant jusqu'à la prochaine sortie souris.
        pinned = false;
        hoverSuppressed = true;
        focusWithin = false;
      } else {
        // Déplier ou garder ouvert (si le survol avait déjà déplié la pile).
        pinned = true;
        hoverSuppressed = false;
      }
      applyDesktop();
    };
    const onDesktopKeyDown = (e) => {
      if (mode !== "csr" || e.key !== "Escape" || !expanded) return;
      pinned = false;
      hoverSuppressed = true;
      focusWithin = false;
      applyDesktop();
    };

    /* ---------- Mobile : Swipe Card Stack ---------- */
    const layoutSwipe = (opts = {}) => {
      if (mode !== "swipe") return;
      const D = cards.length;
      cards.forEach((card, idx) => {
        if (card === exiting) return;
        const depth = ((idx - head) % D + D) % D;
        card.dataset.mhDepth = String(depth);
        const isFront = depth === 0;
        const baseRot = baseRotation(idx).toFixed(3);
        const snapping = opts.snap === card;
        if (isFront) {
          card.style.zIndex = "100";
          card.style.pointerEvents = "auto";
          card.style.opacity = "1";
          card.style.transition = snapping
            ? "none"
            : "transform 380ms cubic-bezier(.3,1.2,.5,1), opacity 280ms ease";
          card.style.transform = `translate3d(0, 0, 0) rotate(${baseRot}deg) scale(1)`;
          card.removeAttribute("aria-hidden");
          card.removeAttribute("tabindex");
        } else {
          const y = depth * SWIPE.offsetY;
          const scale = Math.max(0.25, 1 - (depth * SWIPE.scaleStep) / 100);
          const opacity = Math.max(SWIPE.minOpacity, 1 - depth * SWIPE.opacityStep);
          card.style.zIndex = String(100 - depth);
          card.style.pointerEvents = "none";
          card.style.opacity = String(opacity);
          card.style.transition = snapping
            ? "none"
            : "transform 420ms cubic-bezier(.22,1,.36,1), opacity 320ms ease";
          card.style.transform = `translate3d(0, ${y}px, 0) rotate(${baseRot}deg) scale(${scale})`;
          card.setAttribute("aria-hidden", "true");
          card.setAttribute("tabindex", "-1");
        }
      });
    };

    const recalcSwipeHeight = () => {
      if (mode !== "swipe") return;
      const w = cards[0].offsetWidth;
      const h = cards[0].offsetHeight;
      if (!w || !h) return;
      const D = cards.length;
      stack.style.height = `${Math.round(h + (D - 1) * SWIPE.offsetY)}px`;
    };

    const doSwipe = (dir, startX = 0) => {
      if (mode !== "swipe" || animating || exiting) return;
      const D = cards.length;
      if (D < 2) return;
      const card = cards[head];
      const idx = head;
      const hadFocus = document.activeElement === card;
      const baseRot = baseRotation(idx);
      const exitMs = reduceMotion() ? 10 : SWIPE.exitDuration;
      const exitDist = Math.max(window.innerWidth * 1.1, 1100) * dir;
      const progress = Math.max(
        -1,
        Math.min(1, startX / Math.max(SWIPE.swipeThreshold * 2, 240))
      );

      animating = true;
      exiting = card;
      drag = null;
      card.classList.remove("is-dragging");

      card.style.pointerEvents = "none";
      card.style.zIndex = "120";
      card.style.transition = "none";
      card.style.transform = `translate3d(${startX}px, 0, 0) rotate(${(
        baseRot +
        progress * SWIPE.swipeRotation
      ).toFixed(3)}deg) scale(${startX ? 1.025 : 1})`;
      void card.offsetWidth;
      card.style.transition = `transform ${exitMs}ms cubic-bezier(.2,.8,.2,1)`;
      card.style.transform = `translate3d(${exitDist}px, 0, 0) rotate(${(
        baseRot +
        dir * (SWIPE.swipeRotation + 10)
      ).toFixed(3)}deg) scale(1)`;
      card.setAttribute("aria-hidden", "true");
      card.setAttribute("tabindex", "-1");

      head = (head + 1) % D;
      layoutSwipe();
      if (hadFocus) {
        const newFront = cards[head];
        try {
          newFront.focus({ preventScroll: true });
        } catch (_) {}
      }

      const token = ++swipeToken;
      window.setTimeout(() => {
        if (token !== swipeToken || exiting !== card) return;
        exiting = null;
        animating = false;
        layoutSwipe({ snap: card });
        void card.offsetWidth;
        card.style.transition = "";
      }, exitMs + 20);
    };

    let dispatchingSyntheticCancel = false;
    const cancelMotionTap = (card, e) => {
      if (!card) return;
      dispatchingSyntheticCancel = true;
      try {
        card.dispatchEvent(
          new PointerEvent("pointercancel", {
            bubbles: true,
            cancelable: false,
            composed: true,
            isPrimary: e && typeof e.isPrimary === "boolean" ? e.isPrimary : true,
            pointerId: e && typeof e.pointerId === "number" ? e.pointerId : 1,
            pointerType: (e && e.pointerType) || "touch",
            clientX: (e && e.clientX) || 0,
            clientY: (e && e.clientY) || 0,
          })
        );
      } catch (_) {}
      dispatchingSyntheticCancel = false;
    };

    const onPointerDown = (e) => {
      if (mode !== "swipe") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target;
      if (!target || !target.closest) return;
      if (target.closest("button")) return;
      const card = target.closest(CARD_SELECTOR);
      if (!card || !stack.contains(card)) return;

      // Nouveau geste : on repart d'un tap potentiel.
      releaseClickGuard();
      lastDown = { x: e.clientX, y: e.clientY, t: performance.now() };
      gesture = {
        card,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        motionCanceled: false,
      };
      // Pendant l'animation d'une carte sortante, on suit quand même le geste
      // (pour bloquer un clic) mais on ne démarre pas de glissement.
      if (animating || exiting) return;
      if (card !== cards[head]) return;
      drag = {
        card,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        baseRot: baseRotation(cards.indexOf(card)),
        active: false,
        samples: [{ x: e.clientX, t: performance.now() }],
      };
    };

    const onPointerMove = (e) => {
      if (mode !== "swipe") return;
      // Suivi tap vs glissement, même quand le drag n'est pas (ou plus) actif
      // (geste vertical, animation en cours, etc.).
      if (gesture && gesture.pointerId === e.pointerId && !gesture.moved) {
        const gdx = e.clientX - gesture.startX;
        const gdy = e.clientY - gesture.startY;
        if (Math.abs(gdx) > SWIPE.tapSlop || Math.abs(gdy) > SWIPE.tapSlop) {
          gesture.moved = true;
          armClickGuard();
          if (!gesture.motionCanceled) {
            gesture.motionCanceled = true;
            cancelMotionTap(gesture.card, e);
          }
        }
      }
      if (!drag || e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (!drag.active) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) {
          // Geste vertical : on laisse le scroll de page reprendre la main.
          drag = null;
          return;
        }
        drag.active = true;
        if (gesture) {
          gesture.moved = true;
          if (!gesture.motionCanceled) {
            gesture.motionCanceled = true;
            cancelMotionTap(gesture.card || drag.card, e);
          }
        } else {
          cancelMotionTap(drag.card, e);
        }
        armClickGuard();
        drag.card.classList.add("is-dragging");
      }
      if (e.cancelable) e.preventDefault();
      const now = performance.now();
      drag.samples.push({ x: e.clientX, t: now });
      while (drag.samples.length > 6) drag.samples.shift();
      const progress = Math.max(
        -1,
        Math.min(1, dx / Math.max(SWIPE.swipeThreshold * 2, 240))
      );
      drag.card.style.transition = "none";
      drag.card.style.transform = `translate3d(${dx}px, 0, 0) rotate(${(
        drag.baseRot +
        progress * SWIPE.swipeRotation
      ).toFixed(3)}deg) scale(1.025)`;
      drag.card.style.opacity = "1";
    };

    const endDrag = (e, cancelled) => {
      if (!drag || e.pointerId !== drag.pointerId || mode !== "swipe") return;
      const info = drag;
      if (!info.active) {
        drag = null;
        return;
      }
      drag = null;
      info.card.classList.remove("is-dragging");
      armClickGuard();

      if (cancelled) {
        layoutSwipe();
        return;
      }
      const last = info.samples[info.samples.length - 1];
      const first = info.samples[0];
      const dt = last.t - first.t;
      const vx = dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
      const dx = e.clientX - info.startX;
      const projected = dx + vx * 0.16;
      const passed =
        Math.abs(dx) >= SWIPE.swipeThreshold || Math.abs(vx) >= SWIPE.velocityThreshold;
      if (passed) {
        doSwipe(projected < 0 ? -1 : 1, dx);
      } else {
        layoutSwipe();
      }
    };

    const finishGesture = (e) => {
      if (!gesture || e.pointerId !== gesture.pointerId) return null;
      const dx = e.clientX - gesture.startX;
      const dy = e.clientY - gesture.startY;
      if (Math.abs(dx) > SWIPE.tapSlop || Math.abs(dy) > SWIPE.tapSlop) {
        gesture.moved = true;
      }
      if (gesture.moved) armClickGuard();
      const done = gesture;
      gesture = null;
      return done;
    };

    const onPointerUp = (e) => {
      const done = finishGesture(e);
      const dragCard = drag && drag.pointerId === e.pointerId ? drag.card : null;
      const wasDragActive = Boolean(drag && drag.pointerId === e.pointerId && drag.active);
      const wasMoved =
        wasDragActive ||
        Boolean(done && done.moved) ||
        Boolean(touchTrack && touchTrack.moved) ||
        isClickGuarded();
      endDrag(e, false);
      if (mode === "swipe" && wasMoved) {
        armClickGuard();
        if (done && !done.motionCanceled) {
          cancelMotionTap(done.card || dragCard, e);
        } else if (!done && dragCard) {
          cancelMotionTap(dragCard, e);
        }
        // Sur Safari iOS, Framer convertit onClick en onTap (exécuté sur pointerup).
        // Bloquer pointerup ici empêche Framer Motion de naviguer après un swipe.
        if (e.cancelable) e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
      }
    };
    const onPointerCancel = (e) => {
      if (dispatchingSyntheticCancel) return;
      finishGesture(e);
      endDrag(e, true);
    };

    /* Filet Safari iOS : le clic synthétique émis après un glissement sur un
       lien est annulé par preventDefault sur touchend. Jamais pour un tap. */
    const findTouch = (list, id) => {
      if (!list) return null;
      for (let i = 0; i < list.length; i++) {
        if (list[i].identifier === id) return list[i];
      }
      return null;
    };
    const onTouchStart = (e) => {
      if (mode !== "swipe") return;
      if (!e.touches || e.touches.length !== 1) {
        touchTrack = null;
        return;
      }
      const target = e.target;
      const card = target && target.closest ? target.closest(CARD_SELECTOR) : null;
      if (!card || !stack.contains(card)) {
        touchTrack = null;
        return;
      }
      const t = e.touches[0];
      // Si un environnement tactile n'émet pas pointerdown avant touchstart,
      // on réarme un tap potentiel ici aussi sans écraser un geste déjà déplacé.
      if (!lastDown || performance.now() - lastDown.t > 40) {
        releaseClickGuard();
        lastDown = { x: t.clientX, y: t.clientY, t: performance.now() };
      }
      touchTrack = {
        id: t.identifier,
        startX: t.clientX,
        startY: t.clientY,
        moved: false,
        horizontal: false,
        axis: "",
      };
    };
    const onTouchMove = (e) => {
      if (mode !== "swipe" || !touchTrack) return;
      const t = findTouch(e.touches, touchTrack.id);
      if (!t) return;
      const dx = t.clientX - touchTrack.startX;
      const dy = t.clientY - touchTrack.startY;
      const adx = Math.abs(dx);
      const ady = Math.abs(dy);
      if (!touchTrack.axis && (adx >= 6 || ady >= 6)) {
        touchTrack.axis = adx >= ady ? "x" : "y";
        if (touchTrack.axis === "x") touchTrack.horizontal = true;
      }
      if (!touchTrack.moved && (adx > SWIPE.tapSlop || ady > SWIPE.tapSlop)) {
        touchTrack.moved = true;
        if (!touchTrack.axis) touchTrack.horizontal = adx >= ady;
        armClickGuard();
      }
      // Sur iOS Safari, bloquer le comportement tactile natif uniquement sur swipe
      // horizontal ; le scroll vertical (axis === "y") reste totalement libre.
      if (touchTrack.axis === "x" && e.cancelable) {
        e.preventDefault();
      }
    };
    const onTouchEnd = (e) => {
      if (mode !== "swipe" || !touchTrack) return;
      const t = findTouch(e.changedTouches, touchTrack.id);
      if (!t) return;
      const dx = t.clientX - touchTrack.startX;
      const dy = t.clientY - touchTrack.startY;
      const moved =
        touchTrack.moved || Math.abs(dx) > SWIPE.tapSlop || Math.abs(dy) > SWIPE.tapSlop;
      const horizontal =
        touchTrack.horizontal || touchTrack.axis === "x" || Math.abs(dx) >= Math.abs(dy);
      touchTrack = null;
      if (!moved) return;
      armClickGuard();
      // Glissement horizontal uniquement : on n'interfère pas avec l'inertie
      // d'un scroll vertical de la page.
      if (horizontal && e.cancelable) e.preventDefault();
    };
    const onTouchCancel = (e) => {
      if (!touchTrack) return;
      if (findTouch(e.changedTouches, touchTrack.id)) {
        if (touchTrack.moved) armClickGuard();
        touchTrack = null;
      }
    };

    const onStackClickCapture = (e) => {
      if (mode !== "swipe") return;
      const t = e.target;
      if (!t || !t.closest) return;
      const card = t.closest(CARD_SELECTOR);
      if (!card || !stack.contains(card)) return;
      const movedNow =
        isClickGuarded() ||
        Boolean(drag && drag.active) ||
        Boolean(gesture && gesture.moved) ||
        Boolean(touchTrack && touchTrack.moved);
      // Activation clavier / lecteur d'écran (Entrée, Espace) : detail === 0,
      // autorisée uniquement s'il n'y a aucun glissement actif/récent.
      if (e.detail === 0 && !movedNow) return;
      let block = movedNow;
      if (!block && lastDown && e.detail !== 0) {
        // Clic éloigné du point de départ = glissement (filet supplémentaire).
        if (Math.hypot(e.clientX - lastDown.x, e.clientY - lastDown.y) > SWIPE.tapSlop) {
          block = true;
        }
      }
      if (!block) return;
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
    };

    const onSwipeKeyDown = (e) => {
      if (mode !== "swipe") return;
      const t = e.target;
      if (!t || !t.closest || !t.closest(CARD_SELECTOR)) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        doSwipe(-1, 0);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        doSwipe(1, 0);
      } else if (e.key === "Enter" || e.key === " ") {
        releaseClickGuard();
        lastDown = null;
      }
    };

    const onStackDragStart = (e) => {
      if (mode !== "swipe") return;
      const t = e.target;
      if (t && t.closest && t.closest(CARD_SELECTOR)) e.preventDefault();
    };

    /* ---------- Mode switching ---------- */
    const resetMode = () => {
      swipeToken++;
      drag = null;
      exiting = null;
      animating = false;
      releaseClickGuard();
      gesture = null;
      lastDown = null;
      touchTrack = null;
      head = 0;
      pinned = false;
      hovered = false;
      hoverSuppressed = false;
      focusWithin = false;
      expanded = false;
      clearCardInline();
    };

    const applyMode = () => {
      const desktop = isDesktop();
      const next = desktop ? "csr" : "swipe";
      if (mode === next) return;
      mode = next;
      resetMode();
      stack.classList.toggle("mh-promos--csr", desktop);
      stack.classList.toggle("mh-promos--swipe", !desktop);
      if (desktop) {
        stack.classList.add("is-static");
        applyDesktop();
        void stack.offsetWidth;
        requestAnimationFrame(() => stack.classList.remove("is-static"));
      } else {
        layoutSwipe({});
        recalcSwipeHeight();
      }
    };

    const onResize = () => {
      if (mode === "swipe") {
        recalcSwipeHeight();
      }
    };

    /* ---------- Écouteurs ---------- */
    /* Les gestes du carrousel sont écoutés en capture sur window : pendant
       l'hydratation Framer, un handler sur document.body stoppe la propagation
       de pointerdown / touchstart / click avant la section (très lent sur
       Safari iOS) ; window capture passe toujours avant. */
    stack.addEventListener("mouseenter", onMouseEnter);
    stack.addEventListener("mouseleave", onMouseLeave);
    stack.addEventListener("focusin", onFocusIn);
    stack.addEventListener("focusout", onFocusOut);
    stack.addEventListener("keydown", onDesktopKeyDown);
    stack.addEventListener("keydown", onSwipeKeyDown);
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("pointermove", onPointerMove, { capture: true, passive: false });
    window.addEventListener("pointerup", onPointerUp, true);
    window.addEventListener("pointercancel", onPointerCancel, true);
    window.addEventListener("click", onStackClickCapture, true);
    window.addEventListener("touchstart", onTouchStart, { capture: true, passive: true });
    window.addEventListener("touchmove", onTouchMove, { capture: true, passive: false });
    window.addEventListener("touchend", onTouchEnd, { capture: true, passive: false });
    window.addEventListener("touchcancel", onTouchCancel, { capture: true, passive: true });
    stack.addEventListener("dragstart", onStackDragStart);
    toggleBtn.addEventListener("click", onToggleClick);
    MQ_DESKTOP.addEventListener("change", applyMode);
    window.addEventListener("resize", onResize, { passive: true });

    // Les cartes et leurs images ne doivent pas être glissées nativement au swipe.
    for (const card of cards) {
      card.draggable = false;
      card.setAttribute("draggable", "false");
      card.querySelectorAll("img").forEach((img) => {
        img.draggable = false;
        img.setAttribute("draggable", "false");
      });
    }

    applyMode();

    return () => {
      swipeToken++;
      MQ_DESKTOP.removeEventListener("change", applyMode);
      window.removeEventListener("resize", onResize);
      stack.removeEventListener("mouseenter", onMouseEnter);
      stack.removeEventListener("mouseleave", onMouseLeave);
      stack.removeEventListener("focusin", onFocusIn);
      stack.removeEventListener("focusout", onFocusOut);
      stack.removeEventListener("keydown", onDesktopKeyDown);
      stack.removeEventListener("keydown", onSwipeKeyDown);
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("pointermove", onPointerMove, true);
      window.removeEventListener("pointerup", onPointerUp, true);
      window.removeEventListener("pointercancel", onPointerCancel, true);
      window.removeEventListener("click", onStackClickCapture, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("touchend", onTouchEnd, true);
      window.removeEventListener("touchcancel", onTouchCancel, true);
      stack.removeEventListener("dragstart", onStackDragStart);
      releaseClickGuard();
      gesture = null;
      touchTrack = null;
      ui.remove();
      stack.classList.remove("mh-promos", "mh-promos--csr", "mh-promos--swipe", "is-expanded", "is-static");
      stack.style.height = "";
      clearCardInline();
      delete stack.dataset.mhPromos;
      stack.removeAttribute("id");
    };
  }

  const teardownCurrent = () => {
    if (teardown) {
      try {
        teardown();
      } catch (_) {}
    }
    teardown = null;
    currentStack = null;
  };

  const bootedAt = performance.now();

  const tryInit = () => {
    const stack = document.querySelector(STACK_SELECTOR);
    if (!stack) {
      if (currentStack && !document.contains(currentStack)) teardownCurrent();
      return false;
    }
    if (currentStack === stack && stack.dataset.mhPromos === "1") return true;
    if (currentStack && currentStack !== stack) teardownCurrent();
    // On attend l'hydratation React de Framer pour ne pas perturber le rendu SSR.
    if (!isHydrated(stack) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    const cards = [...stack.children].filter(
      (el) => el.nodeType === 1 && el.matches && el.matches(CARD_SELECTOR)
    );
    if (cards.length < 2) return false;
    const cleanup = mount(stack, cards);
    if (!cleanup) return false;
    teardown = cleanup;
    currentStack = stack;
    return true;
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

  /* Retour SPA sur la home : si Framer remplace la pile, on réinitialise proprement. */
  const root = document.getElementById("main") || document.body;
  const observer = new MutationObserver(() => {
    if (currentStack && !document.contains(currentStack)) teardownCurrent();
    if (!currentStack) tryInit();
  });
  observer.observe(root, { childList: true, subtree: true });
})();
