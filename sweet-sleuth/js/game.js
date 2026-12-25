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
  for (const k of ["games", "wins"]) if (!save[k] || typeof save[k] !== "object") save[k] = {};
  // a saved box we can carry on with: everything the board needs is there and the right size
  const okGame = (g, lvl) => g && typeof g === "object" && !g.done && g.lvl === lvl && LEVELS[lvl].slots === g.slots &&
    Array.isArray(g.flavours) && g.flavours.every((k) => T.KINDS.includes(k)) &&
    Array.isArray(g.secret) && g.secret.length === g.slots && g.secret.every((k) => g.flavours.includes(k)) &&
    Array.isArray(g.cur) && g.cur.length === g.slots && Array.isArray(g.guesses) && g.guesses.every((G) => G && Array.isArray(G.g)) &&
    Number.isInteger(g.rows) && g.guesses.length < g.rows;
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  let st = null;   // the current game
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
    render();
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
  function star(x, y, fill, r, cls = "") {
    let d = "";
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; d += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }
    return `<path class="${cls}" d="${d}Z" fill="${fill}" stroke="${O}" stroke-width="1.5" stroke-linejoin="round"/>`;
  }
  function clueSvg(e, n, slots, fresh) {
    const w = 6 + slots * 16;
    let s = `<svg viewBox="0 0 ${w} 22"><rect x="1" y="1" width="${w - 2}" height="20" rx="10" fill="#fffaf3" stroke="${O}" stroke-width="2"/>`;
    for (let i = 0; i < slots; i++) {
      const x = 11 + i * 16, y = 11.4, delay = fresh ? ` style="animation-delay:${i * 90}ms"` : "";
      if (i < e + n) s += star(x, y, i < e ? GOLD : CHOC, 6.4, "s").replace("<path ", `<path${delay} `);
      else s += `<circle cx="${x}" cy="${y - 0.4}" r="2.4" fill="#e2cfae"/>`;
    }
    return s + "</svg>";
  }
  function doily() {
    let d = "";
    for (let i = 0; i <= 96; i++) { const t = (i / 96) * Math.PI * 2, r = 1 + 0.075 * Math.abs(Math.cos(t * 9)); d += (i ? "L" : "M") + (23 + Math.cos(t) * 20.5 * r).toFixed(1) + " " + (8.5 + Math.sin(t) * 7.4 * r).toFixed(1); }
    return `<svg class="doily" viewBox="0 0 46 17" preserveAspectRatio="none"><path d="${d}Z" fill="#fffaf3" stroke="${O}" stroke-width="1.6" vector-effect="non-scaling-stroke"/><ellipse cx="23" cy="8.5" rx="13" ry="4.3" fill="none" stroke="#e8d9bd" stroke-width="1.2" stroke-dasharray="2 2.2" vector-effect="non-scaling-stroke"/></svg>`;
  }
  const DOILY = doily();

  function secretSvg(open) {
    const lid = "#d9a066", rb = "#e0574b";
    if (open) {
      const n = st.slots, w = 116, cw = (w - 8) / n;
      let s = `<svg viewBox="0 0 120 60" width="120" height="60"><rect x="2" y="12" width="116" height="44" rx="8" fill="${lid}" stroke="${O}" stroke-width="2.5"/>`;
      st.secret.forEach((k, i) => { s += `<g transform="translate(${6 + i * cw + (cw - 32) / 2} 16) scale(${32 / 60})">${T.inner(k, true)}</g>`; });
      return s + "</svg>";
    }
    return `<svg viewBox="0 0 120 60" width="120" height="60"><rect x="4" y="14" width="112" height="42" rx="8" fill="${lid}" stroke="${O}" stroke-width="2.5"/>` +
      `<rect x="54" y="14" width="12" height="42" fill="${rb}" stroke="${O}" stroke-width="2"/>` +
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
          ? `<button class="slot${j === next ? " next" : ""}" data-slot="${j}" aria-label="Spot ${j + 1}: ${label}">${DOILY}${k ? `<span class="tr${pop}">${T.svg(k, { face: true })}</span>` : ""}</button>`
          : `<div class="slot" aria-label="${label}">${DOILY}${k ? `<span class="tr">${T.svg(k, { face: true })}</span>` : ""}</div>`;
      }
      const clue = G ? `<div class="clues${st.slots > 4 ? " five" : ""}${r === fresh ? " fresh" : ""}" aria-label="${G.e} right spot, ${G.n} right flavour wrong spot">${clueSvg(G.e, G.n, st.slots, r === fresh)}</div>` : `<div class="clues${st.slots > 4 ? " five" : ""}"></div>`;
      h += `<div class="row${isCur ? " cur" : ""}" role="row"><span class="n">${r + 1}</span><div class="slots">${slots}</div>${clue}</div>`;
    }
    $("board").innerHTML = h;
    // tray
    const used = new Set(st.repeats ? [] : st.cur.filter(Boolean));
    $("tray").classList.toggle("wide", st.flavours.length > 7);
    $("tray").innerHTML = st.flavours.map((k, i) =>
      `<button class="pick${used.has(k) ? " used" : ""}" data-k="${k}" aria-label="${T.NAMES[k]} (key ${i + 1})" title="${T.NAMES[k]}">${T.svg(k, { face: true })}</button>`).join("");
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
    const L = VISITORS.look(c.id, c.name), src = L ? L.src : `img/friends/${c.id}.png`;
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
  function celebrate() {
    hop();
    say(`You got it in ${st.guesses.length}! That's exactly my box. Hooray!`);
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
      ? `${c.name} got the perfect box, and you only needed ${n} ${n === 1 ? "try" : "tries"}.`
      : `${c.name} picked these. Every box is a new puzzle!`;
    $("c-box").innerHTML = st.secret.map((k) => T.svg(k, { face: true })).join("");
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
    if (okGame(g, save.lvl)) { st = g; S.stopWin(); render(); say(`Hi again! It's ${custName()}. Still guessing my ${LEVELS[st.lvl].name}?`); }
    else newGame();
  }));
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
    if (/^[1-9]$/.test(e.key)) { const k = st.flavours[+e.key - 1]; if (k) pick(k); }
    else if (e.key === "Backspace") undo();
    else if (e.key === "Enter" && !e.target.closest("button")) serve();
  });

  // how to play
  const how = $("how");
  $("how-key").innerHTML =
    `<div><svg viewBox="0 0 20 20">${star(10, 10.5, GOLD, 8.5)}</svg>Gold star: a right flavour in the right spot</div>` +
    `<div><svg viewBox="0 0 20 20">${star(10, 10.5, CHOC, 8.5)}</svg>Chocolate star: a right flavour in the wrong spot</div>`;
  $("how-flavours").innerHTML = T.KINDS.map((k) => `<span>${T.svg(k, { face: true })}${T.NAMES[k]}</span>`).join("");
  const openHow = () => { if (how.showModal) how.showModal(); else how.setAttribute("open", ""); how.scrollTop = 0; };
  $("help").addEventListener("click", openHow);
  const closeHow = () => { how.close ? how.close() : how.removeAttribute("open"); save.seenHow = true; persist(); };
  $("how-ok").addEventListener("click", closeHow);
  how.addEventListener("click", (e) => { if (!e.target.closest("a")) closeHow(); });   // a tap anywhere closes it, the card or around it (Jaime, 2026-12-23); the sounds link still opens
  how.addEventListener("cancel", () => { save.seenHow = true; persist(); });   // Escape

  // the little legend under the board, and the cherry ornament on the title plate
  $("legend").innerHTML = `<span><svg viewBox="2 2 16 16">${star(10, 10, GOLD, 7)}</svg>right spot</span><span><svg viewBox="2 2 16 16">${star(10, 10, CHOC, 7)}</svg>wrong spot</span><span class="any">stars in any order</span>`;
  // How to play: an example row (caramel, rose, coffee, coconut against a box of coffee, caramel, pistachio, mint)
  $("how-eg").innerHTML = ["caramel", "rose", "coffee", "coconut"].map((k) => `<span class="tr">${T.svg(k, { face: true })}</span>`).join("") +
    `<div class="clues">${clueSvg(1, 1, 4, false)}</div>`;
  $("orn").innerHTML = T.svg("cherry");

  // start: continue a half-finished box, or a new one
  const g = save.games[save.lvl];
  if (okGame(g, save.lvl)) {
    st = g; render();
    say(g.guesses.length || g.cur.some(Boolean) ? `Welcome back! It's ${custName()}, still waiting for my box.` : hello());
  } else newGame();
  if (!save.seenHow) openHow();
})();
