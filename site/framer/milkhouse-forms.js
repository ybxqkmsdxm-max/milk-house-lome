/* Milk House Lomé — Compact WhatsApp Express Order & Group Booking Form */
(() => {
  if (window.__mhFormsInitialized) return;
  window.__mhFormsInitialized = true;

  const WA_BASE = "https://wa.me/22870274343";

  const buildWhatsAppForm = (form) => {
    form.removeAttribute("action");
    form.removeAttribute("method");
    form.innerHTML = "";
    Object.assign(form.style, {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      width: "100%",
    });

    const root = document.createElement("div");
    root.dataset.mhWaForm = "1";
    Object.assign(root.style, {
      display: "flex",
      flexDirection: "column",
      gap: "12px",
      width: "100%",
    });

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

    const row = document.createElement("div");
    Object.assign(row.style, { display: "flex", flexWrap: "wrap", gap: "10px", width: "100%" });

    const nameWrap = document.createElement("div");
    Object.assign(nameWrap.style, { flex: "1 1 180px", display: "flex", flexDirection: "column", gap: "6px" });
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.required = true;
    nameInput.placeholder = "Ex. Koffi Mensah";
    Object.assign(nameInput.style, inputStyle);
    nameWrap.appendChild(makeLabel("votre prénom / nom"));
    nameWrap.appendChild(nameInput);

    const timeWrap = document.createElement("div");
    Object.assign(timeWrap.style, { flex: "1 1 140px", display: "flex", flexDirection: "column", gap: "6px" });
    const timeInput = document.createElement("input");
    timeInput.type = "text";
    timeInput.placeholder = "Ex. 18h30 / ce soir";
    Object.assign(timeInput.style, inputStyle);
    timeWrap.appendChild(makeLabel("heure souhaitée (15h–23h)"));
    timeWrap.appendChild(timeInput);

    row.appendChild(nameWrap);
    row.appendChild(timeWrap);

    const msgWrap = document.createElement("div");
    Object.assign(msgWrap.style, { display: "flex", flexDirection: "column", gap: "6px" });
    const msgInput = document.createElement("textarea");
    msgInput.rows = 3;
    msgInput.placeholder = "Ex. 1 Freak Magnum, 1 Cookies Hookie, 1 Gaufre Nutella...";
    Object.assign(msgInput.style, { ...inputStyle, resize: "vertical", minHeight: "82px" });
    msgWrap.appendChild(makeLabel("votre commande ou détails"));
    msgWrap.appendChild(msgInput);

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.textContent = "envoyer sur whatsapp ↗";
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
      transition: "transform 0.18s ease, background 0.2s ease",
    });
    submitBtn.addEventListener("mouseenter", () => { submitBtn.style.transform = "translateY(-2px)"; });
    submitBtn.addEventListener("mouseleave", () => { submitBtn.style.transform = "none"; });

    const hint = document.createElement("span");
    hint.textContent = "Réponse rapide au +228 70 27 43 43 · Avénou (La Bodega), Lomé";
    Object.assign(hint.style, {
      fontFamily: "'Familjen Grotesk', sans-serif",
      fontSize: "12px",
      color: "#2A1220",
    });

    if (form.dataset.mhBound !== "1") {
      form.dataset.mhBound = "1";
      form.addEventListener("submit", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const who = nameInput.value.trim() || "Client";
        const when = timeInput.value.trim() || "Au plus tôt";
        const details = msgInput.value.trim() || "Souhaite commander / réserver chez Milk House Lomé.";
        const text = `Bonjour Milk House Lomé !\n\n• Demande : ${selectedType}\n• Nom : ${who}\n• Heure : ${when}\n• Détails : ${details}`;
        window.open(`${WA_BASE}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      }, true);
    }

    root.appendChild(typeField);
    root.appendChild(row);
    root.appendChild(msgWrap);
    root.appendChild(submitBtn);
    root.appendChild(hint);
    form.appendChild(root);
  };

  const upgradeForms = () => {
    const forms = document.querySelectorAll('form[action*="api.framer.com/forms"], form.framer-151j9kb, form.framer-1f02qdn');
    forms.forEach((form) => {
      if (!form.querySelector('[data-mh-wa-form="1"]')) {
        buildWhatsAppForm(form);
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
