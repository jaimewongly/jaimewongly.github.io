/* Weigh-In theme: Beetles, the summer fair. The beetle show on a sunny Sunville meadow: bunting, the striped-roof show
 * tent at the edge of the field, green and gold. The beetles are the real Beetle Match drawings
 * (../beetle-match/img/beetles/ and beetles.json, the same ones the museum's Beetle Hall shows), a fresh mix of the
 * 100 every puzzle. Win: the beetles march onto one long judging beam, lightest first, and it creaks a little lower
 * with each; the champ climbs the winner's block, a blue rosette swings on, and leaf confetti drifts down.
 *
 * Every theme file adds one entry to window.WEIGH_THEMES with the same fields (themes/gourds.js has them too):
 *   id, label, name, tag, cardTitle, one, many, winTitle, nextWord, help { intro, looks }, colours, icon,
 *   load() -> Promise of [{ id, name, src }]   every item, drawn in a square, nose or stalk up
 *   wall(w, h, R) -> SVG for the page wall       R: a seeded random 0..1
 *   orn -> the title plate ornament (SVG)
 *   win(stage, items, at, motion) -> the theme's own win show (see "the win show" below)
 *   prize(x, y, k) -> the prize drawn on the win card
 * No friends or hosts appear in the game (Jaime, 2026-12-31). */
