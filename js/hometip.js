/* "Keep the arcade on your home screen" (Jaime, 2026-12-21). Shown only where it can work:
   - iPhone/iPad Safari: two drawn steps (Share, then Add to Home Screen); Safari can't add it for us.
   - Android Chrome: a real button, once Chrome says the arcade can be installed (beforeinstallprompt).
   Never on desktop or other browsers, never once installed, never again after "No thanks", "I've added it"
   or a successful install (arcade.hometip in localStorage, the arcade's own key). Not a pop-up: it sits above the hill. */
(() => {
  const KEY = "arcade.hometip", tip = document.getElementById("hometip");
  if (!tip) return;
  const ua = navigator.userAgent || "";
  const installed = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  let gone = false;
  try { gone = !!localStorage.getItem(KEY); } catch (e) { gone = true; }   // can't remember a "No thanks": don't nag
  if (installed || gone) return;
  const remember = (why) => { try { localStorage.setItem(KEY, why); } catch (e) { /* private mode */ } tip.hidden = true; };
  const show = (kind) => { tip.classList.add(kind); tip.hidden = false; };
  document.getElementById("ht-no").addEventListener("click", () => remember("no"));

  const iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);   // iPadOS says Mac
  const otherIOSBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Line\//.test(ua);
  if (iOS) {
    if (!otherIOSBrowser && /Safari\//.test(ua)) {
      show("ios");
      document.getElementById("ht-done").addEventListener("click", () => remember("added"));
    }
    return;
  }
  if (!/Android/.test(ua)) return;               // desktop: never
  let deferred = null;
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); deferred = e; show("android");
  });
  document.getElementById("ht-add").addEventListener("click", async () => {
    if (!deferred) return;
    deferred.prompt();
    try { const r = await deferred.userChoice; if (r && r.outcome === "accepted") remember("added"); } catch (e) { /* ignore */ }
    deferred = null;
  });
  addEventListener("appinstalled", () => remember("added"));
})();
