// Toot Toot Rally: the beauty layer for Under the Sea Tunnel (js/track-sea.js), a drive through a glass tunnel on the
// sea floor, after the great glass tunnel at a Hawaii aquarium (Jaime's favourite place).
// UP TOP: a sunny seaside promenade (palms, beach huts with scalloped awnings, the turtle fountain, shell lamps, shell
// bunting), the sea and the green islands on the horizon, and THE SEASIDE AQUARIUM: a grand front of sea-green stone
// with shell-domed towers, twisted coral columns and a great scallop shell over its doors with a clock in it (the real
// time), flags flying, a turtle weathervane; you drive in through its doors.
// DOWN BELOW: the sea all round and ABOVE you. The water's surface shimmering far overhead, sunbeams slanting down and
// swaying, bubbles rising; far off in the blue (the depth ladder: the further, the bluer and softer) a POD OF WHALES
// gliding slowly by, manta rays, sea turtles, schools of fish. THE GLASS: a tube of glass rings drawn live, far to near
// (one cheap band of glass per ring, a soft reflection running along it, a pale frame rib every few rings), round the
// spiral ramp, along the sea floor, swelling out into THE GLASS DOME HALL (gold ribs, meridians, a ship's-wheel
// chandelier turning slowly, turtles circling outside, a spiral of fish over it). By the glass: coral gardens (brain,
// branching, plate and tube corals, sea fans swaying, anemones with clownfish darting), bumpy reef rocks, the swaying
// kelp forest, giant shells, the giant clam opening and closing over its pearl, treasure chests, the old shipwreck
// with an octopus on deck and bubbles from her portholes, sunken ruins, seahorses, octopuses waving, a whale shark
// cruising past, dolphins playing, and a mother humpback and her calf gliding right over the glass.
// Big friends of the sea come from the arcade's own Aquarium (the museum's sea-friend specimens, arcade/js/museum-
// fish.js: the turtle, the whale, the whale shark and the fish), read like js/tieins.js does; if that file can't be
// read, simple stand-ins of our own swim instead.
// ROUND 2 (Jaime's notes): the glass's ribs are drawn again over every whale and sea friend outside it (so they read
// beyond the glass); more friends (ribbons of fish, rays on the sand, more turtles, seahorses, octopuses, crabs); the
// dome hall's fountains are now bubbler clams, the sunken Seahorse King, coral towers and glowing anemones, with
// floodlights in its floor beaming up the glass and a sea-glass mosaic road with moss in its joints; sea grass and sand
// ripples on the sea floor, far silhouettes of a wreck and ruins, the far reef's corals sitting clearly on their ridge.
// Same house look as the other tracks: flat fills, the chunky brown outline, big pieces baked once (the biggest at 1x,
// none over 2000 px). Big pieces near the camera fade out smoothly rather than popping.
window.SEA = (() => {
  "use strict";
  const A = window.ART, O = A.O, shade = A.shade, bake = A.bake, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const CREAM = "#fffaf3", SAND = "#f6dfa8", SANDD = "#e8c886", AQUA = "#8fe3d8", AQUAD = "#5cc4bd", AQUAL = "#c9f4ee", TEAL = "#2fa8b8",
    CORAL = "#ff8a7a", CORALD = "#e8665a", CORALL = "#ffc2b5", PINK = "#ff9fc4", PINKD = "#f07aa8", LILAC = "#b99af0", LILACD = "#9a78dc",
    GOLD = "#ffcf4d", GOLDD = "#e0a02a", GOLDL = "#fff0b0", ORANGE = "#ffa04a", ORANGED = "#e98232", YEL = "#ffe17a", SKY = "#8fd4f5",
    KELP = "#7fbf5a", KELPD = "#5f9f44", KELPL = "#b4e07a", WOOD = "#b98455", WOODD = "#8f6040", WOODL = "#dcae7a", STONE = "#c9e6e0", STONED = "#9fcac4",
    RED = "#f0574a", BLUE = "#5aa8e8", BLUED = "#3f86c8", PURP = "#8a6fd0", ROCK = "#a9a2b8", ROCKD = "#8a829c", ROCKL = "#c8c2d4";
  const lerp = (a, b, p) => a + (b - a) * p;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const mod = (v, m) => ((v % m) + m) % m;
  const TAU = Math.PI * 2;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const shadow = (g, x, y, rx, ry) => { ell(g, x, y, rx, ry); g.fillStyle = "rgba(40,70,90,.16)"; g.fill(); };
  const rgb = (c) => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, p) => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px Fredoka, Nunito, system-ui, sans-serif`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const KIT = () => window.SCENE.kit;
  // a scallop shell: a fan of ribs from a hinge, the rim scalloped (cx, hinge y, radius); col, dark ribs, light
  function scallop(g, cx, hy, r, col, dk, lt, lw, ribs) {
    const n = ribs || 9, a0 = Math.PI * 1.08, a1 = Math.PI * 1.92;
    g.beginPath(); g.moveTo(cx, hy);
    for (let k = 0; k <= n; k++) {
      const a = lerp(a0, a1, k / n), x = cx + Math.cos(a) * r, y = hy + Math.sin(a) * r;
      if (k === 0) g.lineTo(x, y);
      else { const am = lerp(a0, a1, (k - 0.5) / n); g.quadraticCurveTo(cx + Math.cos(am) * r * 1.12, hy + Math.sin(am) * r * 1.12, x, y); }
    }
    g.closePath(); fs(g, col, lw);
    for (let k = 1; k < n; k++) { const a = lerp(a0, a1, k / n); g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.18, hy + Math.sin(a) * r * 0.18); g.lineTo(cx + Math.cos(a) * r * 0.94, hy + Math.sin(a) * r * 0.94); g.strokeStyle = dk; g.lineWidth = lw * 0.8; g.stroke(); }
    if (lt) { const a = lerp(a0, a1, 0.3); g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.3, hy + Math.sin(a) * r * 0.3); g.lineTo(cx + Math.cos(a) * r * 0.8, hy + Math.sin(a) * r * 0.8); g.strokeStyle = lt; g.lineWidth = lw * 1.2; g.stroke(); }
    g.beginPath(); g.moveTo(cx - r * 0.22, hy + r * 0.02); g.lineTo(cx + r * 0.22, hy + r * 0.02); g.lineTo(cx + r * 0.12, hy - r * 0.12); g.lineTo(cx - r * 0.12, hy - r * 0.12); g.closePath(); fs(g, col, lw * 0.8);
  }
  // a bumpy blob outline (for rocks and brain corals): n bumps round an ellipse
  function bumpy(g, cx, cy, rx, ry, n, amp, sd, flat) {
    seed = sd || 5; g.beginPath();
    for (let k = 0; k <= n; k++) {
      const a = Math.PI + k / n * Math.PI, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (k === 0) g.moveTo(x, y);
      else { const am = Math.PI + (k - 0.5) / n * Math.PI, q = 1 + amp * (0.6 + rnd() * 0.8); g.quadraticCurveTo(cx + Math.cos(am) * rx * q, cy + Math.sin(am) * ry * q, x, y); }
    }
    if (flat) { g.lineTo(cx - rx, cy); } else g.quadraticCurveTo(cx, cy + ry * 0.25, cx - rx, cy);
    g.closePath();
  }
  // (prop audit) a whole lobed ellipse (table corals, rocks seen from above): n lobes, each bulging by amp
  function lobes(g, cx, cy, rx, ry, n, amp, sd) {
    seed = sd || 3; g.beginPath();
    for (let k = 0; k <= n; k++) {
      const a = k / n * TAU, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      if (k === 0) g.moveTo(x, y);
      else { const am = (k - 0.5) / n * TAU, q = 1 + amp * (0.5 + rnd()); g.quadraticCurveTo(cx + Math.cos(am) * rx * q, cy + Math.sin(am) * ry * q, x, y); }
    }
    g.closePath();
  }
  // (prop audit) a ribbon leaf along a curve (base, bend, tip): widest a third of the way, a ruffled edge, two tones split
  // down a darker midrib. Kelp blades, sea grass, palm fronds and draped weed all use it.
  function blade(g, bx, by, cx, cy, ex, ey, W, c1, c2, mid, lw, ruf, zig) {
    const N = 18, Lp = [], Rp = [], Mp = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, u = 1 - t, x = u * u * bx + 2 * u * t * cx + t * t * ex, y = u * u * by + 2 * u * t * cy + t * t * ey;
      let tx = 2 * u * (cx - bx) + 2 * t * (ex - cx), ty = 2 * u * (cy - by) + 2 * t * (ey - cy); const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
      let w = W * Math.pow(Math.sin(Math.PI * (0.06 + 0.94 * Math.pow(t, 0.8))), 0.7) * (1 - 0.25 * t);
      if (ruf) w *= 1 + ruf * Math.sin(t * 22);
      const wl = zig && i % 2 ? w * 1.35 : w, wr = zig && i % 2 ? w * 1.35 : w;
      Lp.push([x - ty * wl, y + tx * wl]); Rp.push([x + ty * wr, y - tx * wr]); Mp.push([x, y]);
    }
    const out = () => { g.beginPath(); g.moveTo(Lp[0][0], Lp[0][1]); for (const p of Lp) g.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) g.lineTo(Rp[i][0], Rp[i][1]); g.closePath(); };
    out(); g.fillStyle = c1; g.fill();
    g.beginPath(); g.moveTo(Mp[0][0], Mp[0][1]); for (const p of Rp) g.lineTo(p[0], p[1]); for (let i = N; i >= 0; i--) g.lineTo(Mp[i][0], Mp[i][1]); g.closePath(); g.fillStyle = c2; g.fill();
    if (mid) { g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(Mp[i][0], Mp[i][1]); g.strokeStyle = mid; g.lineWidth = lw * 0.8; g.stroke(); }
    out(); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
  }
  // (prop audit) a five-armed sea star with round arm tips and a darker centre
  function seaStar(g, x, y, r, rot, col, dk, lw) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.moveTo(Math.cos(-Math.PI / 2 - Math.PI / 5) * r * 0.42, Math.sin(-Math.PI / 2 - Math.PI / 5) * r * 0.42);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5, b = a + Math.PI / 5; g.quadraticCurveTo(Math.cos(a - 0.18) * r * 1.05, Math.sin(a - 0.18) * r * 1.05, Math.cos(a) * r, Math.sin(a) * r); g.quadraticCurveTo(Math.cos(a + 0.18) * r * 1.05, Math.sin(a + 0.18) * r * 1.05, Math.cos(b) * r * 0.42, Math.sin(b) * r * 0.42); }
    g.closePath(); fs(g, col, lw);
    for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; for (const q of [0.35, 0.6]) { circ(g, Math.cos(a) * r * q, Math.sin(a) * r * q, r * 0.08); g.fillStyle = dk; g.fill(); } }
    circ(g, 0, 0, r * 0.16); g.fillStyle = dk; g.fill(); g.restore();
  }
  // (prop audit) a little reef fish, nose left (dir 1: nose right)
  function fishlet(g, x, y, s, col, dk, dir, lw) {
    g.save(); g.translate(x, y); if (dir > 0) g.scale(-1, 1);
    g.beginPath(); g.moveTo(s * 0.8, 0); g.lineTo(s * 1.35, -s * 0.5); g.quadraticCurveTo(s * 1.2, 0, s * 1.35, s * 0.5); g.closePath(); fs(g, dk, lw);
    ell(g, 0, 0, s, s * 0.62); fs(g, col, lw);
    g.save(); ell(g, 0, 0, s, s * 0.62); g.clip(); g.beginPath(); g.moveTo(s * 0.1, -s); g.quadraticCurveTo(-s * 0.1, 0, s * 0.1, s); g.lineTo(s * 0.45, s); g.quadraticCurveTo(s * 0.25, 0, s * 0.45, -s); g.closePath(); g.fillStyle = dk; g.fill(); g.restore();
    ell(g, 0, 0, s, s * 0.62); g.strokeStyle = O; g.lineWidth = lw; g.stroke();
    ell(g, -s * 0.5, -s * 0.1, s * 0.13, s * 0.19); g.fillStyle = O; g.fill();
    g.restore();
  }
  function signBoard(a, b, w, h, deco) {   // a driftwood sign on two posts, a shell on top
    return bake(w, h, (g) => {
      shadow(g, w / 2, h - 6, w * 0.4, 6);
      for (const x of [w * 0.22, w * 0.78]) { rr(g, x - 9, h * 0.4, 18, h * 0.6 - 4, 6); fs(g, WOODD, 4); }
      rr(g, 10, 30, w - 20, h * 0.5, 22); fs(g, WOODL, 6);
      g.beginPath(); g.moveTo(26, 44 + h * 0.18); g.quadraticCurveTo(w / 2, 36 + h * 0.15, w - 26, 46 + h * 0.2); g.strokeStyle = WOOD; g.lineWidth = 3; g.stroke();
      // (prop audit) the face: a warm cream board with a paler band along its top, so it never reads as pure white
      rr(g, 22, 40, w - 44, h * 0.5 - 20, 14); g.fillStyle = "#fbecd0"; g.fill();
      g.save(); rr(g, 22, 40, w - 44, h * 0.5 - 20, 14); g.clip(); g.fillStyle = CREAM; g.fillRect(22, 40, w - 44, (h * 0.5 - 20) * 0.34); g.restore();
      rr(g, 22, 40, w - 44, h * 0.5 - 20, 14); fs(g, null, 3.5);
      words(g, a, w / 2, 30 + h * 0.17, w - 70, h * 0.13, O);
      words(g, b, w / 2, 30 + h * 0.34, w - 80, h * 0.085, TEAL);
      if (deco) deco(g);
    });
  }

  // ---------- borrowed: the museum aquarium's sea friends (arcade/js/museum-fish.js) ----------
  // { turtle, whale, whaleshark, clownfish, royalfish, rainbowfish, pufferfish, goldfish }: mips, nose to the LEFT.
  const FRIEND = {}, FAR = {};
  const FSIZE = { turtle: 300, whale: 640, whaleshark: 560, clownfish: 110, royalfish: 110, rainbowfish: 110, pufferfish: 110, goldfish: 110 };
  // a far copy: the same drawing washed over with the water's blue (far things are bluer and softer)
  function farCopy(c, col, a) {
    const o = A.mk(c.width, c.height), g = o.getContext("2d");
    g.drawImage(c, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, o.width, o.height);
    return o;
  }
  (function borrowMuseum() {
    // the drawings use the house sea kit (house/js/sea-kit.js) at draw time: run it first, on the same stand-in window
    Promise.all(["../house/js/sea-kit.js", "../arcade/js/museum-fish.js"].map((u) => fetch(u).then((r) => (r.ok ? r.text() : "")))).then(([kit, src]) => {
      if (!src || !kit) return;
      const win = {}; new Function("window", kit)(win); new Function("window", src)(win);
      const F = win.MUSEUM_FISH; if (!F || !F.draw) return;
      for (const id of Object.keys(FSIZE)) {
        const svg = F.draw(id); if (!svg) continue;
        const w = FSIZE[id], h = Math.round(w * 96 / 128);
        A.svgImage(svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" '), w * 2, h * 2).then((img) => {
          if (!img) return;
          const c = A.toCanvas(img, w, h);
          if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) SCENE.vividAll({ c });
          FRIEND[id] = A.mips(c);
          if (id === "whale" || id === "turtle" || id === "whaleshark") { FAR[id] = A.mips(farCopy(c, "#3d8fbf", 0.5)); FAR[id + "2"] = A.mips(farCopy(c, "#2f79ad", 0.72)); }
        });
      }
    }).catch(() => {});
  })();
  // stand-ins of our own (only until the museum's arrive, or if they can't be read)
  const STAND = {};
  function standTurtle() {
    return bake(240, 180, (g) => {
      for (const [x, y, a] of [[60, 120, 0.7], [150, 120, -0.5]]) { ell(g, x, y, 34, 13, a); fs(g, "#bfe3a2", 5); }
      ell(g, 26, 84, 26, 20); fs(g, "#bfe3a2", 5);
      g.beginPath(); g.moveTo(44, 96); g.quadraticCurveTo(60, 30, 128, 32); g.quadraticCurveTo(200, 36, 214, 96); g.closePath(); fs(g, "#6fb680", 6);
      for (const [x, y] of [[96, 64], [140, 60], [178, 76], [118, 88], [160, 90]]) { ell(g, x, y, 17, 12); g.fillStyle = "#8fcf8a"; g.fill(); }
      g.beginPath(); g.moveTo(44, 96); g.lineTo(214, 96); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
      ell(g, 18, 80, 4, 6); g.fillStyle = O; g.fill(); ell(g, 22, 92, 6, 3.5); g.fillStyle = "#ffb0c0"; g.fill();
    });
  }
  function standWhale() {
    return bake(400, 300, (g) => {
      g.beginPath(); g.moveTo(370, 150); g.quadraticCurveTo(395, 100, 396, 86); g.quadraticCurveTo(372, 110, 350, 140); g.quadraticCurveTo(372, 170, 396, 200); g.quadraticCurveTo(392, 180, 370, 150); fs(g, "#6a9fd6", 5);
      g.beginPath(); g.moveTo(30, 150); g.quadraticCurveTo(30, 70, 160, 66); g.quadraticCurveTo(290, 70, 360, 146); g.quadraticCurveTo(290, 222, 160, 226); g.quadraticCurveTo(30, 230, 30, 150); g.closePath(); fs(g, "#6a9fd6", 6);
      g.save(); g.clip(); ell(g, 160, 240, 190, 70); g.fillStyle = "#fff6e6"; g.fill(); g.restore();
      ell(g, 80, 140, 7, 10); g.fillStyle = O; g.fill(); ell(g, 88, 162, 12, 7); g.fillStyle = "#ffb0c0"; g.fill();
      g.beginPath(); g.moveTo(150, 200); g.quadraticCurveTo(170, 250, 210, 254); g.quadraticCurveTo(200, 220, 180, 196); fs(g, "#4f84bd", 5);
    });
  }
  function standFish(col) {
    return bake(110, 82, (g) => {
      g.beginPath(); g.moveTo(84, 42); g.lineTo(106, 24); g.lineTo(106, 60); g.closePath(); fs(g, col, 4);
      ell(g, 50, 42, 38, 24); fs(g, col, 5);
      ell(g, 28, 38, 4, 6); g.fillStyle = O; g.fill();
    });
  }
  const friend = (id) => FRIEND[id] || STAND[id === "whaleshark" ? "whale" : id === "turtle" ? "turtle" : id === "whale" ? "whale" : "fish" + (id.length % 3)];
  const farFriend = (id, k) => FAR[id + (k ? "2" : "")] || STAND[(id === "turtle" ? "turtle" : "whale") + "far" + (k ? "2" : "")];
  const FISHES = ["clownfish", "royalfish", "rainbowfish", "pufferfish", "goldfish"];
  // a friend drawn at (x, y) centre, width w, facing dir (1 right, -1 left), tilted a little; a gentle tail stroke
  // as a slow sway of the whole body
  const FLIPPED = new WeakMap();   // mirror copies (facing right), made the first time they're needed
  function flipped(c) { let f = FLIPPED.get(c); if (!f) { f = A.mk(c.width, c.height); const x = f.getContext("2d"); x.translate(c.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0); FLIPPED.set(c, f); } return f; }
  function swim(g, m, x, y, w, dir, rot, a) {
    if (!m || w < 2 || x + w < -10 || x - w > g.canvas.width / DPRn + 10) return;   // (off the view: skipped)
    const im = A.pick(m, w * DPRn), h = w * m[0].height / m[0].width;
    if (w < 40 || !rot) {   // small or level: no transform needed
      const a0 = g.globalAlpha; if (a != null && a < 1) g.globalAlpha = a;
      g.drawImage(dir > 0 ? flipped(im) : im, x - w / 2, y - h / 2, w, h); g.globalAlpha = a0; return;
    }
    g.save(); g.translate(x, y); g.rotate(rot || 0); if (dir > 0) g.scale(-1, 1);
    if (a != null && a < 1) g.globalAlpha = a;
    g.drawImage(im, -w / 2, -h / 2, w, h); g.restore();
  }

  // ---------- up top: the promenade ----------
  function palm(v) {   // a palm: a curved, ringed trunk, a crown of drooping fronds, coconuts
    // (prop audit) a stout trunk banded in two woods, full fronds of pointed leaflets split by a darker midrib, a cluster
    // of coconuts under the crown
    return bake(540, 820, (g) => { g.translate(60, 0);
      shadow(g, 216, 810, 110, 9);
      const lean = v ? 56 : -40, tx = 210 + lean, cx = tx, cy = 250;
      const trunk = () => { g.beginPath(); g.moveTo(180, 812); g.quadraticCurveTo(190 + lean * 0.1, 500, tx - 22, 262); g.lineTo(tx + 22, 262); g.quadraticCurveTo(238 + lean * 0.1, 500, 252, 812); g.closePath(); };
      trunk(); g.fillStyle = WOODL; g.fill();
      g.save(); trunk(); g.clip();
      for (let k = 0; k < 15; k++) { const p = (k + 0.5) / 15, y = 800 - p * 545, x = lerp(216, tx, p * p); g.beginPath(); g.moveTo(x - 60, y - 6); g.quadraticCurveTo(x, y + 16, x + 60, y - 6); g.lineTo(x + 60, y - 22); g.quadraticCurveTo(x, y, x - 60, y - 22); g.closePath(); g.fillStyle = WOOD; g.fill(); }
      g.beginPath(); g.moveTo(232, 812); g.quadraticCurveTo(222 + lean * 0.1, 500, tx + 8, 262); g.lineTo(tx + 30, 262); g.quadraticCurveTo(240 + lean * 0.1, 500, 262, 812); g.closePath(); g.fillStyle = "rgba(143,96,64,.45)"; g.fill();
      g.restore(); trunk(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      const fr = v ? [-2.75, -2.3, -1.95, -1.55, -1.15, -0.8, -0.4, 0.05, 0.45, -3.1] : [-3.05, -2.65, -2.25, -1.9, -1.5, -1.15, -0.75, -0.35, 0.05, 0.35];
      const front = [];
      fr.forEach((a, n) => {
        const L = 168 + (n % 3) * 12, up = Math.sin(a) < -0.6, ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.42 + (up ? 30 : 92);
        const mx = cx + Math.cos(a) * L * 0.55, my = cy + Math.sin(a) * L * 0.5 - (up ? 70 : 40);
        const f = () => blade(g, cx, cy, mx, my, ex, ey, 30, n % 2 ? "#7fc25a" : "#6fb34e", n % 2 ? "#5f9f44" : "#4f8f3a", "#3f7a30", 5, 0, true);
        if (up) f(); else front.push(f);
      });
      for (const [dx, dy] of [[-20, 30], [16, 34], [-2, 18], [30, 14]]) { circ(g, cx + dx, cy + dy, 19); fs(g, "#9a6a3e", 5); circ(g, cx + dx - 5, cy + dy - 6, 8); g.fillStyle = "#b98455"; g.fill(); }
      for (const f of front) f();
      ell(g, cx, cy + 4, 26, 16); fs(g, "#5f9f44", 5);
    }, 1.5);
  }
  const HUTC = [[CORAL, CORALL], [SKY, "#d9f2ff"], [YEL, "#fff5c8"]];
  function hut(v) {   // a beach hut: clapboard walls, a scalloped awning, a round window, a little shell on the gable
    const [c, l] = HUTC[v];
    return bake(520, 560, (g) => {
      shadow(g, 260, 550, 220, 10);
      rr(g, 70, 250, 380, 296, 10); fs(g, l, 7);
      g.save(); rr(g, 70, 250, 380, 296, 10); g.clip();
      for (let y = 270; y < 546; y += 28) { g.beginPath(); g.moveTo(70, y); g.lineTo(450, y); g.strokeStyle = "rgba(122,78,50,.22)"; g.lineWidth = 3; g.stroke(); }
      g.restore();
      g.beginPath(); g.moveTo(40, 262); g.lineTo(260, 60); g.lineTo(480, 262); g.closePath(); fs(g, c, 8);
      g.beginPath(); g.moveTo(90, 240); g.lineTo(260, 90); g.lineTo(430, 240); g.strokeStyle = CREAM; g.lineWidth = 6; g.stroke();
      scallop(g, 260, 210, 46, CREAM, CORALL, null, 4, 7);
      // the awning: a scalloped valance over the door and window
      rr(g, 54, 296, 412, 34, 8); fs(g, c, 5);
      g.beginPath(); g.moveTo(54, 328); for (let k = 0; k < 10; k++) g.quadraticCurveTo(54 + k * 41.2 + 20.6, 366, 54 + (k + 1) * 41.2, 328); g.closePath(); fs(g, CREAM, 5);
      rr(g, 120, 380, 120, 166, 12); fs(g, c, 6); circ(g, 220, 466, 8); fs(g, GOLD, 3);
      rr(g, 140, 398, 80, 50, 10); fs(g, "#bfe8f8", 4);
      circ(g, 350, 430, 50); fs(g, "#bfe8f8", 6); g.beginPath(); g.moveTo(300, 430); g.lineTo(400, 430); g.moveTo(350, 380); g.lineTo(350, 480); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      circ(g, 350, 430, 56); g.strokeStyle = c; g.lineWidth = 6; g.stroke();
      for (const x of [300, 400]) { rr(g, x - 26, 500, 52, 30, 8); fs(g, PINK, 4); for (let k = 0; k < 3; k++) { circ(g, x - 14 + k * 14, 498, 9); fs(g, [YEL, CREAM, CORAL][k], 3); } }
    }, 1.5);
  }
  // (prop audit) a coral-pink branch twining up a post, as a flat band with round nubs (lamps and the pearl lamps)
  function coralWrap(g, x, y0, y1, w, turns, col, dk, lw) {
    const N = 40, P = []; for (let i = 0; i <= N; i++) { const t = i / N; P.push([x + Math.sin(t * turns * TAU) * w * 0.62, lerp(y0, y1, t), Math.cos(t * turns * TAU)]); }
    for (let i = 0; i < N; i++) { const [ax, ay, az] = P[i], [bx, by] = P[i + 1]; if (az > 0) continue; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.strokeStyle = dk; g.lineWidth = lw * 2.2; g.stroke(); }
    let run = []; const flush = () => { if (run.length > 1) { g.beginPath(); run.forEach(([px2, py2], k) => (k ? g.lineTo(px2, py2) : g.moveTo(px2, py2))); g.strokeStyle = O; g.lineWidth = lw * 3.2; g.stroke(); g.strokeStyle = col; g.lineWidth = lw * 2; g.stroke(); } run = []; };
    for (const p2 of P) { if (p2[2] > 0) run.push(p2); else flush(); } flush();
    for (let i = 4; i < N; i += 9) { const [px2, py2, pz] = P[i]; if (pz > 0) { circ(g, px2 + w * 0.2, py2 - lw, lw * 1.3); fs(g, col, lw * 0.6); } }
  }
  function lamp() {   // a seaside lamp post: a slender teal post, a shell lamp, a little hanging life ring
    // (prop audit) a sturdier teal post with coral twined round it, on a little rock; a scallop shell cupping a pearl lamp,
    // a flat pale ring of light behind it
    return bake(120, 520, (g) => {
      shadow(g, 60, 514, 48, 5);
      circ(g, 60, 58, 34); g.fillStyle = "rgba(255,244,190,.55)"; g.fill();
      rr(g, 49, 96, 22, 392, 8); fs(g, TEAL, 5);
      g.save(); rr(g, 49, 96, 22, 392, 8); g.clip(); g.fillStyle = "#5cc4d0"; g.fillRect(49, 96, 7, 392); g.restore();
      coralWrap(g, 60, 150, 470, 22, 3, PINK, PINKD, 5.5);
      rr(g, 44, 92, 32, 16, 6); fs(g, GOLD, 4);
      scallop(g, 60, 96, 40, CORALL, CORAL, null, 4.5, 7);
      circ(g, 60, 62, 19); fs(g, "#fff3c4", 5);
      g.beginPath(); g.arc(57, 59, 12, Math.PI * 1.05, Math.PI * 1.55); g.strokeStyle = CREAM; g.lineWidth = 5; g.stroke();
      bumpy(g, 60, 516, 56, 36, 5, 0.14, 8, true); fs(g, ROCK, 5);
      g.save(); bumpy(g, 60, 516, 56, 36, 5, 0.14, 8, true); g.clip(); ell(g, 46, 488, 34, 10); g.fillStyle = ROCKL; g.fill(); g.restore();
      rr(g, 44, 474, 32, 16, 6); fs(g, TEAL, 4);
    });
  }
  const PLANTC = [[PINK, "#ffd1e3"], [ORANGE, YEL], [LILAC, CREAM]];
  function planter(v) {   // a stone planter of hibiscus flowers
    const [c, l] = PLANTC[v];
    return bake(260, 220, (g) => {
      shadow(g, 130, 214, 110, 6);
      for (let k = 0; k < 7; k++) { const a = -2.8 + k * 0.42; g.beginPath(); g.ellipse(130 + Math.cos(a) * 60, 110 + Math.sin(a) * 50, 34, 16, a, 0, TAU); fs(g, k % 2 ? KELP : "#69b34e", 4); }
      for (const [x, y, r] of [[70, 80, 26], [130, 58, 30], [190, 82, 26], [102, 104, 20], [160, 106, 20]]) {
        for (let p = 0; p < 5; p++) { const a = p * TAU / 5 - 0.3; circ(g, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5); fs(g, c, 3.5); }
        circ(g, x, y, r * 0.25); fs(g, l, 3);
      }
      g.beginPath(); g.moveTo(40, 130); g.lineTo(220, 130); g.lineTo(200, 212); g.lineTo(60, 212); g.closePath(); fs(g, STONE, 6);
      rr(g, 30, 122, 200, 22, 8); fs(g, STONED, 5);
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(80 + k * 33, 172, 12, Math.PI, 0); g.strokeStyle = STONED; g.lineWidth = 4; g.stroke(); }
    });
  }
  const PARAC = [[CORAL, CREAM], [AQUA, CREAM], [YEL, ORANGE]];
  function parasol(v) {   // a beach parasol with a towel and a pail
    const [c, l] = PARAC[v];
    return bake(300, 320, (g) => {
      shadow(g, 150, 312, 120, 8);
      rr(g, 40, 278, 160, 34, 10); fs(g, [SKY, PINK, LILAC][v], 4);
      rr(g, 146, 70, 9, 240, 4); fs(g, WOODL, 3.5);
      g.beginPath(); g.moveTo(20, 120); g.quadraticCurveTo(150, -10, 280, 120); for (let k = 6; k > 0; k--) g.quadraticCurveTo(20 + (k - 0.5) * 43.3, 140, 20 + (k - 1) * 43.3, 120); g.closePath(); fs(g, c, 6);
      for (let k = 1; k < 6; k += 2) { g.beginPath(); g.moveTo(150, 30); g.quadraticCurveTo(20 + k * 43.3, 70, 20 + (k + 0.5) * 43.3, 124); g.lineTo(20 + (k - 0.5) * 43.3, 124); g.closePath(); g.fillStyle = l; g.fill(); }
      circ(g, 150, 28, 9); fs(g, GOLD, 3);
      rr(g, 220, 262, 50, 46, 8); fs(g, YEL, 4); g.beginPath(); g.arc(245, 262, 22, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 3; g.stroke();
    });
  }
  function bunting(f) {   // shell-shaped flags across the road on a rope, swaying (frame f of 3)
    // (prop audit) each flag is a scallop shell hanging from the rope by its hinge: ribs in two tones of its colour, a
    // lobed lower rim, a little knot of rope at the hinge; a thick two-tone rope between teal poles
    return bake(1300, 300, (g) => {
      const sag = [0, 14, -10][f];
      for (const x of [20, 1280]) { rr(g, x - 11, 20, 22, 276, 7); fs(g, TEAL, 5); g.save(); rr(g, x - 11, 20, 22, 276, 7); g.clip(); g.fillStyle = "#5cc4d0"; g.fillRect(x - 11, 20, 7, 276); g.restore(); circ(g, x, 20, 14); fs(g, GOLD, 5); }
      const yAt = (x) => 46 + Math.sin(x / 1300 * Math.PI) * (100 + sag);
      g.beginPath(); for (let x = 20; x <= 1280; x += 10) g.lineTo(x, yAt(x)); g.strokeStyle = O; g.lineWidth = 11; g.stroke(); g.strokeStyle = "#e8c886"; g.lineWidth = 5; g.stroke();
      const cols = [[CORAL, CORALD], [YEL, GOLDD], [AQUA, AQUAD], [PINK, PINKD], [LILAC, LILACD], [ORANGE, ORANGED]];
      for (let k = 0; k < 13; k++) {
        const x = 70 + k * 89, y = yAt(x), sw = Math.sin(k * 1.3 + f * 2) * 0.12, [c, dk] = cols[k % 6], r = 40;
        g.save(); g.translate(x, y); g.rotate(sw);
        const n = 7, a0 = Math.PI * 0.12, a1 = Math.PI * 0.88, hy = 8;
        const sh = () => { g.beginPath(); g.moveTo(0, hy); for (let i2 = 0; i2 <= n; i2++) { const a = lerp(a0, a1, i2 / n), px2 = Math.cos(a) * r, py2 = hy + Math.sin(a) * r; if (!i2) g.lineTo(px2, py2); else { const am = lerp(a0, a1, (i2 - 0.5) / n); g.quadraticCurveTo(Math.cos(am) * r * 1.14, hy + Math.sin(am) * r * 1.14, px2, py2); } } g.closePath(); };
        sh(); g.fillStyle = c; g.fill();
        g.save(); sh(); g.clip(); for (let i2 = 1; i2 < n; i2 += 2) { const b0 = lerp(a0, a1, i2 / n), b1 = lerp(a0, a1, (i2 + 1) / n); g.beginPath(); g.moveTo(0, hy); g.lineTo(Math.cos(b0) * r * 1.3, hy + Math.sin(b0) * r * 1.3); g.lineTo(Math.cos(b1) * r * 1.3, hy + Math.sin(b1) * r * 1.3); g.closePath(); g.fillStyle = dk; g.fill(); } g.restore();
        sh(); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
        g.beginPath(); g.moveTo(-15, hy + 2); g.lineTo(15, hy + 2); g.lineTo(9, hy + 14); g.lineTo(-9, hy + 14); g.closePath(); fs(g, c, 4);
        circ(g, 0, 0, 8); fs(g, "#e8c886", 4);
        g.restore();
      }
    }, 1);
  }
  // (prop audit) the turtle sits on a reef rock in the middle of a great scallop-shell basin, chin up, and the water
  // arcs from its mouth (live, from FT.spout) down into the pool either side
  const FT = { w: 600, h: 760, spout: [300, 262] };
  function fountain() {   // the turtle fountain: a scalloped basin, a stone turtle on a coral plinth spouting water
    return bake(FT.w, FT.h, (g) => {
      shadow(g, 300, 752, 230, 10);
      // the foot: a reef rock the basin stands on
      bumpy(g, 300, 756, 170, 64, 6, 0.14, 44, true); fs(g, ROCK, 7);
      g.save(); bumpy(g, 300, 756, 170, 64, 6, 0.14, 44, true); g.clip(); ell(g, 250, 704, 110, 18); g.fillStyle = ROCKL; g.fill(); circ(g, 400, 730, 12); g.fillStyle = ROCKD; g.fill(); g.restore();
      // the basin: a scallop shell, ribs in two pinks fanning down to its hinge
      const bowl = () => { g.beginPath(); g.moveTo(34, 560); g.quadraticCurveTo(60, 660, 230, 702); g.lineTo(370, 702); g.quadraticCurveTo(540, 660, 566, 560); g.closePath(); };
      bowl(); g.fillStyle = CORALL; g.fill();
      g.save(); bowl(); g.clip();
      for (let k = 0; k < 9; k++) { if (k % 2) continue; const a0 = lerp(34, 566, k / 9), a1 = lerp(34, 566, (k + 1) / 9); g.beginPath(); g.moveTo(300, 720); g.lineTo(a0, 556); g.lineTo(a1, 556); g.closePath(); g.fillStyle = "#ffd8cc"; g.fill(); }
      g.restore(); bowl(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(34, 560); for (let k = 0; k < 9; k++) { const x0 = lerp(34, 566, k / 9), x1 = lerp(34, 566, (k + 1) / 9); g.quadraticCurveTo((x0 + x1) / 2, 600, x1, 560); } g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      rr(g, 240, 694, 120, 30, 12); fs(g, CORAL, 6);
      // the pool
      ell(g, 300, 560, 266, 34); fs(g, "#7fd8e8", 7);
      ell(g, 300, 556, 200, 20); g.fillStyle = "#a8e8f2"; g.fill();
      // the rock in the pool, and the turtle on it
      bumpy(g, 300, 566, 116, 110, 6, 0.12, 46, true); fs(g, ROCK, 7);
      g.save(); bumpy(g, 300, 566, 116, 110, 6, 0.12, 46, true); g.clip(); ell(g, 266, 470, 70, 26); g.fillStyle = ROCKL; g.fill(); circ(g, 350, 530, 10); g.fillStyle = ROCKD; g.fill(); g.restore();
      ell(g, 300, 566, 116, 12); g.fillStyle = "#7fd8e8"; g.fill();
      for (const [x, y, a] of [[184, 474, 0.5], [416, 474, -0.5]]) { ell(g, x, y, 52, 21, a); fs(g, "#a6d8b8", 7); }   // back flippers
      const shellP = () => { g.beginPath(); g.moveTo(170, 446); g.quadraticCurveTo(176, 300, 300, 294); g.quadraticCurveTo(424, 300, 430, 446); g.quadraticCurveTo(300, 480, 170, 446); g.closePath(); };
      shellP(); g.fillStyle = "#7fc49a"; g.fill();
      g.save(); shellP(); g.clip();
      for (const [x, y, rx] of [[300, 340, 36], [234, 390, 30], [366, 390, 30], [300, 424, 30]]) { ell(g, x, y, rx, rx * 0.7); g.fillStyle = "#5fa87e"; g.fill(); }
      ell(g, 250, 326, 56, 18, -0.3); g.fillStyle = "#9fd8b0"; g.fill(); g.restore(); shellP(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      for (const [x, y, a] of [[184, 376, -0.9], [416, 376, 0.9]]) { ell(g, x, y, 56, 20, a); fs(g, "#a6d8b8", 7); }   // front flippers raised
      rr(g, 274, 270, 52, 50, 22); fs(g, "#a6d8b8", 7);   // the neck, chin up
      circ(g, 300, 248, 42); fs(g, "#a6d8b8", 7);
      ell(g, 283, 236, 5.5, 8); ell(g, 317, 236, 5.5, 8); g.fillStyle = O; g.fill();
      ell(g, 300, FT.spout[1], 9, 7); fs(g, "#5a9f7a", 4);
    }, 1.5);
  }
  function lifering() {
    // (prop audit) a red-and-cream ring with a rope looped round it, hung on a brass hook on a wooden post; a little brass
    // plaque under it, the post set in a sandy mound
    return bake(140, 220, (g) => {
      shadow(g, 70, 214, 56, 5);
      ell(g, 70, 216, 44, 12); fs(g, SAND, 4);
      rr(g, 58, 22, 24, 194, 7); g.fillStyle = WOODL; g.fill();
      g.save(); rr(g, 58, 22, 24, 194, 7); g.clip(); g.fillStyle = WOOD; g.fillRect(72, 22, 10, 194); g.restore();
      rr(g, 58, 22, 24, 194, 7); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke();
      rr(g, 54, 16, 32, 14, 6); fs(g, WOODD, 4);
      const cx = 70, cy = 96, R = 32, rw = 12;
      g.beginPath(); g.arc(cx, cy, R + rw, 0, TAU); g.arc(cx, cy, R - rw, 0, TAU, true); g.fillStyle = CREAM; g.fill();
      for (let k = 0; k < 4; k++) { const a0 = k * Math.PI / 2 + 0.35, a1 = a0 + 0.85; g.beginPath(); g.arc(cx, cy, R + rw, a0, a1); g.arc(cx, cy, R - rw, a1, a0, true); g.closePath(); g.fillStyle = RED; g.fill(); }
      g.beginPath(); g.arc(cx, cy, R + rw, 0, TAU); g.strokeStyle = O; g.lineWidth = 4.5; g.stroke(); g.beginPath(); g.arc(cx, cy, R - rw, 0, TAU); g.stroke();
      for (let k = 0; k < 4; k++) {   // the rope, looped from point to point round the outside
        const a0 = k * Math.PI / 2 + 0.35 + 0.42 + Math.PI / 4, a1 = a0 + Math.PI / 2, am = (a0 + a1) / 2;
        g.beginPath(); g.moveTo(cx + Math.cos(a0) * (R + rw - 2), cy + Math.sin(a0) * (R + rw - 2)); g.quadraticCurveTo(cx + Math.cos(am) * (R + rw + 12), cy + Math.sin(am) * (R + rw + 12), cx + Math.cos(a1) * (R + rw - 2), cy + Math.sin(a1) * (R + rw - 2));
        g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = "#e8c886"; g.lineWidth = 4; g.stroke();
      }
      rr(g, 62, 38, 16, 12, 5); fs(g, GOLD, 3.5);   // the hook
      rr(g, 50, 168, 40, 22, 5); fs(g, GOLD, 4); rr(g, 56, 174, 28, 10, 3); g.fillStyle = GOLDD; g.fill();
    });
  }

  // ---------- THE SEASIDE AQUARIUM (the grand front you drive in through) ----------
  // 1800 x 1500 at 1x (WORLD_W 5800: 1 px = about 3.2 world units). The doors' arch spans the road. The clock sits in
  // the great scallop shell above (drawn live), pennants fly from the towers (live), bubbles rise in the doorway (live).
  const AQ = { w: 1800, h: 1500, arch: [900, 1230, 540], clock: [900, 392, 92], flags: [[268, 168], [1532, 168]] };
  function aquarium() {
    return bake(AQ.w, AQ.h, (g) => {
      const [ax, ay, ar] = AQ.arch;
      const blocks = (x0, y0, x1, y1, col) => {   // stone courses: rows of blocks, every other row shifted
        g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
        g.strokeStyle = col; g.lineWidth = 3;
        for (let y = y0 + 48, row = 0; y < y1; y += 48, row++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
          for (let x = x0 + (row % 2 ? 60 : 0); x < x1; x += 120) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 48); g.stroke(); } }
        g.restore();
      };
      // the main hall
      rr(g, 140, 560, 1520, 940, 14); fs(g, "#bfeee6", 9);
      blocks(140, 560, 1660, 1500, "rgba(80,150,150,.28)");
      // the towers, with shell domes
      for (const x0 of [110, 1390]) {
        rr(g, x0, 330, 300, 1170, 12); fs(g, "#a8e4dc", 9);
        blocks(x0, 330, x0 + 300, 1500, "rgba(70,140,140,.3)");
        const cx = x0 + 150;
        g.beginPath(); g.moveTo(x0 - 20, 344); g.quadraticCurveTo(x0 - 10, 150, cx, 140); g.quadraticCurveTo(x0 + 310, 150, x0 + 320, 344); g.closePath(); fs(g, CORALL, 9);
        for (let k = 1; k < 8; k++) { const px = lerp(x0 - 20, x0 + 320, k / 8); g.beginPath(); g.moveTo(cx, 148); g.quadraticCurveTo(lerp(cx, px, 0.7), 200, px, 340); g.strokeStyle = CORAL; g.lineWidth = 6; g.stroke(); }
        rr(g, x0 - 30, 330, 360, 34, 10); fs(g, GOLD, 6);
        for (let k = 0; k < 9; k++) { circ(g, x0 - 10 + k * 40, 380, 15); fs(g, CREAM, 3.5); }
        // portholes with a fish in each
        for (const [y, col] of [[520, ORANGE], [760, PINK], [1000, YEL]]) {
          circ(g, cx, y, 70); fs(g, GOLD, 8); circ(g, cx, y, 54); fs(g, "#5cc4dc", 5);
          ell(g, cx - 4, y + 4, 26, 16); fs(g, col, 4); g.beginPath(); g.moveTo(cx + 18, y + 4); g.lineTo(cx + 36, y - 10); g.lineTo(cx + 36, y + 18); g.closePath(); fs(g, col, 4);
          circ(g, cx - 18, y, 4); g.fillStyle = O; g.fill();
          for (const [bx, by, br] of [[cx - 24, y - 30, 6], [cx - 14, y - 42, 4]]) { circ(g, bx, by, br); g.fillStyle = "rgba(255,255,255,.75)"; g.fill(); }
          ell(g, cx - 26, y - 26, 14, 8, -0.7); g.fillStyle = "rgba(255,255,255,.35)"; g.fill();
        }
        rr(g, x0 + 30, 1180, 240, 320, 120); fs(g, "#8fd8cc", 7);
        for (let k = 0; k < 3; k++) { rr(g, x0 + 60 + k * 66, 1230, 46, 230, 22); fs(g, "#bfe8f8", 4); }
      }
      // the wave cornice along the top of the hall
      rr(g, 120, 520, 1560, 60, 16); fs(g, TEAL, 8);
      g.beginPath(); g.moveTo(120, 580); for (let k = 0; k < 26; k++) { const x = 120 + k * 60; g.quadraticCurveTo(x + 15, 616, x + 30, 600); g.quadraticCurveTo(x + 45, 584, x + 60, 610); } g.lineTo(1680, 580); g.closePath(); fs(g, CREAM, 5);
      for (let k = 0; k < 26; k++) { circ(g, 150 + k * 60, 546, 9); fs(g, GOLD, 3); }
      // the great scallop shell over the doors, the clock in its heart
      scallop(g, ax, 600, 470, "#ffd0c4", CORAL, CREAM, 9, 13);
      g.beginPath(); for (let k = 0; k <= 13; k++) { const a = lerp(Math.PI * 1.08, Math.PI * 1.92, k / 13); circ(g, ax + Math.cos(a) * 490, 600 + Math.sin(a) * 490, 16); fs(g, CREAM, 4); }
      const [cx, cy, cr] = AQ.clock;
      circ(g, cx, cy, cr + 34); fs(g, GOLD, 9); circ(g, cx, cy, cr + 16); fs(g, GOLDD, 5);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, cx + Math.cos(a) * (cr + 25), cy + Math.sin(a) * (cr + 25), 7); fs(g, CREAM, 2.5); }
      // the turtle weathervane on top of the shell
      rr(g, ax - 6, 70, 12, 70, 4); fs(g, GOLDD, 3);
      ell(g, ax, 64, 46, 24); fs(g, GOLD, 5); circ(g, ax - 52, 60, 14); fs(g, GOLD, 4);
      for (const [x, y, a] of [[ax - 28, 84, 0.6], [ax + 28, 84, -0.6]]) { ell(g, x, y, 16, 7, a); fs(g, GOLD, 3.5); }
      // the name over the doors
      rr(g, 520, 612, 760, 104, 30); fs(g, TEAL, 8);
      rr(g, 540, 626, 720, 76, 22); fs(g, CREAM, 4);
      words(g, "Seaside Aquarium", 900, 666, 660, 62, TEAL);
      // twisted coral columns either side of the doors
      for (const x of [ax - ar - 70, ax + ar + 70]) {
        rr(g, x - 52, 740, 104, 760, 24); fs(g, CORALL, 8);
        g.save(); rr(g, x - 52, 740, 104, 760, 24); g.clip();
        for (let k = -2; k < 18; k++) { g.beginPath(); g.moveTo(x - 60, 760 + k * 50); g.lineTo(x + 60, 720 + k * 50); g.strokeStyle = CORAL; g.lineWidth = 18; g.stroke(); }
        g.restore(); rr(g, x - 52, 740, 104, 760, 24); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
        rr(g, x - 76, 712, 152, 44, 14); fs(g, GOLD, 7); rr(g, x - 70, 1452, 140, 48, 12); fs(g, GOLD, 7);
        scallop(g, x, 712, 54, CREAM, CORALL, null, 5, 7);
      }
      // the doorway: the arch of the voussoirs, and the blue of the tunnel inside, glass rings going down into the deep
      g.beginPath(); g.moveTo(ax - ar, 1500); g.lineTo(ax - ar, ay); g.arc(ax, ay, ar, Math.PI, 0); g.lineTo(ax + ar, 1500); g.closePath(); fs(g, "#2a8fb8", 9);
      g.save(); g.beginPath(); g.moveTo(ax - ar, 1500); g.lineTo(ax - ar, ay); g.arc(ax, ay, ar, Math.PI, 0); g.lineTo(ax + ar, 1500); g.closePath(); g.clip();
      g.fillStyle = "#56b8d8"; g.fillRect(ax - ar, ay - ar, ar * 2, ar * 0.6);
      for (let k = 1; k < 6; k++) { const s = 1 - k * 0.15, rx = ar * s, by = 1500 - k * 26; g.beginPath(); g.moveTo(ax - rx, by); g.lineTo(ax - rx, by - (1500 - ay) * s); g.arc(ax, by - (1500 - ay) * s, rx, Math.PI, 0); g.lineTo(ax + rx, by); g.strokeStyle = `rgba(200,245,250,${0.55 - k * 0.07})`; g.lineWidth = 12 - k; g.stroke(); }
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(ax - 360 + k * 220, ay - ar); g.lineTo(ax - 300 + k * 220, ay - ar); g.lineTo(ax - 420 + k * 220 + 160, 1500); g.lineTo(ax - 480 + k * 220 + 160, 1500); g.closePath(); g.fillStyle = "rgba(255,255,255,.12)"; g.fill(); }
      g.beginPath(); g.moveTo(ax - 120, 1500); g.lineTo(ax - 30, 1300); g.lineTo(ax + 30, 1300); g.lineTo(ax + 120, 1500); g.closePath(); g.fillStyle = "#9fc4d0"; g.fill();
      for (const [x, y, col, d] of [[ax - 260, 980, ORANGE, 1], [ax + 230, 1080, YEL, -1], [ax - 120, 1160, PINK, 1], [ax + 300, 900, CORALL, -1]]) {
        ell(g, x, y, 36, 20); fs(g, col, 5); g.beginPath(); g.moveTo(x + d * 30, y); g.lineTo(x + d * 56, y - 18); g.lineTo(x + d * 56, y + 18); g.closePath(); fs(g, col, 5);
        circ(g, x - d * 20, y - 4, 5); g.fillStyle = O; g.fill();
      }
      g.restore();
      // the arch's frame: cream and sea-green blocks, a gold keystone with a pearl
      for (let k = 0; k < 15; k++) {
        const a0 = Math.PI + k / 15 * Math.PI, a1 = Math.PI + (k + 1) / 15 * Math.PI;
        g.beginPath(); g.arc(ax, ay, ar + 70, a0, a1); g.arc(ax, ay, ar, a1, a0, true); g.closePath(); fs(g, k % 2 ? "#a8e4dc" : CREAM, 6);
      }
      for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { rr(g, ax + sx * (ar + 35) - 35, ay + k * 46, 70, 46, 6); fs(g, k % 2 ? CREAM : "#a8e4dc", 5); }
      g.beginPath(); g.moveTo(ax - 54, ay - ar - 80); g.lineTo(ax + 54, ay - ar - 80); g.lineTo(ax + 40, ay - ar + 8); g.lineTo(ax - 40, ay - ar + 8); g.closePath(); fs(g, GOLD, 7);
      circ(g, ax, ay - ar - 36, 20); fs(g, CREAM, 5); circ(g, ax - 6, ay - ar - 42, 6); g.fillStyle = "#fff"; g.fill();
      // flowers and shells at the foot of the front
      for (const x of [230, 520, 1280, 1570]) for (let k = 0; k < 5; k++) { circ(g, x - 60 + k * 30, 1480 - (k % 2) * 14, 16); fs(g, [PINK, YEL, CORAL, LILAC, CREAM][k], 4); }
    }, 1);
  }
  // the sunshine door at the top of the ramp: a shell-framed doorway full of sunlight, the beach and the sky in it
  const SD = { w: 1300, h: 1000, c: [650, 1000], rx: 520, ry: 720 };
  function sunDoor() {
    return bake(SD.w, SD.h, (g) => {
      const [cx, by] = SD.c, rx = SD.rx, ry = SD.ry;
      const door = (k, keep) => { if (!keep) g.beginPath(); g.moveTo(cx - rx * k, by); g.lineTo(cx - rx * k, by - ry * k * 0.42); g.ellipse(cx, by - ry * k * 0.42, rx * k, ry * k * 0.58, 0, Math.PI, 0); g.lineTo(cx + rx * k, by); g.closePath(); };
      // the wall round it: sand-coloured stone with shells set in it
      g.fillStyle = "#e9d6a8"; g.fillRect(0, 0, SD.w, SD.h);
      seed = 41;
      for (let k = 0; k < 40; k++) { const x = rnd() * SD.w, y = rnd() * SD.h; ell(g, x, y, 30 + rnd() * 30, 14 + rnd() * 10); g.fillStyle = k % 2 ? "#dcc694" : "#f2e2bc"; g.fill(); }
      for (let k = 0; k < 14; k++) { const x = 60 + rnd() * (SD.w - 120), y = 60 + rnd() * (SD.h - 120); scallop(g, x, y, 22, [CORALL, CREAM, PINK][k % 3], "rgba(122,78,50,.4)", null, 3, 6); }
      // the sunlit doorway
      door(1); g.fillStyle = "#7fcff5"; g.fill();
      g.save(); door(1); g.clip();
      g.fillStyle = "#a9e0fa"; g.fillRect(0, by - ry * 0.55, SD.w, ry);
      g.fillStyle = "#d6f2ff"; g.fillRect(0, by - ry * 0.4, SD.w, ry);
      circ(g, cx + 160, by - ry * 0.7, 80); g.fillStyle = "#fff0a0"; g.fill(); circ(g, cx + 160, by - ry * 0.7, 120); g.fillStyle = "rgba(255,240,160,.35)"; g.fill();
      g.fillStyle = "#3fb5d8"; g.fillRect(0, by - ry * 0.3, SD.w, 60);
      g.fillStyle = "#7fd8ea"; g.fillRect(0, by - ry * 0.3 + 18, SD.w, 10);
      g.fillStyle = SAND; g.fillRect(0, by - ry * 0.3 + 60, SD.w, ry);
      const hy2 = by - ry * 0.3 + 60;   // the road running on out onto the sunny promenade
      for (const [w0, w1, col] of [[230, 14, "#fffaf3"], [212, 12, CORAL], [184, 10, "#dcd2c8"]]) { g.beginPath(); g.moveTo(cx - w0, by); g.lineTo(cx - w1, hy2); g.lineTo(cx + w1, hy2); g.lineTo(cx + w0, by); g.closePath(); g.fillStyle = col; g.fill(); }
      for (let k = 0; k < 4; k++) { const p0 = k / 4, p1 = p0 + 0.12, y0 = lerp(by, hy2, p0 * p0 * 0 + p0), y1 = lerp(by, hy2, p1); g.beginPath(); g.moveTo(cx - lerp(8, 1, p0), y0); g.lineTo(cx - lerp(8, 1, p1), y1); g.lineTo(cx + lerp(8, 1, p1), y1); g.lineTo(cx + lerp(8, 1, p0), y0); g.closePath(); g.fillStyle = "#fffaf3"; g.fill(); }
      for (const [x, s] of [[cx - 360, 1], [cx + 380, -1]]) { g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(x + s * 30, by - 220, x + s * 70, by - 330); g.strokeStyle = WOOD; g.lineWidth = 22; g.stroke(); for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.55; g.beginPath(); g.moveTo(x + s * 70, by - 330); g.quadraticCurveTo(x + s * 70 + Math.cos(a) * 90, by - 330 + Math.sin(a) * 60 - 20, x + s * 70 + Math.cos(a) * 150, by - 330 + Math.sin(a) * 40 + 50); g.strokeStyle = "#69b34e"; g.lineWidth = 20; g.stroke(); } }
      g.restore();
      // the frame: a thick gold scalloped arch with pearls
      door(1.08); door(1, true); g.fillStyle = GOLD; g.fill("evenodd");
      door(1.08); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); door(1); g.stroke();
      for (let k = 0; k <= 16; k++) { const a = Math.PI + k / 16 * Math.PI; circ(g, cx + Math.cos(a) * rx * 1.04, by - ry * 0.45 + Math.sin(a) * ry * 0.6, 14); fs(g, CREAM, 4); }
      scallop(g, cx, by - ry * 1.04 + 60, 110, CORALL, CORAL, CREAM, 7, 9);
      rr(g, cx - 220, 26, 440, 70, 24); fs(g, TEAL, 6); words(g, "Up to the sunshine!", cx, 62, 400, 40, CREAM);
    }, 1);
  }

  // ---------- down below: corals, rocks, kelp, the reef ----------
  // six corals: 0 brain coral, 1 branching (pink), 2 tube sponges (orange), 3 plate coral stack (lilac), 4 mushroom and
  // finger corals (yellow), 5 a coral garden clump of all sorts
  function coral(v) {
    return bake(360, 320, (g) => {
      shadow(g, 180, 312, 160, 8);
      if (v === 0) {
        // (prop audit) a brain coral: maze grooves carved in a darker pink that follow the dome, a paler upper-left
        bumpy(g, 180, 304, 150, 186, 11, 0.06, 7, true); fs(g, "#f5a8c0", 7);
        g.save(); bumpy(g, 180, 304, 150, 186, 11, 0.06, 7, true); g.clip();
        ell(g, 128, 170, 120, 90, -0.3); g.fillStyle = "#ffc4d6"; g.fill();
        g.strokeStyle = "#de7aa0"; g.lineWidth = 8;
        for (let k = 1; k < 6; k++) { const q = 1 - k * 0.16; g.beginPath(); for (let a = Math.PI * 1.02; a <= Math.PI * 1.98; a += 0.05) { const w = 1 + Math.sin(a * 9 + k * 2.1) * 0.05; g.lineTo(180 + Math.cos(a) * 150 * q * w, 304 + Math.sin(a) * 186 * q * w); } g.stroke(); }
        seed = 31; for (let k = 0; k < 14; k++) {   // short cross-grooves joining the rings (the maze)
          const a = Math.PI * (1.08 + rnd() * 0.84), q = 1 - (1 + ((rnd() * 4) | 0)) * 0.16;
          g.beginPath(); g.moveTo(180 + Math.cos(a) * 150 * q, 304 + Math.sin(a) * 186 * q); g.quadraticCurveTo(180 + Math.cos(a + 0.08) * 150 * (q - 0.08), 304 + Math.sin(a + 0.08) * 186 * (q - 0.08), 180 + Math.cos(a) * 150 * (q - 0.16), 304 + Math.sin(a) * 186 * (q - 0.16)); g.stroke();
        }
        g.restore();
      } else if (v === 1) {
        g.translate(180, 312); g.scale(0.8, 0.86); g.translate(-180, -312);
        const br = (x, y, a, L, w, d) => {
          const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
          g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = w + 9; g.stroke(); g.strokeStyle = "#ff8fb0"; g.lineWidth = w; g.stroke();
          if (d > 0) { br(ex, ey, a - 0.45, L * 0.72, w * 0.78, d - 1); br(ex, ey, a + 0.42, L * 0.7, w * 0.78, d - 1); }
          else { circ(g, ex, ey, w * 0.62); fs(g, "#ffd1e0", 4); }
        };
        br(180, 310, -Math.PI / 2, 90, 34, 3); br(110, 310, -Math.PI / 2 - 0.5, 70, 26, 2); br(250, 310, -Math.PI / 2 + 0.5, 70, 26, 2);
      } else if (v === 2) {
        for (const [x, h, w, c] of [[110, 220, 52, ORANGE], [180, 280, 60, "#ff7f50"], [250, 200, 50, ORANGE], [70, 130, 40, YEL], [300, 140, 40, "#ffb35c"]]) {
          rr(g, x - w / 2, 312 - h, w, h, w * 0.4); fs(g, c, 7);
          ell(g, x, 316 - h + w * 0.18, w * 0.38, w * 0.16); g.fillStyle = "#b8502a"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
          g.beginPath(); g.moveTo(x - w * 0.22, 300); g.lineTo(x - w * 0.22, 330 - h); g.strokeStyle = "rgba(255,255,255,.3)"; g.lineWidth = 6; g.stroke();
        }
      } else if (v === 3) {
        // (prop audit) a table coral: a wide flat top on a stout trunk, lobed uneven rims, a darker underside, polyp dots;
        // a smaller table off to one side, a little reef rock at its foot
        const table = (cx, cy, rx, ry, sd) => {   // the plate: a darker underside, a lobed top, little upturned fingers
          lobes(g, cx, cy + 18, rx * 0.97, ry * 0.9, 14, 0.12, sd); fs(g, LILACD, 6);
          g.save(); lobes(g, cx, cy + 18, rx * 0.97, ry * 0.9, 14, 0.12, sd); g.clip(); for (let x = cx - rx; x < cx + rx; x += 16) { g.beginPath(); g.moveTo(x, cy + 6); g.lineTo(x + 4, cy + ry + 30); g.strokeStyle = "#7f5fc4"; g.lineWidth = 5; g.stroke(); } g.restore();
          seed = sd + 9; const fing = []; for (let k = 0; k < 11; k++) { const a = Math.PI * (1.08 + k / 10 * 0.84), q = 0.55 + rnd() * 0.4; fing.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, 7 + rnd() * 5]); }
          lobes(g, cx, cy, rx, ry, 14, 0.12, sd); fs(g, LILAC, 6);
          g.save(); lobes(g, cx, cy, rx, ry, 14, 0.12, sd); g.clip(); ell(g, cx - rx * 0.25, cy - ry * 0.3, rx * 0.72, ry * 0.62); g.fillStyle = "#d4c0ff"; g.fill(); g.restore();
          seed = sd + 5; for (let k = 0; k < Math.round(rx / 9); k++) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 0.8; circ(g, cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r + 4, 4.5); g.fillStyle = "#9a78dc"; g.fill(); }
          for (const [x, y, h] of fing) { circ(g, x, y - 2, h * 0.55); g.fillStyle = "#e4d8ff"; g.fill(); }
        };
        // a short stout trunk that splits into stubby arms under the plate (a table, not a mushroom)
        for (const [x0, x1, w] of [[176, 92, 22], [184, 270, 22], [180, 150, 26], [182, 214, 26]]) { g.beginPath(); g.moveTo(x0, 300); g.quadraticCurveTo((x0 + x1) / 2, 250, x1, 196); g.strokeStyle = O; g.lineWidth = w + 12; g.stroke(); g.strokeStyle = LILACD; g.lineWidth = w; g.stroke(); }
        table(184, 176, 166, 36, 47);
        for (const [x, col] of [[80, PINK], [300, YEL]]) for (let b = -1; b <= 1; b++) {   // little finger corals at its sides
          g.beginPath(); g.moveTo(x, 304); g.quadraticCurveTo(x + b * 16, 280, x + b * 14, 256 - (b ? 0 : 10)); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = col; g.lineWidth = 11; g.stroke();
        }
        bumpy(g, 186, 314, 150, 26, 6, 0.15, 12, true); fs(g, ROCK, 5);
        for (const [x, h] of [[132, 40], [144, 30], [236, 42], [248, 30]]) { g.beginPath(); g.moveTo(x, 312); g.quadraticCurveTo(x - 8, 312 - h * 0.6, x + 6, 312 - h); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = KELP; g.lineWidth = 4.5; g.stroke(); }
      } else if (v === 4) {
        for (const [x, h, c] of [[70, 140, YEL], [120, 210, "#ffd84d"], [170, 170, YEL], [230, 240, "#ffd84d"], [290, 160, YEL]]) {
          g.beginPath(); g.moveTo(x - 18, 312); g.quadraticCurveTo(x - 22, 312 - h * 0.6, x - 10, 312 - h); g.quadraticCurveTo(x, 312 - h - 20, x + 10, 312 - h); g.quadraticCurveTo(x + 22, 312 - h * 0.6, x + 18, 312); g.closePath(); fs(g, c, 6);
          for (let k = 1; k < 5; k++) { circ(g, x + (k % 2 ? -5 : 5), 312 - h * k / 5, 4); g.fillStyle = "#e0a02a"; g.fill(); }
        }
        for (const [x, r] of [[60, 50], [300, 46]]) { g.beginPath(); g.ellipse(x, 300, r, 22, 0, Math.PI, TAU); g.closePath(); fs(g, "#7fd8c0", 6); for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + k * r * 0.3, 284); g.strokeStyle = "#4fb8a0"; g.lineWidth = 3; g.stroke(); } }
      } else {
        // (prop audit) one clear coral each: a blue brain coral with maze grooves, and beside it a cluster of red tube
        // sponges with open dark mouths
        for (const [x, h, w, a] of [[236, 236, 40, -0.12], [280, 186, 38, 0.1], [314, 120, 32, 0.22], [212, 150, 34, -0.3]]) {
          g.save(); g.translate(x, 312); g.rotate(a);
          rr(g, -w / 2, -h, w, h + 10, w * 0.45); fs(g, RED, 6);
          g.save(); rr(g, -w / 2, -h, w, h + 10, w * 0.45); g.clip(); g.fillStyle = "#ff7f72"; g.fillRect(-w / 2, -h, w * 0.32, h + 10); g.fillStyle = "#cf4038"; g.fillRect(w * 0.22, -h, w * 0.3, h + 10); g.restore();
          ell(g, 0, -h + w * 0.2, w * 0.4, w * 0.17); g.fillStyle = "#7a2a2a"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
          g.restore();
        }
        bumpy(g, 108, 310, 98, 118, 8, 0.07, 13, true); fs(g, "#8fc8f4", 6);
        g.save(); bumpy(g, 108, 310, 98, 118, 8, 0.07, 13, true); g.clip();
        ell(g, 76, 230, 70, 56, -0.3); g.fillStyle = "#b4dcfa"; g.fill();
        g.strokeStyle = "#5a96d0"; g.lineWidth = 7;
        for (let k = 1; k < 5; k++) { const q = 1 - k * 0.19; g.beginPath(); for (let a = Math.PI * 1.03; a <= Math.PI * 1.97; a += 0.06) { const w = 1 + Math.sin(a * 8 + k * 2.4) * 0.06; g.lineTo(108 + Math.cos(a) * 98 * q * w, 310 + Math.sin(a) * 118 * q * w); } g.stroke(); }
        seed = 37; for (let k = 0; k < 9; k++) { const a = Math.PI * (1.1 + rnd() * 0.8), q = 1 - (1 + ((rnd() * 3) | 0)) * 0.19; g.beginPath(); g.moveTo(108 + Math.cos(a) * 98 * q, 310 + Math.sin(a) * 118 * q); g.lineTo(108 + Math.cos(a) * 98 * (q - 0.19), 310 + Math.sin(a) * 118 * (q - 0.19)); g.stroke(); }
        g.restore();
        for (const [x, h] of [[30, 40], [40, 54], [196, 44]]) { g.beginPath(); g.moveTo(x, 312); g.quadraticCurveTo(x - 6, 312 - h * 0.6, x + 8, 312 - h); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = KELP; g.lineWidth = 4.5; g.stroke(); }
      }
    }, 1.5);
  }
  function seaFan(v) {   // a sea fan: lacy branches in a fan, purple or orange
    // (prop audit) thick branches over a flat pale web, on a little reef rock, a small fish peeking out from behind
    const c = v ? ORANGE : PURP, l = v ? YEL : "#c9b4ff", web = v ? "#ffe2b0" : "#ddd0fa";
    return bake(360, 420, (g) => {
      shadow(g, 180, 414, 90, 6);
      seed = 17 + v;
      const tips = []; for (let k = 0; k < 9; k++) { const a = -Math.PI + 0.3 + k / 8 * (Math.PI - 0.6); tips.push([180 + Math.cos(a) * 158, 330 + Math.sin(a) * 296]); }
      if (v) fishlet(g, 300, 104, 34, "#5aa8e8", BLUED, 1, 6); else fishlet(g, 52, 126, 34, ORANGE, ORANGED, -1, 6);
      const edge = () => { g.beginPath(); g.moveTo(180, 396); g.lineTo(tips[0][0] + 6, tips[0][1] + 20); for (let k = 0; k < tips.length; k++) { const [x, y] = tips[k]; if (k) { const [x0, y0] = tips[k - 1]; g.quadraticCurveTo((x + x0) / 2 + (x + x0 - 360) * 0.07, (y + y0) / 2 - 30, x, y); } else g.lineTo(x, y); } g.lineTo(tips[8][0] - 6, tips[8][1] + 20); g.closePath(); };
      edge(); fs(g, web, 6);
      const net = (lw, col) => {
        for (const [x, y] of tips) { g.beginPath(); g.moveTo(180, 396); g.quadraticCurveTo((180 + x) / 2 + (x - 180) * 0.15, (396 + y) / 2 + 10, x, y); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
        for (const r of [0.4, 0.62, 0.84]) { g.beginPath(); tips.forEach(([x, y], k) => { const px2 = lerp(180, x, r), py2 = lerp(396, y, r) + Math.sin(r * Math.PI) * 6; k ? g.lineTo(px2, py2) : g.moveTo(px2, py2); }); g.strokeStyle = col; g.lineWidth = lw * 0.7; g.stroke(); }
      };
      net(20, O); net(11, c);
      g.save(); edge(); g.clip(); for (const r of [0.62]) { g.beginPath(); tips.forEach(([x, y], k) => { const px2 = lerp(180, x, r) - 3, py2 = lerp(396, y, r) - 3; k ? g.lineTo(px2, py2) : g.moveTo(px2, py2); }); g.strokeStyle = l; g.lineWidth = 3.5; g.stroke(); } g.restore();
      for (const [x, y] of tips) { circ(g, x, y, 11); fs(g, l, 5); }
      bumpy(g, 180, 416, 74, 34, 5, 0.15, 30 + v, true); fs(g, ROCK, 6);
      g.save(); bumpy(g, 180, 416, 74, 34, 5, 0.15, 30 + v, true); g.clip(); ell(g, 160, 392, 50, 14); g.fillStyle = ROCKL; g.fill(); g.restore();
    });
  }
  const ROCKC = [[ROCK, ROCKL, ROCKD], ["#b0a8a0", "#cfc6bc", "#90887e"], ["#a2aec0", "#c4cedc", "#828ea2"]];
  function rock(v) {   // a bumpy reef rock: ledges, a few corals and sea grass on top
    const [c, l, d] = ROCKC[v];
    return bake(640, 360, (g) => { g.translate(320, 350); g.scale(0.95, 1); g.translate(-320, -350);
      shadow(g, 320, 350, 300, 10);
      bumpy(g, 320, 350, 300, 230 + v * 30, 9, 0.12, 21 + v, true); fs(g, c, 8);
      g.save(); bumpy(g, 320, 350, 300, 230 + v * 30, 9, 0.12, 21 + v, true); g.clip();
      for (let k = 0; k < 4; k++) { const y = 200 + k * 42 - v * 10; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 640; x += 40) g.quadraticCurveTo(x + 20, y - 14 + (x % 80 ? 10 : -6), x + 40, y + (x % 120 ? 4 : -8)); g.strokeStyle = d; g.lineWidth = 6; g.stroke();
        g.beginPath(); g.moveTo(0, y - 8); for (let x = 0; x <= 640; x += 40) g.lineTo(x + 40, y - 8 + (x % 120 ? 4 : -8)); g.strokeStyle = l; g.lineWidth = 4; g.stroke(); }
      seed = 5 + v; for (let k = 0; k < 16; k++) { circ(g, 40 + rnd() * 560, 180 + rnd() * 160, 6 + rnd() * 10); g.fillStyle = d; g.fill(); }
      g.restore();
      seed = 9 + v;
      for (let k = 0; k < 5; k++) { const x = 120 + k * 100 + rnd() * 30, top = 140 + Math.abs(k - 2) * 30 - v * 20; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x + j * 8, top + 20); g.quadraticCurveTo(x + j * 8 - 14, top - 20, x + j * 8 + (j - 1.5) * 10, top - 50 - rnd() * 30); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = KELP; g.lineWidth = 4; g.stroke(); } }
      for (const [x, col] of [[200, PINK], [430, YEL], [330, CORAL]]) { circ(g, x, 128 + (x % 3) * 12 - v * 20, 22); fs(g, col, 5); circ(g, x, 128 + (x % 3) * 12 - v * 20, 9); g.fillStyle = CREAM; g.fill(); }
    }, 1.5);
  }
  function kelp(v) {   // a tall strand of kelp: a wavy stalk with leaves either side and little floats
    // (prop audit) broad wavy ribbon blades in two greens split by a darker midrib, a round gas float at each blade's
    // foot, the stalks gripping a little reef rock with a knobbly holdfast
    return bake(300, 1000, (g) => {
      shadow(g, 150, 994, 110, 6);
      seed = 3 + v * 5;
      const pal = [["#93cf62", KELP, KELPD], ["#86c85a", "#69b34e", "#4f8f3a"], ["#a2d36a", "#7fbf5a", "#5f9f44"]][v];
      for (let s = 1; s >= 0; s--) {   // the back stalk first (darker), then the front one
        const x0 = 150 + (s ? 12 : -10), ph = s * 1.7 + v * 0.9, top = 70 + s * 150 + v * 20;
        const X = (y) => x0 + Math.sin(y / 150 + ph) * 22 * (1 - (y - top) / 2400);
        const [c1, c2, md] = s ? [pal[1], pal[2], "#3f7a30"] : pal;
        g.beginPath(); for (let y = 940; y >= top; y -= 10) g.lineTo(X(y), y); g.strokeStyle = O; g.lineWidth = 20; g.stroke(); g.strokeStyle = md; g.lineWidth = 11; g.stroke();
        let sd = s ? 1 : -1;
        for (let y = 900; y > top + 60; y -= 122 + rnd() * 20) {
          const bx = X(y), L = 176 + rnd() * 30 - (900 - y) * 0.04, W = 36 + rnd() * 6;
          blade(g, bx, y, bx + sd * L * 0.42, y - L * 0.2, bx + sd * L * 0.3, y - L, W, c1, c2, md, 5, 0.12);
          circ(g, bx + sd * 4, y + 2, 11); fs(g, "#d4bf5a", 4.5); circ(g, bx + sd * 4 + 3, y + 5, 4.5); g.fillStyle = "#b39a3a"; g.fill();
          sd = -sd;
        }
        const tx = X(top);   // the top: one last blade carrying on up
        blade(g, tx, top + 6, tx + 36, top - 30, tx + 10, top - (s ? 130 : 66), 30, c1, c2, md, 5, 0.12);
      }
      // the holdfast: knobbly roots gripping a rock
      bumpy(g, 150, 996, 96, 58, 6, 0.14, 40 + v, true); fs(g, ROCK, 6);
      g.save(); bumpy(g, 150, 996, 96, 58, 6, 0.14, 40 + v, true); g.clip(); ell(g, 118, 950, 70, 26); g.fillStyle = ROCKL; g.fill(); circ(g, 190, 978, 9); circ(g, 120, 984, 6); g.fillStyle = ROCKD; g.fill(); g.restore();
      for (const [dx, a] of [[-40, 2.5], [-18, 2.0], [8, 1.3], [30, 0.7], [-4, 1.65]]) {
        g.beginPath(); g.moveTo(150 + dx * 0.4, 936); g.quadraticCurveTo(150 + dx, 948, 150 + dx + Math.cos(a) * 40, 948 + Math.sin(a) * 18); g.strokeStyle = O; g.lineWidth = 15; g.stroke(); g.strokeStyle = "#6f9a3e"; g.lineWidth = 8; g.stroke();
      }
    }, 1.25);
  }
  function giantShell(v) {   // a giant conch (0) or scallop (1) lying on the sand
    return bake(330, 240, (g) => { g.translate(12, 0);
      shadow(g, 150, 232, 130, 7);
      if (v) { scallop(g, 150, 230, 140, CORALL, CORAL, CREAM, 6, 11); return; }
      // (prop audit) a conch on its side: a pointed spire of stacked whorls to the right, a row of round knobs on the
      // shoulder, spiral bands, and a big pink flared lip on the left
      const SH = "#ffd9b8", SHD = "#e8a87a";
      for (const [x, y] of [[104, 92], [138, 76], [174, 70], [208, 74]]) { circ(g, x, y, 14); fs(g, SH, 5); }
      g.beginPath(); g.moveTo(206, 86); g.lineTo(244, 70); g.lineTo(300, 58); g.lineTo(292, 82); g.quadraticCurveTo(272, 106, 250, 128); g.closePath(); fs(g, SH, 6);
      for (const [x0, y0, x1, y1] of [[228, 76, 236, 112], [258, 66, 262, 100], [280, 61, 282, 86]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 12, (y0 + y1) / 2, x1, y1); g.strokeStyle = SHD; g.lineWidth = 6; g.stroke(); }
      const body = () => { g.beginPath(); g.moveTo(70, 228); g.quadraticCurveTo(36, 160, 96, 100); g.quadraticCurveTo(160, 64, 226, 86); g.quadraticCurveTo(262, 110, 258, 156); g.quadraticCurveTo(246, 214, 180, 230); g.quadraticCurveTo(120, 236, 70, 228); g.closePath(); };
      body(); g.fillStyle = SH; g.fill();
      g.save(); body(); g.clip();
      ell(g, 150, 118, 90, 30, -0.1); g.fillStyle = "#ffe8d2"; g.fill();
      for (const [y, a] of [[150, 0.05], [186, 0.1]]) { g.beginPath(); g.moveTo(60, y + 10); g.quadraticCurveTo(170, y - 24 + a * 100, 270, y); g.strokeStyle = SHD; g.lineWidth = 9; g.stroke(); }
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      // the flared lip and its pink mouth
      g.beginPath(); g.moveTo(76, 230); g.quadraticCurveTo(-4, 226, 6, 160); g.quadraticCurveTo(16, 104, 92, 104); g.quadraticCurveTo(150, 132, 150, 196); g.quadraticCurveTo(128, 230, 76, 230); g.closePath(); fs(g, "#ffe4cc", 6);
      g.beginPath(); g.moveTo(82, 218); g.quadraticCurveTo(26, 212, 30, 164); g.quadraticCurveTo(40, 126, 92, 124); g.quadraticCurveTo(130, 146, 128, 194); g.quadraticCurveTo(114, 218, 82, 218); g.closePath(); fs(g, "#ffb0b8", 4);
      g.beginPath(); g.moveTo(96, 136); g.quadraticCurveTo(114, 170, 96, 210); g.strokeStyle = "#ee8aa0"; g.lineWidth = 8; g.stroke();
    });
  }
  // anemone colours: [tentacle, tentacle light, tip, base, base lines]: 0 lilac, 1 glowing sea-green, 2 glowing coral-pink
  const ANC = [["#c9a0ff", "#e0c4ff", PINK, "#ff9a8a", CORALD], ["#5fd8c8", "#a8f4e4", "#fff3a0", "#6fb0d8", "#4a88b8"], ["#ff9fb8", "#ffd0dc", "#fff6c0", "#c98ad8", "#a06ab8"]];
  function anemone(v) {   // an anemone: a round base, a mop of swaying tentacles (clownfish dart about it live)
    const [tc, tl, tip, bc, bl] = ANC[v || 0];
    return bake(300, 260, (g) => { g.translate(148, 256); g.scale(0.8, 0.92); g.translate(-150, -256);
      shadow(g, 150, 252, 120, 7);
      for (let k = 0; k < 22; k++) {
        const a = -Math.PI + 0.15 + k / 21 * (Math.PI - 0.3), L = 110 + (k % 3) * 18, x = 150 + Math.cos(a) * 30, y = 190;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.6 + Math.sin(k) * 14, y + Math.sin(a) * L * 0.6, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.95);
        g.strokeStyle = O; g.lineWidth = 17; g.stroke(); g.strokeStyle = k % 2 ? tc : tl; g.lineWidth = 10; g.stroke();
        circ(g, x + Math.cos(a) * L, y + Math.sin(a) * L * 0.95, 8); fs(g, tip, 3.5);
      }
      g.beginPath(); g.moveTo(80, 254); g.quadraticCurveTo(70, 190, 150, 184); g.quadraticCurveTo(230, 190, 220, 254); g.closePath(); fs(g, bc, 6);
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(95 + k * 28, 250); g.lineTo(100 + k * 26, 200); g.strokeStyle = bl; g.lineWidth = 3.5; g.stroke(); }
      for (let k = 0; k < 6; k++) { circ(g, 96 + k * 22, 232 - (k % 2) * 10, 4.5); g.fillStyle = "rgba(255,255,255,.35)"; g.fill(); }
    });
  }
  // the giant clam: the bottom shell with its pearl (baked), and its lid (drawn live, opening and closing)
  const CL = { w: 1000, h: 640, hinge: [500, 560], pearl: [500, 440, 92] };
  // (prop audit) both halves of the clam are fluted shells: six big lobes on the rim, each rib a band of its own blue
  // (two blues, the light ones upper-left), the frilly lilac mantle in the gap, a cream pearl with a flat pink shine
  const CLX = [30, 186.7, 343.3, 500, 656.7, 813.3, 970];
  function clamBase() {
    return bake(CL.w, CL.h, (g) => {
      shadow(g, 500, 626, 470, 14);
      const shell = () => { g.beginPath(); g.moveTo(30, 470); for (let k = 0; k < 6; k++) g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 392, CLX[k + 1], 470); g.quadraticCurveTo(940, 600, 640, 626); g.quadraticCurveTo(500, 636, 360, 626); g.quadraticCurveTo(60, 600, 30, 470); g.closePath(); };
      shell(); g.fillStyle = "#86d6e6"; g.fill();
      g.save(); shell(); g.clip();
      for (let k = 1; k < 6; k += 2) { g.beginPath(); g.moveTo(500, 640); g.lineTo(CLX[k] - 6, 460); g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 380, CLX[k + 1] + 6, 460); g.closePath(); g.fillStyle = "#5cbcd4"; g.fill(); }
      for (const y of [540, 590]) { g.beginPath(); g.moveTo(0, y - 40); g.quadraticCurveTo(500, y + 60, 1000, y - 40); g.strokeStyle = "#4aa6c0"; g.lineWidth = 6; g.stroke(); }
      g.restore(); shell(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      // the mantle: a frilly lilac lip along the gap, its frills in a darker lilac
      const man = () => { g.beginPath(); g.moveTo(64, 476); for (let k = 0; k < 16; k++) { const x0 = 64 + k * 54.5, y0 = 476 - Math.sin(k / 16 * Math.PI) * 34, y1 = 476 - Math.sin((k + 1) / 16 * Math.PI) * 34; g.quadraticCurveTo(x0 + 27, Math.min(y0, y1) - 26, x0 + 54.5, y1); } g.quadraticCurveTo(500, 506, 64, 476); g.closePath(); };
      man(); fs(g, "#c9a0ff", 6);
      g.save(); man(); g.clip(); g.beginPath(); g.moveTo(40, 500); g.quadraticCurveTo(500, 420, 960, 500); g.lineTo(960, 520); g.lineTo(40, 520); g.closePath(); g.fillStyle = "#a984e6"; g.fill(); g.restore();
      man(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      for (let k = 1; k < 16; k += 2) { const x = 64 + k * 54.5 + 27, y = 476 - Math.sin((k + 0.5) / 16 * Math.PI) * 34 - 4; circ(g, x, y, 7); g.fillStyle = "#8a6fd0"; g.fill(); }
      const [px, py, pr] = CL.pearl;
      ell(g, px, py + pr * 0.86, pr * 1.15, pr * 0.24); g.fillStyle = "#8a6fd0"; g.fill();
      circ(g, px, py, pr); g.fillStyle = CREAM; g.fill();
      g.save(); circ(g, px, py, pr); g.clip(); circ(g, px + pr * 0.42, py + pr * 0.4, pr * 0.95); g.fillStyle = "#f3e2d4"; g.fill(); g.restore();
      g.beginPath(); g.arc(px - pr * 0.08, py - pr * 0.08, pr * 0.66, Math.PI * 1.05, Math.PI * 1.55); g.arc(px - pr * 0.02, py - pr * 0.02, pr * 0.5, Math.PI * 1.5, Math.PI * 1.1, true); g.closePath(); g.fillStyle = "#ffcfdc"; g.fill();
      circ(g, px, py, pr); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
    }, 1);
  }
  function clamLid() {   // (second pass) the top half of a scallop shell: a straight hinge bar with two ears, a round
    // fan of ribs in two blues with dark grooves radiating from the hinge, growth arcs across them, a pearly inner lip
    return bake(CL.w, 520, (g) => {
      g.lineJoin = "round";
      const HX = 500, HY = 46;
      const rim = (dy) => { for (let k = 0; k < 6; k++) g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 548 + dy, CLX[k + 1], 478 + dy); };
      // the ears either side of the hinge
      for (const d of [-1, 1]) { g.beginPath(); g.moveTo(HX, 34); g.lineTo(HX + d * 200, 34); g.quadraticCurveTo(HX + d * 210, 100, HX + d * 150, 140); g.lineTo(HX, 140); g.closePath(); fs(g, "#5cbcd4", 8);
        for (const q of [0.35, 0.7]) { g.beginPath(); g.moveTo(HX + d * 20, 46); g.lineTo(HX + d * 190 * q + d * 10, 112); g.strokeStyle = "#3f9cb8"; g.lineWidth = 7; g.stroke(); } }
      const lid = () => { g.beginPath(); g.moveTo(30, 478); rim(0); g.bezierCurveTo(1010, 300, 780, 160, 566, 64); g.quadraticCurveTo(HX, 44, 434, 64); g.bezierCurveTo(220, 160, -10, 300, 30, 478); g.closePath(); };
      lid(); g.fillStyle = "#8fdcec"; g.fill();
      g.save(); lid(); g.clip();
      for (let k = 1; k < 6; k += 2) { g.beginPath(); g.moveTo(HX, HY); g.lineTo(CLX[k] - 4, 480); g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 560, CLX[k + 1] + 4, 480); g.closePath(); g.fillStyle = "#5cbcd4"; g.fill(); }
      for (let k = 0; k < 6; k++) { const xm = (CLX[k] + CLX[k + 1]) / 2; g.beginPath(); g.moveTo(HX, HY); g.lineTo(lerp(HX, xm, 1.02), 500); g.strokeStyle = k % 2 ? "#b4ecf4" : "#8fdcec"; g.lineWidth = 10; g.stroke(); }   // each rib's raised crest
      for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(HX, HY); g.lineTo(CLX[k], 482); g.strokeStyle = "#3f9cb8"; g.lineWidth = 9; g.stroke(); }   // the grooves
      for (const r of [150, 270, 370]) { g.beginPath(); g.ellipse(HX, HY, r * 1.3, r, 0, 0.08 * Math.PI, 0.92 * Math.PI); g.strokeStyle = "rgba(47,120,150,.45)"; g.lineWidth = 6; g.stroke(); }   // growth arcs
      // the pearly inner lip along the rim
      g.beginPath(); g.moveTo(30, 478); rim(0); for (let k = 5; k >= 0; k--) g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 512, CLX[k], 446); g.closePath(); g.fillStyle = "#fde6ee"; g.fill();
      g.beginPath(); g.moveTo(30, 448); for (let k = 0; k < 6; k++) g.quadraticCurveTo((CLX[k] + CLX[k + 1]) / 2, 512, CLX[k + 1], 448); g.strokeStyle = "#e6c4ef"; g.lineWidth = 7; g.stroke();
      g.restore(); lid(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the hinge: a straight bar across the top
      rr(g, HX - 200, 20, 400, 30, 14); fs(g, "#3f9cb8", 8); rr(g, HX - 190, 26, 380, 8, 4); g.fillStyle = "#5cbcd4"; g.fill();
      seaStar(g, 700, 260, 44, 0.3, ORANGE, ORANGED, 6);
      for (const [x, y] of [[300, 230], [328, 256], [272, 260]]) { circ(g, x, y, 13); fs(g, CREAM, 5); circ(g, x, y, 5); g.fillStyle = "#9fb8c0"; g.fill(); }
    }, 1);
  }
  function chest() {   // a little treasure chest, lid open, gold spilling out
    return bake(300, 250, (g) => {
      shadow(g, 150, 242, 130, 7);
      for (const [x, y] of [[40, 230], [70, 236], [240, 232], [262, 238], [100, 240]]) { ell(g, x, y, 16, 7); fs(g, GOLD, 3.5); }
      g.beginPath(); g.moveTo(54, 120); g.quadraticCurveTo(60, 30, 150, 26); g.quadraticCurveTo(240, 30, 246, 120); g.closePath(); fs(g, WOOD, 6);
      g.beginPath(); g.moveTo(150, 26); g.lineTo(150, 120); g.strokeStyle = GOLDD; g.lineWidth = 10; g.stroke();
      for (let k = 0; k < 7; k++) { circ(g, 90 + k * 20, 124 - Math.sin(k / 6 * Math.PI) * 20, 16); fs(g, GOLD, 4); }
      circ(g, 160, 100, 14); fs(g, "#ff5f7e", 4); circ(g, 120, 108, 11); fs(g, "#5fd0ff", 3.5);
      rr(g, 50, 120, 200, 112, 10); fs(g, WOOD, 7);
      for (const x of [80, 220]) { rr(g, x - 9, 120, 18, 112, 4); fs(g, GOLDD, 4); }
      g.beginPath(); g.moveTo(50, 170); g.lineTo(250, 170); g.strokeStyle = WOODD; g.lineWidth = 5; g.stroke();
      rr(g, 134, 150, 32, 38, 6); fs(g, GOLD, 4); circ(g, 150, 166, 5); g.fillStyle = O; g.fill();
    });
  }
  // THE SHIPWRECK: an old two-masted ship lying tilted on the sand, her hull's planks, portholes, a broken mast with a
  // torn sail, seaweed and coral grown over her (bubbles from her portholes and an octopus on deck: drawn live)
  const WK = { w: 2000, h: 1300, ports: [[640, 900], [860, 930], [1080, 950], [1300, 960]], deck: [1250, 690] };
  function wreck() {
    return bake(WK.w, WK.h, (g) => {
      shadow(g, 1000, 1280, 960, 22);
      g.save(); g.translate(1000, 1000); g.rotate(-0.08); g.translate(-1000, -1000);
      // the masts (behind the hull): one standing with a torn sail and a crow's nest, one broken
      rr(g, 1180, 140, 40, 640, 14); fs(g, WOODD, 8);
      g.beginPath(); g.moveTo(1220, 220); g.quadraticCurveTo(1460, 280, 1440, 470); g.lineTo(1380, 430); g.lineTo(1330, 520); g.lineTo(1260, 470); g.lineTo(1220, 520); g.closePath(); fs(g, "#efe2c4", 7);
      g.beginPath(); g.moveTo(1250, 300); g.quadraticCurveTo(1370, 330, 1390, 420); g.strokeStyle = "#d8c8a4"; g.lineWidth = 5; g.stroke();
      rr(g, 1140, 160, 120, 50, 12); fs(g, WOOD, 7);
      g.beginPath(); g.moveTo(620, 760); g.lineTo(560, 420); g.lineTo(610, 400); g.lineTo(640, 470); g.lineTo(600, 430); g.lineTo(670, 760); g.closePath(); fs(g, WOODD, 8);
      g.beginPath(); g.moveTo(1200, 160); g.lineTo(1700, 680); g.moveTo(1200, 200); g.lineTo(780, 700); g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = 5; g.stroke();
      // the hull
      const hull = () => { g.beginPath(); g.moveTo(240, 660); g.lineTo(1780, 700); g.quadraticCurveTo(1740, 1000, 1560, 1120); g.lineTo(520, 1120); g.quadraticCurveTo(300, 960, 240, 660); g.closePath(); };
      hull(); fs(g, "#b8865a", 10);
      g.save(); hull(); g.clip();
      for (let k = 0; k < 10; k++) { const y = 700 + k * 46; g.beginPath(); g.moveTo(200, y - 20 + k * 2); g.quadraticCurveTo(1000, y + 30, 1800, y + k * 3); g.strokeStyle = WOODD; g.lineWidth = 6; g.stroke(); }
      seed = 61; for (let k = 0; k < 40; k++) { const x = 300 + rnd() * 1400, y = 720 + rnd() * 380; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 30); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = "#c9a070"; g.fillRect(200, 640, 1600, 50);
      // a hole in her side, dark inside
      g.beginPath(); g.moveTo(1460, 820); g.lineTo(1560, 790); g.lineTo(1620, 880); g.lineTo(1580, 980); g.lineTo(1480, 960); g.lineTo(1500, 900); g.closePath(); g.fillStyle = "#3a6a88"; g.fill(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.restore();
      hull(); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // the rail and the stern castle
      g.beginPath(); g.moveTo(1500, 690); g.lineTo(1500, 560); g.lineTo(1800, 570); g.lineTo(1790, 700); g.closePath(); fs(g, "#c9946a", 9);
      for (let k = 0; k < 3; k++) { rr(g, 1540 + k * 80, 600, 50, 60, 14); fs(g, "#3a6a88", 5); }
      for (let x = 260; x < 1500; x += 60) { rr(g, x, 610, 14, 60, 4); fs(g, WOODL, 4); }
      g.beginPath(); g.moveTo(250, 614); g.lineTo(1500, 640); g.strokeStyle = O; g.lineWidth = 16; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 8; g.stroke();
      // her portholes, brass
      for (const [x, y] of WK.ports) { circ(g, x, y, 42); fs(g, GOLD, 7); circ(g, x, y, 28); fs(g, "#3a6a88", 5); ell(g, x - 8, y - 8, 9, 6, -0.6); g.fillStyle = "rgba(255,255,255,.4)"; g.fill(); }
      // the figurehead: a gold turtle at the bow
      ell(g, 220, 700, 60, 34, -0.4); fs(g, GOLD, 7); circ(g, 160, 676, 22); fs(g, GOLD, 5);
      // seaweed and coral grown over her
      seed = 91; for (let k = 0; k < 10; k++) { const x = 300 + rnd() * 1300, y = 1100 - rnd() * 40; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(x + j * 12, y); g.quadraticCurveTo(x + j * 12 - 30, y - 60, x + j * 12 + 6, y - 110 - rnd() * 60); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = KELP; g.lineWidth = 6; g.stroke(); } }
      for (const [x, y, c] of [[420, 640, PINK], [980, 650, ORANGE], [1400, 680, YEL], [700, 1110, CORAL], [1250, 1116, LILAC]]) { bumpy(g, x, y, 54, 50, 5, 0.12, x, true); fs(g, c, 6); }
      g.restore();
      // sand drifted against her
      g.beginPath(); g.moveTo(0, 1300); g.quadraticCurveTo(300, 1140, 700, 1190); g.quadraticCurveTo(1100, 1240, 1500, 1160); g.quadraticCurveTo(1800, 1120, 2000, 1300); g.closePath(); fs(g, SAND, 8);
      for (const [x, y] of [[300, 1250], [900, 1230], [1600, 1240]]) scallop(g, x, y, 30, CORALL, "rgba(122,78,50,.4)", null, 4, 6);
    }, 1);
  }
  function anchor() {   // (second pass) a heavy iron anchor in two iron tones: a thick ring, a stock with ball ends,
    // a broad shank, round arms with spade flukes, a rope wrapped round the shank and hanging off, barnacles, corals
    return bake(320, 440, (g) => {
      const IR = "#7a8696", IRD = "#5d6878", IRL = "#a3afbd", RP = "#d9b070", RPD = "#b58a4e";
      g.lineJoin = "round"; g.lineCap = "round";
      shadow(g, 160, 428, 136, 9);
      const barn = (x, y, r) => { g.beginPath(); g.moveTo(x - r, y); g.lineTo(x - r * 0.45, y - r * 0.9); g.lineTo(x + r * 0.45, y - r * 0.9); g.lineTo(x + r, y); g.closePath(); fs(g, "#efe4cc", 4); ell(g, x, y - r * 0.9, r * 0.38, r * 0.16); g.fillStyle = "#8a7a6a"; g.fill(); };
      // the ring
      circ(g, 160, 66, 32); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = IR; g.lineWidth = 18; g.stroke();
      g.beginPath(); g.arc(160, 66, 32, Math.PI * 0.15, Math.PI * 0.85); g.strokeStyle = IRD; g.lineWidth = 8; g.stroke();
      // the arms: a round crown sweeping up to the flukes
      const arm = () => { g.beginPath(); g.moveTo(52, 300); g.quadraticCurveTo(70, 408, 160, 408); g.quadraticCurveTo(250, 408, 268, 300); };
      arm(); g.strokeStyle = O; g.lineWidth = 48; g.stroke(); arm(); g.strokeStyle = IR; g.lineWidth = 34; g.stroke();
      g.save(); g.translate(0, 9); arm(); g.restore(); g.strokeStyle = IRD; g.lineWidth = 14; g.stroke();
      for (const d of [-1, 1]) {   // the flukes: broad spades pointing up and out
        const X = (x) => 160 + d * (x - 160);
        g.beginPath(); g.moveTo(X(26), 318); g.lineTo(X(30), 236); g.lineTo(X(96), 300); g.quadraticCurveTo(X(60), 300, X(26), 318); g.closePath(); fs(g, IR, 8);
        g.beginPath(); g.moveTo(X(36), 300); g.lineTo(X(36), 262); g.lineTo(X(70), 296); g.closePath(); g.fillStyle = IRL; g.fill();
      }
      // the shank: light on its left, darker on its right
      rr(g, 136, 92, 48, 310, 16); g.fillStyle = IR; g.fill();
      g.save(); rr(g, 136, 92, 48, 310, 16); g.clip(); g.fillStyle = IRL; g.fillRect(136, 92, 12, 310); g.fillStyle = IRD; g.fillRect(166, 92, 20, 310); g.restore();
      rr(g, 136, 92, 48, 310, 16); fs(g, null, 8);
      circ(g, 160, 404, 30); fs(g, IR, 8); circ(g, 152, 396, 10); g.fillStyle = IRL; g.fill();
      // the stock across, ball ends
      rr(g, 72, 134, 176, 34, 16); g.fillStyle = IR; g.fill(); g.save(); rr(g, 72, 134, 176, 34, 16); g.clip(); g.fillStyle = IRD; g.fillRect(72, 156, 176, 14); g.restore(); rr(g, 72, 134, 176, 34, 16); fs(g, null, 8);
      for (const x of [66, 254]) { circ(g, x, 151, 20); fs(g, IR, 7); circ(g, x - 5, 145, 7); g.fillStyle = IRL; g.fill(); }
      // the rope: from the ring, looping down the left, wrapped three times round the shank, its end hanging off right
      const rope = (draw, w) => { draw(); g.strokeStyle = O; g.lineWidth = w + 9; g.stroke(); draw(); g.strokeStyle = RP; g.lineWidth = w; g.stroke(); draw(); g.setLineDash([9, 11]); g.strokeStyle = RPD; g.lineWidth = w * 0.4; g.stroke(); g.setLineDash([]); };
      rope(() => { g.beginPath(); g.moveTo(140, 88); g.bezierCurveTo(90, 120, 84, 200, 138, 214); }, 14);
      for (const y of [214, 250, 286]) rope(() => { g.beginPath(); g.moveTo(130, y + 10); g.quadraticCurveTo(160, y + 4, 190, y - 12); }, 15);
      rope(() => { g.beginPath(); g.moveTo(190, 274); g.bezierCurveTo(232, 300, 214, 340, 222, 366); }, 14);
      for (const dx of [-7, 0, 7]) { g.beginPath(); g.moveTo(222, 366); g.lineTo(222 + dx * 1.4, 382); g.strokeStyle = RPD; g.lineWidth = 5; g.stroke(); }
      // barnacles on the crown and arms, little corals at its foot
      for (const [x, y, r] of [[96, 392, 13], [118, 404, 9], [224, 398, 12], [246, 384, 8], [172, 420, 9], [236, 142, 9]]) barn(x, y, r);
      for (const [x, y, c, cd] of [[44, 424, PINK, PINKD], [282, 426, YEL, GOLDD]]) { for (const [dx, dy, r] of [[0, 0, 14], [-12, -10, 10], [12, -12, 10]]) { circ(g, x + dx, y + dy, r); fs(g, c, 4); } circ(g, x, y - 6, 4); g.fillStyle = cd; g.fill(); }
    });
  }
  function octopus() {   // a friendly octopus: a round head, cheeks, curly arms (one arm waves, live)
    return bake(320, 280, (g) => { g.translate(160, 276); g.scale(0.86, 0.96); g.translate(-160, -276);
      shadow(g, 160, 272, 130, 7);
      for (let k = 0; k < 7; k++) {
        const x = 60 + k * 33, sd = k < 3 ? -1 : 1;
        g.beginPath(); g.moveTo(x, 190); g.quadraticCurveTo(x + sd * 10, 250, x + sd * 40, 258); g.quadraticCurveTo(x + sd * 58, 250, x + sd * 46, 236);
        g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = "#ff8fa8"; g.lineWidth = 21; g.stroke();
        for (let j = 0; j < 3; j++) { circ(g, x + sd * (8 + j * 12), 214 + j * 14, 4); g.fillStyle = "#ffd1dc"; g.fill(); }
      }
      g.beginPath(); g.moveTo(54, 200); g.quadraticCurveTo(40, 40, 160, 34); g.quadraticCurveTo(280, 40, 266, 200); g.quadraticCurveTo(160, 226, 54, 200); g.closePath(); fs(g, "#ff8fa8", 8);
      for (const [x, y, r] of [[110, 80, 10], [210, 90, 8], [160, 60, 7]]) { circ(g, x, y, r); g.fillStyle = "#ffb8c8"; g.fill(); }
      ell(g, 128, 140, 9, 13); ell(g, 192, 140, 9, 13); g.fillStyle = O; g.fill();
      circ(g, 131, 135, 3.5); circ(g, 195, 135, 3.5); g.fillStyle = "#fff"; g.fill();
      ell(g, 108, 164, 15, 9); ell(g, 212, 164, 15, 9); g.fillStyle = "#ff6f8a"; g.fill();
      g.beginPath(); g.arc(160, 160, 14, 0.3, Math.PI - 0.3); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    });
  }
  // (prop audit) a fluted stone surface: flutes in two stone tones (light on the left of each), clipped to the path p
  const STL2 = "#e4f3ef";
  function flutes(g, p, x0, x1, n, y0, y1) {
    g.save(); p(); g.clip(); g.fillStyle = STONE; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    const fw = (x1 - x0) / n; for (let k = 0; k < n; k++) { g.fillStyle = STL2; g.fillRect(x0 + k * fw + fw * 0.12, y0, fw * 0.42, y1 - y0); }
    g.fillStyle = "rgba(122,150,150,.22)"; g.fillRect(x1 - fw * 1.2, y0, fw * 1.2, y1 - y0);
    g.restore();
  }
  function column(v) {   // a broken stone column grown over with coral
    // (prop audit) a wide fluted column broken off jagged, on a stepped base; a broken drum lying beside it, a sea star
    // on the shaft, a branch coral on the break, sea grass at the foot
    return bake(260, 700, (g) => {
      shadow(g, 130, 692, 122, 8);
      const top = v ? 270 : 90, X0 = 34, X1 = 186;
      const shaft = () => { g.beginPath(); g.moveTo(X0 + 4, 630); g.lineTo(X0, top + 46); g.lineTo(X0 + 34, top + 4); g.lineTo(X0 + 62, top + 40); g.lineTo(X0 + 96, top - 14); g.lineTo(X0 + 120, top + 30); g.lineTo(X1, top + 12); g.lineTo(X1 - 4, 630); g.closePath(); };
      flutes(g, shaft, X0 - 4, X1 + 4, 5, top - 20, 640); shaft(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(X0 + 8, top + 50); g.lineTo(X0 + 34, top + 18); g.lineTo(X0 + 62, top + 52); g.lineTo(X0 + 96, top + 2); g.lineTo(X0 + 120, top + 42); g.lineTo(X1 - 6, top + 26); g.strokeStyle = STONED; g.lineWidth = 6; g.stroke();
      rr(g, X0 - 14, 624, X1 - X0 + 28, 30, 8); fs(g, STONE, 6); rr(g, X0 - 26, 650, X1 - X0 + 52, 44, 10); fs(g, STONED, 6);
      g.beginPath(); g.moveTo(X0 - 10, 662); g.lineTo(X1 + 10, 662); g.strokeStyle = STL2; g.lineWidth = 5; g.stroke();
      // the broken drum lying on its side beside it
      const drum = () => { rr(g, 172, 636, 80, 56, 12); };
      g.save(); drum(); g.clip(); g.fillStyle = STONE; g.fillRect(172, 636, 80, 56); for (let k = 0; k < 3; k++) { g.fillStyle = STL2; g.fillRect(172, 640 + k * 18, 80, 7); } g.restore(); drum(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      ell(g, 176, 664, 12, 27); fs(g, STL2, 5);
      // a branch coral on the break, a sea star on the shaft, grass at the foot
      const br = (x, y, a, L, w, d) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = w + 8; g.stroke(); g.strokeStyle = "#ff8fb0"; g.lineWidth = w; g.stroke(); if (d > 0) { br(ex, ey, a - 0.5, L * 0.7, w * 0.78, d - 1); br(ex, ey, a + 0.45, L * 0.7, w * 0.78, d - 1); } else { circ(g, ex, ey, w * 0.6); fs(g, "#ffd1e0", 3.5); } };
      br(X0 + 70, top + 36, -Math.PI / 2 - 0.1, 34, 14, 2);
      seaStar(g, X0 + 104, top + (v ? 170 : 300), 30, 0.25, ORANGE, ORANGED, 5);
      for (let k = 0; k < 5; k++) { const x = 28 + k * 40; g.beginPath(); g.moveTo(x, 652); g.quadraticCurveTo(x - 14, 600, x + 4 + (k % 2) * 10, 560 - (k % 3) * 24); g.strokeStyle = O; g.lineWidth = 12; g.stroke(); g.strokeStyle = k % 2 ? KELP : KELPL; g.lineWidth = 6; g.stroke(); }
    }, 1.5);
  }
  function ruinArch() {   // a sunken ruined arch: two columns, a cracked arch with a scallop keystone, coral on it
    // (prop audit) thick fluted columns and an arch of chunky voussoir blocks in two stone tones, the right end broken off
    // (its block resting on the capital), a cracked keystone with a carved shell, weed draped over the arch
    return bake(1000, 1000, (g) => { g.translate(0, 100);
      shadow(g, 500, 892, 470, 12);
      for (const x of [150, 850]) {
        const col = () => rr(g, x - 84, 300, 168, 560, 10);
        flutes(g, col, x - 84, x + 84, 5, 300, 860); col(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        rr(g, x - 112, 846, 224, 50, 10); fs(g, STONED, 8);
        rr(g, x - 106, 268, 212, 46, 12); fs(g, STONE, 8); g.beginPath(); g.moveTo(x - 92, 282); g.lineTo(x + 92, 282); g.strokeStyle = STL2; g.lineWidth = 7; g.stroke();
      }
      const R0 = 284, R1 = 400, A0 = Math.PI, A1 = Math.PI * 1.82, n = 9;
      for (let k = 0; k < n; k++) {   // the blocks of the arch
        if (k === 4) continue;
        const a0 = lerp(A0, Math.PI * 2, k / n) + 0.012, a1 = Math.min(A1, lerp(A0, Math.PI * 2, (k + 1) / n) - 0.012); if (a0 >= A1) continue;
        g.beginPath(); g.arc(500, 320, R1, a0, a1); g.arc(500, 320, R0, a1, a0, true); g.closePath(); fs(g, k % 2 ? STONE : STL2, 8);
        g.beginPath(); g.arc(500, 320, R1 - 22, a0 + 0.03, a1 - 0.03); g.strokeStyle = k % 2 ? STONED : STONE; g.lineWidth = 8; g.stroke();
      }
      // the keystone, cracked, a shell carved on it
      g.beginPath(); g.moveTo(440, -80); g.lineTo(560, -80); g.lineTo(546, 46); g.lineTo(454, 46); g.closePath(); fs(g, STONE, 8);
      scallop(g, 500, 22, 36, STL2, STONED, null, 5, 7);
      g.beginPath(); g.moveTo(522, -80); g.lineTo(506, -50); g.lineTo(520, -26); g.lineTo(502, -6); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      rr(g, 800, 196, 150, 76, 14); fs(g, STONE, 7); g.beginPath(); g.moveTo(814, 214); g.lineTo(936, 214); g.strokeStyle = STL2; g.lineWidth = 7; g.stroke();
      // weed draped over the arch, hanging down
      for (const [a, L, k] of [[1.12, 260, 0], [1.3, 200, 1], [1.55, 230, 2], [1.7, 170, 3]]) {
        const x = 500 + Math.cos(Math.PI * a) * 400, y = 320 + Math.sin(Math.PI * a) * 400;
        blade(g, x, y - 6, x - 30, y + L * 0.5, x + (k % 2 ? 24 : -20), y + L, 26, k % 2 ? KELP : "#93cf62", KELPD, null, 6, 0.1);
        blade(g, x + 16, y - 4, x + 40, y + L * 0.35, x + 30, y + L * 0.62, 20, k % 2 ? "#93cf62" : KELP, KELPD, null, 6, 0.1);
      }
      // corals on the capitals, sea grass at the feet
      for (const [x, y, c] of [[110, 268, PINK], [196, 268, YEL], [880, 196, ORANGE]]) { for (let b = -1; b <= 1; b++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * 26, y - 30, x + b * 22, y - 66); g.strokeStyle = O; g.lineWidth = 24; g.stroke(); g.strokeStyle = c; g.lineWidth = 13; g.stroke(); circ(g, x + b * 22, y - 66, 10); fs(g, CREAM, 5); } }
      seed = 19; for (let k = 0; k < 10; k++) { const x = 40 + rnd() * 920; g.beginPath(); g.moveTo(x, 892); g.quadraticCurveTo(x - 20, 820, x + 10, 740 - rnd() * 70); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = k % 2 ? KELP : KELPL; g.lineWidth = 7; g.stroke(); }
    }, 1);
  }
  function seahorse() {
    return bake(140, 220, (g) => {
      g.beginPath(); g.moveTo(80, 200); g.quadraticCurveTo(40, 210, 46, 180); g.quadraticCurveTo(56, 160, 70, 176); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = YEL; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(70, 50); g.quadraticCurveTo(110, 70, 100, 120); g.quadraticCurveTo(96, 170, 76, 190); g.quadraticCurveTo(60, 150, 64, 110); g.quadraticCurveTo(46, 90, 70, 50); g.closePath(); fs(g, YEL, 6);
      for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(72, 80 + k * 22); g.lineTo(96, 84 + k * 22); g.strokeStyle = "#e0a02a"; g.lineWidth = 3; g.stroke(); }
      g.beginPath(); g.moveTo(98, 96); g.lineTo(122, 90); g.lineTo(116, 120); g.closePath(); fs(g, ORANGE, 4);
      circ(g, 72, 44, 26); fs(g, YEL, 6); g.beginPath(); g.moveTo(50, 40); g.lineTo(18, 50); g.lineTo(22, 62); g.lineTo(52, 56); g.closePath(); fs(g, YEL, 5);
      ell(g, 70, 40, 5, 7); g.fillStyle = O; g.fill(); ell(g, 76, 54, 7, 4); g.fillStyle = "#ffb0c0"; g.fill();
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(70 + k * 8, 20); g.lineTo(74 + k * 8, 6); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
    });
  }
  function manta(f) {   // a manta ray seen from just below: wide wings (frame f: up, level, down), a cream belly, a smile
    // (prop audit) short curled head fins (no antennae), a darker leading edge with pale spots on the wings, a warm cream
    // belly with gill slits either side
    return bake(520, 280, (g) => {
      const wy = [-50, 0, 40][f], MB = "#4f6fa8", MD = "#3d5890";
      g.beginPath(); g.moveTo(260, 196); g.quadraticCurveTo(268, 236, 254, 270); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = MB; g.lineWidth = 5; g.stroke();
      const wings = () => { g.beginPath(); g.moveTo(260, 74); g.quadraticCurveTo(150, 62, 20, 120 + wy); g.quadraticCurveTo(150, 160 + wy * 0.3, 210, 194); g.lineTo(310, 194); g.quadraticCurveTo(370, 160 + wy * 0.3, 500, 120 + wy); g.quadraticCurveTo(370, 62, 260, 74); g.closePath(); };
      wings(); g.fillStyle = MB; g.fill();
      g.save(); wings(); g.clip();
      g.beginPath(); g.moveTo(260, 60); g.quadraticCurveTo(150, 48, 10, 110 + wy); g.lineTo(10, 132 + wy); g.quadraticCurveTo(150, 84, 260, 96); g.quadraticCurveTo(370, 84, 510, 132 + wy); g.lineTo(510, 110 + wy); g.quadraticCurveTo(370, 48, 260, 60); g.closePath(); g.fillStyle = MD; g.fill();
      for (const sd of [-1, 1]) for (const [dx, dy, r] of [[150, 130, 9], [190, 150, 7], [110, 128, 6], [205, 126, 6]]) { circ(g, 260 + sd * dx, dy + wy * (dx / 260) * 0.7, r); g.fillStyle = "#7d9ccc"; g.fill(); }
      g.restore(); wings(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      const belly = () => { g.beginPath(); g.moveTo(260, 94); g.quadraticCurveTo(206, 100, 176, 128 + wy * 0.3); g.quadraticCurveTo(222, 166, 260, 184); g.quadraticCurveTo(298, 166, 344, 128 + wy * 0.3); g.quadraticCurveTo(314, 100, 260, 94); g.closePath(); };
      belly(); g.fillStyle = "#f3e2c2"; g.fill();
      for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { const x = 260 + sd * (40 + k * 10), y = 118 + k * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sd * 8, y + 7, x + sd * 4, y + 15); g.strokeStyle = "#d8c09a"; g.lineWidth = 4; g.stroke(); }
      for (const sd of [-1, 1]) {   // the head fins: short, rolled into little curls
        g.beginPath(); g.moveTo(260 + sd * 46, 80); g.quadraticCurveTo(260 + sd * 70, 66, 260 + sd * 62, 46); g.quadraticCurveTo(260 + sd * 54, 34, 260 + sd * 44, 44); g.quadraticCurveTo(260 + sd * 50, 56, 260 + sd * 30, 78); g.closePath(); fs(g, MB, 5);
        circ(g, 260 + sd * 52, 48, 5); g.fillStyle = MD; g.fill();
      }
      ell(g, 228, 100, 6, 8); ell(g, 292, 100, 6, 8); g.fillStyle = O; g.fill();
      ell(g, 214, 116, 10, 6); ell(g, 306, 116, 10, 6); g.fillStyle = "#ffb0c0"; g.fill();
      g.beginPath(); g.arc(260, 106, 15, 0.3, Math.PI - 0.3); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
    }, 1.5);
  }
  function dolphin() {   // a dolphin, side on, nose left, a big smile
    return bake(360, 200, (g) => {
      g.beginPath(); g.moveTo(300, 100); g.lineTo(350, 70); g.quadraticCurveTo(340, 100, 352, 132); g.closePath(); fs(g, "#7fa8d8", 5);
      g.beginPath(); g.moveTo(20, 104); g.quadraticCurveTo(40, 90, 70, 86); g.quadraticCurveTo(140, 40, 230, 60); g.quadraticCurveTo(300, 76, 316, 104); g.quadraticCurveTo(260, 150, 150, 150); g.quadraticCurveTo(70, 148, 60, 120); g.quadraticCurveTo(30, 118, 20, 104); g.closePath(); fs(g, "#8fb8e8", 6);
      g.save(); g.clip(); ell(g, 140, 160, 130, 40); g.fillStyle = "#eef4ff"; g.fill(); g.restore();
      g.beginPath(); g.moveTo(20, 104); g.quadraticCurveTo(40, 90, 70, 86); g.quadraticCurveTo(140, 40, 230, 60); g.quadraticCurveTo(300, 76, 316, 104); g.quadraticCurveTo(260, 150, 150, 150); g.quadraticCurveTo(70, 148, 60, 120); g.quadraticCurveTo(30, 118, 20, 104); g.closePath(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(170, 56); g.quadraticCurveTo(190, 14, 214, 8); g.quadraticCurveTo(206, 40, 214, 62); fs(g, "#7fa8d8", 5);
      g.beginPath(); g.moveTo(150, 140); g.quadraticCurveTo(150, 180, 120, 188); g.quadraticCurveTo(128, 160, 124, 140); fs(g, "#7fa8d8", 5);
      ell(g, 82, 96, 6, 8); g.fillStyle = O; g.fill(); circ(g, 84, 93, 2.4); g.fillStyle = "#fff"; g.fill();
      g.beginPath(); g.moveTo(26, 108); g.quadraticCurveTo(50, 122, 76, 114); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      ell(g, 80, 114, 9, 5); g.fillStyle = "#ffb0c0"; g.fill();
    }, 1.5);
  }
  // the ship's-wheel chandelier for the dome hall (it turns slowly, its lamps glowing): baked at 700 x 700
  function wheel() {
    return bake(700, 700, (g) => { g.translate(350, 350); g.scale(0.9, 0.9); g.translate(-350, -350);
      const c = 350;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.save(); g.translate(c, c); g.rotate(a); rr(g, -14, -340, 28, 120, 12); fs(g, WOODL, 6); circ(g, 0, -330, 22); fs(g, GOLD, 5); g.restore(); }
      circ(g, c, c, 230); g.strokeStyle = O; g.lineWidth = 64; g.stroke(); g.strokeStyle = WOOD; g.lineWidth = 50; g.stroke();
      circ(g, c, c, 230); g.strokeStyle = WOODL; g.lineWidth = 10; g.stroke();
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + Math.PI / 8; circ(g, c + Math.cos(a) * 230, c + Math.sin(a) * 230, 14); fs(g, GOLD, 4); }
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(c + Math.cos(a) * 60, c + Math.sin(a) * 60); g.lineTo(c + Math.cos(a) * 210, c + Math.sin(a) * 210); g.strokeStyle = O; g.lineWidth = 26; g.stroke(); g.strokeStyle = WOODL; g.lineWidth = 15; g.stroke(); }
      circ(g, c, c, 76); fs(g, GOLD, 8); circ(g, c, c, 44); fs(g, GOLDD, 5);
      scallop(g, c, c + 28, 36, CREAM, CORALL, null, 3, 6);
    }, 1);
  }
  // the dome hall's pearl lamps: a scalloped stone foot, a twisted gold post, a ring of little hanging shells, and an
  // open scallop shell at the top cupping a great pearl (it glows live)
  const PL = { w: 240, h: 1000, pearl: [120, 118, 46] };
  function pearlLamp() {
    // (prop audit) a twisted gold post with pink coral twined up it, on a scalloped foot set on a reef rock; the shell
    // cups a cream pearl with a flat pink shine, a flat pale ring round it (it glows live)
    return bake(PL.w, PL.h, (g) => {
      shadow(g, 120, 994, 104, 7);
      const [qx, qy, qr] = PL.pearl;
      circ(g, qx, qy, qr * 1.7); g.fillStyle = "rgba(255,240,214,.5)"; g.fill();
      bumpy(g, 120, 996, 106, 62, 6, 0.14, 15, true); fs(g, ROCK, 6);
      g.save(); bumpy(g, 120, 996, 106, 62, 6, 0.14, 15, true); g.clip(); ell(g, 96, 946, 70, 18); g.fillStyle = ROCKL; g.fill(); circ(g, 170, 978, 10); g.fillStyle = ROCKD; g.fill(); g.restore();
      g.beginPath(); g.moveTo(54, 954); g.quadraticCurveTo(60, 900, 96, 886); g.lineTo(144, 886); g.quadraticCurveTo(180, 900, 186, 954); g.closePath(); fs(g, STONE, 6);
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(75 + k * 30, 938, 11, Math.PI, 0); g.strokeStyle = STONED; g.lineWidth = 5; g.stroke(); }
      rr(g, 82, 870, 76, 26, 9); fs(g, GOLDD, 5);
      rr(g, 98, 200, 44, 680, 14); fs(g, GOLD, 6);
      g.save(); rr(g, 98, 200, 44, 680, 14); g.clip(); g.strokeStyle = GOLDD; g.lineWidth = 11;
      for (let y = 220; y < 900; y += 52) { g.beginPath(); g.moveTo(94, y + 28); g.lineTo(146, y - 8); g.stroke(); }
      g.restore(); rr(g, 98, 200, 44, 680, 14); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      coralWrap(g, 120, 520, 860, 44, 2.5, PINK, PINKD, 9);
      rr(g, 72, 470, 96, 24, 10); fs(g, GOLD, 5);   // the ring, its little shells on gold threads
      for (const [x, l] of [[84, 54], [120, 70], [156, 54]]) { g.beginPath(); g.moveTo(x, 492); g.lineTo(x, 492 + l); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); scallop(g, x, 492 + l + 24, 20, [CORALL, CREAM, PINK][(x / 36 | 0) % 3], "rgba(122,78,50,.45)", null, 4, 6); }
      rr(g, 88, 196, 64, 26, 10); fs(g, GOLDD, 5);
      scallop(g, 120, 200, 80, CORALL, CORAL, null, 6, 9);   // the shell cupping the pearl
      circ(g, qx, qy, qr); g.fillStyle = CREAM; g.fill();
      g.save(); circ(g, qx, qy, qr); g.clip(); circ(g, qx + qr * 0.45, qy + qr * 0.42, qr * 0.95); g.fillStyle = "#f3e2d4"; g.fill(); g.restore();
      g.beginPath(); g.arc(qx - qr * 0.08, qy - qr * 0.08, qr * 0.68, Math.PI * 1.05, Math.PI * 1.55); g.arc(qx - qr * 0.02, qy - qr * 0.02, qr * 0.48, Math.PI * 1.5, Math.PI * 1.1, true); g.closePath(); g.fillStyle = "#ffcfdc"; g.fill();
      circ(g, qx, qy, qr); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    });
  }
  // a jellyfish: a round bell with a scalloped rim, a lighter heart inside, a sleepy little face, curly ribbons below
  const JC = [[PINK, "#ffd1e3", PINKD], [LILAC, "#e4d8ff", LILACD], [ORANGE, "#ffe0b8", ORANGED]];
  function jelly(v) {
    const [c, l, d] = JC[v];
    return bake(200, 280, (g) => {
      for (let k = 0; k < 4; k++) {   // the ribbons
        const x = 60 + k * 27; g.beginPath(); g.moveTo(x, 110); for (let y = 110; y < 270; y += 8) g.lineTo(x + Math.sin(y * 0.06 + k * 1.7) * (6 + (y - 110) * 0.05), y);
        g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = k % 2 ? l : c; g.lineWidth = 4.5; g.stroke();
      }
      for (const x of [78, 124]) { g.beginPath(); g.moveTo(x, 112); g.quadraticCurveTo(x - 20, 170, x + 4, 210); g.quadraticCurveTo(x + 14, 160, x + 6, 112); g.closePath(); fs(g, l, 4); }
      g.beginPath(); g.moveTo(14, 112); g.quadraticCurveTo(12, 16, 100, 14); g.quadraticCurveTo(188, 16, 186, 112);
      for (let k = 7; k > 0; k--) g.quadraticCurveTo(14 + (k - 0.5) * 24.6, 132, 14 + (k - 1) * 24.6, 112);
      g.closePath(); fs(g, c, 6);
      g.save(); g.clip(); ell(g, 100, 70, 62, 42); g.fillStyle = l; g.fill(); ell(g, 60, 42, 20, 11, -0.6); g.fillStyle = "rgba(255,255,255,.6)"; g.fill(); g.restore();
      for (const x of [80, 120]) { g.beginPath(); g.arc(x, 78, 6, 0.1 * Math.PI, 0.9 * Math.PI); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); }
      for (const x of [66, 134]) { ell(g, x, 92, 10, 6); g.fillStyle = "rgba(255,120,140,.4)"; g.fill(); }
      g.beginPath(); g.arc(100, 90, 7, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = O; g.lineWidth = 3.5; g.stroke();
      g.beginPath(); g.moveTo(30, 104); g.quadraticCurveTo(100, 90, 170, 104); g.strokeStyle = d; g.lineWidth = 3; g.stroke();
    });
  }
  function urn(v) {   // a stone urn of corals on the dome hall's floor
    return bake(300, 320, (g) => {
      shadow(g, 150, 312, 110, 6);
      const cs = [[PINK, YEL, AQUA], [ORANGE, LILAC, CORAL], [YEL, PINK, "#9fd8ff"]][v];
      for (let k = 0; k < 5; k++) { const x = 80 + k * 35, h = 90 + (k % 2) * 50; g.beginPath(); g.moveTo(x, 170); g.quadraticCurveTo(x - 20, 170 - h * 0.5, x + (k - 2) * 12, 170 - h); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = cs[k % 3]; g.lineWidth = 13; g.stroke(); circ(g, x + (k - 2) * 12, 170 - h, 12); fs(g, cs[(k + 1) % 3], 4); }
      g.beginPath(); g.moveTo(60, 170); g.quadraticCurveTo(50, 260, 110, 280); g.lineTo(190, 280); g.quadraticCurveTo(250, 260, 240, 170); g.closePath(); fs(g, STONE, 6);
      rr(g, 46, 160, 208, 26, 10); fs(g, GOLD, 5); rr(g, 100, 276, 100, 34, 8); fs(g, STONED, 5);
      for (let k = 0; k < 3; k++) scallop(g, 105 + k * 45, 240, 16, CREAM, "rgba(122,78,50,.4)", null, 3, 5);
    });
  }
  // the coral pinnacle's wall (the spiral ramp): tiers of reef rock with ledges, corals and sponges for the depth
  const PINC = [[["#e9b9a0", "#f6d4c0", "#cf9a80"], [PINK, YEL, ORANGE, AQUA]], [["#b9a6c8", "#d4c4e0", "#9a86ac"], [LILAC, CORAL, PINK, "#9fd8ff"]], [["#8f9cc0", "#aeb8d8", "#7280a8"], [PURP, "#6fd0e0", "#ff9fc4", "#c9a0ff"]]];
  function pinPanel(v) {
    // (prop audit) calmer: two flat rock tones (each tier lit just under its ledge), a few big knobbly nodules and holes,
    // and fewer, larger corals on each ledge
    const [[c, l, d], cs] = PINC[v];
    return bake(700, 1300, (g) => {
      g.fillStyle = c; g.fillRect(0, 0, 700, 1300);
      seed = 51 + v * 13;
      const ys = []; for (let k = 0; k < 7; k++) ys.push(80 + k * 180 + rnd() * 40);
      for (const y of ys) { g.beginPath(); g.moveTo(-10, y); for (let x = -10; x <= 720; x += 70) g.quadraticCurveTo(x + 35, y + 70 + rnd() * 20, x + 70, y + 60 + rnd() * 16); g.lineTo(710, y - 10); g.closePath(); g.fillStyle = l; g.fill(); }
      for (let k = 0; k < 14; k++) {
        const x = rnd() * 700, y = rnd() * 1300, r = 46 + rnd() * 30;
        bumpy(g, x, y + r * 0.4, r, r * 0.8, 6, 0.12, k + v * 50, false); g.fillStyle = d; g.fill();
        g.strokeStyle = "rgba(122,78,50,.3)"; g.lineWidth = 4; g.stroke();
      }
      for (let k = 0; k < 5; k++) { const x = 60 + rnd() * 580, y = 60 + rnd() * 1180, r = 18 + rnd() * 12; ell(g, x, y, r * 1.3, r); g.fillStyle = "rgba(60,40,70,.45)"; g.fill(); g.strokeStyle = l; g.lineWidth = 5; g.stroke(); }
      for (let k = 0; k < 3; k++) { const x = 60 + rnd() * 580, y = 60 + rnd() * 1180; for (let j = 0; j < 4; j++) { const bx = x + (j % 2) * 22 - 11, by = y + (j > 1 ? 18 : 0); circ(g, bx, by, 9); g.fillStyle = CREAM; g.fill(); g.strokeStyle = "rgba(122,78,50,.45)"; g.lineWidth = 3; g.stroke(); circ(g, bx, by, 3.5); g.fillStyle = d; g.fill(); } }
      ys.forEach((y, k) => {   // ledges: a lip of lighter rock with a shadow under it
        g.beginPath(); g.moveTo(-10, y); for (let x = -10; x <= 720; x += 50) g.quadraticCurveTo(x + 25, y - 18 - rnd() * 14, x + 50, y + (rnd() - 0.5) * 16); g.lineTo(710, y + 34); g.lineTo(-10, y + 34); g.closePath(); g.fillStyle = d; g.fill();
        g.beginPath(); g.moveTo(-10, y); for (let x = -10; x <= 720; x += 50) g.quadraticCurveTo(x + 25, y - 18 - rnd() * 14, x + 50, y + (rnd() - 0.5) * 16); g.strokeStyle = l; g.lineWidth = 11; g.stroke(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
        for (let j = 0; j < 3; j++) {   // corals on the ledge
          const x = 90 + j * 240 + rnd() * 60, col = cs[(j + k) % 4], kind = (j + k) % 3;
          if (kind === 0) { bumpy(g, x, y + 4, 66, 56, 6, 0.1, j + k * 3, true); fs(g, col, 6); g.save(); bumpy(g, x, y + 4, 66, 56, 6, 0.1, j + k * 3, true); g.clip(); for (const q of [0.7, 0.45]) { g.beginPath(); g.ellipse(x, y + 4, 66 * q, 56 * q, 0, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = shade(col, -0.22); g.lineWidth = 6; g.stroke(); } g.restore(); }
          else if (kind === 1) { for (let b = 0; b < 4; b++) { g.beginPath(); g.moveTo(x + b * 16 - 24, y); g.quadraticCurveTo(x + b * 16 - 40, y - 50, x + b * 24 - 44, y - 92 - b * 10); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = col; g.lineWidth = 12; g.stroke(); circ(g, x + b * 24 - 44, y - 92 - b * 10, 9); fs(g, CREAM, 4); } }
          else { for (let b = 0; b < 2; b++) { const tx = x - 22 + b * 40, th = 96 - b * 26; rr(g, tx - 20, y - th, 40, th + 4, 18); fs(g, col, 6); ell(g, tx, y - th + 8, 13, 6); g.fillStyle = O; g.fill(); } }
        }
      });
    }, 1);
  }

  // ---------- round 2: more friends of the sea and a richer sea floor ----------
  // a stingray gliding low over the sand, seen from just above: a wide rounded diamond, freckles, eyes on top, a long
  // whip of a tail with a little curl. 0 sandy and freckled, 1 blue-spotted
  const RAYC = [["#d8c49a", "#efe0bc", "#b89c6e", "#a98a5a"], ["#7fa8d8", "#b4d0f0", "#5a86bf", "#3fd0ff"]];
  function ray(v) {   // (second pass) a manta-style ray seen from above: wide pointed wings, two small head fins, a
    // lighter rim along the wing edges, a darker ridge down its back, a long thin tail with a little fin
    const [c, l, d, sp] = RAYC[v];
    return bake(460, 280, (g) => {
      g.lineJoin = "round"; g.lineCap = "round";
      const tail = () => { g.beginPath(); g.moveTo(330, 140); g.quadraticCurveTo(392, 140, 450, 124); };
      tail(); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); tail(); g.strokeStyle = d; g.lineWidth = 7; g.stroke();
      g.beginPath(); g.moveTo(352, 138); g.quadraticCurveTo(366, 116, 384, 134); g.closePath(); fs(g, d, 5);
      for (const s2 of [-1, 1]) { ell(g, 60, 140 + s2 * 17, 26, 10, s2 * 0.4); fs(g, d, 6); }   // the head fins
      const body = () => { g.beginPath(); g.moveTo(66, 140); g.quadraticCurveTo(116, 54, 224, 14); g.quadraticCurveTo(244, 92, 344, 132); g.quadraticCurveTo(352, 140, 344, 148); g.quadraticCurveTo(244, 188, 224, 266); g.quadraticCurveTo(116, 226, 66, 140); g.closePath(); };
      body(); g.fillStyle = c; g.fill();
      g.save(); body(); g.clip();
      body(); g.strokeStyle = l; g.lineWidth = 30; g.stroke();   // the paler rim round the wings
      ell(g, 196, 140, 112, 32); g.fillStyle = d; g.fill(); ell(g, 186, 134, 84, 16); g.fillStyle = c; g.fill();
      seed = 71 + v; for (let k = 0; k < 22; k++) { const a = rnd() * TAU, r = rnd(); circ(g, 200 + Math.cos(a) * r * 110, 140 + Math.sin(a) * r * 90, 4 + rnd() * 5); g.fillStyle = sp; g.fill(); }
      g.restore(); body(); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      for (const y of [120, 160]) { ell(g, 104, y, 11, 9); fs(g, l, 4); circ(g, 103, y, 4.5); g.fillStyle = O; g.fill(); }
    }, 1);
  }
  // a coral tower: a tall knobbly column of reef rock grown all over with plate corals, brain corals, tube sponges and
  // branching tips, a sea star on it, sea grass round its foot
  function coralTower(v) {
    // (prop audit) three clear tiers of reef rock, each lit on top and darker at its foot (the base darkest), coral
    // tufts on every ledge, one big shelf coral jutting out, a crown of branching coral, a sea star, grass at the foot
    const [c, l, d] = PINC[v % 3][0], cs = PINC[v % 3][1];
    return bake(520, 1200, (g) => {
      shadow(g, 260, 1190, 220, 10);
      const tiers = [[1194, 860, 172, 150], [870, 560, 138, 112], [574, 300, 104, 80]];
      const tier = (y0, y1, w0, w1) => { g.beginPath(); g.moveTo(260 - w0, y0); g.quadraticCurveTo(260 - w0 - 16, (y0 + y1) / 2, 260 - w1, y1 + 30); g.quadraticCurveTo(260 - w1 + 10, y1 - 4, 260, y1 - 10); g.quadraticCurveTo(260 + w1 - 10, y1 - 4, 260 + w1, y1 + 30); g.quadraticCurveTo(260 + w0 + 16, (y0 + y1) / 2, 260 + w0, y0); g.closePath(); };
      tiers.forEach(([y0, y1, w0, w1], n) => {
        tier(y0, y1, w0, w1); g.fillStyle = c; g.fill();
        g.save(); tier(y0, y1, w0, w1); g.clip();
        g.fillStyle = d; g.fillRect(0, y0 - (n ? 70 : 150), 520, 200);
        ell(g, 240, y1 + 20, w1 * 0.8, 34); g.fillStyle = l; g.fill();
        seed = 23 + v + n * 7; for (let k = 0; k < 7; k++) { circ(g, 260 + (rnd() - 0.5) * w1 * 1.4, y1 + 70 + rnd() * (y0 - y1 - 120), 8 + rnd() * 8); g.fillStyle = d; g.fill(); }
        g.restore(); tier(y0, y1, w0, w1); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
      });
      // the shelf coral: two big half-plate brackets stepping out from the middle tier, darker undersides, lobed rims
      const sd = v ? -1 : 1, bx = 260 + sd * 112;
      for (const [y, r] of [[770, 140], [676, 108]]) {
        const half = (dy) => { g.beginPath(); g.moveTo(bx - sd * 30, y + dy - 26); for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + k / 6 * Math.PI, am = -Math.PI / 2 + (k - 0.5) / 6 * Math.PI, X = (q) => bx - sd * 30 + sd * Math.cos(q) * r, Y = (q) => y + dy + Math.sin(q) * 26; if (k) g.quadraticCurveTo(bx - sd * 30 + sd * Math.cos(am) * r * 1.12, y + dy + Math.sin(am) * 30, X(a), Y(a)); } g.closePath(); };
        half(18); fs(g, shade(cs[1], -0.25), 7); half(0); fs(g, cs[1], 7);
        g.save(); half(0); g.clip(); ell(g, bx + sd * 10, y - 10, r * 0.6, 12); g.fillStyle = shade(cs[1], 0.3); g.fill(); g.restore();
      }
      // tufts on each ledge
      const tuft = (x, y, col, kind) => {
        if (kind === 0) { for (let b = -1; b <= 1; b++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * 30, y - 30, x + b * 24, y - 64); g.strokeStyle = O; g.lineWidth = 22; g.stroke(); g.strokeStyle = col; g.lineWidth = 12; g.stroke(); circ(g, x + b * 24, y - 64, 10); fs(g, CREAM, 5); } }
        else { for (let b = 0; b < 3; b++) { rr(g, x - 34 + b * 24, y - 44 - b * 14, 22, 50 + b * 14, 10); fs(g, col, 6); ell(g, x - 23 + b * 24, y - 38 - b * 14, 7, 4); g.fillStyle = O; g.fill(); } }
      };
      tuft(150, 890, cs[0], 0); tuft(372, 884, cs[2], 1); tuft(196, 590, cs[3], 1); tuft(330, 588, cs[0], 0);
      // the crown
      const br = (x, y, a, L, w, dd) => { const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.strokeStyle = O; g.lineWidth = w + 10; g.stroke(); g.strokeStyle = cs[0]; g.lineWidth = w; g.stroke(); if (dd > 0) { br(ex, ey, a - 0.5, L * 0.72, w * 0.75, dd - 1); br(ex, ey, a + 0.45, L * 0.7, w * 0.75, dd - 1); } else { circ(g, ex, ey, w * 0.62); fs(g, CREAM, 5); } };
      br(260, 300, -Math.PI / 2, 74, 30, 3); br(210, 310, -Math.PI / 2 - 0.6, 54, 22, 2); br(310, 310, -Math.PI / 2 + 0.6, 54, 22, 2);
      seaStar(g, v ? 330 : 190, 1010, 40, 0.3, ORANGE, ORANGED, 7);
      for (let k = 0; k < 8; k++) { const x = 80 + k * 52; g.beginPath(); g.moveTo(x, 1194); g.quadraticCurveTo(x - 18, 1140, x + 6 + (k % 3 - 1) * 14, 1080 - (k % 2) * 36); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = k % 2 ? KELP : KELPL; g.lineWidth = 7; g.stroke(); }
    }, 0.8);
  }
  // the sunken statue: the old Seahorse King in sea-green stone on a carved plinth, a gold crown still on, barnacles,
  // corals and a crack or two; kelp at its foot
  function statue() {
    return bake(700, 1300, (g) => {
      shadow(g, 350, 1290, 300, 10);
      const ST = "#b9b3a8", STD = "#8c867c", STL = "#d8d2c6", PL = "#a8a296", PLD = "#7d776d";   // (second pass) solid warm stone, not pale
      // the plinth: three stepped blocks, a carved wave band, cracks and moss
      for (const [y, w, hh] of [[1200, 600, 90], [1110, 500, 100], [1030, 420, 86]]) { rr(g, 350 - w / 2, y, w, hh, 10); g.fillStyle = PL; g.fill(); g.save(); rr(g, 350 - w / 2, y, w, hh, 10); g.clip(); g.fillStyle = STL; g.fillRect(0, y, 700, 16); g.fillStyle = PLD; g.fillRect(0, y + hh - 22, 700, 22); g.restore(); rr(g, 350 - w / 2, y, w, hh, 10); fs(g, null, 10); }
      g.save(); rr(g, 100, 1110, 500, 100, 10); g.clip(); g.beginPath(); g.moveTo(100, 1170); for (let k = 0; k < 10; k++) { const x = 100 + k * 50; g.quadraticCurveTo(x + 12, 1130, x + 25, 1150); g.quadraticCurveTo(x + 38, 1172, x + 50, 1150); } g.strokeStyle = PLD; g.lineWidth = 9; g.stroke(); g.restore();
      g.beginPath(); g.moveTo(180, 1200); g.lineTo(200, 1232); g.lineTo(190, 1260); g.lineTo(214, 1290); g.strokeStyle = PLD; g.lineWidth = 7; g.stroke();
      for (const [x, y, w] of [[96, 1200, 40], [560, 1200, 56], [150, 1110, 30], [420, 1030, 44], [520, 1110, 26]]) {   // moss along the ledges, dripping a little
        g.beginPath(); g.moveTo(x - w, y + 2); g.quadraticCurveTo(x - w * 0.5, y - 12, x, y - 4); g.quadraticCurveTo(x + w * 0.5, y - 14, x + w, y + 2); g.quadraticCurveTo(x + w * 0.6, y + 24, x + w * 0.3, y + 12); g.quadraticCurveTo(x, y + 30, x - w * 0.3, y + 12); g.quadraticCurveTo(x - w * 0.7, y + 20, x - w, y + 2); g.closePath(); fs(g, KELP, 5); ell(g, x - w * 0.3, y - 2, w * 0.3, 4); g.fillStyle = KELPL; g.fill(); }
      // the seahorse: curled tail on the plinth, his belly ridges carved, a proud snout
      g.lineJoin = "round"; g.lineCap = "round";
      g.beginPath(); g.moveTo(380, 1030); g.quadraticCurveTo(470, 1020, 470, 950); g.quadraticCurveTo(470, 890, 410, 900); g.quadraticCurveTo(372, 910, 386, 950); g.strokeStyle = O; g.lineWidth = 60; g.stroke(); g.strokeStyle = ST; g.lineWidth = 42; g.stroke();
      const bodyP = () => { g.beginPath(); g.moveTo(330, 260); g.quadraticCurveTo(470, 300, 450, 520); g.quadraticCurveTo(440, 760, 390, 960); g.quadraticCurveTo(330, 850, 300, 700); g.quadraticCurveTo(270, 560, 290, 430); g.quadraticCurveTo(240, 360, 330, 260); g.closePath(); };
      bodyP(); fs(g, ST, 11);
      g.save(); bodyP(); g.clip();
      g.beginPath(); g.moveTo(370, 260); g.quadraticCurveTo(430, 340, 404, 520); g.quadraticCurveTo(392, 760, 364, 980); g.lineTo(500, 980); g.lineTo(500, 250); g.closePath(); g.fillStyle = STD; g.fill();   // the shaded side
      for (let k = 0; k < 11; k++) { const y = 380 + k * 52; g.beginPath(); g.moveTo(280, y); g.quadraticCurveTo(380, y + 22, 470, y - 6); g.strokeStyle = STD; g.lineWidth = 9; g.stroke(); }
      g.beginPath(); g.moveTo(300, 330); g.quadraticCurveTo(276, 520, 318, 720); g.strokeStyle = STL; g.lineWidth = 16; g.stroke();   // the lit edge
      g.beginPath(); g.moveTo(420, 560); g.lineTo(400, 610); g.lineTo(420, 650); g.lineTo(402, 700); g.strokeStyle = "#66605a"; g.lineWidth = 7; g.stroke();
      g.restore();
      // the back fin, a frill
      g.beginPath(); g.moveTo(448, 430); g.quadraticCurveTo(540, 460, 520, 560); g.quadraticCurveTo(480, 540, 446, 560); g.closePath(); fs(g, STL, 8);
      for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(452, 450 + k * 26); g.lineTo(510 - k * 4, 480 + k * 22); g.strokeStyle = STD; g.lineWidth = 7; g.stroke(); }
      // the head and snout
      circ(g, 330, 220, 92); fs(g, ST, 11); g.save(); circ(g, 330, 220, 92); g.clip(); circ(g, 380, 260, 80); g.fillStyle = STD; g.fill(); g.restore(); circ(g, 330, 220, 92); fs(g, null, 11);
      g.beginPath(); g.moveTo(250, 190); g.lineTo(120, 214); g.quadraticCurveTo(104, 236, 122, 254); g.lineTo(256, 252); g.closePath(); fs(g, ST, 10);
      g.beginPath(); g.moveTo(250, 232); g.lineTo(122, 240); g.strokeStyle = STD; g.lineWidth = 12; g.stroke();
      rr(g, 104, 206, 30, 54, 12); fs(g, STD, 8);
      ell(g, 322, 206, 16, 20); fs(g, STL, 6); ell(g, 318, 208, 7, 11); g.fillStyle = "#57514a"; g.fill();
      g.beginPath(); g.arc(330, 210, 40, 1.9, 2.7); g.strokeStyle = STD; g.lineWidth = 8; g.stroke();
      // his gold crown, still shining
      g.beginPath(); g.moveTo(262, 140); g.lineTo(270, 70); g.lineTo(300, 110); g.lineTo(330, 52); g.lineTo(360, 110); g.lineTo(390, 70); g.lineTo(398, 140); g.closePath(); fs(g, GOLD, 7);
      rr(g, 256, 128, 148, 26, 8); fs(g, GOLDD, 5);
      for (const [x, y, cc] of [[270, 72, "#ff5f7e"], [330, 54, "#5fd0ff"], [390, 72, "#7fe08a"]]) { circ(g, x, y, 10); fs(g, cc, 4); }
      circ(g, 330, 141, 8); fs(g, "#ff5f7e", 3);
      g.beginPath(); g.moveTo(280, 98); g.lineTo(290, 120); g.strokeStyle = GOLDL; g.lineWidth = 5; g.stroke();
      // barnacles, corals and anemones grown on him
      for (const [x, y, r, cc] of [[300, 330, 14, CREAM], [430, 640, 12, CREAM], [380, 820, 10, CREAM], [300, 610, 26, PINK], [440, 800, 24, ORANGE], [390, 300, 18, LILAC]]) { if (cc === CREAM) { circ(g, x, y, r); fs(g, cc, 4); circ(g, x, y, r * 0.4); g.fillStyle = STD; g.fill(); } else { bumpy(g, x, y, r * 1.4, r * 1.3, 5, 0.14, x, true); fs(g, cc, 5); } }
      // kelp at his foot
      for (let k = 0; k < 6; k++) { const x = 120 + k * 92; g.beginPath(); g.moveTo(x, 1290); g.quadraticCurveTo(x - 26, 1180, x + 8, 1050 - (k % 2) * 80); g.strokeStyle = O; g.lineWidth = 14; g.stroke(); g.strokeStyle = k % 2 ? KELP : KELPD; g.lineWidth = 7; g.stroke();
        for (let j = 0; j < 3; j++) { const y = 1230 - j * 60 - (k % 2) * 20; ell(g, x + (j % 2 ? 16 : -16), y, 16, 7, j % 2 ? -0.5 : 0.5); fs(g, KELPL, 3); } }
    },0.8);
  }
  // sea grass: a tuft of long ribbon blades, two greens, a pebble or a little shell at its foot
  function grass(v) {
    // (prop audit) blades of many widths, each with a darker inner tone, and something tucked in at the foot: a little
    // scallop shell and a pebble (0), a snail and a sea star (1)
    return bake(300, 260, (g) => {
      shadow(g, 150, 254, 116, 6);
      seed = 5 + v * 7;
      const greens = [[KELPL, "#8fcf6a"], [KELP, "#69b34e"], ["#8fcf6a", KELP], ["#69b34e", "#4f8f3a"]];
      for (let k = 0; k < 9; k++) {
        const x = 56 + k * 24 + (rnd() - 0.5) * 10, h = 120 + rnd() * 110, lean = (k - 4) * 9 + (rnd() - 0.5) * 30, W = 6 + rnd() * 9, [c1, c2] = greens[(k + v) % 4];
        blade(g, x, 258, x + lean * 0.2, 258 - h * 0.55, x + lean, 258 - h, W, c1, c2, null, 4);
      }
      if (v) {
        g.beginPath(); g.moveTo(46, 252); g.quadraticCurveTo(44, 226, 70, 228); g.lineTo(96, 236); g.quadraticCurveTo(108, 250, 96, 254); g.closePath(); fs(g, "#e8cfa8", 4);
        for (const [x, y] of [[84, 214], [94, 220]]) { g.beginPath(); g.moveTo(88, 234); g.lineTo(x, y); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); circ(g, x, y, 4.5); fs(g, "#e8cfa8", 3); }
        circ(g, 66, 230, 22); fs(g, CORALL, 4.5); g.beginPath(); g.arc(66, 230, 12, 0, Math.PI * 1.6); g.strokeStyle = CORALD; g.lineWidth = 4.5; g.stroke(); circ(g, 66, 230, 4); g.fillStyle = CORALD; g.fill();
        seaStar(g, 226, 244, 18, -0.2, YEL, GOLDD, 4);
      } else {
        ell(g, 70, 250, 20, 10); fs(g, ROCKL, 4); g.beginPath(); g.moveTo(56, 252); g.quadraticCurveTo(70, 242, 84, 250); g.strokeStyle = ROCK; g.lineWidth = 4; g.stroke();
        scallop(g, 230, 256, 24, PINK, PINKD, null, 4, 6);
      }
    }, 1.25);
  }

  // ---------- the backdrops (baked to the screen, like the other tracks' skies) ----------
  let sky = null, now = 0, DPRn = 1, TR = null, WW = null, SPR = null;
  const SUB = { v: 1, d: 0.4, last: 0 };   // eased: under the sea (0..1) and how deep (0..1)
  function bakeSky(W, H, horizon, DPR) {
    const SC = window.SCENE.parts, w = Math.max(1000, Math.round(W * 1.3)), h = Math.round(H * 0.34);
    const grad = (stops) => A.bake((W + 40) * DPR, (horizon + 40) * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, (horizon + 40) * DPR);
      stops.forEach(([p, col]) => gr.addColorStop(p, col)); c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, (horizon + 40) * DPR);
    }, 1);
    const layer = (top, fill, line, extra, lw) => A.bake(w * DPR, h * DPR, (c) => {
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, top(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = fill; c.fill();
      if (extra) { c.save(); c.clip(); extra(c); c.restore(); }
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, top(x)); c.strokeStyle = line; c.lineWidth = lw || 2; c.stroke();
    }, 1);
    const span = (f, k) => { let v = k > 0 ? -1e9 : 1e9; for (let x = 0; x <= w; x += 3) v = k > 0 ? Math.max(v, f(x)) : Math.min(v, f(x)); return v; };
    const crop = (c, y0, y1) => {
      y0 = Math.max(0, Math.floor(y0 - 3)); y1 = Math.min(h, Math.ceil(y1 + 3));
      const out = A.mk(c.width, (y1 - y0) * DPR); out.getContext("2d").drawImage(c, 0, -y0 * DPR); return { img: out, y: y0, h: y1 - y0 };
    };
    // ---- under the sea ----
    seed = 4;
    // far: a soft ridge of reef in the blue (bluer than anything near)
    const farTop = (x) => h * 0.62 - Math.abs(Math.sin(x / w * TAU * 2.5 + 0.4)) * h * 0.16 - (Math.sin(x / w * TAU * 11) * 0.5 + 0.5) * h * 0.05;
    const far = layer(farTop, "#3b8fbc", "rgba(40,90,140,.35)", (c) => {
      for (let k = 0; k < 12; k++) { const x = (k + 0.3) * w / 12, y = farTop(x); c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x - 14, y - h * 0.12, x + 4, y - h * 0.2); c.strokeStyle = "rgba(50,110,160,.7)"; c.lineWidth = 5; c.stroke(); }
    });
    {   // far off in the blue (round 2): the silhouettes of an old wreck, sunken ruins and a rock arch on the far reef
      const fc = far.getContext("2d"); fc.setTransform(DPR, 0, 0, DPR, 0, 0); fc.lineJoin = "round"; fc.lineCap = "round";
      const FC = "#3b8fbc", FL = "rgba(120,190,220,.45)";
      const shipAt = (x) => { const y = farTop(x) + h * 0.04, s2 = h * 0.1; fc.save(); fc.translate(x, y); fc.rotate(-0.1);
        fc.beginPath(); fc.moveTo(-s2 * 1.6, -s2 * 0.5); fc.lineTo(s2 * 1.5, -s2 * 0.6); fc.quadraticCurveTo(s2 * 1.3, s2 * 0.2, s2 * 0.9, s2 * 0.4); fc.lineTo(-s2 * 1.0, s2 * 0.4); fc.quadraticCurveTo(-s2 * 1.5, 0, -s2 * 1.6, -s2 * 0.5); fc.closePath(); fc.fillStyle = FC; fc.fill(); fc.strokeStyle = FL; fc.lineWidth = 1.5; fc.stroke();
        fc.fillRect(-s2 * 0.5, -s2 * 2.2, s2 * 0.12, s2 * 1.7); fc.fillRect(s2 * 0.5, -s2 * 1.5, s2 * 0.1, s2 * 1.0);
        fc.beginPath(); fc.moveTo(-s2 * 0.4, -s2 * 2.0); fc.quadraticCurveTo(s2 * 0.3, -s2 * 1.6, s2 * 0.1, -s2 * 0.9); fc.lineTo(-s2 * 0.4, -s2 * 1.1); fc.closePath(); fc.fill(); fc.stroke();
        fc.restore(); };
      const ruinAt = (x) => { const y = farTop(x) + h * 0.03, s2 = h * 0.08; fc.fillStyle = FC; fc.strokeStyle = FL; fc.lineWidth = 1.5;
        for (const dx of [-1.6, -0.6, 0.6, 1.6]) { const tall = dx === 1.6 ? 1.1 : 2; fc.beginPath(); fc.rect(x + dx * s2 - s2 * 0.2, y - s2 * tall, s2 * 0.4, s2 * tall); fc.fill(); fc.stroke(); }
        fc.beginPath(); fc.rect(x - s2 * 1.95, y - s2 * 2.25, s2 * 2.9, s2 * 0.3); fc.fill(); fc.stroke();
        fc.beginPath(); fc.moveTo(x - s2 * 1.2, y - s2 * 2.25); fc.lineTo(x - s2 * 0.5, y - s2 * 2.9); fc.lineTo(x + s2 * 0.4, y - s2 * 2.25); fc.closePath(); fc.fill(); fc.stroke(); };
      const archAt = (x) => { const y = farTop(x) + h * 0.05, s2 = h * 0.12; fc.beginPath(); fc.moveTo(x - s2 * 1.2, y); fc.quadraticCurveTo(x - s2 * 1.3, y - s2 * 1.8, x, y - s2 * 1.9); fc.quadraticCurveTo(x + s2 * 1.3, y - s2 * 1.8, x + s2 * 1.2, y);
        fc.lineTo(x + s2 * 0.6, y); fc.quadraticCurveTo(x + s2 * 0.6, y - s2 * 1.2, x, y - s2 * 1.25); fc.quadraticCurveTo(x - s2 * 0.6, y - s2 * 1.2, x - s2 * 0.6, y); fc.closePath(); fc.fillStyle = FC; fc.fill(); fc.strokeStyle = FL; fc.lineWidth = 1.5; fc.stroke(); };
      shipAt(w * 0.27); ruinAt(w * 0.68); archAt(w * 0.48); ruinAt(w * 0.1); archAt(w * 0.88);
    }
    // mid: coral heads and fans, muted by the water (the depth ladder)
    const midTop = (x) => h * 0.76 - (Math.sin(x / w * TAU * 4 + 1.2) * 0.5 + 0.5) * h * 0.1;
    const mid = A.bake(w * DPR, h * DPR, (c) => {
      // (round 2: every coral sits clearly ON the reef's ridge, outlined, and the ridge has a rim and texture of its own,
      // so nothing seems to float; the old lilac fan wedges, which read as stray quarter-circles, are now lacy sea fans)
      c.scale(DPR, DPR); c.lineJoin = "round"; c.lineCap = "round";
      const items = [];
      for (let x = 10; x < w; x += 26 + rnd() * 34) items.push([x, h * (0.05 + rnd() * 0.07), (rnd() * 5) | 0, (rnd() * 5) | 0]);
      const cols = ["#8fa8d8", "#c49ac8", "#a8b8a0", "#d4a8a8", "#90c0c8"], ln = "rgba(40,80,110,.55)";
      for (const [x, s2, k, ci] of items) {   // behind the ridge's rim: the corals' bodies, their feet tucked into the ridge
        const y = midTop(x) + s2 * 0.15, col = cols[ci];
        c.fillStyle = col; c.strokeStyle = ln; c.lineWidth = 1.6;
        if (k === 0) { c.beginPath(); c.ellipse(x, y, s2 * 1.1, s2 * 0.85, 0, Math.PI, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.ellipse(x, y, s2 * 0.7, s2 * 0.5, 0, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = "rgba(40,80,110,.3)"; c.stroke(); }
        else if (k === 1) { for (let b = -2; b <= 2; b++) { c.beginPath(); c.moveTo(x + b * 2, y); c.quadraticCurveTo(x + b * s2 * 0.3, y - s2, x + b * s2 * 0.5, y - s2 * 1.6); c.strokeStyle = ln; c.lineWidth = s2 * 0.22 + 2; c.stroke(); c.strokeStyle = col; c.lineWidth = s2 * 0.22; c.stroke(); } }
        else if (k === 2) {   // a lacy sea fan on a little stem
          c.strokeStyle = col; c.lineWidth = Math.max(1.2, s2 * 0.08);
          for (let b = 0; b < 7; b++) { const a = -Math.PI + 0.4 + b / 6 * (Math.PI - 0.8); c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * s2 * 1.4, y - s2 * 0.3 + Math.sin(a) * s2 * 1.5); c.stroke(); }
          for (const r of [0.6, 1.0, 1.35]) { c.beginPath(); for (let b = 0; b < 7; b++) { const a = -Math.PI + 0.4 + b / 6 * (Math.PI - 0.8), px2 = x + Math.cos(a) * s2 * r, py2 = y - s2 * 0.3 * r / 1.4 + Math.sin(a) * s2 * r * 1.07; b ? c.lineTo(px2, py2) : c.moveTo(px2, py2); } c.stroke(); }
        } else if (k === 3) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - s2 * 0.4, y - s2, x + s2 * 0.2, y - s2 * 2.2); c.strokeStyle = "#5f9a7a"; c.lineWidth = s2 * 0.18; c.stroke(); }
        else { for (let b = 0; b < 3; b++) { c.beginPath(); c.rect(x - s2 * 0.5 + b * s2 * 0.36, y - s2 * (0.8 + b * 0.25), s2 * 0.28, s2 * (0.8 + b * 0.25)); c.fillStyle = col; c.fill(); c.strokeStyle = ln; c.lineWidth = 1.4; c.stroke(); } }
      }
      // the ridge itself, over the corals' feet: a sandy reef bank with a rim, darker below, pebbles and holes
      c.beginPath(); c.moveTo(0, h + 2); for (let x = 0; x <= w; x += 4) c.lineTo(x, midTop(x)); c.lineTo(w, h + 2); c.closePath(); c.fillStyle = "#5ca6bd"; c.fill();
      c.save(); c.clip();
      c.fillStyle = "#4f98b2"; for (let x = 0; x < w; x += 4) c.fillRect(x, midTop(x) + h * 0.05, 4, h);
      for (let k = 0; k < 60; k++) { const x = rnd() * w, y = midTop(x) + h * (0.02 + rnd() * 0.08); c.beginPath(); c.ellipse(x, y, 3 + rnd() * 5, 2 + rnd() * 2, 0, 0, TAU); c.fillStyle = k % 2 ? "#4a8faa" : "#78b8c8"; c.fill(); }
      c.restore();
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, midTop(x)); c.strokeStyle = "#88c4d0"; c.lineWidth = 3; c.stroke();
      c.beginPath(); for (let x = -4; x <= w + 4; x += 4) c.lineTo(x, midTop(x) - 1.5); c.strokeStyle = "rgba(40,80,110,.5)"; c.lineWidth = 1.4; c.stroke();
    }, 1);
    // near: a sandy rise with bright little corals and sea grass
    const nearTop = (x) => h * 0.9 + Math.sin(x / w * TAU * 5 + 2) * h * 0.03 + Math.sin(x / w * TAU * 13) * h * 0.01;
    const near = layer(nearTop, "#d8d8b0", O, null);
    const nc = near.getContext("2d"); nc.setTransform(DPR, 0, 0, DPR, 0, 0); nc.lineJoin = "round"; nc.lineCap = "round";
    let nearMin = h;
    for (let x = 20; x < w - 20; x += 36 + rnd() * 60) {
      const y = nearTop(x) + 2, s = h * (0.04 + rnd() * 0.04), k = (rnd() * 3) | 0;
      nearMin = Math.min(nearMin, y - s * 2.2);
      nc.strokeStyle = O; nc.lineWidth = 1.5;
      // (prop audit) rounded rocks, little coral silhouettes and shells, each one flat muted tone (the same rnd() calls)
      if (k === 0) { const c0 = ["#b8b0c4", "#c4bca8", "#a8b4c4", "#bcb0b8"][(rnd() * 4) | 0]; nc.beginPath(); nc.moveTo(x - s * 1.2, y); nc.quadraticCurveTo(x - s * 1.2, y - s * 0.9, x - s * 0.2, y - s * 0.95); nc.quadraticCurveTo(x + s * 1.1, y - s * 1.0, x + s * 1.2, y); nc.closePath(); nc.fillStyle = c0; nc.fill(); nc.stroke();
        nc.beginPath(); nc.ellipse(x + s * 0.9, y, s * 0.5, s * 0.45, 0, Math.PI, 0); nc.fillStyle = c0; nc.fill(); nc.stroke(); }
      else if (k === 1) { const c1 = (x | 0) % 2 ? "#d8a0b0" : "#9cc08c"; for (let b = -1; b <= 1; b++) { const ex = x + b * s * 0.7, ey = y - s * (b ? 1.5 : 2); nc.beginPath(); nc.moveTo(x, y); nc.quadraticCurveTo(x + b * s * 0.5, y - s, ex, ey); nc.strokeStyle = O; nc.lineWidth = s * 0.5 + 3; nc.stroke(); nc.strokeStyle = c1; nc.lineWidth = s * 0.5; nc.stroke(); nc.beginPath(); nc.arc(ex, ey, s * 0.3, 0, TAU); nc.fillStyle = c1; nc.fill(); nc.lineWidth = 1.5; nc.strokeStyle = O; nc.stroke(); } }
      else { const c2 = ["#e8c0a8", "#c8d4e0", "#e4b8c0"][(rnd() * 3) | 0]; nc.beginPath(); nc.moveTo(x, y); for (let i = 0; i <= 5; i++) { const a = Math.PI * (1.1 + i * 0.16), am = Math.PI * (1.1 + (i - 0.5) * 0.16); if (!i) nc.lineTo(x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2); else nc.quadraticCurveTo(x + Math.cos(am) * s * 1.35, y + Math.sin(am) * s * 1.35, x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2); } nc.closePath(); nc.fillStyle = c2; nc.fill(); nc.stroke(); }
    }
    const seaLayers = [crop(far, span(farTop, -1) - h * 0.3, h), crop(mid, span(midTop, -1) - h * 0.3, h), crop(near, Math.min(nearMin, span(nearTop, -1)), h)];
    // the water's surface far overhead: a bright wavy band with light patches (scrolled live)
    const sw = Math.round(W * 1.2), shh = Math.round(H * 0.16);
    const surf = A.bake(sw * DPR, shh * DPR, (c) => {
      c.scale(DPR, DPR);
      c.beginPath(); c.moveTo(0, 0); for (let x = 0; x <= sw; x += 6) c.lineTo(x, shh * 0.4 + Math.sin(x / sw * TAU * 7) * shh * 0.12 + Math.sin(x / sw * TAU * 17) * shh * 0.06); c.lineTo(sw, 0); c.closePath(); c.fillStyle = "rgba(220,255,252,.55)"; c.fill();
      for (let k = 0; k < 26; k++) { const x = rnd() * sw, y = shh * (0.45 + rnd() * 0.45), r = shh * (0.06 + rnd() * 0.1); c.beginPath(); c.ellipse(x, y, r * 2.2, r * 0.5, 0, 0, TAU); c.fillStyle = "rgba(230,255,252,.35)"; c.fill(); }
    }, 1);
    const hh = Math.round(H * 0.14);
    const hazeImg = (col) => A.bake((W + 40) * DPR, hh * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, hh * DPR); gr.addColorStop(0, `rgba(${col},0)`); gr.addColorStop(0.45, `rgba(${col},.6)`); gr.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = gr; c.fillRect(0, 0, (W + 40) * DPR, hh * DPR);
    }, 1);
    // a sunbeam: a tall soft wedge of light (drawn rotated, swaying)
    const BW = Math.round(W * 0.16), BH = Math.round(H * 1.3);
    const beam = A.bake(BW * DPR, BH * DPR, (c) => {
      const gr = c.createLinearGradient(0, 0, 0, BH * DPR); gr.addColorStop(0, "rgba(240,255,250,.5)"); gr.addColorStop(0.6, "rgba(240,255,250,.18)"); gr.addColorStop(1, "rgba(240,255,250,0)");
      c.fillStyle = gr; c.beginPath(); c.moveTo(BW * DPR * 0.3, 0); c.lineTo(BW * DPR * 0.7, 0); c.lineTo(BW * DPR, BH * DPR); c.lineTo(0, BH * DPR); c.closePath(); c.fill();
    }, 1);
    // ---- up in the sunshine ----
    const day = grad([[0, "#52b8f0"], [0.55, "#8fd6f6"], [0.88, "#d8f2fa"], [1, "#eefaf6"]]);
    const isleTop = (x) => { let m = h * 0.96; for (const [cx, r, hh2] of [[0.12, 0.1, 0.34], [0.2, 0.07, 0.2], [0.48, 0.13, 0.48], [0.58, 0.06, 0.22], [0.82, 0.09, 0.3]]) { const d = (x / w - cx) / r; if (Math.abs(d) < 1) m = Math.min(m, h * 0.96 - (Math.cos(d * Math.PI / 2) ** 1.6) * h * hh2); } return m; };
    const isles = layer(isleTop, "#6fbf8a", "rgba(40,100,80,.5)", (c) => {
      for (let x = 0; x < w; x += 9) { const y = isleTop(x); if (y < h * 0.9) { c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + 4, y + h * 0.2); c.strokeStyle = "rgba(80,150,110,.6)"; c.lineWidth = 3; c.stroke(); } }
      c.fillStyle = "#3fb5d8"; c.fillRect(0, h * 0.95, w, h);
      c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(0, h * 0.95, w, 2);
    });
    const dayLayer = crop(isles, span(isleTop, -1), h);
    sky = { key: W + "x" + H + "x" + DPR, seaLayers, w, h, surf, sw, shh, haze: hazeImg("70,170,205"), dhaze: hazeImg("230,246,250"), hh, beam, BW, BH, day, dayLayer,
      sun: SC.sunArt(H * 0.4 * DPR / 200), clouds: [0, 1, 2].map((k) => { const cw = W * [0.11, 0.15, 0.2][k]; return { img: SC.cloudArt(k % 2, cw * DPR / 240), w: cw }; }) };
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function ease() {   // follow the player: under the sea or not, and how deep
    const R = window.__racer, me = R && R.player && R.player();
    const tn = performance.now() / 1000, dt = clamp(tn - SUB.last, 0, 0.1); SUB.last = tn;
    if (!me || !TR) return;
    const s = TR.at(me.z), want = s.sub, k = 1 - Math.exp(-dt * (want < SUB.v ? 9 : 3.2));   // out of the sea quickly (it's done by the time you're through the door)
    const ah = AQSEG - s.i; veil = AQSEG >= 0 && ah >= 0 && ah < 300 && !s.sub ? clamp((ah - 1) / 6, 0, 1) : 0;
    if (Math.abs(want - SUB.v) > 0.5 && dt === 0) SUB.v = want;
    SUB.v += (want - SUB.v) * k; SUB.d += (s.alt - SUB.d) * (1 - Math.exp(-dt * 2));
    if (SUB.v < 0.001) SUB.v = 0; if (SUB.v > 0.999) SUB.v = 1;
  }
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    now = performance.now() / 1000; DPRn = DPR; RIBS.length = 0; ribN = 0;
    if (!sky || sky.key !== W + "x" + H + "x" + DPR) bakeSky(W, H, horizon, DPR);
    ease();
    const u = SUB.v;
    if (u < 1) drawDay(g, W, H, horizon, skyX, t, DPR);
    if (u >= 1) drawSea(g, W, H, horizon, skyX, t, DPR);
    else if (u > 0) {   // (audit 2026-12-25: no see-through crossfade, no ghost whales over the beach) the sea stays solid and
      // its edge sweeps: in from the top as you go under, back up and away as you come out, a wavy foam line along it
      const e = (horizon + 24) * u * u * (3 - 2 * u) - 4, wv = (x) => e + Math.sin(x / W * 9 + t * 2.2) * 5 + Math.sin(x / W * 23 - t * 1.4) * 2;
      g.save(); g.beginPath(); g.moveTo(-20, -20); g.lineTo(W + 20, -20); for (let x = W + 20; x >= -20; x -= 12) g.lineTo(x, wv(x)); g.closePath(); g.clip();
      drawSea(g, W, H, horizon, skyX, t, DPR); g.restore();
      g.beginPath(); for (let x = -20; x <= W + 20; x += 12) x > -20 ? g.lineTo(x, wv(x)) : g.moveTo(x, wv(x));
      g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 4; g.lineCap = "round"; g.stroke(); g.strokeStyle = "rgba(60,150,190,.5)"; g.lineWidth = 1.5; g.stroke();
    }
    HERO.W = W; HERO.H = H; HERO.hz = horizon; HERO.sx = skyX; HERO.done = false;
  }
  const HERO = { W: 0, H: 0, hz: 0, sx: 0, done: true };
  function drawDay(g, W, H, horizon, skyX, t, DPR) {
    g.drawImage(sky.day, 0, 0, sky.day.width, (horizon + 20) * DPR, -20, -20, W + 40, horizon + 20);
    const sr = H * 0.2, sunX = mod(W * 0.7 - skyX * 0.05, W * 1.6) - W * 0.3;
    g.drawImage(sky.sun, px(sunX - sr, DPR), px(horizon * 0.25 - sr, DPR), sky.sun.width / DPR, sky.sun.height / DPR);
    for (let i = 0; i < 4; i++) { const cl = sky.clouds[i % 3], cw = cl.w, x = mod(i * W * 0.47 + 50 - skyX * 0.06 + t * 4, W + cw * 2) - cw; g.globalAlpha = 0.92; g.drawImage(cl.img, px(x, DPR), px(horizon * (0.08 + (i % 3) * 0.12), DPR), cl.img.width / DPR, cl.img.height / DPR); }
    g.globalAlpha = 1;
    KIT().birds(g, W, H, horizon, t, skyX, 2, "rgba(90,90,110,.6)");
    const L = sky.dayLayer, off = px(mod(-skyX * 0.12, sky.w), DPR), hy = horizon - sky.h + 2;
    for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y, sky.w, L.h); }
    // little sailboats out on the sea
    for (let i = 0; i < 3; i++) {
      const x = mod(i * W * 0.61 + 140 - skyX * 0.12 + t * (3 + i), W * 1.4) - W * 0.2, y = horizon - sky.h * 0.05, s = H * 0.022;
      g.fillStyle = "#fffaf3"; g.strokeStyle = "rgba(122,78,50,.7)"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x, y - s * 0.3); g.lineTo(x, y - s * 2); g.lineTo(x + s * 1.1, y - s * 0.4); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = [CORAL, TEAL, YEL][i]; g.beginPath(); g.moveTo(x - s * 0.8, y - s * 0.3); g.lineTo(x + s * 1.2, y - s * 0.3); g.lineTo(x + s * 0.8, y + s * 0.1); g.lineTo(x - s * 0.5, y + s * 0.1); g.closePath(); g.fill(); g.stroke();
    }
    g.fillStyle = "#3fb5d8"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  function drawSea(g, W, H, horizon, skyX, t, DPR) {
    const a0 = g.globalAlpha, d = SUB.d;
    const dq = Math.round(d * 40);   // the water's blue, shallow to deep (one gradient, remade only as the depth changes)
    if (!sky.gr || sky.gq !== dq || sky.gh !== horizon) {
      const gr = g.createLinearGradient(0, -20, 0, horizon + 20), dd = dq / 40;
      [[0, "#9ef0ee", "#5fc8e4"], [0.3, "#5fd0e0", "#3aa0cc"], [0.75, "#3fb0d4", "#2a7fb8"], [1, "#3aa4cc", "#2878b0"]].forEach(([p, c0, c1]) => gr.addColorStop(p, rgb(mix(hex(c0), hex(c1), dd))));
      sky.gr = gr; sky.gq = dq; sky.gh = horizon;
    }
    g.fillStyle = sky.gr; g.fillRect(-20, -20, W + 40, horizon + 40);
    // the surface shimmering far overhead (nearer as you come up), and sunbeams slanting down, swaying
    const sy = -sky.shh * 0.2 - d * sky.shh * 0.5, so = mod(-skyX * 0.2 + t * 14, sky.sw);
    g.globalAlpha = a0 * (0.9 - d * 0.35);
    for (let k = -1; k <= 1; k++) g.drawImage(sky.surf, so + k * sky.sw - sky.sw * 0.1, sy, sky.sw, sky.shh);
    const bh = Math.min(sky.BH, (horizon + 30) / Math.cos(0.36));   // only down to the horizon: the sea floor covers the rest
    for (let i = 0; i < 5; i++) {
      const bx = mod(i * W * 0.29 + 60 - skyX * 0.08, W * 1.5) - W * 0.25, sw = Math.sin(t * 0.35 + i * 1.7) * 0.06;
      g.globalAlpha = a0 * (0.55 + 0.35 * Math.sin(t * 0.5 + i * 2.1)) * (1 - d * 0.45);
      g.save(); g.translate(bx, -10); g.rotate(0.28 + sw); g.drawImage(sky.beam, 0, 0, sky.beam.width, sky.beam.height * bh / sky.BH, -sky.BW / 2, 0, sky.BW, bh); g.restore();
    }
    g.globalAlpha = a0;
    // far off in the blue: the whale pod gliding slowly by (steady, true slow parallax), manta rays, turtles, fish
    if (SUB.v >= 1) farLife(g, W, H, horizon, skyX, t, a0);   // (not while the sea's edge is sweeping over: no ghost whales over the beach)
    const sink = (1 - d) * sky.h * 0.55, hy = horizon - sky.h + 2;
    [0.06, 0.14, 0.3].forEach((sp, li) => {
      const L = sky.seaLayers[li], off = px(mod(-skyX * sp, sky.w), DPR), dy = sink * (0.4 + li * 0.35);
      for (let k = -1; k <= 1; k++) { const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue; g.drawImage(L.img, ox, hy + L.y + dy, sky.w, L.h); }
    });
    g.fillStyle = "#c8d4b4"; g.fillRect(-20, horizon, W + 40, H - horizon + 20);
  }
  // the far sea life: drawn into the far blue, behind the reef
  function farLife(g, W, H, horizon, skyX, t, a0) {
    // the whale pod: a mother humpback, her calf at her side, a big one further off
    // each: [start, height, size, way, further off?, follows (the calf keeps beside her mother)]
    const podA = 1 - heroOn();   // the far pod keeps out of the way while a whale moment is on
    const span = W * 2.8, pod = [[0.0, 0.42, 0.4, 1, 0], [0.0, 0.52, 0.19, 1, 0, 0.2], [0.5, 0.26, 0.28, -1, 1], [0.58, 0.32, 0.17, -1, 1, 0.14], [0.8, 0.18, 0.22, 1, 1]];
    pod.forEach(([o, yk, sk, dir, far, fol], n) => {
      const x = mod(o * span + dir * t * W * 0.012 - skyX * 0.025, span) - W * 0.8 + (fol ? dir * W * fol * -0.6 : 0);
      const w = W * sk, y = horizon * yk + Math.sin(t * 0.4 + o * 9) * H * 0.012 + (1 - SUB.d) * H * 0.05 + (fol ? Math.sin(t * 0.7) * H * 0.008 : 0);
      if (podA > 0.01) swim(g, farFriend("whale", far), x, y, w, dir, Math.sin(t * 0.5 + n * 1.3) * 0.04, a0 * 0.95 * podA);
    });
    // manta rays far off, slow wingbeats
    for (let i = 0; i < 2; i++) {
      const x = mod(i * W * 0.8 + 300 - t * (14 + i * 4) - skyX * 0.04, W * 1.8) - W * 0.4, y = horizon * (0.25 + i * 0.22), w = W * (0.09 - i * 0.02);
      const f = Math.floor(t * 1.6 + i) % 4, m = SPR && SPR["manta" + [0, 1, 2, 1][f]];
      if (m) { g.globalAlpha = a0 * 0.5; g.drawImage(A.pick(m, w * DPRn), x - w / 2, y - w * 0.27, w, w * 0.54); g.globalAlpha = a0; }
    }
    // far turtles and a school of specks
    for (let i = 0; i < 2; i++) { const x = mod(i * W * 0.9 + 80 + t * (9 + i * 3) - skyX * 0.05, W * 1.7) - W * 0.35, w = W * (0.06 + i * 0.02); swim(g, farFriend("turtle", 1), x, horizon * (0.55 - i * 0.2), w, 1, Math.sin(t + i) * 0.08, a0); }
    g.fillStyle = "rgba(60,120,170,.6)";
    for (let f = 0; f < 3; f++) {
      const fx = mod(W * (0.3 + f * 0.5) + t * (18 + f * 6) - skyX * 0.07, W * 1.6) - W * 0.3, fy = horizon * (0.3 + f * 0.17);
      for (let b = 0; b < 9; b++) { const a = t * 0.8 + b * 0.7 + f, bx = fx + Math.cos(a) * H * 0.03 + b * H * 0.008, by = fy + Math.sin(a * 1.3) * H * 0.02; g.beginPath(); g.ellipse(bx, by, H * 0.007, H * 0.0035, 0, 0, TAU); g.fill(); }
    }
  }
  // THE WHALE MOMENTS (Jaime: "a giant whale swimming in the background, possibly a pod of whales"). Scripted by where
  // you are on the lap, so they always happen and always last: in the kelp forest a humpback mother and her calf (and
  // two more of the pod behind) come out of the far blue, small and bluish, growing as they near, and glide right over
  // the glass, so big they fill the sky, slowing to keep pace above you before they sail off over the top. Up the long
  // ramp a second pod swims slowly across the view, side on, big and clear. Drawn in the far blue (behind the glass,
  // the reef and the kelp), with a parallax true to how near each one is.
  // whale: [lag (part of the pass), from x, to x (screen widths from the middle, at the far start), height, size, calf?]
  // the pass over the kelp: [lag, x far, x near (screen widths from the middle), y near (screen heights), size, calf?]
  const POD_A = [[0, 0.1, 0.02, 0.3, 1, 0], [0.05, 0.18, 0.24, 0.45, 0.46, 1], [0.26, -0.18, -0.24, 0.24, 0.85, 0], [0.34, 0.24, 0.3, 0.36, 0.5, 1]];
  const POD_B = [[0, 0.23, 0.33, 0], [0.05, 0.33, 0.15, 1], [0.22, 0.17, 0.27, 0], [0.3, 0.3, 0.12, 1]];   // [lag, y (screen heights), size (screen widths), calf]
  let PASS = [];
  const sm = (q) => q * q * (3 - 2 * q);
  function heroOn() {   // 1 while a whale moment is on (eased at its ends), else 0
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return 0;
    const zi = mod(me.z / TR.SEG, TR.N); let v = 0;
    for (const P of PASS) { const p = (zi - P.a) / P.len; v = Math.max(v, clamp(Math.min(p + 0.15, 1.1 - p) / 0.12, 0, 1)); }
    return v;
  }
  function heroWhales(g, W, H, horizon, skyX, t, a0) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || !PASS.length) return;
    const zi = mod(me.z / TR.SEG, TR.N), m = friend("whale"), fm = farFriend("whale", 0); if (!m) return;
    for (const P of PASS) {
      const p = (zi - P.a) / P.len; if (p < -0.05 || p > 1.05) continue;
      if (P.kind === "over") for (const [lag, x0, x1, y1, s, calf] of POD_A) {
        const q = (p - lag) / (1 - 0.34); if (q <= 0 || q > 1.2) continue;
        // coming out of the far blue (small, bluish, just over the far reef), growing as they near, slowing to glide
        // along above you, big, then sailing off over the top
        const e = 1 - (1 - Math.min(q, 1)) ** 2.4, d = lerp(1, 0.2, e), out = Math.max(0, q - 0.86) / 0.34;
        const w = W * 0.105 * s / d, par = Math.min(0.25, 0.025 / d);
        const x = W * (0.5 + lerp(x0, x1, sm(e))) - out * W * 0.25 - skyX * par + Math.sin(t * 0.3 + lag * 9) * W * 0.01 * e;
        const y = Math.min(horizon + 6 - w * 0.2, lerp(horizon - H * 0.3, H * y1, sm(e)) + Math.sin(t * 0.5 + lag * 7) * H * 0.012 * e) - out * out * H * 0.9;   // never down over the road
        if (x + w < -20 || x - w > W + 20 || y + w * 0.45 < -10) continue;
        const a = a0 * clamp(q / 0.12, 0, 1), far = clamp((d - 0.3) / 0.7, 0, 1) * 0.85;
        whaleAt(g, m, fm, x, y, w, -1, Math.sin(t * 0.45 + lag * 5) * 0.035 - (calf ? 0.06 : 0.03) - out * 0.15, a, far, t + lag * 3, !calf);
      } else for (const [lag, yk, s, calf] of POD_B) {   // across the view, side on, swimming right, rising a little
        const q = (p - lag) / (1 - 0.3); if (q < 0 || q > 1) continue;
        const w = W * s, x = lerp(-0.3, 1.3, q) * W - skyX * 0.08, y = H * yk - q * H * 0.06 + Math.sin(t * 0.5 + lag * 7) * H * 0.012;
        const a = a0 * clamp(Math.min(q, 1 - q) / 0.05, 0, 1);
        whaleAt(g, m, fm, x, y, w, 1, Math.sin(t * 0.45 + lag * 5) * 0.03 - 0.04, a, 0.2, t + lag * 3, !calf);
      }
    }
  }
  // one whale: her own colours, washed bluer the further she is; her tail beating slowly (a gentle squash of the body),
  // a string of bubbles from her blowhole
  function whaleAt(g, m, fm, x, y, w, dir, rot, a, far, t, puff) {
    if (a <= 0.01 || w < 4) return;
    g.save(); g.translate(x, y); g.scale(1, 1 + Math.sin(t * 1.1) * 0.018);
    swim(g, m, 0, 0, w, dir, rot, a);
    if (far > 0.02 && fm) swim(g, fm, 0, 0, w, dir, rot, a * far);
    g.restore();
    if (puff && BUB) bubbles(g, x - dir * w * 0.12, y - w * 0.3, w * 0.05, t * 0.6, 0.3, 6, w * 0.5, a * (1 - far));
    overRibs(g, x - w * 0.62, y - w * 0.5, x + w * 0.62, y + w * 0.42);   // the far glass's ribs over her: she's outside
  }
  function drawHaze(g, W, H, horizon) {
    if (!sky) return;
    const u = SUB.v;
    if (u < 1) { g.globalAlpha = 1 - u; g.drawImage(sky.dhaze, -20, horizon - H * 0.04, W + 40, sky.hh); }
    if (u > 0) { g.globalAlpha = u; g.drawImage(sky.haze, -20, horizon - H * 0.06, W + 40, sky.hh * 1.3); }
    g.globalAlpha = 1;
  }

  // ---------- the road ----------
  // the water fog: everything under the sea takes on the water's blue with distance ([alt colour][distance step])
  const FOG = [hex("#3fb0d4"), hex("#2a80b8")];
  const CAMD = 1 / Math.tan(50 * Math.PI / 180);
  const distStep = (scale) => clamp(Math.floor((CAMD / Math.max(1e-6, scale) - 1200) / 3400), 0, 9);
  const fogSet = (cols) => { const out = []; for (let a = 0; a < 2; a++) { out.push([]); for (let d = 0; d < 10; d++) out[a].push(cols.map((c) => rgb(mix(hex(c), FOG[a], Math.min(0.85, d / 9 * 0.9))))); } return out; };
  const SEABED = fogSet(["#ecdca8", "#e3d29c"]), FLOOR = fogSet(["#8fd6cf", "#86cec7"]), DFLOOR = fogSet(["#f2e8cc", "#eadfc0"]), TROAD = fogSet(["#d2dde0", "#c8d4d8"]),
    TKERB = fogSet(["#ff8a7a", "#fffaf3"]), SILL = fogSet(["#e8f8f8", "#bfe0e4"]), TPAINT = fogSet(["#fffaf3", "#fffaf3"]), DAPPLE = fogSet(["#f6f0c8", "#b8d8dc"]), INLAY = fogSet([GOLD, GOLDD]),
    GROUT = fogSet(["#66aea6", "#60a8a0"]), MOSSG = fogSet(["#7fb46e", "#9fcb78"]), RIPPLE = fogSet(["#d8c48e", "#f8ecc4"]),
    MTILE = fogSet(["#d4eee8", "#eeeedc", "#c6e6ea", "#e0e0ee"]), MJOINT = fogSet(["#8cb49c", "#8fbf7a"]), INSET = fogSet([CORALL, CREAM]), ROSE = fogSet(["#ffb8a8", "#f4a898"]), DTILE = fogSet(["#cdeee4", "#c4e8dd"]);
  const DRINGS = [6.7, 5.6, 4.7, 3.6, 2.4];
  const PSAND = ["#f6e2b0", "#f0daa4"], PAVE = ["#f3e6cc", "#ecdcbe"], ROAD = ["#dcd2c8", "#d3c8bd"], KERB = ["#ff8a7a", "#fffaf3"], PAINT = "#fffaf3",
    SEA = ["#3fb5d8", "#38acd0"], FOAM = "#e6fbf8", VERGE = "#f2a6a0";
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath();
    g.fill();
  }
  function strip(g, x1, y1, w1, x2, y2, w2, a, b, col) { poly(g, x1 + w1 * a, y1, x1 + w1 * b, y1, x2 + w2 * b, y2, x2 + w2 * a, y2, col); }
  // THE DOME HALL'S MOSAIC ROAD (round 2, Jaime's fancy roads): sea-glass tiles in four soft colours, every row shifted
  // half a tile, green algae and moss in the joints, a tuft of moss here and there where the joints meet
  function mosaic(g, i, a, d, x1, y1, w1, x2, y2, w2) {
    const hgt = y1 - y2;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, MTILE[a][d][i % 2 ? 1 : 0]);
    if (d >= 5 || hgt < 0.9) return;
    const tw = 1 / 6, off = i % 2 ? tw / 2 : 0;
    const q = (u0, u1) => { g.moveTo(x1 + w1 * u0, y1); g.lineTo(x1 + w1 * u1, y1); g.lineTo(x2 + w2 * u1, y2); g.lineTo(x2 + w2 * u0, y2); g.closePath(); };
    if (d < 3) for (let c = 2; c < 4; c++) {   // a few tiles in the other two colours (one fill per colour)
      g.beginPath(); let any = false;
      for (let u = -1 - off, n = 0; u < 1; u += tw, n++) if ((i * 7 + n * 13) % 9 === c) { q(Math.max(-1, u), Math.min(1, u + tw)); any = true; }
      if (any) { g.fillStyle = MTILE[a][d][c]; g.fill(); }
    }
    const jw = Math.max(0.012, 0.7 / Math.max(1, w1)), jh = Math.max(0.7, hgt * 0.14);
    g.beginPath(); g.moveTo(x1 - w1, y1); g.lineTo(x1 + w1, y1); g.lineTo(x1 + w1, y1 - jh); g.lineTo(x1 - w1, y1 - jh); g.closePath();
    if (hgt > 1.6) for (let u = -1 - off + tw; u < 1; u += tw) if (u > -1) q(u - jw, u + jw);
    g.fillStyle = MJOINT[a][d][0]; g.fill();
    if (d < 2 && hgt > 3) {   // tufts of moss where the joints meet
      g.beginPath(); let any = false;
      for (let u = -1 - off + tw, n = 0; u < 1; u += tw, n++) if (u > -1 && (i * 5 + n * 3) % 7 === 0) { const mw = jw * 3.2; g.moveTo(x1 + w1 * (u - mw), y1); g.lineTo(x1 + w1 * (u + mw), y1); g.lineTo(x1 + w1 * (u + mw * 0.5), y1 - jh * 2.2); g.lineTo(x1 + w1 * (u - mw * 0.5), y1 - jh * 2.2); g.closePath(); any = true; }
      if (any) { g.fillStyle = MOSSG[a][d][1]; g.fill(); }
    }
  }
  function band(g, x1, y1, w1, x2, y2, w2, side, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 + side * w1 * a, y1); g.lineTo(x1 + side * w1 * b, y1); g.lineTo(x2 + side * w2 * b, y2); g.lineTo(x2 + side * w2 * a, y2); g.closePath(); g.fill();
  }
  const TW = 2.55;   // the glass's half-width at its foot (road half-widths)
  let padAt = new Map();
  function segment(g, s, p1, p2, W, START) {
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, i = s.i, z = s.zone, k5 = Math.floor(i / 5) % 2;
    const o = Math.max(0.6 / Math.max(1, w1), 0.014);
    if (s.tube) {
      const d = distStep(p1.scale), a = s.alt > 0.5 ? 1 : 0, gw = TW * s.domeR;
      g.fillStyle = SEABED[a][d][k5]; g.fillRect(0, y2, W, y1 - y2);
      if (d < 3 && i % 2 === 0 && y1 - y2 >= 1) for (let k = 0; k < 2; k++) {   // ripples in the sand beyond the glass
        const u = gw + 0.5 + k * 1.1 + 0.3 * Math.sin(i * 0.19 + k * 1.7); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.1, RIPPLE[a][d][(i >> 1) % 2]);
      }
      if (y1 - y2 < 3) {   // far off (a sliver of a piece): just the floor (its pale edge is the glass's foot) and the road
        const fl = (z === "dome" ? DFLOOR : FLOOR)[a][d][k5], e = gw + 0.07;
        poly(g, x1 - w1 * e, y1, x1 + w1 * e, y1, x2 + w2 * e, y2, x2 - w2 * e, y2, SILL[a][d][k5]);
        poly(g, x1 - w1 * gw, y1, x1 + w1 * gw, y1, x2 + w2 * gw, y2, x2 - w2 * gw, y2, fl);
        poly(g, x1 - w1 * 1.08, y1, x1 + w1 * 1.08, y1, x2 + w2 * 1.08, y2, x2 - w2 * 1.08, y2, TROAD[a][d][Math.floor(i / 3) % 2]);
        pads(g, s, x1, y1, w1, x2, y2, w2);
        return;
      }
      if (d < 4 && mod(i, 3) === 0) {   // light dappling the sand, drifting
        const q = Math.sin(i * 0.9 + now * 1.6); if (q > 0.2) { const u = gw + 0.6 + mod(i * 0.61, 2.5); pair(g, x1, y1, w1, x2, y2, w2, u, u + 0.5 + q * 0.4, DAPPLE[a][d][0]); }
      }
      const dome = z === "dome";
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, gw, (dome ? DFLOOR : FLOOR)[a][d][k5]);
      if (d < 5 && !dome) {   // the walkway's sea-glass tiles: a joint every few pieces, a little shell or star inlaid now and then
        if (i % 4 === 0) { const jh = Math.max(0.8, (y1 - y2) * 0.22), jc = (i % 12 === 0 ? MOSSG : GROUT)[a][d][0]; poly(g, x1 - w1 * gw, y1, x1 - w1 * 1.11, y1, x1 - w1 * 1.11, y1 - jh, x1 - w1 * gw, y1 - jh, jc); poly(g, x1 + w1 * 1.11, y1, x1 + w1 * gw, y1, x1 + w1 * gw, y1 - jh, x1 + w1 * 1.11, y1 - jh, jc); }
        if (i % 5 === 2 && y1 - y2 > 1.5) { const u = 1.3 + mod(i * 0.618, 1) * (gw - 1.6); band(g, x1, y1, w1, x2, y2, w2, (i % 2) * 2 - 1, u, u + 0.16, INSET[a][d][(i >> 1) % 2]); }
      }
      if (dome && s.du != null) {   // the gold rings inlaid in the dome hall's floor
        const dz = s.du * (TR.DOME.len * TR.SEG / 1300) / 2;
        // the hall's floor is a great round mosaic: rings of cream and sea-glass tiles, gold lines between them
        for (let k = 0; k < DRINGS.length; k++) { const R = DRINGS[k]; if (Math.abs(dz) < R) { const xr = Math.sqrt(R * R - dz * dz); if (xr > 1.15) pair(g, x1, y1, w1, x2, y2, w2, 1.11, Math.min(gw, xr), (k % 2 ? DFLOOR : DTILE)[a][d][k5]); } }
        for (const [R, hw, col] of [[6.3, 0.08, INLAY], [5.6, 0.1, INLAY], [5.15, 0.18, ROSE], [4.7, 0.1, INLAY], [3.6, 0.07, INLAY], [2.4, 0.06, INLAY]]) { if (Math.abs(dz) < R) { const xr = Math.sqrt(R * R - dz * dz); if (xr > 1.2 && xr < gw) pair(g, x1, y1, w1, x2, y2, w2, xr - hw, xr + hw, col[a][d][0]); } }
      }
      if (d < 5 && !dome) { const q = Math.sin(i * 0.53 - now * 1.2); if (q > 0.55) pair(g, x1, y1, w1, x2, y2, w2, 1.3 + mod(i * 0.37, 0.8), 1.5 + mod(i * 0.37, 0.8), DAPPLE[a][d][1]); }
      pair(g, x1, y1, w1, x2, y2, w2, gw - 0.05, gw + 0.07, SILL[a][d][k5]);
      pair(g, x1, y1, w1, x2, y2, w2, gw + 0.07, gw + 0.07 + o * 1.4, O);
      pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, TKERB[a][d][Math.floor(i / 2) % 2]);
      pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
      if (dome) mosaic(g, i, a, d, x1, y1, w1, x2, y2, w2);
      else poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, TROAD[a][d][Math.floor(i / 3) % 2]);
      if (d < 3) { const q = Math.sin(i * 0.77 + now * 2.1); if (q > 0.5) pair(g, x1, y1, w1, x2, y2, w2, 0.2 + mod(i * 0.29, 0.5), 0.36 + mod(i * 0.29, 0.5), "rgba(255,255,240,.18)"); }
      if (!dome) {
        pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, TPAINT[a][d][0]);
        if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, TPAINT[a][d][0]);
      }
      pads(g, s, x1, y1, w1, x2, y2, w2);
      return;
    }
    // up in the sunshine: the promenade's paving on the right, the beach and the sea on the left
    const gate = z === "gate";
    g.fillStyle = gate ? PAVE[k5] : PSAND[k5]; g.fillRect(0, y2, W, y1 - y2);
    if (!gate) {
      const far = (x1 + 20) / Math.max(1, w1) + 2, L = 3.3 + Math.sin(i * 0.05) * 0.4;
      if (L < far) {
        band(g, x1, y1, w1, x2, y2, w2, -1, L, Math.max(L + 0.1, far + 4), SEA[Math.floor(i / 4 + now * 1.4) % 2]);
        const lap = 0.08 + 0.06 * Math.sin(i * 0.35 + now * 2.2);
        band(g, x1, y1, w1, x2, y2, w2, -1, L - lap * 0.5, L + lap, FOAM);
        if (i % 4 === 0) band(g, x1, y1, w1, x2, y2, w2, -1, L + 1.2 + (i % 3) * 0.8, L + 1.5 + (i % 3) * 0.8, "rgba(255,255,255,.35)");
      }
      band(g, x1, y1, w1, x2, y2, w2, 1, 1.18, 5, PAVE[k5]);
      if (i % 4 === 0) band(g, x1, y1, w1, x2, y2, w2, 1, 1.18, 5, "rgba(200,170,130,.18)");
    }
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.18, VERGE);
    pair(g, x1, y1, w1, x2, y2, w2, 1, 1.11, KERB[Math.floor(i / 2) % 2]);
    pair(g, x1, y1, w1, x2, y2, w2, 1.11, 1.11 + o, O);
    const startLine = i === START || i === START + 1;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, startLine ? PAINT : ROAD[Math.floor(i / 3) % 2]);
    if (startLine) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    pair(g, x1, y1, w1, x2, y2, w2, 0.9, 0.93, PAINT);
    if (Math.floor(i / 3) % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 2 / 3 - 0.025, 2 / 3 + 0.025, PAINT);
    window.SCENE.marks(g, i, x1, y1, w1, x2, y2, w2);
    pads(g, s, x1, y1, w1, x2, y2, w2);
  }
  // the boost pads: a sea-glass pad, chevrons lighting up one after another
  const PADC = [GOLD, AQUAL, PINK, CREAM];
  function pads(g, s, x1, y1, w1, x2, y2, w2) {
    const list = padAt.get(s.i); if (!list) return;
    for (const { p, k } of list) {
      const P = (pc, off) => [lerp(x1, x2, pc) + (p.x + off) * lerp(w1, w2, pc), lerp(y1, y2, pc)];
      const q = (pa, pb, xa, xb, col) => { const a = P(pa, xa), b = P(pa, xb), c = P(pb, xb), d = P(pb, xa); poly(g, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], col); };
      const hw = 0.26, e = Math.max(0.012, 0.9 / Math.max(1, w1));
      q(0, 1, -hw - e, hw + e, O);
      q(k === 0 ? 0.06 : 0, k === p.len - 1 ? 0.94 : 1, -hw, hw, "#1f9fb8");
      const lit = Math.floor(now * 9) % p.len === k;
      g.fillStyle = lit ? "#fffbe6" : PADC[k % 4]; g.beginPath();
      [[-0.17, 0.12], [0, 0.55], [0.17, 0.12], [0.17, 0.42], [0, 0.88], [-0.17, 0.42]].forEach(([u, v], n) => { const pt = P(v, u); n ? g.lineTo(pt[0], pt[1]) : g.moveTo(pt[0], pt[1]); }); g.closePath(); g.fill();
    }
  }

  // ---------- THE GLASS: rings drawn from the sprite pass, far to near ----------
  // Each ring is the band of glass between this cross-section and the last one drawn (further off): a faint sea-glass
  // tint, deepening into the blue with distance; a soft reflection running along the glass on each side and over the
  // top; every few rings a pale frame rib with little blue lamps at its feet. In the dome the ribs are gold and the
  // glass's meridians show as gold lines curving up over it.
  const SH = 900, CROWN = 3400, NA = 14;   // the shoulder (world) and the crown (world) of the arch, its points
  const PTS = NA + 3;
  const bufA = new Float32Array(PTS * 2), bufB = new Float32Array(PTS * 2);
  let farBuf = bufA, nearBuf = bufB, have = false, ringT = -1, lastR = 1;
  function arch(buf, cx, sy, w1, vk, r) {
    const hw = TW * w1 * r, sh = SH * vk, cr = (CROWN * r - SH) * vk;
    let n = 0; buf[n++] = cx - hw; buf[n++] = sy; buf[n++] = cx - hw; buf[n++] = sy - sh;
    for (let k = 1; k < NA; k++) { const a = Math.PI + Math.PI * k / NA; buf[n++] = cx + Math.cos(a) * hw; buf[n++] = sy - sh + Math.sin(a) * cr; }
    buf[n++] = cx + hw; buf[n++] = sy - sh; buf[n++] = cx + hw; buf[n++] = sy;
    return { hw, sh, cr };
  }
  function archPath(g, buf, rev, st) {   // st 2: every other point (far off, small: it still looks round, half the work)
    const d = st || 1;
    if (!rev) { g.moveTo(buf[0], buf[1]); for (let k = d; k < PTS; k += d) g.lineTo(buf[k * 2], buf[k * 2 + 1]); }
    else for (let k = PTS - 1; k >= 0; k -= d) g.lineTo(buf[k * 2], buf[k * 2 + 1]);
  }
  // THE GLASS OVER THE SEA FRIENDS (Jaime: the whales must read OUTSIDE the tunnel). Every rib drawn this frame is kept
  // (far to near); a sea friend drawn later (so nearer, or a whale moment) has the ribs that cross it stroked again over
  // it, so the glass's frame always shows over a friend swimming outside it, never under it.
  const RIBP = [], RIBS = []; let ribN = 0;
  for (let k = 0; k < 90; k++) RIBP.push({ pts: new Float32Array(PTS * 2), x0: 0, y0: 0, x1: 0, y1: 0, full: 0, ow: 0, ic: "", iw: 0, clip: 0, st: 1 });
  function keepRib(full, ow, ic, iw, clip, st) {
    if (ribN >= RIBP.length) return;
    const R = RIBP[ribN++], p = R.pts; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < PTS * 2; k += 2) { const x = nearBuf[k], y = nearBuf[k + 1]; p[k] = x; p[k + 1] = y; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    R.x0 = x0 - ow; R.y0 = y0 - ow; R.x1 = x1 + ow; R.y1 = y1 + ow; R.full = full; R.ow = ow; R.ic = ic; R.iw = iw; R.clip = clip == null ? 1e9 : clip; R.st = st;
    RIBS.push(R);
  }
  function overRibs(g, x0, y0, x1, y1) {   // stroke the kept ribs again inside this box (a friend just drawn there)
    if (!RIBS.length || x1 - x0 < 14 || x1 < 0 || x0 > g.canvas.width / DPRn) return;   // (a tiny far friend: the far glass is a haze there anyway)
    let on = false;
    for (const R of RIBS) {
      if (R.x1 < x0 || R.x0 > x1 || R.y1 < y0 || R.y0 > y1) continue;
      if (!on) { on = true; g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.lineJoin = "round"; g.lineCap = "round"; }
      const cut = R.clip < y1; if (cut) { g.save(); g.beginPath(); g.rect(-20, -20, 9999, R.clip + 20); g.clip(); }
      const p = R.pts; g.beginPath(); g.moveTo(p[0], p[1]); for (let k = R.st; k < PTS; k += R.st) g.lineTo(p[k * 2], p[k * 2 + 1]);
      if (R.full) { g.strokeStyle = O; g.lineWidth = R.ow; g.stroke(); }
      g.strokeStyle = R.ic; g.lineWidth = R.iw; g.stroke();
      if (cut) g.restore();
    }
    if (on) g.restore();
  }
  const GLASS = [[150, 236, 240], [120, 200, 230]], GFAR = [[62, 150, 200], [40, 110, 170]];
  function ring(g, sp, sx, sy, ww, clip, t, DPR) {
    if (t !== ringT) { ringT = t; have = false; }
    if (!sp.rib && !sp.gold && !sp.mouth && !sp.last && (ww < 30 || (ww < 120 && sp.n % 4))) return;   // further off, fewer rings (only the ribs when far): still seamless bands
    if (!sp.gold && !sp.mouth && ww < 9) return;   // very far: the haze has it
    if (clip != null && sy > clip + 1) { have = false; return; }   // its foot is behind a crest: start afresh in front of it
    const cw = g.canvas.width / DPR, chh = g.canvas.height / DPR, hz = Math.round(chh * 0.42);
    const w1 = ww, scale = w1 / (1300 * cw / 2), vk = scale * (chh - hz), r = sp.r || 1;
    const sz = arch(nearBuf, sx, sy, w1, vk, r);
    const f = clamp((CAMD / Math.max(1e-6, scale) - 1500) / 30000, 0, 1), a = SUB.d > 0.5 ? 1 : 0;
    const clipIt = clip < sy - 1;
    if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    if (have && sy - sz.sh - sz.cr < chh + 50) {
      const c = mix(GLASS[a], GFAR[a], f), st = w1 < 70 ? 2 : 1;
      g.beginPath(); archPath(g, nearBuf, false, st); archPath(g, farBuf, true, st); g.closePath();
      g.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.1 + f * 0.42})`; g.fill();
      // the reflections along the glass (and in the dome, the gold meridians)
      const lw = Math.max(0.8, w1 * 0.045);
      if (w1 > 22) {
      g.beginPath();
      for (const k of r > 1.2 || lastR > 1.2 ? [3, 5, 7, 9, 11] : [3, 6, 11]) { g.moveTo(farBuf[k * 2], farBuf[k * 2 + 1]); g.lineTo(nearBuf[k * 2], nearBuf[k * 2 + 1]); }
      const nf = clamp(160 / w1, 0.2, 1);   // the nearest rings' streaks fade, so they don't slash across the view
      if (r > 1.2 || lastR > 1.2) { g.strokeStyle = `rgba(255,214,110,${(0.75 - f * 0.4) * Math.max(0.5, nf)})`; g.lineWidth = lw * 1.1; }
      else { g.strokeStyle = `rgba(240,255,255,${(0.5 - f * 0.3) * nf})`; g.lineWidth = lw; }
      g.stroke();
      }
      const big = sp.gold || sp.mouth || sp.last;
      // a frame rib: brown outline, pale metal (or gold in the dome). Far off and thin, one stroke of the two blended
      // (they'd be a pixel or so each anyway), and only every other rib when very far: the glass still reads as ribbed.
      if ((sp.rib || big) && (big || r > 1.2 || w1 > 9 || sp.n % 12 === 0)) {
        g.beginPath(); archPath(g, nearBuf, false, w1 < 70 ? 2 : 1);
        if (!big && r <= 1.2 && w1 < 16) { g.strokeStyle = f > 0.5 ? "#8fa8b0" : "#b9c8c4"; g.lineWidth = 1.3; g.stroke(); keepRib(0, 0, g.strokeStyle, 1.3, clip, w1 < 70 ? 2 : 1); }
        else {
          const ow = Math.max(1.2, w1 * (big ? 0.14 : 0.075)), ic = big || r > 1.2 ? GOLD : (f > 0.5 ? "#b8dce4" : "#eaf8f8"), iw = Math.max(0.7, w1 * (big ? 0.09 : 0.042));
          g.strokeStyle = O; g.lineWidth = ow; g.stroke();
          g.strokeStyle = ic; g.lineWidth = iw; g.stroke();
          keepRib(1, ow, ic, iw, clip, w1 < 70 ? 2 : 1);
        }
        if (w1 > 26) for (const k of [1, PTS - 2]) {   // little blue lamps at the rib's shoulders (a baked glow)
          const lx = nearBuf[k * 2], ly = nearBuf[k * 2 + 1], ls = w1 * 0.09;
          g.drawImage(LAMPG, lx - ls * 2.2, ly - ls * 2.2, ls * 4.4, ls * 4.4);
        }
        if (big && w1 > 4) { const rd = Math.max(1, w1 * 0.05); g.beginPath(); for (let k = 2; k < PTS - 2; k += 2) { g.moveTo(nearBuf[k * 2] + rd, nearBuf[k * 2 + 1]); g.arc(nearBuf[k * 2], nearBuf[k * 2 + 1], rd, 0, TAU); } g.fillStyle = CREAM; g.fill(); }
      }
    }
    if (clipIt) g.restore();
    const tmp = farBuf; farBuf = nearBuf; nearBuf = tmp; have = true; lastR = r;
  }

  // ---------- moving things (returns true if it drew the sprite itself) ----------
  function ahead(sp) {
    const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR || sp.seg == null) return 999;
    const d = mod(sp.seg - TR.at(me.z).i, TR.N); return d > TR.N / 2 ? d - TR.N : d;
  }
  const nearFade = (sp, d0, d1) => clamp((ahead(sp) - d0) / (d1 - d0), 0, 1);
  const bigFade = (sp, d0, d1) => Math.min(KIT().fade(sp), nearFade(sp, d0, d1));
  // how many pixels one world unit of height is, for a sprite drawn at width ww (its world width WW[kind])
  function vScale(g, ww, kind) { const cw = g.canvas.width / DPRn, chh = g.canvas.height / DPRn; return ww / WW[kind] * (chh * 0.58) / (cw / 2); }
  let BUB = null, GLOW = null, LAMPG = null, FLOODB = null; const GLOWS = [];
  function bubbles(g, x, y, s, t, ph, n, rise, a) {   // a little stream of bubbles rising and wobbling
    for (let j = 0; j < n; j++) {
      const q = mod(t * 0.5 + j / n + ph, 1), r = s * (0.25 + (j % 3) * 0.15) * (0.6 + q * 0.6);
      g.globalAlpha = (a == null ? 1 : a) * (q < 0.85 ? 1 : (1 - q) / 0.15);
      g.drawImage(BUB, x + Math.sin(q * 9 + j * 2 + ph) * s * 0.5 - r, y - q * rise - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
  }
  // Seen from the promenade, the aquarium's front hides the deep beyond it (its doorway is painted with the tunnel's
  // blue): until you're close enough for the front to fade, nothing of the deep shows round its sides, then it fades in.
  let veil = 0, AQSEG = -1;
  // (r3-d3: the audit's "cards side by side": these rows of face-on pictures are laid along the road as one wall each)
  const PICWALLS = [{ kinds: ["pin0", "pin1", "pin2"], W: 2300, gap: 4, inset: 900 }];
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    if (window.SCENE.kit.picWalls(g, sp, sx, sy, ww, clip, SP, DPR, PICWALLS)) return true;   // the reef wall up the spiral
    if (sp.deep && veil > 0 && sp.seg > AQSEG && sp.seg < AQSEG + 600) {
      if (veil >= 0.999) return true;
      const a0 = g.globalAlpha; g.globalAlpha = a0 * (1 - veil);
      if (!special0(g, sp, sx, sy, ww, clip, t, draw, SP, DPR)) draw(SP[sp.kind], sx, sy, ww, clip);
      g.globalAlpha = a0; return true;
    }
    return special0(g, sp, sx, sy, ww, clip, t, draw, SP, DPR);
  }
  function special0(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind;
    DPRn = DPR;
    if (k === "ring") {
      // the whale moments go in just before the glass about half a second ahead: so only the nearest glass is over them
      // (the far glass's deeper tint would wash them out), and they're over the far reef and the far kelp
      if (!HERO.done && PASS.length && ahead(sp) <= 26) { HERO.done = true; if (SUB.v > 0.99) heroWhales(g, HERO.W, HERO.H, HERO.hz, HERO.sx, t, 1); }   // only while fully under the sea: never a see-through whale
      ring(g, sp, sx, sy, ww, clip, t, DPR); return true;
    }
    if (k === "aquarium") {   // the grand front: its clock, its flags, bubbles rising in the doorway
      const a = bigFade(sp, 1, 7); if (a <= 0) return true;
      const h = ww * AQ.h / AQ.w, top = sy - h, u = ww / AQ.w;
      g.globalAlpha = a; draw(SP.aqfront, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      KIT().clock(g, SP.sclk, sx + (AQ.clock[0] - AQ.w / 2) * u, top + AQ.clock[1] * u, AQ.clock[2] * u);
      for (const [fx, fy] of AQ.flags) KIT().penAt(g, SP.spen, Math.floor(t * 6 + fx), sx + (fx - AQ.w / 2) * u, top + fy * u, u * 1.6);
      if (ww > 40) bubbles(g, sx - 200 * u, sy - 40 * u, 40 * u, t, 0.1, 6, 500 * u, a);
      if (ww > 40) bubbles(g, sx + 240 * u, sy - 60 * u, 34 * u, t, 0.6, 5, 460 * u, a);
      if (cl) g.restore();
      g.globalAlpha = 1;
      return true;
    }
    if (k === "sundoor") { const a = bigFade(sp, 2, 9); if (a <= 0) return true; g.globalAlpha = a; draw(SP.sundoor, sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    if (k === "palm0" || k === "palm1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t, sp.ph || 0, 0.04, draw); return true; }
    if (k === "kelp0" || k === "kelp1" || k === "kelp2") { KIT().sway(g, SP[k], sx, sy, ww, clip, t * 0.7, sp.ph || 0, 0.09, draw); return true; }
    if (k === "fan0" || k === "fan1") { KIT().sway(g, SP[k], sx, sy, ww, clip, t * 0.8, sp.ph || 0, 0.06, draw); return true; }
    if (k === "sbunt") { const a = nearFade(sp, 1, 8); if (a <= 0) return true; g.globalAlpha = a; draw(SP["sbunt_" + mod(Math.floor(t * 5 + sp.ph), 3)], sx, sy, ww, clip); g.globalAlpha = 1; return true; }
    if (k === "flagp") { draw(SP["sflag_" + mod(Math.floor(t * 6 + sp.ph), 3)], sx, sy, ww, clip); return true; }
    if (k === "fountain") {   // the turtle fountain: a jet of water arcing up and splashing into the basin
      draw(SP.fountain, sx, sy, ww, clip);
      const h = ww * FT.h / FT.w, u = ww / FT.w; if (ww < 10 || sy - h > clip) return true;
      const cl = KIT().clipTo(g, clip), ox = sx + (FT.spout[0] - FT.w / 2) * u, oy = sy - h + FT.spout[1] * u;
      g.strokeStyle = "rgba(190,240,255,.85)"; g.lineWidth = Math.max(1, 14 * u); g.lineCap = "round";
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(ox + sd * 120 * u, oy - (220 + Math.sin(t * 3) * 20) * u, ox + sd * 220 * u, oy + 330 * u); g.stroke(); }
      for (let j = 0; j < 8; j++) { const q = mod(t * 1.3 + j / 8, 1), sd = j % 2 ? 1 : -1; circ(g, ox + sd * q * 220 * u, oy - Math.sin(q * Math.PI) * 220 * u + q * q * 330 * u * 0.6, 9 * u); g.fillStyle = "rgba(230,250,255,.9)"; g.fill(); }
      if (cl) g.restore();
      return true;
    }
    if (k === "lamp") {   // its lamp glowing softly
      draw(SP.slamp, sx, sy, ww, clip);
      const h = ww * 520 / 120; if (ww > 6 && sy - h < clip) { const q = 0.5 + 0.5 * Math.sin(t * 2 + sp.ph); g.fillStyle = `rgba(255,240,170,${0.18 + q * 0.12})`; g.beginPath(); g.arc(sx, sy - h * (58 / 520), ww * 0.4, 0, TAU); g.fill(); }
      return true;
    }
    if (k === "s_plamp") {   // the dome's pearl lamps: the pearl glowing, breathing softly
      draw(SP.s_plamp, sx, sy, ww, clip);
      const u = ww / PL.w, h = ww * PL.h / PL.w, py = sy - h + PL.pearl[1] * u; if (ww < 5 || py > clip) return true;
      const q = 0.6 + 0.4 * Math.sin(t * 1.8 + sp.ph), r = PL.pearl[2] * u * (3.4 + q * 0.8);
      g.globalAlpha = 0.55 + 0.35 * q; g.drawImage(LAMPG, sx - r, py - r, r * 2, r * 2); g.globalAlpha = 1;
      return true;
    }
    if (k === "s_jellies") {   // a little bloom of jellyfish drifting up past the glass, pulsing as they swim
      const L = sp.lift * vScale(g, ww, "s_jellies"); if (ww < 2) return true;
      const n = sp.n || 5;
      for (let j = 0; j < n; j++) {
        const q = mod(t * 0.06 + j / n + sp.ph, 1), pulse = Math.sin(t * 2.4 + j * 1.9), jw = ww * (0.7 + (j % 3) * 0.22);
        const x = sx + Math.sin(j * 2.4 + sp.ph * 6) * ww * 1.3 + Math.sin(t * 0.4 + j) * ww * 0.2, y = sy - L - q * ww * 3.2 + (j % 2) * ww * 0.5;
        if (y - jw > clip) continue;
        const a = clamp(Math.min(q, 1 - q) / 0.15, 0, 1); if (a <= 0.02) continue;
        const m = SP["s_jelly" + ((j + sp.v) % 3)], jh = jw * 1.4;
        g.globalAlpha = a * 0.5; g.drawImage(LAMPG, x - jw, y - jh * 0.55 - jw * 0.6, jw * 2, jw * 2);
        g.globalAlpha = a * 0.92; g.drawImage(A.pick(m, jw * DPR), x - jw / 2 * (1 - pulse * 0.06), y - jh / 2 * (1 + pulse * 0.07), jw * (1 - pulse * 0.06), jh * (1 + pulse * 0.07));
      }
      g.globalAlpha = 1;
      overRibs(g, sx - ww * 2.4, sy - L - ww * 4, sx + ww * 2.4, sy - L + ww * 1.6);
      return true;
    }
    if (k === "anem") {   // the anemone swaying, two clownfish darting in and out
      KIT().sway(g, SP.anem, sx, sy, ww, clip, t, sp.ph, 0.05, draw);
      const h = ww * 260 / 300; if (ww < 8 || sy - h > clip) return true;
      const cl = KIT().clipTo(g, clip), m = friend("clownfish");
      for (let j = 0; j < 2; j++) { const q = t * 0.9 + sp.ph + j * 3, fx = sx + Math.sin(q) * ww * 0.45, fy = sy - h * (0.7 + 0.25 * Math.sin(q * 1.7)); swim(g, m, fx, fy, ww * 0.28, Math.cos(q) > 0 ? 1 : -1, Math.sin(q * 2) * 0.15); }
      if (cl) g.restore();
      return true;
    }
    if (k === "clam") {   // the giant clam slowly opening and closing over its glowing pearl
      const a = bigFade(sp, 0, 4); if (a <= 0) return true;
      const h = ww * CL.h / CL.w, u = ww / CL.w, top = sy - h;
      g.globalAlpha = a; draw(SP.clamb, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      const open = 0.5 + 0.5 * Math.sin(t * 0.5 + 1), lid = SP.claml, lh = ww * 520 / CL.w;
      const [px0, py0, pr] = CL.pearl, pxs = sx + (px0 - CL.w / 2) * u, pys = top + py0 * u;
      const q = 0.5 + 0.5 * Math.sin(t * 2.2); g.fillStyle = `rgba(255,240,250,${0.25 + q * 0.25})`; g.beginPath(); g.arc(pxs, pys, pr * u * (1.5 + q * 0.3), 0, TAU); g.fill();
      if (SP.stw && open > 0.3) { const s = pr * u * 0.6; g.drawImage(SP.stw, pxs - pr * u * 0.5 - s / 2, pys - pr * u * 0.6 - s / 2, s, s); }
      const rimY = top + lerp(478, 336, open) * u, sq = lerp(0.32, 0.72, open);   // the lid: its rim lifting over the pearl
      g.drawImage(A.pick(lid, ww * DPR), sx - ww / 2, rimY - lh * sq * 0.97, ww, lh * sq);
      if (ww > 30) bubbles(g, sx + 120 * u, top + 380 * u, 30 * u, t, 0.3, 4, 500 * u, a);
      if (sp.puff && ww > 20) {   // the dome hall's bubbler clams: puff! a great stream of bubbles every few seconds
        const q = mod(t * 0.3 + sp.ph, 1), pw = q < 0.45 ? Math.sin(q / 0.45 * Math.PI) : 0;
        bubbles(g, pxs, pys - pr * u, 60 * u, t * 1.4, sp.ph, 9, 2600 * u, a * 0.9);
        if (pw > 0.02) { bubbles(g, pxs - 40 * u, pys - pr * u, 110 * u * (0.6 + pw), t * 2.2, sp.ph + 0.3, 14, 3600 * u * pw, a * pw); bubbles(g, pxs + 50 * u, pys - pr * u, 90 * u * (0.6 + pw), t * 2.6, sp.ph + 0.7, 10, 3000 * u * pw, a * pw); }
      }
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "chest") {   // gold glinting
      draw(SP.chest, sx, sy, ww, clip);
      const h = ww * 250 / 300, qq = Math.sin(t * 2.6 + sp.ph); if (qq > 0.5 && SP.stw && sy - h < clip && ww > 8) { const s = ww * 0.25 * (qq - 0.5) * 2; g.drawImage(SP.stw, sx - ww * 0.05 - s / 2, sy - h * 0.55 - s / 2, s, s); }
      return true;
    }
    if (k === "wreck") {   // the shipwreck: bubbles from her portholes, an octopus waving from her deck
      const a = bigFade(sp, -6, 2); if (a <= 0) return true;
      const h = ww * WK.h / WK.w, u = ww / WK.w, top = sy - h, x0 = sx - ww / 2;
      g.globalAlpha = a; draw(SP.wreck, sx, sy, ww, clip);
      const cl = KIT().clipTo(g, clip);
      if (ww > 30) WK.ports.forEach(([px0, py0], n) => bubbles(g, x0 + px0 * u, top + (py0 - 30 - (px0 - 1000) * 0.08) * u, 26 * u, t, n * 0.27, 4, 520 * u, a));
      octoAt(g, SP, x0 + WK.deck[0] * u, top + (WK.deck[1] - 20) * u, 260 * u, t, 0.4);
      if (cl) g.restore(); g.globalAlpha = 1;
      return true;
    }
    if (k === "octo") { if (sy - ww > clip) return true; const cl = KIT().clipTo(g, clip); octoAt(g, SP, sx, sy, ww, t, sp.ph); if (cl) g.restore(); return true; }
    if (k === "seahorse") {   // a seahorse bobbing up and down by the kelp
      const L = (sp.lift || 900) * vScale(g, ww, k), b = Math.sin(t * 1.4 + sp.ph) * ww * 0.25, y = sy - L + b;
      if (y > clip || ww < 2) return true;
      g.save(); g.translate(sx, y); g.rotate(Math.sin(t * 1.1 + sp.ph) * 0.12); draw(SP.seahorse, 0, ww * 0.8, ww, null); g.restore();
      return true;
    }
    if (k === "school") {   // a little school of fish swirling round a spot
      const L = sp.lift * vScale(g, ww, k), cy = sy - L; if (cy > clip + ww * 2 || ww < 1) return true;
      const m = friend(FISHES[sp.c % 5]), n = sp.n || 8, R = ww * 1.4;
      for (let j = 0; j < n; j++) {
        const a = t * 0.7 + sp.ph + j * TAU / n, fx = sx + Math.cos(a) * R, fy = cy + Math.sin(a) * R * 0.35 + Math.sin(t * 2 + j) * ww * 0.08;
        if (fy > clip) continue;
        swim(g, m, fx, fy, ww * (0.8 + (j % 3) * 0.15), -Math.sin(a) > 0 ? 1 : -1, 0);
      }
      return true;
    }
    if (k === "turtle") {   // a sea turtle gliding over the glass, now this way, now that, flippers stroking
      const L = sp.lift * vScale(g, ww, k), b = Math.sin(t * 0.8 + sp.ph) * ww * 0.06, y = sy - L + b;
      if (ww < 2 || y - ww > clip) return true;
      const dx = Math.sin(t * 0.18 + sp.ph) * ww * 1.3, dir = Math.cos(t * 0.18 + sp.ph) > 0 ? 1 : -1;
      const m = friend("turtle"), stroke = 1 + Math.sin(t * 1.8 + sp.ph) * 0.04;
      g.save(); g.translate(sx + dx, y); g.scale(1, stroke); swim(g, m, 0, 0, ww, dir, Math.sin(t * 0.9 + sp.ph) * 0.06); g.restore();
      overRibs(g, sx + dx - ww * 0.6, y - ww * 0.45, sx + dx + ww * 0.6, y + ww * 0.45);
      return true;
    }
    if (k === "manta") {   // a manta ray sweeping past, slow wingbeats
      const L = sp.lift * vScale(g, ww, k), y = sy - L + Math.sin(t * 0.7 + sp.ph) * ww * 0.08, dx = Math.sin(t * 0.25 + sp.ph) * ww * 0.6;
      if (ww < 2 || y - ww > clip) return true;
      const f = Math.floor(t * 1.8 + sp.ph) % 4, m = SP["manta" + [0, 1, 2, 1][f]], h = ww * 280 / 520;
      g.drawImage(A.pick(m, ww * DPR), sx + dx - ww / 2, y - h / 2, ww, h);
      overRibs(g, sx + dx - ww / 2, y - h / 2, sx + dx + ww / 2, y + h / 2);
      return true;
    }
    if (k === "wshark") {   // a whale shark cruising slowly by (spotted, gentle, mouth closed in a smile)
      const L = sp.lift * vScale(g, ww, k), y = sy - L + Math.sin(t * 0.5 + sp.ph) * ww * 0.03;
      if (ww < 3 || y - ww > clip) return true;
      const a = bigFade(sp, -8, 2); if (a <= 0) return true;
      const wx = sx + Math.sin(t * 0.1 + sp.ph) * ww * 0.2;
      swim(g, friend("whaleshark"), wx, y, ww, sp.x > 0 ? -1 : 1, Math.sin(t * 0.6 + sp.ph) * 0.03, a);
      overRibs(g, wx - ww * 0.55, y - ww * 0.42, wx + ww * 0.55, y + ww * 0.42);
      return true;
    }
    if (k === "dolphins") {   // three dolphins playing: diving and rising one after another
      const L = sp.lift * vScale(g, ww, k); if (ww < 2) return true;
      for (let j = 0; j < 3; j++) {
        const q = t * 1.1 + sp.ph + j * 1.1, dx = Math.sin(t * 0.3 + sp.ph) * ww * 2 + j * ww * 0.9 - ww, dy = Math.sin(q) * ww * 0.35;
        const y = sy - L + dy + j * ww * 0.15; if (y - ww > clip) continue;
        g.save(); g.translate(sx + dx, y); g.rotate(-Math.cos(q) * 0.35); g.scale(-1, 1); const h = ww * 200 / 360; g.drawImage(A.pick(SP.dolphin, ww * DPR), -ww / 2, -h / 2, ww, h); g.restore();
      }
      overRibs(g, sx - ww * 3.6, sy - L - ww, sx + ww * 3.6, sy - L + ww * 1.1);
      return true;
    }
    if (k === "chand") {   // the ship's-wheel chandelier, hanging on a gold chain from the dome's top, turning slowly
      const L = sp.lift * vScale(g, ww, k), y = sy - L; if (ww < 3) return true;
      g.strokeStyle = O; g.lineWidth = Math.max(1, ww * 0.02); g.beginPath(); g.moveTo(sx, y - ww * 2); g.lineTo(sx, y - ww * 0.3); g.stroke();
      g.strokeStyle = GOLD; g.lineWidth = Math.max(0.6, ww * 0.01); g.stroke();
      g.save(); g.translate(sx, y); g.scale(1, 0.42); g.rotate(t * 0.15); g.drawImage(A.pick(SP.wheel, ww * DPR), -ww / 2, -ww / 2, ww, ww); g.restore();
      for (let j = 0; j < 8; j++) { const a = t * 0.15 + j * Math.PI / 4, lx = sx + Math.cos(a) * ww * 0.47, ly = y + Math.sin(a) * ww * 0.2, q = 0.6 + 0.4 * Math.sin(t * 3 + j); g.fillStyle = `rgba(255,236,160,${0.3 * q})`; g.beginPath(); g.arc(lx, ly - ww * 0.04, ww * 0.07, 0, TAU); g.fill(); g.fillStyle = "#fff6c8"; g.beginPath(); g.arc(lx, ly - ww * 0.04, ww * 0.025, 0, TAU); g.fill(); }
      return true;
    }
    if (k === "orbit") {   // sea turtles circling round outside the dome
      const L = sp.lift * vScale(g, ww, k), a = t * 0.22 + sp.ph, depth = Math.sin(a), sc = 1 + depth * 0.25;
      if (ww < 2) return true;
      const x = sx + Math.cos(a) * ww * 4.2, y = sy - L + depth * ww * 0.35;
      g.globalAlpha = 0.65 + 0.35 * (depth * 0.5 + 0.5); swim(g, friend("turtle"), x, y, ww * sc, -Math.sin(a) < 0 ? -1 : 1, Math.cos(a) * 0.15); g.globalAlpha = 1;
      overRibs(g, x - ww * sc * 0.6, y - ww * sc * 0.45, x + ww * sc * 0.6, y + ww * sc * 0.45);
      return true;
    }
    if (k === "swirl") {   // a great spiral of fish swirling up over the dome
      const L = sp.lift * vScale(g, ww, k); if (ww < 1) return true;
      for (let j = 0; j < 26; j++) {
        const q = j / 26, a = t * 0.9 + q * TAU * 2.4, r = ww * (5.5 - q * 3.5), x = sx + Math.cos(a) * r, y = sy - L + q * ww * 3 + Math.sin(a) * r * 0.25;
        swim(g, friend(FISHES[j % 5]), x, y, ww * (0.9 + (j % 3) * 0.2), -Math.sin(a) > 0 ? 1 : -1, 0);
      }
      return true;
    }
    if (k === "s_ray") {   // a stingray gliding low over the sand, its wings rippling
      const L = (sp.lift || 200) * vScale(g, ww, k), dx = Math.sin(t * 0.16 + sp.ph) * ww * 1.6, dir = Math.cos(t * 0.16 + sp.ph) > 0 ? 1 : -1;
      const y = sy - L + Math.sin(t * 0.9 + sp.ph) * ww * 0.05; if (ww < 2 || y - ww > clip) return true;
      const m = SP["s_ray" + (sp.v || 0)], h = ww * 280 / 460, wv = 1 + Math.sin(t * 2.2 + sp.ph) * 0.08;
      const cl = KIT().clipTo(g, clip);
      g.save(); g.translate(sx + dx, y); if (dir > 0) g.scale(-1, 1); g.scale(1, wv); g.drawImage(A.pick(m, ww * DPR), -ww / 2, -h / 2, ww, h); g.restore();
      if (cl) g.restore();
      overRibs(g, sx + dx - ww * 0.55, y - h * 0.6, sx + dx + ww * 0.55, y + h * 0.6);
      return true;
    }
    if (k === "s_tower" || k === "s_statue") {   // the dome hall's coral towers and the Seahorse King: they fade as you near
      const a = nearFade(sp, 1, 6); if (a <= 0) return true;
      g.globalAlpha = a; draw(SP[k + (k === "s_tower" ? sp.v || 0 : "")], sx, sy, ww, clip); g.globalAlpha = 1;
      if (k === "s_statue" && SP.stw && ww > 20) { const h = ww * 1300 / 700, qq = Math.sin(t * 1.7 + sp.ph); if (qq > 0.3 && sy - h * 0.94 < clip) { const s2 = ww * 0.12 * (qq - 0.3); g.drawImage(SP.stw, sx - ww * 0.03 - s2 / 2, sy - h * 0.95 - s2 / 2, s2, s2); } }
      return true;
    }
    if (k === "s_grass0" || k === "s_grass1") { if (ww < 25) return false; KIT().sway(g, SP[k], sx, sy, ww, clip, t * 0.9, sp.ph || 0, 0.07, draw); return true; }
    if (k === "s_glow") {   // a glowing anemone: a soft light breathing round it, the tips twinkling
      const h = ww * 260 / 300, v = sp.v || 1, q = 0.5 + 0.5 * Math.sin(t * 1.6 + sp.ph);
      if (ww > 4 && sy - h * 0.5 < clip) { const r = ww * (0.75 + q * 0.12); g.globalAlpha = 0.5 + 0.3 * q; g.drawImage(GLOWS[v], sx - r, sy - h * 0.55 - r, r * 2, r * 2); g.globalAlpha = 1; }
      KIT().sway(g, SP["anem" + v], sx, sy, ww, clip, t, sp.ph, 0.05, draw);
      return true;
    }
    if (k === "s_flood") {   // a floodlight set into the floor: a brass rim, a bright lens, a beam up the glass
      if (ww < 1 || sy > clip + 2) return true;
      const rx = ww * 0.5, ry = Math.max(0.6, rx * 0.3), Hb = 6200 * vScale(g, ww, k) * (sp.tall || 1), bw = Hb * 0.34, sd = sp.x > 0 ? 1 : 0;
      const cl = sy + ry * 1.3 > clip && KIT().clipTo(g, clip);
      if (rx > 1.5) { g.fillStyle = O; g.beginPath(); g.ellipse(sx, sy, rx * 1.18, ry * 1.25, 0, 0, TAU); g.fill(); g.fillStyle = GOLDD; g.beginPath(); g.ellipse(sx, sy, rx, ry, 0, 0, TAU); g.fill(); }
      g.fillStyle = "#fffbe0"; g.beginPath(); g.ellipse(sx, sy, rx * 0.72, ry * 0.68, 0, 0, TAU); g.fill();
      if (cl) g.restore();
      const q = 0.8 + 0.2 * Math.sin(t * 1.3 + sp.ph);   // the beam leans a little out towards the glass (baked leaning, no transform)
      if (ww > 1.5) { g.globalAlpha = 0.62 * q; g.drawImage(FLOODB[sd], sx - bw * (sd ? 0.2 : 0.8), sy - Hb, bw, Hb); }
      if (rx > 1) { const r = rx * 2.4; g.globalAlpha = 0.6 * q; g.drawImage(LAMPG, sx - r, sy - r * 0.5, r * 2, r); }
      g.globalAlpha = 1;
      return true;
    }
    if (k === "s_stream") {   // a long ribbon of fish streaming past outside the glass, waving as it goes
      const L = sp.lift * vScale(g, ww, k), cy = sy - L; if (ww < 1 || cy - ww * 2 > clip) return true;
      const n = sp.n || 22, span = ww * 14, dir = sp.dir || 1, c0 = FISHES[sp.c % 5], c1 = FISHES[(sp.c + 2) % 5];
      for (let j = 0; j < n; j++) {
        const q = mod(t * 0.045 + j / n + sp.ph, 1), x = sx + dir * (q - 0.5) * span, y = cy + Math.sin(q * TAU * 1.6 + t * 0.8) * ww * 1.1 + ((j * 7) % 5 - 2) * ww * 0.22;
        if (y > clip) continue;
        const a = clamp(Math.min(q, 1 - q) / 0.12, 0, 1); if (a < 0.03) continue;
        swim(g, friend(j % 3 ? c0 : c1), x, y, ww * (0.85 + (j % 3) * 0.12), dir, Math.cos(q * TAU * 1.6 + t * 0.8) * 0.25, a);
      }
      return true;
    }
    return false;
  }
  function octoAt(g, SP, x, y, w, t, ph) {   // the octopus, one arm waving hello
    if (w < 2) return;
    const h = w * 280 / 320, bob = Math.sin(t * 1.3 + ph) * w * 0.03;
    g.drawImage(A.pick(SP.octo, w * DPRn), x - w / 2, y - h + bob, w, h);
    if (w < 12) return;
    const wv = Math.sin(t * 3 + ph) * 0.5, bx = x + w * 0.36, by = y - h * 0.35 + bob;
    g.lineCap = "round"; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + w * 0.2, by - w * 0.1, bx + w * (0.22 + wv * 0.08), by - w * (0.32 + wv * 0.1));
    g.strokeStyle = O; g.lineWidth = w * 0.095; g.stroke(); g.strokeStyle = "#ff8fa8"; g.lineWidth = w * 0.065; g.stroke();
  }

  // ---------- the bubble vents (js/track-sea.js): a grate on the road, fizzing; a tall column when it bursts ----------
  function obstacle(g, o, ox, oy, sc, clip, DPR, SP) {
    if (o.kind !== "vent" || !o.on) return;
    const rb = 1300 * (TR ? TR.vent.COL : 0.26) * sc; if (rb < 0.8) return;
    const [st, q] = o.st || [0, 0], cw = g.canvas.width / DPR, chh = g.canvas.height / DPR;
    const clipIt = clip < oy + rb; if (clipIt) { g.save(); g.beginPath(); g.rect(-20, -20, cw + 40, clip + 20); g.clip(); }
    // the grate: a brass ring, dark inside, bars across; glowing when it's about to go
    const glow = st === 1 ? 0.5 + 0.5 * Math.sin(q * 30) : st === 2 ? 1 : 0;
    if (glow > 0) { g.fillStyle = `rgba(160,250,255,${0.35 * glow})`; g.beginPath(); g.ellipse(ox, oy, rb * 1.6, rb * 0.42, 0, 0, TAU); g.fill(); }
    g.fillStyle = "#c99a3a"; g.beginPath(); g.ellipse(ox, oy, rb, rb * 0.26, 0, 0, TAU); g.fill(); g.lineWidth = Math.max(1, rb * 0.06); g.strokeStyle = O; g.stroke();
    g.fillStyle = "#2f6a88"; g.beginPath(); g.ellipse(ox, oy, rb * 0.78, rb * 0.19, 0, 0, TAU); g.fill();
    if (rb > 6) { g.strokeStyle = "#e0b850"; g.lineWidth = Math.max(1, rb * 0.05); g.beginPath(); for (let j = -2; j <= 2; j++) { g.moveTo(ox + j * rb * 0.28, oy - rb * 0.17); g.lineTo(ox + j * rb * 0.28, oy + rb * 0.17); } g.stroke(); }
    const pxPerWorld = sc * (chh * 0.58) / (cw / 2);   // vertical pixels per world unit here
    if (st === 2) {   // THE COLUMN: a roaring pillar of bubbles up to the glass, swelling at the start and thinning at the end
      const env = Math.min(1, q * 6) * Math.min(1, (1 - q) * 4), Hc = 3000 * pxPerWorld;
      g.fillStyle = `rgba(200,250,255,${0.28 * env})`; g.beginPath(); g.moveTo(ox - rb * 0.8, oy); g.lineTo(ox - rb * 1.15, oy - Hc); g.lineTo(ox + rb * 1.15, oy - Hc); g.lineTo(ox + rb * 0.8, oy); g.closePath(); g.fill();
      for (let j = 0; j < 26; j++) {
        const u = mod(now * 1.6 + j / 26 + o.sp, 1), r = rb * (0.12 + (j % 4) * 0.07) * (0.7 + u * 0.6);
        g.globalAlpha = env * (u < 0.9 ? 1 : (1 - u) * 10);
        g.drawImage(BUB, ox + Math.sin(u * 11 + j * 2.3) * rb * (0.5 + u * 0.5) - r, oy - u * Hc - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
    } else {   // a trickle of bubbles (a busy fizz while it glows)
      const n = st === 1 ? 7 : 3, rise = (st === 1 ? 700 : 400) * pxPerWorld;
      for (let j = 0; j < n; j++) { const u = mod(now * 0.9 + j / n + o.sp, 1), r = rb * 0.1 * (0.7 + u); g.globalAlpha = 1 - u; g.drawImage(BUB, ox + Math.sin(u * 8 + j) * rb * 0.4 - r, oy - u * rise - r, r * 2, r * 2); }
      g.globalAlpha = 1;
    }
    if (clipIt) g.restore();
  }

  // ---------- atmosphere over the view: bubbles rising (under the sea), a sparkle as you come out into the sun ----------
  let fxSeed = 17; const rand = () => { fxSeed = (fxSeed * 16807) % 2147483647; return fxSeed / 2147483647; };
  const motes = [];
  let last = 0, lastU = 1, spark = 0;
  function fx(g, o) {
    const tnow = performance.now(); let dt = last ? (tnow - last) / 1000 : 0; last = tnow; dt = Math.min(0.05, Math.max(0, dt));
    const W = o.W, H = o.H, u = SUB.v;
    if (u < 0.5 && lastU >= 0.5) spark = 1.2;   // out into the sunshine: a burst of sparkles
    lastU = u; if (spark > 0) spark -= dt;
    if (o.live) {
      while (motes.length < 26) motes.push({ x: rand() * W, y: H + rand() * H, v: 30 + rand() * 50, ph: rand() * 6, s: H * (0.006 + rand() * 0.012) });
      for (const p of motes) {
        p.ph += dt * 2; p.y -= p.v * dt; p.x += (Math.sin(p.ph) * 14 - o.curve * o.speed * 120) * dt;
        if (p.y < -10 || p.x < -20 || p.x > W + 20) { p.y = H + 10; p.x = rand() * W; }
      }
    }
    if (u > 0.02 && BUB) { g.globalAlpha = 0.7 * u; for (const p of motes) g.drawImage(BUB, p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); g.globalAlpha = 1; }
    if (spark > 0 && SPR && SPR.stw) {
      const q = spark / 1.2; g.globalAlpha = q;
      for (let k = 0; k < 14; k++) { const a = k * 0.45, r = (1 - q) * W * 0.5 + 20, s = H * 0.05 * q; g.drawImage(SPR.stw, W / 2 + Math.cos(a) * r - s / 2, H * 0.45 + Math.sin(a) * r * 0.5 - s / 2, s, s); }
      g.globalAlpha = 1;
    }
  }

  // ---------- the menu card's little picture: inside the glass tunnel, a turtle overhead ----------
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, "#9ef0ee"); gr.addColorStop(1, "#3aa4cc"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(240,255,250,.25)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(w * (0.15 + k * 0.3), 0); g.lineTo(w * (0.22 + k * 0.3), 0); g.lineTo(w * (0.35 + k * 0.3), h * 0.6); g.lineTo(w * (0.25 + k * 0.3), h * 0.6); g.fill(); }
      g.fillStyle = "#58a8c4"; g.fillRect(0, h * 0.52, w, h * 0.1);
      g.fillStyle = SEABED[0][0][0]; g.fillRect(0, h * 0.58, w, h);
      const c0 = SP.coral1[0], cw = w * 0.16; g.drawImage(c0, w * 0.02, h * 0.82 - cw * c0.height / c0.width, cw, cw * c0.height / c0.width);
      const c2 = SP.coral2[0]; g.drawImage(c2, w * 0.8, h * 0.8 - cw * c2.height / c2.width, cw, cw * c2.height / c2.width);
      const kp = SP.kelp0[0], kw = w * 0.07; g.drawImage(kp, w * 0.9, h * 0.75 - kw * kp.height / kp.width, kw, kw * kp.height / kp.width);
      g.fillStyle = "#9fc0cc"; g.beginPath(); g.moveTo(w * 0.42, h * 0.58); g.lineTo(w * 0.58, h * 0.58); g.lineTo(w, h); g.lineTo(0, h); g.fill();
      g.fillStyle = "#ff8a7a"; g.beginPath(); g.moveTo(w * 0.455, h * 0.58); g.lineTo(w * 0.545, h * 0.58); g.lineTo(w * 0.86, h); g.lineTo(w * 0.14, h); g.fill();
      g.fillStyle = "#d2dde0"; g.beginPath(); g.moveTo(w * 0.465, h * 0.58); g.lineTo(w * 0.535, h * 0.58); g.lineTo(w * 0.82, h); g.lineTo(w * 0.18, h); g.fill();
      g.lineCap = "round";
      for (let k = 0; k < 5; k++) { const s = 1 - k * 0.2, cx = w / 2, by = h * (1 - k * 0.09), rx = w * 0.5 * s, ry = h * 0.75 * s; g.beginPath(); g.ellipse(cx, by, rx, ry, 0, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 5 * s; g.stroke(); g.strokeStyle = "#eaf8f8"; g.lineWidth = 2.6 * s; g.stroke(); }
      g.globalAlpha = 0.7; const m = FAR.whale || STAND.whalefar; if (m) { const ww2 = w * 0.42; g.drawImage(m[0], w * 0.5, h * 0.05, ww2, ww2 * 0.75); } g.globalAlpha = 1;
      const tt = FRIEND.turtle || STAND.turtle; if (tt) { const tw = w * 0.26; g.save(); g.translate(w * 0.36, h * 0.2); g.scale(-1, 1); g.drawImage(tt[0], -tw / 2, -tw * 0.37, tw, tw * 0.75); g.restore(); }
    }, 2);
  }

  function setTrack(T) {
    TR = T; motes.length = 0; SUB.v = 1; SUB.d = 0.4; SUB.last = 0; spark = 0;
    if (T && T.at) { const s = T.at(T.START * T.SEG); SUB.v = s.sub; SUB.d = s.alt; }
    AQSEG = -1; for (const sg of T.segs || []) if (sg.sprites.some((q) => q.kind === "aquarium")) { AQSEG = sg.i; break; }
    padAt = new Map();
    for (const p of T.pads || []) for (let k = 0; k < p.len; k++) { const i = (p.seg + k) % T.N; (padAt.get(i) || padAt.set(i, []).get(i)).push({ p, k }); }
    const st = T.stretch || {};
    PASS = st.kelp != null ? [{ kind: "over", a: st.kelp - 120, len: 300 }, { kind: "across", a: st.rise + 8, len: 175 }] : [];
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips, K = KIT();
    for (let v = 0; v < 3; v++) {
      SP["hut" + v] = M(hut(v)); SP["planter" + v] = M(planter(v)); SP["parasol" + v] = M(parasol(v));
      SP["rock" + v] = M(rock(v)); SP["kelp" + v] = M(kelp(v)); SP["pin" + v] = M(pinPanel(v)); SP["pot" + v] = M(urn(v));
      SP["sbunt_" + v] = M(bunting(v)); SP["sflag_" + v] = M(K.pennant([CORAL, TEAL, YEL][v], v));
      SP["manta" + v] = M(manta(v));
    }
    SP.spen = [0, 1, 2].map((f) => M(K.pennant(CORAL, f)));
    for (let v = 0; v < 2; v++) { SP["palm" + v] = M(palm(v)); SP["fan" + v] = M(seaFan(v)); SP["shell" + v] = M(giantShell(v)); SP["column" + v] = M(column(v)); }
    for (let v = 0; v < 6; v++) SP["coral" + v] = M(coral(v));
    SP.slamp = M(lamp()); SP.fountain = M(fountain()); SP.lifering = M(lifering());
    SP.aqfront = M(aquarium()); SP.sclk = M(K.clockFace(110)); SP.sundoor = M(sunDoor());
    for (let v = 0; v < 3; v++) SP["anem" + (v || "")] = M(anemone(v));
    for (let v = 0; v < 2; v++) { SP["s_ray" + v] = M(ray(v)); SP["s_grass" + v] = M(grass(v)); }
    for (let v = 0; v < 2; v++) SP["s_tower" + v] = M(coralTower(v));
    SP.s_statue = M(statue());
    FLOODB = [0, 1].map((sd) => A.bake(64, 192, (g) => {   // a soft beam, its foot narrow (0 leaning left, 1 leaning right)
      const gr = g.createLinearGradient(0, 192, 0, 0); gr.addColorStop(0, "rgba(255,250,215,.95)"); gr.addColorStop(0.25, "rgba(240,255,250,.45)"); gr.addColorStop(1, "rgba(220,250,255,0)");
      const fx = sd ? 13 : 51; g.fillStyle = gr; g.beginPath(); g.moveTo(fx - 3, 192); g.lineTo(fx + 3, 192); g.lineTo(sd ? 64 : 34, 0); g.lineTo(sd ? 30 : 0, 0); g.closePath(); g.fill();
    }, 1));
    for (const [v, c] of [[1, "120,255,220"], [2, "255,170,210"]]) GLOWS[v] = A.bake(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${c},.75)`); gr.addColorStop(0.5, `rgba(${c},.28)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, 1); SP.clamb = M(clamBase()); SP.claml = M(clamLid()); SP.chest = M(chest()); SP.wreck = M(wreck()); SP.anchor = M(anchor());
    SP.s_plamp = M(pearlLamp()); for (let v = 0; v < 3; v++) SP["s_jelly" + v] = M(jelly(v));
    SP.octo = M(octopus()); SP.rarch = M(ruinArch()); SP.seahorse = M(seahorse()); SP.dolphin = M(dolphin()); SP.wheel = M(wheel());
    SP.welcome = M(signBoard("Seaside Aquarium", "down to the deep", 440, 320, (g) => { scallop(g, 52, 64, 26, CORALL, CORAL, null, 4, 6); scallop(g, 388, 64, 26, CORALL, CORAL, null, 4, 6); }));
    SP.dsign = M(signBoard("Down we go!", "round and round", 340, 300, (g) => scallop(g, 170, 34, 22, CORALL, CORAL, null, 4, 6)));
    SP.domesign = M(signBoard("Dome Hall", "look up!", 320, 300, (g) => scallop(g, 160, 34, 22, GOLD, GOLDD, null, 4, 6)));
    SP.usign = M(signBoard("Up to the sun!", "nearly there", 340, 300, null));
    SP.stw = A.bake(40, 40, (g) => { window.SCENE.parts.twinkle(g, 20, 20, 16); fs(g, "#fff3c4", 2.6); }, 4);   // (prop audit) baked at 4x: a crisp edge when drawn big
    LAMPG = A.bake(48, 48, (g) => { circ(g, 24, 24, 23); g.fillStyle = "rgba(170,240,255,.35)"; g.fill(); circ(g, 24, 24, 7.3); g.fillStyle = "#e8ffff"; g.fill(); }, 1);
    BUB = A.bake(40, 40, (g) => { circ(g, 20, 20, 16); g.fillStyle = "rgba(220,250,255,.35)"; g.fill(); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3; g.stroke(); circ(g, 14, 14, 4); g.fillStyle = "#fff"; g.fill(); }, 1);
    STAND.turtle = M(standTurtle()); STAND.whale = M(standWhale());
    STAND.turtlefar = M(farCopy(STAND.turtle[0], "#3d8fbf", 0.5)); STAND.turtlefar2 = M(farCopy(STAND.turtle[0], "#2f79ad", 0.72));
    STAND.whalefar = M(farCopy(STAND.whale[0], "#3d8fbf", 0.5)); STAND.whalefar2 = M(farCopy(STAND.whale[0], "#2f79ad", 0.72));
    for (let v = 0; v < 3; v++) STAND["fish" + v] = M(standFish([ORANGE, YEL, PINK][v]));
    Object.assign(WORLD_W, { palm0: 1930, palm1: 1930, hut0: 2000, hut1: 2000, hut2: 2000, lamp: 420, planter0: 700, planter1: 700, planter2: 700, parasol0: 1000, parasol1: 1000, parasol2: 1000,
      sbunt: 3300, fountain: 2200, welcome: 1100, lifering: 380, aquarium: 5800, flagp: 520, sundoor: 9200, ring: 1300,
      pin0: 2300, pin1: 2300, pin2: 2300, coral0: 1000, coral1: 1100, coral2: 1000, coral3: 1050, coral4: 1000, coral5: 1100, fan0: 1100, fan1: 1100,
      rock0: 1900, rock1: 1900, rock2: 1900, kelp0: 955, kelp1: 955, kelp2: 955, shell0: 880, shell1: 880, anem: 900, clam: 3400, chest: 800,
      wreck: 9500, anchor: 900, octo: 900, column0: 1000, column1: 1000, rarch: 4200, seahorse: 300, school: 280, turtle: 1700, whale: 11000,
      manta: 3000, wshark: 6500, dolphins: 1500, chand: 2600, swirl: 380, orbit: 1900, pot0: 900, pot1: 900, pot2: 900,
      dsign: 850, domesign: 800, usign: 850, s_plamp: 560, s_jellies: 560,
      s_ray: 1300, s_tower: 1500, s_statue: 2200, s_grass0: 700, s_grass1: 700, s_glow: 950, s_flood: 260, s_stream: 320 });
    WW = WORLD_W; SPR = SP;
  }

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card };
})();
