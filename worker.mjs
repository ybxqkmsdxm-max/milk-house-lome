// Worker Cloudflare : pages dynamiques /menu/<slug>, découpage ?range= des
// fichiers CMS Framer (.framercms) et redirections historiques.
// Les commandes et demandes du site public passent par WhatsApp.

import { legacyRedirectTarget } from "./lib/legacy-routes.mjs";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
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

const WHATSAPP_LABEL = "+228 70 27 43 43";
const WHATSAPP_URL = "https://wa.me/22870274343";

function handleApi(request, url) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/api/order" || path === "/api/request") {
    return json(
      {
        ok: false,
        error: `Les commandes et demandes passent désormais par WhatsApp au ${WHATSAPP_LABEL}.`,
        whatsapp: WHATSAPP_URL,
      },
      410
    );
  }
  return json({ ok: false, error: "Route inconnue." }, 404);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, url);
    }

    if (/^\/(?:roastery|wholesale)(?:\/|$)/i.test(url.pathname)) {
      return Response.redirect(new URL("/", url).toString(), 301);
    }

    const legacyTarget = legacyRedirectTarget(url.pathname);
    if (legacyTarget) {
      return Response.redirect(new URL(legacyTarget + url.search, url).toString(), 301);
    }

    // Ancien espace admin retire du site (sauvegarde dans docs/archive/admin/) :
    // reponse 404 explicite sans passer par le cache des anciens assets Pages.
    if (/^\/admin(?:\/|$)/i.test(url.pathname)) {
      const headers = {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex, nofollow",
      };
      if (env.ASSETS) {
        const notFound = await env.ASSETS.fetch(
          new Request(new URL("/404", url).toString(), { method: "GET" })
        );
        if (notFound.ok || notFound.status === 404) {
          return new Response(notFound.body, { status: 404, headers });
        }
      }
      return new Response("Page introuvable — Milk House Lomé", { status: 404, headers });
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