(function () {
  "use strict";
  const OL = "#7a4e32";
  const T = (window.WEIGH_THEMES = window.WEIGH_THEMES || {});
  const BASE = "../beetle-match/img/";
  let list = null;
  function load() {
    if (list) return list;
    list = fetch(BASE + "beetles.json").then((r) => r.json()).then((a) => a.filter((b) => b && b.id && b.svg && b.name)
      .map((b) => ({ id: b.id, name: b.name, src: BASE + b.svg })));
    list.catch(() => { list = null; });
    return list;
  }
  const leaf = (x, y, r, rot, c) => `<path d="M${x} ${y}q${r} ${-r * 0.9} ${r * 2} 0q${-r} ${r * 0.9} ${-r * 2} 0z" fill="${c}" stroke="${OL}" stroke-width="1.5" transform="rotate(${rot} ${x} ${y})"/>`;
  const daisy = (x, y, r) => {
    let s = "";
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${(r * 0.62).toFixed(1)}" fill="#fbf3e4"/>`; }
    return s + `<circle cx="${x}" cy="${y}" r="${(r * 0.6).toFixed(1)}" fill="#f2c94c"/>`;
  };
  // the fair tent along the top of the page, behind the title: a peaked roof of canvas panels (the tent's own panels,
  // not a page background), a scalloped valance and a flag on the pole
  function topTent(w, panels, valance, flag) {
    const W = Math.min(w * 0.94, 470), cx = w / 2, peak = 2, eave = 64, n = 8, seg = W / n, L = cx - W / 2;
    let s = `<path d="M${cx} ${peak + 4}V${peak - 20}" stroke="${OL}" stroke-width="2.4"/>`;
    for (let i = 0; i < n; i++) {
      const a = L + i * seg;
      s += `<path d="M${cx} ${peak}L${a.toFixed(1)} ${eave}H${(a + seg).toFixed(1)}Z" fill="${panels[i % panels.length]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    }
    let v = `M${L} ${eave}H${L + W}V${eave + 6}`;
    for (let i = 0; i < n; i++) { const x = L + W - i * seg; v += `Q${(x - seg / 2).toFixed(1)} ${eave + 22} ${(x - seg).toFixed(1)} ${eave + 6}`; }
    s += `<path d="${v}Z" fill="${valance}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<circle cx="${cx}" cy="${peak + 2}" r="5" fill="${valance}" stroke="${OL}" stroke-width="1.8"/>`;
    return s;
  }
  // the page wall: a sunny meadow, the green-and-cream show tent along the top with bunting, daisies and clover
  function wall(w, h, R) {
    let s = `<rect width="${w}" height="${h}" fill="#d3e6c1"/>`;
    s += `<circle cx="${w - 36}" cy="100" r="22" fill="#f6dc7a"/>`;
    for (let y = 70; y < h - 60; y += 72) for (let x = 0; x < w + 60; x += 86) {
      const jx = x + (R() - 0.5) * 40 + ((y / 72) % 2 ? 43 : 0), jy = y + (R() - 0.5) * 30, r = R();
      if (r < 0.4) s += leaf(jx, jy, 5 + R() * 2, R() * 360, R() < 0.5 ? "#b9d79c" : "#c4dda9");
      else if (r < 0.7) s += `<g transform="translate(${jx.toFixed(0)} ${jy.toFixed(0)})" fill="#bdd8a3"><circle cx="0" cy="-3" r="3"/><circle cx="-3" cy="1.5" r="3"/><circle cx="3" cy="1.5" r="3"/></g>`;
      else s += daisy(jx, jy, 3.2);
    }
    s += `<path d="M0 ${h - 56}Q${w * 0.18} ${h - 78} ${w * 0.36} ${h - 60}T${w * 0.7} ${h - 62}T${w} ${h - 70}V${h}H0Z" fill="#b5d699"/>`;
    s += `<path d="M0 ${h - 28}Q${w * 0.3} ${h - 44} ${w * 0.55} ${h - 30}T${w} ${h - 34}V${h}H0Z" fill="#a3ca85"/>`;
    for (let i = 0; i < 7; i++) s += daisy(20 + R() * (w - 40), h - 14 - R() * 10, 3.4);
    s += topTent(w, ["#4f9a5a", "#fbf3e4"], "#f2c94c");
    const cols = ["#e86a5a", "#f2c94c", "#6fb3d9", "#8cc56a", "#c98bd6"];
    s += `<path d="M-10 4Q${w / 2} 30 ${w + 10} 4" fill="none" stroke="${OL}" stroke-width="2"/>`;
    const nf = Math.ceil(w / 37) + 1;
    for (let i = 0; i < nf; i++) {
      const x = 8 + i * 37, t = (x - w / 2) / (w / 2 + 10), yy = 4 + 24 * (1 - t * t) * 0.98;
      s += `<path d="M${x - 12} ${yy - 1}L${x + 12} ${yy - 1}L${x} ${yy + 19}Z" fill="${cols[i % cols.length]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
    return s;
  }
  // the blue rosette (flat, two tails)
  function rosette(x, y, r, c1 = "#5b8fd6", c2 = "#f2c94c") {
    const k = r / 17;
    let s = `<path d="M${x - 8 * k} ${y + r * 0.6}L${x - 15 * k} ${y + r + 26 * k}L${x - 7 * k} ${y + r + 21 * k}L${x - 2 * k} ${y + r + 30 * k}L${x + 2 * k} ${y + r * 0.6}Z" fill="${c1}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M${x + 8 * k} ${y + r * 0.6}L${x + 15 * k} ${y + r + 26 * k}L${x + 7 * k} ${y + r + 21 * k}L${x + 2 * k} ${y + r + 30 * k}L${x - 2 * k} ${y + r * 0.6}Z" fill="${c1}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`;
    let p = "";
    for (let i = 0; i < 24; i++) { const a = (i * Math.PI) / 12, rr = i % 2 ? r : r * 0.86; p += (i ? "L" : "M") + (x + Math.cos(a) * rr).toFixed(1) + " " + (y + Math.sin(a) * rr).toFixed(1); }
    return s + `<path d="${p}Z" fill="${c1}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="${c2}" stroke="${OL}" stroke-width="2"/>` +
      `<circle cx="${x}" cy="${y}" r="${r * 0.32}" fill="none" stroke="#c98a1e" stroke-width="1.6"/>`;
  }
  const orn = `<svg viewBox="0 0 40 40"><image href="${BASE}beetles/golden.svg" x="0" y="0" width="40" height="40"/></svg>`;

  /* ---------- the win show: the judging beam ----------
   * stage: an SVG <g> drawn in a 360 x 300 box; items: [{ src, name, w }] lightest first; at(sec, fn) schedules a step;
   * motion: false under reduced motion. Returns { end, beats, champAt, prizeAt, finish() }: the length, the moments
   * the sound follows, and the final picture (for a skip). Every piece is built once here, each parked where it ends
   * up inside a wrapper that keeps its place (never at 0,0); the steps only show and move them. */
  function win(stage, items, at, motion) {
    const n = items.length, W = 360, beamY = 200, x0 = 40, x1 = 262, gap = (x1 - x0) / Math.max(1, n - 1);
    const size = Math.min(58, gap * 0.95), bx = 318;
    let s = `<rect x="-300" y="-300" width="${W + 600}" height="900" fill="#d3e6c1"/>`;   // past the viewBox, so a tall table is filled too
    s += `<path d="M0 262Q90 248 180 260T360 256V300H0Z" fill="#b5d699"/><rect x="-300" y="290" width="${W + 600}" height="600" fill="#b5d699"/>`;
    s += `<g><path d="M60 20H300L290 37L300 54H60L70 37Z" fill="#f2c94c" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<text x="180" y="43" text-anchor="middle" font-size="17" font-weight="600" fill="#5a3a26">Heavyweight Class</text></g>`;
    // the judging beam on two trestles, a weight tag under every spot (it creaks lower as the beetles arrive)
    const leg = `M60 ${beamY + 10}L46 290M60 ${beamY + 10}L74 290M244 ${beamY + 10}L230 290M244 ${beamY + 10}L258 290`;
    s += `<path d="${leg}" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="${leg}" stroke="#c99a66" stroke-width="3" stroke-linecap="round"/>`;
    s += `<g class="wv-beam"><rect x="16" y="${beamY}" width="270" height="14" rx="5" fill="#e0b47a" stroke="${OL}" stroke-width="2.5"/>`;
    for (let i = 0; i < n; i++) {
      const cx = x0 + i * gap;
      s += `<g class="wv-tag" visibility="hidden"><rect x="${cx - 12}" y="${beamY + 20}" width="24" height="22" rx="6" fill="#fbf3e4" stroke="${OL}" stroke-width="2"/>` +
        `<text x="${cx}" y="${beamY + 36.5}" text-anchor="middle" font-size="14" font-weight="600" fill="#5a3a26">${items[i].w}</text></g>`;
    }
    for (let i = 0; i < n - 1; i++) {
      const cx = x0 + i * gap;
      s += `<g class="wv-b" transform="translate(${cx} ${beamY + 2})"><g class="wv-in" style="opacity:0"><image href="${items[i].src}" x="${-size / 2}" y="${-size}" width="${size}" height="${size}"/></g></g>`;
    }
    s += `</g>`;
    // the winner's block, with the champ on top
    s += `<g class="wv-block" visibility="hidden"><rect x="${bx - 28}" y="196" width="56" height="94" rx="6" fill="#c99a66" stroke="${OL}" stroke-width="2.5"/>` +
      `<rect x="${bx - 33}" y="186" width="66" height="14" rx="5" fill="#e0b47a" stroke="${OL}" stroke-width="2.5"/>` +
      `<text x="${bx}" y="252" text-anchor="middle" font-size="30" font-weight="700" fill="#fbf3e4">1</text></g>`;
    const cS = 74, last = items[n - 1];
    s += `<g class="wv-b" transform="translate(${bx} 188)"><g class="wv-champ" style="opacity:0"><image href="${last.src}" x="${-cS / 2}" y="${-cS}" width="${cS}" height="${cS}"/></g></g>`;
    s += `<g class="wv-tag" visibility="hidden"><rect x="${bx - 14}" y="206" width="28" height="24" rx="7" fill="#fbf3e4" stroke="${OL}" stroke-width="2"/>` +
      `<text x="${bx}" y="223.5" text-anchor="middle" font-size="15" font-weight="600" fill="#5a3a26">${last.w}</text></g>`;
    // the rosette swings on beside the champ
    s += `<g transform="translate(${bx - 40} 92)"><g class="wv-ros" style="opacity:0">${rosette(0, 0, 20)}</g></g>`;
    // leaf confetti: a fixed pool
    const cols = ["#8cc56a", "#b9d79c", "#f2c94c", "#e86a5a", "#6fb3d9"];
    for (let i = 0; i < 16; i++) {
      const x = 12 + ((i * 53) % 336), d = (i % 5) * 0.23;
      s += `<g transform="translate(${x} -14)"><g class="wv-leaf" style="animation-delay:${d}s">${leaf(-6, 0, 6, (i * 47) % 360, cols[i % cols.length])}</g></g>`;
    }
    stage.innerHTML = s;
    const q = (sel) => [...stage.querySelectorAll(sel)];
    const bs = q(".wv-in"), tags = q(".wv-tag"), beam = stage.querySelector(".wv-beam"), block = stage.querySelector(".wv-block");
    const champ = stage.querySelector(".wv-champ"), ros = stage.querySelector(".wv-ros");
    const sag = (k) => { beam.style.transition = "transform 0.35s cubic-bezier(.3,1.6,.5,1)"; beam.style.transform = `translateY(${(k * 1.3).toFixed(1)}px)`; };
    // the line-up: the beetles march in from the left, one by one, lightest first (more beetles march a little faster)
    const step = 3.2 / n, beats = [];
    for (let i = 0; i < n - 1; i++) {
      const t = 0.35 + i * step, el = bs[i];
      beats.push(t + 0.55);
      at(t, () => {
        el.style.opacity = "1";
        if (motion) el.animate([{ transform: `translateX(${-(x0 + i * gap) - 60}px)` }, { transform: "translateX(-6px) translateY(-4px)", offset: 0.85 }, { transform: "translateX(0)" }], { duration: 640, easing: "cubic-bezier(.3,.8,.4,1)" });
      });
      at(t + 0.6, () => { tags[i].setAttribute("visibility", "visible"); sag(i + 1); });
    }
    const tBlock = 0.35 + (n - 1) * step + 0.25, tHop = tBlock + 0.5, tRos = tHop + 0.85, tLeaves = tRos + 0.3, end = tLeaves + 1.9;
    beats.push(tHop + 0.4);
    at(tBlock, () => block.setAttribute("visibility", "visible"));
    at(tHop, () => {
      champ.style.opacity = "1";
      if (motion) champ.animate([{ transform: "translate(-80px, 30px) scale(0.8)" }, { transform: "translate(-30px, -50px) scale(1.05)", offset: 0.55 }, { transform: "translate(0, 6px) scale(1.08, 0.92)", offset: 0.82 }, { transform: "translate(0, 0)" }], { duration: 760, easing: "ease-out" });
    });
    at(tHop + 0.75, () => tags[n - 1].setAttribute("visibility", "visible"));
    at(tRos, () => { ros.style.opacity = "1"; if (motion) ros.classList.add("swing"); });
    at(tLeaves, () => { if (motion) q(".wv-leaf").forEach((l) => l.classList.add("fall")); });
    function finish() {
      bs.forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.opacity = "1"; });
      champ.getAnimations().forEach((a) => a.cancel()); champ.style.opacity = "1";
      tags.forEach((t) => t.setAttribute("visibility", "visible")); sag(n);
      block.setAttribute("visibility", "visible");
      ros.style.opacity = "1"; ros.classList.remove("swing");
      q(".wv-leaf").forEach((l) => l.classList.remove("fall"));
    }
    return { end, beats, champAt: tHop, prizeAt: tRos, finish };
  }

  T.beetles = {
    id: "beetles", label: "Beetles", name: "Beetle Weigh-In", tag: "a weighing puzzle", cardTitle: "Heavyweight Class",
    one: "beetle", many: "beetles", winTitle: "Heavyweight champ", nextWord: "Next show",
    help: {
      intro: "It's the summer beetle show at the Sunville fair. Every beetle has a secret weight, and the balance scales are the only way to tell.",
      looks: "Looks don't tell: a big beetle can be all puffed-up wing cases, and a tiny one can be the heavyweight.",
    },
    colours: { felt: "#3f8a5e", rail: "#b9824f", line: "#2f6e4a", wall: "#d3e6c1", title: "#3f7d4a", shadow: "#bcd7a8", tagc: "#5e7b45", shelf: "#e9c98e", shelfIn: "#f5e1b6", panel: "#fbf3e4",
      accent: "#f2c94c", accentLedge: "#b9902a", strip: "#3f6b3f", stripPaper: "#eef4e6", stripLine: "#86a873", cardTitle: "#3f7d4a" },
    // the theme's own touches on the page (js/app.js puts them in a <style>): the felt's fringe, the card's look
    css: [
      `.fringe { background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='42' height='22'%3E%3Cpath d='M0 1Q21 14 42 1V0H0Z' fill='%233f8a5e' stroke='%237a4e32' stroke-width='2'/%3E%3Cpath d='M21 7.6v5' stroke='%237a4e32' stroke-width='1.6'/%3E%3Cpath d='M17 21L21 11L25 21Z' fill='%23f2c94c' stroke='%237a4e32' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E"); }`,
      `.weigh-card { background: #3e5a4c; border: 7px solid #b9824f; outline: 2.5px solid var(--ink); outline-offset: -1px; box-shadow: 0 4px 0 #8a5a34; border-radius: 14px; }`,
      `.wc-title { color: #f1ead6; font-style: normal; }`,
      `.wc-sub { color: #c9d3c4; }`,
      `.wi .slot { border-color: #f1ead6; color: #f1ead6; }`,
      `.wi.has .slot { background: transparent; box-shadow: none; border-style: solid; }`,
      `.wi.sel .slot { border: 3px solid #f2c94c; background: #4d6b5b; box-shadow: none; }`,
      `.wi.done .slot { border-color: #b9dca0; color: #b9dca0; }`,
    ].join("\n"),
    icon: BASE + "beetles/ladybird.svg",
    load, wall, orn, win,
    prize: (x, y, k) => rosette(x, y, 17 * k),
  };
})();
