// Worker Cloudflare : sert les assets statiques (site/), redirige les anciennes
// routes hors-sujet (/roastery, /wholesale -> /) et rejoue le decoupage ?range=
// des fichiers CMS Framer (.framercms), comme server.mjs.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (/^\/(?:roastery|wholesale)(?:\/|$)/i.test(url.pathname)) {
      return Response.redirect(new URL("/", url).toString(), 301);
    }

    if (url.pathname === "/api/order") {
      if (request.method === "OPTIONS") {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
          },
        });
      }
      if (request.method !== "POST") {
        return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
          status: 405,
          headers: { "Content-Type": "application/json" },
        });
      }
      try {
        const body = await request.json();
        const items = Array.isArray(body?.items) ? body.items : [];
        if (items.length === 0) {
          return new Response(JSON.stringify({ ok: false, error: "Panier vide" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        let code = "";
        for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
        const orderId = `MH-${code}`;
        const total = Number(body?.total) || items.reduce((s, x) => s + (Number(x?.price) || 0) * (Number(x?.qty) || 1), 0);
        return new Response(
          JSON.stringify({
            ok: true,
            orderId,
            receivedAt: new Date().toISOString(),
            total,
            mode: body?.mode === "livraison" ? "livraison" : "retrait",
          }),
          {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            },
          }
        );
      } catch {
        return new Response(JSON.stringify({ ok: false, error: "Payload invalide" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }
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

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return fetch(request);
  },
};
