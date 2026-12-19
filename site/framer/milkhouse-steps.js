/* Milk House Lomé — Process 4 étapes : stepper animé au scroll
 * Adapté de « Progress Steps » (Framer Marketplace, #1) : dans la preview source,
 * chaque étape a sa propre ligne de progression verticale qui se remplit au scroll
 * (segment coloré sur track clair). Ici, le mécanisme est appliqué aux 4 blocs
 * Framer existants de la home (« Step · source/roast/brew/pour ») sans changer
 * ni les textes, ni les pills, ni l'escalier décalé desktop.
 * Sans JS ou avant hydratation, la section reste intacte.
 */
(() => {
  if (window.__mhStepsBooted) return;
  window.__mhStepsBooted = true;

  const STEP_SELECTOR = '[data-framer-name^="Step ·"]';
  const GRID_SELECTOR = '[data-framer-name="Grid"]';
  const FALLBACK_HYDRATE_MS = 12000;

  /* Fenêtre de remplissage : la ligne se remplit quand la pill de l'étape
   * voyage de 88% à 38% de la hauteur du viewport. */
  const ENTER_Y = 0.88;
  const DONE_Y = 0.38;

  const reduceMotion = () =>
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  const isHydrated = (el) => {
    if (!el) return false;
    for (const key of Object.keys(el)) {
      if (key.startsWith("__reactFiber$") || key.startsWith("__reactProps$")) return true;
    }
    return false;
  };

  /* Position verticale relative à l'ancêtre, indépendante des transforms
   * d'entrée Framer (offset*, contrairement à getBoundingClientRect). */
  const relTop = (el, ancestor) => {
    let y = 0;
    let n = el;
    while (n && n !== ancestor) {
      y += n.offsetTop || 0;
      n = n.offsetParent;
    }
    return y;
  };

  let currentGrid = null;
  let teardown = null;

  function mount(grid, steps) {
    grid.classList.add("mh-steps-grid");

    const items = steps.map((step) => {
      step.classList.add("mh-step");
      /* Dernier enfant AVANT injection de la ligne : le wrapper de la description. */
      const descWrap = step.lastElementChild;

      const line = document.createElement("span");
      line.className = "mh-step-line";
      line.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.className = "mh-step-fill";
      const dot = document.createElement("span");
      dot.className = "mh-step-dot";
      line.appendChild(fill);
      line.appendChild(dot);
      step.appendChild(line);

      const tag = step.querySelector('[data-framer-name="Tag"]');
      if (tag) {
        /* Le fond de la pill peut être sur le Tag lui-même ou ses enfants selon l'étape ;
         * on ignore le crème de fond (#FFF4F8) qui peut apparaître sur un wrapper. */
        const candidates = [tag, tag.firstElementChild, tag.firstElementChild?.firstElementChild];
        let chosen = null;
        let fallback = null;
        for (const el of candidates) {
          if (!el) continue;
          const c = window.getComputedStyle(el).backgroundColor;
          if (!c || c === "rgba(0, 0, 0, 0)" || c === "transparent") continue;
          const rgb = (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
          const isCream = rgb[0] === 255 && rgb[1] === 244 && rgb[2] === 248;
          if (isCream) {
            fallback = fallback || c;
            continue;
          }
          chosen = c;
          break;
        }
        step.style.setProperty("--mh-step-dot", chosen || fallback || "#FF6EA8");
      }
      return { step, line, fill, tag, descWrap };
    });

    const measure = () => {
      for (const it of items) {
        if (!it.tag || !it.descWrap) continue;
        const tagCenter = relTop(it.tag, it.step) + it.tag.offsetHeight / 2;
        const bottom = relTop(it.descWrap, it.step) + it.descWrap.offsetHeight;
        it.line.style.top = tagCenter + "px";
        it.line.style.height = Math.max(0, bottom - tagCenter) + "px";
      }
    };

    const reduced = reduceMotion();

    const update = () => {
      const vh = window.innerHeight || 0;
      if (!vh) return;
      /* Verrouillage séquentiel : une étape ne peut pas dépasser le remplissage
       * de la précédente. Sur PC, l'escalier décalé mettrait sinon l'étape 03
       * (plus haute) avant la 02 — l'ordre visuel doit rester 01 → 04. */
      let prev = 1;
      for (const it of items) {
        if (!it.tag) continue;
        const top = it.tag.getBoundingClientRect().top;
        let raw;
        if (reduced) {
          raw = top < vh * 0.62 ? 1 : 0;
        } else {
          raw = clamp01((vh * ENTER_Y - top) / (vh * ENTER_Y - vh * DONE_Y));
        }
        const p = Math.min(raw, prev);
        prev = p;
        it.fill.style.transform = "scaleY(" + p + ")";
        it.step.classList.toggle("mh-step--todo", p <= 0.001);
        it.step.classList.toggle("mh-step--active", p > 0.001 && p < 0.999);
        it.step.classList.toggle("mh-step--done", p >= 0.999);
      }
    };

    let raf = 0;
    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        update();
      });
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        update();
      }, 120);
    };

    measure();
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("load", () => {
      measure();
      update();
    });

    /* Sécurité : Framer peut encore ajuster les hauteurs après l'init
     * (fonts, animations d'entrée) — on remesure une fois stabilisé. */
    const settleTimer = window.setTimeout(() => {
      measure();
      update();
    }, 1800);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      window.clearTimeout(settleTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      for (const it of items) {
        it.line.remove();
        it.step.classList.remove("mh-step", "mh-step--todo", "mh-step--active", "mh-step--done");
        it.step.style.removeProperty("--mh-step-dot");
      }
      grid.classList.remove("mh-steps-grid");
    };
  }

  const teardownCurrent = () => {
    if (teardown) {
      try {
        teardown();
      } catch (_) {}
    }
    teardown = null;
    currentGrid = null;
  };

  const bootedAt = performance.now();

  const tryInit = () => {
    const steps = [...document.querySelectorAll(STEP_SELECTOR)];
    if (!steps.length) {
      if (currentGrid && !document.contains(currentGrid)) teardownCurrent();
      return false;
    }
    const grid = steps[0].closest(GRID_SELECTOR) || steps[0].parentElement;
    if (!grid) return false;
    if (currentGrid === grid && grid.classList.contains("mh-steps-grid")) return true;
    if (currentGrid && currentGrid !== grid) teardownCurrent();
    /* On attend l'hydratation React de Framer pour ne pas perturber le rendu SSR. */
    if (!isHydrated(grid) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    if (steps.length < 2) return false;
    const cleanup = mount(grid, steps);
    if (!cleanup) return false;
    teardown = cleanup;
    currentGrid = grid;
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

  /* Retour SPA sur la home : si Framer remplace la grille, on réinitialise proprement. */
  const root = document.getElementById("main") || document.body;
  const observer = new MutationObserver(() => {
    if (currentGrid && !document.contains(currentGrid)) teardownCurrent();
    if (!currentGrid) tryInit();
  });
  observer.observe(root, { childList: true, subtree: true });
})();
