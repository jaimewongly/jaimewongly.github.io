/* The find card: every new museum find reads the same in every game (Jaime, 2026-12-30: "I'd actually like to read
 * about them"). Trench Lights' new-friend card is the model: a find shows with its picture, a tap on it opens its
 * plaque, the same words the museum's plaque uses (name, where it came from, its fact), with the museum's look (brass
 * card, gold frame, corner rosettes).
 *
 *   FIND_CARD.strip(items, { label, badge })   -> an element for a win card or end card: "New find!" (or "3 new finds") and
 *                                          each find as a button with its picture and name. A tap on one opens its plaque.
 *                                          It never plays anything and adds no second celebration: it is part of the card. badge: false
 *                                          leaves out "New find!" (a find seen before).
 *   FIND_CARD.open(item, { list, i })   -> opens the plaque over everything (list: the other finds, for Previous/Next).
 *   FIND_CARD.readButton(item | () => item)  -> a small "Read about it" button, for a card that already shows its find big
 *   FIND_CARD.plant(PLANT_REWARD.give() result)  -> the item for a plant (the Conservatory's plaque words)
 *   FIND_CARD.close(), FIND_CARD.isOpen()
 *
 * An item: { name, fact, from ("Found in Beetle Match, December 30, 2026"), art (svg/img html), bg (the frame's colour),
 *   eyebrow ("New in your beetle case"), hall ("Now on show in the museum's Bug Zoo too.", optional), snug (true: the
 *   drawing reaches past its own box, so it is drawn smaller) }.
 * The plaque eats every tap and key while it is open, so nothing under it (a board, a win card's "tap around") moves.
 * Escape, the Close button, or a tap on the dimmed page closes it. Reduced motion: no pop, just there.
 * Sets window.FIND_CARD. */
