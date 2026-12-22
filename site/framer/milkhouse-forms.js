/* Milk House Lomé — Formulaire de commande express & réservation (envoi direct sur le site) */
(() => {
  if (window.__mhFormsInitialized) return;
  window.__mhFormsInitialized = true;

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

    /* --- Type de demande --- */
    let selectedType = "Commande express";
    const types = ["Commande express", "Livraison Lomé", "Réservation groupe"];
    const pillWrap = document.createElement("div");
    Object.assign(pillWrap.style, { display: "flex", flexWrap: "wrap", gap: "8px" });

    const updatePills = () => {
      pillWrap.querySelectorAll("button").forEach((b) => {
        const active = b.dataset.val === selectedType;
        b.style.background = active ? "#2A1220" : "#FFFFFF";
        b.style.color = active ? "#FF85B3" : "#2A1220";
        b.style.transform = active ? "rotate(-1.5deg)" : "none";
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
    };

    types.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.val = t;
      b.textContent = t.toLowerCase();
      Object.assign(b.style, {
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "600",
        fontSize: "11px",
        padding: "8px 13px",
        borderRadius: "999px",
        border: "2px solid #2A1220",
        cursor: "pointer",
        transition: "background 0.2s, color 0.2s, transform 0.2s",
      });
      b.addEventListener("click", () => {
        selectedType = t;
        updatePills();
      });
      pillWrap.appendChild(b);
    });
    updatePills();

    const typeField = document.createElement("div");
    Object.assign(typeField.style, { display: "flex", flexDirection: "column", gap: "6px" });
    typeField.appendChild(makeLabel("type de demande"));
    typeField.appendChild(pillWrap);

    /* --- Nom + téléphone --- */
    const row = document.createElement("div");
    Object.assign(row.style, { display: "flex", flexWrap: "wrap", gap: "10px", width: "100%" });

    const makeField = (label, input, flex) => {
      const wrap = document.createElement("div");
      Object.assign(wrap.style, { flex: flex || "1 1 180px", display: "flex", flexDirection: "column", gap: "6px", minWidth: 0 });
      wrap.appendChild(makeLabel(label));
      wrap.appendChild(input);
      return wrap;
    };

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.autocomplete = "name";
    nameInput.placeholder = "Ex. Koffi Mensah";
    Object.assign(nameInput.style, inputStyle);

    const phoneInput = document.createElement("input");
    phoneInput.type = "tel";
    phoneInput.inputMode = "tel";
    phoneInput.required = true;
    phoneInput.autocomplete = "tel";
    phoneInput.placeholder = "Ex. 90 12 34 56";
    Object.assign(phoneInput.style, inputStyle);

    const timeInput = document.createElement("input");
    timeInput.type = "text";
    timeInput.placeholder = "Ex. 18h30 / ce soir";
    Object.assign(timeInput.style, inputStyle);

    row.appendChild(makeField("votre prénom / nom *", nameInput));
    row.appendChild(makeField("téléphone *", phoneInput));
    row.appendChild(makeField("heure souhaitée (15h–23h)", timeInput, "1 1 100%"));

    /* --- Détails --- */
    const msgWrap = document.createElement("div");
    Object.assign(msgWrap.style, { display: "flex", flexDirection: "column", gap: "6px" });
    const msgInput = document.createElement("textarea");
    msgInput.rows = 3;
    msgInput.required = true;
    msgInput.placeholder = "Ex. 1 Freak Magnum, 1 Cookies Hookie, 1 Gaufre Nutella...";
    Object.assign(msgInput.style, { ...inputStyle, resize: "vertical", minHeight: "82px" });
    msgWrap.appendChild(makeLabel("votre commande ou demande *"));
    msgWrap.appendChild(msgInput);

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
    submitBtn.textContent = "envoyer ma demande";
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
    });
    submitBtn.addEventListener("mouseenter", () => {
      if (!submitBtn.disabled) submitBtn.style.transform = "translateY(-2px)";
    });
    submitBtn.addEventListener("mouseleave", () => {
      submitBtn.style.transform = "none";
    });

    const hint = document.createElement("span");
    hint.textContent = "Réponse par téléphone ou sur place · Avénou (La Bodega), Lomé · +228 70 27 43 43";
    Object.assign(hint.style, {
      fontFamily: "'Familjen Grotesk', sans-serif",
      fontSize: "12px",
      color: "#2A1220",
      lineHeight: "1.4",
    });

    fields.append(typeField, row, msgWrap, errorEl, submitBtn, hint);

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

    const showSuccess = (reference, who, phone) => {
      success.replaceChildren();
      const badge = document.createElement("span");
      badge.textContent = "demande enregistrée ✓";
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
      refEl.textContent = reference ? `référence ${reference}` : "merci !";
      Object.assign(refEl.style, {
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "800",
        fontSize: "22px",
        color: "#2A1220",
        lineHeight: "1.1",
        letterSpacing: "-0.02em",
      });
      const txt = document.createElement("p");
      txt.textContent = `${who}, votre demande a bien été transmise au bar. Nous vous rappelons au ${phone} pour confirmer.`;
      Object.assign(txt.style, {
        margin: "0",
        fontFamily: "'Familjen Grotesk', sans-serif",
        fontSize: "14px",
        lineHeight: "1.5",
        color: "#5C3348",
      });
      const again = document.createElement("button");
      again.type = "button";
      again.textContent = "envoyer une autre demande";
      Object.assign(again.style, {
        marginTop: "4px",
        padding: "11px 18px",
        borderRadius: "999px",
        border: "2px solid #2A1220",
        background: "#2A1220",
        color: "#FFFFFF",
        fontFamily: "'Unbounded', sans-serif",
        fontWeight: "700",
        fontSize: "11px",
        textTransform: "lowercase",
        cursor: "pointer",
      });
      again.addEventListener("click", () => {
        form.reset();
        nameInput.value = "";
        phoneInput.value = "";
        timeInput.value = "";
        msgInput.value = "";
        errorEl.hidden = true;
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
        submitBtn.textContent = "envoyer ma demande";
        success.hidden = true;
        fields.hidden = false;
        nameInput.focus();
      });
      success.append(badge, refEl, txt, again);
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
      submitBtn.textContent = busy ? "envoi en cours…" : "envoyer ma demande";
    };

    root.append(fields, success);

    if (form.dataset.mhRequestBound !== "1") {
      form.dataset.mhRequestBound = "1";
      form.addEventListener(
        "submit",
        async (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          errorEl.hidden = true;

          const who = nameInput.value.trim();
          const phone = phoneInput.value.trim();
          const when = timeInput.value.trim();
          const details = msgInput.value.trim();

          if (!who) return showError("indiquez votre prénom / nom.");
          if (phone.replace(/\D/g, "").length < 6) {
            return showError("indiquez un numéro de téléphone valide (ex. 90 12 34 56).");
          }
          if (!details) return showError("décrivez votre commande ou votre demande.");

          setBusy(true);
          try {
            const res = await fetch("/api/request", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ type: selectedType, name: who, phone, time: when, details }),
            });
            const data = await res.json().catch(() => null);
            if (!res.ok || !data || !data.ok) {
              throw new Error((data && data.error) || "L'envoi a échoué, réessayez.");
            }
            showSuccess(data.reference || data.id || "", who, phone);
            // Commande passée depuis le panier : vider le panier après envoi.
            if (/Ma commande\s*:/i.test(details)) {
              window.dispatchEvent(
                new CustomEvent("milkhouse:order-sent", {
                  detail: { reference: data.reference || data.id || "" },
                })
              );
            }
          } catch (err) {
            setBusy(false);
            showError(
              (err && err.message) ||
                "Connexion impossible. Réessayez ou appelez le +228 70 27 43 43."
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

  if (document.readyState === "complete") {
    schedulePass();
  } else {
    window.addEventListener("load", schedulePass, { once: true });
  }
  window.addEventListener("popstate", schedulePass);
  setInterval(upgradeForms, 1500);
})();
