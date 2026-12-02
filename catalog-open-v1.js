(() => {
  "use strict";
  // Do not interrupt navigation, delay the catalogue, or guess a network percentage.
  const catalog = window.location.hostname === "outlet.vlador2000.workers.dev"
    || document.querySelector("article.card") ? "OUTLET" : "Deals";
  const marker = catalog === "OUTLET" ? "article.card" : "main.catalog-main article.game-card";
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type === "back_forward" || new URLSearchParams(location.search).has("uredi")) return;

  function ready() {
    const card = document.querySelector(marker);
    if (!card || document.getElementById("digital-load-progress")) return;
    const notice = document.createElement("div");
    notice.id = "digital-load-progress";
    notice.setAttribute("role", "status");
    notice.style.cssText = "position:fixed;top:max(10px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:60;background:#14211a;color:#f4fff2;border:1px solid #53644e;border-radius:10px;padding:8px 12px;box-sizing:border-box;width:min(320px,calc(100vw - 24px));font:700 14px/1.4 system-ui,sans-serif;box-shadow:0 3px 16px #0005;pointer-events:none";
    const label = document.createElement("div");
    label.textContent = "Prikazujem ponude · " + catalog;
    const bar = document.createElement("progress");
    bar.max = 100;
    bar.setAttribute("aria-label", "Učitavanje kataloga " + catalog);
    bar.style.cssText = "width:100%;height:8px;display:block;margin-top:5px;accent-color:#d1fa77";
    notice.append(label, bar);
    document.body.append(notice);
    // Crossing a rendered frame lets the first actual card paint before 100%.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!card.isConnected || !card.getClientRects().length) { notice.remove(); return; }
      bar.value = 100;
      label.textContent = catalog + " je spreman · 100%";
      setTimeout(() => notice.remove(), 1100);
    }));
    window.addEventListener("pagehide", () => notice.remove(), {once:true});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, {once:true});
  else ready();
})();
