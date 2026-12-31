/* MOCK ONLY (not shipped): bigger-board phone layouts for Seating Plan, ?lay=1|2|3 on mock.html (with ?room=E|G).
 * Static: it rearranges the real page once it has drawn (the board loses its sideboard, the waiting cards move to a
 * strip of their own, the two picker rows fold into one "dinner" button), then reports sizes in window.__lay. */
(function () {
  "use strict";
  const LAY = +(new URLSearchParams(location.search).get("lay") || 0);
  if (!LAY) return;
  const SHAPE_SHORT = { long: "Long table", round: "Round table", corner: "Corner table", two: "Two tables" };
  const DIFF = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const chev = `<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const css = `
    .pickers { display: none !important; }
    .lay-row { display: flex; gap: 8px; align-items: center; width: 100%; }
    .lay-dinner { flex: 1; min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 6px; padding: 0 14px;
      border: 2.5px solid var(--ink); border-radius: 999px; background: var(--paper); box-shadow: 0 3px 0 var(--ledge); font: 600 1rem var(--font); color: var(--text); }
    .lay-dinner small { font-weight: 500; color: var(--muted); }
    .lay-row #new-btn { flex: none; width: 46px; height: 46px; min-height: 46px; padding: 0; justify-content: center; border-radius: 50%; } .lay-row #new-btn .hs-new-t { display: none; }
    .lay-row .hs-chip { flex: none; }
    #board-wrap { width: var(--lay-w) !important; max-width: none !important; border-radius: 0; border-left: 0; border-right: 0; margin-inline: auto; }
    #board { border-radius: 0; }
    .lay-tray { width: var(--lay-w); margin: 6px auto 0; background: #a8703f; border-block: 3px solid var(--ink); box-shadow: 0 3px 0 var(--ledge); }
    .lay-tray svg { display: block; width: 100%; height: auto; }
    .hint-slot { display: none; }
    .wishes-head { display: block !important; }
    .lay-strip .wishes { display: flex !important; overflow-x: auto; gap: 6px; padding-bottom: 2px; scrollbar-width: none; }
    .lay-strip .wish { flex: none; min-width: 104px; }
    .lay-one .wish.lay-off { display: none; }
    .lay-one .wishes-head { display: flex !important; justify-content: space-between; align-items: center; }
    .lay-all { font: 600 0.84rem var(--font); color: var(--text); border: 2px solid var(--ink); border-radius: 999px; background: var(--paper); padding: 6px 12px; box-shadow: 0 2px 0 var(--ledge); }
    .lay-one .wishes { grid-template-columns: 1fr 1fr 1fr !important; }
    #app { padding-left: 0 !important; padding-right: 0 !important; }
    .top, .wishes-box, .tools { padding-inline: 10px; box-sizing: border-box; }
    .tools .tool { min-height: 44px; }
    .hf .hf-tag { display: none; }
    .screen { gap: 6px !important; } .top { gap: 6px !important; }
    .wishes { grid-template-columns: repeat(3, 1fr) !important; gap: 5px !important; }
    .wish { justify-content: center; padding: 0 4px !important; min-height: 40px !important; }
    .wish .tx { display: none !important; }
    .lay-one .wishes { grid-template-columns: 1fr 1fr !important; }
    .lay-one .wish { justify-content: flex-start; min-height: 44px !important; }
    .lay-one .wish .tx { display: inline !important; }
    .wishes-head { font-size: 0.9rem; }`;
  function build() {
    const S = window.__seat; if (!S || !S.game) return setTimeout(build, 100);
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const g = S.game, p = g.puzzle;
    // one row: the dinner picker button, New, and the two status chips
    const top = document.querySelector(".top"), strip = top.querySelector(".hs-strip");
    const row = document.createElement("div"); row.className = "lay-row";
    row.innerHTML = `<button class="lay-dinner" aria-label="Change the dinner"><span>${SHAPE_SHORT[p.shape]} <small>· ${DIFF[p.diff]}</small></span>${chev}</button>`;
    row.appendChild(document.getElementById("new-btn"));
    top.insertBefore(row, strip);
    if (LAY !== 1) { row.appendChild(document.getElementById("prog")); strip.style.display = "none"; }
    // the board without its sideboard
    const board = document.getElementById("board"), vb = board.getAttribute("viewBox").split(" ").map(Number);
    const y0 = vb[1], hgt = 358 - y0;
    board.setAttribute("viewBox", `0 ${y0} 390 ${hgt}`);
    // the waiting cards in a strip of their own, drawn bigger
    const wait = []; for (let f = 0; f < p.n; f++) if (g.seat.indexOf(f) < 0) wait.push(f);
    const tray = document.createElement("div"); tray.className = "lay-tray";
    const tw = 390, k = Math.min(innerHeight < 700 ? 1.15 : 1.3, 370 / (wait.length * 48)), cw = 40 * k, gap = 8 * k, th = 58 * k + 8;
    let svg = `<svg viewBox="0 0 ${tw} ${th}"><rect x="6" y="5" width="${tw - 12}" height="${th - 10}" rx="4" fill="${ART.C.cloth}" stroke="${ART.OL}" stroke-width="1.6"/>`;
    const x0 = (tw - (wait.length * cw + (wait.length - 1) * gap)) / 2;
    wait.forEach((f, i) => { const id = p.ids[f]; svg += `<g transform="translate(${x0 + cw / 2 + i * (cw + gap)} ${th / 2 - 2}) scale(${k})">${ART.card(id, SEAT.NAME[id], PHOTOS.get(id), "lay" + f)}</g>`; });
    tray.innerHTML = svg + `</svg>`;
    document.getElementById("board-wrap").after(tray);
    // wishes
    const box = document.querySelector(".wishes-box"), head = document.getElementById("wishes-head");
    if (LAY === 2) { box.classList.add("lay-strip"); head.textContent = "Their wishes, swipe for more"; }
    if (LAY === 3) {
      box.classList.add("lay-one");
      // the selected friend: the first friend on the strip; their wishes only, and a button for all of them
      const f = wait[0], name = SEAT.NAME[p.ids[f]];
      const mine = p.wishes.map((w, i) => (w.a === f || w.b === f ? i : -1)).filter((i) => i >= 0);
      document.querySelectorAll(".wish").forEach((b) => { if (!mine.includes(+b.dataset.w)) b.classList.add("lay-off"); });
      head.innerHTML = `<span>${name}'s wishes</span><button class="lay-all">All wishes (${p.wishes.length})</button>`;
      // show the selection on the strip
      tray.querySelector(`svg g:nth-of-type(1)`).insertAdjacentHTML("afterbegin", `<rect x="-26" y="-34" width="52" height="66" rx="6" fill="none" stroke="#e0a93a" stroke-width="3.4"/>`);
    }
    fit();
    addEventListener("resize", fit);
  }
  function fit() {
    const wrap = document.getElementById("board-wrap"), H = innerHeight, W = innerWidth;
    document.documentElement.style.setProperty("--lay-w", W + "px");
    const used = [".top", ".lay-tray", ".wishes-box", ".tools"].reduce((s, q) => { const e = document.querySelector(q); return s + (e ? e.getBoundingClientRect().height : 0); }, 0);
    const vb = document.getElementById("board").viewBox.baseVal, gaps = 44;
    const bw = Math.min(W, Math.floor((H - used - gaps) * vb.width / vb.height));
    wrap.style.setProperty("width", bw + "px", "important");
    window.__lay = { board: Math.round(bw), card: Math.round((40 * bw) / 390), trayCard: Math.round(40 * Math.min(innerHeight < 700 ? 1.15 : 1.3, 370 / (Math.max(1, document.querySelectorAll(".lay-tray svg > g").length) * 48)) * document.querySelector(".lay-tray").getBoundingClientRect().width / document.querySelector(".lay-tray svg").viewBox.baseVal.width) };
  }
  addEventListener("load", () => setTimeout(build, 300));
})();
