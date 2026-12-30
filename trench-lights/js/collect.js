/* Trench Lights: the deep-sea friends you collect (2026-12-29, Jaime's idea). Now and then a special bubble hangs among
 * the lanterns with a tiny deep-sea friend inside. Pop a match right next to it, or drop it with the lanterns it hangs
 * from (or clear the layout), and the friend is found: a short moment ("New!" and its name; a tap on it opens its
 * card, a tap anywhere else carries on), then it lives in your collection (Sea friends, from the dive menu or the
 * little book button) and in the museum's aquarium, deep under the shelf.
 *
 * The odds are fair and shown in the book: a special bubble turns up on about one layout in three, and never more than
 * two layouts go by without one. The friend inside is always one you haven't found yet (common ones six times as
 * likely as rare ones, uncommon three times), so there are no repeats until you have them all; after that an old
 * friend drops by now and then just to say hello.
 *
 * It all lives in this file. game.js, grid.js and art.js are not changed: this file wraps three of their calls:
 *   TL_GRID.layout  a fresh layout may get the special bubble (cell value CRIT, which matches nothing, like a stone)
 *   TL_GRID.land    after a shot lands, a special bubble beside a popped match pops too; one left hanging drops; one left
 *                   when the last lantern goes is collected as well
 *   TL_ART.drawCell, drawHalo, haloOf  draw the bubble with the friend inside
 * The drawings, names and facts: js/creatures.js (window.MUSEUM_DEEP). Only friends already drawn turn up.
 * Saves in trench-lights.found: { v: 1, found: [ids], at: { id: "YYYY-MM-DD" }, fresh: [ids not seen in the book yet],
 *   cur: the friend in the bubble on the board now, dry: layouts in a row without one, met: special bubbles so far }.
 * Test switches: ?critter=<id> puts that friend in the first layout; window.__tlc { moment(id), book(), card(id), spawn() }.
 * Sets window.TL_COLLECT. */
