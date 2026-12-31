/* Seating Plan: the friends' photos for the place cards and the wishes. Every guest is drawn by the Dress-Up Closet
 * (../dress-up/js/visit.js) in the outfit the player picked for them, framed with the closet's own portrait box (the
 * same head-and-shoulders crop every friend picker uses, centred on the face). Until it has loaded, or if it can't,
 * the cards show the friend's initial instead.
 *   PHOTOS.need(ids)  -> a Promise, resolved once those friends' photos are ready (or given up on)
 *   PHOTOS.get(id)    -> a data URL, or null */
window.PHOTOS = (function () {
  "use strict";
  const got = {}, asked = {};
  let ready = null;
  function closet() {
    if (ready) return ready;
    ready = new Promise((ok) => {
      if (window.COZY_VISIT && window.COZY_VISIT.ready) { ok(window.COZY_VISIT); return; }
      const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
      s.onload = () => { const V = window.COZY_VISIT; if (!V || !V.ready) { ok(null); return; } V.ready.then(() => ok(V), () => ok(null)); };
      s.onerror = () => ok(null);
      document.head.appendChild(s);
      setTimeout(() => ok(null), 15000);
    });
    return ready;
  }
  const framed = (svg, box) => box ? svg.replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, `$1${box}"`) : svg;
  function one(V, id) {
    if (asked[id]) return asked[id];
    asked[id] = (async () => {
      try {
        const svg = V.drawFriend(id);
        if (typeof svg !== "string" || !/^\s*<svg[\s>]/.test(svg)) return;
        let box = null;
        try { box = V.portrait ? await V.portrait(id, svg) : null; } catch (e) { box = null; }
        if (!box && V.faceBox) box = V.faceBox(id);
        let out = framed(svg, box).replace(/(<svg\b[^>]*?)\swidth="[^"]*"/, "$1").replace(/(<svg\b[^>]*?)\sheight="[^"]*"/, "$1");
        out = out.replace(/<svg\b/, '<svg preserveAspectRatio="xMidYMid slice"');
        got[id] = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(out);
      } catch (e) { /* that friend keeps the initial */ }
    })();
    return asked[id];
  }
  return {
    need(ids) { return closet().then((V) => (V ? Promise.all(ids.map((id) => one(V, id))) : null)).catch(() => null); },
    get: (id) => got[id] || null,
  };
})();
