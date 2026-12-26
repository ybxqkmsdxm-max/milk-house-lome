import http from "node:http";
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { legacyRedirectTarget } from "./lib/legacy-routes.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.PORT || 4174);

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

const API_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const sendJson = (res, data, status = 200) => {
  res.writeHead(status, API_HEADERS);
  res.end(JSON.stringify(data));
};

/* Les commandes et demandes passent par WhatsApp : les anciens endpoints
   répondent 410 avec le lien direct, sans stockage ni notification. */
function handleApi(req, res, u) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, API_HEADERS);
    return res.end();
  }
  const cleanPath = u.pathname.replace(/\/+$/, "") || "/";

  if (cleanPath === "/api/order" || cleanPath === "/api/request") {
    return sendJson(
      res,
      {
        ok: false,
        error: "Les commandes et demandes passent désormais par WhatsApp au +228 70 27 43 43.",
        whatsapp: "https://wa.me/22870274343",
      },
      410
    );
  }

  return sendJson(res, { ok: false, error: "Route inconnue." }, 404);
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

  // Anciennes routes du modèle café -> nouvelles routes Milk House
  const legacyTarget = legacyRedirectTarget(clean);
  if (legacyTarget) {
    res.writeHead(301, { Location: legacyTarget + u.search });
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

server.listen(PORT, () => {
  console.log(`DOLLOP_CLONE_SERVER_READY http://127.0.0.1:${PORT}/`);
  console.log(`Site local : http://127.0.0.1:${PORT}/`);
});