(function () {
  "use strict";
  const G = window.TL_GRID, ART = window.TL_ART, DP = window.MUSEUM_DEEP;
  if (!G || !ART || !DP) return;
  const CRIT = 9, KEY = "trench-lights.found", $ = (id) => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const CHANCE = { easy: 0.34, medium: 0.36, hard: 0.38 }, MAX_DRY = 2;   // about one layout in three; never three in a row without

  // ---------- the save ----------
  let sv = { v: 1, found: [], at: {}, fresh: [], cur: null, dry: 0, met: 0 };
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && s.v === 1) sv = Object.assign(sv, s); } catch (e) { /* a fresh start */ }
  ["found", "fresh"].forEach((k) => { if (!Array.isArray(sv[k])) sv[k] = []; sv[k] = sv[k].filter((x) => typeof x === "string"); });
  if (!sv.at || typeof sv.at !== "object") sv.at = {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) { /* private mode */ } };
  const has = (id) => sv.found.includes(id);
  const ready = () => DP.ready();
  const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const when = (at) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(at || ""); return m ? `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][+m[2] - 1]} ${+m[3]}, ${m[1]}` : ""; };

  // ---------- who is in the next bubble: someone new, fairly ----------
  function nextFriend() {
    const all = ready(); if (!all.length) return null;
    const left = all.filter((e) => !has(e.id));
    const pool = left.length ? left : all;
    const w = (e) => (e.w > 0 ? e.w : (DP.TIERS[e.tier] || DP.TIERS.common).w);   // e.w: a friend rarer than its tier (the giant squid)
    let r = Math.random() * pool.reduce((a, e) => a + w(e), 0);
    for (const e of pool) { r -= w(e); if (r <= 0) return e.id; }
    return pool[pool.length - 1].id;
  }
  function diff() { try { return (window.__tl && window.__tl.S.diff) || "easy"; } catch (e) { return "easy"; } }

  // ---------- the special bubble in a fresh layout ----------
  function place(g, id) {
    // a lantern cell in the lower part of the layout, held up well, whose colour has plenty of others
    const count = {}; G.each(g, (r, c, v) => { count[v] = (count[v] || 0) + 1; });
    const low = G.lowest(g), cells = [];
    G.each(g, (r, c, v) => { if (v >= G.ROCK || r < 1 || r < low - 3 || (count[v] || 0) < 4) return;
      const nb = G.neighbours(g, r, c).filter(([a, b]) => G.get(g, a, b) != null).length; if (nb >= 2) cells.push([r, c]); });
    if (!cells.length) return false;
    const [r, c] = cells[Math.floor(Math.random() * cells.length)];
    g.rows[r][c] = CRIT; sv.cur = id; sv.met++; sv.dry = 0; store();
    return true;
  }
  function maybeSpawn(g) {
    if (!ready().length) return;
    const first = !sv.met && !sv.found.length;   // the very first layout with friends to find always has one
    const force = q.get("critter") && !maybeSpawn.forced;
    const all = ready().every((e) => has(e.id)), p = all ? 0.18 : (CHANCE[diff()] || CHANCE.easy);
    if (!(force || first || (!all && sv.dry >= MAX_DRY) || Math.random() < p)) { sv.dry++; store(); return; }
    let id = force && DP.has(q.get("critter")) ? q.get("critter") : nextFriend();
    maybeSpawn.forced = true;
    if (id && !place(g, id)) { sv.dry++; store(); }
  }
  const layout0 = G.layout;
  G.layout = function (dice, o) { const g = layout0(dice, o); try { maybeSpawn(g); } catch (e) { /* a layout without one */ } return g; };

  // ---------- popping it: a match beside it, a drop, or the layout cleared ----------
  const where = (g) => { let at = null; G.each(g, (r, c, v) => { if (v === CRIT) at = [r, c]; }); return at; };
  const land0 = G.land;
  G.land = function (g, r, c, k) {
    const before = where(g), res = land0(g, r, c, k);
    try {
      let got = res.popped.some((p) => p[2] === CRIT) || res.dropped.some((p) => p[2] === CRIT);
      const at = where(g);
      if (at && before && res.popped.length) {
        const beside = res.popped.some(([pr, pc]) => G.neighbours(g, pr, pc).some(([a, b]) => a === at[0] && b === at[1]));
        if (beside) {
          g.rows[at[0]][at[1]] = null; res.popped.push([at[0], at[1], CRIT]); got = true;
          G.loose(g).forEach((p) => { g.rows[p[0]][p[1]] = null; res.dropped.push(p); });
        }
      }
      const still = where(g);
      if (still && !G.colours(g).length) { g.rows[still[0]][still[1]] = null; res.dropped.push([still[0], still[1], CRIT]); got = true; }
      if (got) { while (g.rows.length && g.rows[g.rows.length - 1].every((v) => v == null)) g.rows.pop(); collected(); }
    } catch (e) { /* the shot still lands */ }
    return res;
  };

  // ---------- drawing the bubble ----------
  const imgs = {};
  function imgOf(id) {
    if (imgs[id]) return imgs[id];
    const im = new Image(); im.decoding = "async";
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(DP.draw(id, { mini: true }).replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"'));
    imgs[id] = im; return im;
  }
  // the clear bubble: a faint fill, the house outline, a pale inner rim and one flat highlight; the friend inside, bobbing
  function bubble(c, x, y, r, id, t, o = {}) {
    r *= 1.12;   // a touch bigger than a lantern, so the friend inside reads on a phone
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot * 0.3);
    c.beginPath(); c.arc(0, 0, r * 0.94, 0, Math.PI * 2); c.fillStyle = "rgba(220,242,252,0.42)"; c.fill();
    const im = id ? imgOf(id) : null;
    if (im && im.complete && im.naturalWidth) {
      const [w, h] = DP.box(id, true), m = DP.MARGIN, k = Math.min(r * 1.78 / (w + 2 * m), r * 1.62 / (h + 2 * m)), bob = reduce ? 0 : Math.sin(t * 2.1) * r * 0.05;
      c.save(); c.beginPath(); c.arc(0, 0, r * 0.9, 0, Math.PI * 2); c.clip();
      c.drawImage(im, -(w + 2 * m) * k / 2, -(h + 2 * m) * k / 2 + bob, (w + 2 * m) * k, (h + 2 * m) * k); c.restore();
    }
    c.lineWidth = Math.max(2, r * 0.14); c.strokeStyle = ART.O || "#7a4e32"; c.beginPath(); c.arc(0, 0, r * 0.94, 0, Math.PI * 2); c.stroke();
    c.lineWidth = Math.max(1, r * 0.07); c.strokeStyle = "rgba(232,246,255,0.8)"; c.beginPath(); c.arc(0, 0, r * 0.8, 0, Math.PI * 2); c.stroke();
    c.lineWidth = Math.max(1.4, r * 0.14); c.lineCap = "round"; c.strokeStyle = "#fffdf8"; c.beginPath(); c.arc(0, 0, r * 0.66, Math.PI * 1.12, Math.PI * 1.42); c.stroke();
    c.fillStyle = "#fffdf8"; c.beginPath(); c.arc(r * 0.46, -r * 0.5, r * 0.08, 0, Math.PI * 2); c.fill();
    // a little twinkle that goes round, so it reads as special among the lanterns
    if (!reduce && !o.still) { const a = t * 1.3, sx = Math.cos(a) * r * 1.08, sy = Math.sin(a) * r * 1.08, s = r * 0.28 * (0.75 + 0.25 * Math.sin(t * 5));
      c.fillStyle = "#fff4c4"; c.beginPath(); c.moveTo(sx, sy - s); c.quadraticCurveTo(sx, sy, sx + s, sy); c.quadraticCurveTo(sx, sy, sx, sy + s); c.quadraticCurveTo(sx, sy, sx - s, sy); c.quadraticCurveTo(sx, sy, sx, sy - s); c.fill(); }
    c.restore();
  }
  const HALO = "200,235,255";
  const drawCell0 = ART.drawCell, drawHalo0 = ART.drawHalo, haloOf0 = ART.haloOf;
  ART.drawCell = function (c, k, x, y, r, scale, o = {}) { if (k !== CRIT) return drawCell0.apply(this, arguments); let id = sv.cur || lastId;
    if (!id) { const S = window.__tl && window.__tl.S; if (S && where(S.g)) { sv.cur = id = nextFriend(); store(); } }   // a saved dive from before: someone moves in
    bubble(c, x, y, r, id, performance.now() / 1000, o); };
  ART.drawHalo = function (c, k, x, y, r, a = 1, big = true) { if (k !== CRIT) return drawHalo0.apply(this, arguments); c.save(); c.translate(x, y); ART.halo(c, HALO, r, a * 0.8, big); c.restore(); };
  ART.haloOf = function (k) { return k === CRIT ? HALO : haloOf0.apply(this, arguments); };

  // ---------- found! ----------
  let lastId = null, waiting = null;
  function collected() {
    const id = sv.cur || nextFriend(); if (!id) return;
    lastId = id; sv.cur = null;
    const isNew = !has(id);
    if (isNew) { sv.found.push(id); sv.at[id] = today(); if (!sv.fresh.includes(id)) sv.fresh.push(id); }
    store(); menuEntry();
    // the moment waits for the layout's clear show, if this shot started one
    clearInterval(waiting);
    const go = () => { const S = window.__tl && window.__tl.S; if (S && S.phase === "show") return false; clearInterval(waiting); moment(id, isNew); return true; };
    setTimeout(() => { if (!go()) waiting = setInterval(go, 300); }, 380);
  }

  // ---------- sounds: a soft bubble pop and a little rising chime ----------
  function chime() {
    const S = window.SND; if (!S) return;
    try { if (S.buzz) S.buzz("success"); } catch (e) { /* fine */ }
    if (!S.on || !S.ctx || !S.out) return;
    try {
      const ac = S.ctx(); if (!ac) return; const out = S.out(), t = ac.currentTime + 0.02;
      const tone = (f0, f1, at, dur, vol, type = "sine") => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); o.frequency.exponentialRampToValueAtTime(f1, t + at + dur * 0.6);
        g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur); o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + dur + 0.05); };
      tone(300, 900, 0, 0.14, 0.16);   // the bubble's bloop
      [783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => tone(f, f * 1.002, 0.16 + i * 0.09, 0.5, 0.07 - i * 0.008));
    } catch (e) { /* no sound, no matter */ }
  }

  // ---------- the moment: the bubble pops, the friend grows, "New!" and its name ----------
  let mom = null;
  function moment(id, isNew) {
    endMoment();
    const e = DP.get(id); if (!e) return;
    const el = document.createElement("div"); el.className = "tlc-moment" + (reduce ? " still" : ""); el.setAttribute("role", "dialog"); el.setAttribute("aria-label", `${isNew ? "New! " : ""}${e.name}. Tap it to see its card.`);
    el.innerHTML = `<div class="tlc-m-in"><button type="button" class="tlc-m-friend" aria-label="${esc(e.name)}: see its card"><span class="tlc-m-bub" aria-hidden="true"></span><span class="tlc-m-art">${DP.draw(id)}</span></button>
      <div class="tlc-m-words">${isNew ? `<b class="tlc-new">New!</b>` : `<b class="tlc-new again">Hello again!</b>`}<span class="tlc-m-name">${esc(e.name)}</span><small>${isNew ? "Tap it to see its card" : "An old friend dropping by"}</small></div></div>`;
    ($("stage") || document.body).appendChild(el);
    const t0 = performance.now();
    const onTap = (ev) => {
      if (performance.now() - t0 < 350) return;   // the shot's own lift never closes it
      ev.preventDefault(); ev.stopPropagation();
      const f = ev.target.closest && ev.target.closest(".tlc-m-friend");
      endMoment(); if (f) card(id);
    };
    el.addEventListener("pointerdown", (ev) => ev.stopPropagation());
    el.addEventListener("click", onTap);
    const key = (ev) => { if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); const enter = ev.key !== "Escape"; endMoment(); if (enter) card(id); } };
    document.addEventListener("keydown", key, true);
    chime();
    mom = { el, key, t: setTimeout(endMoment, isNew ? 3400 : 2400) };
  }
  function endMoment() {
    if (!mom) return; const m = mom; mom = null; clearTimeout(m.t); document.removeEventListener("keydown", m.key, true);
    m.el.classList.add("bye"); setTimeout(() => m.el.remove(), reduce ? 0 : 260);
  }

  // ---------- a friend's card (the plaque) ----------
  const ZONE = {}; DP.ZONES.forEach((z) => { ZONE[z.id] = z.name; });
  const NOTE = { reef: "the sunny shallows", kelp: "cool green water by the shore", open: "the big blue, 0 to 200 metres down", twilight: "200 to 1,000 metres down", midnight: "1,000 to 4,000 metres down", trench: "the deep sea floor" };
  function modal(id, html, cls) {
    let m = $(id); if (m) m.remove();
    m = document.createElement("div"); m.className = "modal tlc-modal" + (cls ? " " + cls : ""); m.id = id; m.innerHTML = html; document.body.appendChild(m);
    m.addEventListener("click", (ev) => { if (ev.target === m || (ev.target.closest && ev.target.closest("[data-close]"))) { close(m); } });
    return m;
  }
  const close = (m) => { if (m) m.remove(); };
  function card(id, list) {
    const e = DP.get(id); if (!e) return;
    const order = list || ready().filter((x) => has(x.id)).map((x) => x.id), i = order.indexOf(id);
    const nav = order.length > 1 && i >= 0 ? `<div class="tlc-nav"><button type="button" class="btn icon" data-step="-1" aria-label="Previous friend">${arrow(-1)}</button><span>${i + 1} of ${order.length}</span><button type="button" class="btn icon" data-step="1" aria-label="Next friend">${arrow(1)}</button></div>` : "";
    const fresh = sv.fresh.includes(id);
    const m = modal("tlcCard", `<div class="card tlc-card" role="dialog" aria-labelledby="tlcCardH">
      <div class="tlc-c-art z-${e.zone}">${DP.draw(id)}</div>
      <h2 id="tlcCardH">${esc(e.name)}${fresh ? ` <b class="tlc-new small">New!</b>` : ""}</h2>
      <p class="tlc-c-where">${esc(ZONE[e.zone] || "")} · ${esc((DP.TIERS[e.tier] || {}).name || "")}</p>
      <p class="tlc-c-fact">${esc(e.fact)}</p>
      <p class="muted">${sv.at[id] ? "Found " + esc(when(sv.at[id])) : ""}</p>
      ${nav}<div class="card-btns"><button type="button" class="btn primary" data-close>Close</button></div></div>`);
    m.querySelectorAll("[data-step]").forEach((b) => b.addEventListener("click", () => { const n = order.length; card(order[(i + +b.dataset.step + n) % n], order); }));
    const btn = m.querySelector("[data-close]"); if (btn) btn.focus({ preventScroll: true });
  }
  const arrow = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  // ---------- the collection (the book of deep-sea friends), like Hoodoo Digs' finds and Beetle Match's beetles ----------
  function book() {
    const all = ready(), got = all.filter((e) => has(e.id)).length, fresh = sv.fresh.slice();
    const museum = !(window.ARCADE_HIDDEN || []).includes("museum");
    let h = "";
    DP.ZONES.forEach((z) => {
      const mine = all.filter((e) => e.zone === z.id); if (!mine.length) return;
      h += `<h3 class="tlc-zone">${esc(z.name)}<small>${esc(NOTE[z.id] || "")}</small></h3><div class="tlc-grid">`;
      mine.forEach((e) => { const f = has(e.id);
        h += f ? `<button type="button" class="tlc-cell z-${e.zone}" data-id="${e.id}"><span class="tlc-art">${DP.draw(e.id, { mini: e.size === "long" })}</span><b>${esc(e.name)}</b>${fresh.includes(e.id) ? `<i class="tlc-new dot">New!</i>` : ""}</button>`
          : `<div class="tlc-cell missing z-${e.zone}"><span class="tlc-art">${DP.draw(e.id, { ghost: "#5a7fa8", mini: e.size === "long" })}</span><b>Not found yet</b><small>${esc((DP.TIERS[e.tier] || {}).name || "")}</small></div>`; });
      h += `</div>`;
    });
    const m = modal("tlcBook", `<section class="tlc-book" role="dialog" aria-labelledby="tlcBookH">
      <div class="tlc-top"><button type="button" class="btn" data-close>Back</button><h2 id="tlcBookH">Sea friends</h2></div>
      <p class="tlc-count">${got} of ${all.length} found here</p>
      <p class="tlc-odds">${museum ? `The museum's aquarium has 100 sea friends: these ${all.length}, and ${100 - all.length} more from Two by Two. ` : ""}A friend's bubble turns up about one layout in three, never three in a row without. Pop a match beside it, or drop it. Always someone new until you have them all.</p>
      ${h}
      ${museum ? `<a class="btn tlc-museum" href="../arcade/museum.html#aquarium">See them in the museum's aquarium</a>` : ""}
      <div class="card-btns"><button type="button" class="btn primary" data-close>Back to the dive</button></div></section>`, "tlc-book-wrap");
    m.querySelectorAll(".tlc-cell[data-id]").forEach((b) => b.addEventListener("click", () => card(b.dataset.id)));
    sv.fresh = []; store(); menuEntry();
    m.scrollTop = 0;
  }

  // ---------- how it is opened: a row on the dive menu (as Hoodoo Digs' "Your finds"), and the little book button ----------
  const ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#cfe9f7" stroke="#7a4e32" stroke-width="2.6"/><path d="M11,21 C13,16 20,15 25,19 L29,16 L28.5,21 L29,26 L25,23 C20,27 13,26 11,21 Z" fill="#f39a8b" stroke="#7a4e32" stroke-width="1.8" stroke-linejoin="round"/><circle cx="15.4" cy="20" r="1.3" fill="#7a4e32"/><path d="M12.5,12 A11,11 0 0 1 20,9" fill="none" stroke="#fffdf8" stroke-width="2.6" stroke-linecap="round"/></svg>`;
  function menuEntry() {
    const all = ready(); if (!all.length) return;
    const got = all.filter((e) => has(e.id)).length, nNew = sv.fresh.length;
    const menuCard = document.querySelector("#end .card");   // the end-of-dive card (the game has no menu card; the book button is on the bar)
    if (menuCard) {
      let b = $("tlcMenuBtn");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "tlcMenuBtn"; b.className = "tlc-row";
        const btns = menuCard.querySelector(".card-btns"); menuCard.insertBefore(b, btns || null);
        b.addEventListener("click", () => { tap(); book(); }); }
      b.innerHTML = `${ICON}<span><b>Sea friends</b><small>${got} of ${all.length} found</small></span>${nNew ? `<i class="tlc-new dot">New!</i>` : ""}`;
    }
    const bar = document.querySelector(".stage .bar");
    if (bar) {
      let b = $("tlcBarBtn");
      if (!b) { b = document.createElement("button"); b.type = "button"; b.id = "tlcBarBtn"; b.className = "btn icon tlc-bar"; b.title = "Sea friends";
        bar.insertBefore(b, bar.firstChild); b.addEventListener("click", () => { tap(); book(); }); }
      b.setAttribute("aria-label", `Sea friends, ${got} of ${all.length} found${nNew ? ", new" : ""}`);
      b.innerHTML = ICON + (nNew ? `<i class="tlc-pip" aria-hidden="true"></i>` : "");
    }
  }
  const tap = () => { try { if (window.SND && SND.tap) SND.tap(); } catch (e) { /* fine */ } };

  // ---------- go ----------
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { const m = $("tlcCard") || $("tlcBook"); if (m) { ev.stopPropagation(); close(m); } } }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", menuEntry); else menuEntry();
  window.TL_COLLECT = { CRIT, get save() { return sv; }, book, card, nextFriend };
  window.__tlc = { moment: (id, isNew = true) => moment(id || nextFriend(), isNew), book, card: (id) => card(id), spawn: () => { const S = window.__tl && window.__tl.S; if (S) { maybeSpawn.forced = false; return place(S.g, nextFriend()); } return false; } };
})();
