/* Teacup Cryptics: the tea room behind the page (glow-up 7, 2026-12-29).
 * A flat apricot wall with a sparse print of teacups and sprigs, wall shelves of house china and books
 * (house/js/props.js) placed only in open wall, clear of every control and line of text, a celadon wainscot with
 * arched panels under a cream chair rail, and honey floorboards where there's room. Art only: it never moves,
 * covers or resizes anything; game.js calls TeaRoom.draw() whenever the layout changes. */
(function () {
  const O = "#7a4e32";
  const R = { wall: "#fcebd9", wain: "#cfe3d3", panel: "#c1d9c6", panelLine: "#a3c4ab", rail: "#fff1dc", railDark: "#e8d0ad",
    floor: "#e7b57d", floorDark: "#c98f55", shelf: "#dda36a", shelfLip: "#c58a52" };
  const f1 = (v) => (+v).toFixed(1);
  const propAt = (name, variant, x, y, size) => window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, { x, y, size, variant }) : "";

  // a wall shelf, its top at (x, y), k = its scale (150k wide, its props 40k tall)
  const SETS = [[["teapot", 0], ["teacup", 0], ["cake-stand", 0]], [["book", 1], ["posy", 0], ["teacup", 2]],
    [["teacup", 1], ["teapot", 2], ["cupcake", 1]], [["book", 0], ["teacup", 0], ["posy", 2]]];
  function shelf(x, y, k, set) {
    const w = 150 * k, l = x - w / 2, sw = f1(Math.max(1.6, 2.2 * k));
    let g = "";
    for (const bx of [l + w * 0.2, l + w * 0.8]) g += `<path d="M${f1(bx - 5 * k)} ${f1(y + 8 * k)} h${f1(10 * k)} v${f1(2 * k)} q${f1(-1 * k)} ${f1(6 * k)} ${f1(-7 * k)} ${f1(7.5 * k)} h${f1(-3 * k)} z" fill="${R.shelfLip}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    SETS[set % SETS.length].forEach(([n, v], i) => { g += propAt(n, v, x + (i - 1) * 46 * k, y + 0.6 * k, 40 * k); });
    g += `<rect x="${f1(l)}" y="${f1(y)}" width="${f1(w)}" height="${f1(8 * k)}" rx="${f1(2.4 * k)}" fill="${R.shelf}" stroke="${O}" stroke-width="${sw}"/>`;
    g += `<path d="M${f1(l + 3 * k)} ${f1(y + 2.8 * k)} H${f1(l + w - 3 * k)}" stroke="#eabd88" stroke-width="${f1(1.6 * k)}" stroke-linecap="round"/>`;
    return g;
  }
  // the print on the wall: a teacup, a sprig, a little teapot and a few dots, far apart in soft lines. Each motif is
  // drawn on its own and only where it sits wholly in open wall, so none peeks out from behind a card or the screen edge.
  const MOTIFS = [
    [22, 26, 28, 24, `<g transform="rotate(-8 12 12)"><path d="M2 6 h20 c0 8 -4 12 -10 12 s-10 -4 -10 -12z" fill="#f7dcc4"/><path d="M22 8 c5 0 5 7 0 7"/><path d="M-1 20 h26"/></g>`],
    [116, 30, 24, 24, `<g transform="rotate(12 12 12)"><path d="M10 22 C10 12 12 6 16 2"/><path d="M12 13 c-5 -1 -7 -4 -7 -7 c4 0 6 3 7 7z" fill="#f4e0c8"/><path d="M14 8 c4 -2 7 -1 8 2 c-3 2 -6 1 -8 -2z" fill="#f4e0c8"/></g>`],
    [96, 104, 32, 22, `<g transform="rotate(-6 14 10)"><path d="M4 10 c0 -6 4 -9 10 -9 s10 3 10 9 c0 6 -4 9 -10 9 s-10 -3 -10 -9z" fill="#f7dcc4"/><path d="M24 9 c4 -1 6 -4 7 -7 M4 7 c-4 0 -4 7 0 8 M11 0 h6"/></g>`],
    [37, 121, 6, 6, `<circle cx="3" cy="3" r="3" fill="#f1d3b4" stroke="none"/>`],
    [157, 77, 5, 5, `<circle cx="2.5" cy="2.5" r="2.5" fill="#f1d3b4" stroke="none"/>`],
    [68, 68, 4, 4, `<circle cx="2" cy="2" r="2" fill="#f1d3b4" stroke="none"/>`]];
  function print(w, top, end, open) {
    const P = 180, y0 = end - 150 - Math.ceil((end - 150 - top) / P) * P;   // the rows end above the rail
    let g = `<g fill="none" stroke="#ecc8a6" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">`;
    for (let ty = y0; ty < end; ty += P) for (let tx = 0; tx < w; tx += P) for (const [mx, my, mw, mh, d] of MOTIFS) {
      const x = tx + mx, y = ty + my;
      if (y < top || y + mh > end - 8 || open(x - 2, y - 2, mw + 4, mh + 4) < 8) continue;
      g += `<g transform="translate(${x} ${y})">${d}</g>`;
    }
    return g + `</g>`;
  }

  // the room, w x h. o: top (where the wall starts), wainTop, floorTop (left off when past h), holes ([x, y, w, h] to keep clear)
  function room(w, h, o) {
    const holes = o.holes || [], top = o.top || 44;
    const wt = Math.round(o.wainTop), ft = Math.round(o.floorTop);
    const gap = (x, y, bw, bh) => Math.min(x + 8, w - x - bw + 8, y - top, ...holes.map(([hx, hy, hw, hh]) => Math.max(hx - (x + bw), x - (hx + hw), hy - (y + bh), y - (hy + hh))));
    let g = `<rect width="${w}" height="${h}" fill="${R.wall}"/>@@PRINT@@`;   // the print goes in last, clear of the shelves too
    if (wt < h) {
      g += `<rect x="-4" y="${wt}" width="${w + 8}" height="${Math.max(0, Math.min(h, ft) - wt + 4)}" fill="${R.wain}"/>`;
      const ph = Math.min(ft, h) - wt - 26, np = Math.max(1, Math.round(w / 76)), step = w / np;
      if (ph >= 22) for (let i = 0; i < np; i++) {
        const x = i * step + 9, ww = step - 18, y = wt + 15, r = Math.min(ww / 2, ph * 0.5, 24);
        g += `<path d="M${f1(x)} ${f1(y + ph)} V${f1(y + r)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(-r)} H${f1(x + ww - r)} a${f1(r)} ${f1(r)} 0 0 1 ${f1(r)} ${f1(r)} V${f1(y + ph)} Z" fill="${R.panel}" stroke="${R.panelLine}" stroke-width="2"/>`;
      }
      g += `<rect x="-4" y="${wt - 3}" width="${w + 8}" height="9" rx="3" fill="${R.rail}" stroke="${O}" stroke-width="2.4"/><path d="M0 ${wt + 3.4} H${w}" stroke="${R.railDark}" stroke-width="1.6"/>`;
    }
    if (ft < h) {
      g += `<rect x="-4" y="${ft - 10}" width="${w + 8}" height="12" fill="${R.rail}" stroke="${O}" stroke-width="2.4"/>`;
      g += `<rect x="-4" y="${ft + 2}" width="${w + 8}" height="${h - ft + 4}" fill="${R.floor}" stroke="${O}" stroke-width="2.4"/>`;
      const fh = h - ft - 2, rows = Math.max(1, Math.min(7, Math.round(fh / 15))), rh = fh / rows;
      for (let r = 0; r < rows; r++) {
        const y = ft + 2 + r * rh;
        if (r) g += `<path d="M0 ${f1(y)} H${w}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
        for (let x = [60, 170, 115, 225][r % 4]; x < w; x += 220) g += `<path d="M${x} ${f1(y)} V${f1(y + rh)}" stroke="${R.floorDark}" stroke-width="1.6"/>`;
      }
    }
    g += `<g class="decor">`;
    // ferns on the floor at the ends of the room
    if (ft < h && h - ft >= 40) {
      const k = Math.min(1.5, Math.max(0.9, (h - ft) / 50)), by = Math.min(h - 8, ft + (h - ft) * 0.62);
      for (const [n, v, x] of [["fern-pot", 0, Math.max(40 * k, w * 0.08)], ["sword-fern", 1, w - Math.max(40 * k, w * 0.08)]]) {
        const s = 64 * k; if (gap(x - s / 2, by - s, s, s) >= 4) g += propAt(n, v, x, by, s);
      }
    }
    // wall shelves in the roomiest open wall above the rail: at least 8px clear of every control and of each other
    const placed = [], wallEnd = Math.min(wt, h) - 8;
    for (let n = 0; n < (o.shelves == null ? 2 : o.shelves); n++) {
      let best = null;
      for (const k of [1.3, 1.15, 1, 0.9]) {
        const bw = 150 * k, up = 42 * k, down = 18 * k;
        for (let y = top + up + 4; y + down < wallEnd; y += 3) for (let x = bw / 2 + 6; x + bw / 2 + 6 <= w; x += 8) {
          let c = gap(x - bw / 2, y - up, bw, up + down);
          for (const [px, py2, pw2, ph2] of placed) c = Math.min(c, Math.max(px - (x + bw / 2), x - bw / 2 - (px + pw2), py2 - (y + down), y - up - (py2 + ph2)) - 30);
          if (c < 14) continue;
          const other = placed.length && (x < w / 2) !== (placed[0][0] + placed[0][2] / 2 < w / 2) ? 25 : 0;   // the second shelf goes on the other side
          const score = k * 40 + Math.min(c, 30) - Math.abs(x - w / 2) * 0.02 + other;
          if (!best || score > best.score) best = { x, y, k, score, box: [x - bw / 2, y - up, bw, up + down] };
        }
        if (best) break;
      }
      if (!best) break;
      placed.push(best.box);
      g += shelf(best.x, best.y, best.k, n + (o.set || 0));
    }
    const open = (x, y, bw, bh) => Math.min(gap(x, y, bw, bh), ...placed.map(([px, py2, pw2, ph2]) => Math.max(px - (x + bw), x - (px + pw2), py2 - (y + bh), y - (py2 + ph2))));
    return g.replace("@@PRINT@@", print(w, top, Math.min(h, wt), open)) + `</g>`;
  }

  // lay the room out for the screen as it is now
  const HOLES = ".hf-plate, .hf-btn, .clue-bar, .grid-box, .tools, .hint-line:not(:empty), .lists, .keyboard, .hello, .list-head, .pz-card, .rules-btn, .more-soon";
  let raf = 0;
  function paint() {
    const el = document.getElementById("room"); if (!el) return;
    const de = document.documentElement, W = de.clientWidth, H = innerHeight, sy = scrollY, holes = [];
    el.style.height = "0px";   // measure the page without the room in it
    const total = Math.max(H, de.scrollHeight);
    document.querySelectorAll(HOLES).forEach((e) => {
      if (e.closest("[hidden]")) return;
      const r = e.getBoundingClientRect(); if (r.width && r.height) holes.push([r.left, r.top + sy, r.width, r.height]); });
    const top = document.querySelector(".top").getBoundingClientRect().bottom + sy + 4;
    const playing = document.body.classList.contains("playing"), kb = document.body.classList.contains("has-kb");
    const row = matchMedia("(min-width: 900px) and (orientation: landscape)").matches;
    const last = Math.max(0, ...holes.map(([, y, , hh]) => y + hh));
    let wainTop, floorTop;
    if (playing && kb && !row) {   // phones and standing iPads: the keys are the wainscot (css), the wall runs down to them
      wainTop = total + 20; floorTop = total + 40;
    } else if (playing) {   // board left, lists right: a wainscot along the bottom, a floor if there's room under everything
      wainTop = last + 14;   // under every control, or not at all
      floorTop = total - wainTop >= 110 ? total - 56 : total + 20;
    } else {   // the puzzle list: the wainscot starts under the last card and the floor comes if there's room
      wainTop = Math.max(last + 18, total - 150);
      floorTop = total - wainTop >= 110 ? total - 56 : total + 20;
    }
    el.setAttribute("viewBox", `0 0 ${W} ${Math.round(total)}`);
    el.style.width = W + "px"; el.style.height = Math.round(total) + "px";
    el.innerHTML = room(W, Math.round(total), { top, wainTop, floorTop, holes, set: playing ? 0 : 2 });
  }
  function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }
  addEventListener("resize", draw);
  addEventListener("load", draw);
  window.TeaRoom = { draw, room, R };
})();
