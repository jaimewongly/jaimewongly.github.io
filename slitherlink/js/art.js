// All the look-and-words of the theme, in one place: Choo-Choo Circuit, a wooden toy train track.
// House style: flat fills, the warm brown outline, dot eyes and pink cheeks; no gradients or gloss.
// The game's name lives here once (also update <title> and the og tags in index.html if it changes).
window.THEME = (() => {
  "use strict";
  const O = "#7a4e32";

  // the wooden toy engine (Jaime's pick, round 3): chunky blocks in red, teal and yellow, peg wheels,
  // an open cab with the conductor bear, and puffs of steam trailing back from the chimney.
  // Drawn in its own units: facing right, wheels resting on y = 0, about 46 wide and 37 tall with the steam.
  const ow = 0.7;
  const bear = (pose, attrs = "") => window.MASCOTS ? MASCOTS.build(MASCOTS.A.conductor, pose, { attrs }) : "";
  const bearIn = (pose, x, y, w) => bear(pose).replace(/viewBox="[^"]*"/, 'viewBox="0 14 200 196"')
    .replace("<svg ", `<svg x="${x}" y="${y}" width="${w}" height="${w * 12.25 / 12.5}" `);
  const face = (x, y) =>
    `<ellipse cx="${x}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/><ellipse cx="${x + 4.2}" cy="${y}" rx=".9" ry="1.3" fill="${O}"/>` +
    `<ellipse cx="${x - 1.5}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/><ellipse cx="${x + 5.7}" cy="${y + 2.6}" rx="1.4" ry=".85" fill="#ffb0c0"/>` +
    `<path d="M${x + 1.3},${y + 2.1} q.8,.95 1.7,0" fill="none" stroke="${O}" stroke-width=".63" stroke-linecap="round"/>`;
  const puff = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf3" stroke="${O}" stroke-width=".6"/>`;
  const wheel = x => `<circle cx="${x}" cy="-4.4" r="4.4" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/><circle cx="${x}" cy="-4.4" r="1.6" fill="#ffd36b" stroke="${O}" stroke-width=".5"/>`;
  const toy = (pose, steam = true) =>
    (steam ? puff(-0.8, -33.4, 2.2) + puff(5, -33, 3) + puff(10.6, -30.6, 2.2) : "") +
    `<rect x="11" y="-25" width="5" height="8" rx="1" fill="#4f4466" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="9.8" y="-27.6" width="7.4" height="3" rx="1.3" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-19" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
    `<rect x="-4.2" y="-26" width="2.2" height="17" fill="#3f9e90" stroke="${O}" stroke-width=".5"/>` +
    bearIn(pose, -20, -25.4, 15.5) +
    `<rect x="-20" y="-13.2" width="18.6" height="6" rx="1.4" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-16.6" y="-11.3" width="11.6" height="2.1" rx="1" fill="#ffd36b"/>` +
    `<rect x="-22" y="-29.6" width="22.6" height="4" rx="1.8" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
    `<path d="M-2.4,-18 H12.8 a5.4,5.4 0 0 1 0,10.8 H-2.4 Z" fill="#ff7a6b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="1.6" y="-17.8" width="1.8" height="10.4" fill="#ffd36b"/>` +
    face(8.6, -13.6) +
    `<circle cx="19.6" cy="-12.6" r="2.4" fill="#ffd36b" stroke="${O}" stroke-width="${ow}"/>` +
    `<rect x="-21.5" y="-8.6" width="43" height="4.4" rx="2" fill="#3f9e90" stroke="${O}" stroke-width="${ow}"/>` +
    `<circle cx="-22.6" cy="-6.4" r="1.6" fill="#4f4466" stroke="${O}" stroke-width=".5"/>` +
    wheel(-14) + wheel(-4.5) + wheel(5.5) + wheel(15);
  // on the board: size 1 is about 9.4 board units wide, wheels a touch below the line so they sit on the rails
  const onBoard = (size, pose, steam) => `<g transform="translate(0 1) scale(${0.2 * size})">${toy(pose, steam)}</g>`;

  return {
    name: "Choo-Choo Circuit",
    tag: "a loop logic puzzle",
    words: {
      winTitle: "All aboard!",
      winSubs: ["The loop is closed and the engine is off.", "One neat circuit, all the way round.", "Every number is happy.", "Choo choo, right on time."],
      startTip: "Tap between two pegs to lay a piece of track. Drag along the pegs to lay several.",
    },

    // the engine waiting at the end of the track while you play (no steam: it's resting)
    engine(size = 1) { return onBoard(size, "idle", false); },
    // the win ride: the bear leans out of the cab and waves. No drawn steam: in the game the puffs are
    // animated now (Jaime); the win-card picture, cover and share art keep their drawn steam.
    engineBear(size = 1) { return onBoard(size, "tada", false); },

    // the background, "Country line: meadow": pale sky, two soft clouds, low hills with little round trees.
    // Drawn to the window's size so nothing stretches; flat fills only.
    meadow(w, h) {
      const cloud = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,0 c0,-3 4,-4 6,-2 c1,-3 6,-3 7,0 c3,0 4,4 0,4 h-11 c-2,0 -2,-2 -2,-2 Z" fill="#fff"/>`;
      const tree = (x, y, s) => `<path d="M${x},${y + 2 * s} V${y - 5 * s}" stroke="#b08a63" stroke-width="${1.3 * s}" stroke-linecap="round"/><circle cx="${x}" cy="${y - 7.5 * s}" r="${3.8 * s}" fill="#a9cf92"/>`;
      // a gentle row of hills: a few soft bumps across the width
      const hills = (y0, amp, bumps, phase) => {
        let d = `M0,${y0}`; const step = w / bumps;
        for (let i = 0; i < bumps; i++) {
          const x = i * step, up = ((i + phase) % 2 ? 0.55 : 1) * amp;
          d += ` C${x + step * .3},${y0 - up} ${x + step * .7},${y0 - up} ${x + step},${y0}`;
        }
        return d + ` V${h} H0 Z`;
      };
      const yFar = Math.round(h * 0.6), yNear = Math.round(h * 0.86);
      const bumpsFar = Math.max(2, Math.round(w / 260)), bumpsNear = Math.max(2, Math.round(w / 340));
      // trees stand along the far hills, a little irregular, the same every time
      let trees = "", seed = 7;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      const ts = Math.min(1.6, Math.max(1, w / 700)) * 2.2;
      for (let x = 10 + rnd() * 20; x < w; x += 46 + rnd() * 70) {
        const step = w / bumpsFar, i = Math.floor(x / step), f = (x - i * step) / step;
        const up = ((i) % 2 ? 0.55 : 1) * 22, y = yFar - up * 0.75 * (1 - Math.pow(2 * f - 1, 2)) + 3;
        trees += tree(x, y, ts * (0.8 + rnd() * 0.35));
      }
      return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
        <rect width="${w}" height="${h}" fill="#e6f1f5"/>
        ${cloud(w * 0.06, h * 0.12, 3)}${cloud(w * 0.8, h * 0.09, 2.4)}${w > 700 ? cloud(w * 0.16, h * 0.3, 2) + cloud(w * 0.86, h * 0.34, 2.6) : ""}
        <path d="${hills(yFar, 22, bumpsFar, 0)}" fill="#d9e9c9"/>
        ${trees}
        <path d="${hills(yNear, 14, bumpsNear, 1)}" fill="#c9e0b6"/>
      </svg>`;
    },

    // "The Station waiting room" (glow-up 12, 2026-12-29): warm ochre wallpaper with a little wheel print, a walnut
    // dado and an oak plank floor, an arched window looking out at the Rocky Mountain peaks the game had before,
    // the station clock, a brass lantern on its bracket, and luggage and a fern on the floor where there's room.
    // Phone first: every piece is placed into the wall the page leaves free (at.ui: the buttons, tabs and pills;
    // at.board: the board), so nothing sits behind a button and no screen size gets a crowded or empty wall.
    // Flat fills, the one outline, no gradients. Art only: it never changes the layout or what you can tap.
    scenery(w, h, at = {}) {
      const B = at.board || { l: w * 0.05, t: h * 0.42, r: w * 0.95, b: h * 0.86 };
      const ui = (at.ui || []).map(r => ({ l: r.l - 7, t: r.t - 7, r: r.r + 7, b: r.b + 7 }));
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
      const free = (r, extra = []) => !ui.some(u => hit(r, u)) && !extra.some(u => hit(r, u));
      const phone = w < 600;
      const WALL = "#d99a48", WALL_L = "#e7b25f", WALL_D = "#c3833a";
      const WAL = ["#8a5a3a", "#74482d", "#9e6c48"], OAK = ["#c48e58", "#a8743f", "#d8a874"], BR = ["#c9a050", "#a8823a", "#e0bd72"];
      const CREAM = "#fffaf3";
      const floorH = clamp(Math.round(h * 0.045), 12, 46), floorY = h - floorH;
      const rail = Math.round(clamp(B.b + 8, h * 0.5, floorY - 22));
      const Bin = { l: B.l - 8, t: B.t - 8, r: B.r + 8, b: B.b + 8 };
      const step = Math.max(6, Math.round(Math.max(w, h) / 90));
      let seed = 5;
      const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;

      // ---- the wall: a half-drop wheel print, one tone lighter and one darker than the wall, no outline ----
      const k = phone ? 1 : 1.25, T = 48 * k;
      const wheel = (x, y) => `<circle cx="${x}" cy="${y}" r="${6.4 * k}" fill="none" stroke="${WALL_L}" stroke-width="${2.2 * k}"/>` +
        `<circle cx="${x}" cy="${y}" r="${1.9 * k}" fill="${WALL_L}"/>` +
        [0, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180) * 6 * k, s = Math.sin(a * Math.PI / 180) * 6 * k;
          return `<path d="M${x - c},${y - s} L${x + c},${y + s}" stroke="${WALL_L}" stroke-width="${1.2 * k}"/>`; }).join("");
      const gem = (x, y) => `<path d="M${x},${y - 3.6 * k} L${x + 3.6 * k},${y} L${x},${y + 3.6 * k} L${x - 3.6 * k},${y} Z" fill="${WALL_D}"/>`;
      let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs>` +
        `<pattern id="wp" width="${T}" height="${T}" patternUnits="userSpaceOnUse">${wheel(T / 4, T / 4)}${wheel(T * 3 / 4, T * 3 / 4)}${gem(T * 3 / 4, T / 4)}${gem(T / 4, T * 3 / 4)}</pattern></defs>` +
        `<rect width="${w}" height="${h}" fill="${WALL}"/><rect width="${w}" height="${rail}" fill="url(#wp)"/>`;

      // ---- the window: the biggest whole arched window (sill and all) that fits the free wall: above the board
      //      it is centred on it; beside it, it takes the middle of the free wall. A phone with only a sliver of
      //      wall above the board gets one standing behind the size tabs and pills, so every screen has a view. ----
      const findWindow = (obst, maxW, low = 0.62) => {
        let got = null, best = -1e9;
        for (let ww = Math.floor(maxW); ww >= 76; ww -= 6) {
          for (let y = 6; y < rail - 70; y += step) {
            for (let x = 6; x + ww <= w - 6; x += step) {
              const overX = x < B.r + 8 && x + ww > B.l - 8;
              const foot = overX ? B.t - 14 : rail - 12;
              for (const ratio of [1.45, 1.25, 1.05, 0.85, 0.7, 0.55]) {    // the tallest that fits here
                const wh = Math.min(ww * ratio, foot - y);
                if (wh < Math.max(70, ww * low)) break;
                const r = { l: x - 4, t: y - 4, r: x + ww + 4, b: y + wh + 8 };
                if (obst.some(u => hit(r, u)) || hit(r, Bin)) continue;
                const sc = ww * 2 + Math.min(wh, ww * 1.2) * 0.6 - (overX ? Math.abs(x + ww / 2 - (B.l + B.r) / 2) * 0.35 : 0) - y * 0.04;
                if (sc > best) { best = sc; got = { x, y, ww, wh, vis: wh }; }
                break;
              }
            }
          }
          if (got && ww < got.ww - 60) break;   // smaller ones can't win now
        }
        return got;
      };
      let win = findWindow(ui, Math.min(phone ? 250 : 320, (B.r - B.l) * 0.64));
      // (behind the tabs it is wider, so its frame and view show past both ends of the rows; a 320 phone has no
      // room past the rows, so it keeps the clock and lantern instead)
      if (!win && phone && w >= 360) win = findWindow(ui.filter((u, i) => (at.ui[i].k || "") === "hf"), Math.min(300, w * 0.8), 0.4);
      const placed = [Bin];
      if (win) { placed.push({ l: win.x - 12, t: win.y - 10, r: win.x + win.ww + 12, b: win.y + win.vis + 12 }); s += this.window(win, { WAL, OAK, CREAM, rnd }); }

      // ---- the station clock and the lantern: the biggest spot left, near the window's sides ----
      const near = win ? { x: win.x + win.ww / 2, y: win.y + Math.min(win.vis, win.ww) * 0.45 } : { x: w / 2, y: (B.t + 6) / 2 };
      const spot = (sizes, bw, bh, prefer) => {
        let got = null, sc0 = -1e9;
        for (const z of sizes) {
          const W2 = bw(z), H2 = bh(z);
          for (let y = 6; y + H2 < rail - 6; y += step) for (let x = 6; x + W2 <= w - 6; x += step) {
            const r = { l: x - 5, t: y - 5, r: x + W2 + 5, b: y + H2 + 5 };
            if (!free(r, placed)) continue;
            const sc = z * 3 - prefer(x + W2 / 2, y + H2 / 2) * 0.25;
            if (sc > sc0) { sc0 = sc; got = { x, y, z, W2, H2 }; }
          }
          if (got) break;
        }
        if (got) placed.push({ l: got.x - 8, t: got.y - 8, r: got.x + got.W2 + 8, b: got.y + got.H2 + 8 });
        return got;
      };
      const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
      const cl = spot(phone ? [58, 52, 46, 40, 34] : [86, 76, 66, 56, 46], z => z, z => z * 1.2,
        (cx, cy) => dist(cx, cy, win ? win.x - 0.3 * win.ww : near.x, near.y));
      if (cl) s += this.clock(cl.x + cl.z / 2, cl.y + cl.z * 0.2 + cl.z / 2, cl.z / 2, { WAL, BR, CREAM });
      const side = cl && win ? (cl.x + cl.z / 2 < near.x ? 1 : -1) : 1;
      const lz = phone ? [44, 38, 32] : [60, 52, 44];
      const ln = window.HOUSE_PROPS ? spot(lz, z => z * 0.95, z => z * 1.35,
        (cx, cy) => dist(cx, cy, win ? near.x + side * (win.ww * 0.5 + 50) : w * 0.85, near.y)) : null;
      if (ln) s += this.lantern(ln.x, ln.y, ln.z, { BR, OAK });
      // the departures board, where the wall has room for it (iPads, sideways screens)
      const db = spot(phone ? [110, 96] : [170, 150, 130, 112], z => z, z => z * 0.72,
        (cx, cy) => dist(cx, cy, win ? near.x - side * (win.ww * 0.5 + 110) : w * 0.2, near.y));
      if (db) s += this.departures(db.x, db.y + db.z * 0.1, db.z, { BR, CREAM });

      // ---- the dado, the floor and its props ----
      const pw = clamp(Math.round(w / Math.max(3, Math.round(w / (phone ? 70 : 110)))), 56, 130);
      s += `<rect x="0" y="${rail}" width="${w}" height="${floorY - rail}" fill="${WAL[0]}"/>`;
      for (let x = -((pw - (w % pw)) / 2); x < w; x += pw) {
        const t = rail + 10, b = floorY - 9;
        if (b - t > 10) s += `<rect x="${x + 6}" y="${t}" width="${pw - 12}" height="${b - t}" rx="2" fill="${WAL[2]}" stroke="${"#7a4e32"}" stroke-width="1.5"/>` +
          `<path d="M${x + 10},${b - 3} H${x + pw - 10} V${t + 4}" fill="none" stroke="${WAL[0]}" stroke-width="2" stroke-linecap="round"/>`;
      }
      s += `<rect x="-2" y="${rail - 3}" width="${w + 4}" height="8" fill="${OAK[0]}" stroke="#7a4e32" stroke-width="2"/><path d="M0,${rail} H${w}" stroke="${OAK[2]}" stroke-width="1.5"/>`;
      s += `<rect x="-2" y="${floorY - 6}" width="${w + 4}" height="7" fill="${WAL[1]}" stroke="#7a4e32" stroke-width="1.6"/>`;
      // oak planks: two rows, the joins staggered (no long stripes)
      s += `<rect x="0" y="${floorY}" width="${w}" height="${floorH}" fill="${OAK[0]}"/>`;
      const rowH = floorH / 2, plank = phone ? 84 : 120;
      for (let r = 0; r < 2; r++) {
        const y0 = floorY + r * rowH;
        if (r) s += `<path d="M0,${y0} H${w}" stroke="${OAK[1]}" stroke-width="1.4"/>`;
        for (let x = (r ? plank / 2 : 14) + rnd() * 20; x < w; x += plank * (0.8 + rnd() * 0.4))
          s += `<path d="M${x},${y0 + 2} V${y0 + rowH - 2}" stroke="${OAK[1]}" stroke-width="1.4" stroke-linecap="round"/>`;
      }
      s += `<path d="M0,${floorY} H${w}" stroke="#7a4e32" stroke-width="1.6"/>`;
      // luggage and a fern, standing on the floor where nothing is in front of them
      const onFloor = (pwid, ph, prefX) => {
        let got = null, d0 = 1e9;
        for (let x = 6; x + pwid <= w - 6; x += 4) {
          const r = { l: x, t: floorY + 3 - ph, r: x + pwid, b: floorY + 3 };
          if (!free(r, placed)) continue;
          const d = Math.abs(x + pwid / 2 - prefX);
          if (d < d0) { d0 = d; got = x; }
        }
        if (got != null) placed.push({ l: got - 10, t: floorY - ph, r: got + pwid + 10, b: floorY + 4 });
        return got;
      };
      const lk = phone ? 1 : clamp(w / 900, 1.1, 1.5);
      const lx = onFloor(64 * lk, 52 * lk, w * 0.1);
      if (lx != null) s += this.luggage(lx + 32 * lk, floorY + 3, lk, { OAK, BR, CREAM });
      if (window.HOUSE_PROPS) {
        const fz = 56 * lk, fx = onFloor(fz * 0.9, fz * 0.95, w * 0.9);
        if (fx != null) s += HOUSE_PROPS.svg("fern-pot", { x: fx + fz * 0.45, y: floorY + 3, size: fz, variant: 0 });
      }
      return s + `</svg>`;
    },

    // the arched window: walnut frame, an oak keystone and sill, and the mountains outside
    window(o, c) {
      const { x, y, ww, wh, vis } = o, O = "#7a4e32";
      // a round arch on a tall window; a lower window gets a flatter (segmental) arch, so its shape still holds
      const ft = Math.max(6, Math.min(12, ww * 0.075)), H = ww / 2, R = Math.min(H, wh * 0.48), iR = Math.max(4, R - ft);
      const arch = (l, t, wd, ht, r) => { const a = (wd * wd / 4 + r * r) / (2 * r);
        return `M${l},${t + ht} V${t + r} A${a},${a} 0 0 1 ${l + wd},${t + r} V${t + ht} Z`; };
      const ix = x + ft, iy = y + ft, iw = ww - 2 * ft, ih = wh - ft - (o.under ? 0 : ft);
      const id = "wv" + Math.round(x) + "-" + Math.round(y);
      // the view: sky, a cloud, two ranges of snowy peaks, a turquoise lake, a row of pines (the old meadow scene)
      const seen = Math.min(ih, vis - ft - 4);                   // the part of the glass the board doesn't hide
      const hz = iy + seen * 0.74;
      let rs = 11;
      const rr = () => (rs = (rs * 9301 + 49297) % 233280) / 233280;
      const range = (top, low, n, col) => {
        const stepX = iw * 1.2 / n; let d = `M${ix - iw * .1},${hz + 2} L${ix - iw * .1},${low}`, caps = "";
        for (let i = 0; i < n; i++) {
          const px = ix - iw * .1 + stepX * (i + .5) + (rr() - .5) * stepX * .2, py = top + rr() * (low - top) * .35;
          const vx = px + stepX * .5, vy = low + rr() * (hz - low) * .3;
          d += ` L${px},${py} L${vx},${vy}`;
          const f = .32, cy = py + (low - py) * f, half = (stepX * .5) * f;
          caps += `<path d="M${px},${py} L${px + half},${cy} L${px + half * .4},${cy + half * .5} L${px},${cy - 1} L${px - half * .4},${cy + half * .5} L${px - half},${cy} Z" fill="${c.CREAM}" stroke-linejoin="round"/>`;
        }
        return `<path d="${d} L${ix + iw * 1.1},${hz + 2} Z" fill="${col}"/>${caps}`;
      };
      const pine = (px, py, kk, col) => `<rect x="${px - .9 * kk}" y="${py - 2.4 * kk}" width="${1.8 * kk}" height="${2.6 * kk}" fill="#b08a63"/>` +
        `<path d="M${px},${py - 15 * kk} L${px + 4 * kk},${py - 9.5 * kk} H${px + 2.4 * kk} L${px + 5.6 * kk},${py - 5.4 * kk} H${px + 3.6 * kk} L${px + 7 * kk},${py - 2 * kk} H${px - 7 * kk} L${px - 3.6 * kk},${py - 5.4 * kk} H${px - 5.6 * kk} L${px - 2.4 * kk},${py - 9.5 * kk} H${px - 4 * kk} Z" fill="${col}"/>`;
      let v = `<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#bfe0ea"/>`;
      v += `<path transform="translate(${ix + iw * .14} ${iy + iR * .55}) scale(${iw / 70})" d="M0,0 c0,-3 4,-4 6,-2 c1,-3 6,-3 7,0 c3,0 4,4 0,4 h-11 c-2,0 -2,-2 -2,-2 Z" fill="${c.CREAM}"/>`;
      v += range(iy + seen * .2, iy + seen * .56, 3, "#cfdbe6") + range(iy + seen * .38, iy + seen * .66, 4, "#a9bccd");
      v += `<rect x="${ix}" y="${hz}" width="${iw}" height="${seen * .1}" fill="#8fd0c6"/>`;
      v += `<rect x="${ix}" y="${hz + seen * .1}" width="${iw}" height="${ih}" fill="#a9cf92"/>`;
      const pk = Math.max(1, iw / 110);
      for (let px = ix + 4 + rr() * 6; px < ix + iw; px += 10 * pk + rr() * 12 * pk) v += pine(px, hz + seen * .1 + 3 + rr() * 4, pk * (.8 + rr() * .4), rr() < .45 ? "#5f9a72" : "#77ad85");
      let g = `<defs><clipPath id="${id}"><path d="${arch(ix, iy, iw, ih, iR)}"/></clipPath></defs>`;
      // the frame, then the glass view, then the glazing bars on top
      g += `<path d="${arch(x, y, ww, wh, R)}" fill="${c.WAL[0]}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
      g += `<g clip-path="url(#${id})">${v}</g>`;
      const bar = Math.max(3, ft * .5), spring = iy + iR;
      g += `<path d="M${x + H},${iy} V${iy + ih} M${ix},${spring} H${ix + iw}" stroke="${O}" stroke-width="${bar + 2.4}"/><path d="M${x + H},${iy} V${iy + ih} M${ix},${spring} H${ix + iw}" stroke="${c.WAL[2]}" stroke-width="${bar}"/>`;
      g += `<path d="${arch(ix, iy, iw, ih, iR)}" fill="none" stroke="${O}" stroke-width="1.8"/>`;
      // the keystone
      const kw = ft * 1.5;
      g += `<path d="M${x + H - kw / 2},${y - 3} H${x + H + kw / 2} L${x + H + kw * .34},${y + ft + 2} H${x + H - kw * .34} Z" fill="${c.OAK[0]}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
      if (!o.under) g += `<rect x="${x - ft * .6}" y="${y + wh - ft * .4}" width="${ww + ft * 1.2}" height="${ft * .9}" rx="2" fill="${c.OAK[0]}" stroke="${O}" stroke-width="2"/>`;
      return `<g class="sc-window">${g}</g>`;
    },

    // the station clock, hanging from a hook: walnut rim, cream face, the time it was when the page was drawn
    clock(cx, cy, r, c) {
      const O = "#7a4e32", now = new Date(), m = now.getMinutes(), hr = (now.getHours() % 12) + m / 60;
      const hand = (a, len, wd) => { const t = (a - 90) * Math.PI / 180;
        return `<path d="M${cx},${cy} L${cx + Math.cos(t) * len},${cy + Math.sin(t) * len}" stroke="${O}" stroke-width="${wd}" stroke-linecap="round"/>`; };
      let g = `<path d="M${cx},${cy - r * 1.2} V${cy - r}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<circle cx="${cx}" cy="${cy - r * 1.24}" r="${Math.max(2.5, r * .1)}" fill="${c.BR[0]}" stroke="${O}" stroke-width="1.6"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.WAL[0]}" stroke="${O}" stroke-width="2.2"/>`;
      g += `<circle cx="${cx}" cy="${cy}" r="${r * .82}" fill="${c.CREAM}" stroke="${O}" stroke-width="1.6"/>`;
      for (let i = 0; i < 12; i++) {
        const t = i * Math.PI / 6, a = r * (i % 3 ? .7 : .6), b = r * .76;
        g += `<path d="M${cx + Math.sin(t) * a},${cy - Math.cos(t) * a} L${cx + Math.sin(t) * b},${cy - Math.cos(t) * b}" stroke="${O}" stroke-width="${i % 3 ? 1.3 : 2.2}" stroke-linecap="round"/>`;
      }
      g += hand(hr * 30, r * .42, Math.max(2, r * .09)) + hand(m * 6, r * .62, Math.max(1.6, r * .06));
      g += `<circle cx="${cx}" cy="${cy}" r="${Math.max(2, r * .08)}" fill="${c.BR[0]}" stroke="${O}" stroke-width="1"/>`;
      return `<g class="sc-clock">${g}</g>`;
    },

    // the departures board: hung on two short chains, a green board in a brass edge, a little engine on top and
    // three rows of split-flap tiles (a line colour, the stop, the time). No letters: it reads by its shape.
    departures(x, y, z, c) {
      const O = "#7a4e32", bh = z * 0.6, G = "#3f6b55", GD = "#335a47";
      let g = [x + z * .2, x + z * .8].map(cx => `<path d="M${cx},${y - z * .1} V${y}" stroke="${O}" stroke-width="2" stroke-dasharray="2.4 1.6"/>` +
        `<circle cx="${cx}" cy="${y - z * .1}" r="2.2" fill="${c.BR[0]}" stroke="${O}" stroke-width="1.2"/>`).join("");
      g += `<rect x="${x}" y="${y}" width="${z}" height="${bh}" rx="${z * .04}" fill="${G}" stroke="${O}" stroke-width="2.2"/>`;
      g += `<rect x="${x + z * .035}" y="${y + z * .035}" width="${z * .93}" height="${bh - z * .07}" rx="${z * .025}" fill="none" stroke="${c.BR[0]}" stroke-width="${Math.max(1.2, z * .012)}"/>`;
      // the little engine badge in the middle of the top
      const ex = x + z / 2, ey = y + bh * .2, u = z / 120;
      g += `<rect x="${ex - 11 * u}" y="${ey - 3 * u}" width="${15 * u}" height="${6.5 * u}" rx="${1.5 * u}" fill="${c.CREAM}"/>` +
        `<rect x="${ex + 3 * u}" y="${ey - 7 * u}" width="${7 * u}" height="${10.5 * u}" rx="${1 * u}" fill="${c.CREAM}"/>` +
        `<rect x="${ex - 8 * u}" y="${ey - 7.5 * u}" width="${3 * u}" height="${5 * u}" fill="${c.CREAM}"/>` +
        `<circle cx="${ex - 6 * u}" cy="${ey + 4.6 * u}" r="${2.4 * u}" fill="${c.BR[2]}"/><circle cx="${ex + 1 * u}" cy="${ey + 4.6 * u}" r="${2.4 * u}" fill="${c.BR[2]}"/><circle cx="${ex + 7 * u}" cy="${ey + 4.6 * u}" r="${2.4 * u}" fill="${c.BR[2]}"/>`;
      const fl = (fx, fy, fw, fh, col) => `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="${fw * .16}" fill="${col}"/><path d="M${fx},${fy + fh / 2} H${fx + fw}" stroke="${GD}" stroke-width="${Math.max(.8, fh * .1)}"/>`;
      ["#ff8a76", "#6cbcae", "#ffd36b"].forEach((col, i) => {
        const ry = y + bh * (.4 + i * .19), fh = bh * .13, fw = z * .062;
        g += `<circle cx="${x + z * .11}" cy="${ry + fh / 2}" r="${fh * .42}" fill="${col}"/>`;
        const n = [5, 4, 5][i];
        for (let j = 0; j < n; j++) g += fl(x + z * .18 + j * fw * 1.18, ry, fw, fh, "#efe4cc");
        for (let j = 0; j < 4; j++) g += fl(x + z * .62 + j * fw * 1.18 + (j > 1 ? fw * .5 : 0), ry, fw, fh, "#ffd36b");
      });
      return `<g class="sc-departures">${g}</g>`;
    },

    // a brass lantern on an iron wall bracket
    lantern(x, y, z, c) {
      const O = "#7a4e32", ax = x + z * .12, top = y + z * .1, arm = z * .52;
      let g = `<rect x="${ax - z * .07}" y="${top - z * .06}" width="${z * .14}" height="${z * .3}" rx="2" fill="${c.OAK[0]}" stroke="${O}" stroke-width="1.6"/>`;
      g += `<path d="M${ax},${top + z * .04} H${ax + arm} V${top + z * .14} M${ax},${top + z * .2} L${ax + arm * .55},${top + z * .04}" fill="none" stroke="${O}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += `<path d="M${ax},${top + z * .04} H${ax + arm} V${top + z * .14} M${ax},${top + z * .2} L${ax + arm * .55},${top + z * .04}" fill="none" stroke="#4a4a48" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>`;
      g += HOUSE_PROPS.svg("lantern", { x: ax + arm, y: top + z * .1 + z * 1.02, size: z, variant: 2 });
      return `<g class="sc-lantern">${g}</g>`;
    },

    // two travel cases, stacked: a tan trunk and a teal case with a handle, brass corners and a cream label
    luggage(cx, by, k, c) {
      const O = "#7a4e32", sw = 1.8;
      const kase = (x, y, w2, h2, col, dark, light) =>
        `<rect x="${x}" y="${y}" width="${w2}" height="${h2}" rx="${3 * k}" fill="${col}" stroke="${O}" stroke-width="${sw}"/>` +
        `<rect x="${x + 2 * k}" y="${y + h2 - 5 * k}" width="${w2 - 4 * k}" height="${3 * k}" fill="${dark}"/>` +
        `<path d="M${x + 3 * k},${y + 3 * k} H${x + w2 * .45}" stroke="${light}" stroke-width="${1.6 * k}" stroke-linecap="round"/>` +
        [x + w2 * .26, x + w2 * .74].map(sx => `<rect x="${sx - 2.4 * k}" y="${y}" width="${4.8 * k}" height="${h2}" fill="${dark}" stroke="${O}" stroke-width="${sw * .7}"/>` +
          `<rect x="${sx - 3.2 * k}" y="${y + h2 * .42}" width="${6.4 * k}" height="${4.4 * k}" rx="${1 * k}" fill="${c.BR[0]}" stroke="${O}" stroke-width="${sw * .7}"/>`).join("");
      const w1 = 62 * k, h1 = 26 * k, w2 = 46 * k, h2 = 19 * k;
      let g = kase(cx - w1 / 2, by - h1, w1, h1, c.OAK[0], c.OAK[1], c.OAK[2]);
      const tx = cx - w2 / 2 + 3 * k, ty = by - h1 - h2;
      g += `<path d="M${cx - 7 * k},${ty + 1} V${ty - 5 * k} H${cx + 7 * k} V${ty + 1}" fill="none" stroke="${O}" stroke-width="${4.2 * k}" stroke-linejoin="round"/>` +
        `<path d="M${cx - 7 * k},${ty + 1} V${ty - 5 * k} H${cx + 7 * k} V${ty + 1}" fill="none" stroke="#2f7f73" stroke-width="${1.8 * k}" stroke-linejoin="round"/>`;
      g += `<rect x="${tx}" y="${ty}" width="${w2}" height="${h2}" rx="${3 * k}" fill="#3f9e90" stroke="${O}" stroke-width="${sw}"/>` +
        `<rect x="${tx + 2 * k}" y="${ty + h2 - 4.4 * k}" width="${w2 - 4 * k}" height="${2.6 * k}" fill="#2f7f73"/>` +
        `<path d="M${tx + 3 * k},${ty + 3 * k} H${tx + w2 * .4}" stroke="#6cbcae" stroke-width="${1.6 * k}" stroke-linecap="round"/>` +
        `<rect x="${tx + w2 * .58}" y="${ty + h2 * .3}" width="${12 * k}" height="${8 * k}" rx="${1.4 * k}" fill="${c.CREAM}" stroke="${O}" stroke-width="${sw * .7}"/>` +
        `<path d="M${tx + w2 * .58 + 3 * k},${ty + h2 * .3 + 3 * k} H${tx + w2 * .58 + 9 * k} M${tx + w2 * .58 + 3 * k},${ty + h2 * .3 + 5.4 * k} H${tx + w2 * .58 + 7 * k}" stroke="#d8c4a8" stroke-width="${1 * k}" stroke-linecap="round"/>`;
      return `<g class="sc-luggage">${g}</g>`;
    },

    // title plate ornament: the engine on a little piece of track
    ornament() {
      // the conductor bear waving from the plate's corner
      return `<span class="bear-wave">${bear("tada", 'aria-hidden="true"').replace(/viewBox="[^"]*"/, 'viewBox="0 10 200 240"')}</span>`;
    },

    // the win ribbon picture
    ribbonArt() {
      return `<svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M1 43.4H47M1 46.6H47" stroke="${O}" stroke-width="1.8"/><path d="M1 43.4H47M1 46.6H47" stroke="#b9c0cf" stroke-width=".8"/>
        ${[6, 18, 30, 42].map(x => `<rect x="${x - 1.4}" y="41.2" width="2.8" height="7.6" rx=".6" fill="#c99560" stroke="${O}" stroke-width=".7"/>`).join("")}
        <g class="chug"><g transform="translate(24 41.6) scale(.86)">${toy("tada")}</g></g>
      </svg>`;
    },

    favicon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%237a4e32' stroke-width='7.5'/%3E%3Crect x='6' y='6' width='28' height='28' rx='9' fill='none' stroke='%23e2b47c' stroke-width='4'/%3E%3Ccircle cx='20' cy='20' r='5' fill='%23ff7a6b' stroke='%237a4e32' stroke-width='2.4'/%3E%3C/svg%3E",
  };
})();
