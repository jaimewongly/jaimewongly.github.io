/* The Dress-Up Closet in the shop (Jaime, 2026-12-22/23).
   - Customers come in their closet outfits ("home outfit at home, closet outfit when visiting"): a customer with a
     saved outfit is drawn by the closet's own module (../dress-up/js/visit.js), in the same frame as their picture
     in img/friends, so they stand in exactly the same spot; a hat or anything else that reaches past that frame gets
     room added above or to the side.
   - Faces in round frames (Cookie Box's friend picker) are framed the way the closet frames its own picker circles.
   - "Our regulars": the favourites pinned on the closet's Photo wall (cozy.favourites, up to 10; five at a time, a fresh five each visit) hang on a little
     string of Polaroids, in their outfits.
   Nothing saved in the closet (no outfits, no favourites): visit.js isn't loaded at all, every customer is their
   picture and there's no string. A customer with nothing saved, or any trouble (visit.js missing, slow, or can't
   draw them): their picture. The same file is in Cookie Box and Sweet Sleuth; the pictures are the same in both.

   VISITORS.ready             resolves once the drawings can be had (or it's clear they can't); never rejects
   VISITORS.look(id, name)    null, or { src, fx, fy, fw, fh, ar }: an image URL of the dressed friend, where the
                              picture's own frame sits inside it (shares of the new image's width and height), and
                              that frame's width over height
   VISITORS.fit(F)            F itself, or a copy with src and its w, h, hx, hb redone for the bigger frame
   VISITORS.face(F, size)     an <img> for a size x size round frame, showing the friend's head as the closet does
   VISITORS.cast()            resolves with the closet's whole cast, [{ cid, name }] (null if it can't be had)
   VISITORS.whole(cid)        null, or the whole friend standing (ears to feet), once cast() has resolved
   VISITORS.regulars(el, FR)  fills el (data-size, data-label) with the regulars' string, or leaves it hidden;
                              FR: the shop's friends ({ id, name }), for pictures if the drawings can't be had */
