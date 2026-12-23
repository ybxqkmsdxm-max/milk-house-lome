// Worker Cloudflare : API commandes/demandes (D1), pages dynamiques /menu/<slug>,
// découpage ?range= des fichiers CMS Framer (.framercms) et redirections historiques.
import {
  normalizeOrder,
  normalizeRequest,
  genOrderId,
  sendNotifications,
  publicOrder,
  safeParseItems,
  ORDER_STATUSES,
} from "./lib/orders.mjs";
import {
  resolveAuth,
  apiLogin,
  apiMe,
  apiLogout,
  apiChangePassword,
  apiListUsers,
  apiCreateUser,
  apiUpdateUser,
  apiDeleteUser,
} from "./lib/accounts.mjs";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token",
};

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...CORS_HEADERS,
    },
  });

const getToken = (request) => {
  const auth = request.headers.get("authorization") || "";
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, "").trim();
  return (request.headers.get("x-admin-token") || "").trim();
};

const readJson = async (request) => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

async function insertOrder(env, data, prefix) {
  if (!env.DB) {
    const err = new Error("DB_NOT_CONFIGURED");
    err.code = "DB_NOT_CONFIGURED";
    throw err;
  }
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 6; attempt++) {
    const row = {
      id: genOrderId(prefix),
      created_at: now,
      updated_at: now,
      status: "nouvelle",
      ...data,
    };
    try {
      await env.DB.prepare(
        `INSERT INTO orders (id, created_at, updated_at, kind, subject, mode, name, phone, note, total, items, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
        .bind(
          row.id,
          row.created_at,
          row.updated_at,
          row.kind,
          row.subject,
          row.mode,
          row.name,
          row.phone,
          row.note,
          row.total,
          JSON.stringify(row.items || []),
          row.status
        )
        .run();
      return row;
    } catch (err) {
      if (!/UNIQUE|constraint/i.test(String(err?.message || err))) throw err;
    }
  }
  throw new Error("ORDER_ID_COLLISION");
}

function scheduleNotify(env, row, ctx) {
  const job = sendNotifications(env, row).catch(() => {});
  if (ctx && typeof ctx.waitUntil === "function") {
    ctx.waitUntil(job);
    return;
  }
  return job;
}

async function handleApi(request, env, url, ctx) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method;

  try {
    // --- Commande panier (client) ---
    if (path === "/api/order" && method === "POST") {
      const body = await readJson(request);
      const parsed = normalizeOrder(body);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);
      const row = await insertOrder(env, parsed.data, "MH");
      await scheduleNotify(env, row, ctx);
      return json(
        { ok: true, orderId: row.id, status: row.status, total: row.total, createdAt: row.created_at },
        201
      );
    }

    // --- Suivi public d'une commande (sans données personnelles) ---
    if (path === "/api/order" && method === "GET") {
      const id = (url.searchParams.get("id") || "").trim().toUpperCase();
      if (!/^MH-[A-Z2-9]{6}$/.test(id)) return json({ ok: false, error: "Référence invalide." }, 400);
      if (!env.DB) return json({ ok: false, error: "Service de commande non configuré." }, 503);
      const row = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first();
      if (!row) return json({ ok: false, error: "Commande introuvable." }, 404);
      return json({ ok: true, order: publicOrder({ ...row, items: safeParseItems(row.items) }) });
    }

    // --- Demande formulaire (commande express, livraison, réservation groupe) ---
    if (path === "/api/request" && method === "POST") {
      const body = await readJson(request);
      const parsed = normalizeRequest(body);
      if (!parsed.ok) return json({ ok: false, error: parsed.error }, 400);
      const row = await insertOrder(env, parsed.data, "DM");
      await scheduleNotify(env, row, ctx);
      return json({ ok: true, id: row.id, reference: row.id, createdAt: row.created_at }, 201);
    }

    // --- Espace commerçant : connexion (compte identifiant + code d'accès) ---
    if (path === "/api/admin/login" && method === "POST") {
      if (!env.DB) return json({ ok: false, error: "Base de commandes non configurée." }, 503);
      const body = await readJson(request);
      const result = await apiLogin(env.DB, body);
      return json(result.body, result.status);
    }

    // --- Espace commerçant (protégé par session de compte, ou ADMIN_TOKEN historique) ---
    if (path.startsWith("/api/admin/")) {
      if (!env.DB) return json({ ok: false, error: "Base de commandes non configurée." }, 503);
      const rawToken = getToken(request);
      const auth = await resolveAuth(env.DB, env, rawToken);
      if (!auth) return json({ ok: false, error: "Session expirée, reconnectez-vous." }, 401);
      const isAdmin = auth.user.role === "admin";
      const reply = (result) => json(result.body, result.status);

      if (path === "/api/admin/logout" && method === "POST") return reply(await apiLogout(env.DB, auth, rawToken));
      if (path === "/api/admin/me" && method === "GET") return reply(await apiMe(auth));
      if (path === "/api/admin/password" && method === "POST") {
        return reply(await apiChangePassword(env.DB, auth, auth.tokenHash, await readJson(request)));
      }
      if (path === "/api/admin/users" && method === "GET") return reply(await apiListUsers(env.DB, auth));
      if (path === "/api/admin/users" && method === "POST") return reply(await apiCreateUser(env.DB, auth, await readJson(request)));
      if (path === "/api/admin/users/update" && method === "POST") {
        return reply(await apiUpdateUser(env.DB, auth, auth.tokenHash, await readJson(request)));
      }
      if (path === "/api/admin/users/delete" && method === "POST") return reply(await apiDeleteUser(env.DB, auth, await readJson(request)));

      if (path === "/api/admin/orders" && method === "GET") {
        const limitRaw = Number(url.searchParams.get("limit") || 150);
        const limit = Number.isFinite(limitRaw) ? Math.min(300, Math.max(1, Math.round(limitRaw))) : 150;
        const result = await env.DB.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT ?").bind(limit).all();
        const orders = (result.results || []).map((row) => ({ ...row, items: safeParseItems(row.items) }));
        return json({ ok: true, orders, serverTime: new Date().toISOString() });
      }

      if (path === "/api/admin/update" && method === "POST") {
        const body = await readJson(request);
        const id = String(body?.id || "").trim().toUpperCase();
        const status = String(body?.status || "").trim();
        if (!/^(?:MH|DM)-[A-Z2-9]{6}$/.test(id)) return json({ ok: false, error: "Référence invalide." }, 400);
        if (!ORDER_STATUSES.includes(status)) return json({ ok: false, error: "Statut invalide." }, 400);
        const res = await env.DB.prepare("UPDATE orders SET status = ?, updated_at = ? WHERE id = ?")
          .bind(status, new Date().toISOString(), id)
          .run();
        const changes = res?.meta?.changes ?? res?.meta?.rows_written ?? 0;
        if (!changes) return json({ ok: false, error: "Commande introuvable." }, 404);
        return json({ ok: true, id, status });
      }

      if (path === "/api/admin/delete" && method === "POST") {
        if (!isAdmin) return json({ ok: false, error: "Action réservée aux administrateurs." }, 403);
        const body = await readJson(request);
        const id = String(body?.id || "").trim().toUpperCase();
        if (!/^(?:MH|DM)-[A-Z2-9]{6}$/.test(id)) return json({ ok: false, error: "Référence invalide." }, 400);
        const res = await env.DB.prepare("DELETE FROM orders WHERE id = ?").bind(id).run();
        const changes = res?.meta?.changes ?? res?.meta?.rows_written ?? 0;
        if (!changes) return json({ ok: false, error: "Commande introuvable." }, 404);
        return json({ ok: true, id, deleted: true });
      }
    }

    return json({ ok: false, error: "Route inconnue." }, 404);
  } catch (err) {
    if (err?.code === "DB_NOT_CONFIGURED") {
      return json({ ok: false, error: "Service de commande non configuré." }, 503);
    }
    console.error("API error", err);
    return json({ ok: false, error: "Erreur serveur, réessayez dans un instant." }, 500);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url, ctx);
    }

    if (/^\/(?:roastery|wholesale)(?:\/|$)/i.test(url.pathname)) {
      return Response.redirect(new URL("/", url).toString(), 301);
    }

    const rangeParam = url.searchParams.get("range");
    if (rangeParam && url.pathname.endsWith(".framercms") && env.ASSETS) {
      const assetUrl = new URL(url);
      assetUrl.searchParams.delete("range");
      const assetRes = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
      if (!assetRes.ok) return assetRes;

      const buf = new Uint8Array(await assetRes.arrayBuffer());
      const slices = [];
      for (const part of rangeParam.split(",")) {
        const [sStr, eStr] = part.trim().split("-");
        const start = Number(sStr);
        const end = Number(eStr);
        if (Number.isFinite(start) && Number.isFinite(end) && end >= start && start >= 0) {
          slices.push(buf.subarray(start, Math.min(buf.length, end + 1)));
        }
      }
      const total = slices.reduce((n, s) => n + s.length, 0);
      const payload = new Uint8Array(total);
      let off = 0;
      for (const s of slices) {
        payload.set(s, off);
        off += s.length;
      }

      return new Response(payload, {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Length": String(payload.length),
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-cache",
          "X-MilkHouse-Sliced": "1",
        },
      });
    }

    if (/^\/menu\/[^/.]+\/?$/i.test(url.pathname) && env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.status !== 404) return assetRes;
      let tplRes = await env.ASSETS.fetch(
        new Request(new URL("/menu/_item/", url).toString(), { method: request.method, headers: request.headers })
      );
      if (tplRes.status >= 300 && tplRes.status < 400 && tplRes.headers.get("location")) {
        tplRes = await env.ASSETS.fetch(
          new Request(new URL(tplRes.headers.get("location"), url).toString(), {
            method: request.method,
            headers: request.headers,
          })
        );
      }
      if (tplRes.ok) {
        return new Response(tplRes.body, { status: 200, headers: tplRes.headers });
      }
      return assetRes;
    }

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return fetch(request);
  },
};
