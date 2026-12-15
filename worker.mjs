// Worker Cloudflare : sert les assets statiques (site/), redirige les anciennes
// routes hors-sujet (/roastery, /wholesale -> /) et rejoue le decoupage ?range=
// des fichiers CMS Framer (.framercms), comme server.mjs.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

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

    if (env.ASSETS) return env.ASSETS.fetch(request);
    return fetch(request);
  },
};
