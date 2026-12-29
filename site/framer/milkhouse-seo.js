/* Milk House Lomé — garde SEO : empêche le runtime Framer de réécrire le
 * <title> optimisé avec les anciens titres courts au moment de l'hydratation.
 * Le titre de référence est celui de og:title (généré par scripts/apply-seo.py).
 */
(() => {
  if (window.__mhSeoTitleGuard) return;
  window.__mhSeoTitleGuard = true;

  const meta = document.querySelector('meta[property="og:title"]');
  const desired = meta && meta.content ? meta.content.trim() : "";
  if (!desired) return;

  let applying = false;
  const apply = () => {
    if (applying) return;
    if (document.title === desired) return;
    applying = true;
    document.title = desired;
    applying = false;
  };

  const observe = () => {
    apply();
    const titleEl = document.querySelector("title");
    if (titleEl && !titleEl.__mhSeoObserved) {
      titleEl.__mhSeoObserved = true;
      new MutationObserver(apply).observe(titleEl, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  };

  if (document.head) observe();
  else document.addEventListener("DOMContentLoaded", observe, { once: true });

  if (document.head) {
    new MutationObserver(observe).observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  window.addEventListener("load", apply);
  window.setTimeout(apply, 600);
  window.setTimeout(apply, 1800);
  window.setTimeout(apply, 4000);
  window.setInterval(apply, 2000);
})();
