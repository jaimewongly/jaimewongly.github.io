/* Teacup Cryptics: the tea room behind the page (glow-up 7, 2026-12-29; colour pass glow-up 8).
 * A terracotta-rose wall papered with teacups, teapots and mint sprigs (behind every card), bunting either side of the title, wall shelves of house china and books
 * (house/js/props.js) placed only in open wall, clear of every control and line of text, a celadon wainscot with
 * arched panels under a cream chair rail, and honey floorboards where there's room. Art only: it never moves,
 * covers or resizes anything; game.js calls TeaRoom.draw() whenever the layout changes. */
(function () {
  const O = "#7a4e32";
  const R = { wall: "#eba896", wain: "#cfe3d3", panel: "#c1d9c6", panelLine: "#a3c4ab", rail: "#fff1dc", railDark: "#e8d0ad",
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
  // the print on the wall (glow-up 8): a wallpaper tile behind everything, cards and shelves sit on top of it. Two
  // columns 60px apart: teacups and teapots in one, mint sprigs and dots in the other, so even the narrow strips of wall
  // beside the board on a phone show the print.
  const PRINT = { tone: "#df927e", leaf: "#b5d6b6", dot: "#f3c2b0" };   // one-tone flat silhouettes, no outlines (like the cover's)
  const T = PRINT.tone;
  const CUP = `<path d="M2 6 h20 c0 8 -4 12 -10 12 s-10 -4 -10 -12z" fill="${T}"/><path d="M21 8.5 c5 0 5 6.5 0 6.5" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/><rect x="-1" y="18.5" width="26" height="3.4" rx="1.7" fill="${T}"/>`;
  const POT = `<ellipse cx="14" cy="13" rx="10" ry="8.5" fill="${T}"/><rect x="9" y="2.6" width="10" height="3.6" rx="1.8" fill="${T}"/><circle cx="14" cy="1.6" r="2.2" fill="${T}"/>` +
    `<path d="M22 12 L31 4.5 L32.5 6.5 L25.5 17 Z" fill="${T}" stroke="${T}" stroke-width="1.6" stroke-linejoin="round"/><path d="M5 8.5 c-6 0 -6 9 0 9" fill="none" stroke="${T}" stroke-width="3" stroke-linecap="round"/><rect x="6" y="20" width="16" height="3" rx="1.5" fill="${T}"/>`;
  const SPRIG = `<path d="M10 22 C10 12 12 6 16 2" fill="none" stroke="${T}" stroke-width="2" stroke-linecap="round"/><path d="M12 13 c-5 -1 -7 -4 -7 -7 c4 0 6 3 7 7z" fill="${PRINT.leaf}"/><path d="M14 8 c4 -2 7 -1 8 2 c-3 2 -6 1 -8 -2z" fill="${PRINT.leaf}"/>`;
  function pattern(id, oy) {
    const m = (x, y, r, d) => `<g transform="translate(${x} ${y}) rotate(${r} 12 11)">${d}</g>`;
    return `<defs><pattern id="${id}" width="120" height="120" patternUnits="userSpaceOnUse" patternTransform="translate(2 ${f1(oy || 0)})">` +
      m(2, 8, -8, CUP) + m(0, 70, 6, POT) + m(64, 36, 12, SPRIG) + m(62, 96, -14, SPRIG) +
      `<g fill="${PRINT.dot}"><circle cx="44" cy="24" r="2.6"/><circle cx="104" cy="84" r="2.6"/><circle cx="44" cy="100" r="2"/><circle cx="104" cy="12" r="2"/></g>` +
      `</pattern></defs>`;
  }
  // the bunting strung from each side of the screen to the title plate, in the wall behind the header buttons
  const FLAGS = ["#c6e8c8", "#fff0b8", "#fffaf3", "#ffdcb5"];
  function bunting(x0, x1, y0, y1, sag, start) {
    const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 22)), pt = (t) => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)];
    let g = `<path d="M${f1(x0)} ${f1(y0)} Q${f1((x0 + x1) / 2)} ${f1((y0 + y1) / 2 + sag * 2)} ${f1(x1)} ${f1(y1)}" fill="none" stroke="${O}" stroke-width="1.6"/>`;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pt((i + 0.15) / n), [bx, by] = pt((i + 0.85) / n), cx = (ax + bx) / 2, cy = (ay + by) / 2 + 13;
      g += `<path d="M${f1(ax)} ${f1(ay)} L${f1(bx)} ${f1(by)} L${f1(cx)} ${f1(cy)} Z" fill="${FLAGS[(i + start) % FLAGS.length]}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/>`;
    }
    return g;
  }
  // the room, w x h. o: top (where the wall starts), wainTop, floorTop (left off when past h), holes ([x, y, w, h] to keep clear)
  function room(w, h, o) {
    const holes = o.holes || [], top = o.top || 44;
    const wt = Math.round(o.wainTop), ft = Math.round(o.floorTop);
    const gap = (x, y, bw, bh) => Math.min(x + 8, w - x - bw + 8, y - top, ...holes.map(([hx, hy, hw, hh]) => Math.max(hx - (x + bw), x - (hx + hw), hy - (y + bh), y - (hy + hh))));
    let g = `${pattern("tcPrint", 0)}<rect width="${w}" height="${h}" fill="${R.wall}"/><rect width="${w}" height="${Math.min(h, wt)}" fill="url(#tcPrint)"/>`;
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
    return g + `</g>`;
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
    head();
  }
  // the header band is solid wall (the page scrolls under it), so it carries the same print, lined up with the page's,
  // and the bunting strung from each side to the title plate
  let headY = null;
  function head() {
    const t = document.querySelector(".top"), plate = document.querySelector(".top .hf-plate"); if (!t || !plate) return;
    let hs = document.getElementById("headRoom");
    if (!hs) { hs = document.createElementNS("http://www.w3.org/2000/svg", "svg"); hs.id = "headRoom"; hs.setAttribute("aria-hidden", "true"); t.prepend(hs); }
    const tr = t.getBoundingClientRect(), pr = plate.getBoundingClientRect(), w = Math.round(tr.width), h = Math.round(tr.height);
    headY = Math.round(tr.top + scrollY);
    const py = pr.top - tr.top, gap = 8, ys = Math.max(2, py - 18), ye = py + 7;
    let g = pattern("tcHeadPrint", -headY) + `<rect width="${w}" height="${h}" fill="${R.wall}"/><rect width="${w}" height="${h}" fill="url(#tcHeadPrint)"/>`;
    if (pr.left > 60) g += bunting(-2, pr.left + gap, ys, ye, 7, 0);
    if (w - pr.right > 60) g += bunting(pr.right - gap, w + 2, ye, ys, 7, 2);
    hs.setAttribute("viewBox", `0 0 ${w} ${h}`); hs.setAttribute("width", w); hs.setAttribute("height", h);
    hs.innerHTML = g;
  }
  addEventListener("scroll", () => {   // keep the header's print lined up with the page's as the page scrolls under it
    const t = document.querySelector(".top"), p = document.querySelector("#tcHeadPrint"); if (!t || !p || headY == null) return;
    const y = Math.round(t.getBoundingClientRect().top + scrollY); if (y === headY) return;
    headY = y; p.setAttribute("patternTransform", `translate(2 ${-y})`);
  }, { passive: true });
  function draw() { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }
  addEventListener("resize", draw);
  addEventListener("load", draw);
  window.TeaRoom = { draw, room, R };
})();
