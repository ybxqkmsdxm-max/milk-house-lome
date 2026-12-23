import http from "node:http";
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  normalizeOrder,
  normalizeRequest,
  genOrderId,
  publicOrder,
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
  countUsers,
  createUserRow,
} from "./lib/accounts.mjs";
import { openLocalDb } from "./lib/local-db.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.PORT || 4174);
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "mh-admin-local";
const ORDERS_FILE = path.join(__dirname, ".cache", "orders-local.json");
const AUTH_DB_FILE = path.join(__dirname, ".cache", "accounts-local.sqlite");
const authDb = openLocalDb(AUTH_DB_FILE);

// Compte local par défaut (première utilisation) : identifiant "admin", code = ADMIN_TOKEN local.
async function seedLocalAdmin() {
  try {
    if ((await countUsers(authDb)) === 0) {
      await createUserRow(authDb, { username: "admin", name: "Équipe locale", password: ADMIN_TOKEN, role: "admin" });
      console.log(`Compte local créé : identifiant "admin" · code "${ADMIN_TOKEN}"`);
    }
  } catch (err) {
    console.error("Création du compte local impossible :", err?.message || err);
  }
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".framercms": "application/octet-stream",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/* ---------- Stockage local des commandes (.cache/orders-local.json) ---------- */

const readOrders = () => {
  try {
    const parsed = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8"));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeOrders = (orders) => {
  fs.mkdirSync(path.dirname(ORDERS_FILE), { recursive: true });
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
};

const readJsonBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 65536) {
        reject(Object.assign(new Error("Requête trop volumineuse."), { status: 413 }));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : null);
      } catch {
        reject(Object.assign(new Error("Requête invalide."), { status: 400 }));
      }
    });
    req.on("error", reject);
  });

const API_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Admin-Token",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const sendJson = (res, data, status = 200) => {
  res.writeHead(status, API_HEADERS);
  res.end(JSON.stringify(data));
};

const getToken = (req) => {
  const auth = req.headers.authorization || "";
  if (/^Bearer\s+/i.test(auth)) return auth.replace(/^Bearer\s+/i, "").trim();
  return String(req.headers["x-admin-token"] || "").trim();
};

