/* Cozy Arcade rooms: the page (room.html?b=<id>). Draws the chosen room, the customise buttons and the picker sheet.
 * The rooms themselves live in room-<id>.js files; the shared helpers in rooms.js. Nothing here is room-specific. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, $ = (id) => document.getElementById(id);
  const want = (new URLSearchParams(location.search).get("b") || "").toLowerCase();
  const room = R.get(want) || R.get(R.ids()[0]);
  // an activity (room.html?b=<room>&act=<id>): its own screen, Back goes to the room
  const actWant = (new URLSearchParams(location.search).get("act") || "").toLowerCase();
  const act = room.activities.find((a) => a.id === actWant) || null;
  const roomUrl = `room.html?b=${encodeURIComponent(room.id)}`, actUrl = (id) => `${roomUrl}&act=${encodeURIComponent(id)}`;
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let open = null, hop = null, lastFocus = null;
  // groups of slots (optional): tabs over the buttons, so a room with many slots stays tidy
  const groups = Array.isArray(room.groups) && room.groups.length ? room.groups : null;
  let group = groups ? groups[0].id : null;
  const groupOf = (slotId) => (groups ? (groups.find((g) => g.slots.includes(slotId)) || groups[0]).id : null);

  const api = (extra) => Object.assign({ pick: (slotId) => { const s = room.slots.find((x) => x.id === slotId); return s ? R.pickOf(room, s) : null; },
    uid: R.uid, plush: R.plush, cast: R.cast, wall: R.wall, floor: R.floor, shelf: R.shelf, spot: R.spot, found: R.found, reduced, INK: R.INK, C: R.C, S: R.S }, extra || {});

  // draw(): the scene and the buttons. A tab only redraws the buttons (drawChips); a pick redraws the scene too, and
  // its running animations carry on where they were (keepTime), so nothing snaps back to the start (Jaime).
  function draw() { drawScene(); drawChips(); }
  const T0 = performance.now();
  function keepTime() {
    const ms = performance.now() - T0, sv = $("rm-scene").querySelector("svg");
    if (sv && sv.setCurrentTime) { try { sv.setCurrentTime(ms / 1000); } catch (e) { /* no SMIL clock */ } }
    if ($("rm-scene").getAnimations) $("rm-scene").getAnimations({ subtree: true }).forEach((a) => {
      if (a.animationName === "rm-hop") return;   // the picked thing's hop starts now
      try { a.currentTime = ms; } catch (e) { /* leave it */ }
    });
  }
  function drawScene() {
    const [w, h] = room.view || [390, 600];
    $("rm-scene").style.setProperty("--ar", (w / h).toFixed(4));
    $("rm-scene").innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${room.title}">${room.draw(api())}</svg>`;
    // a tap on a thing: one that talks (data-say) says a line, with a "Change" pill when it is a slot too; otherwise a
    // slot opens its picker. The innermost marked part wins.
    $("rm-scene").querySelectorAll("[data-slot],[data-say],[data-act]").forEach((el) => { el.style.cursor = "pointer"; });
    // the activities' pills, on the scene
    room.activities.forEach((a) => {
      const pin = a.pin || { x: 3, y: 96 }, el = document.createElement("a");
      el.className = "rm-actpin"; el.href = actUrl(a.id); el.dataset.x = pin.x; el.dataset.y = pin.y;
      el.innerHTML = `<span class="rm-actpin-ic" aria-hidden="true">${a.icon || ""}</span><b>${typeof a.label === "function" ? a.label(api()) : a.label}</b>`;
      $("rm-scene").appendChild(el);
    });
    if (talking && !document.contains(talking.anchor)) hush();
    if (hop) {
      $("rm-scene").querySelectorAll(`[data-hop="${hop}"]`).forEach((el) => { if (!reduced) el.classList.add("rm-hop"); });
      hop = null;
    }
    keepTime();
    placePins();
    if (open) keepInSight();   // a new pick may be bigger or smaller
    rainNow();
  }
  // a rainy pick (room.rain(api), e.g. the Book Nook's Rainy Day window) plays a soft rain under the music
  function rainNow() {
    if (!window.ROOM_MUSIC || !window.ROOM_MUSIC.rain) return;
    let on = false; try { on = typeof room.rain === "function" && !!room.rain(api()); } catch (e) { /* no rain */ }
    window.ROOM_MUSIC.rain(on);
  }
  function drawChips() {
    // the group tabs (when the room has groups), then the customise buttons of the open group, one per slot, each
    // with the current pick's little picture
    $("rm-tabs").hidden = !groups;
    if (groups) {
      $("rm-tabs").innerHTML = groups.map((g) => `<button type="button" class="rm-tab${g.id === group ? " on" : ""}" data-group="${g.id}" aria-pressed="${g.id === group}">${g.label}</button>`).join("");
      $("rm-tabs").querySelectorAll("[data-group]").forEach((b) => b.addEventListener("click", () => { if (group !== b.getAttribute("data-group")) { group = b.getAttribute("data-group"); drawChips(); $("rm-chips").scrollLeft = 0; $("rm-chips").scrollTop = 0; } }));
    }
    const shown = (groups ? room.slots.filter((s) => (groups.find((g) => g.id === group) || groups[0]).slots.includes(s.id)) : room.slots).filter((s) => !s.hidden);
    $("rm-chips").innerHTML = shown.map((s) => {
      const o = R.pickOf(room, s);
      // just the slot's name beside its picture (Jaime: the current pick's name under it was not needed)
      return `<button type="button" class="rm-chip" data-open="${s.id}" aria-label="${s.label}: ${o.name}"><span class="rm-chip-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${s.tile(o, api())}</svg></span>` +
        `<span class="rm-chip-t"><b>${s.label}</b></span></button>`;
    }).join("");
    $("rm-chips").querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openPicker(b.getAttribute("data-open"))));
    fitChips();
    // the pills last: the tabs and buttons above change how big the scene can be (--below), so place them on its final size
    placePins();
  }

  // the buttons' names: at most two lines, never cut off or spilling out. Where a name will not fit its button (the
  // three-across grid on a tall phone), every name steps down together, a half pixel at a time, to 11 px at the least.
  function fitChips() {
    const bs = [...$("rm-chips").querySelectorAll(".rm-chip-t b")];
    if (!bs.length) return;
    let fs = 14;
    const set = () => bs.forEach((b) => { b.style.fontSize = fs + "px"; });
    const bad = () => bs.some((b) => b.scrollWidth > b.clientWidth + 0.5 || b.getBoundingClientRect().height > fs * 1.15 * 2 + 1);
    set();
    while (fs > 11 && bad()) { fs -= 0.5; set(); }
  }

  // pins sit on the scene's picture (which may be narrower than its box): pin x, y are percent of the picture. The pill
  // hangs up from its point; it is kept inside the picture's frame, its hard shadow clear of the bottom edge (and so of
  // the tabs and buttons under the scene).
  function placePins() {
    const sv = $("rm-scene").querySelector("svg"); if (!sv) return;
    // measured in the scene's own pixels, so a scene lifted and shrunk for an open picker (lift) places them the same
    const b0 = $("rm-scene").getBoundingClientRect(), r0 = sv.getBoundingClientRect(), k = b0.width / ($("rm-scene").offsetWidth || b0.width) || 1;
    const r = { left: (r0.left - b0.left) / k, top: (r0.top - b0.top) / k, width: r0.width / k, height: r0.height / k };
    r.right = r.left + r.width; r.bottom = r.top + r.height;
    $("rm-scene").querySelectorAll(".rm-actpin").forEach((el) => {
      const w = el.offsetWidth || 0, h = el.offsetHeight || 44;
      const x = Math.max(r.left + 10, Math.min(r.right - 10 - w, r.left + r.width * el.dataset.x / 100));
      const y = Math.max(r.top + h + 12, Math.min(r.bottom - 15, r.top + r.height * el.dataset.y / 100));
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.visibility = open ? "hidden" : "";   // the activities' pills step aside while a picker is open (they sat on the picks)
    });
  }

  // ---------- the picker keeps its pick in sight ----------
  // The sheet covers the bottom of the screen, and on a short phone that is where the rug, the floor, the bag... are
  // drawn (Mr. Picky: the sheet hid the very thing being picked). While a picker is open the whole scene shrinks (to
  // 70% at the least) into the strip between the top bar and the sheet, still framed; where even that is too little,
  // it slides up under the top bar until the thing shows (and shrinks a little if the thing is taller than the
  // strip). A thing that is only a sliver under the sheet, a big thing that mostly shows already (a wall) and a thing
  // beside the sheet (the sideways panel) leave the scene where it is. It goes back when the sheet closes.
  let lift = { dy: 0, k: 1 };
  function keepInSight() {
    const sc = $("rm-scene"), sv = sc.querySelector("svg");
    const set = (dy, k) => {
      if (Math.abs(dy - lift.dy) < 3 && Math.abs(k - lift.k) < 0.01) return;
      lift = { dy, k };
      sc.style.transformOrigin = "50% 0";
      sc.style.transition = reduced ? "none" : "transform .3s ease-out";
      sc.style.transform = dy || k !== 1 ? `translateY(${dy.toFixed(1)}px) scale(${k.toFixed(3)})` : "";
      placePins();
    };
    if (!open || !sv) { set(0, 1); return; }
    const card = $("rm-sheet").querySelector(".rm-card");
    // the card's resting place (offsets, so not its slide-in animation); the sheet fills the screen from 0, 0
    const cL = card.offsetLeft, cR = cL + card.offsetWidth, cT = card.offsetTop;
    // measure the scene where it rests: undo the lift for a moment (no transition, so nothing moves on screen)
    const was = sc.style.transform; sc.style.transition = "none"; sc.style.transform = "";
    const sr = sc.getBoundingClientRect(), vr = sv.getBoundingClientRect();
    let t0 = Infinity, t1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    sc.querySelectorAll(`[data-slot="${open}"]`).forEach((el) => {
      const r = el.getBoundingClientRect();
      const a = Math.max(r.top, vr.top), b = Math.min(r.bottom, vr.bottom), l = Math.max(r.left, vr.left), g = Math.min(r.right, vr.right);
      if (b - a < 1 || g - l < 1) return;
      t0 = Math.min(t0, a); t1 = Math.max(t1, b); x0 = Math.min(x0, l); x1 = Math.max(x1, g);
    });
    sc.style.transform = was; void sc.offsetWidth;
    if (!(t1 > t0)) { set(0, 1); return; }
    const top = Math.max(0, document.querySelector(".rm-top").getBoundingClientRect().bottom) + 6, bot = cT - 10;
    const th = t1 - t0, band = bot - top;
    if (band < 60 || x1 <= cL || x0 >= cR || t1 <= bot + 12) { set(0, 1); return; }   // a sliver under the sheet: leave it be
    if (th > band && (bot - t0) / th >= 0.75) { set(0, 1); return; }
    // best: the whole room, a little smaller, framed in the strip (nothing cut off under the top bar)
    const kAll = band / vr.height;
    if (kAll >= 0.7) { const k = Math.min(1, kAll); set(Math.min(0, top - (sr.top + (vr.top - sr.top) * k)), k); return; }
    const k = th > band ? Math.max(0.7, band / th) : 1;
    const at = (y) => sr.top + (y - sr.top) * k;
    let dy = bot - at(t1);
    if (at(t0) + dy < top) dy = top - at(t0);   // too tall even shrunk: its top part shows
    set(Math.min(0, dy), k);
  }
  addEventListener("resize", () => { placePins(); fitChips(); keepInSight(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fitChips(); placePins(); });
  function sceneTap(e) {
    if (e.target.closest && e.target.closest(".rm-say,.rm-actpin")) return;
    const ae = e.target.closest && e.target.closest("[data-act]");
    if (ae && $("rm-scene").contains(ae) && room.activities.some((a) => a.id === ae.getAttribute("data-act"))) { location.href = actUrl(ae.getAttribute("data-act")); return; }
    const el = e.target.closest && e.target.closest("[data-say],[data-slot]");
    if (!el || !$("rm-scene").contains(el)) { hush(); return; }
    const key = el.getAttribute("data-say") || (el.closest("[data-say]") && el.closest("[data-say]").getAttribute("data-say"));
    const slot = el.getAttribute("data-slot") || (el.closest("[data-slot]") && el.closest("[data-slot]").getAttribute("data-slot"));
    if (key && room.talk && room.talk[key]) {
      const t = room.talk[key], lines = typeof t === "function" ? t(api()) : t;
      say(el.closest("[data-say]") || el, lines, { key, slot });
      return;
    }
    if (slot) openPicker(slot);
  }

  // ---------- talk: a house-style speech bubble over a thing (Rosie's jokes in the museum cafe are the model) ----------
  // say(anchor, lines, { key, slot }): one of the lines, never the same again until all have been said; it pops in,
  // stays long enough to read, and tucks itself away. A tap on the thing again says the next line.
  const said = {};   // key -> { order, i }
  let talking = null;
  function nextLine(key, lines) {
    let st = said[key];
    if (!st || st.n !== lines.length) {
      const order = lines.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
      st = said[key] = { order, i: 0, n: lines.length };
    }
    const line = lines[st.order[st.i % st.n]]; st.i++;
    if (st.i >= st.n) delete said[key];   // all said: a fresh shuffle next time
    return line;
  }
  function hush() {
    if (!talking) return;
    const t = talking; talking = null; clearTimeout(t.timer); t.stop();
    t.el.classList.add("bye"); setTimeout(() => t.el.remove(), reduced ? 0 : 260);
  }
  function say(anchor, lines, o = {}, box) {
    if (!Array.isArray(lines) || !lines.length) return;
    if (!anchor || !document.contains(anchor)) anchor = box || $("rm-scene");   // its thing has gone: over the middle
    hush();
    const key = o.key || "say", line = String(nextLine(key, lines)), sc = box || $("rm-scene");
    const el = document.createElement("div");
    el.className = "rm-say"; el.setAttribute("role", "status");
    el.innerHTML = `<span class="rm-say-t"></span>` + (o.slot ? `<button type="button" class="rm-say-pill">Change</button>` : "");
    el.querySelector(".rm-say-t").textContent = line;
    sc.appendChild(el);
    // above the thing, its tail pointing down at it; below it when there is no room above; kept inside the picture the
    // thing is drawn in (an activity's box also holds its buttons: a bubble there hid their names, Mr. Picky). A
    // backdrop as wide as most of the picture with no room above it (a train window's sky on a short phone) gets the
    // bubble inside its top: under it, the bubble landed on the travellers. It is placed again when the picture changes
    // (an activity's next step moved its buttons up under a bubble that stayed put); a thing redrawn with the same id
    // is found again.
    const place = () => {
      if (!document.contains(anchor)) { const twin = anchor.id && sc.querySelector("#" + CSS.escape(anchor.id)); if (!twin) return; anchor = twin; }
      const s = sc.getBoundingClientRect(), bw = el.offsetWidth, bh = el.offsetHeight;
      let a = anchor.getBoundingClientRect();
      let pic = anchor.closest ? anchor.closest("svg") : null;
      while (pic && pic.parentElement && pic.parentElement.closest("svg")) pic = pic.parentElement.closest("svg");   // the outermost picture
      if (pic && !sc.contains(pic)) pic = null;
      const pr = pic ? pic.getBoundingClientRect() : s;
      // never up under the top bar (a ride's picture can reach behind it)
      const bar = document.querySelector(".rm-top"), barB = bar ? bar.getBoundingClientRect().bottom : -Infinity;
      const fT = Math.max(s.top, pr.top, barB) - s.top, fB = Math.min(s.bottom, pr.bottom) - s.top;
      // the thing's part that shows (a clipped sky reaches far past its window)
      if (pic) { const t = Math.max(a.top, pr.top, barB), b = Math.min(a.bottom, pr.bottom); if (b > t) a = { left: a.left, width: a.width, top: t, bottom: b, height: b - t }; }
      const cx = a.left + a.width / 2 - s.left, aT = a.top - s.top, aB = a.bottom - s.top;
      const above = aT - bh - 12 > fT + 4, inside = !above && a.width >= Math.max(bw + 12, pr.width * 0.7) && a.height >= bh * 2, below = !above && !inside && aB + 10 + bh < fB - 4;
      let top = above || inside ? aT - bh - 10 : aB + 10;
      if (inside) top = aT + 10;
      else if (!above && !below) top = Math.max(fT + 4, Math.min(fB - bh - 4, top));
      top = Math.max(fT + 4, top);
      const up = above || inside || (!below && top + bh <= aT + a.height / 2);
      const left = Math.max(6, Math.min(s.width - bw - 6, cx - bw / 2));
      el.style.left = left + "px";
      el.style.top = top + "px";
      el.style.setProperty("--tail", Math.max(14, Math.min(bw - 14, cx - left)) + "px");
      el.classList.toggle("up", up); el.classList.toggle("down", !up);
    };
    place();
    let queued = 0;
    const again = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; if (talking && talking.el === el) place(); }); };
    const mo = window.MutationObserver ? new MutationObserver(again) : null;
    if (mo) mo.observe(sc, { childList: true, subtree: true });
    addEventListener("resize", again);
    const stop = () => { if (mo) mo.disconnect(); removeEventListener("resize", again); };
    if (o.slot) el.querySelector(".rm-say-pill").addEventListener("click", (e) => { e.stopPropagation(); hush(); openPicker(o.slot); });
    el.addEventListener("click", (e) => { if (e.target === el || e.target.classList.contains("rm-say-t")) hush(); });
    talking = { el, anchor, stop, timer: setTimeout(hush, o.stay === true ? 8000 + line.length * 70 : (o.stay || 2600 + line.length * 70)) };
  }
  R.say = (anchor, lines, o) => say(anchor, lines, o);

  function openPicker(slotId) {
    hush();
    const s = room.slots.find((x) => x.id === slotId);
    if (!s) return;
    if (!open) lastFocus = document.activeElement;
    open = slotId;
    if (groups && groupOf(slotId) !== group) { group = groupOf(slotId); drawChips(); }
    const cur = R.pickOf(room, s);
    $("rm-sheet-h").textContent = s.pickTitle || `Pick your ${s.label.toLowerCase()}`;
    $("rm-tiles").innerHTML = s.options.map((o) => `<button type="button" class="rm-tile${o.id === cur.id ? " on" : ""}" data-opt="${o.id}" aria-label="${o.name}" aria-pressed="${o.id === cur.id}">` +
      `<span class="rm-tile-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${s.tile(o, api())}</svg></span><span class="rm-tile-t">${o.name}</span></button>`).join("");
    $("rm-tiles").querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => {
      const id = b.getAttribute("data-opt"), o = s.options.find((x) => x.id === id);
      // an option may stand for something not made yet: opens() names the activity that makes it (e.g. My Own Tea)
      const go = o && typeof o.opens === "function" ? o.opens(api()) : null;
      if (go && room.activities.some((a) => a.id === go)) { location.href = actUrl(go); return; }
      if (id === R.pickOf(room, s).id) return;
      R.setPick(room, s.id, id); hop = s.id; draw();
      $("rm-tiles").querySelectorAll("[data-opt]").forEach((t) => { const on = t.getAttribute("data-opt") === id; t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); });
    }));
    $("rm-sheet").hidden = false;
    document.body.classList.add("rm-sheet-open");
    // each picker opens at its start (it used to keep the last picker's sideways scroll: Jaime), unless its current
    // pick is further along, which is then brought just into sight
    $("rm-tiles").scrollLeft = 0; $("rm-tiles").scrollTop = 0; $("rm-sheet").querySelector(".rm-card").scrollTop = 0;
    const cu = $("rm-tiles").querySelector(".on");
    if (cu) { const tr = $("rm-tiles").getBoundingClientRect(), cr = cu.getBoundingClientRect(); if (cr.right > tr.right) $("rm-tiles").scrollLeft = cr.right - tr.right + 8; }
    const on = $("rm-tiles").querySelector(".on") || $("rm-tiles").querySelector("button");
    if (on) on.focus({ preventScroll: true });
    keepInSight(); placePins();
  }
  function closePicker() {
    if (!open) return;
    open = null; $("rm-sheet").hidden = true; document.body.classList.remove("rm-sheet-open");
    keepInSight(); placePins();
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // ---------- an activity's screen ----------
  function startActivity() {
    document.body.classList.add("rm-act-on");
    $("rm-act").hidden = false;
    // the activity fills exactly what the top bar leaves (no page scroll at any size)
    const size = () => { $("rm-act").style.height = Math.max(240, innerHeight - document.querySelector(".rm-top").getBoundingClientRect().height) + "px"; };
    size(); addEventListener("resize", size);
    const host = {
      el: $("rm-act"), room, api: api(), reduced, sound: R.sound,
      pick: (slotId) => api().pick(slotId), setPick: (slotId, optId) => R.setPick(room, slotId, optId),
      say: (anchor, lines, o) => say(anchor, lines, Object.assign({ key: "act" }, o || {}), $("rm-act")),
      hush: () => hush(),
      // a tiny haptic tap for the iPhone app (window.cozyHaptic: "light", "medium", "success"); silent on the website
      buzz: (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } },
      back: () => { location.href = roomUrl; },
      // fit(box, svg, { w, h, maxH }): the scene picture fills its box. The scene is drawn in 0 0 w h; where the box
      // is taller than that (a phone held upright), the picture grows UPWARD to at most maxH tall (draw the wall or
      // sky up to y = h - maxH so it is never bare), then it is sized as big as fits, never stretched. Re-fits on
      // every size change; onFit(H) is told the height used. Returns a function that fits again.
      fit: (box, svg, o) => {
        const w = o.w || 390, h = o.h || 470, maxH = Math.max(h, o.maxH || h);
        const go = () => {
          const W = box.clientWidth, Hb = box.clientHeight; if (!W || !Hb) return;
          const H = Math.round(Math.min(maxH, Math.max(h, w * Hb / W)));
          svg.setAttribute("viewBox", `0 ${h - H} ${w} ${H}`);
          const k = Math.min(W / w, Hb / H);
          svg.style.width = Math.floor(w * k) + "px"; svg.style.height = Math.floor(H * k) + "px";
          if (o.onFit) o.onFit(H);
        };
        go(); addEventListener("resize", go);
        if (window.ResizeObserver) new ResizeObserver(go).observe(box);
        return go;
      },
    };
    rainNow();   // the room's rain carries on in its activity, a little lighter
    let done = null;
    try { done = act.open(host); } catch (e) { console.error(e); }
    addEventListener("pagehide", () => { if (typeof done === "function") try { done(); } catch (e) { /* leaving anyway */ } });
  }

  // ---------- boot ----------
  // an activity's words may depend on the picks: title, sub and label can be functions of the api
  const word = (v) => (typeof v === "function" ? v(api()) : v);
  document.title = `${act ? word(act.title) : room.title}: Cozy Arcade`;
  $("rm-h").textContent = act ? word(act.title) : room.title;
  $("rm-sub").textContent = act ? (word(act.sub) || room.title) : (room.sub || "");
  $("rm-back-ic").innerHTML = R.ICON.back + (act ? R.ICON.room : R.ICON.town);
  if (act) { $("rm-back").href = roomUrl; $("rm-back").querySelector("b").textContent = "Room"; }
  $("rm-close").innerHTML = R.ICON.close;
  if (room.mark) $("rm-mark").innerHTML = room.mark;
  // the room's own tune (room-music.js): the badge becomes the music button; in an activity it plays on, lighter
  if (window.ROOM_MUSIC) window.ROOM_MUSIC.boot(room, { act: !!act, mark: $("rm-mark") });
  $("rm-close").addEventListener("click", closePicker);
  $("rm-scene").addEventListener("click", sceneTap);
  if (window.ResizeObserver) new ResizeObserver(() => placePins()).observe($("rm-scene"));
  $("rm-sheet").addEventListener("click", (e) => { if (e.target === $("rm-sheet")) closePicker(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePicker(); });
  document.body.classList.add("rm-loading");

  // ---------- what the room draws with: loaded only when the room asks for it (needs), then the room is drawn ----------
  const addScript = (src) => new Promise((ok) => { const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = ok; document.head.appendChild(t); });
  const N = room.needs, loads = [];
  // scripts: a room's own extra files (e.g. one game's art), loaded before the room is drawn. NOTE many games' art
  // files set the same global (window.ART): a room may load one such file, and should read it only inside draw().
  (Array.isArray(room.scripts) ? room.scripts : []).forEach((src) => loads.push(addScript(src)));
  if (N.includes("plush") && !window.PLUSH) loads.push(addScript("../stuffy-sort/js/plushies.js?v=20261226rooms1"));
  if (N.includes("ffart") && !window.FF_STICKERS) loads.push(addScript("../double-bubble/js/stickers.js"));
  if (N.includes("pixelpals") && !window.PUZZLES) loads.push(addScript("../pixel-pals-picross/js/puzzles.js?v=20261223name"));
  if (["beetles", "fish", "cupcakes"].some((k) => N.includes(k)) && !window.MUSEUM_DATA) {
    loads.push(addScript("js/museum-data.js?v=20261224museum21").then(() => !N.includes("beetles") ? null :
      fetch("../beetle-match/img/beetles.json").then((r) => (r.ok ? r.json() : [])).then((b) => window.MUSEUM_DATA.setBeetles(b)).catch(() => {})));
  }
  // "later": loaded after the room is up (big art the first look can do without), then the room is drawn again.
  // "cast": the Dress-Up Closet's character art (dress-up/js/cast.js, about 580 KB), for friends' photos.
  const L = Array.isArray(room.later) ? room.later : [];
  Promise.all(loads).then(() => {
    document.body.classList.remove("rm-loading");
    const late = [];
    if ((L.includes("cast") || N.includes("cast")) && !window.CAST) late.push(addScript("../dress-up/js/cast.js?v=20261228mane4"));
    // an activity gets everything its room loads (needs, scripts and later art) before it opens
    if (act) { Promise.all(late).then(startActivity); return; }
    draw();
    if (late.length) Promise.all(late).then(() => { const was = open; draw(); if (was) openPicker(was); });
  });
})();
