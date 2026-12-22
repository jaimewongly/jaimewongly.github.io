/* Visiting friends wear their Dress-Up Closet outfits (Jaime, 2026-12-22: "home outfit at home, closet outfit when
   visiting"; the arcade is the pilot). The covers' friends stay as they are (baked pictures with game props).
   - Nothing chosen in the closet's favourites (cozy.favourites): nothing here runs, the arcade is exactly as before.
   - Favourites chosen (up to 5): the hill shows just those friends, dressed; the side peekers take turns among them,
     and with fewer than 3, now and then one of today's other peekers drops by too (also in their saved outfit).
   The drawings come from the closet's own module (../dress-up/js/visit.js). If it doesn't load, or can't draw someone,
   that friend keeps today's picture; if nobody can be drawn, the hill and peekers stay exactly as they were. */
(() => {
  let favs = [];
  try { favs = JSON.parse(localStorage.getItem("cozy.favourites") || "[]"); } catch (e) { return; }
  if (!Array.isArray(favs) || !favs.length) return;
  const q = new URLSearchParams(location.search);
  const SRC = (location.protocol === "file:" && q.get("visit")) || "../dress-up/js/visit.js";   // a local stub, for tests only

  // today's hill picture and party peeker for each friend, used when a drawing fails
  const BANK = { skunky: "cookie-box", tumble: "sock-drawer", capy: "little-lagoons", leelee: "kakuro", jingles: "big-top-meadow", baba: "slitherlink", rosie: "teacup-cryptics" };
  const PARTY = { luigi: 147 / 220, capy: 132 / 220, skunky: 175 / 220, baba: 139 / 220, jingles: 140 / 220, tumble: 147 / 220, rosie: 175 / 220, lion: 150 / 220, cheese: 131 / 220, leelee: 134 / 220 };
  const HILL_SCALE = 0.115;   // closet drawing units -> % of the hill row (matched by eye to the bank pictures)

  function load(src) {
    return new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = src; s.async = true;
      s.onload = ok; s.onerror = no; document.head.appendChild(s);
    });
  }
  const timeout = (ms) => new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms));

  // a drawing, cropped to the friend: { node, ar, w, h, bottom } in closet units, or null
  let box;
  function draw(V, id) {
    let svg = null;
    try { svg = V.drawFriend(id); } catch (e) { svg = null; }
    if (typeof svg !== "string" || !/^\s*<svg[\s>]/.test(svg)) return null;
    try {
      if (!box) { box = document.createElement("div"); box.style.cssText = "position:absolute;left:-9999px;top:0;width:240px;height:290px;visibility:hidden"; document.body.appendChild(box); }
      box.innerHTML = svg;
      const s = box.querySelector("svg");
      if (!s) return null;
      s.setAttribute("width", "240"); s.setAttribute("height", "290");
      const b = s.getBBox();
      if (!b || !(b.width > 20) || !(b.height > 20)) return null;
      const pad = 3, x = b.x - pad, y = b.y - pad, w = b.width + 2 * pad, h = b.height + 2 * pad;
      s.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
      s.removeAttribute("width"); s.removeAttribute("height");
      s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
      // outlines drawn as fixed screen pixels (Jingles' ruff: vector-effect non-scaling-stroke, 4px) are sized for the
      // closet's big view and look heavy this small: remember their width in drawing units and size them as we go
      s.querySelectorAll('[vector-effect="non-scaling-stroke"]').forEach((e) => { e.dataset.su = 4; });
      s.dataset.vbw = w;
      box.removeChild(s);
      return { node: s, ar: w / h, w, h };
    } catch (e) { return null; }
  }

  // ---- the hill: just the favourites, spread across the middle ----
  function hill(V, ids) {
    const row = document.querySelector(".fb-row");
    if (!row) return;
    const out = [];
    ids.forEach((id) => {
      const d = draw(V, id);
      if (d) { out.push({ el: d.node, wPct: d.w * HILL_SCALE }); return; }
      if (BANK[id]) {
        const old = row.querySelector(`img[src$="bank-${BANK[id]}.png"]`);
        if (old) out.push({ el: old.cloneNode(), wPct: parseFloat(old.style.width) });
      }
    });
    if (!out.length) return;                       // nobody could be drawn: keep today's hill
    const n = out.length, step = n <= 2 ? 24 : n === 3 ? 21 : 17.5;
    row.textContent = "";
    out.forEach(({ el, wPct }, i) => {
      const c = 50 + (i - (n - 1) / 2) * step;
      el.classList.add("fb");
      el.style.left = (c - wPct / 2).toFixed(3) + "%"; el.style.width = wPct.toFixed(3) + "%";
      // a small soft shadow on the grass under their feet (Jaime: they shouldn't look like they float)
      const sh = document.createElement("span"); sh.className = "fb-sh";
      sh.style.left = (c - wPct * 0.34).toFixed(3) + "%"; sh.style.width = (wPct * 0.68).toFixed(3) + "%";
      row.appendChild(sh);
      row.appendChild(el);
    });
    row.classList.add("dressed");
  }

  // ---- the side peekers: favourites in turn, plus a guest now and then when there are fewer than 3 ----
  function peekers(V, ids) {
    if (!window.SIDE_PEEK) return;
    const one = (id) => {
      const d = draw(V, id);
      if (d) return { node: d.node, ar: d.ar };
      if (PARTY[id]) { const img = new Image(); img.src = `img/friends/party-${id}.png`; img.alt = ""; return { node: img, ar: PARTY[id] }; }
      return null;
    };
    const mine = ids.map(one).filter(Boolean);
    if (!mine.length) return;
    let list = mine;
    if (mine.length < 3) {
      const guests = SIDE_PEEK.order().filter((id) => !ids.includes(id)).map(one).filter(Boolean);
      list = [];
      // two turns of favourites, then a guest: A B g1 A B g2 ... (or A A? no: A g1 A g2 with one favourite)
      const per = mine.length === 1 ? 1 : 2;
      for (let g = 0; g < Math.max(1, guests.length); g++) {
        for (let k = 0; k < per; k++) list.push(mine[(g * per + k) % mine.length]);
        if (guests[g]) list.push(guests[g]);
      }
      // the same drawing can't sit in two places: clone repeats
      const seen = new Set();
      list = list.map((it) => { if (!seen.has(it.node)) { seen.add(it.node); return it; } return { node: it.node.cloneNode(true), ar: it.ar }; });
    }
    SIDE_PEEK.setCast(list);
  }

  // fixed-pixel outlines at the same thickness, in drawing units, as the rest of the friend
  function fitFixed() {
    document.querySelectorAll("svg[data-vbw]").forEach((s) => {
      const px = s.getBoundingClientRect().width;
      if (!(px > 0)) return;
      const k = px / +s.dataset.vbw;
      s.querySelectorAll("[data-su]").forEach((e) => e.setAttribute("stroke-width", Math.max(0.6, e.dataset.su * k * 0.8).toFixed(2)));
    });
  }
  let fitT = 0;
  const fitSoon = () => { clearTimeout(fitT); fitT = setTimeout(fitFixed, 120); };

  Promise.race([load(SRC).then(() => window.COZY_VISIT && window.COZY_VISIT.ready), timeout(10000)])
    .then(() => {
      const V = window.COZY_VISIT;
      if (!V || typeof V.drawFriend !== "function") return;
      let ids = favs;
      try { if (typeof V.favourites === "function") ids = V.favourites(); } catch (e) { /* keep ours */ }
      ids = (Array.isArray(ids) ? ids : []).filter((x) => typeof x === "string").slice(0, 5);
      if (!ids.length) return;
      try { hill(V, ids); } catch (e) { /* today's hill stays */ }
      try { peekers(V, ids); } catch (e) { /* today's peekers stay */ }
      try { fitFixed(); addEventListener("resize", fitSoon, { passive: true }); } catch (e) { /* outlines stay as drawn */ }
    })
    .catch(() => { /* the closet module isn't there: today's friends stay */ });
})();
