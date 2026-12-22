/* Customers come in their Dress-Up Closet outfits (Jaime, 2026-12-22: "home outfit at home, closet outfit when
   visiting"). A customer with a saved closet outfit is drawn by the closet's own module (../dress-up/js/visit.js),
   in the same frame as their picture in img/friends, so they stand in exactly the same spot; a hat or anything else
   that reaches past that frame gets room added above or to the side.
   - Nothing saved in the closet (cozy.wardrobe): visit.js isn't loaded at all, and every customer is their picture.
   - A customer with nothing saved, or any trouble (visit.js missing, slow, or can't draw them): their picture.
   The same file is in Cookie Box and Sweet Sleuth; the pictures and their frames are the same in both.

   VISITORS.ready             resolves once the drawings can be had (or it's clear they can't); never rejects
   VISITORS.look(id, name)    null, or { src, fx, fy, fw, fh, ar }: an image URL of the dressed friend, where the
                              picture's own frame sits inside it (shares of the new image's width and height), and
                              that frame's width over height
   VISITORS.fit(F)            F itself, or a copy with src and its w, h, hx, hb redone for the bigger frame */
window.VISITORS = (() => {
  // each picture's frame in closet drawing units: [x, y, width, height] (fitted to the pictures in img/friends)
  const FRAME = {
    "sock-drawer": [18.7, 21.3, 181.3, 224.0],
    "parcel-post": [15.2, 4.7, 175.1, 239.7],
    "yarn-paws": [18.1, 19.2, 187.5, 227.1],
    "cozy-kitchen": [21.7, -2.0, 167.9, 246.9],
    "snowfall-stars": [17.3, 42.2, 167.0, 201.9],
    "tile-garden": [-13.2, 2.6, 224.9, 240.3],
    "teacup-cryptics": [0.0, 45.8, 203.9, 201.3],
    "chess-pals": [19.3, -34.8, 161.5, 277.6],
    "big-top-meadow": [15.1, -33.1, 179.5, 282.1],
    "slitherlink": [13.0, 22.8, 173.5, 217.8],
    "little-lagoons": [17.5, 21.6, 163.2, 224.8],
    "kakuro": [22.7, 28.0, 154.7, 217.3],
  };
  const none = { ready: Promise.resolve(), look: () => null, fit: (F) => F };
  const saved = {};
  try {
    const w = JSON.parse(localStorage.getItem("cozy.wardrobe") || "null");
    if (w && typeof w === "object") for (const k of Object.keys(w)) if (k !== "v" && w[k] && typeof w[k] === "object" && Object.keys(w[k]).length) saved[k] = true;
  } catch (e) { return none; }
  if (!Object.keys(saved).length) return none;

  const q = new URLSearchParams(location.search);
  const SRC = (location.protocol === "file:" && q.get("visit")) || "../dress-up/js/visit.js";   // a local stub, for tests only
  let V = null;
  const ready = new Promise((done) => {
    const s = document.createElement("script"); s.src = SRC; s.async = true;
    const t = setTimeout(done, 8000);
    s.onerror = () => { clearTimeout(t); done(); };
    s.onload = () => {
      const C = window.COZY_VISIT;
      if (!C || !C.ready) { clearTimeout(t); done(); return; }
      C.ready.then(() => { V = C; }, () => {}).then(() => { clearTimeout(t); done(); });
    };
    document.head.appendChild(s);
  });

  const cache = {};
  function look(id, name) {
    const cid = String(name || "").toLowerCase();
    if (!V || !saved[cid] || !FRAME[id]) return null;
    if (cid + id in cache) return cache[cid + id];
    let out = null, box = null;
    try {
      if (V.hasOutfit(cid)) {
        const [x, y, w, h] = FRAME[id];
        const svg = V.drawFriend(cid, { viewBox: `${x} ${y} ${w} ${h}`, px: 200 });
        if (typeof svg === "string" && /^\s*<svg[\s>]/.test(svg)) {
          box = document.createElement("div");
          box.style.cssText = "position:absolute;left:-9999px;top:0;width:200px;height:200px;visibility:hidden";
          box.innerHTML = svg; document.body.appendChild(box);
          const s = box.querySelector("svg"), b = s.getBBox();
          if (b && b.width > 20 && b.height > 20) {
            // the picture's frame, grown to take in anything that reaches past its top or sides (never its bottom:
            // that's where the friend sits down behind the counter)
            const pad = 2;
            const x0 = Math.min(x, b.x - pad), x1 = Math.max(x + w, b.x + b.width + pad), y0 = Math.min(y, b.y - pad), y1 = y + h;
            s.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
            s.setAttribute("width", (x1 - x0).toFixed(1)); s.setAttribute("height", (y1 - y0).toFixed(1));
            s.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            // outlines the closet keeps a fixed number of screen pixels wide (Jingles' ruff) would look heavy this
            // small: draw them like the rest of his outline instead
            s.querySelectorAll('[vector-effect="non-scaling-stroke"]').forEach((e) => { e.removeAttribute("vector-effect"); e.setAttribute("stroke-width", "3"); });
            out = {
              src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s)),
              fx: (x - x0) / (x1 - x0), fy: (y - y0) / (y1 - y0), fw: w / (x1 - x0), fh: h / (y1 - y0),
              ar: w / h,
            };
          }
        }
      }
    } catch (e) { out = null; }
    if (box) box.remove();
    cache[cid + id] = out;
    return out;
  }
  // for pictures placed by their size and face (Cookie Box: w, h, hx = face centre across, hb = chin down)
  function fit(F) {
    const L = look(F.id, F.name);
    if (!L) return F;
    return Object.assign({}, F, { src: L.src, w: F.w / L.fw, h: F.h / L.fh, hx: L.fx + F.hx * L.fw, hb: L.fy + F.hb * L.fh });
  }
  return { ready, look, fit };
})();