async function handleApi(req, res, u) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, API_HEADERS);
    return res.end();
  }
  const cleanPath = u.pathname.replace(/\/+$/, "") || "/";

  try {
    if (cleanPath === "/api/order" && req.method === "POST") {
      const body = await readJsonBody(req);
      const parsed = normalizeOrder(body);
      if (!parsed.ok) return sendJson(res, { ok: false, error: parsed.error }, 400);
      const orders = readOrders();
      let id;
      do {
        id = genOrderId("MH");
      } while (orders.some((o) => o.id === id));
      const now = new Date().toISOString();
      const row = { id, created_at: now, updated_at: now, status: "nouvelle", ...parsed.data };
      orders.unshift(row);
      writeOrders(orders);
      console.log(`[commande] ${row.id} · ${row.subject} · ${row.name} · ${row.phone} · ${row.total} FCFA`);
      return sendJson(
        res,
        { ok: true, orderId: row.id, status: row.status, total: row.total, createdAt: row.created_at },
        201
      );
    }

    if (cleanPath === "/api/order" && req.method === "GET") {
      const id = (u.searchParams.get("id") || "").trim().toUpperCase();
      if (!/^MH-[A-Z2-9]{6}$/.test(id)) return sendJson(res, { ok: false, error: "Référence invalide." }, 400);
      const row = readOrders().find((o) => o.id === id);
      if (!row) return sendJson(res, { ok: false, error: "Commande introuvable." }, 404);
      return sendJson(res, { ok: true, order: publicOrder(row) });
    }

    if (cleanPath === "/api/request" && req.method === "POST") {
      const body = await readJsonBody(req);
      const parsed = normalizeRequest(body);
      if (!parsed.ok) return sendJson(res, { ok: false, error: parsed.error }, 400);
      const orders = readOrders();
      let id;
      do {
        id = genOrderId("DM");
      } while (orders.some((o) => o.id === id));
      const now = new Date().toISOString();
      const row = { id, created_at: now, updated_at: now, status: "nouvelle", ...parsed.data };
      orders.unshift(row);
      writeOrders(orders);
      console.log(`[demande] ${row.id} · ${row.subject} · ${row.name} · ${row.phone}`);
      return sendJson(res, { ok: true, id: row.id, reference: row.id, createdAt: row.created_at }, 201);
    }

    if (cleanPath === "/api/admin/login" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await apiLogin(authDb, body);
      return sendJson(res, result.body, result.status);
    }

    if (cleanPath.startsWith("/api/admin/")) {
      const rawToken = getToken(req);
      const auth = await resolveAuth(authDb, { ADMIN_TOKEN }, rawToken);
      if (!auth) return sendJson(res, { ok: false, error: "Session expirée, reconnectez-vous." }, 401);
      const reply = (result) => sendJson(res, result.body, result.status);

      if (cleanPath === "/api/admin/logout" && req.method === "POST") return reply(await apiLogout(authDb, auth, rawToken));
      if (cleanPath === "/api/admin/me" && req.method === "GET") return reply(await apiMe(auth));
      if (cleanPath === "/api/admin/password" && req.method === "POST") {
        return reply(await apiChangePassword(authDb, auth, auth.tokenHash, await readJsonBody(req)));
      }
      if (cleanPath === "/api/admin/users" && req.method === "GET") return reply(await apiListUsers(authDb, auth));
      if (cleanPath === "/api/admin/users" && req.method === "POST") return reply(await apiCreateUser(authDb, auth, await readJsonBody(req)));
      if (cleanPath === "/api/admin/users/update" && req.method === "POST") {
        return reply(await apiUpdateUser(authDb, auth, auth.tokenHash, await readJsonBody(req)));
      }
      if (cleanPath === "/api/admin/users/delete" && req.method === "POST") return reply(await apiDeleteUser(authDb, auth, await readJsonBody(req)));

      if (cleanPath === "/api/admin/orders" && req.method === "GET") {
        const limitRaw = Number(u.searchParams.get("limit") || 150);
        const limit = Number.isFinite(limitRaw) ? Math.min(300, Math.max(1, Math.round(limitRaw))) : 150;
        const orders = readOrders()
          .slice()
          .sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)))
          .slice(0, limit);
        return sendJson(res, { ok: true, orders, serverTime: new Date().toISOString() });
      }

      if (cleanPath === "/api/admin/update" && req.method === "POST") {
        const body = await readJsonBody(req);
        const id = String(body?.id || "").trim().toUpperCase();
        const status = String(body?.status || "").trim();
        if (!/^(?:MH|DM)-[A-Z2-9]{6}$/.test(id)) return sendJson(res, { ok: false, error: "Référence invalide." }, 400);
        if (!ORDER_STATUSES.includes(status)) return sendJson(res, { ok: false, error: "Statut invalide." }, 400);
        const orders = readOrders();
        const order = orders.find((o) => o.id === id);
        if (!order) return sendJson(res, { ok: false, error: "Commande introuvable." }, 404);
        order.status = status;
        order.updated_at = new Date().toISOString();
        writeOrders(orders);
        return sendJson(res, { ok: true, id, status });
      }

      if (cleanPath === "/api/admin/delete" && req.method === "POST") {
        if (auth.user.role !== "admin") return sendJson(res, { ok: false, error: "Action réservée aux administrateurs." }, 403);
        const body = await readJsonBody(req);
        const id = String(body?.id || "").trim().toUpperCase();
        if (!/^(?:MH|DM)-[A-Z2-9]{6}$/.test(id)) return sendJson(res, { ok: false, error: "Référence invalide." }, 400);
        const orders = readOrders();
        const next = orders.filter((o) => o.id !== id);
        if (next.length === orders.length) return sendJson(res, { ok: false, error: "Commande introuvable." }, 404);
        writeOrders(next);
        return sendJson(res, { ok: true, id, deleted: true });
      }
    }

    return sendJson(res, { ok: false, error: "Route inconnue." }, 404);
  } catch (err) {
    const status = Number(err?.status) || 500;
    if (status >= 500) console.error("API error", err);
    return sendJson(res, { ok: false, error: status < 500 ? err.message : "Erreur serveur, réessayez." }, status);
  }
}

