(() => {
  const ORIGIN_FRAMER = "https://framerusercontent.com/";
  const ORIGIN_APP = "https://eternal-ability-228399.framer.app";
  const rewriteUrl = (v) => {
    if (typeof v !== "string") return v;
    if (v.startsWith(ORIGIN_FRAMER)) return "/framer/" + v.slice(ORIGIN_FRAMER.length);
    if (v.startsWith(ORIGIN_APP)) return v.slice(ORIGIN_APP.length) || "/";
    return v;
  };
  const rewriteSrcset = (v) =>
    typeof v === "string" ? v.replace(/https:\/\/framerusercontent\.com\//g, "/framer/") : v;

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