window.VISITORS = (() => {
  // each picture's frame in closet drawing units: [x, y, width, height] (fitted to the pictures in img/friends)
  const FRAME = {
    "sock-drawer": [18.7, 21.3, 181.3, 224.0],
    "parcel-post": [24.5, 30.25, 151.0, 214.75],   // (2026-12-23) Camel, Parcel Post's friend now
    "yarn-paws": [18.1, 19.2, 187.5, 227.1],
    "cozy-kitchen": [21.7, -2.0, 167.9, 246.9],
    "snowfall-stars": [17.3, 42.2, 167.0, 201.9],
    "tile-garden": [-27.1, 2.6, 224.9, 240.3],   // (2026-12-23) 13.9 left: Hazel is drawn centred now
    "teacup-cryptics": [0.0, 45.8, 203.9, 201.3],
    "chess-pals": [19.3, -34.8, 161.5, 277.6],
    "big-top-meadow": [15.1, -33.1, 179.5, 282.1],
    "slitherlink": [13.0, 22.8, 173.5, 217.8],
    "little-lagoons": [17.5, 21.6, 163.2, 224.8],
    "kakuro": [22.7, 28.0, 154.7, 217.3],
  };
  // where the closet centres each friend's face, and how much it shows round it: [x, y, size] (dress-up/js/closet.js)
  const FACE = { hazel: [100, 101, 180], skunky: [100, 101, 180], lion: [100, 106, 198], rosie: [100, 146, 196], cheese: [100, 110, 184] };
  const faceOf = (cid) => FACE[cid] || [100, 104, 176];
  // the closet's Polaroid crop: the face's sideways shift, and lower down for a face well below the usual (Rosie)
  const photoBox = (cid) => { const [cx, cy] = faceOf(cid), dy = cy - 104; return [cx - 112, -30 + (Math.abs(dy) > 10 ? dy : 0), 224, 224]; };

  const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const saved = {};
  const w = read("cozy.wardrobe");
  if (w && typeof w === "object") for (const k of Object.keys(w)) if (k !== "v" && w[k] && typeof w[k] === "object" && Object.keys(w[k]).length) saved[k] = true;
  let favs = read("cozy.favourites");
  favs = Array.isArray(favs) ? [...new Set(favs.filter((x) => typeof x === "string"))].slice(0, 10) : [];

  let V = null, loading = null;
  // the closet's drawings, fetched once, the first time anything needs them
  const load = () => loading || (loading = new Promise((done) => {
    const q = new URLSearchParams(location.search);
    const s = document.createElement("script"); s.async = true;
    s.src = (location.protocol === "file:" && q.get("visit")) || "../dress-up/js/visit.js";   // a local stub, for tests only
    const t = setTimeout(done, 8000);
    s.onerror = () => { clearTimeout(t); done(); };
    s.onload = () => {
      const C = window.COZY_VISIT;
      if (!C || !C.ready) { clearTimeout(t); done(); return; }
      // Skunky wears Cake Stacks' pleated chef's hat (Jaime, 2026-12-24), in this game only. A hat the player chose in the closet stays: this only fills an empty head.
      { const base = C.drawFriend; C.drawFriend = function (id, o) {
        if (id !== "skunky") return base.call(C, id, o);
        let raw = null, w = null; try { raw = localStorage.getItem("cozy.wardrobe"); w = JSON.parse(raw); } catch (e) { w = null; }
        const all = w && typeof w === "object" && !Array.isArray(w) ? w : null, mine = all && all[id] && typeof all[id] === "object" ? all[id] : {};
        if (typeof mine["head"] === "string" && mine["head"] !== "none") return base.call(C, id, o);
        const s = base.call(C, id, o); return s ? s.replace(/<\/svg>\s*$/, `<defs><clipPath id="r2chp"><path d="M65,56 C46,55 43,30 64,27 C63,9 86,2 100,13 C114,2 137,9 136,27 C157,30 154,55 135,56 Z"/></clipPath><clipPath id="r2chb"><path d="M65,54 H135 V71 C112,67.6 88,67.6 65,71 Z"/></clipPath></defs><path d="M65,56 C46,55 43,30 64,27 C63,9 86,2 100,13 C114,2 137,9 136,27 C157,30 154,55 135,56 Z" fill="#fffdf8"/><path d="M82,55 C79,46 79,37 83,29 M100,55 V24 M118,55 C121,46 121,37 117,29" fill="none" stroke="#ebe4da" stroke-width="2.2" stroke-linecap="round"/><path d="M65,56 C46,55 43,30 64,27 C63,9 86,2 100,13 C114,2 137,9 136,27 C157,30 154,55 135,56 Z" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/><path d="M65,54 H135 V71 C112,67.6 88,67.6 65,71 Z" fill="#fffdf8"/><path d="M65,54 H135 V71 C112,67.6 88,67.6 65,71 Z" fill="none" stroke="#7a4e32" stroke-width="4" stroke-linejoin="round"/>` + "</svg>") : s;
      }; }
      C.ready.then(() => { V = C; }, () => {}).then(() => { clearTimeout(t); done(); });
    };
    document.head.appendChild(s);
  }));
  const ready = !Object.keys(saved).length && !favs.length ? Promise.resolve() : load();
  // the whole cast, straight from the closet's own list (so no friend can go missing): [{ cid, name }], or null if
  // the drawings can't be had
  const cast = () => load().then(() => {
    try { const L = V && V.friends(); return Array.isArray(L) && L.length ? L.map((f) => ({ cid: f.id, name: f.name })) : null; } catch (e) { return null; }
  });

  // a friend's closet id is their name in small letters, except the polar bear, shown as Pudding (he was Snowball until 2026-12-24; the id stays snowball so saved outfits and progress are kept)
  // and Snowball, the white pig (2026-12-24), whose id is "snowpig": the name Snowball must never find the polar bear
  const RENAMED = { pudding: "snowball", snowball: "snowpig" };
  const cidOf = (name, cid) => { const k = String(name || "").toLowerCase(); return cid || RENAMED[k] || k; };
  const cache = {};
  function look(id, name) {
    const cid = cidOf(name);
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
  // the picture (or outfit drawing) placed so a size x size box shows the square [bx, by, bs] of closet units
  function placed(F, box, size, alt) {
    const fr = FRAME[F.id];
    if (!fr) return `<img src="img/friends/${F.id}.png" alt="${alt || ""}" style="width:100%">`;
    let [x, y, w, h] = fr, src = `img/friends/${F.id}.png`;
    const L = look(F.id, F.name);
    if (L) { const W = w / L.fw, H = h / L.fh; x -= L.fx * W; y -= L.fy * H; w = W; h = H; src = L.src; }
    const k = size / box[2];
    return `<img src="${src}" alt="${alt || ""}" style="position:absolute;max-width:none;width:${(w * k).toFixed(1)}px;height:${(h * k).toFixed(1)}px;` +
      `left:${((x - box[0]) * k).toFixed(1)}px;top:${((y - box[1]) * k).toFixed(1)}px">`;
  }
  function face(F, size) {
    const cid = cidOf(F.name, F.cid), [cx, cy, S] = faceOf(cid);
    // a friend with no picture here (or one in an outfit): the closet's own drawing, framed the same way
    if (V && (!FRAME[F.id] || saved[cid])) {
      try {
        const svg = V.drawFriend(cid, { viewBox: `${cx - S / 2} ${cy - S / 2} ${S} ${S}`, px: size });
        if (typeof svg === "string" && /^\s*<svg[\s>]/.test(svg)) return svg.replace(/^\s*<svg/, '<svg style="display:block;width:100%;height:100%"');
      } catch (e) { /* the picture below */ }
    }
    return placed(F, [cx - S / 2, cy - S / 2, S], size);
  }
  // the whole friend, ears to feet, in their closet outfit if they have one, else their usual look: null, or
  // { src, ar (width over height), mx, my (their mouth, as shares of width and height), u, uh (width and height in closet units) }
  const wholes = {};
  function whole(cid) {
    if (!V) return null;
    if (cid in wholes) return wholes[cid];
    let out = null, box = null;
    try {
      const svg = V.drawFriend(cid, { viewBox: "-100 -160 400 500", px: 400 });
      if (typeof svg === "string" && /^\s*<svg[\s>]/.test(svg)) {
        box = document.createElement("div");
        box.style.cssText = "position:absolute;left:-9999px;top:0;width:400px;height:500px;visibility:hidden";
        box.innerHTML = svg; document.body.appendChild(box);
        const s = box.querySelector("svg"), b = s.getBBox(), pad = 8;   // getBBox leaves out the outlines: room for them
        if (b && b.width > 20 && b.height > 20) {
          const x0 = b.x - pad, y0 = b.y - pad, W = b.width + 2 * pad, H = b.height + 2 * pad;
          s.setAttribute("viewBox", `${x0} ${y0} ${W} ${H}`);
          s.setAttribute("width", W.toFixed(1)); s.setAttribute("height", H.toFixed(1));
          s.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          s.querySelectorAll('[vector-effect="non-scaling-stroke"]').forEach((e) => { e.removeAttribute("vector-effect"); e.setAttribute("stroke-width", "3"); });
          const [cx, cy] = faceOf(cid);
          out = { src: "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(s)),
            ar: W / H, mx: (cx - x0) / W, my: (cy + 22 - y0) / H, u: W, uh: H };
        }
      }
    } catch (e) { out = null; }
    if (box) box.remove();
    wholes[cid] = out;
    return out;
  }

  // ---------- our regulars: a little string of Polaroids ----------
  const O = "#7a4e32";
  const CSS = `.regs{position:relative;width:300px;max-width:calc(100% - 16px);margin:4px auto 0;pointer-events:none}
.regs[hidden]{display:none}
.regs .rope{position:absolute;left:0;top:0;width:100%;height:24px;overflow:visible}
.regs .nail{position:absolute;top:0.5px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:#b9855a;border:1.5px solid ${O};box-sizing:border-box}
.regs .p{position:absolute;transform-origin:50% 0}
.regs .fr{background:#fffaf3;border:2px solid ${O};border-radius:3px;padding:3px 3px 0;box-shadow:0 2px 0 rgba(122,78,50,.18)}
.regs .ph{position:relative;aspect-ratio:1/1;border:1.5px solid ${O};border-radius:2px;overflow:hidden;background:#e6eef5}
.regs .ph svg{display:block;width:100%;height:100%}
.regs .nm{display:block;text-align:center;font-weight:600;font-size:9.5px;color:${O};height:14px;line-height:14px;white-space:nowrap;overflow:hidden}
.regs .nm.no{height:5px}
.regs .pin{position:absolute;left:50%;top:-7px;width:8px;height:13px;margin-left:-4px;z-index:1}
.regs .lab{position:absolute;left:0;right:0;text-align:center;font-weight:600;font-size:12px;color:${O}}
.regs .lab span{background:#fffaf3;border:2px solid ${O};border-radius:999px;padding:1px 10px}`;
  const PIN = `<svg class="pin" viewBox="0 0 12 20" aria-hidden="true"><rect x="2" y="1" width="8" height="18" rx="2" fill="#e9b97a" stroke="${O}" stroke-width="1.6"/><path d="M2 9 H10" stroke="${O}" stroke-width="1.4"/></svg>`;
  function regulars(el, FR) {
    if (!el) return;
    ready.then(() => {
      try {
        const size = +el.dataset.size || 44, label = el.dataset.label || "", names = size >= 44;
        const ids = V ? (V.someFavourites ? V.someFavourites(5) : (V.favourites() || []).slice(0, 5)) : favs.slice(0, 5);   // five spots: a random five of up to ten
        const people = V ? V.friends() : [];
        const shots = [];
        for (const cid of ids) {
          const shop = (FR || []).find((f) => cidOf(f.name, f.cid) === cid);
          const name = (people.find((p) => p.id === cid) || shop || {}).name;
          let ph = null;
          if (V) {
            const b = photoBox(cid), svg = V.drawFriend(cid, { viewBox: b.join(" "), px: size });
            if (typeof svg === "string" && /^\s*<svg[\s>]/.test(svg)) ph = svg;
          }
          if (!ph && shop && FRAME[shop.id]) ph = placed(shop, photoBox(cid), size - 9);
          if (ph && name) shots.push({ ph, name });
        }
        if (!shots.length) return;
        if (!document.getElementById("regs-css")) { const st = document.createElement("style"); st.id = "regs-css"; st.textContent = CSS; document.head.appendChild(st); }
        const n = shots.length, sag = 10, tilt = [-4, 3, -2, 4, -3];
        let h = `<svg class="rope" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M2 4 Q50 ${4 + 2 * sag} 98 4" fill="none" stroke="#9a6f4c" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>` +
          `<span class="nail" style="left:2%"></span><span class="nail" style="left:98%"></span>`;
        shots.forEach((s, i) => {
          const t = (i + 0.5) / n, x = 2 + 96 * t, y = 4 + 4 * sag * t * (1 - t);
          h += `<div class="p" style="left:calc(${x.toFixed(2)}% - ${size / 2}px);top:${(y + 3).toFixed(1)}px;width:${size}px;transform:rotate(${tilt[i]}deg)">${PIN}` +
            `<div class="fr"><div class="ph">${s.ph}</div><span class="nm${names ? "" : " no"}">${names ? s.name : ""}</span></div></div>`;
        });
        const tall = sag + 3 + size + (names ? 20 : 11);
        if (label) h += `<div class="lab" style="top:${tall + 4}px"><span>${label}</span></div>`;
        el.innerHTML = h;
        el.style.height = (tall + (label ? 26 : 2)) + "px";
        el.setAttribute("role", "img");
        el.setAttribute("aria-label", `${label || "Our regulars"}: ${shots.map((s) => s.name).join(", ")}`);
        el.hidden = false;
        el.dispatchEvent(new Event("regulars"));
      } catch (e) { el.hidden = true; }
    });
  }
  return { ready, look, fit, face, regulars, cast, whole, cidOf };
})();
