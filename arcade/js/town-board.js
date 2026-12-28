/* The town square notice board (Jaime, 2026-12-25), at the bottom of the town, one scroll down: the same cork board
 * as the pop-up, with a home of its own. On it: three polaroids (the museum's "very special thanks" portraits; a tap
 * opens the same card the museum shows), Move my progress (a plain link in town.html, so it works even without this
 * file), What's new (js/whatsnew.js) and Re-read the notices (town.js window.townReread). The little yellow songbird
 * from the closet sits on top. Website and app alike; nothing here is museum-only.
 * EASY TO SWAP: the photos are PHOTOS below, each a name from THANKS_ART.PEOPLE and a tilt. */
(function () {
  "use strict";
  const A = window.THANKS_ART, NEWS = window.ARCADE_WHATSNEW || [];
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const buzz = (k) => { try { if (window.cozyHaptic) window.cozyHaptic(k); } catch (x) { /* fine */ } };
  const snd = (k) => { try { if (window.TOWN_SOUND) window.TOWN_SOUND.play(k); } catch (x) { /* sound is a nice-to-have */ } };   // js/town-sound.js
  const X = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" stroke="#7a4e32" stroke-width="3" stroke-linecap="round"/></svg>`;
  const PHOTOS = [["Baba", -4, "#f0745c"], ["Carley", 2.5, "#8fd0f2"], ["Han", -2, "#ffd166"]];

  // ---------- the polaroids ----------
  const photos = $("sq-photos");
  if (photos && A) {
    photos.innerHTML = `<p class="sq-thanks">Very special thanks</p>` + PHOTOS.filter(([n]) => A.PEOPLE[n]).map(([n, tilt, pin], k) =>
      `<button type="button" class="sq-pol" data-person="${esc(n)}" style="--tilt:${tilt}deg;--pin:${pin};--k:${k}" aria-label="${esc(n)}: very special thanks"><i class="pin"></i>${A.portrait(n)}<b>${esc(n)}</b></button>`).join("");
  }

  // ---------- one dialog at a time: What's new, or the thanks card ----------
  let dlg = null, back = null;
  function openDlg(cls, label, html) {
    closeDlg(true);
    back = document.activeElement;
    dlg = document.createElement("div");
    dlg.className = cls; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-labelledby", label);
    dlg.innerHTML = html;
    document.body.appendChild(dlg); document.body.classList.add("sq-open");
    const f = dlg.querySelector("[tabindex='-1']"); if (f) f.focus({ preventScroll: true });
  }
  function closeDlg(quiet) {
    if (!dlg) return;
    dlg.remove(); dlg = null; document.body.classList.remove("sq-open");
    if (!quiet && back && back.focus && document.contains(back)) back.focus({ preventScroll: true });
    back = null;
  }

  // What's new: a long paper pinned on the cork, a day at a time, newest first; it scrolls inside
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const day = (d) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(d); return m ? `${+m[3]} ${MONTHS[+m[2] - 1]}` : d; };
  function openNews() {
    const app = document.documentElement.classList.contains("app");   // the app build marks <html> before the page runs
    const days = NEWS.map((d) => ({ date: d.date, items: d.items.filter((it) => typeof it === "string" || !it.app || app).map((it) => (typeof it === "string" ? it : it.t)) })).filter((d) => d.items.length);
    openDlg("sq-dim", "wn-h", `<div class="wn" tabindex="-1">
      <h2 class="sq-sign wn-sign" id="wn-h"><b>What's new</b><small>our recent little wins</small></h2>
      <button type="button" class="nb-x" data-wclose aria-label="Close What's new">${X}</button>
      <div class="wn-paper"><div class="wn-list">${days.map((d) => `<section><h3>${esc(day(d.date))}</h3><ul>${d.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></section>`).join("")}</div></div>
      <button type="button" class="wn-done" data-wclose>Done</button></div>`);
  }

  // the "Very special thanks" card: the museum's own card (museum.js cardHtml), with prev / next through all three
  const NAMES = A ? PHOTOS.map(([n]) => n).filter((n) => A.PEOPLE[n]) : [];   // board order, so "1 of 3" is the first polaroid
  let person = null;
  function thanksHtml() {
    const p = A.PEOPLE[person], n = NAMES.indexOf(person) + 1;
    return ["tl", "tr", "bl", "br"].map((c) => `<i class="rz ${c}">${A.ICON.rosette}</i>`).join("") +
      `<div class="art person"><svg viewBox="-16 -26 132 164" aria-hidden="true">${A.framed(person)}</svg></div>
      <p class="eyebrow">Very special thanks</p><h2 id="mu-card-h">${esc(person)}</h2><span class="flo">${A.ICON.flourish}</span><p class="fact">${esc(p.line)}</p>
      <div class="nav"><button type="button" data-step="-1" aria-label="Previous portrait">${A.ICON.back}</button><span>${n} of ${NAMES.length}</span><button type="button" data-step="1" aria-label="Next portrait">${A.ICON.next}</button></div>
      <button type="button" class="close" data-close>Close</button>`;
  }
  function openThanks(name) {
    person = name;
    openDlg("mu-modal", "mu-card-h", `<div class="mu-card" tabindex="-1">${thanksHtml()}</div>`);
  }
  function stepThanks(d) {
    const n = NAMES.length; person = NAMES[(NAMES.indexOf(person) + d + n) % n];
    const c = dlg.querySelector(".mu-card"); c.innerHTML = thanksHtml(); c.scrollTop = 0;
  }

  // ---------- taps and keys ----------
  const sq = $("square");
  if (sq) sq.addEventListener("click", (e) => {
    const t = e.target;
    const pol = t.closest(".sq-pol");
    if (pol && A) { buzz("select"); snd("open"); openThanks(pol.dataset.person); return; }
    if (t.closest("#sq-new")) { buzz("select"); snd("board"); openNews(); return; }
    if (t.closest("#sq-reread")) { if (window.townReread) window.townReread(); return; }
    if (t.closest(".sq-move")) { buzz("select"); snd("game"); }   // the link goes on to move.html
  });
  document.addEventListener("click", (e) => {
    if (!dlg || !dlg.contains(e.target)) return;
    const t = e.target;
    if (t.closest("[data-wclose], [data-close]") || t === dlg) { buzz("light"); snd(dlg.classList.contains("mu-modal") ? "close" : "boardClose"); closeDlg(); return; }
    const st = t.closest("[data-step]");
    if (st && person) { buzz("light"); snd("page"); stepThanks(+st.dataset.step); }
  });
  document.addEventListener("keydown", (e) => {
    if (!dlg) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); snd("close"); closeDlg(); return; }
    if (person && dlg.classList.contains("mu-modal") && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { snd("page"); stepThanks(e.key === "ArrowLeft" ? -1 : 1); return; }
    if (e.key === "Tab") {   // keep the keys inside the open card
      const f = [...dlg.querySelectorAll("button, a")]; if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }, true);
  addEventListener("pagehide", () => closeDlg(true));
  if (NEWS.length && $("sq-new")) $("sq-new").hidden = false;
  if (window.townReread && $("sq-reread")) $("sq-reread").hidden = false;
})();
