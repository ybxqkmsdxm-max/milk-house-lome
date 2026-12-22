/* Milk House Lomé — #15 Équipe : Lanyard (PC) + Aisol Lineup (mobile)
 * Web-clone des previews Marketplace (source réelle des bundles) :
 *  - PC (>= 1200px)     : « Lanyard Team » — badges suspendus à un cordon,
 *    pendule physique (gravité 2600, amortissement 2.4, clamp ±1.25 rad),
 *    drag élastique, poussée au passage de la souris, flip 3D au clic.
 *  - Mobile & tablette  : « Aisol Team Lineup » — chips départements avec
 *    compteurs, file de cartes (112px en attente, 264px en avant, overlap
 *    24, hauteur 320, lift 16, durée 400ms), détail sous la file.
 * Adaptations DA Milk House : textes/photos Framer inchangés, palette du site.
 */
(() => {
  if (window.__mhCrewBooted) return;
  window.__mhCrewBooted = true;

  const SECTION_SELECTOR = 'section[data-framer-name="Crew"]';
  const LIST_SELECTOR = '[data-framer-name="Crew List"]';
  const CARD_SELECTOR = '[data-framer-name="Crew Card"]';
  const MQ_DESKTOP = window.matchMedia("(min-width: 1200px)");
  const FALLBACK_HYDRATE_MS = 12000;

  // --- Source Lanyard : constantes physiques + hash FNV des longueurs ---
  const GRAV = 2600;
  const DAMP = 2.4;
  const MAX_THETA = 1.25;
  const HEADROOM = 18;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const fnv = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  // --- Source Aisol : tailles de la file (défauts du composant) ---
  const LINEUP = { cardW: 112, frontW: 264, overlap: 24, height: 320, lift: 16, dur: 400 };
  const deptOf = (role) => {
    const r = role.toLowerCase();
    if (/shake/.test(r)) return "Shakes";
    if (/gaufre|gaufrier/.test(r)) return "Gaufres";
    if (/topping/.test(r)) return "Toppings";
    if (/mixolog|baileys|colada|soir|week-end|ambiance/.test(r)) return "Soirées";
    if (/accueil/.test(r)) return "Accueil";
    return role.trim() || "Équipe";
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

  function mount(section, stage, cardsAll) {
    if (cardsAll.length < 2) return null;
    section.classList.add("mh-crew");

    // Membres uniques : la liste d'origine duplique la série (ticker).
    const seen = new Set();
    const members = [];
    for (const card of cardsAll) {
      const nameEl = card.querySelector('[data-framer-name="Name Tag"] p');
      const name = nameEl ? nameEl.textContent.trim() : "";
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const ps = card.querySelectorAll('[data-framer-name="Name Tag"] p');
      const role = ps[1] ? ps[1].textContent.trim() : "";
      const quoteEl = card.querySelector("h3");
      members.push({
        card,
        name,
        firstName: name.split(/\s+/)[0] || name,
        role,
        quote: quoteEl ? quoteEl.textContent.trim() : "",
        dept: deptOf(role),
      });
    }
    if (members.length < 2) return null;
    const duplicates = cardsAll.filter((c) => !members.some((m) => m.card === c));
    duplicates.forEach((c) => (c.style.display = "none"));

    // Le stage vit dans le ticker Framer (masqué en CSS) : on le sort dans
    // la section, sinon toute la scène hérite d'un display:none.
    const stageHome = { parent: stage.parentElement, next: stage.nextElementSibling };
    const tickerEl = section.querySelector('[data-framer-name="Crew Ticker"]');
    if (tickerEl && tickerEl.contains(stage)) section.appendChild(stage);

    const reduced = () =>
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ================= PC : Lanyard ================= */
    const lanyardItems = []; // {item, strap, badge, back, state}
    let rafId = 0;
    let lastT = 0;
    let dragState = null;

    const buildLanyard = () => {
      for (const [i, m] of members.entries()) {
        const item = document.createElement("div");
        item.className = "mh-lanyard-item";
        const strap = document.createElement("div");
        strap.className = "mh-lanyard-strap";
        const clip = document.createElement("div");
        clip.className = "mh-lanyard-clip";
        const badge = document.createElement("div");
        badge.className = "mh-lanyard-badge";

        // Dos du badge : citation + rôle (source : flip pour la bio).
        const back = document.createElement("div");
        back.className = "mh-lanyard-back";
        const backQuote = document.createElement("p");
        backQuote.className = "mh-lanyard-back-quote";
        backQuote.textContent = m.quote ? "« " + m.quote + " »" : "";
        const backName = document.createElement("p");
        backName.className = "mh-lanyard-back-name";
        backName.textContent = m.name;
        const backRole = document.createElement("p");
        backRole.className = "mh-lanyard-back-role";
        backRole.textContent = m.role;
        const flipBackBtn = document.createElement("button");
        flipBackBtn.type = "button";
        flipBackBtn.className = "mh-lanyard-flip";
        flipBackBtn.setAttribute("aria-label", "Retourner le badge : " + m.name);
        flipBackBtn.innerHTML =
          '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M7 4L3 8l4 4M3 8h13a4 4 0 0 1 4 4v1M17 20l4-4-4-4M21 16H8a4 4 0 0 1-4-4v-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        back.append(backQuote, backName, backRole, flipBackBtn);

        // Badge devant : la carte Framer d'origine + bouton flip.
        const flipBtn = document.createElement("button");
        flipBtn.type = "button";
        flipBtn.className = "mh-lanyard-flip";
        flipBtn.setAttribute("aria-label", "Retourner le badge : " + m.name);
        flipBtn.innerHTML = flipBackBtn.innerHTML;
        m.card.classList.add("mh-lanyard-front");
        m.card.appendChild(flipBtn);
        m.flipBtn = flipBtn;
        m.flipBackBtn = flipBackBtn;

        badge.append(m.card, back);
        item.append(strap, clip, badge);
        stage.appendChild(item);

        const len = 0; // calculé dans layoutLanyard()
        lanyardItems.push({
          member: m,
          item,
          strap,
          badge,
          th: (fnv(m.name + i) % 100) / 100 * 0.06 - 0.03,
          om: 0,
          s: 1,
          sv: 0,
          f: 0,
          fv: 0,
          fTarget: 0,
          len,
          entered: false,
        });
        const entry = lanyardItems[lanyardItems.length - 1];
        const toggleFlip = (e) => {
          e.preventDefault();
          e.stopPropagation();
          entry.fTarget = entry.fTarget ? 0 : 1;
        };
        flipBtn.addEventListener("click", toggleFlip);
        flipBackBtn.addEventListener("click", toggleFlip);
      }
    };

    const layoutLanyard = () => {
      const stageW = stage.clientWidth || 1200;
      const colW = stageW / members.length;
      const cardW = Math.round(clamp(colW * 0.8, 132, 212));
      const cardH = Math.round(cardW * 1.46);
      let maxLen = 0;
      lanyardItems.forEach((it, i) => {
        const hash = fnv(it.member.name + i);
        it.len = Math.round(cardW * (0.42 + (hash % 4) * 0.09));
        maxLen = Math.max(maxLen, it.len);
        it.item.style.left = ((i + 0.5) / members.length) * 100 + "%";
        it.item.style.width = cardW + "px";
        it.item.style.marginLeft = -cardW / 2 + "px";
        it.badge.style.width = cardW + "px";
        it.badge.style.height = cardH + "px";
        it.strap.style.height = it.len * it.s + "px";
      });
      stage.style.height = HEADROOM + maxLen + cardH + 48 + "px";
    };

    const renderLanyard = () => {
      for (const it of lanyardItems) {
        it.item.style.transform = `rotate(${it.th}rad)`;
        it.strap.style.height = it.len * it.s + "px";
        const tilt = clamp(-it.om * 4, -12, 12);
        it.badge.style.transform = `rotateY(${(it.f * 180 + tilt).toFixed(2)}deg)`;
      }
    };

    const physicsStep = (now) => {
      if (mode !== "lanyard") return;
      rafId = requestAnimationFrame(physicsStep);
      const dt = lastT ? Math.min(1 / 30, (now - lastT) / 1000) : 1 / 60;
      lastT = now;
      const t = now / 1000;
      const calm = reduced();
      for (let sub = 0; sub < 2; sub++) {
        const h = dt / 2;
        lanyardItems.forEach((it, i) => {
          const len = Math.max(40, it.len || 120);
          if (!dragState || dragState.item !== it) {
            const breeze = !calm
              ? 0.34 * Math.sin(t * 0.9 + i * 1.31) + 0.2 * Math.sin(t * 0.37 + i * 2.07)
              : 0;
            const acc = -(GRAV / len) * Math.sin(it.th) - DAMP * it.om + breeze;
            it.om += acc * h;
            // Balancement d'ambiance plafonné (le drag garde toute son amplitude).
            if (!dragState || dragState.item !== it) it.om = clamp(it.om, -1.5, 1.5);
            it.th = clamp(it.th + it.om * h, -MAX_THETA, MAX_THETA);
          }
          // Ressort du flip : raideur 170, amortissement 2*sqrt(170)*0.72.
          const fAcc = 170 * (it.fTarget - it.f) - 2 * Math.sqrt(170) * 0.72 * it.fv;
          it.fv += fAcc * h;
          it.f += it.fv * h;
          if (Math.abs(it.fTarget - it.f) < 0.001 && Math.abs(it.fv) < 0.001) {
            it.f = it.fTarget;
            it.fv = 0;
          }
          // Étirement du cordon (cible pendant le drag), lissage doux.
          const sTarget =
            dragState && dragState.item === it ? dragState.sTarget : 1;
          it.s += (sTarget - it.s) * 0.18;
          it.s = clamp(it.s, 0.9, 1.22);
        });
      }
      renderLanyard();
    };

    const badgeAnchor = (it) => {
      const r = it.item.getBoundingClientRect();
      // L'ancre est le haut de la colonne (origine de rotation en haut de l'item).
      return { x: r.left + r.width / 2, y: r.top };
    };
    const onLanyardPointerDown = (e) => {
      if (mode !== "lanyard") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (e.target.closest("button")) return;
      const badgeEl = e.target.closest(".mh-lanyard-badge");
      if (!badgeEl) return;
      const it = lanyardItems.find((x) => x.badge === badgeEl);
      if (!it) return;
      const card = it.member.card;
      card.classList.add("is-dragging");
      const anchor = badgeAnchor(it);
      dragState = {
        item: it,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        grab: Math.max(40, Math.hypot(e.clientX - anchor.x, e.clientY - anchor.y)),
        moved: false,
        lastX: e.clientX,
        lastT: performance.now(),
        sTarget: 1,
      };
      try {
        badgeEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    };
    const onLanyardPointerMove = (e) => {
      if (mode !== "lanyard") return;
      // Effleurer un badge le pousse (source : brush).
      if (!dragState && e.pointerType === "mouse" && !reduced()) {
        const now = performance.now();
        // vélocité approximée par les événements successifs
        const vx = (e.movementX || 0) / 16;
        if (Math.abs(vx) > 0.08) {
          for (const it of lanyardItems) {
            const r = it.badge.getBoundingClientRect();
            if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
              const len = Math.max(40, it.len || 120);
              it.om = clamp(it.om + vx * 0.12 * (150 / len), -0.8, 0.8);
            }
          }
        }
        return;
      }
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const it = dragState.item;
      const anchor = badgeAnchor(it);
      if (!dragState.moved && Math.hypot(e.clientX - dragState.startX, e.clientY - dragState.startY) > 5) {
        dragState.moved = true;
      }
      if (!dragState.moved) return;
      if (e.cancelable) e.preventDefault();
      const dx = e.clientX - anchor.x;
      const dy = Math.max(8, e.clientY - anchor.y);
      const theta = clamp(Math.atan2(dx, dy), -MAX_THETA, MAX_THETA);
      const now = performance.now();
      const dt = Math.max(8, now - dragState.lastT) / 1000;
      dragState.lastT = now;
      dragState.lastX = e.clientX;
      it.om = it.om * 0.4 + ((theta - it.th) / dt) * 0.6;
      it.th = theta;
      dragState.sTarget = clamp(Math.hypot(dx, dy) / dragState.grab, 0.9, 1.22);
    };
    const endLanyardDrag = (e) => {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const it = dragState.item;
      const wasMoved = dragState.moved;
      it.member.card.classList.remove("is-dragging");
      dragState = null;
      if (wasMoved) {
        it.om = clamp(it.om, -2.5, 2.5);
      } else if (e.type === "pointerup") {
        it.fTarget = it.fTarget ? 0 : 1;
      }
    };
    const kickBadge = (it, dir) => {
      it.om = clamp(it.om + dir * 3, -6, 6);
    };

    /* ================= Mobile : Aisol Lineup ================= */
    const chipsEl = document.createElement("div");
    chipsEl.className = "mh-lineup-chips";
    chipsEl.setAttribute("role", "group");
    chipsEl.setAttribute("aria-label", "Filtrer par département");
    const detailEl = document.createElement("div");
    detailEl.className = "mh-lineup-detail";
    detailEl.id = "mh-lineup-detail";
    detailEl.setAttribute("aria-live", "polite");

    const departments = [];
    for (const m of members) {
      const d = departments.find((x) => x.key === m.dept);
      if (d) d.count++;
      else departments.push({ key: m.dept, label: m.dept, count: 1 });
    }
    const chipButtons = [];
    const buildChips = () => {
      chipsEl.replaceChildren();
      chipButtons.length = 0;
      const allBtn = document.createElement("button");
      allBtn.type = "button";
      allBtn.className = "mh-lineup-chip";
      allBtn.dataset.dept = "";
      allBtn.innerHTML = "<span>Tous</span><span class=\"mh-lineup-n\">" + members.length + "</span>";
      chipsEl.appendChild(allBtn);
      chipButtons.push(allBtn);
      for (const d of departments) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "mh-lineup-chip";
        btn.dataset.dept = d.key;
        btn.innerHTML =
          "<span>" + d.label + "</span><span class=\"mh-lineup-n\">" + d.count + "</span>";
        chipsEl.appendChild(btn);
        chipButtons.push(btn);
      }
    };
    buildChips();

    let lineupFilter = "";
    let lineupFront = 0; // index dans members (filtrés confondus, on recalcule)
    const filteredMembers = () =>
      lineupFilter ? members.filter((m) => m.dept === lineupFilter) : members.slice();

    const renderDetail = (m) => {
      detailEl.replaceChildren();
      if (!m) return;
      const name = document.createElement("p");
      name.className = "mh-lineup-name";
      name.textContent = m.name;
      const role = document.createElement("p");
      role.className = "mh-lineup-role";
      role.textContent = m.role;
      const bio = document.createElement("p");
      bio.className = "mh-lineup-bio";
      bio.textContent = m.quote;
      detailEl.append(name, role, bio);
      detailEl.classList.remove("is-in");
      void detailEl.offsetWidth;
      detailEl.classList.add("is-in");
    };

    const applyLineup = (scroll) => {
      if (mode !== "lineup") return;
      const filtered = filteredMembers();
      if (!filtered.length) {
        detailEl.replaceChildren();
        return;
      }
      if (!filtered.includes(members[lineupFront])) lineupFront = members.indexOf(filtered[0]);
      const frontPos = filtered.indexOf(members[lineupFront]);
      members.forEach((m, i) => {
        const pos = filtered.indexOf(m);
        const card = m.card;
        if (pos < 0) {
          card.dataset.on = "o";
          card.style.zIndex = "0";
          card.removeAttribute("tabindex");
          card.setAttribute("aria-hidden", "true");
          card.removeAttribute("aria-pressed");
          return;
        }
        const isFront = pos === frontPos;
        card.dataset.on = isFront ? "f" : "b";
        card.style.zIndex = String(60 - Math.abs(pos - frontPos));
        card.setAttribute("aria-pressed", isFront ? "true" : "false");
        card.setAttribute(
          "aria-label",
          m.name + (m.role ? ", " + m.role : "") + ", " + (pos + 1) + " sur " + filtered.length
        );
        card.setAttribute("aria-controls", detailEl.id);
        if (isFront) card.setAttribute("tabindex", "0");
        else card.removeAttribute("tabindex");
        card.removeAttribute("aria-hidden");
      });
      for (const btn of chipButtons) {
        btn.setAttribute("aria-pressed", btn.dataset.dept === lineupFilter ? "true" : "false");
      }
      renderDetail(members[lineupFront]);
      if (scroll !== false) {
        const frontCard = members[lineupFront].card;
        // Largeur cible de la carte avant (211 / 264 tablette) : offsetWidth
        // est encore animé vers elle au moment du calcul, ce qui décentre.
        const frontW = window.matchMedia("(min-width: 761px)").matches ? 264 : 211;
        const target =
          frontCard.offsetLeft - (stage.clientWidth - frontW) / 2;
        stage.scrollTo({
          left: Math.max(0, target),
          behavior: reduced() ? "auto" : "smooth",
        });
      }
    };
    const pickLineup = (idx) => {
      lineupFront = idx;
      applyLineup(true);
    };
    const onChipClick = (e) => {
      const btn = e.target.closest("[data-dept]");
      if (!btn || mode !== "lineup") return;
      const dept = btn.dataset.dept;
      lineupFilter = lineupFilter === dept ? "" : dept;
      const filtered = filteredMembers();
      if (filtered.length) lineupFront = members.indexOf(filtered[0]);
      applyLineup(true);
    };
    // Capture : les Crew Cards sont des <a> Framer — on empêche leur
    // navigation (React monte en bubble au root, la capture joue avant).
    const onCrewClickCapture = (e) => {
      const card = e.target.closest && e.target.closest(CARD_SELECTOR);
      if (!card) return;
      if (e.target.closest("button")) return; // boutons flip : leurs handlers jouent
      e.preventDefault();
      e.stopPropagation();
      if (mode !== "lineup") return;
      const idx = members.findIndex((m) => m.card === card);
      if (idx >= 0) pickLineup(idx);
    };
    const onLineupKeyDown = (e) => {
      if (mode !== "lineup") return;
      const filtered = filteredMembers();
      if (!filtered.length) return;
      let pos = filtered.indexOf(members[lineupFront]);
      if (e.key === "ArrowLeft") pos--;
      else if (e.key === "ArrowRight") pos++;
      else if (e.key === "Home") pos = 0;
      else if (e.key === "End") pos = filtered.length - 1;
      else return;
      e.preventDefault();
      pos = Math.max(0, Math.min(filtered.length - 1, pos));
      pickLineup(members.indexOf(filtered[pos]));
    };

    /* ================= Bascule PC / mobile ================= */
    let mode = "";
    const clearCardInline = () => {
      for (const card of cardsAll) {
        card.style.display = "";
        card.style.left = "";
        card.style.top = "";
        card.style.width = "";
        card.style.height = "";
        card.style.marginLeft = "";
        card.style.transform = "";
        card.style.zIndex = "";
        card.style.background = "";
        card.removeAttribute("data-on");
        card.removeAttribute("role");
        card.removeAttribute("tabindex");
        card.removeAttribute("aria-label");
        card.removeAttribute("aria-pressed");
        card.removeAttribute("aria-controls");
        card.removeAttribute("aria-hidden");
      }
      stage.style.height = "";
      stage.scrollLeft = 0;
    };

    const applyMode = () => {
      const desktop = MQ_DESKTOP.matches;
      const next = desktop ? "lanyard" : "lineup";
      if (mode === next) return;
      const leavingLanyard = mode === "lanyard";
      mode = next;
      dragState = null;
      if (leavingLanyard) {
        cancelAnimationFrame(rafId);
        // Sort les cartes des wrappers badges, ordre d'origine restauré.
        for (const m of members) {
          if (m.card.parentElement && m.card.parentElement.classList.contains("mh-lanyard-badge")) {
            stage.appendChild(m.card);
          }
          if (m.flipBtn) m.flipBtn.remove();
        }
        for (const it of lanyardItems) it.item.remove();
        lanyardItems.length = 0;
      }
      clearCardInline();
      duplicates.forEach((c) => (c.style.display = "none"));
      section.classList.toggle("mh-crew--lanyard", desktop);
      section.classList.toggle("mh-crew--lineup", !desktop);
      stage.before(chipsEl);
      stage.after(detailEl);
      chipsEl.style.display = desktop ? "none" : "";
      detailEl.style.display = desktop ? "none" : "";
      if (desktop) {
        if (!stage.querySelector(".mh-lanyard-item")) buildLanyard();
        layoutLanyard();
        members.forEach((m, i) => {
          const it = lanyardItems[i];
          it.item.style.opacity = "0";
          window.setTimeout(() => {
            it.item.style.opacity = "1";
          }, i * 70);
        });
        lastT = 0;
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(physicsStep);
      } else {
        lineupFilter = "";
        lineupFront = 0;
        applyLineup(false);
        window.setTimeout(() => applyLineup(true), 60);
      }
    };

    const onResize = () => {
      if (mode === "lanyard") layoutLanyard();
    };

    // Sections supprimées par React ou hors écran : on arrête la physique.
    stage.addEventListener("pointerdown", onLanyardPointerDown);
    stage.addEventListener("pointermove", onLanyardPointerMove, { passive: false });
    stage.addEventListener("pointerup", endLanyardDrag);
    stage.addEventListener("pointercancel", endLanyardDrag);
    stage.addEventListener("click", onCrewClickCapture, true);
    stage.addEventListener("keydown", onLineupKeyDown);
    chipsEl.addEventListener("click", onChipClick);
    MQ_DESKTOP.addEventListener("change", applyMode);
    window.addEventListener("resize", onResize, { passive: true });

    applyMode();

    return () => {
      cancelAnimationFrame(rafId);
      MQ_DESKTOP.removeEventListener("change", applyMode);
      window.removeEventListener("resize", onResize);
      stage.removeEventListener("pointerdown", onLanyardPointerDown);
      stage.removeEventListener("pointermove", onLanyardPointerMove);
      stage.removeEventListener("pointerup", endLanyardDrag);
      stage.removeEventListener("pointercancel", endLanyardDrag);
      stage.removeEventListener("click", onCrewClickCapture, true);
      stage.removeEventListener("keydown", onLineupKeyDown);
      chipsEl.remove();
      detailEl.remove();
      for (const it of lanyardItems) {
        if (it.member.card.parentElement && it.member.card.parentElement.classList.contains("mh-lanyard-badge")) {
          stage.appendChild(it.member.card);
        }
        if (it.member.flipBtn) it.member.flipBtn.remove();
        it.item.remove();
      }
      lanyardItems.length = 0;
      // Restaure l'ordre DOM d'origine des 12 cartes.
      for (const card of cardsAll) stage.appendChild(card);
      if (stageHome.parent) {
        if (stageHome.next && stageHome.next.parentElement === stageHome.parent) {
          stageHome.parent.insertBefore(stage, stageHome.next);
        } else {
          stageHome.parent.appendChild(stage);
        }
      }
      clearCardInline();
      section.classList.remove("mh-crew", "mh-crew--lanyard", "mh-crew--lineup");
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
    if (currentSection === section && section.classList.contains("mh-crew")) return true;
    if (currentSection && currentSection !== section) teardownCurrent();
    if (!isHydrated(section) && performance.now() - bootedAt < FALLBACK_HYDRATE_MS) return false;
    const stage = section.querySelector(LIST_SELECTOR);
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
