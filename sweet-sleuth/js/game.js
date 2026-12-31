/* Sweet Sleuth: a chocolate code-breaker. A customer secretly picks a box of chocolates in order;
   you fill rows of guesses and gold / chocolate stars tell you how close each one is.
   Gold star: right flavour in the right spot. Chocolate star: right flavour, wrong spot. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const O = "#7a4e32", GOLD = "#f4c443", CHOC = "#6b3d26";
  const T = window.TRUF, S = window.Sound;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  const LEVELS = {
    small: { name: "little box", slots: 4, flav: 5, rows: 8 },
    gift: { name: "gift box", slots: 4, flav: 7, rows: 9 },
    grand: { name: "grand box", slots: 5, flav: 8, rows: 10 },
  };
  // the customers: the house cast (pictures from the arcade's peek set). Pudding keeps the shop.
  const CUSTOMERS = [
    { id: "sock-drawer", name: "Tumble" }, { id: "parcel-post", name: "Camel" }, { id: "yarn-paws", name: "Luigi" },   // (2026-12-24) Mochi retired: Luigi keeps her place
    { id: "cozy-kitchen", name: "Pepper" }, { id: "tile-garden", name: "Hazel" }, { id: "teacup-cryptics", name: "Rosie" },
    { id: "chess-pals", name: "Daisy" }, { id: "big-top-meadow", name: "Jingles" }, { id: "slitherlink", name: "Baba" },
    { id: "little-lagoons", name: "Capy" }, { id: "kakuro", name: "Leelee" },
  ];
  // the rest of the cast comes from the closet's own list (js/visitors.js), so no friend can go missing: anyone without
  // a picture here is drawn whole by the closet (id: their closet id). Until the list is here, the friends above visit.
  const castIn = VISITORS.cast().then((L) => {
    for (const f of L || []) if (!CUSTOMERS.some((c) => VISITORS.cidOf(c.name, c.cid) === f.cid)) CUSTOMERS.push({ id: f.cid, cid: f.cid, name: f.name });
  });

  // ---------- save ----------
  const KEY = "sweet-sleuth.v1";
  let save;
  try { save = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { save = {}; }
  save = Object.assign({ lvl: "small", repeats: false, games: {}, wins: {}, seenHow: false }, save && typeof save === "object" ? save : {});
  // a damaged save never stops the game
  if (!LEVELS[save.lvl]) save.lvl = "small";
  for (const k of ["games", "wins", "bestTimes"]) if (!save[k] || typeof save[k] !== "object") save[k] = {};
  // a saved box we can carry on with: everything the board needs is there and the right size
  const okGame = (g, lvl) => g && typeof g === "object" && !g.done && g.lvl === lvl && LEVELS[lvl].slots === g.slots &&
    Array.isArray(g.flavours) && g.flavours.every((k) => T.KINDS.includes(k)) &&
    Array.isArray(g.secret) && g.secret.length === g.slots && g.secret.every((k) => g.flavours.includes(k)) &&
    Array.isArray(g.cur) && g.cur.length === g.slots && Array.isArray(g.guesses) && g.guesses.every((G) => G && Array.isArray(G.g)) &&
    Number.isInteger(g.rows) && g.guesses.length < g.rows;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  let st = null;   // the current game

  // the house clock (house-clock.js, consistency pass 2026-12-30): TIME and the BEST for this box size (with or without
  // Repeats) in the status strip. The seconds so far are kept with the box (st.t); bests in save.bestTimes (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (st && !st.done) st.t = sec; } });
  const kindKey = (g) => g.lvl + (g.repeats ? "-repeats" : "");
  function clockBox() {
    clock.best = save.bestTimes[kindKey(st)] || null;
    if (st.done) clock.reset(st.t || 0); else clock.start(st.t > 0 ? st.t : 0);
  }
  window.addEventListener("pagehide", () => persist());
  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  function newGame(lvl = save.lvl) {
    const L = LEVELS[lvl];
    const flavours = shuffle(T.KINDS.slice()).slice(0, L.flav);
    flavours.sort((a, b) => T.KINDS.indexOf(a) - T.KINDS.indexOf(b));
    let secret;
    if (save.repeats) secret = Array.from({ length: L.slots }, () => flavours[rnd(flavours.length)]);
    else secret = shuffle(flavours.slice()).slice(0, L.slots);
    let cust = rnd(CUSTOMERS.length);
    if (st && CUSTOMERS[cust].id === st.cust && CUSTOMERS.length > 1) cust = (cust + 1) % CUSTOMERS.length;
    st = { lvl, slots: L.slots, rows: L.rows, flavours, secret, repeats: save.repeats, guesses: [], cur: Array(L.slots).fill(null), sel: 0,
      done: false, won: false, cust: CUSTOMERS[cust].id };
    save.games[lvl] = st; persist();
    S.stopWin();
    render(); clockBox();
    say(hello());
  }
  // the customer at the counter does the talking, in their own words
  const hello = () => `Hi, I'm ${custName()}! Can you guess my ${LEVELS[st.lvl].name} of ${st.slots}?`;
  const custName = () => (CUSTOMERS.find((c) => c.id === st.cust) || CUSTOMERS[0]).name;

  function score(g, s) {
    let e = 0; const cg = {}, cs = {};
    for (let i = 0; i < g.length; i++) { if (g[i] === s[i]) e++; cg[g[i]] = (cg[g[i]] || 0) + 1; cs[s[i]] = (cs[s[i]] || 0) + 1; }
    let both = 0; for (const k in cg) both += Math.min(cg[k], cs[k] || 0);
    return { e, n: both - e };
  }

  // ---------- drawing ----------
  // a star sticker (glow-up 2026-12-25): a cream paper backing with a thin outline, the gold or cocoa star on it, and a shine
  function star(x, y, fill, r, cls = "", style = "") {
    const pts = (R) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.47 : R; d += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); } return d + "Z"; };
    const gold = fill === GOLD, deep = gold ? "#c98f1f" : "#3f2416", shine = gold ? "#fff3c4" : "#a2735a";
    return `<g class="${cls}"${style}><path d="${pts(r * 1.32)}" fill="#fffaf3" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="${pts(r)}" fill="${fill}" stroke="${deep}" stroke-width="1" stroke-linejoin="round"/>` +
      `<path d="M${(x - r * 0.42).toFixed(1)} ${(y - r * 0.08).toFixed(1)} L${(x - r * 0.12).toFixed(1)} ${(y - r * 0.5).toFixed(1)}" stroke="${shine}" stroke-width="${(r * 0.2).toFixed(2)}" stroke-linecap="round"/></g>`;
  }
  function clueSvg(e, n, slots, fresh) {
    const w = 6 + slots * 16;
    // the stars sit on a little paper card with a stitched edge
    let s = `<svg viewBox="0 0 ${w} 22"><rect x="1" y="1" width="${w - 2}" height="20" rx="10" fill="#fffaf3" stroke="${O}" stroke-width="2"/>` +
      `<rect x="3.6" y="3.6" width="${w - 7.2}" height="14.8" rx="7.4" fill="none" stroke="#ead9bb" stroke-width="1" stroke-dasharray="2 1.8"/>`;
    for (let i = 0; i < slots; i++) {
      const x = 11 + i * 16, y = 11.2, delay = fresh ? ` style="animation-delay:${i * 90}ms"` : "";
      if (i < e + n) s += star(x, y, i < e ? GOLD : CHOC, 5.4, "s", delay);
      else s += `<circle cx="${x}" cy="${y}" r="2.6" fill="#f3e6cf" stroke="#dcc6a2" stroke-width="1" stroke-dasharray="1.4 1.2"/>`;
    }
    return s + "</svg>";
  }
  // each spot is a fluted paper cup in three-quarter view (round 3, 2026-12-31: wider and deeper): the back (its frilled rim and
  // the inside of the cup) sits behind the chocolate, and its pleated front wall in front of it, so a placed chocolate sits down in
  // the cup. The inside is drawn as a well (the far wall in shade, pleats running down to a small floor) so an empty cup reads as a
  // deep cup, not a saucer, even in the short phone rows. viewBox 46 x 24.8 (Jaime 12-31: about a quarter shallower than the mock, so more of each chocolate shows).
  function cup() {
    const NS = 'vector-effect="non-scaling-stroke"';
    const cx = 23, cy = 7.6, rx = 21.6, ry = 6.4, bx = 16.6, by = 22.4;
    const fr = (t) => 1 + 0.04 * Math.abs(Math.cos(t * 13));
    const pt = (t, k = 1) => (cx + Math.cos(t) * rx * k * fr(t)).toFixed(2) + " " + (cy + Math.sin(t) * ry * k * fr(t)).toFixed(2);
    let rim = "";
    for (let i = 0; i <= 156; i++) rim += (i ? "L" : "M") + pt((i / 156) * Math.PI * 2);
    // the front half of the frilled rim, left to right
    let front = "";
    for (let i = 0; i <= 78; i++) front += (i ? "L" : "M") + pt(Math.PI - (i / 78) * Math.PI);
    // the inside: the opening, the far wall in shade, a small floor low down, pleats running from the rim down to the floor
    const ix = rx - 2.2, iy = ry - 1.1, fx = 8.4, fy = 1.6, fcy = cy + 3.2;
    let inPleats = "";
    for (let i = 1; i < 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      inPleats += `M${(cx + Math.cos(a) * ix * 0.96).toFixed(2)} ${(cy + Math.sin(a) * iy * 0.96).toFixed(2)} L${(cx + Math.cos(a) * fx).toFixed(2)} ${(fcy + Math.sin(a) * fy * 0.6).toFixed(2)} `;
    }
    const back = `<svg class="cup" viewBox="0 0 46 24.8" preserveAspectRatio="none" aria-hidden="true">` +
      `<path class="rim" d="${rim}Z" fill="#fff4e2" stroke="${O}" stroke-width="1.6" ${NS}/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${ix}" ry="${iy}" fill="#e6cda3" stroke="#c9a677" stroke-width="1" ${NS}/>` +
      // the far wall's deep shade just under the back rim
      `<path d="M${cx - ix + 0.6} ${cy - 0.2} C${cx - 13} ${cy - iy - 0.6} ${cx + 13} ${cy - iy - 0.6} ${cx + ix - 0.6} ${cy - 0.2} C${cx + 12} ${cy - 3} ${cx - 12} ${cy - 3} ${cx - ix + 0.6} ${cy - 0.2} Z" fill="#d4b285"/>` +
      `<path d="${inPleats}" stroke="#cfac7e" stroke-width="1" stroke-linecap="round" ${NS}/>` +
      // the floor of the cup, small and low: the depth
      `<ellipse cx="${cx}" cy="${fcy}" rx="${fx}" ry="${fy}" fill="#f2dfbd" stroke="#d2b083" stroke-width="1" ${NS}/></svg>`;
    // the wall: front rim down to a narrower base, pleats fanning down
    let pleats = "";
    for (let i = 1; i < 14; i++) {
      const a = Math.PI * (1 - i / 14), xt = cx + Math.cos(a) * rx, yt = cy + Math.sin(a) * ry, xb = cx + Math.cos(a) * bx, yb = by - 2.2 + Math.sin(a) * 2.2;
      pleats += `M${xt.toFixed(2)} ${(yt + 0.8).toFixed(2)} L${xb.toFixed(2)} ${(yb - 0.3).toFixed(2)} `;
    }
    const wall = `${front}L${cx + bx} ${by - 2.2}Q${cx} ${by + 2.2} ${cx - bx} ${by - 2.2}Z`;
    const fw = `<svg class="cupf" viewBox="0 0 46 24.8" preserveAspectRatio="none" aria-hidden="true">` +
      `<path d="${wall}" fill="#f6e2c0" stroke="${O}" stroke-width="1.6" stroke-linejoin="round" ${NS}/>` +
      // a flat shade on the right of the wall, where the paper turns away
      `<path d="M${cx + rx * 0.62} ${cy + ry * 0.8} L${cx + rx} ${cy + 0.4} L${cx + bx} ${by - 2.2} L${cx + bx * 0.6} ${by - 0.6} Z" fill="#ecd1a6"/>` +
      `<path d="${pleats}" stroke="#d6b385" stroke-width="1.1" stroke-linecap="round" ${NS}/>` +
      `<path d="M${cx - rx + 1.6} ${cy + 2.6} Q${cx} ${cy + ry + 5.4} ${cx + rx - 1.6} ${cy + 2.6}" fill="none" stroke="#fff4e2" stroke-width="1.2" stroke-linecap="round" ${NS}/>` +
      `<path d="${wall}" fill="none" stroke="${O}" stroke-width="1.6" stroke-linejoin="round" ${NS}/></svg>`;
    return [back, fw];
  }
  const [CUP, CUPF] = cup();

  function secretSvg(open) {
    const lid = "#d9a066", rb = "#e0574b";
    if (open) {
      // the opened box: the box liner showing, a paper cup under each chocolate
      const n = st.slots, w = 116, cw = (w - 8) / n;
      let s = `<svg viewBox="0 0 120 60" width="120" height="60"><rect x="2" y="12" width="116" height="44" rx="8" fill="${lid}" stroke="${O}" stroke-width="2.5"/>` +
        `<rect x="6.5" y="16.5" width="107" height="35" rx="5" style="fill: var(--liner-base)" stroke="#9c6236" stroke-width="1.6"/>`;
      st.secret.forEach((k, i) => {
        const cx = 6 + i * cw + cw / 2;
        // the same deep paper cup as the box rows: its back, the chocolate, then its front wall
        const w = Math.min(28, cw - 2), h = w * 0.5, at = (c) => c.replace("<svg ", `<svg x="${(cx - w / 2).toFixed(2)}" y="${(51 - h).toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" `);
        s += at(CUP) + `<g transform="translate(${6 + i * cw + (cw - 32) / 2} 15) scale(${32 / 60})">${T.inner(k, true)}</g>` + at(CUPF);
      });
      return s + "</svg>";
    }
    // the closed box: a lid with a lip, a ribbon and bow, and a little tag
    return `<svg viewBox="0 0 120 60" width="120" height="60"><rect x="7" y="22" width="106" height="34" rx="6" fill="#c4834a" stroke="${O}" stroke-width="2.5"/>` +
      `<rect x="4" y="14" width="112" height="16" rx="6" fill="${lid}" stroke="${O}" stroke-width="2.5"/>` +
      `<path d="M9 18.5 H111" stroke="#ecc08a" stroke-width="2" stroke-linecap="round"/>` +
      `<rect x="54" y="14" width="12" height="42" fill="${rb}" stroke="${O}" stroke-width="2"/>` +
      `<path d="M57 16.5 V54" stroke="#f08a7c" stroke-width="1.6" stroke-linecap="round"/>` +
      `<path d="M60 15 C50 2 38 6 44 14 C47 18 56 16 60 15 Z M60 15 C70 2 82 6 76 14 C73 18 64 16 60 15 Z" fill="${rb}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>` +
      `<circle cx="60" cy="15" r="4.2" fill="${rb}" stroke="${O}" stroke-width="2"/>` +
      `<text x="29" y="43" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#fffaf3" stroke="${O}" stroke-width="1" paint-order="stroke">? ?</text>` +
      `<text x="91" y="43" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" fill="#fffaf3" stroke="${O}" stroke-width="1" paint-order="stroke">? ?</text></svg>`;
  }

  function render(fresh = -1, popSlot = -1) {
    drawHost();
    // tabs
    document.querySelectorAll(".tab[data-lvl]").forEach((b) => b.classList.toggle("on", b.dataset.lvl === st.lvl));
    $("repeats").setAttribute("aria-pressed", String(save.repeats));
    // board
    const curRow = st.done ? -1 : st.guesses.length;
    let h = "";
    for (let r = 0; r < st.rows; r++) {
      const G = st.guesses[r], isCur = r === curRow;
      const cells = G ? G.g : isCur ? st.cur : Array(st.slots).fill(null);
      const next = isCur ? nextSlot() : -1;
      let slots = "";
      for (let j = 0; j < st.slots; j++) {
        const k = cells[j];
        const pop = isCur && j === popSlot ? " pop" : "";
        const label = k ? T.NAMES[k] : "empty";
        slots += isCur
          ? `<button class="slot${j === next ? " next" : ""}" data-slot="${j}" aria-label="Spot ${j + 1}: ${label}">${CUP}${k ? `<span class="tr${pop}">${T.svg(k, { face: true })}</span>` : ""}${CUPF}</button>`
          : `<div class="slot" aria-label="${label}">${CUP}${k ? `<span class="tr">${T.svg(k, { face: true })}</span>` : ""}${CUPF}</div>`;
      }
      const clue = G ? `<div class="clues${st.slots > 4 ? " five" : ""}${r === fresh ? " fresh" : ""}" aria-label="${G.e} right spot, ${G.n} right flavour wrong spot">${clueSvg(G.e, G.n, st.slots, r === fresh)}</div>` : `<div class="clues${st.slots > 4 ? " five" : ""}"></div>`;
      h += `<div class="row${isCur ? " cur" : ""}" role="row"><span class="n">${r + 1}</span><div class="slots">${slots}</div>${clue}</div>`;
    }
    $("board").innerHTML = h;
    // tray
    const used = new Set(st.repeats ? [] : st.cur.filter(Boolean));
    $("tray").classList.toggle("wide", st.flavours.length > 7);
    $("tray").style.setProperty("--n", st.flavours.length);   // the chocolates are drawn as big as the tray's width lets them be
    $("tray").innerHTML = st.flavours.map((k, i) =>
      `<button class="pick${used.has(k) ? " used" : ""}" data-k="${k}" aria-label="${T.NAMES[k]} (key ${i + 1})" title="${T.NAMES[k]}">${CUP}${T.svg(k, { face: true })}${CUPF}</button>`).join("");
    $("secret").innerHTML = secretSvg(st.done);
    const full = st.cur.every(Boolean);
    const serve = $("serve");
    serve.textContent = st.done ? "Next customer" : "Serve this box";
    serve.disabled = !st.done && !full;
    $("undo").disabled = st.done || !st.cur.some(Boolean);
  }
  function nextSlot() {
    if (st.sel != null && !st.cur[st.sel]) return st.sel;
    const i = st.cur.indexOf(null);
    return i;
  }

  // ---------- speech ----------
  function say(t) { const b = $("say"); b.textContent = t; }
  function drawHost() {
    const c = CUSTOMERS.find((x) => x.id === st.cust) || CUSTOMERS[0];
    const img = $("host").querySelector("img");
    dress(img, c, null);
    $("host").setAttribute("aria-label", c.name);
  }
  // a customer's picture, or their closet outfit if they have one saved (js/visitors.js). The outfit drawing has the
  // picture's own frame inside it, plus room for a hat; that frame is kept at the size the picture would be, in the
  // same place, and the extra reaches past it. tall: the picture's set height (the card), or null for the counter,
  // where the picture fits inside the host's max height and width.
  function dress(img, c, tall) {
    if (c.cid) {
      const W = VISITORS.whole(c.cid);
      if (W && img.getAttribute("src") !== W.src) img.setAttribute("src", W.src);
      img.style.width = img.style.maxWidth = img.style.maxHeight = img.style.left = img.style.position = "";
      img.style.height = tall ? tall + "px" : "";
      return;
    }
    const L = VISITORS.look(c.id, c.name), src = L ? L.src : VISITORS.pic(c.id);
    if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    img.style.width = img.style.height = img.style.maxWidth = img.style.maxHeight = img.style.left = img.style.position = "";
    if (!L) return;
    const cs = getComputedStyle(img);
    const fh = tall || Math.min(parseFloat(cs.maxHeight), parseFloat(cs.maxWidth) / L.ar), fw = fh * L.ar;
    const w = fw / L.fw, h = fh / L.fh;
    Object.assign(img.style, { width: w.toFixed(1) + "px", height: h.toFixed(1) + "px", maxWidth: "none", maxHeight: "none",
      position: "relative", left: (-(L.fx + L.fw / 2 - 0.5) * w).toFixed(1) + "px" });
  }
  VISITORS.ready.then(() => { try { drawHost(); } catch (e) { /* not started yet: render() dresses them */ } });
  // a saved game with a friend from the closet's list: draw them (and say their name) once the list is here
  castIn.then(() => { try { if (CUSTOMERS.some((c) => c.cid && c.id === st.cust)) {
    drawHost(); render();
    const b = $("say"), was = CUSTOMERS[0].name;   // the hello was said with a stand-in's name
    b.textContent = b.textContent.replace(`I'm ${was}!`, `I'm ${custName()}!`).replace(`It's ${was}`, `It's ${custName()}`);
  } } catch (e) { /* not started yet */ } });
  addEventListener("resize", () => { if ($("host").querySelector("img").style.width) drawHost(); });
  // our regulars: the favourites pinned on the closet's Photo wall, on a string under the buttons. It only takes
  // spare height: if the board needs it (a short phone), the string stays away rather than squeeze the board.
  const regs = $("regulars");
  const roomForRegs = () => { if (!regs.dataset.h) return; regs.hidden = false; regs.style.height = regs.dataset.h; if (regs.clientHeight < parseFloat(regs.dataset.h) - 1) regs.hidden = true; };
  regs.addEventListener("regulars", () => { regs.dataset.h = regs.style.height; roomForRegs(); });
  addEventListener("resize", roomForRegs);
  VISITORS.regulars(regs, CUSTOMERS);
  function hop() { const h = $("host"); h.classList.remove("hop"); void h.offsetWidth; h.classList.add("hop"); }

  // ---------- play ----------
  function pick(k) {
    if (st.done) return;
    // a grayed-out flavour (already in the row): tapping it again takes it back out (Jaime)
    if (!st.repeats && st.cur.includes(k)) { const j = st.cur.indexOf(k); st.cur[j] = null; st.sel = j; S.sfx.remove(); S.buzz("select"); persist(); render(); return; }
    const j = nextSlot();
    if (j < 0) { S.sfx.nope(); say("This row is full. Serve it, or tap one to take it out."); return; }
    st.cur[j] = k; st.sel = null;
    S.sfx.place(); S.buzz("light");   // a chocolate goes down: a tap you can feel
    persist(); render(-1, j);
  }
  function takeOut(j) {
    if (st.done) return;
    if (st.cur[j]) { st.cur[j] = null; S.sfx.remove(); S.buzz("select"); }
    else S.sfx.tap();
    st.sel = j;
    persist(); render();
  }
  function undo() {
    if (st.done) return;
    // take out the last filled spot (rightmost)
    for (let j = st.slots - 1; j >= 0; j--) if (st.cur[j]) { st.cur[j] = null; st.sel = j; S.sfx.remove(); S.buzz("light"); break; }
    persist(); render();
  }
  function serve() {
    if (st.done) { if (cardDue === st) return; newGame(); return; }   // a quick second tap on the winning Serve waits for the card
    if (!st.cur.every(Boolean)) return;
    const g = st.cur.slice(), { e, n } = score(g, st.secret);
    st.guesses.push({ g, e, n });
    st.cur = Array(st.slots).fill(null); st.sel = 0;
    S.sfx.serve(); S.buzz("light");   // the box lid taps
    if (e + n) S.sfx.clues(e, n);
    if (e === st.slots) { st.done = true; st.won = true; save.wins[st.lvl] = (save.wins[st.lvl] || 0) + 1; }
    else if (st.guesses.length >= st.rows) { st.done = true; st.won = false; }
    if (st.done) {   // the clock stops; an exactly-right box may be this kind's new best
      st.t = clock.stop();
      winPrev = null;
      if (st.won) { const k = kindKey(st); winPrev = save.bestTimes[k] || null; if (!(save.bestTimes[k] <= st.t)) save.bestTimes[k] = Math.max(1, st.t); clock.best = save.bestTimes[k]; }
    }
    persist();
    render(st.guesses.length - 1);
    if (!st.won && e + n) { S.buzz("select", 0.22); if (e + n > 2) S.buzz("select", 0.22 + (e + n - 1) * 0.12); }   // the first and last clue star
    if (st.won) return celebrate();
    if (st.done) return reveal();
    hop();
    say(talk(e, n, st.rows - st.guesses.length));
  }
  function talk(e, n, left) {
    // short lines: the bubble has room for about three
    const S_ = st.slots;
    let t;
    if (e + n === 0) t = "None of those are in my box! Cross them all off.";
    else if (e + n === S_ && e === 0) t = "All the right flavours, all in the wrong spots!";
    else if (e + n === S_) t = "All the right flavours! Now just the order.";
    else if (e === 0) t = `${n} ${n === 1 ? "is" : "are"} in my box, but in other spots.`;
    else if (n === 0) t = `${e} spot on. The rest aren't in my box.`;
    else t = `${e} spot on, and ${n} more somewhere else.`;
    // the first few times, the customer spells out that stars are a count, not a position
    if (e + n > 0 && e + n < S_ && (save.told || 0) < 3) { t += " Which? Not telling!"; save.told = (save.told || 0) + 1; persist(); }
    else if (left === 1) t += " Last try!";
    return t;
  }
  function reveal() {
    S.sfx.reveal();
    say("Here's what I picked. So close! Shall we try another box?");
    showCard(false);
  }

  // ---------- win: the customer throws chocolates everywhere ----------
  let cardDue = null;   // the box whose win card is on its way
  let winPrev = null;   // this kind's best time before the win just made (the card's "New best time!" line)
  function celebrate() {
    hop();
    say(`That's exactly my box. Hooray!`);
    S.sfx.win();
    if (!reduced.matches) rain();
    // the card waits a moment for the rain; a new box or another tab in that moment means no card (it was for the old box)
    const was = st; cardDue = st;
    setTimeout(() => { if (cardDue === was) cardDue = null; if (st === was) showCard(true); }, reduced.matches ? 200 : 700);
    setTimeout(() => { if (st === was) S.buzz("success"); }, 1900);   // once the jingle and the rain have settled
  }
  let rainRun = 0;
  function rain() {
    const box = $("rain"); box.innerHTML = "";
    const W = innerWidth, H = innerHeight, run = ++rainRun;
    const kinds = st.flavours.concat(st.secret, st.secret);   // more of the box's own flavours
    const bits = [];
    const add = (x, y, vx, vy, delay) => {
      const s = 30 + Math.random() * 26, el = document.createElement("div");
      el.className = "c"; el.style.width = el.style.height = s + "px";
      el.innerHTML = T.svg(kinds[rnd(kinds.length)], { face: Math.random() < 0.5 });
      el.style.visibility = "hidden";
      box.appendChild(el);
      bits.push({ el, x, y, vx, vy, r: Math.random() * 360, vr: (Math.random() - 0.5) * 540, s, delay });
    };
    // two big handfuls thrown up from the bottom (where the customer stands), then a pour from the top
    const HAND = 0.35;   // the second handful follows the first by this much
    for (let i = 0; i < 46; i++) add(W / 2 - 20 + (Math.random() - 0.5) * 60, H - 120, (Math.random() - 0.5) * W * 1.5, -(H * (0.95 + Math.random() * 0.6)), (i % 2) * HAND + Math.random() * 0.12);
    S.buzz("light", HAND);   // the second handful goes up (the first one has the jingle's opening buzz)
    for (let i = 0; i < 44; i++) add(Math.random() * W, -60 - Math.random() * 40, (Math.random() - 0.5) * 80, 60 + Math.random() * 160, 0.6 + Math.random() * 1.4);
    const g = H * 1.7, t0 = performance.now();
    function step(now) {
      if (run !== rainRun) return;
      const t = (now - t0) / 1000;
      let alive = 0;
      for (const b of bits) {
        const tt = t - b.delay;
        if (tt < 0) { alive++; continue; }
        const x = b.x + b.vx * tt, y = b.y + b.vy * tt + 0.5 * g * tt * tt;
        if (y > H + 80) { if (b.el.parentNode) b.el.remove(); continue; }
        alive++;
        b.el.style.visibility = "visible";
        b.el.style.transform = `translate(${x}px, ${y}px) rotate(${b.r + b.vr * tt}deg)`;
      }
      if (alive && t < 8) requestAnimationFrame(step); else box.innerHTML = "";
    }
    requestAnimationFrame(step);
  }
  function stopRain() { rainRun++; $("rain").innerHTML = ""; }

  function showCard(won) {
    const c = CUSTOMERS.find((x) => x.id === st.cust) || CUSTOMERS[0];
    $("c-art").innerHTML = `<img alt="${c.name}">`;
    dress($("c-art").querySelector("img"), c, 104);
    const n = st.guesses.length;
    $("c-title").textContent = won ? `Exactly right!` : `Here's the box`;
    $("c-msg").textContent = won
      ? `${c.name} got the perfect box. Lovely sleuthing!`
      : `${c.name} picked these. Every box is a new puzzle!`;
    $("c-box").innerHTML = st.secret.map((k) => T.svg(k, { face: true })).join("");
    HOUSE_CLOCK.bestLine($("c-best"), won ? st.t : null, won ? winPrev : null);   // the house "New best time!" line, only on a real new best
    $("admire").textContent = won ? "Admire it" : "See my rows";
    $("card").hidden = false;
  }
  function hideCard() { $("card").hidden = true; }

  // ---------- wiring ----------
  $("tray").addEventListener("click", (e) => { if (dragged()) return; const b = e.target.closest(".pick"); if (b) pick(b.dataset.k); });
  $("board").addEventListener("click", (e) => { if (dragged()) return; const b = e.target.closest("button.slot"); if (b) takeOut(+b.dataset.slot); });

  // ---------- dragging (Jaime): tray to any spot, or spot to spot to swap; off the row takes it out ----------
  // Taps still work as before. A drag starts once the finger moves a few pixels.
  let drag = null, justDragged = 0;
  const dragged = () => Date.now() - justDragged < 350;
  function dropOn(k, from, to) {   // from: a spot number, or -1 for the tray; to: a spot number, or -1 for off the row
    if (from >= 0 && to === from) return;
    if (to < 0) { if (from >= 0) { st.cur[from] = null; st.sel = from; S.sfx.remove(); S.buzz("select"); persist(); render(); } return; }
    if (from >= 0) { const there = st.cur[to]; st.cur[to] = k; st.cur[from] = there; }   // swap (or move to an empty spot)
    else {
      const was = st.repeats ? -1 : st.cur.indexOf(k);
      if (was >= 0) st.cur[was] = st.cur[to];   // that flavour was already in the row: the two trade places
      st.cur[to] = k;
    }
    st.sel = null;
    S.sfx.place(); S.buzz("light");   // a chocolate goes down: a tap you can feel
    persist(); render(-1, to);
  }
  function startDrag(e) {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    if (st.done || e.button > 0) return;
    const pickEl = e.target.closest(".pick"), slotEl = e.target.closest(".row.cur button.slot");
    let k, from;
    if (pickEl) { k = pickEl.dataset.k; from = -1; }
    else if (slotEl && st.cur[+slotEl.dataset.slot]) { from = +slotEl.dataset.slot; k = st.cur[from]; }
    else return;
    drag = { k, from, x: e.clientX, y: e.clientY, id: e.pointerId, on: false, ghost: null, src: pickEl || slotEl };
  }
  function overSpot(x, y) {
    const el = document.elementFromPoint(x, y), s = el && el.closest(".row.cur button.slot");
    return s ? +s.dataset.slot : -1;
  }
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.on) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) return;
      drag.on = true;
      const g = document.createElement("div");
      g.className = "drag-ghost"; g.innerHTML = T.svg(drag.k, { face: true });
      document.body.appendChild(g); drag.ghost = g;
      if (drag.from >= 0) drag.src.classList.add("lifted");
      S.sfx.tap();
    }
    drag.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    const to = overSpot(e.clientX, e.clientY);
    document.querySelectorAll(".row.cur button.slot").forEach((b) => b.classList.toggle("over", +b.dataset.slot === to));
    e.preventDefault();
  }, { passive: false });
  function endDrag(e, cancel) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.on) return;
    justDragged = Date.now();
    d.ghost.remove(); d.src.classList.remove("lifted");
    document.querySelectorAll(".row.cur button.slot.over").forEach((b) => b.classList.remove("over"));
    if (cancel) return;
    const to = overSpot(e.clientX, e.clientY);
    if (to < 0 && d.from < 0) return;   // a tray chocolate dropped nowhere: nothing happens
    dropOn(d.k, d.from, to);
  }
  $("tray").addEventListener("pointerdown", startDrag);
  $("board").addEventListener("pointerdown", startDrag);
  addEventListener("pointerup", (e) => endDrag(e, false));
  addEventListener("pointercancel", (e) => endDrag(e, true));
  function dropStale() { if (drag) endDrag({ pointerId: drag.id }, true); }   // the chocolate goes back where it came from
  // safety net: some phones (in the app) now and then never say the finger lifted, and the chocolate stayed floating in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  $("undo").addEventListener("click", undo);
  $("serve").addEventListener("click", serve);
  $("again").addEventListener("click", () => { hideCard(); stopRain(); newGame(); });
  $("admire").addEventListener("click", () => { hideCard(); });
  $("card").addEventListener("click", (e) => { if (e.target.id === "card") hideCard(); });
  document.querySelectorAll(".tab[data-lvl]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.lvl === st.lvl) return;
    S.sfx.tap(); save.lvl = b.dataset.lvl; persist(); hideCard(); stopRain();
    const g = save.games[save.lvl];
    if (okGame(g, save.lvl)) { st = g; S.stopWin(); render(); clockBox(); say(`Hi again! It's ${custName()}. Still guessing my ${LEVELS[st.lvl].name}?`); }
    else newGame();
  }));
  // New: the next customer; a box with chocolates served or in the row asks first (house rule)
  const underWay = () => st && !st.done && (st.guesses.length > 0 || st.cur.some(Boolean));
  $("new").addEventListener("click", () => {
    if (cardDue === st) return;
    if (underWay()) { $("ask").hidden = false; $("ask-no").focus({ preventScroll: true }); }
    else { hideCard(); stopRain(); newGame(); }
  });
  $("ask-no").addEventListener("click", () => { $("ask").hidden = true; });
  $("ask-yes").addEventListener("click", () => { $("ask").hidden = true; hideCard(); stopRain(); newGame(); });
  $("ask").addEventListener("click", (e) => { if (e.target.id === "ask") $("ask").hidden = true; });
  $("repeats").addEventListener("click", () => {
    save.repeats = !save.repeats; persist(); S.sfx.tap();
    const fresh = !st.guesses.length && !st.cur.some(Boolean);
    if (fresh || st.done) newGame();
    else { render(); say(save.repeats ? "Repeats on: from the next customer, a flavour can show up more than once." : "Repeats off: from the next customer, every chocolate is different."); }
  });
  const TIPS = [
    "Psst: a row with no stars at all is great news. Those flavours are out!",
    "Psst: gold is a right flavour, right spot. Chocolate is right flavour, wrong spot.",
    "Psst: try moving just one chocolate at a time to see which star changes.",
    "Psst: tap a chocolate in your row to take it back out.",
    "Psst: drag a chocolate onto any spot, or drag two in your row to swap them.",
  ];
  let tipI = 0;
  $("host").addEventListener("click", () => { hop(); say(TIPS[tipI++ % TIPS.length]); });

  // sound button
  const soundBtn = $("sound");
  const drawSound = () => { soundBtn.innerHTML = HOUSE_ICONS.svg(S.isOn() ? "sound" : "sound-off"); };
  soundBtn.addEventListener("click", () => { S.setOn(!S.isOn()); drawSound(); if (S.isOn()) S.sfx.tap(); });
  drawSound();
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => S.sfx.tap());

  // keyboard: 1-8 pick, Backspace undo, Enter serve
  document.addEventListener("keydown", (e) => {
    if ($("how").open) return;
    if (!$("ask").hidden) { if (e.key === "Escape") $("ask").hidden = true; return; }
    if (/^[1-9]$/.test(e.key)) { const k = st.flavours[+e.key - 1]; if (k) pick(k); }
    else if (e.key === "Backspace") undo();
    else if (e.key === "Enter" && !e.target.closest("button")) serve();
  });

  // how to play
  const how = $("how");
  $("how-key").innerHTML =
    `<div><svg viewBox="0 0 20 20">${star(10, 10.4, GOLD, 7.2)}</svg>Gold star: a right flavour in the right spot</div>` +
    `<div><svg viewBox="0 0 20 20">${star(10, 10.4, CHOC, 7.2)}</svg>Chocolate star: a right flavour in the wrong spot</div>`;
  $("how-flavours").innerHTML = T.KINDS.map((k) => `<span>${T.svg(k, { face: true })}${T.NAMES[k]}</span>`).join("");
  const openHow = () => { if (how.showModal) how.showModal(); else how.setAttribute("open", ""); how.scrollTop = 0; };
  $("help").addEventListener("click", openHow);
  const closeHow = () => { how.close ? how.close() : how.removeAttribute("open"); save.seenHow = true; persist(); };
  $("how-ok").addEventListener("click", closeHow);
  HOUSE_CLOCK.mountSwitch(how, $("how-ok"));   // "Show the clock", one switch for the whole arcade
  how.addEventListener("click", (e) => { if (!e.target.closest("a")) closeHow(); });   // a tap anywhere closes it, the card or around it (Jaime, 2026-12-23); the sounds link still opens
  how.addEventListener("cancel", () => { save.seenHow = true; persist(); });   // Escape

  // the little legend under the board, and the cherry ornament on the title plate
  $("legend").innerHTML = `<span><svg viewBox="1 1 18 18">${star(10, 10, GOLD, 6.4)}</svg>right spot</span><span><svg viewBox="1 1 18 18">${star(10, 10, CHOC, 6.4)}</svg>wrong spot</span><span class="any">stars in any order</span>`;
  // How to play: an example row (caramel, rose, coffee, coconut against a box of coffee, caramel, pistachio, mint)
  $("how-eg").innerHTML = ["caramel", "rose", "coffee", "coconut"].map((k) => `<span class="tr">${T.svg(k, { face: true })}</span>`).join("") +
    `<div class="clues">${clueSvg(1, 1, 4, false)}</div>`;
  $("orn").innerHTML = T.svg("cherry");

  // start: continue a half-finished box, or a new one
  const g = save.games[save.lvl];
  if (okGame(g, save.lvl)) {
    st = g; render(); clockBox();
    say(g.guesses.length || g.cur.some(Boolean) ? `Welcome back! It's ${custName()}, still waiting for my box.` : hello());
  } else newGame();
  if (!save.seenHow) openHow();
  // the shop's chair rail (phone glow-up G1, 2026-12-31): the cocoa wainscot starts just under the counter's shelf
  const dado = () => { const c = document.querySelector(".counter"); if (c) document.documentElement.style.setProperty("--dado", Math.round(c.getBoundingClientRect().bottom + 2) + "px"); };
  dado(); addEventListener("resize", dado); if (document.fonts && document.fonts.ready) document.fonts.ready.then(dado);
  // tests and the smoke robot: serve the right box for the current customer (the win, the rain and the card)
  window.__sleuth = { demoWin() { if (how.open) closeHow(); if (st.done) newGame(); st.cur = st.secret.slice(); serve(); return 1; } };
})();
