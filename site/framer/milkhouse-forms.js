/* Milk House Lomé — Formulaire de livraison à Lomé (envoi direct sur WhatsApp) */
(() => {
  if (window.__mhFormsInitialized) return;
  window.__mhFormsInitialized = true;

  /* Toutes les demandes de livraison passent par WhatsApp (plus de backend admin). */
  const MH_WHATSAPP_NUMBER = "22870274343";
  const MH_WHATSAPP_LABEL = "+228 70 27 43 43";
  const buildWhatsAppUrl = (text) =>
    `https://wa.me/${MH_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  const openWhatsApp = (url) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    // Hors écran plutôt que display:none : Safari iOS ignore parfois le clic
    // programmatique sur un lien non rendu (le nouvel onglet ne s'ouvrait pas).
    a.style.position = "fixed";
    a.style.left = "-9999px";
    a.style.top = "0";
    a.style.width = "1px";
    a.style.height = "1px";
    a.style.opacity = "0";
    a.setAttribute("aria-hidden", "true");
    a.tabIndex = -1;
    document.body.appendChild(a);
    try {
      a.click();
    } finally {
      a.remove();
    }
  };

  const inputStyle = {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: "14px",
    border: "2px solid #2A1220",
    background: "#FFFFFF",
    color: "#2A1220",
    fontFamily: "'Familjen Grotesk', sans-serif",
    fontSize: "15px",
    outline: "none",
    WebkitAppearance: "none",
    appearance: "none",
  };

  const makeLabel = (txt) => {
    const l = document.createElement("span");
    l.textContent = txt;
    Object.assign(l.style, {
      fontFamily: "'Unbounded', sans-serif",
      fontWeight: "600",
      fontSize: "10px",
      letterSpacing: "0.04em",
      color: "#2A1220",
      textTransform: "lowercase",
    });
    return l;
  };

  const buildRequestForm = (form) => {
    form.removeAttribute("action");
    form.removeAttribute("method");
    form.replaceChildren();
    Object.assign(form.style, {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      width: "100%",
    });

    const root = document.createElement("div");
    root.id = "demande";
    root.dataset.mhRequestForm = "1";
    Object.assign(root.style, {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      width: "100%",
      scrollMarginTop: "96px",
    });

    const fields = document.createElement("div");
    Object.assign(fields.style, { display: "flex", flexDirection: "column", gap: "12px", width: "100%" });

    /* --- Type de demande unique : livraison à Lomé --- */
    const REQUEST_TYPE = "Livraison à Lomé";
    const PRODUCTS_PLACEHOLDER =
      "Ex. 1 Freak Magnum, 1 Cookies Hookie, 1 Gaufre Nutella...";

    const makeField = (label, input, flex) => {
      const wrap = document.createElement("div");
      Object.assign(wrap.style, { flex: flex || "1 1 180px", display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 });
      wrap.appendChild(makeLabel(label));
      wrap.appendChild(input);
      return wrap;
    };

    /* --- Produits souhaités --- */
    const productsInput = document.createElement("textarea");
    productsInput.rows = 3;
    productsInput.required = true;
    productsInput.name = "Produits";
    productsInput.dataset.mhField = "products";
    productsInput.placeholder = PRODUCTS_PLACEHOLDER;
    Object.assign(productsInput.style, { ...inputStyle, resize: "vertical", minHeight: "82px" });
    const productsWrap = makeField("produits souhaités *", productsInput, "1 1 100%");

    /* --- Nom + téléphone --- */
    const row = document.createElement("div");
    Object.assign(row.style, { display: "flex", flexWrap: "wrap", gap: "10px", width: "100%" });

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.autocomplete = "name";
    nameInput.name = "Nom";
    nameInput.dataset.mhField = "name";
    nameInput.placeholder = "Ex. Koffi Mensah";
    Object.assign(nameInput.style, inputStyle);

    const phoneInput = document.createElement("input");
    phoneInput.type = "tel";
    phoneInput.inputMode = "tel";
    phoneInput.required = true;
    phoneInput.autocomplete = "tel";
    phoneInput.name = "Téléphone";
    phoneInput.dataset.mhField = "phone";
    phoneInput.placeholder = "Ex. 90 12 34 56";
    Object.assign(phoneInput.style, inputStyle);

    row.appendChild(makeField("votre prénom / nom *", nameInput));
    row.appendChild(makeField("téléphone *", phoneInput));

    /* --- Adresse de livraison --- */
    const addressInput = document.createElement("input");
    addressInput.type = "text";
    addressInput.required = true;
    addressInput.autocomplete = "street-address";
    addressInput.name = "Adresse";
    addressInput.dataset.mhField = "address";
    addressInput.placeholder = "Quartier, rue...";
    Object.assign(addressInput.style, inputStyle);
    const addressWrap = makeField("adresse de livraison (Lomé) *", addressInput, "1 1 100%");

    /* --- Précisions (facultatif) --- */
    const detailsInput = document.createElement("input");
    detailsInput.type = "text";
    detailsInput.name = "Précisions";
    detailsInput.dataset.mhField = "details";
    detailsInput.placeholder = "Étage, repère...";
    Object.assign(detailsInput.style, inputStyle);
    const detailsWrap = makeField("précisions (facultatif)", detailsInput, "1 1 100%");

    /* --- Erreur + bouton --- */
    const errorEl = document.createElement("p");
    errorEl.setAttribute("role", "alert");
    errorEl.hidden = true;
    Object.assign(errorEl.style, {
      margin: "0",
      fontFamily: "'Familjen Grotesk', sans-serif",
      fontWeight: "600",
      fontSize: "13px",
      color: "#B81458",
      lineHeight: "1.4",
    });

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.textContent = "envoyer sur WhatsApp";
    Object.assign(submitBtn.style, {
      width: "100%",
      marginTop: "4px",
      padding: "16px 22px",
      borderRadius: "999px",
      border: "2px solid #2A1220",
      background: "#2A1220",
      color: "#FFFFFF",
      fontFamily: "'Unbounded', sans-serif",
      fontWeight: "700",
      fontSize: "13px",
      textTransform: "lowercase",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      transition: "transform 0.18s ease, background 0.2s ease, opacity 0.2s ease",
      WebkitAppearance: "none",
      appearance: "none",
      touchAction: "manipulation",
      WebkitTapHighlightColor: "transparent",
    });
    // Survol uniquement sur les appareils avec un vrai pointeur (souris) :
    // sur iPhone/Android tactile, un tap ne doit pas laisser le bouton décalé.
    const canHover =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      submitBtn.addEventListener("mouseenter", () => {
        if (!submitBtn.disabled) submitBtn.style.transform = "translateY(-2px)";
      });
      submitBtn.addEventListener("mouseleave", () => {
        submitBtn.style.transform = "none";
      });
    }

    const hint = document.createElement("span");
    hint.textContent = `Envoi direct sur WhatsApp au ${MH_WHATSAPP_LABEL} · Livraison à Lomé (Avénou, La Bodega)`;
    Object.assign(hint.style, {
      fontFamily: "'Familjen Grotesk', sans-serif",
      fontSize: "12px",
      color: "#2A1220",
      lineHeight: "1.4",
    });

    fields.append(productsWrap, row, addressWrap, detailsWrap, errorEl, submitBtn, hint);

    /* --- Confirmation --- */
    const success = document.createElement("div");
    success.hidden = true;
    success.setAttribute("role", "status");
    Object.assign(success.style, {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      gap: "10px",
      padding: "22px 18px",
      borderRadius: "20px",
      border: "2px solid #2A1220",
      background: "#FFFFFF",
    });

    const showSuccess = (waUrl, who) => {
      success.replaceChildren();
      const badge = document.createElement("span");
      badge.textContent = "prêt pour WhatsApp ✓";
      Object.assign(badge.style, {
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "700",
        fontSize: "11px",
        padding: "5px 12px",
        borderRadius: "100px",
        background: "#7CE8B2",
        color: "#2A1220",
        border: "2px solid #2A1220",
      });
      const refEl = document.createElement("div");
      refEl.textContent = "envoyez sur WhatsApp";
      Object.assign(refEl.style, {
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "800",
        fontSize: "22px",
        color: "#2A1220",
        lineHeight: "1.1",
        letterSpacing: "-0.02em",
      });
      const txt = document.createElement("p");
      txt.textContent = `${who}, votre demande de livraison est prête dans WhatsApp au ${MH_WHATSAPP_LABEL}. Appuyez sur « envoyer » dans WhatsApp pour confirmer — le bar vous répond directement.`;
      Object.assign(txt.style, {
        margin: "0",
        fontFamily: "'Familjen Grotesk', sans-serif",
        fontSize: "14px",
        lineHeight: "1.5",
        color: "#5C3348",
      });
      const waLink = document.createElement("a");
      waLink.href = waUrl;
      waLink.target = "_blank";
      waLink.rel = "noopener noreferrer";
      waLink.textContent = "ouvrir WhatsApp ↗";
      Object.assign(waLink.style, {
        marginTop: "4px",
        padding: "12px 20px",
        borderRadius: "999px",
        border: "2px solid #2A1220",
        background: "#2A1220",
        color: "#FFFFFF",
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "700",
        fontSize: "12px",
        textTransform: "lowercase",
        textDecoration: "none",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
      });
      const again = document.createElement("button");
      again.type = "button";
      again.textContent = "nouvelle demande";
      Object.assign(again.style, {
        marginTop: "4px",
        padding: "11px 18px",
        borderRadius: "999px",
        border: "2px solid #2A1220",
        background: "#FFFFFF",
        color: "#2A1220",
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "700",
        fontSize: "11px",
        textTransform: "lowercase",
        cursor: "pointer",
        WebkitAppearance: "none",
        appearance: "none",
        touchAction: "manipulation",
        WebkitTapHighlightColor: "transparent",
      });
      again.addEventListener("click", () => {
        form.reset();
        nameInput.value = "";
        phoneInput.value = "";
        addressInput.value = "";
        detailsInput.value = "";
        productsInput.value = "";
        productsInput.style.height = "";
        errorEl.hidden = true;
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
        submitBtn.textContent = "envoyer sur WhatsApp";
        success.hidden = true;
        fields.hidden = false;
        nameInput.focus();
      });
      success.append(badge, refEl, txt, waLink, again);
      fields.hidden = true;
      success.hidden = false;
    };

    const showError = (message) => {
      errorEl.textContent = message;
      errorEl.hidden = false;
    };

    const setBusy = (busy) => {
      submitBtn.disabled = busy;
      submitBtn.style.opacity = busy ? "0.65" : "1";
      submitBtn.textContent = busy ? "ouverture de WhatsApp…" : "envoyer sur WhatsApp";
    };

    root.append(fields, success);

    if (form.dataset.mhRequestBound !== "1") {
      form.dataset.mhRequestBound = "1";
      form.addEventListener(
        "submit",
        (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          errorEl.hidden = true;

          const products = productsInput.value.trim();
          const who = nameInput.value.trim();
          const phone = phoneInput.value.trim();
          const address = addressInput.value.trim();
          const notes = detailsInput.value.trim();

          if (!products) return showError("indiquez les produits souhaités.");
          if (!who) return showError("indiquez votre prénom / nom.");
          if (phone.replace(/\D/g, "").length < 6) {
            return showError("indiquez un numéro de téléphone valide (ex. 90 12 34 56).");
          }
          if (!address) return showError("indiquez votre adresse de livraison à Lomé.");

          setBusy(true);
          try {
            const lines = [
              "Bonjour Milk House Lomé 👋",
              "",
              "Nouvelle demande de livraison :",
              `Type : ${REQUEST_TYPE}`,
              `Produits : ${products}`,
              `Nom : ${who}`,
              `Téléphone : ${phone}`,
              `Adresse : ${address}`,
            ];
            if (notes) lines.push(`Précisions : ${notes}`);
            const waUrl = buildWhatsAppUrl(lines.join("\n"));
            openWhatsApp(waUrl);
            showSuccess(waUrl, who);
            // Commande issue du panier : le panier est vidé une fois le
            // récapitulatif WhatsApp ouvert.
            if (/Ma commande\s*:/i.test(products)) {
              window.dispatchEvent(
                new CustomEvent("milkhouse:order-sent", {
                  detail: { channel: "whatsapp" },
                })
              );
            }
          } catch (err) {
            setBusy(false);
            showError(
              "Impossible d'ouvrir WhatsApp. Réessayez ou écrivez au " + MH_WHATSAPP_LABEL + "."
            );
          }
        },
        true
      );
    }

    form.appendChild(root);
  };

  const upgradeForms = () => {
    const forms = document.querySelectorAll(
      'form[action*="api.framer.com/forms"], form.framer-151j9kb, form.framer-1f02qdn'
    );
    forms.forEach((form) => {
      if (!form.querySelector('[data-mh-request-form="1"]')) {
        buildRequestForm(form);
      }
    });
  };

  const schedulePass = () => {
    setTimeout(upgradeForms, 500);
    setTimeout(upgradeForms, 1200);
    setTimeout(upgradeForms, 2400);
  };

  // Safari iOS / hydratation Framer plus lente : dès que le DOM change
  // (formulaire d'origine réinséré par Framer), on reconstruit tout de suite
  // au lieu d'attendre le prochain intervalle.
  let upgradeTimer = 0;
  const queueUpgrade = () => {
    if (upgradeTimer) return;
    upgradeTimer = setTimeout(() => {
      upgradeTimer = 0;
      upgradeForms();
    }, 60);
  };

  if (document.readyState === "complete") {
    schedulePass();
    upgradeForms();
  } else if (document.readyState === "interactive") {
    upgradeForms();
    schedulePass();
  } else {
    document.addEventListener("DOMContentLoaded", () => {
      upgradeForms();
      schedulePass();
    });
    window.addEventListener("load", schedulePass, { once: true });
  }

  const observeRoot = document.getElementById("main") || document.body;
  if (observeRoot && typeof MutationObserver === "function") {
    new MutationObserver(queueUpgrade).observe(observeRoot, {
      childList: true,
      subtree: true,
    });
  }

  window.addEventListener("popstate", schedulePass);
  setInterval(upgradeForms, 1000);
})();
