/* The town's name (Jaime, 2026-12-30): "Sunville" unless the player renamed it in Edit town.
 * Saved as cozy.townname.v1 = { name } (a cozy.* key, so Move my progress carries it).
 * window.COZY_TOWN = { DEFAULT, MAX, get(), set(name) -> the saved name, clean(text) }; window.TOWN_NAME reads get().
 * set() fires "cozy:townname" on window with { detail: name } so a sign on the page can redraw. */
(function () {
  "use strict";
  const KEY = "cozy.townname.v1", DEFAULT = "Sunville", MAX = 16;
  // no emojis (the house rule): pictographs, emoji presentation, flags, keycaps, joiners and variation selectors go
  let EMO;
  try { EMO = new RegExp("[\\p{Extended_Pictographic}\\p{Emoji_Presentation}\\p{Regional_Indicator}\\u20E3\\u200D\\uFE0E\\uFE0F]", "gu"); }
  catch (e) { EMO = /[\u2600-\u27BF\uFE0F\u200D\u20E3]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]/g; }
  function clean(text) {
    let s = String(text == null ? "" : text).replace(EMO, "").replace(/[\u0000-\u001F\u007F<>]/g, "").replace(/\s+/g, " ").trim();
    const chars = Array.from(s);
    if (chars.length > MAX) s = chars.slice(0, MAX).join("").trim();
    return s;
  }
  function get() {
    try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); const n = o && clean(o.name); return n || DEFAULT; }
    catch (e) { return DEFAULT; }
  }
  function set(name) {
    const n = clean(name);
    try { if (!n || n === DEFAULT) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify({ name: n })); } catch (e) {}
    const now = n || DEFAULT;
    try { window.dispatchEvent(new CustomEvent("cozy:townname", { detail: now })); } catch (e) {}
    return now;
  }
  window.COZY_TOWN = { DEFAULT, MAX, KEY, get, set, clean };
  if (!("TOWN_NAME" in window)) Object.defineProperty(window, "TOWN_NAME", { get, configurable: true });
})();
