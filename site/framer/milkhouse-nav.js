/* Milk House Lomé — Clean Mobile Drawer Guard & Lang Sync */
(() => {
  if (window.__mhNavGuardInitialized) return;
  window.__mhNavGuardInitialized = true;

  const ensureLangFr = () => {
    if (document.documentElement.lang !== "fr") {
      document.documentElement.lang = "fr";
    }
  };

  const syncDrawerState = () => {
    const isOpen = !!document.querySelector(".framer-QIFHT.framer-v-3m3g2g");
    document.body.classList.toggle("mh-drawer-open", isOpen);
    if (typeof syncBrandLogos === "function") syncBrandLogos();
  };

  let lastDrawerCloseAt = 0;
  const closeDrawerIfOpen = (force = false) => {
    const now = Date.now();
    if (!force && now - lastDrawerCloseAt < 600) return;
    const closeBtn = document.querySelector(
      '.framer-QIFHT.framer-v-3m3g2g .framer-cr5om7[aria-label="Fermer le menu"], .framer-QIFHT.framer-v-3m3g2g [aria-label="Fermer le menu"]'
    );
    if (!closeBtn) {
      document.body.classList.remove("mh-drawer-open");
      return;
    }
    lastDrawerCloseAt = now;
      try {
        closeBtn.dispatchEvent(
          new PointerEvent("pointerdown", { bubbles: true, cancelable: true, isPrimary: true, pointerId: 1, pointerType: "touch", button: 0, buttons: 1 })
        );
        closeBtn.dispatchEvent(
          new PointerEvent("pointerup", { bubbles: true, cancelable: true, isPrimary: true, pointerId: 1, pointerType: "touch", button: 0, buttons: 0 })
        );
      } catch (_) {}
      setTimeout(() => {
        if (document.querySelector(".framer-QIFHT.framer-v-3m3g2g")) {
          try {
            if (typeof closeBtn.click === "function") closeBtn.click();
          } catch (_) {}
        }
      }, 70);
    document.body.classList.remove("mh-drawer-open");
  };

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawerIfOpen();
  });

  document.addEventListener(
    "pointerdown",
    (e) => {
      const navWrap = document.querySelector(".framer-iuej82-container");
      const isOpen = !!document.querySelector(".framer-QIFHT.framer-v-3m3g2g");
      if (isOpen && navWrap && !navWrap.contains(e.target)) {
        closeDrawerIfOpen();
      }
      // Framer navigue dès le pointerdown sur les liens du menu : on referme
      // le tiroir sans attendre le click (qui n'est jamais émis).
      const drawerTap = e.target && e.target.closest ? e.target.closest(".framer-1ayvv69 a") : null;
      if (drawerTap && isOpen) {
        // Framer navigue dès le pointerdown et laisse brièvement le tiroir
        // ouvert pendant le rendu de la nouvelle route : on réessaie.
        for (const delay of [120, 380, 760, 1300]) {
          setTimeout(() => closeDrawerIfOpen(true), delay);
        }
      }
    },
    { capture: true, passive: true }
  );

  const parseRgb = (s) => {
    const m = String(s || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  };

  const relLum = ({ r, g, b }) => {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };

  const effectiveBg = (el) => {
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const bg = parseRgb(getComputedStyle(cur).backgroundColor);
      if (bg && bg.a > 0.85) return bg;
      cur = cur.parentElement;
    }
    return parseRgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 244, b: 248, a: 1 };
  };

  const overlapsImg = (el) => {
    const er = el.getBoundingClientRect();
    if (er.width === 0 || er.height === 0) return false;
    for (const img of document.images) {
      const ir = img.getBoundingClientRect();
      if (
        ir.width > 80 &&
        ir.height > 80 &&
        er.left < ir.right &&
        er.right > ir.left &&
        er.top < ir.bottom &&
        er.bottom > ir.top
      ) {
        return true;
      }
    }
    return false;
  };

  const fixDarkGroundContrast = () => {
    const els = document.querySelectorAll("h1, h2, h3, h4, p, span, a, li");
    for (const el of els) {
      if (el.children.length > 0 || !el.textContent.trim()) continue;
      if (el.closest("[data-mh-contrast-skip]")) continue;
      const st = getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden") continue;
      const fg = parseRgb(st.color);
      if (!fg) continue;
      const fgLum = relLum(fg);
      const bgLum = relLum(effectiveBg(el));
      const inLightShell = !!el.closest(".framer-15a1p50");
      if (!inLightShell && fgLum < 0.08 && bgLum < 0.08) {
        el.style.setProperty("--framer-text-color", "#FFF0F6");
        el.style.setProperty("color", "#FFF0F6");
      } else if (fgLum > 0.85 && bgLum > 0.85 && !overlapsImg(el)) {
        const ink = el.closest('[data-framer-link-current="true"]') ? "#B81458" : "#2A1220";
        el.style.setProperty("--framer-text-color", ink);
        el.style.setProperty("color", ink);
      }
    }
  };

  let contrastTimer = null;
  const scheduleContrastFix = (delay = 180) => {
    clearTimeout(contrastTimer);
    contrastTimer = setTimeout(fixDarkGroundContrast, delay);
  };

  const attachNavObserver = () => {
    ensureLangFr();
    const nav = document.querySelector("nav.framer-QIFHT");
    if (nav && nav.dataset.mhObs !== "1") {
      nav.dataset.mhObs = "1";
      const obs = new MutationObserver(() => {
        syncDrawerState();
        ensureLangFr();
      });
      obs.observe(nav, { attributes: true, attributeFilter: ["class"] });
      syncDrawerState();
    }
    setTimeout(fixDarkGroundContrast, 250);
    setTimeout(fixDarkGroundContrast, 600);
    setTimeout(fixDarkGroundContrast, 1200);
    setTimeout(fixDarkGroundContrast, 1900);
    setTimeout(() => {
      const main = document.getElementById("main");
      if (main && main.dataset.mhContrastObs !== "1") {
        main.dataset.mhContrastObs = "1";
        const mObs = new MutationObserver(() => scheduleContrastFix(80));
        mObs.observe(main, { childList: true, subtree: true });
      }
      fixDarkGroundContrast();
    }, 450);
  };

  if (!window.__mhPushPatched && typeof history !== "undefined" && history.pushState) {
    window.__mhPushPatched = true;
    const origPush = history.pushState.bind(history);
    history.pushState = function (...args) {
      const r = origPush(...args);
      setTimeout(closeDrawerIfOpen, 180);
      scheduleContrastFix(120);
      setTimeout(fixDarkGroundContrast, 500);
      setTimeout(fixDarkGroundContrast, 1000);
      return r;
    };
  }

  window.addEventListener("popstate", () => {
    setTimeout(attachNavObserver, 120);
    scheduleContrastFix(180);
  });

  window.addEventListener(
    "scroll",
    () => {
      if (!contrastTimer) scheduleContrastFix(220);
    },
    { passive: true }
  );

  /* --- Milk House Lomé: Direct Card Cart Add + Fly-to-Cart + Smart Commander + Mobile Sticky Bar --- */
  const BASKET_KEY = "milkhouse_basket_v1";
  const formatFcfa = (n) =>
    `${Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} FCFA`;

  const getBasket = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(BASKET_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const getBasketCount = () => getBasket().reduce((sum, it) => sum + (Number(it.qty) || 1), 0);
  const getBasketSubtotal = () =>
    getBasket().reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 1), 0);

  const addToBasket = (item, qty = 1) => {
    if (window.__mhCartApi && typeof window.__mhCartApi.add === "function") {
      window.__mhCartApi.add(item, qty);
      return;
    }
    const items = getBasket();
    const id = `${item.name}::${item.detail}`;
    const existing = items.find((x) => x.id === id);
    if (existing) existing.qty += qty;
    else items.push({ ...item, id, qty });
    try {
      localStorage.setItem(BASKET_KEY, JSON.stringify(items));
    } catch {}
    window.dispatchEvent(new CustomEvent("milkhouse:basket"));
  };

  const openBasketDrawer = () => {
    if (window.__mhCartApi && typeof window.__mhCartApi.open === "function") {
      window.__mhCartApi.open();
      return;
    }
    window.dispatchEvent(new CustomEvent("milkhouse:basket-open"));
  };

  /* Pont panier → glacières : « valider ma commande » sur une page sans
     formulaire de réservation (menu, fiche produit, boutique…) conserve le
     panier, renvoie à l'accueil (#book) et laisse milkhouse-reservation.js
     pré-remplir la demande + verrouiller Livraison à l'arrivée. */
  const BOOK_SECTION_SEL = 'section[data-framer-name="Book"]';
  const CART_BRIDGE_FLAG = "mh_cart_checkout";

  const bridgeCartToBooking = () => {
    if (getBasketCount() <= 0) return false;
    const onHome = location.pathname === "/" || location.pathname === "/index.html";
    try {
      sessionStorage.setItem(CART_BRIDGE_FLAG, "1");
    } catch (_) {}
    if (onHome) {
      try { history.replaceState(null, "", "/#book"); } catch (_) {}
      location.reload();
    } else {
      location.assign("/#book");
    }
    return true;
  };

  window.addEventListener("milkhouse:validate-cart", () => {
    if (document.querySelector(BOOK_SECTION_SEL + ".mh-reservation")) return;
    bridgeCartToBooking();
  });

  // Commande issue du panier envoyée : on vide le panier (sinon il reste
  // affiché à chaque relance du navigateur).
  window.addEventListener("milkhouse:order-sent", () => {
    try {
      localStorage.setItem(BASKET_KEY, "[]");
    } catch (_) {}
    try {
      sessionStorage.removeItem(CART_BRIDGE_FLAG);
    } catch (_) {}
    window.dispatchEvent(new CustomEvent("milkhouse:basket"));
  });

  const findVisibleCartTarget = () => {
    const btns = Array.from(document.querySelectorAll('button[aria-label^="Ouvrir le panier"]'));
    for (const b of btns) {
      const r = b.getBoundingClientRect();
      if (r.width > 10 && r.height > 10 && r.top >= 0 && r.right <= window.innerWidth + 10) {
        return b;
      }
    }
    return btns[0] || document.querySelector("#mh-mobile-sticky-bar .mh-sticky-cart");
  };

  const flyToCart = (originEl, imgSrc) => {
    const target = findVisibleCartTarget();
    if (!target || !originEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (target && target.animate) {
        target.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], {
          duration: 320,
          easing: "ease-out",
        });
      }
      return;
    }
    const sr = originEl.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    if (sr.width === 0 || tr.width === 0) return;

    const sx = sr.left + sr.width / 2 - 21;
    const sy = sr.top + sr.height / 2 - 21;
    const tx = tr.left + tr.width / 2 - 21;
    const ty = tr.top + tr.height / 2 - 21;

    const dot = document.createElement("div");
    dot.setAttribute("aria-hidden", "true");
    dot.style.cssText = [
      "position:fixed",
      `left:${sx}px`,
      `top:${sy}px`,
      "width:42px",
      "height:42px",
      "border-radius:999px",
      "border:2.5px solid #2A1220",
      "background:#FF6EA8",
      "color:#2A1220",
      "box-shadow:0 8px 20px rgba(42,18,32,0.28)",
      "z-index:99999",
      "pointer-events:none",
      "overflow:hidden",
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "font-family:'Unbounded',sans-serif",
      "font-size:12px",
      "font-weight:800",
    ].join(";");
    if (imgSrc) {
      const im = document.createElement("img");
      im.src = imgSrc;
      im.alt = "";
      im.style.cssText = "width:100%;height:100%;object-fit:cover;display:block;";
      dot.appendChild(im);
    } else {
      dot.textContent = "+1";
    }
    document.body.appendChild(dot);

    const dx = tx - sx;
    const dy = ty - sy;
    const mx = dx * 0.5;
    const my = Math.min(0, dy) * 0.5 - 38;

    const anim = dot.animate(
      [
        { transform: "translate3d(0,0,0) scale(1)", opacity: 1 },
        { transform: `translate3d(${mx}px,${my}px,0) scale(0.92)`, opacity: 0.96, offset: 0.5 },
        { transform: `translate3d(${dx}px,${dy}px,0) scale(0.32)`, opacity: 0.35 },
      ],
      { duration: 540, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
    );
    const cleanup = () => {
      dot.remove();
      if (target.animate) {
        target.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.24) rotate(-8deg)" }, { transform: "scale(1)" }],
          { duration: 360, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    };
    anim.onfinish = cleanup;
    setTimeout(cleanup, 650);
  };

  window.addEventListener("milkhouse:fly", (ev) => {
    const d = ev.detail || {};
    flyToCart(d.el || document.body, d.image || "");
  });

  const isDetailPage = () => /^\/(?:menu|shop)\/[^/]+\/?$/.test(location.pathname);

  // « Commander » (panier vide) -> la carte (/menu), jamais le formulaire
  // de réservation directement. Panier plein -> ouverture du panier (voir
  // les gestionnaires ci-dessous).
  const goToMenu = () => {
    const cleanPath = location.pathname.replace(/\/+$/, "") || "/";
    if (cleanPath === "/menu") {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
      return;
    }
    window.location.assign("/menu");
  };

  // Arrivée depuis une autre page via « valider ma commande » (/#book) :
  // le routeur remet le scroll en haut quelques secondes après le chargement,
  // on recentre sur les glacières (saut instantané) jusqu'à ce qu'il y soit.
  if (location.hash === "#book") {
    const scrollToBookHash = () => {
      const book = document.getElementById("book");
      if (!book) return;
      const r = book.getBoundingClientRect();
      if (r.top > window.innerHeight * 1.5 || r.top < -200) {
        book.scrollIntoView({ behavior: "auto", block: "start" });
      }
    };
    for (const delay of [700, 1600, 2800, 4200, 5800, 7600]) {
      window.setTimeout(scrollToBookHash, delay);
    }
  }

  const extractProductCardData = (cardEl) => {
    const titleEl = cardEl.querySelector("h2, h3, h1");
    const name = (titleEl?.textContent || "").trim() || "milkshake signature";
    const footEl = cardEl.querySelector('[data-framer-name="Foot"]') || cardEl;
    const priceMatch = (footEl.textContent || cardEl.textContent || "").match(/(\d[\d\s\u00a0\u202f]*)\s*FCFA/i);
    const price = priceMatch ? parseInt(priceMatch[1].replace(/[^\d]/g, ""), 10) : 3500;
    const imgEl = cardEl.querySelector("img");
    const image = imgEl?.currentSrc || imgEl?.getAttribute("src") || "";
    const href = cardEl.getAttribute("href") || "";
    const kind = href.includes("shop") ? "shop" : "drink";
    return { name, price, image, kind };
  };

  const readCurrentDetailProduct = () => {
    const main = document.getElementById("main") || document.body;
    const h1 = main.querySelector("h1");
    const name = (h1?.textContent || "").replace(/\s+/g, " ").trim() || "milkshake signature";
    const configTotalEl = main.querySelector('[data-mh-config-total="1"]');
    const totalTxt = configTotalEl?.textContent || "";
    let priceMatch = totalTxt.match(/(\d[\d\s\u00a0\u202f]*)\s*FCFA/i);
    if (!priceMatch) {
      const m = (main.textContent || "").match(/(\d[\d\s\u00a0\u202f]{2,})\s*FCFA/);
      priceMatch = m;
    }
    const price = priceMatch ? parseInt(priceMatch[1].replace(/[^\d]/g, ""), 10) : 3500;
    const imgEl = main.querySelector('img[alt]') || main.querySelector("img");
    const image = imgEl?.currentSrc || imgEl?.getAttribute("src") || "";
    const kind = location.pathname.startsWith("/shop") ? "shop" : "drink";
    return { name, price, image, kind };
  };

  const flashPill = (pillEl) => {
    const p = pillEl.querySelector("p") || pillEl;
    if (!p.dataset.mhOrigText) p.dataset.mhOrigText = p.textContent || "commander";
    p.textContent = "ajouté ✓";
    clearTimeout(pillEl.__mhFlashTimer);
    pillEl.__mhFlashTimer = setTimeout(() => {
      if (p.dataset.mhOrigText) p.textContent = p.dataset.mhOrigText;
    }, 1100);
  };

  // Capture-phase interception BEFORE Framer link navigation
  const CARD_PILL_SEL =
    'a [data-framer-name="Order Pill"], a [data-framer-name="Buy Pill"], .framer-OtD1z a [data-framer-name="Foot"] .framer-6zn9f2';

  window.addEventListener(
    "pointerdown",
    (e) => {
      const target = e.target;
      if (!target || !target.closest) return;
      const pill = target.closest(CARD_PILL_SEL);
      if (pill) {
        e.stopPropagation();
      }
    },
    true
  );

  window.addEventListener(
    "click",
    (e) => {
      const target = e.target;
      if (!target || !target.closest) return;

      // 0. « valider ma commande » du drawer panier. Sur l'accueil, le pont
      // milkhouse-reservation.js (capture sur document) s'en charge ; ailleurs
      // on intercepte ici avant le checkout résiduel du bundle.
      const validateBtn = target.closest('aside[role="dialog"] button');
      if (validateBtn && validateBtn.textContent.trim().toLowerCase() === "valider ma commande") {
        if (document.querySelector(BOOK_SECTION_SEL + ".mh-reservation")) return;
        if (getBasketCount() > 0) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          bridgeCartToBooking();
        }
        return;
      }

      if (target.closest('[role="dialog"], [data-mh-request-form="1"]')) return;

      // 1. Direct "commander" pill inside any Menu or Shop product card
      const cardPill = target.closest(CARD_PILL_SEL);
      if (cardPill) {
        const cardAnchor = cardPill.closest("a");
        if (cardAnchor) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          const data = extractProductCardData(cardAnchor);
          addToBasket({ name: data.name, detail: "classique", price: data.price, image: data.image, kind: data.kind }, 1);
          flyToCart(cardPill, data.image);
          flashPill(cardPill);
          return;
        }
      }

      // 2. Any "commander" anchor (Navbar, Mobile Drawer, Hero, Detail Hero, Stamp Card)
      const anchor = target.closest("a");
      const anchorHref = anchor?.getAttribute("href") || "";
      const anchorText = (anchor?.textContent || "").trim();
      const isOrderAnchor =
        !!anchor &&
        (anchorHref === "#commander" ||
          /(^|\/)#commander$/.test(anchorHref) ||
          /^commander$/i.test(anchorText));
      if (isOrderAnchor) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        const inMainDetail = isDetailPage() && !!anchor.closest("#main") && !anchor.closest("nav");
        if (inMainDetail) {
          const customizerAddBtn = Array.from(document.querySelectorAll("#main button")).find((b) =>
            /ajouter au panier/i.test(b.textContent || "")
          );
          if (customizerAddBtn) {
            customizerAddBtn.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          const prod = readCurrentDetailProduct();
          addToBasket({ name: prod.name, detail: "classique", price: prod.price, image: prod.image, kind: prod.kind }, 1);
          flyToCart(anchor, prod.image);
          return;
        }

        closeDrawerIfOpen();
        if (getBasketCount() > 0) {
          openBasketDrawer();
        } else {
          goToMenu();
        }
        return;
      }

      const drawerLink = target.closest(".framer-1ayvv69 a");
      if (drawerLink) {
        // Toute navigation depuis le menu referme le tiroir (même route ou
        // route différente en navigation client Framer).
        setTimeout(closeDrawerIfOpen, 120);
      }
      if (target.closest("a, button")) {
        scheduleContrastFix(350);
        setTimeout(fixDarkGroundContrast, 1100);
      }
    },
    true
  );

  /* --- Logo Milk House : nav (desktop + mobile) et footer --- */
  const LOGO_SRC = "/framer/milkhouse-logo.svg?v=mh2026bi";
  const syncBrandLogos = () => {
    document.querySelectorAll('[data-framer-name="Brand"]').forEach((brand) => {
      // Nav PC : déployée = texte seul ; repliée = le texte part et le
      // logo prend sa place (animation gérée en CSS via .mh-nav-collapsed).
      if (brand.closest('nav[data-framer-name="Desktop"]')) {
        const leafPc = brand.querySelector("p");
        if (leafPc && !leafPc.querySelector(".mh-brand-text")) {
          const txtPc = leafPc.textContent.trim();
          if (txtPc) {
            leafPc.replaceChildren();
            const spanPc = document.createElement("span");
            spanPc.className = "mh-brand-text";
            spanPc.textContent = txtPc;
            const imgPc = document.createElement("img");
            imgPc.className = "mh-brand-logo-only";
            imgPc.src = LOGO_SRC;
            imgPc.alt = "";
            leafPc.append(spanPc, imgPc);
          }
        }
        return;
      }
      // Nav mobile (fermée ou ouverte : Framer renomme la variante en
      // « Phone Open ») : toujours le nom « milk house », jamais la pastille logo.
      if (brand.closest("nav.framer-QIFHT")) {
        const leaf = brand.querySelector("p");
        if (!leaf) return;
        if (!leaf.querySelector(".mh-brand-name")) {
          leaf.replaceChildren();
          const name = document.createElement("span");
          name.className = "mh-brand-name";
          name.textContent = "milk house";
          leaf.appendChild(name);
        }
        brand.setAttribute("aria-label", "Milk House Lomé — accueil");
        return;
      }
      const leaf = brand.querySelector("p");
      if (!leaf || leaf.querySelector("img.mh-brand-logo")) return;
      leaf.replaceChildren();
      const img = document.createElement("img");
      img.className = "mh-brand-logo";
      img.src = LOGO_SRC;
      img.alt = "";
      leaf.appendChild(img);
      brand.setAttribute("aria-label", "Milk House Lomé — accueil");
    });
    const copyright = document.querySelector('[data-framer-name="Copyright"] > div:first-child');
    if (copyright && !copyright.querySelector("img.mh-footer-logo")) {
      const img = document.createElement("img");
      img.className = "mh-footer-logo";
      img.src = LOGO_SRC;
      img.alt = "Milk House Lomé";
      copyright.insertBefore(img, copyright.firstChild);
    }
  };

  /* --- Mobile Sticky Bottom Commander Bar --- */
  /* La barre fixe passait par-dessus le bas du formulaire de réservation
     (#book) pendant le remplissage : on la replie dès que le formulaire est
     visible dans le viewport ou qu'un de ses champs a le focus. */
  const reservationFormInView = () => {
    if (window.innerWidth > 809) return false;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const forms = document.querySelectorAll(
      '#main section[data-framer-name="Book"] form, #main [data-mh-request-form="1"]'
    );
    for (const f of forms) {
      const r = f.getBoundingClientRect();
      if (r.width > 10 && r.height > 10 && r.top < vh && r.bottom > 0) return true;
    }
    return false;
  };

  const stickyModalOpen = () =>
    !!document.querySelector(".framer-QIFHT.framer-v-3m3g2g") ||
    [...document.querySelectorAll('[role="dialog"]')].some((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(el).display !== "none";
    });

  const applyStickyVisibility = (bar) => {
    if (!bar) return;
    const isMobile = window.innerWidth <= 809;
    bar.classList.toggle("mh-hidden", !isMobile || stickyModalOpen() || reservationFormInView());
  };

  const syncMobileStickyBar = () => {
    if (!document.body) return;
    let bar = document.getElementById("mh-mobile-sticky-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "mh-mobile-sticky-bar";
      bar.setAttribute("role", "region");
      bar.setAttribute("aria-label", "Commande rapide");

      const meta = document.createElement("div");
      meta.className = "mh-sticky-meta";
      const titleSpan = document.createElement("span");
      titleSpan.className = "mh-sticky-title";
      const subSpan = document.createElement("span");
      subSpan.className = "mh-sticky-sub";
      meta.appendChild(titleSpan);
      meta.appendChild(subSpan);

      const actions = document.createElement("div");
      actions.className = "mh-sticky-actions";

      const cartBtn = document.createElement("button");
      cartBtn.type = "button";
      cartBtn.className = "mh-sticky-cart";
      cartBtn.setAttribute("aria-label", "Voir le panier");
      const svgNs = "http://www.w3.org/2000/svg";
      const bagSvg = document.createElementNS(svgNs, "svg");
      bagSvg.setAttribute("width", "14");
      bagSvg.setAttribute("height", "14");
      bagSvg.setAttribute("viewBox", "0 0 24 24");
      bagSvg.setAttribute("fill", "none");
      bagSvg.setAttribute("stroke", "currentColor");
      bagSvg.setAttribute("stroke-width", "2.4");
      bagSvg.setAttribute("stroke-linecap", "round");
      bagSvg.setAttribute("stroke-linejoin", "round");
      bagSvg.setAttribute("aria-hidden", "true");
      const p1 = document.createElementNS(svgNs, "path");
      p1.setAttribute("d", "M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z");
      const p2 = document.createElementNS(svgNs, "path");
      p2.setAttribute("d", "M9 8V6.5a3 3 0 0 1 6 0V8");
      bagSvg.appendChild(p1);
      bagSvg.appendChild(p2);
      const countSpan = document.createElement("span");
      countSpan.className = "mh-sticky-cart-count";
      cartBtn.appendChild(bagSvg);
      cartBtn.appendChild(countSpan);
      cartBtn.addEventListener("click", () => openBasketDrawer());

      const ctaBtn = document.createElement("button");
      ctaBtn.type = "button";
      ctaBtn.className = "mh-sticky-cta";
      ctaBtn.textContent = "commander";
      ctaBtn.addEventListener("click", () => {
        if (isDetailPage()) {
          const customizerAdd = Array.from(document.querySelectorAll("#main button")).find((b) =>
            /ajouter au panier/i.test(b.textContent || "")
          );
          if (customizerAdd) {
            customizerAdd.click();
            return;
          }
          const prod = readCurrentDetailProduct();
          addToBasket({ name: prod.name, detail: "classique", price: prod.price, image: prod.image, kind: prod.kind }, 1);
          flyToCart(ctaBtn, prod.image);
          return;
        }
        if (getBasketCount() > 0) {
          openBasketDrawer();
        } else {
          goToMenu();
        }
      });

      actions.appendChild(cartBtn);
      actions.appendChild(ctaBtn);
      bar.appendChild(meta);
      bar.appendChild(actions);
      document.body.appendChild(bar);
    }

    const isMobile = window.innerWidth <= 809;
    document.body.classList.toggle("mh-has-sticky-bar", isMobile);
    applyStickyVisibility(bar);

    const count = getBasketCount();
    const total = getBasketSubtotal();
    const titleEl = bar.querySelector(".mh-sticky-title");
    const subEl = bar.querySelector(".mh-sticky-sub");
    const cartEl = bar.querySelector(".mh-sticky-cart");

    if (isDetailPage()) {
      const prod = readCurrentDetailProduct();
      titleEl.textContent = prod.name;
      subEl.textContent = formatFcfa(prod.price);
    } else if (count > 0) {
      titleEl.textContent = `panier (${count})`;
      subEl.textContent = formatFcfa(total);
    } else {
      titleEl.textContent = "milk house lomé";
      subEl.textContent = "glaces, milkshakes & gaufres";
    }
    cartEl.style.display = count > 0 ? "inline-flex" : "none";
    const cntSpan = cartEl.querySelector(".mh-sticky-cart-count");
    if (cntSpan) cntSpan.textContent = count > 0 ? String(count) : "";
  };

  window.addEventListener("milkhouse:basket", syncMobileStickyBar);
  window.addEventListener("resize", syncMobileStickyBar, { passive: true });

  /* Masquage immédiat au défilement / focus dans le formulaire, sans attendre
     le rafraîchissement différé de la barre. */
  let stickyRaf = 0;
  const syncStickyVisibility = () => {
    if (stickyRaf) return;
    stickyRaf = requestAnimationFrame(() => {
      stickyRaf = 0;
      applyStickyVisibility(document.getElementById("mh-mobile-sticky-bar"));
    });
  };
  window.addEventListener("scroll", syncStickyVisibility, { passive: true });
  window.addEventListener("resize", syncStickyVisibility, { passive: true });
  document.addEventListener(
    "focusin",
    (e) => {
      const t = e.target;
      if (window.innerWidth > 809 || !t || !t.closest) return;
      if (!t.closest('#main section[data-framer-name="Book"], [data-mh-request-form="1"]')) return;
      const bar = document.getElementById("mh-mobile-sticky-bar");
      if (bar) bar.classList.add("mh-hidden");
    },
    true
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      const t = e.target;
      if (!t || !t.closest || !t.closest("#book")) return;
      syncStickyVisibility();
      window.setTimeout(syncStickyVisibility, 120);
      window.setTimeout(syncStickyVisibility, 600);
    },
    { passive: true }
  );
  setInterval(() => {
    syncBrandLogos();
    syncDrawerState();
    if (!document.querySelector('nav.framer-QIFHT[data-mh-obs="1"]')) attachNavObserver();
    const bar = document.getElementById("mh-mobile-sticky-bar");
    if (bar || window.innerWidth <= 809) syncMobileStickyBar();
  }, 500);

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        attachNavObserver();
        syncMobileStickyBar();
        syncBrandLogos();
      },
      { once: true }
    );
  } else {
    attachNavObserver();
    syncMobileStickyBar();
    syncBrandLogos();
  }

  /* Nav desktop : repli au scroll descendant (logo seul à gauche),
     redéploiement au scroll ascendant. */
  {
    let lastY = window.scrollY;
    let ticking = false;
    const onScrollNav = () => {
      const y = window.scrollY;
      if (y < 140) document.documentElement.classList.remove("mh-nav-collapsed");
      else if (y > lastY + 4) document.documentElement.classList.add("mh-nav-collapsed");
      else if (y < lastY - 4) document.documentElement.classList.remove("mh-nav-collapsed");
      lastY = y;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            onScrollNav();
            ticking = false;
          });
        }
      },
      { passive: true }
    );
  }
})();