/* ---------- Serveur HTTP ---------- */

const server = http.createServer((req, res) => {
  const u = new URL(req.url, `http://127.0.0.1:${PORT}`);
  const clean = decodeURIComponent(u.pathname);

  if (clean.startsWith("/api/")) {
    handleApi(req, res, u);
    return;
  }

  // Redirect retired coffee/B2B pages cleanly to Home
  if (/^\/(?:roastery|wholesale)(?:\/|$)/i.test(clean)) {
    res.writeHead(301, { Location: "/" });
    return res.end();
  }

  let filePath = path.join(ROOT, clean === "/" ? "index.html" : clean.replace(/^\/+/, ""));
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    const htmlCandidate = filePath + ".html";
    if (fs.existsSync(htmlCandidate)) {
      filePath = htmlCandidate;
    } else if (/^\/menu\/[^/.]+\/?$/i.test(clean)) {
      const itemTemplate = path.join(ROOT, "menu", "_item", "index.html");
      if (fs.existsSync(itemTemplate)) {
        filePath = itemTemplate;
      } else {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        return res.end("Not found: " + clean);
      }
    } else {
      const notFound = path.join(ROOT, "404", "index.html");
      if (fs.existsSync(notFound)) {
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
        return fs.createReadStream(notFound).pipe(res);
      }
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Not found: " + clean);
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  const ct = MIME[ext] || "application/octet-stream";

  // Support Framer CMS multi-slice byte ranges (?range=start-end,start-end)
  const rangeParam = u.searchParams.get("range");
  if (rangeParam && ext === ".framercms") {
    const buf = fs.readFileSync(filePath);
    const slices = [];
    for (const part of rangeParam.split(",")) {
      const [sStr, eStr] = part.trim().split("-");
      const start = Number(sStr);
      const end = Number(eStr);
      if (Number.isFinite(start) && Number.isFinite(end) && end >= start && start >= 0) {
        slices.push(buf.subarray(start, Math.min(buf.length, end + 1)));
      }
    }
    const payload = Buffer.concat(slices);
    res.writeHead(200, {
      "Content-Type": ct,
      "Content-Length": payload.length,
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache",
    });
    return res.end(payload);
  }

  const stat = fs.statSync(filePath);
  const headers = { "Content-Type": ct, "Access-Control-Allow-Origin": "*" };
  if (clean.startsWith("/fonts/") && /\.(woff2?|ttf|otf)$/i.test(clean)) {
    headers["Cache-Control"] = "public, max-age=31536000, immutable";
  } else if (clean.startsWith("/framer/") && /\.(jpg|jpeg|png|webp|avif|svg)$/i.test(clean)) {
    headers["Cache-Control"] = "no-cache";
  } else if (ext === ".html") {
    headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
    headers["Clear-Site-Data"] = '"cache"';
  } else {
    headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
  }
  const acceptsGzip = (req.headers["accept-encoding"] || "").includes("gzip");
  const compressible = [".html", ".css", ".js", ".mjs", ".json", ".svg", ".txt", ".xml"].includes(ext);
  if (acceptsGzip && compressible && stat.size > 1024) {
    headers["Content-Encoding"] = "gzip";
    headers["Vary"] = "Accept-Encoding";
    res.writeHead(200, headers);
    return fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res);
  }
  headers["Content-Length"] = stat.size;
  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
});

await seedLocalAdmin();

server.listen(PORT, () => {
  console.log(`DOLLOP_CLONE_SERVER_READY http://127.0.0.1:${PORT}/`);
  console.log(`Espace commandes : http://127.0.0.1:${PORT}/admin  (compte local : admin / ${ADMIN_TOKEN})`);
});
