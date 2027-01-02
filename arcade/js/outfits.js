/* Visiting friends wear their Dress-Up Closet outfits (Jaime, 2026-12-22: "home outfit at home, closet outfit when
   visiting"; the arcade is the pilot). The covers' friends stay as they are (baked pictures with game props).
   - Nothing chosen in the closet's favourites (cozy.favourites): nothing here runs, the arcade is exactly as before.
   - Favourites chosen (up to 10; 5 until 2026-12-28): the hill shows just those friends, dressed, five at a time: with
     more than five, each visit shows the next five in turn, so everyone gets their time on the hill. The side peekers
     take turns among all of them, and with fewer than 3, now and then one of today's other peekers drops by too (also
     in their saved outfit).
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
  const PARTY = { luigi: 168 / 220, capy: 132 / 220, skunky: 207 / 220, baba: 139 / 220, jingles: 147 / 220, tumble: 165 / 220, rosie: 175 / 220, lion: 150 / 220, cheese: 134 / 220, leelee: 144 / 220, gator: 167 / 220, camel: 123 / 220,
    daisy: 134 / 233, pepper: 146 / 220, pip: 126 / 220, mabel: 149 / 220, snowball: 138 / 220, hazel: 210 / 220, lenteja: 165 / 220,
    snowpig: 157 / 220,   // Snowball, the white pig (2026-12-24); never "snowball", the polar bear's id
    blueberry: 179 / 235,   // Blueberry, the horse (2026-12-27)
    typhoon: 175 / 220 };   // Typhoon, the water dragon (2027-01-02)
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
      // centred on the body, not the box (Jaime, 2026-12-23, Pickle: "animals are centred"): every friend's body is at
      // x 100 in the closet's drawing, so the crop runs the same distance either side of it and a tail can't push them over
      const half = Math.max(100 - b.x, b.x + b.width - 100);
      const pad = 3, x = 100 - half - pad, y = b.y - pad, w = 2 * half + 2 * pad, h = b.height + 2 * pad;
      s.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
      s.removeAttribute("width"); s.removeAttribute("height");
      s.setAttribute("aria-hidden", "true"); s.setAttribute("focusable", "false");
      // getBBox leaves out the outlines' thickness, so the crop cuts their outer half: ear tops looked flat (Jaime,
      // 2026-12-23, Leelee). Let the outlines show past the crop; the crop still sets the size and the spacing.
      s.style.overflow = "visible";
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
    row.textContent = "";
    const items = out.map(({ el, wPct }) => {
      el.classList.add("fb");
      // a small soft shadow on the grass under their feet (Jaime: they shouldn't look like they float)
      const sh = document.createElement("span"); sh.className = "fb-sh";
      row.appendChild(sh); row.appendChild(el);
      return { el, sh, w: wPct };
    });
    row.classList.add("dressed");
    spread(row, items);
    addEventListener("resize", () => { clearTimeout(spreadT); spreadT = setTimeout(() => spread(row, items), 80); }, { passive: true });
  }

  // Spread the favourites so nobody overlaps (Jaime, 2026-12-23: five wide friends crowded on a phone). Widths are in % of
  // the hill row, the friends' house size. They keep the old even steps when those leave room, else stand side by side
  // with a small gap, and may use the whole hill, not just the row (feet kept clear of its round corners). Only when even
  // that is too narrow (five wide friends on a phone) do they all shrink together, by the same amount, to fit.
  let spreadT = 0;
  function spread(row, items) {
    const n = items.length, R = row.getBoundingClientRect(), foot = document.querySelector(".friends-bank .foot");
    if (!(R.width > 0)) return;
    const F = foot ? foot.getBoundingClientRect() : R, vw = document.documentElement.clientWidth || innerWidth;
    const EDGE = 16, GAP = 4;                       // px: feet this far in from the hill's edge; between neighbours
    const hl = Math.max(F.left - 52, 0) + EDGE, hr = Math.min(F.right + 52, vw) - EDGE;
    const pc = (px) => px / R.width * 100;
    const lo = pc(hl - R.left), hi = pc(hr - R.left), room = hi - lo, gap = pc(GAP);
    const step = n <= 2 ? 24 : n === 3 ? 21 : 17.5;
    const sum = items.reduce((a, it) => a + it.w, 0);
    const k = Math.min(1, (room - gap * (n - 1)) / sum);
    const w = items.map((it) => it.w * k);
    // centre-to-centre distances: the old even step, or wider when two neighbours would touch
    const d = w.slice(1).map((wi, i) => Math.max(step, (w[i] + wi) / 2 + gap));
    let span = w[0] / 2 + d.reduce((a, x) => a + x, 0) + w[n - 1] / 2;
    if (span > room) {                              // the even steps don't fit: side by side, spare room shared out
      const tight = w.slice(1).map((wi, i) => (w[i] + wi) / 2 + gap);
      const extra = n > 1 ? Math.max(0, room - (w[0] / 2 + tight.reduce((a, x) => a + x, 0) + w[n - 1] / 2)) / (n - 1) : 0;
      tight.forEach((x, i) => { d[i] = x + extra; });
      span = w[0] / 2 + d.reduce((a, x) => a + x, 0) + w[n - 1] / 2;
    }
    let c = Math.min(Math.max(50 - span / 2 + w[0] / 2, lo + w[0] / 2), hi - span + w[0] / 2);
    items.forEach(({ el, sh }, i) => {
      if (i) c += d[i - 1];
      el.style.left = (c - w[i] / 2).toFixed(3) + "%"; el.style.width = w[i].toFixed(3) + "%";
      sh.style.left = (c - w[i] * 0.34).toFixed(3) + "%"; sh.style.width = (w[i] * 0.68).toFixed(3) + "%";
    });
    fitSoon();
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

  // Who stands on the hill this visit: five or fewer favourites, all of them, as always. More than five: five at a time,
  // the next five on each visit (wrapping round), so all of them get a turn. The peekers take every favourite, starting
  // with the ones not on the hill, so the others turn up first. The turn is kept under arcade.hillTurn, only written
  // once there are more than five.
  function onTheHill(ids) {
    const HILL = 5;
    if (ids.length <= HILL) return { hill: ids, peek: ids };
    let n = 0;
    try { n = parseInt(localStorage.getItem("arcade.hillTurn"), 10) || 0; localStorage.setItem("arcade.hillTurn", String((n + 1) % 1000)); } catch (e) { n = Math.floor(Math.random() * ids.length); }
    const at = (n * HILL) % ids.length, round = ids.slice(at).concat(ids.slice(0, at));
    const pick = round.slice(0, HILL);
    return { hill: ids.filter((id) => pick.includes(id)), peek: round.slice(HILL).concat(pick) };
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
      ids = (Array.isArray(ids) ? ids : []).filter((x) => typeof x === "string").slice(0, 10);
      if (!ids.length) return;
      const turn = onTheHill(ids);
      try { hill(V, turn.hill); } catch (e) { /* today's hill stays */ }
      try { peekers(V, turn.peek); } catch (e) { /* today's peekers stay */ }
      try { fitFixed(); addEventListener("resize", fitSoon, { passive: true }); } catch (e) { /* outlines stay as drawn */ }
    })
    .catch(() => { /* the closet module isn't there: today's friends stay */ });
})();
