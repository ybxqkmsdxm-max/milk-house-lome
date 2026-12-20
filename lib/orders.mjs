// Milk House Lomé — logique partagée des commandes & demandes
// Utilisé par worker.mjs (Cloudflare Worker + D1) et server.mjs (serveur local).

export const ORDER_STATUSES = ["nouvelle", "en_preparation", "prete", "livree", "traitee", "annulee"];
export const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const ID_RE = /^(?:MH|DM)-[A-Z2-9]{6}$/;

/** Génère un code court lisible (sans I/O/0/1) : MH-7K2QXP */
export function genOrderId(prefix = "MH", len = 6) {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = "";
  for (let i = 0; i < len; i++) out += ID_ALPHABET[bytes[i] % ID_ALPHABET.length];
  return `${prefix}-${out}`;
}

const cleanStr = (value, max) =>
  String(value ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

const toInt = (value, min, max, fallback = 0) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
};

export function normalizePhone(value) {
  return cleanStr(value, 30).replace(/[^\d+\s().-]/g, "").slice(0, 30).trim();
}

export function normalizeItems(value) {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, 40)
    .map((raw) => {
      const name = cleanStr(raw?.name, 120);
      if (!name) return null;
      return {
        name,
        detail: cleanStr(raw?.detail, 240),
        price: toInt(raw?.price, 0, 1000000, 0),
        qty: toInt(raw?.qty, 1, 50, 1),
        image: cleanStr(raw?.image, 500),
        kind: cleanStr(raw?.kind, 20) || "drink",
      };
    })
    .filter(Boolean);
}

/** Valide et normalise une commande panier. */
export function normalizeOrder(body) {
  const items = normalizeItems(body?.items);
  if (items.length === 0) return { ok: false, error: "Votre panier est vide." };

  const mode = body?.mode === "livraison" ? "livraison" : "retrait";
  const name = cleanStr(body?.name, 80);
  const phone = normalizePhone(body?.phone);
  const note = cleanStr(body?.note, 600);

  if (!name) return { ok: false, error: "Indiquez votre prénom." };
  if (phone.replace(/\D/g, "").length < 6) {
    return { ok: false, error: "Indiquez un numéro de téléphone valide (ex. 90 12 34 56)." };
  }
  if (mode === "livraison" && !note) {
    return { ok: false, error: "Indiquez votre quartier pour la livraison à Lomé." };
  }

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  return {
    ok: true,
    data: {
      kind: "commande",
      subject: mode === "livraison" ? "Livraison Lomé" : "Retrait sur place",
      mode,
      name,
      phone,
      note,
      total,
      items,
    },
  };
}

/** Valide et normalise une demande (commande express, livraison, réservation groupe). */
export function normalizeRequest(body) {
  const subject = cleanStr(body?.type ?? body?.subject, 60) || "Commande express";
  const name = cleanStr(body?.name, 80);
  const phone = normalizePhone(body?.phone);
  const time = cleanStr(body?.time, 60);
  const details = cleanStr(body?.details ?? body?.note, 1200);

  if (!name) return { ok: false, error: "Indiquez votre nom." };
  if (phone.replace(/\D/g, "").length < 6) {
    return { ok: false, error: "Indiquez un numéro de téléphone valide (ex. 90 12 34 56)." };
  }
  if (!details) return { ok: false, error: "Décrivez votre demande." };

  const note = [time ? `Heure souhaitée : ${time}` : "", details].filter(Boolean).join("\n");
  return {
    ok: true,
    data: {
      kind: "demande",
      subject,
      mode: "demande",
      name,
      phone,
      note,
      total: 0,
      items: [],
    },
  };
}

/** Vue publique (sans données personnelles) pour le suivi client. */
export function publicOrder(row) {
  return {
    id: row.id,
    status: row.status,
    kind: row.kind,
    mode: row.mode,
    total: Number(row.total) || 0,
    count: Array.isArray(row.items) ? row.items.reduce((s, x) => s + (Number(x?.qty) || 1), 0) : 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function safeParseItems(raw) {
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const fcfa = (n) => `${Math.round(Number(n) || 0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g, " ")} FCFA`;

/** Texte de notification (Telegram / ntfy). */
export function buildNotificationText(row) {
  const head =
    row.kind === "commande"
      ? `🛎️ NOUVELLE COMMANDE ${row.id} (${row.subject})`
      : `📝 NOUVELLE DEMANDE ${row.id} — ${row.subject}`;
  const lines = [head, `👤 ${row.name} · ☎ ${row.phone}`];
  if (row.kind === "commande") {
    lines.push("");
    for (const item of row.items || []) {
      const detail = item.detail ? ` (${item.detail})` : "";
      lines.push(`• ${item.qty} × ${item.name}${detail} — ${fcfa(item.price * item.qty)}`);
    }
    lines.push("", `Total : ${fcfa(row.total)}`);
  }
  if (row.note) lines.push("", row.note);
  lines.push("", `→ Tableau de bord : /admin · ${row.id}`);
  return lines.join("\n").slice(0, 3800);
}

/** Notifications push optionnelles (Telegram bot et/ou ntfy.sh). Best-effort. */
export async function sendNotifications(env, row) {
  const jobs = [];
  if (env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
    jobs.push(
      fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: buildNotificationText(row),
          disable_web_page_preview: true,
        }),
      }).catch(() => null)
    );
  }
  if (env?.NTFY_TOPIC) {
    jobs.push(
      fetch(`https://ntfy.sh/${encodeURIComponent(env.NTFY_TOPIC)}`, {
        method: "POST",
        headers: {
          Title: `Milk House Lomé — ${row.id}`,
          Tags: row.kind === "commande" ? "bell,icecream" : "memo",
          Priority: "high",
        },
        body: buildNotificationText(row),
      }).catch(() => null)
    );
  }
  if (jobs.length) await Promise.allSettled(jobs);
}

/** Comparaison de jeton à durée ~constante (suffisant pour un mot de passe admin). */
export function tokensMatch(given, expected) {
  const a = String(given || "");
  const b = String(expected || "");
  if (!b) return false;
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
