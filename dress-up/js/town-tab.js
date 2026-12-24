/* The closet's Town tab (town.html): the arcade town's building swaps, the same list as the arcade's Edit town.
 * The drawings come from the arcade's own file (../arcade/js/town-art.js, window.TOWN_ART), so a new building
 * version shows here and in the town at once. Choices are saved by version id under "cozy.town" ({ v: 1, place: id }),
 * the key the arcade town reads and writes. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const raw = (k) => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const put = (k, v) => { try { ls && ls.setItem(k, v); } catch (e) { /* private mode */ } };
  const obj = (k) => { try { const v = JSON.parse(raw(k)); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } };

  // sound: the closet's own setting and sounds
  const OWN = "dressup.v1";
  const soundOn = () => obj(OWN).sound !== false;
  function play(kind, n) { if (!window.CLOSET_SOUND) return; CLOSET_SOUND.on = soundOn(); CLOSET_SOUND.play(kind, n); }
  function drawSnd() {
    const b = $("snd"); if (!b || !window.HOUSE_ICONS) return;
    const on = soundOn(); b.innerHTML = HOUSE_ICONS.svg(on ? "sound" : "sound-off");
    b.classList.toggle("muted", !on); b.setAttribute("aria-label", on ? "Sound on" : "Sound off");
  }
  drawSnd();
  if ($("snd")) $("snd").onclick = () => { const o = obj(OWN); o.sound = !soundOn(); put(OWN, JSON.stringify(o)); drawSnd(); play("tap"); };
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => play("tap"));

  // the arcade's place order and short names for the jump chips (as in its Edit town)
  const TABS = [["castle", "Castle"], ["observatory", "Observatory"], ["windmill", "Windmill"], ["booknook", "Book Nook"], ["bakery", "Bakery"],
    ["cottage", "Cottage"], ["fair", "Fair"], ["station", "Station"], ["harbour", "Harbour"], ["clock", "Square"]];
  const CHECK = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5,12 L10,17 L19,7" fill="none" stroke="#7a4e32" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let T = null, pick = {}, order = [];

  function loadPick() {
    const v = obj("cozy.town"); pick = {};
    T.ORDER.forEach((id) => { if (typeof v[id] === "string") pick[id] = T.version(id, v[id]).id; });
  }
  function rowHtml(id) {
    const list = T.BUILDINGS[id], cur = T.version(id, pick[id]).id, four = list.length >= 4;
    return `<section class="row" id="er-${id}" data-row="${id}"><h3>${esc(T.PLACES[id].name)}<small>now: ${esc(T.version(id, cur).name)}</small></h3>
      <div class="opts${four ? " c4" : ""}" role="radiogroup" aria-label="${esc(T.PLACES[id].name)}">${list.map((e, i) => `<button type="button" class="o${e.id === cur ? " on" : ""}" role="radio" aria-checked="${e.id === cur}" data-swap="${id}" data-v="${esc(e.id)}" data-i="${i}">${e.id === cur ? `<span class="ck">${CHECK}</span>` : ""}${T.icon(id, e.id, four ? 64 : 80, four ? 64 : 74)}<b>${esc(e.name)}</b></button>`).join("")}</div></section>`;
  }
  function draw() {
    $("rows").innerHTML = order.map(rowHtml).join("");
  }
  function redrawRow(id) {
    const old = $("er-" + id); if (!old) return draw();
    const tmp = document.createElement("div"); tmp.innerHTML = rowHtml(id); old.replaceWith(tmp.firstElementChild);
  }

  // jump chips: tap to scroll to a place; the chip of the place in view lights up
  let jumpLock = 0;
  const chips = () => $("etabs").querySelectorAll(".et");
  function markTab(id) {
    const tabs = $("etabs");
    chips().forEach((b) => {
      const on = b.dataset.jump === id; b.classList.toggle("on", on);
      if (on) { const l = b.offsetLeft - 12, r = b.offsetLeft + b.offsetWidth + 12; if (l < tabs.scrollLeft || r > tabs.scrollLeft + tabs.clientWidth) tabs.scrollTo({ left: l, behavior: "smooth" }); }
    });
  }
  function follow() {
    if (jumpLock) return;
    const rows = $("rows").querySelectorAll("[data-row]"); if (!rows.length) return;
    const line = $("etabs").getBoundingClientRect().bottom + 24;
    let cur = rows[0].dataset.row;
    rows.forEach((r) => { if (r.getBoundingClientRect().top <= line) cur = r.dataset.row; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = rows[rows.length - 1].dataset.row;
    markTab(cur);
  }

  function start() {
    T = window.TOWN_ART;
    if (!T || !T.ORDER || !T.BUILDINGS || typeof T.icon !== "function" || typeof T.version !== "function") return fail();
    const can = T.ORDER.filter((id) => (T.BUILDINGS[id] || []).length > 1);
    order = TABS.map((t) => t[0]).filter((id) => can.includes(id)).concat(can.filter((id) => !TABS.some((t) => t[0] === id)));
    loadPick();
    $("etabs").innerHTML = order.map((id, i) => `<button type="button" class="et${i ? "" : " on"}" data-jump="${id}">${esc((TABS.find((t) => t[0] === id) || [0, T.PLACES[id].name])[1])}</button>`).join("");
    draw();
    $("etabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-jump]"); if (!b) return;
      const row = $("er-" + b.dataset.jump); if (!row) return;
      if (!b.classList.contains("on") && window.cozyHaptic) window.cozyHaptic("select");   // the iPhone app only
      markTab(b.dataset.jump);
      jumpLock = 1;
      // the chips stick just under the iPhone clock (their CSS top is the safe area), so the row stops below them there
      const y = row.getBoundingClientRect().top + window.scrollY - $("etabs").getBoundingClientRect().height - (parseFloat(getComputedStyle($("etabs")).top) || 0) - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      setTimeout(() => { jumpLock = 0; }, 700);
    });
    window.addEventListener("scroll", follow, { passive: true });
    $("rows").addEventListener("click", (e) => {
      const b = e.target.closest("[data-swap]"); if (!b) return;
      const place = b.dataset.swap, id = b.dataset.v;
      if (T.version(place, pick[place]).id === id) return;
      const v = obj("cozy.town"); v.v = 1; v[place] = id; put("cozy.town", JSON.stringify(v));
      pick[place] = id; if (window.cozyHaptic) window.cozyHaptic("light"); play("hat", +b.dataset.i || 0);
      redrawRow(place);
      const nb = $("rows").querySelector(`[data-swap="${place}"][data-v="${CSS.escape(id)}"]`); if (nb) nb.focus({ preventScroll: true });
    });
    // changed in the arcade in another tab
    window.addEventListener("storage", (e) => { if (e.key === "cozy.town") { loadPick(); draw(); } if (e.key === OWN) drawSnd(); });
    window.addEventListener("pageshow", (e) => { if (e.persisted) { loadPick(); draw(); } });
  }
  function fail() {
    $("etabs").hidden = true;
    $("rows").innerHTML = `<p class="town-wait">The town's buildings didn't load. Check the internet connection and try again.</p>`;
  }

  // the arcade's drawings: loaded fresh each time (no version tag), so new buildings appear here too
  const s = document.createElement("script");
  s.src = "../arcade/js/town-art.js";
  s.onload = start; s.onerror = fail;
  document.body.appendChild(s);
})();
