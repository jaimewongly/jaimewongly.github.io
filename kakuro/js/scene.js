/* Dim Sums: the teahouse behind the game (glow-up 10, 2026-12-29). The wallpaper (a persimmon-lacquer coin lattice
 * with little gold plum blossoms) is css/style.css's page background, so it is there before any script runs. This
 * file adds the room on top of it, wherever the screen has open wall: a tea shelf along the bottom with stacked
 * bamboo steamers, teapots and tea bowls, a round moon window onto a bamboo grove, and paper lanterns on wall hooks.
 * Steamers, teapots, bowls and lanterns are the house drawings (house/js/props.js). Flat fills, one brown outline.
 * Nothing is ever placed under the game's own controls: TEAROOM.draw() measures them and fills only the open wall. */
window.TEAROOM = (function () {
  "use strict";
  const INK = "#7a4e32", f1 = (n) => Math.round(n * 10) / 10;
  const C = {
    wood: "#7c4428", woodD: "#64351f", woodL: "#965634", plank: "#c48e58", plankD: "#a8743f", plankL: "#d8a874",
    frame: "#6a3a22", frameL: "#8a5233", sky: "#cfe6d8", hill: "#9cc79a", hillD: "#86b484",
    bamboo: "#7fae5e", bambooD: "#5f8f45", bambooL: "#a5cc7c", leaf: "#6e9a52", gold: "#e0a95a", hook: "#c9a050",
  };
  const H = () => window.HOUSE_PROPS;
  let svgEl = null;

  // ---------- the moon window: a round wooden frame, a bamboo grove and soft hills outside, a lattice sill ----------
  function moonWindow(cx, cy, r) {
    const id = "mw" + Math.round(cx) + "_" + Math.round(cy);
    const ri = r * 0.84;
    let s = `<defs><clipPath id="${id}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(ri)}"/></clipPath></defs>`;
    s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${C.frame}" stroke="${INK}" stroke-width="3"/>`;
    s += `<g clip-path="url(#${id})"><rect x="${f1(cx - r)}" y="${f1(cy - r)}" width="${f1(2 * r)}" height="${f1(2 * r)}" fill="${C.sky}"/>`;
    // two soft hills
    s += `<path d="M${f1(cx - r)} ${f1(cy + ri * 0.35)}Q${f1(cx - ri * 0.35)} ${f1(cy - ri * 0.05)} ${f1(cx + ri * 0.15)} ${f1(cy + ri * 0.3)}Q${f1(cx + ri * 0.6)} ${f1(cy + ri * 0.08)} ${f1(cx + r)} ${f1(cy + ri * 0.25)}V${f1(cy + r)}H${f1(cx - r)}Z" fill="${C.hill}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${f1(cx - r)} ${f1(cy + ri * 0.62)}Q${f1(cx)} ${f1(cy + ri * 0.4)} ${f1(cx + r)} ${f1(cy + ri * 0.6)}V${f1(cy + r)}H${f1(cx - r)}Z" fill="${C.hillD}" stroke="${INK}" stroke-width="2"/>`;
    // bamboo stalks in front: segmented canes with a few long leaves
    const canes = [[-0.62, 0.075, 0], [-0.4, 0.06, 1], [0.38, 0.07, 2], [0.6, 0.055, 3]];
    for (const [dx, wf, k] of canes) {
      const x = cx + dx * ri, cw = Math.max(5, wf * r);
      s += `<rect x="${f1(x - cw / 2)}" y="${f1(cy - r)}" width="${f1(cw)}" height="${f1(2 * r)}" fill="${k % 2 ? C.bambooD : C.bamboo}" stroke="${INK}" stroke-width="2"/>`;
      s += `<path d="M${f1(x - cw / 2 + cw * 0.28)} ${f1(cy - r)}V${f1(cy + r)}" stroke="${C.bambooL}" stroke-width="${f1(Math.max(1.4, cw * 0.18))}"/>`;
      for (let j = 0; j < 4; j++) {
        const y = cy - r + ((j + 0.5 + k * 0.27) % 4) * (r / 2);
        s += `<path d="M${f1(x - cw / 2 - 1)} ${f1(y)}H${f1(x + cw / 2 + 1)}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
        if (j % 2 === k % 2) {   // a leaf off this joint, pointing inward
          const dir = dx < 0 ? 1 : -1, L = r * 0.3;
          const tx = x + dir * L, ty = y - L * 0.32;
          s += `<path d="M${f1(x + dir * cw / 2)} ${f1(y - 1)}Q${f1(x + dir * L * 0.5)} ${f1(y - L * 0.36)} ${f1(tx)} ${f1(ty)}Q${f1(x + dir * L * 0.55)} ${f1(y - L * 0.02)} ${f1(x + dir * cw / 2)} ${f1(y + 1.5)}Z" fill="${C.leaf}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
        }
      }
    }
    s += `</g>`;
    s += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(ri)}" fill="none" stroke="${INK}" stroke-width="3"/>`;
    // a wooden sill under the ring, on two little corbels
    const sw = r * 1.3, sy = cy + r - r * 0.06, st = Math.max(8, r * 0.09);
    s += `<path d="M${f1(cx - sw * 0.34)} ${f1(sy + st)}v${f1(st * 0.9)}h${f1(st * 0.9)}M${f1(cx + sw * 0.34)} ${f1(sy + st)}v${f1(st * 0.9)}h${f1(-st * 0.9)}" fill="none" stroke="${INK}" stroke-width="${f1(st * 0.55 + 2)}" stroke-linejoin="round"/>`;
    s += `<path d="M${f1(cx - sw * 0.34)} ${f1(sy + st)}v${f1(st * 0.9)}h${f1(st * 0.9)}M${f1(cx + sw * 0.34)} ${f1(sy + st)}v${f1(st * 0.9)}h${f1(-st * 0.9)}" fill="none" stroke="${C.frame}" stroke-width="${f1(st * 0.55)}" stroke-linejoin="round"/>`;
    s += `<rect x="${f1(cx - sw / 2)}" y="${f1(sy)}" width="${f1(sw)}" height="${f1(st)}" rx="3" fill="${C.plank}" stroke="${INK}" stroke-width="2.4"/>`;
    s += `<path d="M${f1(cx - sw / 2 + 5)} ${f1(sy + st * 0.33)}H${f1(cx + sw / 2 - 5)}" stroke="${C.plankL}" stroke-width="2" stroke-linecap="round"/>`;
    // four gold studs round the frame
    for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + i * Math.PI / 2, rr = (r + ri) / 2; s += `<circle cx="${f1(cx + rr * Math.cos(t))}" cy="${f1(cy + rr * Math.sin(t))}" r="${f1(Math.max(2.4, r * 0.035))}" fill="${C.gold}" stroke="${INK}" stroke-width="1.4"/>`; }
    return s;
  }

  // ---------- a lantern on a wall bracket: a walnut back plate on the wall, a curled arm, the house paper lantern ----------
  function lantern(x, y, size, side) {   // (x, y) = the arm's tip the cord hangs from; side = which way the wall plate is (-1 left, 1 right)
    const top = y + size * 0.2, arm = size * 0.5, px = x + side * arm, ph = size * 0.34;
    let s = `<rect x="${f1(px - 4)}" y="${f1(y - ph * 0.35)}" width="8" height="${f1(ph)}" rx="3" fill="${C.wood}" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${f1(px)} ${f1(y)}H${f1(x)}M${f1(px)} ${f1(y + ph * 0.45)}Q${f1(px - side * arm * 0.55)} ${f1(y + ph * 0.4)} ${f1(px - side * arm * 0.6)} ${f1(y)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M${f1(px)} ${f1(y)}H${f1(x)}M${f1(px)} ${f1(y + ph * 0.45)}Q${f1(px - side * arm * 0.55)} ${f1(y + ph * 0.4)} ${f1(px - side * arm * 0.6)} ${f1(y)}" fill="none" stroke="${C.hook}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M${f1(x)} ${f1(y + 1)}V${f1(top + 2)}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.8" fill="${C.hook}" stroke="${INK}" stroke-width="1.4"/>`;
    return s + H().svg("lantern", { x, y: top + size, size, variant: 0 });
  }

  // ---------- the tea shelf: a wooden ledge on two brackets, a wainscot below it ----------
  function shelf(w, h, y) {
    let s = `<rect x="-4" y="${f1(y + 10)}" width="${w + 8}" height="${f1(h - y)}" fill="${C.wood}"/>`;
    const n = Math.max(2, Math.round(w / 130)), pw = w / n;
    for (let i = 0; i < n; i++) {   // recessed panels in the wainscot, as far as the screen goes
      const x = i * pw + 10, top = y + 22;
      if (h - top < 18) break;
      s += `<rect x="${f1(x)}" y="${f1(top)}" width="${f1(pw - 20)}" height="${f1(Math.min(90, h - top + 30))}" rx="6" fill="${C.woodD}" stroke="#4e2414" stroke-width="2"/>`;
      s += `<path d="M${f1(x + 7)} ${f1(top + 5)}H${f1(x + pw - 27)}" stroke="${C.woodL}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    s += `<rect x="-6" y="${f1(y)}" width="${w + 12}" height="10" fill="${C.plank}" stroke="${INK}" stroke-width="2.6"/>`;
    s += `<path d="M0 ${f1(y + 3.4)}H${w}" stroke="${C.plankL}" stroke-width="2" stroke-linecap="round"/>`;
    s += `<rect x="-6" y="${f1(y + 10)}" width="${w + 12}" height="6" fill="${C.plankD}" stroke="${INK}" stroke-width="2.2"/>`;
    return s;
  }
  // what stands on the shelf, in order across it: each is (x, baseY, size) -> svg, with its width and height per size
  const SHELF_ITEMS = [
    { w: 0.84, h: 1.18, draw: (x, y, s) => H().svg("steamer", { x, y, size: s }) + H().svg("steamer", { x, y: y - s * 0.48, size: s }) },   // a tall stack
    { w: 1.05, h: 0.85, draw: (x, y, s) => H().svg("teapot", { x, y, size: s, variant: 2 }) },
    { w: 0.92, h: 0.42, draw: (x, y, s) => H().svg("tea-bowl", { x: x - s * 0.15, y, size: s * 0.7, variant: 0 }) + H().svg("tea-bowl", { x: x + s * 0.17, y, size: s * 0.7, variant: 2 }) },
    { w: 0.84, h: 0.76, draw: (x, y, s) => H().svg("steamer", { x, y, size: s }) },
    { w: 1.05, h: 0.85, draw: (x, y, s) => H().svg("teapot", { x, y, size: s, variant: 1 }) },
    { w: 0.84, h: 1.18, draw: (x, y, s) => H().svg("steamer", { x, y, size: s }) + H().svg("steamer", { x, y: y - s * 0.48, size: s }) },
    { w: 0.92, h: 0.42, draw: (x, y, s) => H().svg("tea-bowl", { x: x - s * 0.15, y, size: s * 0.7, variant: 1 }) + H().svg("tea-bowl", { x: x + s * 0.17, y, size: s * 0.7, variant: 0 }) },
  ];

  const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const pad = (r, m) => ({ x: r.x - m, y: r.y - m, w: r.w + 2 * m, h: r.h + 2 * m });

  // busy: the rectangles the game's own controls cover (screen px)
  function build(w, h, busy) {
    const clear = (r) => !busy.some((b) => hits(r, b));
    let back = "", front = "";
    const taken = [];
    // the shelf: a plank along the very bottom; each item stands where the wall above it is open, as tall as fits
    const contentBottom = busy.reduce((m, b) => Math.max(m, b.y + b.h), 0);
    const lowest = (x0, x1) => busy.reduce((m, b) => (b.x < x1 && x0 < b.x + b.w ? Math.max(m, b.y + b.h) : m), 0);
    let shelfY = null;
    {
      shelfY = Math.round(h - Math.max(18, Math.min((h - contentBottom) * 0.22, 46)));
      const base = Math.max(64, Math.min(104, w / 6.2));
      const gap = base * 0.24;
      const items = [];
      let total = 0;
      for (let i = 0; i < 30; i++) { const it = SHELF_ITEMS[i % SHELF_ITEMS.length]; if (total + it.w * base > w - 20) break; total += it.w * base + gap; items.push(it); }
      const used = items.reduce((m, it) => m + it.w * base, 0), sp = items.length > 1 ? (w - 20 - used) / (items.length - 1) : 0;
      let x = 10;
      for (const it of items) {
        const iw = it.w * base, room = shelfY - lowest(x - 4, x + iw + 4) - 10;
        const sz = Math.min(base, room / it.h);
        if (sz >= 50) {
          // a narrower drawing is centred in its slot
          front += it.draw(x + iw / 2, shelfY + 1, sz);
          taken.push({ x: x + iw / 2 - (it.w * sz) / 2, y: shelfY - it.h * sz, w: it.w * sz, h: it.h * sz });
        }
        x += iw + sp;
      }
      if (front || h - contentBottom >= 30) back += shelf(w, h, shelfY); else shelfY = null;
    }
    const floorY = shelfY == null ? h : shelfY;
    // the moon window: the biggest round one that fits in open wall, clear of the controls and the shelf's teaware
    const winTop = 8, winBottom = floorY - 6;
    const okRound = (cx, cy, r) => {
      const box = { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r + r * 0.2 };   // the sill hangs a little below the ring
      return cx - r >= 10 && cx + r <= w - 10 && cy - r >= winTop && box.y + box.h <= winBottom && clear(pad(box, 14)) && !taken.some((t) => hits(pad(box, 8), t));
    };
    let best = null;
    for (let r = Math.min(230, w * (w < 700 ? 0.26 : 0.3)); r >= 52 && !best; r -= 6) {
      const step = Math.max(8, r / 6);
      let pick = null, score = -1e9;
      for (let cy = winTop + r; cy <= winBottom - r; cy += step) for (let cx = r + 10; cx <= w - r - 10; cx += step) {
        if (!okRound(cx, cy, r)) continue;
        const sc = -Math.abs(cx - w / 2) * 0.6 - Math.abs(cy - (winTop + winBottom) / 2) * 0.4;
        if (sc > score) { score = sc; pick = { cx, cy, r }; }
      }
      best = pick;
    }
    let winRect = null;
    if (best) { back += moonWindow(best.cx, best.cy, best.r); winRect = { x: best.cx - best.r * 0.66, y: best.cy + best.r * 0.8, w: best.r * 1.32, h: best.r * 0.4 }; taken.push(winRect); }   // the sill (the ring is checked as a circle)
    // lanterns on wall brackets, always as a matching pair at one height: either side of the window, or else on the two side walls
    const lanternBox = (x, y, s, side) => { const px = x + side * s * 0.5, l = Math.min(x - s * 0.55, px - 6), r = Math.max(x + s * 0.55, px + 6); return { x: l, y: y - s * 0.2, w: r - l, h: s * 1.45 }; };
    const offWindow = (b) => { if (!best) return true; const nx = Math.max(b.x, Math.min(best.cx, b.x + b.w)), ny = Math.max(b.y, Math.min(best.cy, b.y + b.h)); return Math.hypot(nx - best.cx, ny - best.cy) > best.r + 6; };
    const lanternFits = (x, y, s, side) => {
      const box = lanternBox(x, y, s, side);
      return box.x >= 10 && box.x + box.w <= w - 10 && box.y >= 6 && box.y + box.h <= floorY - 8 && clear(pad(box, 8)) && offWindow(box) && !taken.some((t) => hits(pad(box, 6), t));
    };
    const pairAt = (xl, xr, y, s) => lanternFits(xl, y, s, -1) && lanternFits(xr, y, s, 1);
    const hangPair = (xl, xr, y, s) => { back += lantern(xl, y, s, -1) + lantern(xr, y, s, 1); };
    let done = false;
    if (best) {
      for (let s = Math.max(48, Math.min(84, best.r * 0.6)); s >= 40 && !done; s -= 6) {
        const d = best.r + s * 0.6 + 6, y = best.cy - best.r * 0.5;
        if (pairAt(best.cx - d, best.cx + d, y, s)) { hangPair(best.cx - d, best.cx + d, y, s); done = true; }
      }
    }
    if (!done && w >= 700) for (let s = 76; s >= 48 && !done; s -= 8) {
      for (let y = 24; y < floorY * 0.5 && !done; y += 12) for (let x = s * 1.2; x < w / 2 - s && !done; x += 10) {
        if (pairAt(x, w - x, y, s)) { hangPair(x, w - x, y, s); done = true; }
      }
    }
    return back + front;
  }

  function rectOf(el, m = 0) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: r.left - m, y: r.top - m, w: r.width + 2 * m, h: r.height + 2 * m };
  }
  function draw() {
    if (!window.HOUSE_PROPS) return;
    if (!svgEl) {
      svgEl = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svgEl.id = "tearoom"; svgEl.setAttribute("aria-hidden", "true");
      document.body.prepend(svgEl);
    }
    const w = document.documentElement.clientWidth, h = innerHeight;
    const sel = ["#menu:not(.hidden) .hf", "#menu:not(.hidden) .pickers", "#menu:not(.hidden) .panel", "#play:not(.hidden) .hf", "#play:not(.hidden) .board-wrap", "#play:not(.hidden) .tip", "#play:not(.hidden) .helper", "#play:not(.hidden) .pad", "#play:not(.hidden) .tools"];
    const busy = [];
    for (const q of sel) document.querySelectorAll(q).forEach((e) => { const r = rectOf(e, 2); if (r) busy.push(r); });
    // the title plate's ornament pokes above the plate
    const orn = document.querySelector("#menu:not(.hidden) .hf-orn"); const ro = rectOf(orn, 2); if (ro) busy.push(ro);
    svgEl.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svgEl.setAttribute("width", w); svgEl.setAttribute("height", h);
    svgEl.innerHTML = build(w, h, busy);
  }
  let queued = 0;
  function soon() { if (queued) return; queued = requestAnimationFrame(() => { queued = 0; draw(); }); }
  function watch() {
    addEventListener("resize", soon);
    if (window.ResizeObserver) { const ro = new ResizeObserver(soon); ["menu", "play", "wrap"].forEach((id) => { const e = document.getElementById(id); if (e) ro.observe(e); }); document.querySelectorAll(".side, .panel").forEach((e) => ro.observe(e)); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
    soon();
  }
  return { draw, watch, build, moonWindow, lantern };
})();