(function () {
  "use strict";
  if (window.FIND_CARD) return;
  const INK = "#7a4e32", GOLD = "#e0b04a", GOLD2 = "#b98a2c", CREAM = "#fffdf8";
  const S = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // the museum plaque's own ornaments (arcade/js/museum-art.js ICON.rosette and ICON.flourish)
  const ROSETTE = `<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M3,0 C6,-4 10,-4 11,0 C10,4 6,4 3,0Z M0,3 C-4,6 -4,10 0,11 C4,10 4,6 0,3Z" fill="${GOLD}" ${S(1.6)}/><circle r="5" fill="${GOLD}" ${S(1.9)}/><circle r="1.9" fill="${GOLD2}"/></svg>`;
  const FLOURISH = `<svg viewBox="0 0 120 14" width="120" height="14" aria-hidden="true"><path d="M8,7 H46 M74,7 H112" fill="none" stroke="${GOLD2}" stroke-width="2" stroke-linecap="round"/><circle cx="4" cy="7" r="2" fill="${GOLD2}"/><circle cx="116" cy="7" r="2" fill="${GOLD2}"/><path d="M60,1.5 L66,7 L60,12.5 L54,7 Z" fill="${CREAM}" ${S(1.6)}/><circle cx="49.5" cy="7" r="1.6" fill="${GOLD2}"/><circle cx="70.5" cy="7" r="1.6" fill="${GOLD2}"/></svg>`;
  const ARROW = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d < 0 ? "M15 5 L8 12 L15 19" : "M9 5 L16 12 L9 19"}" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  // a little open book: "read about it"
  const BOOK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5 C9.5 5 6.5 4.6 3.5 5.2 V18 C6.5 17.4 9.5 17.8 12 19.3 C14.5 17.8 17.5 17.4 20.5 18 V5.2 C17.5 4.6 14.5 5 12 6.5 Z" fill="${CREAM}" ${S(1.9)}/><path d="M12 6.5 V19.3" fill="none" ${S(1.9)}/></svg>`;
  const esc = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const reduced = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };

  const CSS = `
.fc-strip { margin: 10px auto 2px; width: 100%; max-width: 330px; box-sizing: border-box; background: #fbf1dd; border: 2.5px solid ${INK}; border-radius: 16px; padding: 7px 8px 8px; text-align: center; font-family: inherit; color: ${INK}; }
.fc-strip .fc-lab { display: flex; align-items: center; justify-content: center; gap: 6px; margin: 0 0 5px; font-size: 13px; font-weight: 800; line-height: 1.2; color: #6b4a2a; }
.fc-strip .fc-new { display: inline-block; background: #ffc93d; color: #5a3a12; border: 2px solid ${INK}; border-radius: 999px; padding: 0 9px 1px; font-size: 13px; font-weight: 800; }
.fc-strip .fc-row { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; }
.fc-strip .fc-it { flex: 1 1 100%; width: 100%; min-width: 0; max-width: 100%; display: flex; align-items: center; justify-content: flex-start; gap: 8px; min-height: 54px; padding: 4px 10px 4px 4px; background: ${CREAM}; border: 2.5px solid ${INK}; border-radius: 14px; box-shadow: 0 3px 0 ${INK}; font: inherit; color: ${INK}; cursor: pointer; text-align: left; -webkit-tap-highlight-color: transparent; }
.fc-strip .fc-it:active { transform: translateY(3px); box-shadow: none; }
.fc-strip .fc-it:focus-visible { outline: 3px solid ${GOLD}; outline-offset: 2px; }
.fc-strip .fc-pic { flex: none; width: 44px; height: 44px; border-radius: 10px; border: 2px solid ${INK}; display: grid; place-items: center; overflow: hidden; }
.fc-strip .fc-pic > svg, .fc-strip .fc-pic > img { width: 88%; height: 88%; object-fit: contain; display: block; position: static; margin: 0; }
.fc-strip .fc-pic.snug > svg, .fc-strip .fc-pic.snug > img { width: 70%; height: 70%; }
.fc-strip .fc-txt { display: flex; flex-direction: column; min-width: 0; }
.fc-strip .fc-txt b { font-size: 15px; font-weight: 800; line-height: 1.1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fc-strip .fc-txt small { display: flex; align-items: center; gap: 3px; font-size: 12.5px; font-weight: 700; color: #8a6a55; line-height: 1.2; }
.fc-strip .fc-txt small svg { width: 15px; height: 15px; flex: none; }
.fc-strip .fc-new { white-space: nowrap; flex: none; }
.fc-strip.many .fc-it { flex: 0 1 94px; flex-direction: column; justify-content: flex-start; gap: 3px; width: 94px; padding: 5px 4px 6px; text-align: center; }
.fc-strip.many .fc-txt { align-items: center; width: 100%; }
.fc-strip.many .fc-txt b { font-size: 12px; white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
.fc-strip.many .fc-txt small { display: none; }
@media (max-width: 350px) { .fc-strip.many .fc-it { width: 72px; flex-basis: 72px; } .fc-strip.many .fc-row { gap: 5px; } .fc-strip { padding-left: 5px; padding-right: 5px; } .fc-strip .fc-lab { font-size: 12px; } }
@media (max-height: 500px) {
  .fc-strip { margin-top: 6px; padding: 5px 6px 6px; } .fc-strip .fc-lab { margin-bottom: 4px; }
  .fc-strip .fc-row { flex-wrap: nowrap; overflow-x: auto; justify-content: center; }
  .fc-strip .fc-it { min-height: 40px; padding: 3px 8px 3px 3px; } .fc-strip .fc-pic { width: 32px; height: 32px; }
  .fc-strip .fc-txt small { display: none; }
  .fc-strip .fc-it { flex: 1 1 auto; width: auto; min-height: 40px; }
  .fc-strip.many .fc-it { flex: 0 0 auto; width: auto; padding: 3px; } .fc-strip.many .fc-txt { display: none; } }
.fc-read { display: flex; width: fit-content; align-items: center; gap: 5px; margin: 7px auto 1px; min-height: 40px; padding: 0 14px 0 10px; background: #fffdf8; color: ${INK}; border: 2.5px solid ${INK}; border-radius: 999px; box-shadow: 0 3px 0 ${INK}; font: inherit; font-size: 14.5px; font-weight: 700; line-height: 1; cursor: pointer; vertical-align: middle; -webkit-tap-highlight-color: transparent; }
.fc-read svg { width: 19px; height: 19px; flex: none; }
.fc-read:active { transform: translateY(3px); box-shadow: none; }
.fc-read:focus-visible { outline: 3px solid ${GOLD}; outline-offset: 2px; }
.fc-modal { position: fixed; inset: 0; z-index: 2147483000; display: flex; align-items: center; justify-content: center; padding: max(14px, env(safe-area-inset-top)) 14px max(14px, env(safe-area-inset-bottom)); background: rgba(122, 78, 50, .5); overflow-y: auto; font-family: inherit; color: ${INK}; box-sizing: border-box; }
.fc-modal *, .fc-modal *::before { box-sizing: border-box; }
.fc-card { width: 100%; max-width: 330px; max-height: 100%; overflow-y: auto; display: flex; flex-direction: column; align-items: center; text-align: center; background: #e8c069; border: 3px solid ${INK}; border-radius: 20px; box-shadow: 0 5px 0 ${INK}; padding: 14px 14px 12px; position: relative; outline: none; margin: auto; }
.fc-card::before { content: ""; position: absolute; inset: 4px; border: 1.5px solid #cf9f45; border-radius: 15px; pointer-events: none; }
.fc-card .fc-rz { position: absolute; width: 22px; height: 22px; pointer-events: none; }
.fc-card .fc-rz svg { display: block; width: 100%; height: 100%; }
.fc-card .fc-rz.tl { left: 3px; top: 3px; } .fc-card .fc-rz.tr { right: 3px; top: 3px; transform: rotate(90deg); }
.fc-card .fc-rz.br { right: 3px; bottom: 3px; transform: rotate(180deg); } .fc-card .fc-rz.bl { left: 3px; bottom: 3px; transform: rotate(270deg); }
.fc-card .fc-art { width: calc(100% - 22px); height: 170px; flex: none; margin-top: 11px; border: 2.5px solid ${INK}; border-radius: 9px; box-shadow: 0 0 0 5px ${GOLD}, 0 0 0 7.5px ${INK}; display: grid; place-items: center; overflow: hidden; }
.fc-card .fc-art > svg, .fc-card .fc-art > img { width: 84%; height: 88%; object-fit: contain; display: block; position: static; margin: 0; }
.fc-card .fc-art.snug > svg, .fc-card .fc-art.snug > img { width: 70%; height: 72%; }   /* a drawing that reaches past its own box (a beetle's legs) */
.fc-card .fc-eye { margin: 14px 0 0; font-size: 12.5px; font-weight: 900; letter-spacing: .6px; text-transform: uppercase; color: #6b4a2a; }
.fc-card h2 { margin: 2px 0 0; font-size: 22px; font-weight: 900; line-height: 1.15; color: ${INK}; }
.fc-card .fc-from { margin: 6px 0 0; padding: 2px 11px 3px; border-radius: 999px; font-size: 12px; font-weight: 900; background: ${CREAM}; border: 2px solid ${INK}; }
.fc-card .fc-flo { display: block; margin: 7px 0 -1px; line-height: 0; }
.fc-card .fc-fact { margin: 8px 4px 0; font-size: 15px; font-weight: 700; line-height: 1.35; }
.fc-card .fc-hall { margin: 6px 4px 0; font-size: 13.5px; font-weight: 800; color: #6b4a2a; }
.fc-card .fc-nav { display: flex; align-items: center; justify-content: space-between; width: 100%; margin-top: 12px; font-size: 12.5px; font-weight: 900; color: #6b4a2a; }
.fc-card .fc-nav button { width: 46px; height: 44px; border-radius: 14px; background: ${CREAM}; border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; display: grid; place-items: center; cursor: pointer; padding: 0; }
.fc-card .fc-nav button svg { width: 22px; height: 22px; }
.fc-card .fc-close { width: 100%; margin-top: 10px; flex: none; height: 44px; border-radius: 14px; background: #ffe08a; border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; font: inherit; font-size: 16px; font-weight: 900; color: ${INK}; cursor: pointer; }
.fc-card button:active { transform: translateY(3px); box-shadow: none; }
.fc-card button:focus-visible { outline: 3px solid ${CREAM}; outline-offset: 2px; }
.fc-modal.pop { animation: fc-fade .2s ease-out; } .fc-modal.pop .fc-card { animation: fc-pop .34s cubic-bezier(.2, 1.4, .45, 1); }
.fc-modal.bye { opacity: 0; transition: opacity .16s ease-in; }
@keyframes fc-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes fc-pop { from { transform: scale(.86); opacity: 0; } to { transform: scale(1); opacity: 1; } }
@media (max-height: 600px) { .fc-card .fc-art { height: 120px; } .fc-card .fc-fact { font-size: 14px; } .fc-card h2 { font-size: 20px; } }
@media (max-height: 430px) { .fc-card { max-width: 560px; display: grid; grid-template-columns: 190px 1fr; column-gap: 14px; align-items: center; text-align: left; }
  .fc-card .fc-art { grid-column: 1; grid-row: 1 / span 7; width: calc(100% - 14px); height: 150px; margin: 8px 7px; }
  .fc-card > :not(.fc-art):not(.fc-rz) { grid-column: 2; justify-self: start; }
  .fc-card .fc-eye { margin-top: 4px; } .fc-card .fc-nav, .fc-card .fc-close { justify-self: stretch; } .fc-card .fc-flo { display: none; } }
@media (min-width: 560px) and (min-height: 700px) { .fc-card { max-width: 400px; } .fc-card .fc-art { height: 210px; } .fc-card .fc-fact { font-size: 17px; } .fc-card h2 { font-size: 26px; }
  .fc-card .fc-close { height: 50px; font-size: 18px; } .fc-strip { max-width: 380px; } .fc-strip .fc-txt b { font-size: 16px; } .fc-strip .fc-lab { font-size: 14px; } }
`;
  function css() {
    if (document.getElementById("fc-css")) return;
    const s = document.createElement("style"); s.id = "fc-css"; s.textContent = CSS; (document.head || document.documentElement).appendChild(s);
  }

  // ---------- the plaque ----------
  let cur = null;   // { el, list, i, key, focus }
  function plaqueHtml(it, list, i) {
    const nav = list.length > 1 ? `<div class="fc-nav"><button type="button" data-step="-1" aria-label="Previous find">${ARROW(-1)}</button><span>${i + 1} of ${list.length}</span><button type="button" data-step="1" aria-label="Next find">${ARROW(1)}</button></div>` : "";
    return ["tl", "tr", "bl", "br"].map((c) => `<i class="fc-rz ${c}">${ROSETTE}</i>`).join("") +
      `<div class="fc-art${it.snug ? " snug" : ""}" style="background:${esc(it.bg || "#e7f1cf")}">${it.art || ""}</div>` +
      (it.eyebrow ? `<p class="fc-eye">${esc(it.eyebrow)}</p>` : "") +
      `<h2 id="fc-h">${esc(it.name)}</h2>` + (it.from ? `<span class="fc-from">${esc(it.from)}</span>` : "") +
      `<span class="fc-flo">${FLOURISH}</span>` + (it.fact ? `<p class="fc-fact">${esc(it.fact)}</p>` : "") +
      (it.hall ? `<p class="fc-hall">${esc(it.hall)}</p>` : "") + nav + `<button type="button" class="fc-close" data-close>Close</button>`;
  }
  function open(it, opts) {
    if (!it) return;
    css();
    const list = (opts && Array.isArray(opts.list) && opts.list.length) ? opts.list : [it];
    let i = opts && typeof opts.i === "number" ? opts.i : list.indexOf(it); if (i < 0) i = 0;
    const fresh = !cur;
    if (fresh) {
      const el = document.createElement("div"); el.className = "fc-modal" + (reduced() ? "" : " pop");
      el.innerHTML = `<div class="fc-card" role="dialog" aria-modal="true" aria-labelledby="fc-h" tabindex="-1"></div>`;
      const eat = (e) => e.stopPropagation();
      ["pointerdown", "pointerup", "mousedown", "touchstart", "touchend", "touchmove", "wheel"].forEach((t) => el.addEventListener(t, eat));
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const st = e.target.closest && e.target.closest("[data-step]");
        if (st) { const n = cur.list.length; open(cur.list[(cur.i + +st.dataset.step + n) % n], { list: cur.list, i: (cur.i + +st.dataset.step + n) % n }); return; }
        if (e.target === el || (e.target.closest && e.target.closest("[data-close]"))) close();
      });
      const key = (e) => {
        e.stopPropagation(); e.stopImmediatePropagation();
        if (e.key === "Escape") { e.preventDefault(); close(); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); if (cur.list.length > 1) { const d = e.key === "ArrowLeft" ? -1 : 1, n = cur.list.length; open(cur.list[(cur.i + d + n) % n], { list: cur.list, i: (cur.i + d + n) % n }); } }
        else if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === " ") { if (!(e.target.closest && e.target.closest("button"))) e.preventDefault(); }
      };
      window.addEventListener("keydown", key, true);
      document.body.appendChild(el);
      cur = { el, key, focus: document.activeElement };
    }
    cur.list = list; cur.i = i;
    const card = cur.el.querySelector(".fc-card");
    card.innerHTML = plaqueHtml(list[i], list, i); card.scrollTop = 0;
    const btn = card.querySelector("[data-close]"); if (btn) btn.focus({ preventScroll: true });
  }
  function close() {
    if (!cur) return;
    const c = cur; cur = null;
    window.removeEventListener("keydown", c.key, true);
    if (reduced()) c.el.remove(); else { c.el.classList.add("bye"); setTimeout(() => c.el.remove(), 170); }
    if (c.focus && c.focus.focus && document.contains(c.focus)) { try { c.focus.focus({ preventScroll: true }); } catch (e) { /* fine */ } }
  }

  // ---------- the strip on a win card ----------
  function strip(items, opts) {
    css();
    items = (items || []).filter(Boolean);
    const el = document.createElement("div"); el.className = "fc-strip" + (items.length > 2 ? " many" : "");
    if (!items.length) { el.hidden = true; return el; }
    const label = (opts && opts.label) || (items.length === 1 ? "Tap to read about it" : "Tap one to read about it");
    const badge = opts && opts.badge === false ? "" : `<span class="fc-new">${items.length === 1 ? "New find!" : `${items.length} new finds!`}</span>`;
    el.innerHTML = `<p class="fc-lab">${badge}<span>${esc(label)}</span></p><div class="fc-row">` +
      items.map((it, k) => `<button type="button" class="fc-it" data-k="${k}" aria-label="${esc(it.name)}: read about it"><span class="fc-pic${it.snug ? " snug" : ""}" style="background:${esc(it.bg || "#e7f1cf")}">${it.art || ""}</span><span class="fc-txt"><b>${esc(it.name)}</b><small>${BOOK}Read about it</small></span></button>`).join("") + `</div>`;
    el.addEventListener("click", (e) => {
      const b = e.target.closest && e.target.closest(".fc-it"); if (!b) return;
      e.stopPropagation(); e.preventDefault();
      open(items[+b.dataset.k], { list: items, i: +b.dataset.k });
    });
    el.addEventListener("pointerdown", (e) => e.stopPropagation());
    return el;
  }

  const when = (at) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(at || ""); return m ? `${["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][+m[2] - 1]} ${+m[3]}, ${m[1]}` : ""; };
  const today = () => { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  // "Found in Beetle Match, December 30, 2026" (the museum plaque's own line)
  const foundIn = (game, at) => `Found in ${game}${when(at || today()) ? ", " + when(at || today()) : ""}`;

  // a small "Read about it" button for a win card that already shows its find big (the plant games). item: an item, or a
  // function that makes one when tapped (a plant's drawing may still be loading when the card first shows)
  function readButton(item, opts) {
    css();
    const b = document.createElement("button"); b.type = "button"; b.className = "fc-read";
    b.innerHTML = `${BOOK}<span>${esc((opts && opts.label) || "Read about it")}</span>`;
    b.addEventListener("click", (e) => { e.stopPropagation(); e.preventDefault(); const it = typeof item === "function" ? item() : item; if (it) open(it); });
    b.addEventListener("pointerdown", (e) => e.stopPropagation());
    return b;
  }
  // a plant from PLANT_REWARD.give() as the Conservatory's plaque shows it: its drawing, name, the game and day it was
  // found, its fact, and the "Now growing in the Conservatory" line
  function plant(r) {
    if (!r || !r.name) return null;
    const R = window.PLANT_REWARD; let at = "", by = r.game;
    try { const c = R.collection(); at = (c.at || {})[r.id] || ""; by = (c.from || {})[r.id] || r.game; } catch (e) { /* the day it was found isn't known */ }
    const games = (R && R.GAMES) || {};
    return { name: r.name, fact: r.fact, art: r.svg ? r.svg(170) : "", bg: "#e4ecd6", eyebrow: r.fresh ? "New in the Conservatory" : "Growing in the Conservatory",
      from: games[by] ? foundIn(games[by], at) : "", hall: r.line || "" };
  }

  window.FIND_CARD = { open, close, strip, readButton, plant, isOpen: () => !!cur, foundIn, when, BOOK };
})();
