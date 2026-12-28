// The friends, drawn by the Dress-Up Closet (../dress-up/js/visit.js), so everyone visits in the outfit the player
// chose there. Rosie keeps the counter in her Strawberry patch pattern (Jaime's favourite, 2026-12-24), whatever
// pattern the closet has saved for her; anything else she wears in the closet stays.
// If the closet can't be reached (a first visit with no internet), the few friends baked into js/baked.js stand in.
//   PALS.ready            a Promise, done once the closet has loaded or has been given up on
//   PALS.pool()           the ids of the friends who can visit right now
//   PALS.name(id)         the friend's name
//   PALS.draw(id)         an SVG string of the friend, with fresh ids every call (or "" if they can't be drawn)
//   PALS.rosie()          Rosie in her strawberries
//   PALS.favs()           the player's favourite friends (the arcade's shared cozy.favourites, pinned order) that can be drawn;
//                         five at most: with more pinned (up to ten), a random five each visit
//   PALS.portrait(id, svg) a Promise of the closet's head-and-shoulders frame for that drawing (a viewBox string), or null
window.PALS = (() => {
  "use strict";
  const BAKED = window.BAKED_PALS || {}, REG = SHOP.REG;
  let V = null, names = {}, n = 0;
  const isObj = (o) => o && typeof o === "object" && !Array.isArray(o);
  // every copy of a baked drawing gets its own ids (two copies on one page must never share a clip)
  const fresh = (svg) => { const tag = "_u" + (++n); return svg.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag); };

  // the closet always draws the saved outfit, so: save a patched outfit, draw, then put the save back as it was
  function drawWith(id, patch) {
    let raw = null;
    try {
      raw = localStorage.getItem("cozy.wardrobe");
      let w = null; try { w = JSON.parse(raw); } catch (e) { w = null; }
      if (!isObj(w)) w = { v: 2 };
      w[id] = Object.assign({}, isObj(w[id]) ? w[id] : {}, patch);
      localStorage.setItem("cozy.wardrobe", JSON.stringify(w));
      return V.drawFriend(id);
    } catch (e) { return null; }
    finally { try { if (raw !== null) localStorage.setItem("cozy.wardrobe", raw); else localStorage.removeItem("cozy.wardrobe"); } catch (e) { /* private mode */ } }
  }
  function draw(id) {
    let svg = null;
    if (V) { try { svg = V.drawFriend(id); } catch (e) { svg = null; } }
    if (typeof svg !== "string" && BAKED[id]) svg = fresh(BAKED[id]);
    return typeof svg === "string" ? svg : "";
  }
  function rosie() {
    let svg = null;
    if (V) svg = drawWith("rosie", { pot: "berries" }) || (() => { try { return V.drawFriend("rosie"); } catch (e) { return null; } })();
    if (typeof svg !== "string" && BAKED.rosie) svg = fresh(BAKED.rosie);
    return typeof svg === "string" ? svg : "";
  }
  const pool = () => SHOP.IDS.filter((id) => (V && names[id]) || BAKED[id]);
  const name = (id) => names[id] || (REG[id] && REG[id].name) || "A friend";

  const ready = new Promise((done) => {
    let over = false; const end = () => { if (!over) { over = true; done(); } };
    setTimeout(end, 4000);   // never keep the shop shut waiting for the closet
    const s = document.createElement("script"); s.async = true; s.src = "../dress-up/js/visit.js";
    s.onerror = end;
    s.onload = () => {
      const C = window.COZY_VISIT; if (!C || !C.ready) return end();
      C.ready.then(() => {
        const list = (C.friends() || []).filter((f) => f && typeof f.id === "string" && f.name);
        const got = {}; for (const f of list) if (REG[f.id] && typeof C.drawFriend(f.id) === "string") got[f.id] = String(f.name).slice(0, 24);
        if (Object.keys(got).length) { V = C; names = got; }
        end();
      }).catch(end);
    };
    document.head.appendChild(s);
  });
  const favs = () => { try { return ((V && (V.someFavourites ? V.someFavourites(5) : V.favourites && V.favourites())) || []).filter((id) => typeof id === "string" && /^[\w-]{1,40}$/.test(id)).slice(0, 5); } catch (e) { return []; } };
  function portrait(id, svg) {
    try {
      if (V && typeof V.portrait === "function") return V.portrait(id, svg).then((vb) => (typeof vb === "string" && /^[\d.\s-]+$/.test(vb) ? vb : null)).catch(() => null);
      const vb = V && V.faceBox && V.faceBox(id); return Promise.resolve(typeof vb === "string" ? vb : null);
    } catch (e) { return Promise.resolve(null); }
  }
  return { ready, pool, name, draw, rosie, favs, portrait, get closet() { return !!V; } };
})();
