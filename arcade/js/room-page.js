/* Cozy Arcade rooms: the page (room.html?b=<id>). Draws the chosen room, the customise buttons and the picker sheet.
 * The rooms themselves live in room-<id>.js files; the shared helpers in rooms.js. Nothing here is room-specific. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, $ = (id) => document.getElementById(id);
  const want = (new URLSearchParams(location.search).get("b") || "").toLowerCase();
  const room = R.get(want) || R.get(R.ids()[0]);
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let open = null, hop = null, lastFocus = null;

  const api = (extra) => Object.assign({ pick: (slotId) => { const s = room.slots.find((x) => x.id === slotId); return s ? R.pickOf(room, s) : null; },
    uid: R.uid, plush: R.plush, shelf: R.shelf, spot: R.spot, found: R.found, reduced, INK: R.INK, C: R.C, S: R.S }, extra || {});

  function draw() {
    const [w, h] = room.view || [390, 600];
    $("rm-scene").style.setProperty("--ar", (w / h).toFixed(4));
    $("rm-scene").innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${room.title}">${room.draw(api())}</svg>`;
    $("rm-scene").querySelectorAll("[data-slot]").forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("click", () => openPicker(el.getAttribute("data-slot")));
    });
    if (hop) {
      $("rm-scene").querySelectorAll(`[data-hop="${hop}"]`).forEach((el) => { if (!reduced) el.classList.add("rm-hop"); });
      hop = null;
    }
    // the customise buttons, one per slot, each with the current pick's little picture
    $("rm-chips").innerHTML = room.slots.map((s) => {
      const o = R.pickOf(room, s);
      return `<button type="button" class="rm-chip" data-open="${s.id}"><span class="rm-chip-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${s.tile(o, api())}</svg></span>` +
        `<span class="rm-chip-t"><b>${s.label}</b><small>${o.name}</small></span></button>`;
    }).join("");
    $("rm-chips").querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openPicker(b.getAttribute("data-open"))));
  }

  function openPicker(slotId) {
    const s = room.slots.find((x) => x.id === slotId);
    if (!s) return;
    if (!open) lastFocus = document.activeElement;
    open = slotId;
    const cur = R.pickOf(room, s);
    $("rm-sheet-h").textContent = s.pickTitle || `Pick your ${s.label.toLowerCase()}`;
    $("rm-tiles").innerHTML = s.options.map((o) => `<button type="button" class="rm-tile${o.id === cur.id ? " on" : ""}" data-opt="${o.id}" aria-pressed="${o.id === cur.id}">` +
      `<span class="rm-tile-pic"><svg viewBox="0 0 80 80" aria-hidden="true">${s.tile(o, api())}</svg></span><span class="rm-tile-t">${o.name}</span></button>`).join("");
    $("rm-tiles").querySelectorAll("[data-opt]").forEach((b) => b.addEventListener("click", () => {
      const id = b.getAttribute("data-opt");
      if (id === R.pickOf(room, s).id) return;
      R.setPick(room, s.id, id); hop = s.id; draw();
      $("rm-tiles").querySelectorAll("[data-opt]").forEach((t) => { const on = t.getAttribute("data-opt") === id; t.classList.toggle("on", on); t.setAttribute("aria-pressed", on); });
    }));
    $("rm-sheet").hidden = false;
    document.body.classList.add("rm-sheet-open");
    const on = $("rm-tiles").querySelector(".on") || $("rm-tiles").querySelector("button");
    if (on) on.focus({ preventScroll: true });
  }
  function closePicker() {
    if (!open) return;
    open = null; $("rm-sheet").hidden = true; document.body.classList.remove("rm-sheet-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // ---------- boot ----------
  document.title = `${room.title}: Cozy Arcade`;
  $("rm-h").textContent = room.title;
  $("rm-sub").textContent = room.sub || "";
  $("rm-back-ic").innerHTML = R.ICON.back + R.ICON.town;
  $("rm-close").innerHTML = R.ICON.close;
  if (room.mark) $("rm-mark").innerHTML = room.mark;
  $("rm-close").addEventListener("click", closePicker);
  $("rm-sheet").addEventListener("click", (e) => { if (e.target === $("rm-sheet")) closePicker(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePicker(); });
  document.body.classList.add("rm-loading");

  // ---------- what the room draws with: loaded only when the room asks for it (needs), then the room is drawn ----------
  const addScript = (src) => new Promise((ok) => { const t = document.createElement("script"); t.src = src; t.onload = ok; t.onerror = ok; document.head.appendChild(t); });
  const N = room.needs, loads = [];
  if (N.includes("plush") && !window.PLUSH) loads.push(addScript("../stuffy-sort/js/plushies.js?v=20261226rooms1"));
  if (N.includes("pixelpals") && !window.PUZZLES) loads.push(addScript("../pixel-pals-picross/js/puzzles.js?v=20261223name"));
  if (["beetles", "fish", "cupcakes"].some((k) => N.includes(k)) && !window.MUSEUM_DATA) {
    loads.push(addScript("js/museum-data.js?v=20261224museum21").then(() => !N.includes("beetles") ? null :
      fetch("../beetle-match/img/beetles.json").then((r) => (r.ok ? r.json() : [])).then((b) => window.MUSEUM_DATA.setBeetles(b)).catch(() => {})));
  }
  Promise.all(loads).then(() => { document.body.classList.remove("rm-loading"); draw(); });
})();
