import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const ROOT = path.resolve("C:/Users/User/.gemini/antigravity/scratch/milk-house-lome");
const SITE = path.join(ROOT, "site");
const ORIGIN = "https://dollop-cafe.framer.website";
const CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const ensureDir = (p) => fs.mkdirSync(path.dirname(p), { recursive: true });
const hashShort = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 10);

async function fetchBuf(url, retries = 3) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": CHROME_UA, Accept: "*/*" },
        redirect: "follow",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      const ab = await res.arrayBuffer();
      return { buf: Buffer.from(ab), ct: res.headers.get("content-type") || "", finalUrl: res.url };
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr;
}

// 1. Collect all routes from sitemap.xml + route-crawl
console.log("=== 1. Collecting all routes ===");
const routes = new Set(["/", "/404"]);
try {
  const { buf } = await fetchBuf(`${ORIGIN}/sitemap.xml`);
  const xml = buf.toString("utf8");
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const p = new URL(m[1]).pathname.replace(/\/+$/, "") || "/";
    routes.add(p);
  }
} catch (e) {
  console.warn("sitemap.xml warn:", e.message);
}
const routeMapPath = path.join(ROOT, "RECON", "routes", "original-route-map.json");
if (fs.existsSync(routeMapPath)) {
  const rm = JSON.parse(fs.readFileSync(routeMapPath, "utf8"));
  for (const r of rm.routes || []) {
    const p = new URL(r.url).pathname.replace(/\/+$/, "") || "/";
    routes.add(p);
  }
}
console.log(`Total unique routes to fetch: ${routes.size}`);

// 2. Fetch raw HTML for every route
const rawHtmlByRoute = new Map();
const gfontUrls = new Set();
const framerQueue = [];
const framerSeen = new Set();
const esmUrls = new Set();

function enqueueFramer(rawUrl) {
  if (!rawUrl) return;
  let clean = rawUrl.replace(/\\u002F/gi, "/").replace(/\\\//g, "/").replace(/&amp;/g, "&");
  if (!clean.startsWith("https://framerusercontent.com/")) return;
  let u;
  try {
    u = new URL(clean);
  } catch {
    return;
  }
  // Never append query params as separate filenames for images/cms/scripts; drop ?range= and ?width= / ?scale-down-to=
  const canonical = `${u.origin}${u.pathname}`;
  if (canonical.endsWith("/") || canonical.endsWith("/third-party-assets/fontshare") || canonical === "https://framerusercontent.com") return;
  if (!framerSeen.has(canonical)) {
    framerSeen.add(canonical);
    framerQueue.push(canonical);
  }
}

function scanTextForUrls(text, baseUrl = null) {
  // framerusercontent.com full URLs
  for (const m of text.matchAll(/https?:(?:\\?\/){2}framerusercontent\.com(?:\\?\/[^\s"'`<>()[\]\\{}]+)+/g)) {
    enqueueFramer(m[0]);
  }
  // Google Fonts CSS URLs
  for (const m of text.matchAll(/https:\/\/fonts\.googleapis\.com\/css2?\?[^"'\s`<>()]+/g)) {
    gfontUrls.add(m[0].replace(/&amp;/g, "&"));
  }
  // fonts.gstatic.com direct URLs (handled in gfonts + extra direct queue)
  for (const m of text.matchAll(/https:\/\/fonts\.gstatic\.com\/[^\s"'`<>()\\]+/g)) {
    gstaticExtra.add(m[0]);
  }
  // esm.sh imports
  for (const m of text.matchAll(/https:\/\/esm\.sh\/[^\s"'`<>()\\]+/g)) {
    esmUrls.add(m[0]);
  }
  // Relative ./chunk.mjs or ./sub/file.framercms inside module files
  if (baseUrl && /\.(mjs|js|css|json)$/i.test(new URL(baseUrl).pathname)) {
    for (const m of text.matchAll(/(?:from|import\s*\(|["'`])(\.\.?\/[A-Za-z0-9_.\-\/]+\.(?:mjs|js|framercms|json|css|woff2?|svg|png|jpe?g|webp|avif))/g)) {
      try {
        const resolved = new URL(m[1], baseUrl);
        if (resolved.hostname === "framerusercontent.com") {
          enqueueFramer(resolved.href);
        }
      } catch {}
    }
  }
}

const gstaticExtra = new Set();

// Fetch HTML routes in small batches
const routeList = [...routes];
for (let i = 0; i < routeList.length; i += 6) {
  const batch = routeList.slice(i, i + 6);
  await Promise.all(
    batch.map(async (route) => {
      const targetUrl = route === "/" ? `${ORIGIN}/` : `${ORIGIN}${route}`;
      try {
        const { buf } = await fetchBuf(targetUrl);
        const html = buf.toString("utf8");
        rawHtmlByRoute.set(route, html);
        scanTextForUrls(html);
      } catch (e) {
        console.error(`Failed HTML ${targetUrl}:`, e.message);
      }
    })
  );
}
console.log(`Fetched HTML routes: ${rawHtmlByRoute.size}/${routes.size}`);

// Seed from mirror-manifest.json and third-party.json
const mmPath = path.join(ROOT, "mirror-manifest.json");
if (fs.existsSync(mmPath)) {
  const mm = JSON.parse(fs.readFileSync(mmPath, "utf8"));
  for (const item of mm) {
    if (item.url.startsWith("https://framerusercontent.com/")) enqueueFramer(item.url);
    else if (item.url.startsWith("https://fonts.googleapis.com/")) gfontUrls.add(item.url);
    else if (item.url.startsWith("https://fonts.gstatic.com/")) gstaticExtra.add(item.url);
    else if (item.url.startsWith("https://esm.sh/")) esmUrls.add(item.url);
  }
}
const tpPath = path.join(ROOT, "third-party.json");
if (fs.existsSync(tpPath)) {
  const tp = JSON.parse(fs.readFileSync(tpPath, "utf8"));
  for (const u of tp.webfont_css_to_selfhost || []) gfontUrls.add(u);
}

// 3. Process framerusercontent.com queue recursively
console.log(`=== 2. Downloading framerusercontent.com assets (initial queue: ${framerQueue.length}) ===`);
const framerTextFiles = [];
let idx = 0;
while (idx < framerQueue.length) {
  const batch = framerQueue.slice(idx, idx + 8);
  idx += batch.length;
  await Promise.all(
    batch.map(async (url) => {
      const u = new URL(url);
      const localPath = path.join(SITE, "framer", u.pathname.replace(/^\/+/, ""));
      try {
        let buf;
        if (fs.existsSync(localPath) && fs.statSync(localPath).size > 0) {
          buf = fs.readFileSync(localPath);
        } else {
          const got = await fetchBuf(url);
          buf = got.buf;
          ensureDir(localPath);
          fs.writeFileSync(localPath, buf);
        }
        const ext = path.extname(u.pathname).toLowerCase();
        if ([".mjs", ".js", ".css", ".json"].includes(ext)) {
          const txt = buf.toString("utf8");
          scanTextForUrls(txt, url);
          framerTextFiles.push({ localPath, ext });
        } else if (ext === ".framercms") {
          // Read-only URL scan of binary .framercms for CMS image/font assets (never mutate .framercms!)
          const latin = buf.toString("latin1");
          for (const m of latin.matchAll(/https:\/\/framerusercontent\.com\/[A-Za-z0-9_.\-\/]+/g)) {
            enqueueFramer(m[0]);
          }
        }
      } catch (e) {
        console.warn(`Asset fail ${url}: ${e.message}`);
      }
    })
  );
}
console.log(`Downloaded framerusercontent assets: ${framerSeen.size} total (${framerTextFiles.length} JS/CSS/JSON modules)`);

// 4. Self-host Google Fonts CSS + woff2 files
console.log(`=== 3. Self-hosting Google Fonts (${gfontUrls.size} stylesheets) ===`);
const gfontMap = new Map();
const gstaticDone = new Set();

async function downloadGstatic(url) {
  const u = new URL(url);
  const localPath = path.join(SITE, "fonts", u.pathname.replace(/^\/+/, ""));
  if (!gstaticDone.has(localPath)) {
    gstaticDone.add(localPath);
    if (!fs.existsSync(localPath) || fs.statSync(localPath).size === 0) {
      const { buf } = await fetchBuf(url);
      ensureDir(localPath);
      fs.writeFileSync(localPath, buf);
    }
  }
  return `/fonts/${u.pathname.replace(/^\/+/, "")}`;
}

for (const gUrl of [...gfontUrls]) {
  try {
    const { buf } = await fetchBuf(gUrl);
    let css = buf.toString("utf8");
    const fontMatches = [...new Set([...css.matchAll(/https:\/\/fonts\.gstatic\.com\/[^\s)"']+/g)].map((m) => m[0]))];
    for (const fUrl of fontMatches) {
      const localFont = await downloadGstatic(fUrl);
      css = css.split(fUrl).join(localFont);
    }
    const localCssRel = `/fonts/gfont-${hashShort(gUrl)}.css`;
    const localCssPath = path.join(SITE, localCssRel.replace(/^\/+/, ""));
    ensureDir(localCssPath);
    fs.writeFileSync(localCssPath, css, "utf8");
    gfontMap.set(gUrl, localCssRel);
    gfontMap.set(gUrl.replace(/&/g, "&amp;"), localCssRel);
    console.log(`  ${localCssRel} <- ${gUrl} (${fontMatches.length} fonts)`);
  } catch (e) {
    console.warn(`Google Font fail ${gUrl}: ${e.message}`);
  }
}
for (const fUrl of gstaticExtra) {
  if (!fUrl.endsWith("/s/")) {
    try {
      await downloadGstatic(fUrl);
    } catch {}
  }
}

// 5. Mirror esm.sh/matter-js locally
console.log(`=== 4. Mirroring vendor modules (${esmUrls.size}) ===`);
const vendorMap = new Map();
if (esmUrls.size) {
  try {
    const matterTarget = "https://esm.sh/matter-js@0.19.0/es2022/matter-js.mjs";
    const { buf } = await fetchBuf(matterTarget);
    const localMatter = "/vendor/matter-js.mjs";
    const out = path.join(SITE, "vendor", "matter-js.mjs");
    ensureDir(out);
    fs.writeFileSync(out, buf);
    vendorMap.set("https://esm.sh/matter-js@0.19.0/es2022/matter-js.mjs", localMatter);
    vendorMap.set("https://esm.sh/matter-js@0.19.0", localMatter);
    console.log(`  ${localMatter} (${(buf.length / 1024).toFixed(1)} KB)`);
  } catch (e) {
    console.warn("matter-js fail:", e.message);
  }
}

// 6. Write lightweight runtime proxy for any dynamic framerusercontent URLs decoded from binary .framercms
const proxyCode = `(() => {
  const ORIGIN_FRAMER = "https://framerusercontent.com/";
  const ORIGIN_APP = "https://eternal-ability-228399.framer.app";
  const rewriteUrl = (v) => {
    if (typeof v !== "string") return v;
    if (v.startsWith(ORIGIN_FRAMER)) return "/framer/" + v.slice(ORIGIN_FRAMER.length);
    if (v.startsWith(ORIGIN_APP)) return v.slice(ORIGIN_APP.length) || "/";
    return v;
  };
  const rewriteSrcset = (v) =>
    typeof v === "string" ? v.replace(/https:\\/\\/framerusercontent\\.com\\//g, "/framer/") : v;

  const patchEl = (el) => {
    if (!el || el.nodeType !== 1) return;
    for (const attr of ["src", "href"]) {
      const val = el.getAttribute && el.getAttribute(attr);
      if (val && (val.startsWith(ORIGIN_FRAMER) || val.startsWith(ORIGIN_APP))) {
        el.setAttribute(attr, rewriteUrl(val));
      }
    }
    const ss = el.getAttribute && el.getAttribute("srcset");
    if (ss && ss.includes(ORIGIN_FRAMER)) el.setAttribute("srcset", rewriteSrcset(ss));
  };

  if (typeof Element !== "undefined") {
    const origSetAttr = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if (name === "src" || name === "href") value = rewriteUrl(String(value));
      else if (name === "srcset") value = rewriteSrcset(String(value));
      return origSetAttr.call(this, name, value);
    };
  }
  if (typeof window !== "undefined") {
    const origFetch = window.fetch;
    if (typeof origFetch === "function") {
      window.fetch = function (input, init) {
        if (typeof input === "string") {
          if (input.startsWith(ORIGIN_FRAMER)) input = rewriteUrl(input);
          else if (input.startsWith("https://events.framer.com")) {
            return Promise.resolve(new Response("", { status: 204 }));
          }
        }
        return origFetch.call(this, input, init);
      };
    }
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "attributes") patchEl(m.target);
        for (const n of m.addedNodes || []) {
          if (n.nodeType === 1) {
            patchEl(n);
            n.querySelectorAll && n.querySelectorAll("[src],[srcset],[href]").forEach(patchEl);
          }
        }
      }
    });
    if (document.documentElement) {
      mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "srcset", "href"] });
    }
  }
})();
`;
const proxyPath = path.join(SITE, "framer", "local-cms-proxy.js");
ensureDir(proxyPath);
fs.writeFileSync(proxyPath, proxyCode, "utf8");

// 7. Rewrite all text modules (.mjs, .js, .css, .json) and neutralize telemetry
function rewriteTextContent(txt, isHtml = false) {
  let out = txt;
  for (const [gUrl, localCss] of gfontMap.entries()) {
    out = out.split(gUrl).join(localCss);
  }
  for (const [vUrl, localMod] of vendorMap.entries()) {
    out = out.split(vUrl).join(localMod);
  }
  out = out.replace(/https:\/\/framerusercontent\.com\//g, "/framer/");
  out = out.replace(/https:\\\/\\\/framerusercontent\.com\\\//g, "\\/framer\\/");
  out = out.replace(/https:\/\/fonts\.gstatic\.com\/s\//g, "/fonts/s/");
  out = out.replace(/https:\/\/fonts\.gstatic\.com\//g, "/fonts/");
  out = out.replace(/https:\/\/events\.framer\.com[^\s"'`)]*/g, "");
  out = out.replace(/https:\/\/framer\.com\/edit\/init\.mjs/g, "");
  if (isHtml) {
    // Strip editorbar loader script & preconnect to fonts.gstatic.com
    out = out.replace(
      /<script>try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\)\)[\s\S]*?<\/script>\s*/g,
      ""
    );
    out = out.replace(/<link[^>]*href="https:\/\/fonts\.gstatic\.com"[^>]*>\s*/g, "");
    // Inject local-cms-proxy.js cleanly after <meta charset="utf-8"> (idempotent)
    if (!out.includes("/framer/local-cms-proxy.js")) {
      out = out.replace(
        /<meta charset="utf-8">/i,
        '<meta charset="utf-8">\n\t<script src="/framer/local-cms-proxy.js"></script>'
      );
    }
    // Fix root-relative canonical & og:url while keeping route
    out = out.replace(/https:\/\/eternal-ability-228399\.framer\.app/g, "");
    // Ensure <a href="./"> and ./subroutes resolve cleanly whether accessed with or without trailing slash?
    // Framer router resolves against site canonical or location; keep original Framer ./ hrefs intact!
  }
  return out;
}

console.log(`=== 5. Rewriting ${framerTextFiles.length} JS/CSS/JSON files & ${rawHtmlByRoute.size} HTML routes ===`);
for (const { localPath } of framerTextFiles) {
  const txt = fs.readFileSync(localPath, "utf8");
  const next = rewriteTextContent(txt, false);
  if (next !== txt) fs.writeFileSync(localPath, next, "utf8");
}

for (const [route, rawHtml] of rawHtmlByRoute.entries()) {
  const rewritten = rewriteTextContent(rawHtml, true);
  const outPath = route === "/" ? path.join(SITE, "index.html") : path.join(SITE, route.replace(/^\/+/, ""), "index.html");
  ensureDir(outPath);
  fs.writeFileSync(outPath, rewritten, "utf8");
}

console.log("MIRROR_FRAMER_COMPLETE_DONE");
