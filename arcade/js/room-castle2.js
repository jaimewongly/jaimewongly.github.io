/* Cozy Arcade rooms: the Castle's treasure hall, REFINED (room.html?b=castle2; see REFINED.md). Unlisted, for Jaime to
 * compare with the house-style castle (room-castle.js, id castle). Made from room-castle.js: the same dragons, slots and
 * Sweet Dreams, in the refined palette and thinner lines, with a lived-in hall (beams and ivy, a shelf of books, frames,
 * a shield, keys, a light shaft from the window, a stack of old books in the corner).
 *
 * The house-style notes follow. (Jaime, 2026-12-26).
 *
 * Round 2, Jaime: "Let's try a big sleeping dragon. A grand dragon. Big and beautiful. And maybe you can customize the
 * treasure hoard that it has." And: "a couple different kinds of dragons", "more dragon varieties". So ONE big dragon
 * fills the hall, fast asleep on its hoard. Each kind is its own drawing (not a recolour):
 *   Classic   curled up like a cat: four legs, folded bat-style wings, scales in flat scallops, ridged horns
 *   Long      a long dragon (long): a serpent body that dips in and out of the hoard, no wings, a flowing mane,
 *             whiskers, antler horns, a pearl under one claw, little flat clouds
 *   Baby      a round, chubby storybook dragon: a big head, tiny wings, a little curly tail
 * Never scary: closed eyes, a soft smile, blush, a slow breath, a curl of smoke. Tap its head: a sleepy murmur.
 * A blanket (or none) drapes over its back, and a plushie keeps it company (Jaime: a plushie in every room).
 *
 * The castle's games, each with a nod:
 *   Sparkle Swap      gems in the hoard (the Gems hoard), and the open chest of gems
 *   Chess Pals        golden chess pieces (the Chess hoard); the knight tapestry
 *   Spider Solitaire  playing cards in the hoard (hearts and diamonds; no spiders drawn)
 *
 * Scene: 390 x 600. The wall meets the floor at y 410. The hoard's top is at P (the pile size); the dragon is drawn in
 * its own coordinates with (0, 0) at the middle of its belly, on top of the hoard. */
(function () {
  "use strict";
  const R = window.COZY_ROOMS, INK = R.INK, C = R.C;
  // the refined look's thinner lines: every house stroke at .82 of the kid rooms' width
  const S = (w = 2.5) => R.S(+(w * .82).toFixed(2));
  const W = 390, H = 600, FLOOR = 410;
  const GOLD = "#d9b45a", GOLD2 = "#a8823a";
  const f1 = (n) => (+n).toFixed(1);
  const anim = (live, c) => (live ? ` class="rm-anim ${c}"` : "");
  const pts = (a) => a.map((p) => f1(p[0]) + "," + f1(p[1])).join(" L");

  // ---------- the slots ----------
  const KINDS = [{ id: "classic", name: "Classic Dragon" }, { id: "long", name: "Long Dragon" }, { id: "baby", name: "Baby Dragon" },
    { id: "wyvern", name: "Wyvern" }, { id: "feathered", name: "Feathered Serpent" }];
  // body, dark (plates, wing arms), mem (wing skin, fins), belly, scale (the scallop lines), mane (the Long dragon's mane)
  const COLOURS = [
    { id: "copper", name: "Copper", body: "#c47a52", dark: "#8f4a2c", mem: "#e0b08a", belly: "#efe4cc", scale: "#ad6844", mane: "#d4a843" },
    { id: "seaglass", name: "Sea Glass", body: "#86aaa5", dark: "#56807d", mem: "#b9d6d3", belly: "#efe4cc", scale: "#6f9692", mane: "#b87048" },
    { id: "moss", name: "Moss", body: "#8fa86a", dark: "#5f7a45", mem: "#b9c4a0", belly: "#e6cc96", scale: "#7b9358", mane: "#c9a050" },
    { id: "dusk", name: "Dusk Blue", body: "#7489aa", dark: "#4f6688", mem: "#a9bccf", belly: "#e6cc96", scale: "#61779a", mane: "#c9a050" },
    { id: "ochre", name: "Ochre", body: "#d9b06a", dark: "#a8823a", mem: "#ecd3a0", belly: "#f5ecd6", scale: "#c49c58", mane: "#b8643e" },
    { id: "plum", name: "Plum", body: "#9a6e8a", dark: "#6c4460", mem: "#c4a2b6", belly: "#efe4cc", scale: "#865c76", mane: "#c9a050" },
  ];
  const BLANKETS = [
    { id: "none", name: "No Blanket" },
    { id: "quilt", name: "Patchwork Quilt", base: "#d9a49a", trim: "#c98478" },
    { id: "knit", name: "Knitted Blanket", base: "#7d97b5", trim: "#4f6688" },
    { id: "starry", name: "Starry Night", base: "#4f6688", trim: "#d4a843" },
    { id: "velvet", name: "Royal Velvet", base: "#6c4460", trim: "#c9a050" },
  ];
  const PLUSHIES = [
    { id: "lion", name: "Lion" }, { id: "baba", name: "Baba" }, { id: "jingles", name: "Jingles" },
    { id: "cheese", name: "Cheese" }, { id: "skunky", name: "Skunky" }, { id: "snowpig", name: "Snowball" },
  ];
  const HOARDS = [
    { id: "gold", name: "Gold Coins" }, { id: "gems", name: "Sparkle Gems" }, { id: "royal", name: "Crowns and Goblets" },
    { id: "chess", name: "Chess Pieces" }, { id: "cards", name: "Playing Cards" }, { id: "silver", name: "Silver and Pearls" },
  ];
  const PILES = [{ id: "cozy", name: "Cozy Pile", P: 448 }, { id: "little", name: "Little Pile", P: 476 }, { id: "grand", name: "Grand Hoard", P: 420 }];
  const TREASURES = [
    { id: "chest", name: "Chest of Gems" }, { id: "egg", name: "Dragon Egg" }, { id: "crown", name: "Crown on a Cushion" },
    { id: "harp", name: "Golden Harp" }, { id: "lamp", name: "Magic Lamp" },
  ];
  const TAPESTRIES = [
    { id: "crown", name: "Royal Crown", cloth: "#b85a4a", em: "#d9b45a" }, { id: "star", name: "Night Star", cloth: "#4f6688", em: "#d4a843" },
    { id: "moon", name: "Moon", cloth: "#8a5a7a", em: "#efe4cc" }, { id: "knight", name: "Chess Knight", cloth: "#7d8f55", em: "#efe4cc" },
    { id: "heart", name: "Big Heart", cloth: "#c98478", em: "#f5ecd6" }, { id: "flower", name: "Daisy", cloth: "#6f9692", em: "#f5ecd6" },
    { id: "dragon", name: "Dragon Crest", cloth: "#b8643e", em: "#d4a843" },
  ];
  const LIGHTS = [
    { id: "torches", name: "Torches" }, { id: "meadow", name: "Sunny Windows" }, { id: "night", name: "Starry Windows" },
    { id: "sunset", name: "Sunset Windows" }, { id: "snow", name: "Snowy Windows" }, { id: "lanterns", name: "Lanterns" },
  ];

  // the walls and floors, in the castle's own colours (the shared kinds from rooms.js, plus this room's "loose" stones)
  const CWALLS = [
    // (Jaime: "a royal castle's treasure hall should be fancier") a richer default and five more
    { id: "royal", name: "Carved Sandstone", kind: "hall", style: "royal", base: "#c9a676" },
    { id: "heraldic", name: "Painted Heraldry", kind: "hall", style: "heraldic", base: "#8f4438" },
    { id: "blue", name: "Royal Blue Hangings", kind: "hall", style: "blue", base: "#3f5a86" },
    { id: "gilded", name: "Gilded Panelling", kind: "hall", style: "gilded", base: "#8a5a3a" },
    { id: "mossy", name: "Mossy Stone", kind: "hall", style: "moss", base: "#a39c8c" },
    { id: "grey", name: "Old Grey Stone", kind: "loose", base: "#b3b0a4", a: "#c2bfb3", b: "#9b978a", c: "#a8a598" },
  ];
  const CFLOORS = [
    { id: "greyflags", name: "Grey Flagstones", kind: "flags", a: "#a9a79c", b: "#8f8c80" }, { id: "sand", name: "Sandstone Flags", kind: "flags", a: "#d8c7a4", b: "#bca986" },
    { id: "walnut", name: "Walnut Boards", kind: "boards", a: "#9e6c48", b: "#8a5a3a" }, { id: "oak", name: "Honey Oak", kind: "boards", a: "#c48e58", b: "#a8743f" },
    { id: "terracotta", name: "Terracotta Tiles", kind: "tiles", a: "#db9070", b: "#c47a5c" }, { id: "moss", name: "Moss Carpet", kind: "carpet", a: "#7d8f55", b: "#8a9a4a" },
  ];

  // ---------- little helpers ----------
  // a smooth line through points (Catmull-Rom), sampled
  function through(p, n = 10) {
    const out = [];
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    out.push(p[p.length - 1].slice());
    return out;
  }
  // a tube along points that tapers from w0 to w1: its outline, and per point the middle, the normal and the width
  function tube(p, w0, w1, n = 10) {
    const c = through(p, n), L = [], Rt = [], N = [], Wd = [], len = [0];
    for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]));
    const tot = len[len.length - 1];
    c.forEach((q, i) => {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const w = w0 + (w1 - w0) * (len[i] / tot);
      N.push([-ty, tx, tx, ty]); Wd.push(w);
      L.push([q[0] - ty * w / 2, q[1] + tx * w / 2]); Rt.push([q[0] + ty * w / 2, q[1] - tx * w / 2]);
    });
    return { c, L, R: Rt, N, Wd, len, tot, d: "M" + pts(L) + " L" + pts(Rt.slice().reverse()) + "Z" };
  }
  // the side of a tube that faces up (fins and plates go there; the belly goes on the other side)
  const upSide = (t, i) => (t.N[i][1] < 0 ? 1 : -1);
  // a rounded plate or fin standing on (x, y), pointing along (nx, ny)
  function plate(x, y, nx, ny, w, h, fill, sw = 2.2) {
    const tx = -ny, ty = nx, b1 = [x - tx * w / 2, y - ty * w / 2], b2 = [x + tx * w / 2, y + ty * w / 2], tip = [x + nx * h, y + ny * h];
    const c1 = [b1[0] + nx * h * .75, b1[1] + ny * h * .75], c2 = [b2[0] + nx * h * .75, b2[1] + ny * h * .75];
    return `<path d="M${f1(b1[0])},${f1(b1[1])} Q${f1(c1[0])},${f1(c1[1])} ${f1(tip[0])},${f1(tip[1])} Q${f1(c2[0])},${f1(c2[1])} ${f1(b2[0])},${f1(b2[1])}Z" fill="${fill}" ${S(sw)}/>`;
  }
  // scallop scales: little arcs across a tube's upper part
  function tubeScales(t, col, every = 16, from = .05, to = .95) {
    let s = "", next = from * t.tot;
    for (let i = 1; i < t.c.length - 1; i++) {
      if (t.len[i] < next || t.len[i] > to * t.tot) continue;
      next = t.len[i] + every;
      const [nx, ny, tx, ty] = t.N[i], w = t.Wd[i], u = upSide(t, i), p = t.c[i];
      const a = [p[0] + nx * u * w * .36, p[1] + ny * u * w * .36], b = [p[0] - nx * u * w * .04, p[1] - ny * u * w * .04];
      const m = [(a[0] + b[0]) / 2 + tx * 7, (a[1] + b[1]) / 2 + ty * 7];
      s += `<path d="M${f1(a[0])},${f1(a[1])} Q${f1(m[0])},${f1(m[1])} ${f1(b[0])},${f1(b[1])}" fill="none" stroke="${col.scale}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    return s;
  }
  // the belly strip along a tube's lower side, with its plate lines
  function tubeBelly(t, col, from = 0, to = 1) {
    const A = [], B = [];
    for (let i = 0; i < t.c.length; i++) {
      if (t.len[i] < from * t.tot || t.len[i] > to * t.tot) continue;
      const [nx, ny] = t.N[i], w = t.Wd[i], u = -upSide(t, i), p = t.c[i];
      A.push([p[0] + nx * u * (w / 2 - 1.2), p[1] + ny * u * (w / 2 - 1.2)]); B.push([p[0] + nx * u * w * .1, p[1] + ny * u * w * .1]);
    }
    if (A.length < 2) return "";
    let s = `<path d="M${pts(A)} L${pts(B.slice().reverse())}Z" fill="${col.belly}"/>`;
    for (let i = 3; i < A.length - 1; i += 4) s += `<path d="M${f1(A[i][0])},${f1(A[i][1])} L${f1(B[i][0])},${f1(B[i][1])}" stroke="${col.scale}" stroke-width="1.8" stroke-linecap="round"/>`;
    return s + `<path d="M${pts(B)}" fill="none" stroke="${col.scale}" stroke-width="1.8"/>`;
  }
  // closed, sleepy eyes (head-local, ex apart, at y ey)
  function sleepyEyes(ex, ey, k = 1) {
    return `<path d="M${-ex - 11 * k},${ey} Q${-ex},${ey + 9 * k} ${-ex + 11 * k},${ey}" fill="none" ${S(2.8)}/><path d="M${ex - 11 * k},${ey} Q${ex},${ey + 9 * k} ${ex + 11 * k},${ey}" fill="none" ${S(2.8)}/>` +
      `<path d="M${-ex - 11 * k},${ey} l-5,-3 M${ex + 11 * k},${ey} l5,-3" ${S(2.2)}/>`;
  }
  const blush = (x, y, rx = 8, ry = 5) => `<ellipse cx="${-x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c98478" opacity=".75"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#c98478" opacity=".75"/>`;
  // the sleeping smile: m 0 a soft smile, 1 a happy smile, 2 a big dreamy grin (after a stroke or a lullaby)
  function mouth(y, w, m) {
    if (m >= 2) return `<path d="M${-w - 4},${y - 2} Q0,${y + 14} ${w + 4},${y - 2} Q0,${y + 4} ${-w - 4},${y - 2}Z" fill="#b85a4a" ${S(2.2)}/>`;
    if (m >= 1) return `<path d="M${-w - 3},${y - 2} Q0,${y + 9} ${w + 3},${y - 2}" fill="none" ${S(2.4)}/>`;
    return `<path d="M${-w},${y} Q0,${y + 5} ${w},${y}" fill="none" ${S(2.2)}/>`;
  }
  let MOOD = 0;   // set by draw() from the saved "mood" (the activity's result)
  // a curl of smoke from a nostril, rising (only when things move)
  const smoke = (x, y, live) => (live ? `<g class="rm-anim rm-smoke" style="transform-origin:${x}px ${y}px"><path d="M${x},${y} c5,-7 -4,-12 2,-20 c4,-6 12,-4 10,3" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M${x},${y} c5,-7 -4,-12 2,-20 c4,-6 12,-4 10,3" fill="none" stroke="#f5ecd6" stroke-width="3" stroke-linecap="round"/></g>` : "");
  const scalePattern = (id, col, w = 24, h = 14) => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><path d="M0,${h} a${w / 2},${w / 2} 0 0 1 ${w},0 M${-w / 2},${h / 2} a${w / 2},${w / 2} 0 0 1 ${w},0 M${w / 2},${h / 2} a${w / 2},${w / 2} 0 0 1 ${w},0" fill="none" stroke="${col.scale}" stroke-width="2"/></pattern>`;
  const cub = (a, b, c, d, t) => [0, 1].map((j) => (1 - t) ** 3 * a[j] + 3 * (1 - t) ** 2 * t * b[j] + 3 * (1 - t) * t * t * c[j] + t ** 3 * d[j]);
  // plates along a cubic curve, pointing out to its left
  function curvePlates(seg, ts, w, h, fill) {
    const [a, b, c, d] = seg;
    return ts.map((t) => { const p = cub(a, b, c, d, t), q = cub(a, b, c, d, t + .01), tx = q[0] - p[0], ty = q[1] - p[1], l = Math.hypot(tx, ty); return plate(p[0], p[1] + 3, ty / l, -tx / l, w, h, fill); }).join("");
  }
  const claws = (x, y, col, n = 3, gap = 9) => Array.from({ length: n }, (_, i) => { const d = (i - (n - 1) / 2) * gap; return `<path d="M${x + d - 4},${y} Q${x + d},${y + 7} ${x + d + 4},${y}" fill="${col.belly}" ${S(1.8)}/>`; }).join("");
  // (Jaime: "an oval with 3 circles on it" was weird) a real dragon foot in side view, resting forward (left) on the hoard:
  // the wrist, then three scaled digits reaching forward (the far ones a little higher), each with a knuckle crease and a
  // hooked ivory claw curling down at its tip, and the pale pad along the underside
  const paw = (x, y, col, rx = 21, ry = 12) => {
    const f = (v) => f1(v), th = ry * .8, far = farCol(col);
    const digit = (dy, len, c) => {
      // a finger-like digit: a knuckle hump along the top, tapering to a rounded tip, a soft underside
      const y0 = y + dy, xb = x + rx * .2, x1 = x - len, r = th / 2;
      const d = `M${f(xb)},${f(y0 - r)} C${f(xb - len * .3)},${f(y0 - r - 2)} ${f(xb - len * .46)},${f(y0 - r * 1.2)} ${f(xb - len * .56)},${f(y0 - r * .95)} ` +
        `C${f(xb - len * .78)},${f(y0 - r * .85)} ${f(x1 + r * .7)},${f(y0 - r * .8)} ${f(x1 + r * .3)},${f(y0 - r * .66)} Q${f(x1 - r * .25)},${f(y0)} ${f(x1 + r * .3)},${f(y0 + r * .72)} ` +
        `C${f(x1 + len * .3)},${f(y0 + r * .95)} ${f(xb - len * .3)},${f(y0 + r)} ${f(xb)},${f(y0 + r)}Z`;
      return `<path d="${d}" fill="${c.body}" ${S(1.9)}/>` +
        `<path d="M${f(xb - len * .56)},${f(y0 - r * .9)} q-2,${f(r * .9)} 0,${f(r * 1.8)}" fill="none" stroke="${c.dark}" stroke-width="1.4" stroke-linecap="round"/>` +
        `<path d="M${f(xb - len * .24)},${f(y0 - r * .5)} a${f(r * .46)},${f(r * .42)} 0 0 0 0,${f(r * .84)}" fill="none" stroke="${c.scale}" stroke-width="1.3"/>` +
        `<path d="M${f(x1 + r * .5)},${f(y0 - r * .6)} C${f(x1 - r * 1.2)},${f(y0 - r * .7)} ${f(x1 - r * 1.7)},${f(y0 + r * .7)} ${f(x1 - r * 1.2)},${f(y0 + r * 1.6)} C${f(x1 - r * .7)},${f(y0 + r * .8)} ${f(x1)},${f(y0 + r * .5)} ${f(x1 + r * .5)},${f(y0 + r * .4)}Z" fill="#efe4cc" ${S(1.5)}/>`;
    };
    return digit(-ry * .34, rx * 1.0, far) + digit(ry * .16, rx * 1.22, col) +
      `<path d="M${f(x + rx * .9)},${f(y + ry * .9)} C${f(x + rx * 1.15)},${f(y - ry * .9)} ${f(x - rx * .1)},${f(y - ry * 1.3)} ${f(x - rx * .5)},${f(y - ry * .3)} C${f(x - rx * .62)},${f(y + ry * .2)} ${f(x - rx * .5)},${f(y + ry * .7)} ${f(x - rx * .2)},${f(y + ry * .95)}Z" fill="${col.body}" ${S(2.2)}/>` +
      `<path d="M${f(x + rx * .1)},${f(y - ry * .7)} a${f(rx * .2)},${f(ry * .22)} 0 0 0 ${f(rx * .4)},0 M${f(x + rx * .45)},${f(y - ry * .2)} a${f(rx * .18)},${f(ry * .2)} 0 0 0 ${f(rx * .36)},0" fill="none" stroke="${col.scale}" stroke-width="1.4"/>` +
      digit(ry * .62, rx * 1.4, col) + `<path d="M${f(x - rx * .9)},${f(y + ry * .62 + th / 2 - .6)} C${f(x - rx * .3)},${f(y + ry * .62 + th / 2 + 1.2)} ${f(x + rx * .4)},${f(y + ry * .62 + th / 2 + 1.2)} ${f(x + rx * .8)},${f(y + ry * .7)}" fill="none" stroke="${col.belly}" stroke-width="2.6" stroke-linecap="round"/>`;
  };

  // ---------- the Classic dragon ----------
  const BODY = "M-125,0 C-132,-62 -72,-114 8,-114 C92,-114 138,-62 130,0Z";
  function classicHead(col, live, m = 0) {
    const fin = (m) => `<g transform="scale(${m} 1)"><path d="M44,-14 L76,-30 C74,-14 68,-2 48,6Z" fill="${col.mem}" ${S(2.2)}/><path d="M50,-10 L70,-24 M50,-2 L66,-12" stroke="${col.dark}" stroke-width="2" stroke-linecap="round"/></g>`;
    const horn = (m) => `<g transform="scale(${m} 1)"><path d="M12,-26 C20,-50 38,-66 60,-72 C52,-62 42,-48 34,-22Z" fill="${col.belly}" ${S(2.4)}/>` +
      `<path d="M19,-40 C24,-37 30,-36 36,-38 M27,-53 C31,-50 36,-50 41,-52 M37,-62 C40,-60 44,-60 47,-62" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/></g>`;
    const crest = [[-11, -34], [0, -38], [11, -34]].map(([x, y]) => plate(x, y + 4, x * .02, -1, 12, 10, col.dark, 2)).join("");
    return fin(-1) + fin(1) + horn(-1) + horn(1) + crest +
      `<ellipse cx="0" cy="0" rx="52" ry="38" fill="${col.body}" ${S(2.6)}/>` +
      `<path d="M-14,-22 a7,7 0 0 1 14,0 a7,7 0 0 1 14,0 M-7,-30 a7,7 0 0 1 14,0" fill="none" stroke="${col.scale}" stroke-width="2.2" stroke-linecap="round"/>` +
      sleepyEyes(24, -6) + blush(38, 9, 8 + m * 1.5, 5 + m) + `<ellipse cx="0" cy="15" rx="30" ry="17" fill="${col.belly}" ${S(2.2)}/>` +
      `<path d="M-11,9 c-3,-3 1,-6 4,-3 M11,9 c3,-3 -1,-6 -4,-3" fill="none" ${S(2.2)}/>${mouth(24, 8, m)}` + smoke(10, 4, live);
  }
  // behind the hoard's front: the body, its plates and the folded wing
  function classicBack(col, api) {
    const pat = api.uid("sc"), clip = api.uid("bc");
    let s = `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${BODY}"/></clipPath></defs>`;
    s += curvePlates([[-125, 0], [-132, -62], [-72, -114], [8, -114]], [.32, .46, .6, .74, .88], 22, 17, col.dark) + curvePlates([[8, -114], [92, -114], [138, -62], [130, 0]], [.12, .26, .4, .54, .68, .82], 22, 17, col.dark);
    s += `<path d="${BODY}" fill="${col.body}" ${S(2.6)}/><g clip-path="url(#${clip})"><rect x="-140" y="-120" width="280" height="120" fill="url(#${pat})"/></g>` +
      `<path d="M-121,-12 C-90,-34 70,-38 127,-14 L130,0 H-125Z" fill="${col.belly}" ${S(2.2)}/>` +
      [-86, -58, -30, -2, 26, 54, 82].map((x) => `<path d="M${x},-31 q-3,14 0,30" fill="none" stroke="${col.scale}" stroke-width="1.8"/>`).join("");
    // the folded wing: arm to the wrist, three fingers, skin between them with scalloped edges
    const mem = "M-55,-88 C-40,-130 -20,-150 5,-158 C35,-156 60,-142 80,-126 Q82,-106 112,-96 Q106,-76 124,-62 C90,-56 40,-60 -10,-66 C-35,-70 -50,-78 -55,-88Z";
    const fingers = "M5,-158 Q40,-140 80,-126 M5,-158 Q60,-122 112,-96 M5,-158 Q66,-100 124,-62", arm = "M-55,-88 C-40,-130 -20,-150 5,-158";
    s += `<path d="${mem}" fill="${col.mem}" ${S(2.6)}/><path d="${fingers}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="${fingers}" fill="none" stroke="${col.dark}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${col.dark}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M2,-160 C2,-170 8,-176 14,-176 C12,-170 12,-164 10,-158Z" fill="${col.belly}" ${S(2)}/>`;
    return s;
  }
  // in front of the hoard: the tail across the coins, the back leg, the front paws and the head
  function classicFront(col, live, coin) {
    const t = tube([[118, -8], [140, 12], [130, 40], [92, 56], [36, 62], [18, 58], [6, 50]], 28, 8, 12);
    let s = "";
    for (let i = 4; i < t.c.length * .8; i += 6) { const u = upSide(t, i), [nx, ny] = t.N[i], p = t.c[i], w = t.Wd[i]; s += plate(p[0] + nx * u * w * .42, p[1] + ny * u * w * .42, nx * u, ny * u, w * .7, w * .5, col.dark, 2); }
    s += `<path d="${t.d}" fill="${col.body}" ${S(2.6)}/>` + tubeBelly(t, col, .08, .96) + tubeScales(t, col, 15, .1, .9);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}><path d="M-3,0 C5,-3 9,-10 7,-17 C17,-12 25,-6 31,0 C25,6 17,12 7,17 C9,10 5,3 -3,0Z" fill="${col.dark}" ${S(2.2)}/><path d="M4,0 H22" stroke="${col.mem}" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
    const tail = `<g${anim(live, "rm-tailcurl")} style="transform-origin:100px -20px">${s}</g>`;
    // the back foot peeking out under the body, and a heap of coins where the tail comes out from behind it
    const leg = paw(84, 2, col, 24, 11) + coin(112, 0, 0) + coin(128, 4, 1) + coin(120, 10, 2) + coin(138, -2, 2);
    const head = `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-112px 6px"><g transform="translate(-112 -30) rotate(-5)">${classicHead(col, live, MOOD)}</g></g></g>`;
    return tail + leg + paw(-144, 10, col) + paw(-86, 12, col) + head;
  }

  // ---------- the Long dragon ----------
  function antlers() {
    const one = (m) => `<g transform="scale(${m} 1)"><path d="M14,-28 C18,-48 22,-60 34,-76 M20,-50 C28,-52 36,-56 42,-64 M27,-64 C24,-70 23,-76 24,-82" fill="none" stroke="${INK}" stroke-width="9.5" stroke-linecap="round"/>` +
      `<path d="M14,-28 C18,-48 22,-60 34,-76 M20,-50 C28,-52 36,-56 42,-64 M27,-64 C24,-70 23,-76 24,-82" fill="none" stroke="#e6cc96" stroke-width="5" stroke-linecap="round"/></g>`;
    return one(-1) + one(1);
  }
  // the mane: soft flame-shaped tufts round the back of the head
  function mane(col, r = 54) {
    let s = "";
    for (let i = 0; i < 11; i++) { const a = Math.PI * (.95 + i * .11), nx = Math.cos(a), ny = Math.sin(a); s += plate(nx * r * .92, ny * r * .8 + 4, nx, ny, 30, 26, col.mane, 2.2); }
    return s;
  }
  function longHead(col, live, m = 0) {
    const wh = (m) => { const d = `M${m * 26},18 C${m * 50},16 ${m * 64},30 ${m * 78},26 C${m * 92},22 ${m * 96},36 ${m * 104},40`; return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col.mane}" stroke-width="2.6" stroke-linecap="round"/>`; };
    return mane(col) + antlers() +
      `<ellipse cx="0" cy="-2" rx="46" ry="36" fill="${col.body}" ${S(2.6)}/>` +
      `<path d="M-38,-16 C-34,-28 -18,-30 -10,-22 C-18,-24 -28,-20 -38,-16Z M38,-16 C34,-28 18,-30 10,-22 C18,-24 28,-20 38,-16Z" fill="${col.mane}" ${S(2)}/>` +
      sleepyEyes(22, -9) + blush(34, 6, 7 + m * 1.5, 4.5 + m) +
      `<path d="M-10,36 C-6,50 6,50 10,36Z" fill="${col.mane}" ${S(2)}/>` +
      `<ellipse cx="0" cy="18" rx="34" ry="20" fill="${col.belly}" ${S(2.2)}/><ellipse cx="0" cy="8" rx="17" ry="10" fill="${col.body}" ${S(2.2)}/>` +
      `<path d="M-9,10 c-5,-2 -4,-8 1,-7 M9,10 c5,-2 4,-8 -1,-7" fill="none" ${S(2.2)}/>${mouth(28, 10, m)}` +
      `<g${anim(live, "rm-whisk")} style="transform-origin:-26px 18px">${wh(-1)}</g><g${anim(live, "rm-whisk2")} style="transform-origin:26px 18px">${wh(1)}</g>` + smoke(9, 2, live);
  }
  // a little flat cloud (a ruyi curl), its middle at x, y
  const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-26,8 C-34,8 -34,-4 -26,-4 C-28,-14 -14,-18 -8,-10 C-4,-20 12,-20 14,-8 C24,-12 32,0 22,8Z" fill="#f5ecd6" ${S(2.2 / k)}/>` +
    `<path d="M-8,-10 C-4,-4 2,-4 4,-8 M14,-8 C14,-2 18,0 22,0" fill="none" stroke="#b9c8d6" stroke-width="${f1(2 / k)}" stroke-linecap="round"/></g>`;
  function longTube(t, col, finFrom = .06, finTo = .92) {
    let s = "";
    for (let i = 2; i < t.c.length - 1; i += 5) {
      const f = t.len[i] / t.tot; if (f < finFrom || f > finTo) continue;
      const u = upSide(t, i), [nx, ny, tx, ty] = t.N[i], p = t.c[i], w = t.Wd[i];
      s += plate(p[0] + nx * u * w * .4, p[1] + ny * u * w * .4, nx * u * .9 - tx * .4, ny * u * .9 - ty * .4, w * .5, w * .55, col.mane, 2);
    }
    return s + `<path d="${t.d}" fill="${col.body}" ${S(2.6)}/>` + tubeBelly(t, col) + tubeScales(t, col, 15, .02, .98);
  }
  function longLeg(x, y, dx, dy, col) {   // a little leg from (x, y) to its claws at (x + dx, y + dy)
    const ex = x + dx, ey = y + dy, d = `M${x},${y} Q${x + dx * .2},${ey - 6} ${ex},${ey}`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col.body}" stroke-width="11.5" stroke-linecap="round"/>` + claws(ex, ey + 4, col, 3, 8);
  }
  const LONG_ARCH = [[-120, -20], [-104, -70], [-56, -122], [8, -138], [62, -112], [88, -54], [96, 24]];
  function longBack(col, live) {
    const t = tube(LONG_ARCH, 42, 32, 12);
    // the pearl, with the back claw resting on it
    // (strict Picky) the dragon's flaming pearl: three flat flame tongues behind it, a pearly ball with a shaded side and a sheen
    const pearl = `<path d="M50,-22 C44,-36 50,-46 58,-52 C58,-42 64,-38 66,-30 C70,-40 78,-42 84,-40 C78,-34 80,-24 76,-14Z" fill="#e8a33a" ${S(2)}/>` +
      `<path d="M56,-24 C54,-32 58,-38 62,-42 C62,-34 66,-32 66,-26Z" fill="#f2c870"/>` +
      `<circle cx="62" cy="-12" r="17" fill="#efe6e4" ${S(2.4)}/><path d="M70,-26 C80,-18 80,-2 66,4 C74,-4 76,-16 70,-26Z" fill="#d9c8cc"/>` +
      `<path d="M52,-18 C54,-24 60,-27 66,-26" fill="none" stroke="#fbf7f2" stroke-width="3" stroke-linecap="round"/>`;
    // (refined: no clouds indoors, they crowded the shelf)
    return longTube(t, col) + pearl + longLeg(86, -40, -18, 6, col);
  }
  function longFront(col, live, coin) {
    // out of the coins at the front left, across the hoard and up the right side to the tail's flowing tuft
    const t = tube([[-70, 30], [-24, 54], [56, 62], [122, 46], [154, 8], [160, -34], [146, -64]], 34, 12, 12);
    let s = longTube(t, col, .1, .86) + longLeg(46, 58, -6, 10, col);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}>` +
      `<path d="M-4,-4 C8,-26 26,-24 36,-10 C28,-14 22,-10 24,-4 C34,-4 42,4 40,14 C32,6 22,6 18,10 C22,18 18,26 10,28 C10,18 2,10 -4,6Z" fill="${col.mane}" ${S(2.2)}/></g></g>`;
    s = `<g${anim(live, "rm-tailcurl")} style="transform-origin:60px 40px">${s}</g>`;
    s += coin(-74, 26, 0) + coin(-58, 32, 1) + coin(-90, 34, 2) + coin(-72, 38, 1) + coin(-52, 42, 0);
    // (the pearl is under the back claw, in longBack)
    s += `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-124px 10px"><g transform="translate(-100 -30) rotate(-4) scale(1.02)">${longHead(col, live, MOOD)}</g></g></g>`;
    return s;
  }

  // ---------- the Baby dragon ----------
  const BABY = "M-80,0 C-92,-70 -30,-138 40,-138 C110,-138 150,-80 140,0Z";
  function babyHead(col, live, m = 0) {
    const fin = (m) => `<g transform="scale(${m} 1)"><path d="M58,-10 C76,-22 90,-20 94,-14 C88,-4 76,4 62,8Z" fill="${col.mem}" ${S(2.2)}/><path d="M64,-4 C72,-10 80,-12 86,-12" fill="none" stroke="${col.dark}" stroke-width="2" stroke-linecap="round"/></g>`;
    const nub = (m) => `<g transform="scale(${m} 1)"><path d="M18,-50 C18,-66 26,-76 34,-78 C38,-70 38,-58 34,-46Z" fill="${col.belly}" ${S(2.4)}/></g>`;
    return fin(-1) + fin(1) + nub(-1) + nub(1) + plate(0, -56, 0, -1, 16, 14, col.dark, 2) +
      `<ellipse cx="0" cy="0" rx="66" ry="56" fill="${col.body}" ${S(2.6)}/>` +
      `<path d="M-18,-36 a9,9 0 0 1 18,0 a9,9 0 0 1 18,0" fill="none" stroke="${col.scale}" stroke-width="2.4" stroke-linecap="round"/>` +
      sleepyEyes(28, -2, 1.15) + blush(44, 16, 10 + m * 1.5, 6 + m) +
      `<path d="M-38,22 C-36,6 36,6 38,22 C36,38 -36,38 -38,22Z" fill="${col.belly}" ${S(2.2)}/><path d="M-16,17 c-4,-3 0,-7 5,-4 M16,17 c4,-3 0,-7 -5,-4" fill="none" ${S(2.2)}/>` +
      mouth(27, 12, m) + plate(-14, -53, -.25, -1, 12, 10, col.dark, 2) + plate(14, -53, .25, -1, 12, 10, col.dark, 2) + smoke(15, 12, live);
  }
  function babyBack(col, api) {
    const pat = api.uid("bs"), clip = api.uid("bb");
    const wing = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C4,-30 26,-44 40,-40 C38,-30 44,-22 36,-14 C38,-6 30,0 22,-2 C16,6 6,6 0,0Z" fill="${col.mem}" ${S(2.4)}/>` +
      `<path d="M2,-2 C10,-18 24,-30 38,-38 M6,0 C14,-8 24,-12 34,-14" fill="none" stroke="${col.dark}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    let s = `<defs>${scalePattern(pat, col, 30, 18)}<clipPath id="${clip}"><path d="${BABY}"/></clipPath></defs>` + wing(70, -118, 12);
    s += curvePlates([[-80, 0], [-92, -70], [-30, -138], [40, -138]], [.45, .62, .8, .96], 20, 14, col.dark) + curvePlates([[40, -138], [110, -138], [150, -80], [140, 0]], [.14, .3, .46, .62], 20, 14, col.dark);
    s += `<path d="${BABY}" fill="${col.body}" ${S(2.6)}/><g clip-path="url(#${clip})"><rect x="-100" y="-140" width="260" height="140" fill="url(#${pat})"/></g>` +
      `<path d="M-74,-16 C-40,-40 100,-44 138,-16 L140,0 H-80Z" fill="${col.belly}" ${S(2.2)}/>` + wing(20, -128, -8);
    return s;
  }
  function babyFront(col, live) {
    const t = tube([[124, -18], [148, -4], [158, -30], [146, -52]], 24, 8, 12);
    let s = `<path d="${t.d}" fill="${col.body}" ${S(2.6)}/>` + tubeBelly(t, col, .1, .95) + tubeScales(t, col, 16, .1, .85);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}><path d="M-3,0 C2,-10 12,-12 20,0 C12,12 2,10 -3,0Z" fill="${col.dark}" ${S(2.2)}/></g></g>`;
    const tail = `<g${anim(live, "rm-tailcurl")} style="transform-origin:118px -30px">${s}</g>`;
    const foot = paw(100, 2, col, 22, 12);
    const head = `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-102px 20px"><g transform="translate(-102 -40) rotate(-6)">${babyHead(col, live, MOOD)}</g></g></g>`;
    return tail + foot + paw(-138, 14, col, 18, 11) + paw(-70, 16, col, 18, 11) + head;
  }

  // ---------- the Wyvern: two legs, its big wings wrapped round it like a cloak ----------
  const WYV = "M-96,0 C-100,-72 -36,-122 30,-122 C98,-122 134,-72 128,0Z";
  function wyvernHead(col, live, m = 0) {
    // long horns swept back, a nose horn, ear frills, a row of little spikes over the brow
    const horn = (k) => `<g transform="scale(${k} 1)"><path d="M18,-22 C34,-40 58,-48 84,-46 C66,-40 50,-30 34,-12Z" fill="${col.belly}" ${S(2.4)}/>` +
      `<path d="M36,-32 C38,-28 40,-26 44,-25 M52,-38 C53,-34 55,-32 58,-31" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" opacity=".55"/></g>`;
    const frill = (k) => `<g transform="scale(${k} 1)"><path d="M42,-4 C60,-14 74,-10 80,-2 C70,0 64,8 60,14 C54,8 48,6 42,6Z" fill="${col.mem}" ${S(2.2)}/><path d="M48,0 C58,-4 66,-4 72,-2" fill="none" stroke="${col.dark}" stroke-width="2" stroke-linecap="round"/></g>`;
    return frill(-1) + frill(1) + horn(-1) + horn(1) + [-16, 0, 16].map((x) => plate(x, -30 - (x ? 0 : 3), x * .03, -1, 11, 11, col.dark, 2)).join("") +
      `<path d="M-48,-2 C-48,-30 -26,-40 0,-40 C26,-40 48,-30 48,-2 C48,22 28,38 0,38 C-28,38 -48,22 -48,-2Z" fill="${col.body}" ${S(2.6)}/>` +
      `<path d="M-12,-26 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0" fill="none" stroke="${col.scale}" stroke-width="2.2" stroke-linecap="round"/>` +
      sleepyEyes(22, -8) + blush(36, 8, 7.5 + m * 1.5, 4.6 + m) +
      `<path d="M-28,16 C-28,4 28,4 28,16 C28,32 -28,32 -28,16Z" fill="${col.belly}" ${S(2.2)}/><path d="M-4,6 C-2,-2 2,-2 4,6Z" fill="${col.belly}" ${S(1.8)}/>` +
      `<path d="M-10,12 c-3,-3 1,-6 4,-3 M10,12 c3,-3 -1,-6 -4,-3" fill="none" ${S(2.2)}/>${mouth(23, 8, m)}` + smoke(9, 6, live);
  }
  // one bat wing: the arm along its top from the shoulder to the wrist (with a thumb claw), fingers down to a scalloped hem
  function batWing(col, sh, wr, tips) {
    let d = `M${sh[0]},${sh[1]} L${wr[0]},${wr[1]}`;
    tips.forEach((t, i) => { const p = i ? tips[i - 1] : wr; d += i ? ` Q${f1((p[0] + t[0]) / 2 + (t[1] - p[1]) * .18)},${f1((p[1] + t[1]) / 2 - (t[0] - p[0]) * .18)} ${t[0]},${t[1]}` : ` L${t[0]},${t[1]}`; });
    d += ` Q${f1((tips[tips.length - 1][0] + sh[0]) / 2)},${f1((tips[tips.length - 1][1] + sh[1]) / 2 + 10)} ${sh[0]},${sh[1]}Z`;
    const fingers = tips.slice(1).map((t) => `M${wr[0]},${wr[1]} L${t[0]},${t[1]}`).join(" "), arm = `M${sh[0]},${sh[1]} L${wr[0]},${wr[1]}`;
    return `<path d="${d}" fill="${col.mem}" ${S(2.6)}/><path d="${fingers}" fill="none" stroke="${INK}" stroke-width="6.4" stroke-linecap="round"/><path d="${fingers}" fill="none" stroke="${col.dark}" stroke-width="3.2" stroke-linecap="round"/>` +
      `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${col.dark}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M${wr[0] - 3},${wr[1] - 1} C${wr[0] - 4},${wr[1] - 12} ${wr[0] + 2},${wr[1] - 18} ${wr[0] + 8},${wr[1] - 18} C${wr[0] + 6},${wr[1] - 12} ${wr[0] + 6},${wr[1] - 6} ${wr[0] + 5},${wr[1] + 1}Z" fill="${col.belly}" ${S(2)}/>`;
  }
  function wyvernBack(col, api) {
    const pat = api.uid("ws"), clip = api.uid("wc");
    // the far wing, raised a little behind the body
    let s = batWing(col, [40, -112], [86, -162], [[86, -162], [146, -140], [156, -94], [134, -60]]);
    s += `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${WYV}"/></clipPath></defs>`;
    s += curvePlates([[-96, 0], [-100, -72], [-36, -122], [30, -122]], [.4, .54, .68, .82, .95], 20, 16, col.dark) + curvePlates([[30, -122], [98, -122], [134, -72], [128, 0]], [.1, .24, .38], 20, 16, col.dark);
    s += `<path d="${WYV}" fill="${col.body}" ${S(2.6)}/><g clip-path="url(#${clip})"><rect x="-110" y="-130" width="250" height="130" fill="url(#${pat})"/></g>`;
    return s;
  }
  // in front of the hoard: the tail with its spade tip, the two feet, the near wing wrapped over like a cloak, the head
  function wyvernFront(col, live, coin) {
    const t = tube([[120, -24], [150, -2], [146, 30], [108, 50], [56, 58]], 26, 9, 12);
    let s = `<path d="${t.d}" fill="${col.body}" ${S(2.6)}/>` + tubeBelly(t, col, .08, .96) + tubeScales(t, col, 15, .1, .85);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}><path d="M-2,0 C4,-10 14,-16 26,-14 C22,-6 22,6 26,14 C14,16 4,10 -2,0Z" fill="${col.dark}" ${S(2.2)}/></g></g>`;
    const tail = `<g${anim(live, "rm-tailcurl")} style="transform-origin:110px -20px">${s}</g>`;
    // talons: three long claws
    const foot = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="12" fill="${col.body}" ${S(2.4)}/>` + [-12, 0, 12].map((d) => `<path d="M${x + d - 4},${y + 8} C${x + d - 3},${y + 18} ${x + d + 3},${y + 18} ${x + d + 5},${y + 9}" fill="${col.belly}" ${S(1.8)}/>`).join("");
    // the near wing wraps the lower front of the body like a cloak (the back, its plates and a blanket show above it)
    const cloak = batWing(col, [-60, -66], [-26, -100], [[-26, -100], [52, -90], [110, -58], [100, 2], [30, 8], [-50, 4]]);
    const head = `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-104px 0px"><g transform="translate(-104 -40) rotate(-6)">${wyvernHead(col, live, MOOD)}</g></g></g>`;
    return tail + cloak + foot(-16, 6) + foot(58, 8) + coin(-40, 10, 1) + coin(-28, 16, 2) + head;
  }

  // ---------- the Feathered Serpent: a coiled serpent with a feather crest, feathered wings and a feather fan tail ----------
  // one feather: from its quill (x, y) pointing at angle a (degrees), length l
  const feather = (x, y, a, l, fill, spine, sw = 2) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="M0,0 C${f1(l * .25)},${f1(-l * .2)} ${f1(l * .8)},${f1(-l * .16)} ${l},0 C${f1(l * .8)},${f1(l * .16)} ${f1(l * .25)},${f1(l * .2)} 0,0Z" fill="${fill}" ${S(sw)}/>` +
    `<path d="M2,0 H${f1(l * .82)}" stroke="${spine}" stroke-width="1.8" stroke-linecap="round"/></g>`;
  function featherCrest(col) {
    let s = "";
    for (let i = 0; i < 7; i++) { const a = -150 + i * 20, r = i % 2 ? 30 : 38; s += feather(Math.cos(a * Math.PI / 180) * 18, -10 + Math.sin(a * Math.PI / 180) * 18, a, r, i % 2 ? col.mane : col.mem, col.dark); }
    return s;
  }
  function featheredHead(col, live, m = 0) {
    return featherCrest(col) +
      `<path d="M-46,0 C-46,-28 -24,-38 0,-38 C24,-38 46,-28 46,0 C46,24 26,36 0,36 C-26,36 -46,24 -46,0Z" fill="${col.body}" ${S(2.6)}/>` +
      // feather "brows" over the closed eyes, and a soft scale cap
      `<path d="M-40,-14 C-34,-26 -18,-26 -10,-18 C-20,-20 -30,-18 -40,-14Z M40,-14 C34,-26 18,-26 10,-18 C20,-20 30,-18 40,-14Z" fill="${col.mane}" ${S(2)}/>` +
      `<path d="M-12,-28 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0" fill="none" stroke="${col.scale}" stroke-width="2.2" stroke-linecap="round"/>` +
      sleepyEyes(22, -6) + blush(35, 9, 7.5 + m * 1.5, 4.6 + m) +
      `<path d="M-26,18 C-26,6 26,6 26,18 C26,32 -26,32 -26,18Z" fill="${col.belly}" ${S(2.2)}/><path d="M-9,13 c-3,-3 1,-6 4,-3 M9,13 c3,-3 -1,-6 -4,-3" fill="none" ${S(2.2)}/>${mouth(24, 8, m)}` + smoke(9, 7, live);
  }
  // a folded feathered wing: rows of feathers lying back along it, longest at the tip
  function featherWing(col, x, y, a, k) {
    let s = `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">`;
    [[0, 64, col.dark], [8, 52, col.mem], [16, 40, col.mane]].forEach(([dy, l, f], row) => {
      for (let i = 5; i >= 0; i--) s += feather(i * 14 - 6, dy - i * 4 + row * 2, -12 + i * 2, l - i * 3, f, row ? col.dark : col.mem, 2 / k);
    });
    s += `<path d="M-10,4 C10,-12 50,-24 80,-22" fill="none" stroke="${INK}" stroke-width="${f1(9 / k)}" stroke-linecap="round"/><path d="M-10,4 C10,-12 50,-24 80,-22" fill="none" stroke="${col.body}" stroke-width="${f1(5 / k)}" stroke-linecap="round"/>`;
    return s + "</g>";
  }
  const FEATH_COIL = [[-112, -6], [-104, -56], [-56, -96], [16, -106], [84, -86], [122, -44], [126, 4]];
  function featherTube(t, col) {
    let s = "";
    for (let i = 3; i < t.c.length - 1; i += 6) { const u = upSide(t, i), [nx, ny] = t.N[i], p = t.c[i], w = t.Wd[i]; s += plate(p[0] + nx * u * w * .42, p[1] + ny * u * w * .42, nx * u, ny * u, w * .44, w * .4, col.mane, 2); }
    return s + `<path d="${t.d}" fill="${col.body}" ${S(2.6)}/>` + tubeBelly(t, col) + tubeScales(t, col, 15, .02, .98);
  }
  function featheredBack(col, live) {
    const t = tube(FEATH_COIL, 44, 36, 12);
    // the far wing raised behind (the near wing, folded along the top of the coil, is in front, over any blanket)
    return featherWing(col, 40, -116, -34, .95) + featherTube(t, col);
  }
  function featheredFront(col, live, coin) {
    const t = tube([[-72, 30], [-20, 54], [58, 60], [118, 44], [144, 12], [146, -20]], 34, 14, 12);
    let s = featherTube(t, col);
    const wing = featherWing(col, -46, -96, 6, 1.12);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    // the tail: a fan of long feathers
    let fan = ""; [-46, -24, -2, 20, 42].forEach((a, i) => { fan += feather(0, 0, a, i % 2 ? 46 : 56, i % 2 ? col.mane : col.mem, col.dark); });
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}>${fan}</g></g>`;
    s = `<g${anim(live, "rm-tailcurl")} style="transform-origin:60px 40px">${s}</g>`;
    s = wing + s + coin(-76, 26, 0) + coin(-60, 32, 1) + coin(-92, 34, 2) + coin(-74, 38, 1) + coin(-54, 42, 0);
    s += `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-120px 10px"><g transform="translate(-120 -36) rotate(-4) scale(1.08)">${featheredHead(col, live, MOOD)}</g></g></g>`;
    return s;
  }

  // ---------- the blanket, over the dragon's back (it rises and falls with the breath) ----------
  const DRAPES = {
    classic: { top: [[-98, -64], [-80, -110], [-20, -130], [50, -126], [100, -100], [120, -60]], x0: -100, x1: 122, yb: -34 },
    long: { top: [[-84, -100], [-56, -148], [8, -166], [66, -140], [98, -96]], x0: -86, x1: 100, yb: -90 },
    baby: { top: [[-66, -108], [-24, -146], [40, -152], [104, -134], [144, -88]], x0: -70, x1: 146, yb: -40 },
    wyvern: { top: [[-62, -100], [-14, -126], [50, -128], [104, -108], [130, -70]], x0: -64, x1: 132, yb: -46 },
    feathered: { top: [[-94, -70], [-50, -112], [16, -124], [84, -104], [128, -60]], x0: -96, x1: 130, yb: -34 },
  };
  // (picky run2) the blankets at the house quilts' level: the Patchwork in the cottage's muted patches with calico
  // dots and running stitches; the Knitted in bold rows of V stitches; the Royal Velvet with a couched
  // gold-thread lattice and little fleurs
  function blanketPattern(b, pid) {
    let pat;
    if (b.id === "quilt") pat = `<pattern id="${pid}" width="36" height="36" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#d6a698"/><rect x="18" width="18" height="18" fill="#efe4cc"/><rect y="18" width="18" height="18" fill="#b7bf9f"/><rect x="18" y="18" width="18" height="18" fill="#a9b7c4"/>` +
      `<circle cx="5" cy="5" r="1.2" fill="#efe4cc"/><circle cx="13" cy="11" r="1.2" fill="#efe4cc"/><path d="M22,5 l2,2 M29,11 l2,2" stroke="#d6a698" stroke-width="1.1" stroke-linecap="round"/>` +
      `<circle cx="27" cy="27" r="3" fill="#efe4cc" stroke="#7d8fa0" stroke-width=".8"/>` +
      `<path d="M18,0 V36 M0,18 H36" stroke="#5a3e2a" stroke-width="1" opacity=".35"/><path d="M18,1 V35 M1,18 H35" stroke="#f5ecd6" stroke-width="1" stroke-dasharray="2.4 2.4" transform="translate(1.6 1.6)"/></pattern>`;
    else if (b.id === "knit") pat = `<pattern id="${pid}" width="20" height="12" patternUnits="userSpaceOnUse"><rect width="20" height="12" fill="${b.base}"/>` +
      `<path d="M1,2 L5,9 L9,2 M11,2 L15,9 L19,2" fill="none" stroke="#5f7a9c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(.6 .8)"/>` +
      `<path d="M1,2 L5,9 L9,2 M11,2 L15,9 L19,2" fill="none" stroke="#c4d4e2" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></pattern>`;
    else if (b.id === "starry") pat = `<pattern id="${pid}" width="44" height="40" patternUnits="userSpaceOnUse"><rect width="44" height="40" fill="${b.base}"/><path d="M11,5 l2,5 5,.6 -3.8,3.4 1.1,5 -4.3,-2.6 -4.3,2.6 1.1,-5 -3.8,-3.4 5,-.6Z M33,24 l1.6,4 4,.5 -3,2.7 .9,4 -3.5,-2 -3.5,2 .9,-4 -3,-2.7 4,-.5Z" fill="#d4a843"/><path d="M33,8 a4,4 0 1 0 4,5 a3,3 0 1 1 -4,-5Z" fill="#efe4cc"/></pattern>`;
    else pat = `<pattern id="${pid}" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="${b.base}"/><path d="M15,6 L19,15 L15,24 L11,15Z" fill="#7e5272"/>` +
      `<path d="M0,0 L30,30 M30,0 L0,30" stroke="#c9a050" stroke-width="1.1" opacity=".75"/><path d="M0,0 L30,30 M30,0 L0,30" stroke="#a8823a" stroke-width=".5" stroke-dasharray="1 2" opacity=".9"/>` +
      `<path d="M15,12.6 l1.4,2.4 -1.4,2.4 -1.4,-2.4Z M0,0 m-2,0 l2,-2 2,2 -2,2Z M30,30 m-2,0 l2,-2 2,2 -2,2Z M30,0 m-2,0 l2,-2 2,2 -2,2Z M0,30 m-2,0 l2,-2 2,2 -2,2Z" fill="#d9b45a"/></pattern>`;
    return pat;
  }
  function blanket(b, kind, api) {
    if (!b || b.id === "none") return "";
    if (kind === "long" || kind === "feathered") return longBlanket(b, api);
    const D = DRAPES[kind] || DRAPES.classic, n = 6, sw = (D.x1 - D.x0) / n;
    let d = "M" + pts(through(D.top, 8)) + ` L${D.x1},${D.yb}`;
    const tips = [];
    for (let i = 0; i < n; i++) { const xa = D.x1 - i * sw, xb = xa - sw; d += ` Q${f1(xa - sw / 2)},${D.yb + 18} ${f1(xb)},${D.yb}`; tips.push([xa - sw / 2, D.yb + 9]); }
    d += "Z";
    const pid = api.uid("bp"), cid = api.uid("bk");
    const pat = blanketPattern(b, pid);
    let s = `<defs>${pat}<clipPath id="${cid}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="url(#${pid})"/>`;
    s += `<g clip-path="url(#${cid})">` +
      `<path d="M${D.x0 - 10},${D.yb + 4} H${D.x1 + 10}" stroke="${b.trim}" stroke-width="10"/>` + (b.id === "knit" ? `<path d="M${D.x0 - 10},${D.yb + 1} H${D.x1 + 10} M${D.x0 - 10},${D.yb + 7} H${D.x1 + 10}" stroke="#7d97b5" stroke-width="1.2" stroke-dasharray="2 2"/>` : "") + `</g><path d="${d}" fill="none" ${S(2.6)}/>`;
    if (b.id === "velvet") s += tips.map(([x, y]) => `<path d="M${f1(x)},${y + 6} l-4,13 h8z" fill="${GOLD}" ${S(1.8)}/><circle cx="${f1(x)}" cy="${y + 6}" r="3.4" fill="${GOLD}" ${S(1.6)}/>`).join("");

    return s;
  }

  // the Long dragon's blanket: a band laid along the top of its arch, its hem hanging a little on the lower side
  function longBlanket(b, api) {
    const c = through(SERP_BACK, 12), seg = c.slice(Math.round(c.length * .05), Math.round(c.length * .4));
    const t = tube(seg, 54, 54, 1), pid = api.uid("bp");
    let s = `<defs>${blanketPattern(b, pid)}</defs>`;
    // the hem: soft scallops along the lower (inner) edge
    for (let i = 2; i < t.c.length - 1; i += 3) { const u = -upSide(t, i), [nx, ny] = t.N[i], p = t.c[i]; s += `<circle cx="${f1(p[0] + nx * u * 27)}" cy="${f1(p[1] + ny * u * 27)}" r="8" fill="${b.trim}" ${S(2)}/>`; }
    // round ends, so it reads as a soft blanket laid over the arch
    s += [0, t.c.length - 1].map((i) => `<circle cx="${f1(t.c[i][0])}" cy="${f1(t.c[i][1])}" r="27" fill="url(#${pid})" ${S(2.6)}/>`).join("") + `<path d="${t.d}" fill="url(#${pid})"/>`;
    s += `<path d="M${pts(t.L)}" fill="none" ${S(2.6)}/><path d="M${pts(t.R)}" fill="none" ${S(2.6)}/>`;
    const ends = [0, t.c.length - 1].map((i) => t.c[i]);
    if (b.id === "velvet") s += ends.map(([x, y]) => `<path d="M${f1(x)},${f1(y + 26)} l-5,16 h10z" fill="${GOLD}" ${S(1.8)}/><circle cx="${f1(x)}" cy="${f1(y + 26)}" r="4" fill="${GOLD}" ${S(1.6)}/>`).join("");
    return s;
  }
  // ---------- the hoard ----------
  const COINS = {
    gold: { base: "#d9b45a", fills: ["#e2c06a", "#d9b45a", "#e8cc80"], line: GOLD2 },
    silver: { base: "#cfd0c8", fills: ["#dcdcd4", "#d2d3ca", "#e4e4dc"], line: "#8f9088" },
  };
  const GEMS = ["#b85a4a", "#7d97b5", "#97b872", "#b08aa2", "#e8a33a", "#c98478"];
  function top(x, P) {   // the top of the hoard at x
    const e = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 2;
    if (x < 84) return 576 + (P - 576) * e((x - 8) / 76);
    if (x > 338) return 576 + (P - 576) * e((384 - x) / 46);
    return P;
  }
  function mound(P, cs, style) {
    let d = "M8,580";
    for (let x = 8; x <= 384; x += 4) d += ` L${x},${f1(top(x, P) + 2 - 3.2 * Math.abs(Math.sin((x + 3) / 8.5)))}`;
    let s = `<path d="${d} L384,580Z" fill="${cs.base}" ${S(2.6)}/>`;
    // (strict Picky) a real heap: overlapping coins of mixed sizes at angles, each with a rim; some stand on edge.
    // Back rows first, so the nearer coins overlap them. A fixed seed keeps it the same on every visit.
    const rn = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    let i = 0;
    for (let y = P + 9; y < 576; y += 7.5) {
      for (let x = 4 + rn(i++) * 12; x < 390; x += 13 + rn(i++) * 9) {
        const yy = y + rn(i++) * 5 - 2.5;
        if (yy < top(x, P) + 6) continue;
        const r = 5.5 + rn(i++) * 4.5 + (yy - P) * .012, a = f1(rn(i++) * 44 - 22), f = cs.fills[Math.floor(rn(i++) * 3)], X = f1(x), Y = f1(yy);
        if (rn(i++) < .06) s += `<g transform="rotate(${f1(a * .5)} ${X} ${Y})"><ellipse cx="${X}" cy="${f1(yy - r * .9)}" rx="${f1(r * .82)}" ry="${f1(r)}" fill="${f}" stroke="${cs.line}" stroke-width="1.5"/>` +
          `<ellipse cx="${X}" cy="${f1(yy - r * .9)}" rx="${f1(r * .5)}" ry="${f1(r * .62)}" fill="none" stroke="${cs.line}" stroke-width="1.1" opacity=".7"/></g>`;
        else s += `<g transform="rotate(${a} ${X} ${Y})"><ellipse cx="${X}" cy="${Y}" rx="${f1(r)}" ry="${f1(r * .42)}" fill="${f}" stroke="${cs.line}" stroke-width="1.5"/>` +
          `<ellipse cx="${X}" cy="${f1(yy - .3)}" rx="${f1(r * .6)}" ry="${f1(r * .24)}" fill="none" stroke="${cs.line}" stroke-width="1.1" opacity=".7"/></g>`;
      }
    }
    // a gold chain draped over the heap with a jewel on its end, a rolled-up scroll tied with a ribbon, loose jewels
    const chain = (x0, y0, cx, cy, x1, y1) => {
      let c = "";
      for (let t = 0, n = 0; t <= 1.001; t += .07, n++) {
        const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1, y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1;
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy), ang = f1(Math.atan2(dy, dx) * 180 / Math.PI);
        c += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="4.4" ry="${n % 2 ? 1.2 : 2.6}" transform="rotate(${ang} ${f1(x)} ${f1(y)})" fill="none" stroke="${INK}" stroke-width="3.4"/>` +
          `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="4.4" ry="${n % 2 ? 1.2 : 2.6}" transform="rotate(${ang} ${f1(x)} ${f1(y)})" fill="none" stroke="${GOLD}" stroke-width="1.6"/>`;
      }
      return c + sgem(x1 + 3, y1 + 7, 15, "red");
    };
    const scroll = (x, y, a) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 17}" y="${y - 6}" width="34" height="12" fill="#efe4cc" ${thin(1.6)}/>` +
      `<path d="M${x - 12},${y - 2} H${x + 12} M${x - 12},${y + 2} H${x + 6}" stroke="#b9a37a" stroke-width="1.2"/>` +
      `<ellipse cx="${x - 17}" cy="${y}" rx="3.4" ry="7" fill="#e2d3ae" ${thin(1.6)}/><ellipse cx="${x + 17}" cy="${y}" rx="3.4" ry="7" fill="#e2d3ae" ${thin(1.6)}/>` +
      `<path d="M${x - 1.5},${y - 6.5} V${y + 6.5}" stroke="#b85a4a" stroke-width="3.2"/><path d="M${x - 1},${y + 6} l-4,7 M${x - 1},${y + 6} l3,7" stroke="#b85a4a" stroke-width="2.2" stroke-linecap="round"/></g>`;
    s += chain(62, P + 64, 96, P + 84, 132, P + 70) + scroll(156, P + 100, -8) +
      sgem(74, P + 70, 18, "blue", -8) + sgem(322, P + 74, 17, "green", 6) + sgem(200, Math.min(P + 118, 578), 18, "purple", -4) + sgem(292, Math.min(P + 112, 580), 16, "yellow", 10);
    // (Jaime: show the Sparkle Swap gems off) a Sparkle Gems hoard is strewn with them, all over the heap
    if (style === "gems") {
      for (let j = 0; j < 16; j++) {
        const gx = 24 + rn(900 + j) * 344, gy = Math.max(top(gx, P) + 12, P + 14 + rn(950 + j) * (560 - P - 20));
        if (gy > 568 || (gx > 50 && gx < 182 && gy > P + 52 && gy < P + 116)) continue;   // clear of the chain and the scroll
        s += sgem(gx, gy, 13 + rn(980 + j) * 6, SGK[j % SGK.length], Math.round(rn(990 + j) * 30 - 15));
      }
    }
    return s;
  }
  const coinAt = (cs) => (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="4.4" fill="${cs.fills[i % 3]}" ${S(1.8)}/><ellipse cx="${x}" cy="${y - .6}" rx="5.6" ry="2.2" fill="none" stroke="${cs.line}" stroke-width="1.6"/>`;
  const P_ = {
    stack(x, y, cs) {
      return `<path d="M${x - 11},${y - 13} V${y} A11,4.6 0 0 0 ${x + 11},${y} V${y - 13}Z" fill="${cs.fills[0]}" ${S(2)}/><path d="M${x - 11},${y - 4} A11,4.6 0 0 0 ${x + 11},${y - 4} M${x - 11},${y - 8.5} A11,4.6 0 0 0 ${x + 11},${y - 8.5}" fill="none" stroke="${cs.line}" stroke-width="1.6"/>` +
        `<ellipse cx="${x}" cy="${y - 13}" rx="11" ry="4.6" fill="${cs.fills[2]}" ${S(2)}/>`;
    },
    coin(x, y, cs) {   // a big coin standing on its edge
      return `<circle cx="${x}" cy="${y - 12}" r="12" fill="${cs.fills[2]}" ${S(2.2)}/><circle cx="${x}" cy="${y - 12}" r="7.6" fill="none" stroke="${cs.line}" stroke-width="1.8"/>` +
        `<path d="M${x},${y - 16} l1.4,2.8 3,.4 -2.2,2.1 .5,3 -2.7,-1.4 -2.7,1.4 .5,-3 -2.2,-2.1 3,-.4Z" fill="${cs.line}"/>`;
    },
    gem(x, y, cs, i) { return sgem(x, y - 12, 25, SGK[i % SGK.length]); },
    crown(x, y) {
      return `<path d="M${x - 15},${y} L${x - 17},${y - 20} L${x - 8},${y - 11} L${x},${y - 25} L${x + 8},${y - 11} L${x + 17},${y - 20} L${x + 15},${y}Z" fill="${GOLD}" ${S(2.2)}/>` +
        `<path d="M${x - 15},${y - 5} H${x + 15}" stroke="${GOLD2}" stroke-width="2"/><circle cx="${x}" cy="${y - 11}" r="3.2" fill="#b85a4a" ${S(1.6)}/><circle cx="${x}" cy="${y - 26}" r="2.6" fill="${GOLD}" ${S(1.6)}/>`;
    },
    goblet(x, y) {
      return `<path d="M${x - 12},${y - 30} H${x + 12} C${x + 12},${y - 18} ${x + 6},${y - 13} ${x},${y - 13} C${x - 6},${y - 13} ${x - 12},${y - 18} ${x - 12},${y - 30}Z" fill="${GOLD}" ${S(2.2)}/>` +
        `<path d="M${x - 2.5},${y - 13} H${x + 2.5} V${y - 4} H${x - 2.5}Z" fill="${GOLD}" ${S(2)}/>` +
        `<ellipse cx="${x}" cy="${y - 2}" rx="9" ry="3.4" fill="${GOLD}" ${S(2)}/><circle cx="${x}" cy="${y - 22}" r="3" fill="#7d97b5" ${S(1.6)}/>`;
    },
    // (picky run2: "one-tone gold silhouettes on gold coins") the chess pieces come in the two sets, ivory and walnut,
    // each with a lit edge, so they stand off the gold
    pawn(x, y, cs, i, f = CHESS(i)) {
      return `<path d="M${x - 7},${y} C${x - 6},${y - 9} ${x - 3.5},${y - 12} ${x - 3.5},${y - 14} H${x + 3.5} C${x + 3.5},${y - 12} ${x + 6},${y - 9} ${x + 7},${y}Z" fill="${f}" ${S(2)}/><circle cx="${x}" cy="${y - 18}" r="5.6" fill="${f}" ${S(2)}/>` +
        `<path d="M${x - 2.6},${y - 20.6} a3.4,3.4 0 0 1 2.6,-1.4 M${x - 4.6},${y - 2} C${x - 4},${y - 7} ${x - 2.4},${y - 10} ${x - 2},${y - 12}" fill="none" stroke="${LIT(f)}" stroke-width="1.3" stroke-linecap="round"/>` +
        `<ellipse cx="${x}" cy="${y}" rx="9" ry="3.2" fill="${f}" ${S(2)}/><path d="M${x - 5},${y - 14} H${x + 5}" ${S(2.4)}/><path d="M${x - 5},${y - 14} H${x + 5}" stroke="${f}" stroke-width="1"/>`;
    },
    king(x, y, cs, i, f = CHESS(i)) {
      return `<path d="M${x - 7},${y} C${x - 6},${y - 12} ${x - 4.5},${y - 18} ${x - 7},${y - 25} H${x + 7} C${x + 4.5},${y - 18} ${x + 6},${y - 12} ${x + 7},${y}Z" fill="${f}" ${S(2)}/>` +
        `<path d="M${x - 7},${y - 25} L${x - 8},${y - 33} L${x - 3.5},${y - 28.5} L${x},${y - 35} L${x + 3.5},${y - 28.5} L${x + 8},${y - 33} L${x + 7},${y - 25}Z" fill="${f}" ${S(2)}/>` +
        `<path d="M${x - 4.4},${y - 3} C${x - 3.6},${y - 12} ${x - 2.6},${y - 17} ${x - 4.4},${y - 23}" fill="none" stroke="${LIT(f)}" stroke-width="1.3" stroke-linecap="round"/><path d="M${x - 6},${y - 22} H${x + 6}" stroke="${GOLD2}" stroke-width="1.6"/>` +
        `<ellipse cx="${x}" cy="${y}" rx="9.5" ry="3.4" fill="${f}" ${S(2)}/>`;
    },
    knight(x, y, cs, i, f = "#f5ecd6") {   // the Chess Pals horse head, on a round base
      return `<g transform="translate(${x} ${y - 15}) scale(.78)"><path d="M-12,16 H14 C14,4 8,0 10,-8 C12,-16 2,-22 -6,-18 L-8,-22 L-12,-14 C-18,-8 -16,0 -10,-2 C-6,-4 -2,-6 0,-4 C-4,2 -12,8 -12,16Z" fill="${f}" ${S(2.4)}/>` +
        `<circle cx="-2" cy="-12" r="2" fill="${INK}"/><path d="M4,-14 C8,-8 9,0 8,8" fill="none" stroke="${GOLD2}" stroke-width="2.2" stroke-linecap="round"/></g><ellipse cx="${x}" cy="${y}" rx="10" ry="3.6" fill="${f}" ${S(2)}/>`;
    },
    // (picky run2: "one pip per card") a real card: a thin inner border, small suit pips in two corners and a big
    // one in the middle
    card(x, y, cs, i) {
      const a = [-14, 8, -4, 16][i % 4], red = "#b85a4a";
      const heart = (hx, hy, k) => `<path d="M${hx},${hy + 6 * k} C${hx - 8 * k},${hy} ${hx - 5 * k},${hy - 7 * k} ${hx},${hy - 3 * k} C${hx + 5 * k},${hy - 7 * k} ${hx + 8 * k},${hy} ${hx},${hy + 6 * k}Z" fill="${red}"/>`;
      const diam = (hx, hy, k) => `<path d="M${hx},${hy - 7 * k} L${hx + 5.5 * k},${hy} L${hx},${hy + 7 * k} L${hx - 5.5 * k},${hy}Z" fill="${red}"/>`;
      const pip = i % 2 ? heart : diam;
      return `<g transform="rotate(${a} ${x} ${y})"><rect x="${x - 10}" y="${y - 28}" width="20" height="27" rx="3.4" fill="#f5ecd6" ${S(2)}/><rect x="${x - 7.6}" y="${y - 25.6}" width="15.2" height="22.2" rx="1.6" fill="none" stroke="#c9a46a" stroke-width=".9"/>` +
        pip(x, y - 15, .9) + pip(x - 5, y - 22, .36) + pip(x + 5, y - 7, .36) + `</g>`;
    },
    pearls(x, y) {
      // (picky run2: the sheen was the same cream as the pearl) pearls with a shaded side and a bright glint
      return [[-7, -5], [6, -6], [0, -14]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="6.4" fill="#efe8dc" ${S(2)}/><path d="M${x + dx + 5.2},${y + dy - 1.6} a5.4,5.4 0 0 1 -7.6,6.4 a6,6 0 0 0 7.6,-6.4Z" fill="#cfc4b0"/>` +
        `<circle cx="${x + dx - 2.2}" cy="${y + dy - 2.4}" r="1.8" fill="#fffdf8"/>`).join("");
    },
  };
  const CHESS = (i) => (i === 0 || i === 4 ? "#6a4a34" : "#f5ecd6"), LIT = (f) => (f === "#6a4a34" ? "#a07a5a" : f === "#f5ecd6" ? "#fffdf8" : "#f0d68a");
  const PIECES = {
    gold: ["stack", "crown", "goblet", "coin", "stack", "coin"],
    gems: ["gem", "gem", "stack", "gem", "gem", "coin"],
    royal: ["crown", "goblet", "coin", "crown", "goblet", "stack"],
    chess: ["king", "pawn", "king", "knight", "pawn", "stack"],
    cards: ["card", "card", "coin", "card", "card", "stack"],
    silver: ["pearls", "stack", "pearls", "coin", "pearls", "stack"],
  };
  // where the pieces sit: x, and how far down the front of the hoard (0 at its top, 1 at the floor).
  // (picky run2) every spot is where it shows: clear of the Sweet Dreams pin along the bottom middle, the plush, the
  // paws and the tail; the last, small one peeks out between the plush and the right paw
  const SPOTS = [[50, .7], [86, .44], [128, .5], [168, .16], [186, .56], [286, .36]];
  // the serpents (Long, Feathered) lay their tail tuft or feather fan across the middle, so theirs go round it: two
  // low on the left, two to the right of the plush
  const SERPENT_SPOTS = [[46, .7], [80, .4], [104, .76], [282, .24], [318, .32], [300, .5]];
  function hoardPieces(style, P, cs, dk) {
    const kind = PIECES[style] || PIECES.gold;
    // the Little Pile leaves only a thin strip between the paws and the pin: its pieces sit a little smaller, and the
    // second one drops below the claws
    const k = P > 460 ? 1 : 1.25;
    // the Wyvern's plush sits further left, over the third and fourth spots: those two go either side of it
    const spots = dk === "long" || dk === "feathered" ? SERPENT_SPOTS : dk === "wyvern" ? SPOTS.map((p, i) => i === 2 ? [104, .7] : i === 3 ? [232, .3] : p)
      : k === 1 ? SPOTS.map((p, i) => i === 1 ? [96, .86] : p) : SPOTS;
    return spots.map(([x, v], i) => { const y = Math.round(P + 22 + v * (560 - P - 22)); return `<g transform="translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})">${P_[kind[i]](x, y, cs, i)}</g>`; }).join("");
  }
  const twinkle = (x, y, delay) => `<path class="rm-anim rm-twinkle" style="transform-origin:${x}px ${y}px;animation-delay:${delay}s" d="M${x},${y - 10} L${x + 2.5},${y - 2.5} L${x + 10},${y} L${x + 2.5},${y + 2.5} L${x},${y + 10} L${x - 2.5},${y + 2.5} L${x - 10},${y} L${x - 2.5},${y - 2.5}Z" fill="#f5ecd6" ${S(1.8)}/>`;

  // ---------- the special treasure, at the front right (its bottom at y) ----------
  function treasure(id, col, x, y, live) {
    if (id === "egg") {
      return `<g${anim(live, "rm-rock")} style="transform-origin:${x}px ${y - 16}px"><path d="M${x},${y - 82} C${x + 22},${y - 82} ${x + 30},${y - 46} ${x + 26},${y - 30} C${x + 22},${y - 14} ${x - 22},${y - 14} ${x - 26},${y - 30} C${x - 30},${y - 46} ${x - 22},${y - 82} ${x},${y - 82}Z" fill="${col.mem}" ${S(2.6)}/>` +
        `<path d="M${x - 14},${y - 60} a7,7 0 0 1 14,0 a7,7 0 0 1 14,0 M${x - 21},${y - 44} a7,7 0 0 1 14,0 a7,7 0 0 1 14,0 a7,7 0 0 1 14,0 M${x - 14},${y - 28} a7,7 0 0 1 14,0 a7,7 0 0 1 14,0" fill="none" stroke="${col.body}" stroke-width="2.6" stroke-linecap="round"/>` +
        // (picky run2: "plain peach egg") speckles in the dragon's dark tone, a few gold flecks, a shaded side
        `<path d="M${x + 22},${y - 58} C${x + 28},${y - 44} ${x + 26},${y - 30} ${x + 18},${y - 22} C${x + 24},${y - 34} ${x + 24},${y - 48} ${x + 22},${y - 58}Z" fill="${col.dark}" opacity=".3"/>` +
        [[-12, -68, 1.6], [6, -66, 1.2], [16, -56, 1.4], [-18, -52, 1.2], [-4, -36, 1.6], [12, -36, 1.2], [20, -42, 1], [-14, -34, 1]].map(([dx, dy, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="${col.dark}" opacity=".75"/>`).join("") +
        [[10, -50]].map(([dx, dy]) => `<path d="M${x + dx},${y + dy - 2.4} l.8,1.6 1.6,.8 -1.6,.8 -.8,1.6 -.8,-1.6 -1.6,-.8 1.6,-.8Z" fill="#f0d68a"/>`).join("") +
        `<path d="M${x - 8},${y - 72} C${x - 4},${y - 76} ${x + 2},${y - 76} ${x + 5},${y - 74}" fill="none" stroke="#f5ecd6" stroke-width="3.2" stroke-linecap="round"/><path d="M${x - 15},${y - 62} C${x - 16},${y - 58} ${x - 17},${y - 54} ${x - 17},${y - 50}" fill="none" stroke="#f5ecd6" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>` +
        `<path d="M${x - 36},${y - 22} C${x - 30},${y + 2} ${x + 30},${y + 2} ${x + 36},${y - 22}Z" fill="${GOLD}" ${S(2.6)}/>` +
        `<path d="M${x - 24},${y - 12} H${x + 24}" stroke="${GOLD2}" stroke-width="2.2"/><path d="M${x - 30},${y - 18} C${x - 20},${y - 13} ${x + 20},${y - 13} ${x + 30},${y - 18}" fill="none" stroke="#f0d68a" stroke-width="1.6" stroke-linecap="round"/>` +
        [-20, -8, 4, 16].map((dx) => `<circle cx="${x + dx + 2}" cy="${y - 7}" r="1.4" fill="#b85a4a" ${S(.8)}/>`).join("") + `<ellipse cx="${x}" cy="${y - 1}" rx="18" ry="4" fill="${GOLD2}" ${S(2)}/>`;
    }
    if (id === "crown") return cushion({ c: "#b85a4a", t: GOLD }, x, y - 4, 76) + `<g transform="translate(${x} ${y - 30}) scale(1.5)">${P_.crown(0, 0)}</g>`;
    if (id === "harp") {
      // (picky run1: the strings stopped in mid-air) each string runs from the base up to the neck: its top is found on
      // the neck curve, with a little tuning peg there; a darker gilt line inside the frame for a carved look
      const neck = (dx) => { let best = [0, 1e9]; for (let k = 0; k <= 60; k++) { const t = k / 60, u = 1 - t;
        const cx = u * u * u * -16 + 3 * u * u * t * -6 + 3 * u * t * t * 10 + t * t * t * 26, cy = u * u * u * -84 + 3 * u * u * t * -70 + 3 * u * t * t * -62 + t * t * t * -30;
        if (Math.abs(cx - dx) < Math.abs(best[0] - dx) || best[1] === 1e9) best = [cx, cy]; } return best[1]; };
      let st = ""; for (let i = 0; i < 6; i++) { const dx = -11 + i * 6.4, top = neck(dx) + 4.4;
        st += `<path d="M${f1(x + dx)},${y - 11} V${f1(y + top)}" stroke="#f5ecd6" stroke-width="1.8"/><circle cx="${f1(x + dx)}" cy="${f1(y + top - .6)}" r="1.6" fill="#a8823a"/>`; }
      const fr = `M${x - 20},${y - 6} C${x - 26},${y - 40} ${x - 24},${y - 70} ${x - 16},${y - 84} C${x - 6},${y - 70} ${x + 10},${y - 62} ${x + 26},${y - 30} L${x + 22},${y - 6}Z`;
      // (picky run2: "thin one-tone frame, gold on gold") a heavier frame in two gilts (a deep gilt body, a lit edge),
      // a walnut soundbox base with gilt banding, a carved scroll at the crown with its ruby, and a dark backing
      // behind the strings so they read against the coins
      const back = `M${x - 18},${y - 10} C${x - 22},${y - 40} ${x - 20},${y - 66} ${x - 15},${y - 78} C${x - 6},${y - 66} ${x + 8},${y - 58} ${x + 22},${y - 30} L${x + 20},${y - 10}Z`;
      return `<path d="${back}" fill="#6a4a34" opacity=".55"/>${st}<path d="${fr}" fill="none" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/><path d="${fr}" fill="none" stroke="#b08a3e" stroke-width="7.4" stroke-linejoin="round"/>` +
        `<path d="${fr}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round" transform="translate(-1.2 -1.2)"/><path d="${fr}" fill="none" stroke="#f0d68a" stroke-width="1" stroke-linejoin="round" stroke-dasharray="3 6" transform="translate(-1.6 -1.6)"/>` +
        `<path d="M${x - 16},${y - 84} C${x - 26},${y - 88} ${x - 28},${y - 98} ${x - 20},${y - 100} C${x - 14},${y - 100} ${x - 14},${y - 94} ${x - 18},${y - 94}" fill="none" ${S(6.4)}/><path d="M${x - 16},${y - 84} C${x - 26},${y - 88} ${x - 28},${y - 98} ${x - 20},${y - 100} C${x - 14},${y - 100} ${x - 14},${y - 94} ${x - 18},${y - 94}" fill="none" stroke="#b08a3e" stroke-width="3"/>` +
        `<rect x="${x - 28}" y="${y - 12}" width="56" height="12" rx="4" fill="#8a5a3a" ${S(2.2)}/><path d="M${x - 26},${y - 8} H${x + 26}" stroke="${GOLD}" stroke-width="2"/><path d="M${x - 22},${y - 3.4} c5,1 9,-1 14,0 M${x + 4},${y - 3.4} c5,1 9,-1 14,0" fill="none" stroke="#6a4430" stroke-width="1"/>` +
        `<circle cx="${x - 16}" cy="${y - 86}" r="4.4" fill="#b85a4a" ${S(1.8)}/><circle cx="${x - 17.4}" cy="${y - 87.4}" r="1.2" fill="#f2c4bc"/>`;
    }
    if (id === "lamp") {
      // (picky run2: "one flat gold tone, gold on gold... the spout runs into the frame") a brass genie lamp on its own
      // little walnut stand, so it stands off the gold: a shaded belly, an engraved band with a ruby, a domed lid with a
      // sapphire finial, a curled handle, a spout that stops short of the frame, and a lilac wisp of magic curling up
      const BR = "#c99a48", BRD = "#9a7232", BRL = "#ecd28a", X = (d) => x - 16 + d, Yv = (d) => y + d;
      const hd = `M${X(-24)},${Yv(-42)} C${X(-40)},${Yv(-50)} ${X(-40)},${Yv(-26)} ${X(-24)},${Yv(-31)}`;
      const body = `M${X(-26)},${Yv(-39)} C${X(-26)},${Yv(-28)} ${X(-14)},${Yv(-25)} ${X(0)},${Yv(-25)} C${X(12)},${Yv(-25)} ${X(20)},${Yv(-30)} ${X(26)},${Yv(-36)} L${X(38)},${Yv(-49)} L${X(41)},${Yv(-54)} L${X(36)},${Yv(-54)} L${X(22)},${Yv(-43)} C${X(12)},${Yv(-47)} ${X(-20)},${Yv(-49)} ${X(-26)},${Yv(-39)}Z`;
      const wisp = `M${X(39)},${Yv(-56)} C${X(43)},${Yv(-62)} ${X(36)},${Yv(-66)} ${X(31)},${Yv(-64)} C${X(26)},${Yv(-62)} ${X(28)},${Yv(-56)} ${X(32)},${Yv(-58)}`;
      return `<g transform="translate(-12 0)"><path d="M${x - 30},${y - 15} L${x - 26},${y - 2} H${x + 26} L${x + 30},${y - 15}Z" fill="#7a4e34" ${S(2.2)}/><path d="M${x - 27},${y - 8} H${x + 27}" stroke="${BRASS}" stroke-width="2.2"/>` +
        `<path d="M${x - 24},${y - 2} V${y + 1} M${x + 24},${y - 2} V${y + 1}" ${S(4)}/><ellipse cx="${x}" cy="${y - 15}" rx="31" ry="5.4" fill="#8a5a3a" ${S(2.2)}/><path d="M${x - 22},${y - 16.4} C${x - 10},${y - 18.6} ${x + 8},${y - 18.6} ${x + 20},${y - 16.6}" fill="none" stroke="#a8754e" stroke-width="1.4"/></g>` +
        `<ellipse cx="${X(0)}" cy="${Yv(-18.4)}" rx="13" ry="3.6" fill="${BRD}" ${S(2)}/><path d="M${X(-6)},${Yv(-26)} L${X(-8)},${Yv(-19)} H${X(8)} L${X(6)},${Yv(-26)}Z" fill="${BR}" ${S(1.8)}/>` +
        `<path d="${hd}" fill="none" ${S(6.4)}/><path d="${hd}" fill="none" stroke="${BR}" stroke-width="3"/>` +
        `<path d="${body}" fill="${BR}" ${S(2.4)}/>` +
        `<path d="M${X(-25)},${Yv(-34)} C${X(-21)},${Yv(-27)} ${X(-12)},${Yv(-25.6)} ${X(0)},${Yv(-25.6)} C${X(12)},${Yv(-25.6)} ${X(19)},${Yv(-30)} ${X(25)},${Yv(-35.4)} C${X(10)},${Yv(-31)} ${X(-12)},${Yv(-31)} ${X(-25)},${Yv(-34)}Z" fill="${BRD}" opacity=".75"/>` +
        `<path d="M${X(-25)},${Yv(-38)} C${X(-10)},${Yv(-35)} ${X(10)},${Yv(-35)} ${X(23)},${Yv(-40)}" fill="none" stroke="${BRD}" stroke-width="1.4"/>` +
        [-18, -11, 4, 11, 17].map((d) => `<circle cx="${X(d)}" cy="${f1(Yv(-36.6) + Math.abs(d) * .02)}" r=".9" fill="${BRD}"/>`).join("") +
        `<path d="M${X(-4)},${Yv(-40)} l3,-3 3,3 -3,3Z" fill="#b85a4a" ${S(1.2)}/>` +
        `<path d="M${X(-20)},${Yv(-41)} C${X(-14)},${Yv(-44.6)} ${X(-6)},${Yv(-45.4)} ${X(2)},${Yv(-45.2)}" fill="none" stroke="${BRL}" stroke-width="2.2" stroke-linecap="round"/>` +
        `<ellipse cx="${X(-3)}" cy="${Yv(-45)}" rx="13" ry="2.6" fill="${BRD}" ${S(1.6)}/><path d="M${X(-14)},${Yv(-46)} C${X(-14)},${Yv(-56)} ${X(8)},${Yv(-56)} ${X(8)},${Yv(-46)}Z" fill="${BR}" ${S(2)}/>` +
        `<path d="M${X(-9)},${Yv(-50)} C${X(-7)},${Yv(-53)} ${X(-3)},${Yv(-54)} ${X(0)},${Yv(-53.6)}" fill="none" stroke="${BRL}" stroke-width="1.6" stroke-linecap="round"/>` +
        `<path d="M${X(-5)},${Yv(-54)} H${X(-1)} V${Yv(-57)} H${X(-5)}Z" fill="${BRD}" ${S(1.2)}/><circle cx="${X(-3)}" cy="${Yv(-60)}" r="3.4" fill="#7d97b5" ${S(1.5)}/><circle cx="${X(-4.1)}" cy="${Yv(-61.2)}" r="1" fill="#e8eef4"/>` +
        `<path d="${wisp}" fill="none" ${S(4.2)}/><path d="${wisp}" fill="none" stroke="#c4b2e0" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="M${X(22)},${Yv(-70)} l1.2,3 3,1.2 -3,1.2 -1.2,3 -1.2,-3 -3,-1.2 3,-1.2Z" fill="#f5ecd6" ${S(.9)}/>`;
    }
    // the chest of Sparkle Swap gems
    const l = x - 40, r = x + 40, t = y - 46;
    // (strict Picky) an oak chest: plank seams and grain on the box and the domed lid, two iron straps with rivets,
    // iron corner caps, a brass lock plate with a keyhole; the gems spill over the open lip
    const IRON = "#4a4a48", grain = "#8a5a36", rv = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="1.9" fill="${BRASS}" ${thin(1)}/>`;
    const strap = (sx, y0, y1) => `<rect x="${sx - 4.5}" y="${y0}" width="9" height="${y1 - y0}" fill="${IRON}" ${thin(1.4)}/>` + rv(sx, y0 + 5) + rv(sx, (y0 + y1) / 2) + rv(sx, y1 - 5);
    return `<path d="M${l + 2},${t - 18} C${l + 2},${t - 36} ${r - 2},${t - 36} ${r - 2},${t - 18} L${r - 6},${t} H${l + 6}Z" fill="#b9804d" ${S(2.4)}/>` +
      `<path d="M${l + 5},${t - 10} C${x - 16},${t - 16} ${x + 16},${t - 16} ${r - 5},${t - 10} M${l + 4},${t - 20} C${x - 16},${t - 30} ${x + 16},${t - 30} ${r - 4},${t - 20}" fill="none" stroke="${grain}" stroke-width="1.4" opacity=".7"/>` +
      `<path d="M${l + 14},${t - 26} C${l + 13},${t - 18} ${l + 14},${t - 8} ${l + 16},${t}" fill="none" stroke="${IRON}" stroke-width="7"/><path d="M${r - 14},${t - 26} C${r - 13},${t - 18} ${r - 14},${t - 8} ${r - 16},${t}" fill="none" stroke="${IRON}" stroke-width="7"/>` +
      `<path d="M${l + 6},${t + 2} C${x - 14},${t - 6} ${x + 14},${t - 6} ${r - 6},${t + 2}Z" fill="${INK}"/>` +
      sgem(l + 15, t - 3, 21, "red", -12) + sgem(r - 12, t - 2, 19, "yellow", 14) + sgem(x + 12, t - 7, 23, "green", 8) + sgem(x - 8, t - 10, 25, "blue") + sgem(x + 2, t - 2, 17, "pink", -6) +
      `<rect x="${l}" y="${t + 4}" width="80" height="42" rx="4" fill="#b9804d" ${S(2.4)}/>` +
      `<path d="M${l + 2},${t + 18} H${r - 2} M${l + 2},${t + 32} H${r - 2}" stroke="${grain}" stroke-width="1.6"/>` +
      `<path d="M${l + 24},${t + 10} c6,1 10,-1 16,0 M${l + 50},${t + 25} c5,1 9,-1 14,0 M${l + 6},${t + 39} c6,1 10,-1 16,0" fill="none" stroke="${grain}" stroke-width="1.2" opacity=".6" stroke-linecap="round"/>` +
      strap(l + 14, t + 4, y) + strap(r - 14, t + 4, y) +
      [[l, t + 4, 1, 1], [r, t + 4, -1, 1], [l, y, 1, -1], [r, y, -1, -1]].map(([cx, cy, sx, sy]) => `<path d="M${cx + sx * 1.2},${cy + sy * 1.2} h${sx * 9} l${-sx * 9},${sy * 9}Z" fill="${IRON}" ${thin(1.2)}/>` + rv(cx + sx * 4, cy + sy * 4)).join("") +
      `<rect x="${x - 8}" y="${t + 8}" width="16" height="19" rx="3" fill="${BRASS}" ${thin(1.6)}/><circle cx="${x}" cy="${t + 15}" r="2.4" fill="#3a2a1a"/><path d="M${x},${t + 16} l-1.6,6 h3.2Z" fill="#3a2a1a"/>`;
  }

  // ---------- the hall: tapestry, lights ----------
  function emblem(id, em, k) {
    const sw = S(2.2 / k);
    if (id === "crown") return `<path d="M-18,10 L-20,-12 L-9,-2 L0,-16 L9,-2 L20,-12 L18,10Z" fill="${em}" ${sw}/><circle cx="0" cy="2" r="3.4" fill="#b85a4a" ${sw}/>`;
    if (id === "heart") return `<path d="M0,15 C-26,-2 -16,-24 0,-10 C16,-24 26,-2 0,15Z" fill="${em}" ${sw}/>`;
    if (id === "star") { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 8 : 18; d += (i ? "L" : "M") + f1(q * Math.cos(a)) + "," + f1(q * Math.sin(a)); } return `<path d="${d}Z" fill="${em}" ${sw}/>`; }
    if (id === "moon") return `<path d="M6,-18 C-14,-16 -18,14 4,18 C-4,8 -4,-8 6,-18Z" fill="${em}" ${sw}/><path d="M12,-6 l1.6,3.6 3.8,.4 -2.9,2.5 .9,3.8 -3.4,-2 -3.4,2 .9,-3.8 -2.9,-2.5 3.8,-.4Z" fill="${em}"/>`;
    if (id === "dragon") {
      // (picky run2: the coiled crest read as a snake or a seahorse) a heraldic dragon passant: a bat wing raised
      // behind with its finger bones, a horned head on an arched neck, four legs planted, a long tail with a spade tip
      return `<path d="M-1,-4 C2,-14 8,-22 17,-24 Q14,-19 19,-15 Q15,-12 20,-8 Q14,-6 15,-1 C10,-3 4,-3 -1,-4Z" fill="${em}" ${sw}/>` +
        `<path d="M1,-5 L16,-23 M4,-4 L18,-15 M7,-3 L19,-8" stroke="${INK}" stroke-width="${f1(.8 / k + .5)}" opacity=".55" stroke-linecap="round"/>` +
        `<path d="M-10,6 C-14,0 -15,-6 -13,-11 L-19,-11 L-20,-14.4 L-13,-16 L-9,-22 L-10,-15 C-8,-12 -8,-6 -4,-3 C2,-2 8,-1 12,2 C16,4 19,5 21,2 L25,-1 L25.6,5 L21.6,5 C19,9 14,10 10,9 L9,14 H6 L6,9.6 C2,10 -2,10 -4,9.6 L-5,14 H-8 L-8,8.6Z" fill="${em}" ${sw}/>` +
        `<circle cx="-15" cy="-13.4" r="1.1" fill="${INK}"/><path d="M-6,2 C-2,4 4,4 8,3" fill="none" stroke="${INK}" stroke-width="${f1(.8 / k + .5)}" opacity=".5" stroke-linecap="round"/>`;
    }
    if (id === "knight") return `<path d="M-12,16 H14 C14,4 8,0 10,-8 C12,-16 2,-22 -6,-18 L-8,-22 L-12,-14 C-18,-8 -16,0 -10,-2 C-6,-4 -2,-6 0,-4 C-4,2 -12,8 -12,16Z" fill="${em}" ${sw}/><circle cx="-2" cy="-12" r="1.8" fill="${INK}"/>`;
    let e = ""; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; e += `<ellipse cx="${f1(10 * Math.sin(a))}" cy="${f1(-10 * Math.cos(a))}" rx="6" ry="6" fill="${em}" ${sw}/>`; }
    return e + `<circle cx="0" cy="0" r="6.5" fill="#d4a843" ${sw}/>`;
  }
  // (Jaime 2026-12-27: the tapestries were "way too plain... Mr. Picky missed them") a woven wall hanging: a border band
  // with a woven lozenge motif and a brass stitch line, a diamond-lattice field, a medallion with a laurel wreath round
  // the emblem, little woven sprigs in the corners, a swallowtail hem with a tassel on every point, cloth tabs looped
  // over a turned wooden rod with brass finials, the rod hung from the beam on two iron hangers.
  const tint = (hex, to, k) => { const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16), ch = (sh) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k); return "#" + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); };
  function tassel(px, py) {
    return `<path d="M${px},${py - 1} V${py + 4}" stroke="${GOLD2}" stroke-width="1.6"/><path d="M${px - 3.6},${py + 7} C${px - 3.6},${py + 2.4} ${px + 3.6},${py + 2.4} ${px + 3.6},${py + 7}Z" fill="${GOLD}" ${thin(1.3)}/>` +
      `<path d="M${px - 3.4},${py + 7} L${px - 5.6},${py + 18} H${px + 5.6} L${px + 3.4},${py + 7}Z" fill="${GOLD}" ${thin(1.3)}/>` +
      `<path d="M${px - 2.2},${py + 9} L${px - 3.4},${py + 17} M${px},${py + 9} V${py + 17} M${px + 2.2},${py + 9} L${px + 3.4},${py + 17}" stroke="${GOLD2}" stroke-width="1"/>` +
      `<rect x="${px - 4}" y="${py + 6.2}" width="8" height="2.6" rx="1.2" fill="${GOLD2}"/>`;
  }
  function tapestry(t, x, y, w, h, live) {
    const cx = x + w / 2, b = y + h, pY = b - 15, dk = tint(t.cloth, "#3a2a1a", .3), band = tint(t.em, t.cloth, .55), lat = tint(t.cloth, "#3a2a1a", .16);
    const shape = (i) => `M${x + i},${y + (i ? i + 2 : 0)} H${x + w - i} V${pY - i * .6} L${x + w * 5 / 6},${b - i * 1.5} L${x + w * 2 / 3},${pY - i * 1.2} L${cx},${b - i * 1.5} L${x + w / 3},${pY - i * 1.2} L${x + w / 6},${b - i * 1.5} L${x + i},${pY - i * .6}Z`;
    const fid = `tpf-${t.id}-${Math.round(x)}-${Math.round(w)}`, B = 9;
    // the field's diamond lattice (a darker tone of the cloth, no outline)
    let lattice = "";
    for (let d = -h; d < w + h; d += 15) lattice += `M${x + d},${y} l${h},${h} M${x + d},${y} l${-h},${h} `;
    // the border's woven lozenges: along the top and down both sides
    let loz = "";
    const lz = (lx, ly) => `<path d="M${f1(lx)},${f1(ly - 3.4)} L${f1(lx + 2.6)},${f1(ly)} L${f1(lx)},${f1(ly + 3.4)} L${f1(lx - 2.6)},${f1(ly)}Z" fill="${dk}"/>`;
    for (let lx = x + 12; lx < x + w - 8; lx += 11) loz += lz(lx, y + 6.5);
    for (let ly = y + 20; ly < pY - 10; ly += 13) loz += lz(x + 4.5, ly) + lz(x + w - 4.5, ly);
    // a laurel wreath round the medallion: pairs of leaves up each side
    const my = y + h * .43, mr = Math.min(w * .32, 40);
    let wreath = "";
    const R2 = mr + 5.5, arc = (a0, a1) => `M${f1(cx + R2 * Math.cos(a0))},${f1(my + R2 * Math.sin(a0))} A${R2},${R2} 0 0 ${a1 > a0 ? 1 : 0} ${f1(cx + R2 * Math.cos(a1))},${f1(my + R2 * Math.sin(a1))}`;
    // two laurel branches, from the bottom up each side, leaves alternating out and in along the stem
    [[Math.PI * .62, Math.PI * 1.36], [Math.PI * .38, -Math.PI * .36]].forEach(([a0, a1]) => {
      wreath += `<path d="${arc(a0, a1)}" fill="none" stroke="${GOLD2}" stroke-width="1.4" stroke-linecap="round"/>`;
      for (let i = 0; i < 7; i++) {
        const a = a0 + (a1 - a0) * (i + .5) / 7, out = i % 2 ? -1 : 1, rr = R2 + out * 3.2, lx = cx + rr * Math.cos(a), ly = my + rr * Math.sin(a);
        const tang = a * 180 / Math.PI + 90 + (a1 > a0 ? 0 : 180) + out * 28;
        wreath += `<ellipse cx="${f1(lx)}" cy="${f1(ly)}" rx="4.8" ry="2.2" transform="rotate(${f1(tang)} ${f1(lx)} ${f1(ly)})" fill="${GOLD}"/>`;
      }
    });
    const sprig = (sx, sy) => `<path d="M${sx},${sy + 6} V${sy - 1}" stroke="${t.em}" stroke-width="1.4"/><ellipse cx="${sx}" cy="${sy - 4}" rx="2.4" ry="3.6" fill="${t.em}"/>` +
      `<ellipse cx="${sx - 3.6}" cy="${sy + 1}" rx="3.2" ry="1.8" transform="rotate(-30 ${sx - 3.6} ${sy + 1})" fill="${t.em}"/><ellipse cx="${sx + 3.6}" cy="${sy + 1}" rx="3.2" ry="1.8" transform="rotate(30 ${sx + 3.6} ${sy + 1})" fill="${t.em}"/>`;
    // the tabs over the rod: each a loop of cloth, its top above the rod
    let tabs = "";
    for (let i = 0; i < 5; i++) { const tx = x + 8 + i * (w - 16) / 4; tabs += `<rect x="${f1(tx - 5)}" y="${y - 10}" width="10" height="14" rx="4" fill="${dk}" ${thin(1.6)}/>`; }
    const sc = Math.min(1.5, mr / 24);
    return `<g${anim(live, "rm-sway")} style="transform-origin:${cx}px ${y}px">${tabs}` +
      `<path d="${shape(0)}" fill="${band}" ${S(2.4)}/>${loz}` +
      `<defs><clipPath id="${fid}"><path d="${shape(B)}"/></clipPath></defs>` +
      `<path d="${shape(B)}" fill="${t.cloth}"/><g clip-path="url(#${fid})"><path d="${lattice}" stroke="${lat}" stroke-width="1.3" fill="none"/></g>` +
      `<path d="${shape(B)}" fill="none" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/>` +
      sprig(x + B + 9, y + B + 13) + sprig(x + w - B - 9, y + B + 13) +
      `<path d="M${cx - 10},${pY - 14} L${cx},${pY - 20} L${cx + 10},${pY - 14} L${cx},${pY - 8}Z" fill="${t.em}"/><path d="M${cx - 22},${pY - 14} h6 M${cx + 16},${pY - 14} h6" stroke="${t.em}" stroke-width="1.8" stroke-linecap="round"/>` +
      wreath + `<circle cx="${cx}" cy="${f1(my)}" r="${f1(mr)}" fill="${dk}" ${thin(1.6)}/><circle cx="${cx}" cy="${f1(my)}" r="${f1(mr - 3.5)}" fill="none" stroke="${GOLD}" stroke-width="2"/>` +
      `<g transform="translate(${cx} ${f1(my + 1)}) scale(${f1(sc)})">${emblem(t.id, t.em, sc)}</g>` +
      [x + w / 6, cx, x + w * 5 / 6].map((px) => tassel(px, b)).join("") + `</g>` +
      // two iron hangers from the ceiling beam hold the rod; the rod is turned wood with brass finials
      `<path d="M${x - 4},17 V${y - 4} M${x + w + 4},17 V${y - 4}" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="${x - 10}" y="${y - 7}" width="${w + 20}" height="9" rx="4.5" fill="${C.woodDark}" ${S(2.2)}/><path d="M${x - 6},${y - 4.5} H${x + w + 6}" stroke="${C.wood}" stroke-width="1.6" stroke-linecap="round"/>` +
      [[-1, x - 10], [1, x + w + 10]].map(([sd, fx]) => `<circle cx="${fx}" cy="${y - 2.5}" r="5.4" fill="${GOLD}" ${S(2)}/><path d="M${fx + sd * 4.6},${y - 5.4} L${fx + sd * 11},${y - 2.5} L${fx + sd * 4.6},${y + .4}Z" fill="${GOLD}" ${thin(1.6)}/>`).join("");
  }
  function flame(x, y, k, live) {
    const d = (q) => `M${x},${y - 34 * q} C${x + 12 * q},${y - 20 * q} ${x + 14 * q},${y - 6 * q} ${x + 9 * q},${y} C${x + 4 * q},${y + 3 * q} ${x - 4 * q},${y + 3 * q} ${x - 9 * q},${y} C${x - 14 * q},${y - 6 * q} ${x - 12 * q},${y - 20 * q} ${x},${y - 34 * q}Z`;
    return `<g${anim(live, "rm-flick")} style="transform-origin:${x}px ${y}px"><path d="${d(k)}" fill="#e08a3a" ${S(2.2)}/><path d="${d(k * .66)}" fill="#e0b552"/><path d="${d(k * .34)}" fill="#fff3d6"/></g>`;
  }
  function torch(x, y, live) {
    return `<rect x="${x - 9}" y="${y + 14}" width="18" height="26" rx="5" fill="${C.woodDark}" ${S(2.2)}/><path d="M${x - 4},${y + 4} L${x - 3},${y + 34} H${x + 3} L${x + 4},${y + 4}Z" fill="${C.wood}" ${S(2.2)}/>` +
      `<path d="M${x - 12},${y - 2} C${x - 12},${y + 10} ${x + 12},${y + 10} ${x + 12},${y - 2}Z" fill="${GOLD}" ${S(2.2)}/>` + flame(x, y - 2, 1, live);
  }
  function lantern(x, y, live) {
    let ch = ""; for (let yy = 4; yy < y - 30; yy += 11) ch += `<ellipse cx="${x}" cy="${yy}" rx="3" ry="5" fill="none" ${S(2)}/>`;
    return `<g${anim(live, "rm-sway")} style="transform-origin:${x}px 0px">${ch}<path d="M${x - 16},${y - 22} L${x},${y - 34} L${x + 16},${y - 22}Z" fill="${GOLD}" ${S(2.2)}/>` +
      `<rect x="${x - 16}" y="${y - 22}" width="32" height="40" rx="4" fill="#efe4cc" ${S(2.4)}/>` + flame(x, y + 8, .55, live) +
      `<path d="M${x - 6},${y - 22} V${y + 18} M${x + 6},${y - 22} V${y + 18}" stroke="${GOLD2}" stroke-width="2.6"/><rect x="${x - 16}" y="${y - 22}" width="32" height="40" rx="4" fill="none" ${S(2.4)}/>` +
      `<rect x="${x - 19}" y="${y + 16}" width="38" height="7" rx="3" fill="${GOLD}" ${S(2)}/><circle cx="${x}" cy="${y + 28}" r="4" fill="${GOLD}" ${S(1.8)}/></g>`;
  }
  // side 1: the right-hand window shows the view beyond, mirrored and with no sun or moon (picky run1: two windows
  // showed one view, so the hall had two suns)
  function tallWindow(viewId, x, y, w, h, api, live, side = 0) {
    const id = api.uid("tw"), p = `M${x},${y + h} V${y + w / 2} C${x},${y + w * .1} ${x + w * .2},${y} ${x + w / 2},${y} C${x + w * .8},${y} ${x + w},${y + w * .1} ${x + w},${y + w / 2} V${y + h}Z`;
    return `<path d="M${x - 8},${y + h + 6} V${y + w / 2} C${x - 8},${y - 6} ${x + w + 8},${y - 6} ${x + w + 8},${y + w / 2} V${y + h + 6}Z" fill="#b9b0a0" ${S(2.6)}/>` +
      `<defs><clipPath id="${id}"><path d="${p}"/></clipPath></defs><g clip-path="url(#${id})">${side ? `<g transform="translate(${2 * x + w} 0) scale(-1 1)">${view(viewId, x, y, w, h, live, 1)}</g>` : view(viewId, x, y, w, h, live)}</g><path d="${p}" fill="none" ${S(2.4)}/>` +
      `<path d="M${x + w / 2},${y} V${y + h} M${x},${y + h * .5} H${x + w}" stroke="${INK}" stroke-width="5"/><path d="M${x + w / 2},${y + 1} V${y + h - 1} M${x + 1},${y + h * .5} H${x + w - 1}" stroke="#b9b0a0" stroke-width="2.4"/>` +
      `<rect x="${x - 12}" y="${y + h}" width="${w + 24}" height="11" rx="4" fill="#b9b0a0" ${S(2.4)}/>`;
  }
  function lights(id, api, live) {
    if (id === "torches") return torch(56, 210, live) + torch(334, 210, live);
    if (id === "lanterns") return lantern(56, 150, live) + lantern(334, 150, live);
    return tallWindow(id, 24, 70, 62, 176, api, live) + tallWindow(id, 304, 70, 62, 176, api, live, 1);
  }

  // the view out of the arched window, into a box (x, y, w, h)
  function view(id, x, y, w, h, live, side = 0) {
    const cl = (cx, cy, k) => `<g transform="translate(${cx} ${cy}) scale(${k})"><path d="M-16,6 c0,-9 10,-12 15,-6 c3,-9 18,-8 18,1 c7,0 8,9 1,9 h-30 c-7,0 -8,-4 -4,-4z" fill="#f5ecd6" ${S(2 / k)}/></g>`;
    const drift = (s) => (live ? `<g class="rm-anim rm-drift">${s}</g>` : s);
    const hill = (c1, c2) => `<path d="M${x},${y + h * .72} C${x + w * .3},${y + h * .58} ${x + w * .6},${y + h * .62} ${x + w},${y + h * .7} V${y + h} H${x}Z" fill="${c1}" ${S(2.2)}/><path d="M${x},${y + h * .86} C${x + w * .4},${y + h * .76} ${x + w * .7},${y + h * .8} ${x + w},${y + h * .84} V${y + h} H${x}Z" fill="${c2}" ${S(2.2)}/>`;
    if (id === "night") {
      let st = ""; [[.2, .2], [.75, .14], [.55, .34], [.3, .48], [.85, .42], [.12, .62]].forEach(([a, b], i) => { st += `<circle cx="${x + w * a}" cy="${y + h * b}" r="${i % 2 ? 2.6 : 3.4}" fill="#d4a843"/>`; });
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#3e4f6c"/>${st}${side ? "" : `<path d="M${x + w * .7},${y + h * .2} c-14,2 -18,24 -2,30 c-10,-8 -8,-24 2,-30z" fill="#efe4cc" ${S(2)}/>`}${hill("#55688a", "#4a5c7a")}`;
    }
    if (id === "snow") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dde9ea"/>${drift(cl(x + w * .3, y + h * .2, .9))}` +
      `<path d="M${x - 10},${y + h * .8} L${x + w * .3},${y + h * .36} L${x + w * .55},${y + h * .62} L${x + w * .75},${y + h * .42} L${x + w + 10},${y + h * .8}Z" fill="#9aa7b4" ${S(2.2)}/>` +
      `<path d="M${x + w * .22},${y + h * .45} L${x + w * .3},${y + h * .36} L${x + w * .38},${y + h * .45} L${x + w * .33},${y + h * .43} L${x + w * .3},${y + h * .47}Z M${x + w * .68},${y + h * .5} L${x + w * .75},${y + h * .42} L${x + w * .82},${y + h * .5}Z" fill="#f5ecd6" ${S(1.8)}/>` +
      `<path d="M${x},${y + h * .8} C${x + w * .4},${y + h * .72} ${x + w * .7},${y + h * .76} ${x + w},${y + h * .8} V${y + h} H${x}Z" fill="#f5ecd6" ${S(2.2)}/>`;
    if (id === "sunset") return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e8b890"/><rect x="${x}" y="${y}" width="${w}" height="${h * .3}" fill="#d9a090"/>` +
      (side ? "" : `<circle cx="${x + w / 2}" cy="${y + h * .66}" r="${w * .2}" fill="#d4a843" ${S(2.2)}/>`) + `<rect x="${x}" y="${y + h * .66}" width="${w}" height="${h * .34}" fill="#7d97b5" ${S(2.2)}/>` +
      (side ? `<path d="M${x + w * .2},${y + h * .74} h${w * .3} M${x + w * .5},${y + h * .86} h${w * .2}" stroke="#a9bccf" stroke-width="2.4" stroke-linecap="round"/>` : `<path d="M${x + w * .3},${y + h * .76} h${w * .4} M${x + w * .38},${y + h * .84} h${w * .24}" stroke="#d4a843" stroke-width="3" stroke-linecap="round"/>`) + drift(cl(x + w * .25, y + h * (side ? .4 : .24), .8));
    if (id === "rainbow") {
      const cx = x + w / 2, cy = y + h * .82;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfe3e6"/>` + ["#c98478", "#e0b552", "#97b872", "#9fb4c9"].map((c, i) => `<path d="M${cx - 50 + i * 9},${cy} A${50 - i * 9},${50 - i * 9} 0 0 1 ${cx + 50 - i * 9},${cy}" fill="none" stroke="${c}" stroke-width="9"/>`).join("") +
        `<path d="M${cx - 54},${cy} A54,54 0 0 1 ${cx + 54},${cy} M${cx - 18},${cy} A18,18 0 0 1 ${cx + 18},${cy}" fill="none" stroke="${INK}" stroke-width="2"/>` + cl(cx - 44, cy - 6, .9) + cl(cx + 46, cy - 4, .9) + hill("#9fbf98", "#6e9a52");
    }
    // sunny hills; (picky run1) the drifting cloud is small enough to stay in its own pane, never sliding behind the bar
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfe3e6"/>${side ? "" : `<circle cx="${x + w * .74}" cy="${y + h * .26}" r="13" fill="#d4a843" ${S(2.2)}/>`}${drift(cl(x + w * .2, y + h * (side ? .42 : .3), .8))}${hill("#9fbf98", "#6e9a52")}` +
      `<path d="M${x + w * .2},${y + h * .7} v-16 h8 v-6 h-3 v-4 h10 v4 h-3 v6 h8 v16" fill="#d8d2c4" ${S(2)}/>`;
  }
  // a cushion on a seat, its middle at x, its bottom at y
  function cushion(c, x, y, w = 124) {
    const l = x - w / 2, r = x + w / 2;
    return `<path d="M${l + 6},${y} C${l - 4},${y - 4} ${l - 2},${y - 26} ${l + 10},${y - 28} C${x - 20},${y - 33} ${x + 20},${y - 33} ${r - 10},${y - 28} C${r + 2},${y - 26} ${r + 4},${y - 4} ${r - 6},${y} C${x + 20},${y + 4} ${x - 20},${y + 4} ${l + 6},${y}Z" fill="${c.c}" ${S(2.6)}/>` +
      `<circle cx="${x - w * .25}" cy="${y - 14}" r="3.6" fill="${c.t}" ${S(1.8)}/><circle cx="${x + w * .25}" cy="${y - 14}" r="3.6" fill="${c.t}" ${S(1.8)}/><circle cx="${x}" cy="${y - 15}" r="3.6" fill="${c.t}" ${S(1.8)}/>` +
      [[l + 4, -1], [r - 4, 1]].map(([tx]) => `<path d="M${tx},${y - 6} l-4,14 h8z" fill="${c.t}" ${S(1.8)}/><circle cx="${tx}" cy="${y - 6}" r="3.2" fill="${c.t}" ${S(1.6)}/>`).join("");
  }
  const gem = (x, y, k, f, shape) => {
    if (shape === 1) return `<path d="M${x},${y - 10 * k} L${x + 9 * k},${y} L${x},${y + 10 * k} L${x - 9 * k},${y}Z" fill="${f}" ${S(2)}/><path d="M${x - 4 * k},${y - 4 * k} L${x},${y - 7 * k}" stroke="#f5ecd6" stroke-width="2" stroke-linecap="round"/>`;
    if (shape === 2) return `<circle cx="${x}" cy="${y}" r="${9 * k}" fill="${f}" ${S(2)}/><path d="M${x - 5 * k},${y} L${x},${y - 5 * k} L${x + 5 * k},${y} L${x},${y + 5 * k}Z" fill="#f5ecd6" opacity=".55"/>`;
    return `<path d="M${x - 10 * k},${y - 3 * k} L${x - 5 * k},${y - 9 * k} H${x + 5 * k} L${x + 10 * k},${y - 3 * k} L${x},${y + 10 * k}Z" fill="${f}" ${S(2)}/><path d="M${x - 10 * k},${y - 3 * k} H${x + 10 * k}" ${S(1.6)}/>`;
  };
  // (Jaime 2026-12-27: "when we say sparkle gems, we should totally use the gems" from Sparkle Swap, "but maybe just take
  // the faces off") our own Sparkle Swap gems (sparkle-swap/js/gems.js: its Brilliant cuts, the Gem buddies without
  // their faces), flat facets, centred on x, y and `size` across, the outline kept at the house weight. Until that file
  // is loaded (or if it can't be), the old little gems stand in.
  const SGK = ["blue", "red", "green", "yellow", "purple", "orange", "pink"];
  const SG_OLD = { blue: ["#7d97b5", 0], red: ["#b85a4a", 1], green: ["#97b872", 2], yellow: ["#e8a33a", 1], purple: ["#b08aa2", 0], orange: ["#c98478", 2], pink: ["#efe4cc", 0] };
  function sgem(x, y, size, kind, rot = 0) {
    const G = window.GEMS;
    if (!G || !G.SETS || !G.SETS.v21) return gem(x, y, size / 22, SG_OLD[kind][0], SG_OLD[kind][1]);
    const k = size / 40, art = G.SETS.v21.draw(kind).replace(/stroke-width="2\.2"/g, `stroke-width="${f1(1.7 / k)}"`);
    return `<g transform="translate(${f1(x)} ${f1(y)})${rot ? ` rotate(${rot})` : ""} scale(${k.toFixed(3)}) translate(-20 -20)">${art}</g>`;
  }
  // the castle for the top bar
  const MARK = `<svg viewBox="0 0 60 46" width="56" height="43" aria-hidden="true"><path d="M8,42 V14 H18 V42 M42,42 V14 H52 V42" fill="#d8d2c4" ${S(2.2)}/><path d="M6,15 L13,4 L20,15Z M40,15 L47,4 L54,15Z" fill="#8a5a7a" ${S(2.2)}/>` +
    `<path d="M18,42 V22 H22 V18 H27 V22 H33 V18 H38 V22 H42 V42Z" fill="#d8d2c4" ${S(2.2)}/><path d="M25,42 V34 C25,29 35,29 35,34 V42" fill="#b9804d" ${S(2)}/><path d="M13,4 V-2 L18,0 L13,2" fill="#b85a4a" stroke="${INK}" stroke-width="1.4"/></svg>`;

  function looseWall(wl) {
    let s = `<rect width="${W}" height="${FLOOR}" fill="${wl.base}"/>`;
    for (let r = 0, y = 14; y < FLOOR - 24; r++, y += 40) {
      let x = -20 + (r % 2) * 26, i = 0;
      while (x < W) { const w = [52, 44, 60, 48, 56][(r * 3 + i) % 5]; s += `<rect x="${x}" y="${y}" width="${w - 4}" height="30" rx="3" fill="${(r * 7 + i * 3) % 3 ? wl.a : wl.c || wl.a}" stroke="${wl.b}" stroke-width="1.4"/><path d="M${x + 2},${y + 27} H${x + w - 6}" stroke="${wl.b}" stroke-width="1.4" opacity=".7"/>`; x += w + 10; i++; }
    }
    return s;
  }
  // ---------- the refined hall's lived-in things (REFINED.md): beams and ivy, a shelf, frames, a shield, keys, light ----------
  const WAL = { base: "#8a5a3a", shade: "#74482d", light: "#9e6c48" }, OAK = { base: "#c48e58", shade: "#a8743f", light: "#d8a874" };
  const BRASS = "#c9a050", BRASS2 = "#a8823a", SHADOW = "#5a3e2a";
  const thin = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const leaf = (x, y, a, k, f) => `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${k})" d="M0,0 C4,-6 12,-6 16,0 C12,6 4,6 0,0Z" fill="${f}" ${thin(1.2 / k)}/>`;
  // ivy trailing down from a corner: a stem through the points, leaves along it
  function ivy(p, live, delay) {
    const t = through(p, 8);
    let s = `<path d="M${t.map((q) => f1(q[0]) + "," + f1(q[1])).join(" L")}" fill="none" stroke="#4f7a45" stroke-width="2" stroke-linecap="round"/>`;
    t.forEach((q, i) => { if (i % 2 === 0 && i) s += leaf(q[0], q[1], i % 4 ? 30 + i * 7 : 150 - i * 5, .9 + (i % 3) * .12, ["#4f7a45", "#6e9a52", "#5d8a50"][i % 3]); });
    return `<g${anim(live, "rm-sway")} style="transform-origin:${p[0][0]}px ${p[0][1]}px;animation-delay:${delay}s">${s}</g>`;
  }
  function beams(live) {
    let s = `<rect x="-2" y="-2" width="${W + 4}" height="20" fill="${WAL.base}" ${thin(2.2)}/><rect x="0" y="12" width="${W}" height="5" fill="${WAL.shade}"/>` +
      `<path d="M8,6 H90 M140,9 H240 M290,6 H380" stroke="${WAL.shade}" stroke-width="1.4" stroke-linecap="round"/>`;
    [[0, 1], [W, -1]].forEach(([x, d]) => { s += `<path d="M${x},17 h${d * 30} c${d * -2},10 ${d * -14},18 ${d * -30},20Z" fill="${WAL.base}" ${thin(2)}/>`; });
    s += ivy([[2, 16], [16, 40], [10, 74], [22, 104], [14, 132]], live, 0) + ivy([[384, 16], [370, 36], [378, 62], [366, 86]], live, 1.6);
    return s;
  }
  // a little framed picture: oval or square, a muted landscape inside
  function frame(x, y, w, h, oval, wood, api) {
    const id = api.uid("fr"), r = oval ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}"` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2"`;
    const ir = oval ? `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2 - 4}" ry="${h / 2 - 4}"` : `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"`;
    // it hangs from a nail on a thin wire that meets the frame's top corners (or, for the oval, its top)
    const cx = x + w / 2, wire = oval ? `M${cx - w * .3},${y + 5} L${cx},${y - 7} L${cx + w * .3},${y + 5}` : `M${x + 3},${y + 2} L${cx},${y - 8} L${x + w - 3},${y + 2}`;
    return `<path d="${wire}" fill="none" stroke="#5a3e2a" stroke-width="1.2" stroke-linejoin="round"/><circle cx="${cx}" cy="${y - (oval ? 7 : 8)}" r="1.8" fill="#4a4a48"/>` +
      `<rect x="${x + 3}" y="${y + h - 1}" width="${w - 2}" height="3" fill="${SHADOW}" opacity=".14"/>${r} fill="${wood.base}" ${thin(1.8)}/>` +
      `<defs><clipPath id="${id}">${ir}/></clipPath></defs><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#cfe3e6"/>` +
      `<path d="M${x},${y + h * .62} C${x + w * .3},${y + h * .46} ${x + w * .6},${y + h * .5} ${x + w},${y + h * .58} V${y + h} H${x}Z" fill="#9fbf98"/>` +
      `<path d="M${x},${y + h * .78} C${x + w * .4},${y + h * .66} ${x + w * .7},${y + h * .72} ${x + w},${y + h * .74} V${y + h} H${x}Z" fill="#6e9a52"/>` +
      `<circle cx="${x + w * .7}" cy="${y + h * .3}" r="${w * .1}" fill="#fff3d6"/></g>${ir} fill="none" stroke="${wood.shade}" stroke-width="1.4"/>`;
  }
  // a round shield with a brass rim and a cross
  function shield(x, y, r) {
    return `<path d="M${x - r * .5},${y - r * .6} L${x},${y - r - 5} L${x + r * .5},${y - r * .6}" fill="none" stroke="#5a3e2a" stroke-width="1.2"/><circle cx="${x}" cy="${y - r - 5}" r="1.8" fill="#4a4a48"/>` +
      `<ellipse cx="${x + 2}" cy="${y + r + 2}" rx="${r * .8}" ry="2.4" fill="${SHADOW}" opacity=".14"/><circle cx="${x}" cy="${y}" r="${r}" fill="${BRASS}" ${thin(1.8)}/>` +
      `<circle cx="${x}" cy="${y}" r="${r - 4}" fill="#b85a4a" stroke="${BRASS2}" stroke-width="1.4"/><path d="M${x - r + 5},${y} H${x + r - 5} M${x},${y - r + 5} V${y + r - 5}" stroke="${BRASS}" stroke-width="3"/>` +
      `<circle cx="${x}" cy="${y}" r="3.4" fill="${BRASS}" ${thin(1.2)}/><path d="M${x - r * .6},${y - r * .55} A${r - 6},${r - 6} 0 0 1 ${x + r * .1},${y - r + 6}" fill="none" stroke="#d9806a" stroke-width="1.6" stroke-linecap="round"/>`;
  }
  // books on a shelf: x is the left edge, y the shelf top; standing [w, h, colour] and leaning
  // a book lying flat, its page end toward us: a thin cover board top and bottom, a deep page block between,
  // spine bands on the left end (x, y: its bottom-left)
  function lyingBook(x, y, w, h, c) {
    return `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.4" fill="${c}" ${thin(1.6)}/>` +
      `<rect x="${x + w * .22}" y="${y - h + 1.8}" width="${w * .78 - 1.6}" height="${h - 3.6}" fill="#efe4cc"/>` +
      `<path d="M${x + w * .22},${y - h / 2} H${x + w - 2}" stroke="#d6c7a2" stroke-width="1"/>` +
      `<path d="M${x + 3},${y - h} V${y} M${x + w * .14},${y - h} V${y}" stroke="${BRASS2}" stroke-width="1.4"/>`;
  }
  function book(x, y, w, h, c, lean = 0) {
    return `<g transform="rotate(${lean} ${x} ${y})"><rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="1.4" fill="${c}" ${thin(1.6)}/>` +
      `<path d="M${x + 1.5},${y - h + 5} H${x + w - 1.5} M${x + 1.5},${y - 6} H${x + w - 1.5}" stroke="#3a2a1a" stroke-opacity=".22" stroke-width="1.4"/></g>`;
  }
  function shelf(live) {
    const y = 262, x0 = 92, x1 = 298;
    let s = `<rect x="${x0 + 4}" y="${y + 9}" width="${x1 - x0 - 8}" height="7" fill="#3a2a1a" opacity=".1"/>`;
    // standing books, one leaning, a lying stack with a candle on it, a jar, an hourglass, a pot with a trailing fern
    [[0, 9, 30, "#7d97b5"], [9, 7, 26, "#b85a4a"], [16, 10, 32, "#7d8f55"], [26, 8, 28, "#d4a843"]].forEach(([dx, w, h, c]) => {
      // each spine: two raised bands and a small title label
      s += book(x0 + 8 + dx, y, w, h, c) + `<rect x="${x0 + 9.5 + dx}" y="${y - h * .62}" width="${w - 3}" height="${h * .18}" rx=".8" fill="#efe4cc" opacity=".85"/>`;
    });
    s += book(x0 + 46, y, 8, 27, "#8a5a7a", -14);
    // two books lying flat: the cover boards top and bottom, the cream page block filling most of the end
    s += lyingBook(x0 + 64, y, 34, 9, "#4f6688") + lyingBook(x0 + 67, y - 9, 30, 7, "#c98478");
    // a brass candlestick on the books, its flame a flat teardrop
    const cx = x0 + 82, cy = y - 15;
    s += `<path d="M${cx - 7},${cy} h14 l-3,-4 h-8Z" fill="${BRASS}" ${thin(1.4)}/><rect x="${cx - 3}" y="${cy - 18}" width="6" height="14" fill="#f5ecd6" ${thin(1.4)}/>` +
      `<g${anim(live, "rm-flick")} style="transform-origin:${cx}px ${cy - 18}px"><path d="M${cx},${cy - 30} C${cx + 4},${cy - 25} ${cx + 4},${cy - 20} ${cx},${cy - 19} C${cx - 4},${cy - 20} ${cx - 4},${cy - 25} ${cx},${cy - 30}Z" fill="#e8a33a" ${thin(1.2)}/></g>`;
    // a glass jar of buttons and an hourglass
    const jx = x0 + 120;
    s += `<rect x="${jx}" y="${y - 22}" width="18" height="22" rx="4" fill="#b9d6d3" ${thin(1.6)}/><rect x="${jx - 1}" y="${y - 26}" width="20" height="5" rx="1.5" fill="${OAK.base}" ${thin(1.4)}/>` +
      // a glass jar of gold coins: a little stack of coin edges inside, a paper label, a glint on the glass
      [0, 1, 2, 3].map((k) => `<ellipse cx="${jx + 9}" cy="${y - 4 - k * 3.4}" rx="6" ry="2" fill="${k % 2 ? GOLD : "#e2c06a"}" stroke="${GOLD2}" stroke-width="1"/>`).join("") +
      `<rect x="${jx + 3}" y="${y - 19}" width="12" height="5" rx="1" fill="#efe4cc" ${thin(1)}/><path d="M${jx + 3.5},${y - 21} v4" stroke="#e8f2ee" stroke-width="2" stroke-linecap="round"/>`;
    const hx = x0 + 150;
    s += `<rect x="${hx - 9}" y="${y - 4}" width="18" height="4" fill="${WAL.base}" ${thin(1.4)}/><rect x="${hx - 9}" y="${y - 30}" width="18" height="4" fill="${WAL.base}" ${thin(1.4)}/>` +
      `<path d="M${hx - 6},${y - 26} C${hx - 6},${y - 18} ${hx + 6},${y - 12} ${hx + 6},${y - 4} H${hx - 6} C${hx - 6},${y - 12} ${hx + 6},${y - 18} ${hx + 6},${y - 26}Z" fill="#e8f2ee" ${thin(1.4)}/>` +
      `<path d="M${hx - 4},${y - 4} C${hx - 2},${y - 9} ${hx + 2},${y - 9} ${hx + 4},${y - 4}Z" fill="${BRASS}"/>`;
    // a clay pot with a fern trailing over the edge
    const px = x0 + 180;
    s += `<path d="M${px - 11},${y - 20} h22 l-3,20 h-16Z" fill="#b87048" ${thin(1.6)}/><rect x="${px - 13}" y="${y - 23}" width="26" height="5" rx="1.5" fill="#c98058" ${thin(1.4)}/>`;
    s += [[-8, -34, -50], [2, -40, -90], [10, -32, -128], [14, -20, 20], [-14, -18, 160]].map(([dx, dy, a], i) => leaf(px + dx * .4, y - 23 + dy * .1, a, 1.1 + (i % 2) * .2, i % 2 ? "#6e9a52" : "#5d8a50")).join("");
    s += `<path d="M${px + 10},${y - 20} C${px + 22},${y - 14} ${px + 24},${y + 8} ${px + 18},${y + 26}" fill="none" stroke="#5d8a50" stroke-width="1.8" stroke-linecap="round"/>` +
      leaf(px + 22, y + 2, 70, .9, "#6e9a52") + leaf(px + 21, y + 14, 110, .9, "#5d8a50") + leaf(px + 18, y + 24, 80, .8, "#6e9a52");
    // the board, with its depth: a light top edge, the front face, a shade underneath; two iron brackets
    s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="5" fill="${OAK.light}" ${thin(1.8)}/><rect x="${x0}" y="${y + 5}" width="${x1 - x0}" height="7" fill="${OAK.base}" ${thin(1.8)}/>` +
      `<path d="M${x0 + 2},${y + 10} H${x1 - 2}" stroke="${OAK.shade}" stroke-width="1.4"/>` +
      [x0 + 18, x1 - 18].map((bx) => `<path d="M${bx},${y + 12} v16 M${bx},${y + 12} h-12 C${bx - 12},${y + 20} ${bx - 6},${y + 26} ${bx},${y + 28}" fill="none" stroke="#4a4a48" stroke-width="2.4" stroke-linecap="round"/>`).join("");
    return s;
  }
  // a ring of iron keys on a hook
  function keys(x, y) {
    return `<circle cx="${x}" cy="${y - 4}" r="2.4" fill="#4a4a48"/><circle cx="${x}" cy="${y + 6}" r="7" fill="none" stroke="#4a4a48" stroke-width="2.2"/>` +
      [[-8, 20, -14], [0, 24, 0], [8, 19, 16]].map(([dx, l, a]) => `<g transform="rotate(${a} ${x} ${y + 12})"><path d="M${x + dx * .3},${y + 12} V${y + 12 + l} M${x + dx * .3},${y + 8 + l} h4 M${x + dx * .3},${y + 3 + l} h3" stroke="${BRASS2}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x + dx * .3}" cy="${y + 12}" r="3.4" fill="none" stroke="${BRASS2}" stroke-width="2"/></g>`).join("");
  }
  // a teacup left on the window sill (something a little out of place)
  const teacup = (x, y) => `<path d="M${x - 8},${y - 10} h16 c0,8 -3,10 -8,10 c-5,0 -8,-2 -8,-10Z" fill="#efe4cc" ${thin(1.4)}/><path d="M${x + 8},${y - 8} c5,0 5,6 0,6" fill="none" ${thin(1.4)}/>` +
    `<path d="M${x - 6},${y - 7} h12" stroke="#7d97b5" stroke-width="1.6"/><ellipse cx="${x}" cy="${y}" rx="11" ry="2" fill="#dccfae" ${thin(1.2)}/>`;
  function wallDecor(api, live, lt) {
    const win = !(lt === "torches" || lt === "lanterns");
    return frame(101, 86, 24, 34, true, WAL, api) + frame(266, 62, 26, 22, false, OAK, api) + shield(279, 124, 13) +
      frame(102, 150, 20, 26, false, OAK, api) + shelf(live) + keys(26, 280) + (win ? teacup(40, 246) : "") +
      // a dim corner on the shade side (light comes from the left)
      `<path d="M${W},18 V${H} H${W - 70} L${W - 30},18Z" fill="#3a2a1a" opacity=".12"/>`;
  }
  // the light shaft from the left window down to a sunlit patch on the floor; it drifts very slowly
  function shaft(lt, live) {
    if (lt === "torches" || lt === "lanterns" || lt === "night") return "";
    const tone = lt === "sunset" ? "#f3c9a0" : lt === "snow" ? "#eef4f2" : "#fff3d6";
    return `<g pointer-events="none"${anim(live, "rm-shaft")}><path d="M28,110 L86,100 L236,486 L136,498Z" fill="${tone}" opacity=".3"/>` +
      `<path d="M46,150 L78,146 L196,480 L160,484Z" fill="${tone}" opacity=".2"/><ellipse cx="186" cy="494" rx="64" ry="12" fill="${tone}" opacity=".3"/></g>`;
  }
  // the foreground corner: old books with a candle, cropped by the frame (the layered depth)
  function bookStack(live) {
    // three old books, each a little offset. The bottom one shows its spine (raised bands, a title label), the middle one its
    // page end (a deep cream block between the boards), the top one its spine, with a ribbon bookmark hanging out.
    const spine = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" ${thin(2.2)}/>` +
      `<path d="M${x + 2},${y + 3.5} H${x + w - 3} M${x + 2},${y + h - 3.5} H${x + w - 3}" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1.6"/>` +
      [.62, .86].map((f) => `<path d="M${x + w * f},${y + 1.5} V${y + h - 1.5}" stroke="${BRASS}" stroke-width="2.2"/>`).join("") +
      // a gilt title label with a border and two lines of lettering marks
      `<rect x="${x + w * .28}" y="${y + h * .24}" width="${w * .26}" height="${h * .52}" rx="1.4" fill="${BRASS}" ${thin(1.2)}/>` +
      `<rect x="${x + w * .28 + 1.8}" y="${y + h * .24 + 1.8}" width="${w * .26 - 3.6}" height="${h * .52 - 3.6}" rx=".8" fill="none" stroke="${BRASS2}" stroke-width="1"/>` +
      `<path d="M${x + w * .32},${y + h * .43} h${w * .12} m${w * .02},0 h${w * .04} M${x + w * .33},${y + h * .58} h${w * .08} m${w * .02},0 h${w * .07}" stroke="#5a3e2a" stroke-width="1.4" stroke-linecap="round"/>`;
    return `<ellipse cx="34" cy="598" rx="52" ry="8" fill="${SHADOW}" opacity=".16"/>` + spine(-12, 576, 80, 21, "#4f6688") +
      `<rect x="-8" y="557" width="70" height="19" rx="2" fill="#b85a4a" ${thin(2.2)}/><rect x="-8" y="560" width="66" height="13" fill="#efe4cc"/>` +
      `<path d="M-8,564.5 H58 M-8,568.5 H58" stroke="#d6c7a2" stroke-width="1"/><path d="M58,560 C61,562 61,571 58,573" fill="none" stroke="#3a2a1a" stroke-opacity=".25" stroke-width="1.4"/>` +
      spine(-14, 539, 64, 18, "#7d8f55") + `<path d="M40,557 C42,564 40,570 44,576" fill="none" stroke="#c98478" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M14,542 h20 l-4,-5 h-12Z" fill="${BRASS}" ${thin(1.6)}/><rect x="19" y="514" width="10" height="24" fill="#f5ecd6" ${thin(1.6)}/><path d="M21,520 c2,4 0,7 2,10" fill="none" stroke="#dccfae" stroke-width="1.6"/>` +
      `<g${anim(live, "rm-flick")} style="transform-origin:24px 514px"><path d="M24,496 C30,504 30,511 24,513 C18,511 18,504 24,496Z" fill="#e8a33a" ${thin(1.4)}/><path d="M24,503 C27,507 27,510 24,511 C21,510 21,507 24,503Z" fill="#fff3d6"/></g>`;
  }

  // the activity's close-up gets the hall's light too: ivy from the top corner, the shaft, a dim right side
  function actDecor() {
    return ivy([[2, -200], [18, -150], [8, -96], [24, -40], [12, 10], [26, 52]], false, 0) + ivy([[388, -200], [372, -160], [382, -118], [368, -80]], false, 0) +
      `<g pointer-events="none"><path d="M0,-120 L70,-160 L300,320 L150,330Z" fill="#fff3d6" opacity=".2"/><path d="M${W},-200 V330 H${W - 60} L${W - 24},-200Z" fill="#3a2a1a" opacity=".12"/></g>`;
  }

  const plushSvg = (api, id) => api.plush(id).replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const KSCALE = { classic: 1.12, long: 1.08, baby: 1.06, wyvern: 1.1, feathered: 1.06 }, OX = { classic: 226, long: 208, baby: 200, wyvern: 214, feathered: 204 };
  const PLUSH_AT = { classic: [262, 0], long: [226, 4], baby: [246, 4], wyvern: [148, 4], feathered: [228, 4] };

  function draw(api) {
    const kind = api.pick("kind").id, col = api.pick("colour"), bl = api.pick("blanket"), pl = api.pick("plush");
    const hs = api.pick("hoard").id, pile = api.pick("pile"), tr = api.pick("treasure").id;
    const tp = api.pick("tapestry"), lt = api.pick("light").id, wl = api.pick("wall"), fl = api.pick("floor");
    MOOD = api.pick("mood").id === "happy" ? 1 : 0;
    const live = !api.reduced, P = pile.P, k = KSCALE[kind] || 1, ox = OX[kind] || 200, oy = P + 6, cs = COINS[hs === "silver" ? "silver" : "gold"];
    let s = `<defs><style>` +
      `.rm-anim.rm-sway{animation:rm-sway 6s ease-in-out infinite}.rm-anim.rm-drift{animation:rm-drift 16s ease-in-out infinite}.rm-anim.rm-twinkle{animation:rm-twinkle 3.6s ease-in-out infinite}` +
      `.rm-anim.rm-breathe{animation:rm-breathe 4.8s ease-in-out infinite}.rm-anim.rm-nod{animation:rm-nod 4.8s ease-in-out infinite}.rm-anim.rm-smoke{animation:rm-smoke 9.6s ease-out infinite;opacity:0}` +
      `.rm-anim.rm-tailcurl{animation:rm-tailcurl 9s ease-in-out infinite}.rm-anim.rm-tailtip{animation:rm-tailtip 4.5s ease-in-out infinite}.rm-anim.rm-flick{animation:rm-flick 1.6s ease-in-out infinite}` +
      `.rm-anim.rm-whisk{animation:rm-whisk 5s ease-in-out infinite}.rm-anim.rm-whisk2{animation:rm-whisk 5s ease-in-out infinite reverse}.rm-anim.rm-rock{animation:rm-rock 7s ease-in-out infinite}` +
      `.rm-anim.rm-shaft{animation:rm-shaft 12s ease-in-out infinite}@keyframes rm-shaft{0%,100%{transform:translateX(-4px)}50%{transform:translateX(5px)}}` +
      `@keyframes rm-sway{0%,100%{transform:rotate(-1deg)}50%{transform:rotate(1deg)}}@keyframes rm-drift{0%,100%{transform:translateX(-8px)}50%{transform:translateX(8px)}}` +
      `@keyframes rm-twinkle{0%,60%,100%{transform:scale(0)}75%{transform:scale(1) rotate(20deg)}88%{transform:scale(.2)}}` +
      `@keyframes rm-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.035)}}@keyframes rm-nod{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}` +
      `@keyframes rm-smoke{0%,50%{opacity:0;transform:translate(0,4px) scale(.7)}60%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(6px,-18px) scale(1.1)}}` +
      `@keyframes rm-tailcurl{0%,100%{transform:rotate(0)}50%{transform:rotate(-1.2deg)}}@keyframes rm-tailtip{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(10deg)}}` +
      `@keyframes rm-flick{0%,100%{transform:scale(1,1) rotate(-2deg)}35%{transform:scale(.94,1.08) rotate(2deg)}70%{transform:scale(1.04,.95) rotate(-1deg)}}` +
      `@keyframes rm-whisk{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}@keyframes rm-rock{0%,80%,100%{transform:rotate(0)}85%{transform:rotate(-5deg)}90%{transform:rotate(5deg)}95%{transform:rotate(-3deg)}}` +
      `</style></defs>`;
    const wallArt = wl.kind === "loose" ? looseWall(wl) : wl.kind === "hall" ? hallWall(wl, FLOOR) : api.wall(wl, 0, 0, W, FLOOR);
    s += `<g data-slot="wall" data-hop="wall">${wallArt}</g><g data-slot="floor" data-hop="floor">${api.floor(fl, 0, FLOOR, W, H - FLOOR)}</g>` +
      `<rect y="${FLOOR - 12}" width="${W}" height="12" fill="#b9b0a0" ${S(2.4)}/>`;
    s += beams(live) + `<g data-slot="light" data-hop="light">${lights(lt, api, live)}</g>` + wallDecor(api, live, lt);
    s += `<g data-slot="tapestry" data-hop="tapestry">${tapestry(tp, 140, 34, 110, 160, live)}</g>`;
    // (picky run2: the shaft washed over the dragon's head) the window light falls behind the dragon and its hoard
    s += shaft(lt, live);
    // the dragon's back half (with its blanket), the hoard in front of it, then its front half
    const back = kind === "long" ? longBack(col, live) : kind === "baby" ? babyBack(col, api) : kind === "wyvern" ? wyvernBack(col, api) : kind === "feathered" ? featheredBack(col, live) : classicBack(col, api);
    const front = kind === "long" ? longFront(col, live, coinAt(cs)) : kind === "baby" ? babyFront(col, live) : kind === "wyvern" ? wyvernFront(col, live, coinAt(cs)) : kind === "feathered" ? featheredFront(col, live, coinAt(cs)) : classicFront(col, live, coinAt(cs));
    s += `<g transform="translate(${ox} ${oy}) scale(${k})"><g${anim(live, "rm-breathe")} style="transform-origin:0px 0px"><g data-slot="colour" data-hop="colour">${back}</g>` +
      `<g data-slot="blanket" data-hop="blanket">${blanket(bl, kind, api)}</g></g></g>`;
    s += `<g data-slot="hoard" data-hop="hoard">${mound(P, cs, hs)}${hoardPieces(hs, P, cs, kind)}</g>`;
    if (live) s += twinkle(150, P + 34, 0) + twinkle(316, P + 52, 1.8);
    s += `<g data-slot="colour" data-hop="colour"><g transform="translate(${ox} ${oy}) scale(${k})">${front}</g></g>`;
    // the plushie keeping it company, tucked against its side
    const [px, pdy] = PLUSH_AT[kind] || PLUSH_AT.classic;
    s += `<g data-slot="plush" data-hop="plush"><ellipse cx="${px}" cy="${P + 57 + pdy}" rx="26" ry="4.6" fill="${SHADOW}" opacity=".22"/><svg x="${px - 34}" y="${P - 34 + pdy}" width="68" height="78" viewBox="-34 -50 268 306" overflow="visible">${plushSvg(api, pl.id)}</svg></g>`;
    const ca = coinAt(cs);
    s += ca(300, 594, 2) + bookStack(live);
    s += `<g data-slot="treasure" data-hop="treasure">${treasure(tr, col, 346, 590, live)}</g>`;
    return s;
  }

  // ---------- picker tiles (viewBox 0 0 80 80) ----------
  const inBox = (vb, art) => `<svg x="2" y="2" width="76" height="76" viewBox="${vb}">${art}</svg>`;
  // (refined) every head is a profile, facing left: one box fits them all
  const headOf = (kind, col) => inBox("-80 -84 140 140", profileHead(kind, col, false));
  const kindTile = (o, api) => headOf(o.id, api.pick("colour"));
  const colourTile = (o, api) => headOf(api.pick("kind").id, o);
  function blanketTile(o, api) {
    const col = api.pick("colour");
    if (o.id === "none") return `<path d="M14,58 C14,30 66,30 66,58Z" fill="${col.body}" ${S(2.4)}/><path d="M22,40 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0 a6,6 0 0 1 12,0" fill="none" stroke="${col.scale}" stroke-width="2.2" stroke-linecap="round"/>`;
    return inBox("-110 -176 240 240", blanket(o, "classic", api));
  }
  const plushTile = (o, api) => `<svg x="-2" y="0" width="84" height="80" viewBox="-34 -50 268 306">${plushSvg(api, o.id)}</svg>`;
  function hoardTile(o) {
    const cs = COINS[o.id === "silver" ? "silver" : "gold"], kind = PIECES[o.id] || PIECES.gold;
    let s = `<path d="M8,72 C12,52 26,40 40,40 C54,40 68,52 72,72Z" fill="${cs.base}" ${S(2.4)}/>`;
    [[24, 64], [40, 58], [56, 66], [32, 50], [48, 49]].forEach(([x, y], i) => { s += `<ellipse cx="${x}" cy="${y}" rx="6" ry="2.7" fill="${cs.fills[i % 3]}" stroke="${cs.line}" stroke-width="1.4"/>`; });
    if (o.id === "gems") s += sgem(16, 68, 11, "purple", -10) + sgem(64, 69, 11, "yellow", 10);
    return s + P_[kind[0]](24, 60, cs, 0) + P_[kind[1]](40, 50, cs, 1) + P_[kind[3]](57, 62, cs, 3);
  }
  function pileTile(o, api) {
    const cs = COINS[api.pick("hoard").id === "silver" ? "silver" : "gold"], t = { little: 54, cozy: 40, grand: 22 }[o.id];
    let s = `<path d="M6,72 C10,${t + 10} 24,${t} 40,${t} C56,${t} 70,${t + 10} 74,72Z" fill="${cs.base}" ${S(2.4)}/>`;
    for (let y = t + 9; y < 70; y += 9) for (let x = 18 + (y % 2) * 6; x < 64; x += 14) if (Math.abs(x - 40) < (y - t) * 1.4 + 6) s += `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="2.4" fill="${cs.fills[(x + y) % 3]}" stroke="${cs.line}" stroke-width="1.3"/>`;
    if (api.pick("hoard").id === "gems") s += sgem(28, 64, 12, "red", -10) + sgem(52, 62, 12, "green", 8) + sgem(40, t + 10, 13, "blue");
    return s;
  }
  const treasureTile = (o, api) => inBox("292 488 108 108", treasure(o.id, api.pick("colour"), 346, 590, false));
  const tapestryTile = (o) => inBox("110 20 180 206", tapestry(o, 125, 34, 140, 170, false));
  function lightTile(o, api) {
    if (o.id === "torches") return inBox("26 150 60 60", torch(56, 196, false));
    if (o.id === "lanterns") return inBox("4 60 104 104", lantern(56, 120, false));
    return inBox("-6 58 122 122", tallWindow(o.id, 24, 70, 62, 104, api, false));
  }
  function wallTile(slot) { const t = slot.tile; slot.tile = (o, api) => (o.kind === "hall" ? `<svg x="2" y="2" width="76" height="76" viewBox="0 10 170 170"><rect y="10" width="170" height="170" rx="10" fill="${o.base}"/>${hallWall(o, 190, 170)}</svg>`
    // (Jaime: Old Grey Stone's swatch "doesn't match its neighbours, nor what it actually does") its own loose stones
    : o.kind === "loose" ? `<svg x="2" y="2" width="76" height="76" viewBox="0 10 170 170"><rect y="10" width="170" height="170" rx="10" fill="${o.base}"/>${looseWall(o)}</svg>` : t(o, api)); return slot; }

  // ---------- the activity: Sweet Dreams (stroke the sleeping dragon, or hum it a lullaby; it smiles in its sleep) ----------
  // Jaime 2026-12-26. Nothing to win or lose: every stroke gives hearts and a happy wiggle, every lullaby gives a dream.
  // Its result: the dragon keeps a happier smile in the room (the hidden "mood" pick).
  const DREAMS = [
    { id: "coins", text: "It's dreaming of a mountain of gold coins." },
    { id: "buddy", text: "It's dreaming of its plushie buddy." },
    { id: "gem", text: "It's dreaming of the sparkliest gem." },
    { id: "cupcake", text: "It's dreaming of a giant cupcake." },
    { id: "stars", text: "It's dreaming of flying under the stars." },
    { id: "crown", text: "It's dreaming of wearing a golden crown." },
  ];
  function dreamArt(id, api) {
    const cs = COINS.gold;
    if (id === "coins") return `<g transform="translate(0 14) scale(1.6)">${P_.stack(-14, 6, cs)}${P_.stack(12, 8, cs)}${P_.coin(0, -2, cs)}</g>`;
    if (id === "gem") return sgem(0, 0, 58, "blue");
    if (id === "crown") return `<g transform="translate(0 16) scale(2.2)">${P_.crown(0, 0)}</g>`;
    if (id === "buddy") return `<svg x="-34" y="-38" width="68" height="78" viewBox="-34 -50 268 306" overflow="visible">${plushSvg(api, api.pick("plush").id)}</svg>`;
    if (id === "stars") return `<path d="M8,-26 C-18,-22 -22,16 6,22 C-6,10 -6,-12 8,-26Z" fill="#efe4cc" ${S(2.2)}/>` + emblemStar(22, -8, 9) + emblemStar(-20, 14, 7);
    // a cupcake: the wrapper, the frosting swirl, a cherry
    return `<path d="M-20,2 L-14,28 H14 L20,2Z" fill="#c98478" ${S(2.4)}/><path d="M-9,4 L-6,28 M0,4 V28 M9,4 L6,28" stroke="#d9a49a" stroke-width="2.4"/>` +
      `<path d="M-24,4 C-30,-8 -16,-14 -12,-12 C-14,-24 6,-28 10,-16 C22,-20 30,-6 22,4Z" fill="#f5ecd6" ${S(2.4)}/><circle cx="2" cy="-24" r="6" fill="#d9574a" ${S(2)}/>`;
  }
  const emblemStar = (x, y, r) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + f1(x + q * Math.cos(a)) + "," + f1(y + q * Math.sin(a)); } return `<path d="${d}Z" fill="#d4a843" ${S(1.8)}/>`; };
  const heartPath = (x, y, k) => `M${x},${y + 5 * k} C${x - 8 * k},${y - k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - k} ${x},${y + 5 * k}Z`;
  const notePath = (x, y) => `<path d="M${x},${y} V${y - 22} L${x + 12},${y - 26} V${y - 4}" fill="none" ${S(2.4)}/><ellipse cx="${x - 4}" cy="${y}" rx="6" ry="4.6" fill="#8a5a7a" ${S(2)}/><ellipse cx="${x + 8}" cy="${y - 4}" rx="6" ry="4.6" fill="#8a5a7a" ${S(2)}/>`;
  const ICON_PAW = `<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="15" rx="6" ry="5" fill="#d9a49a" ${S(1.8)}/><circle cx="6" cy="9" r="2.4" fill="#d9a49a" ${S(1.6)}/><circle cx="10.5" cy="6" r="2.4" fill="#d9a49a" ${S(1.6)}/><circle cx="15" cy="6.5" r="2.4" fill="#d9a49a" ${S(1.6)}/><circle cx="18.6" cy="10" r="2.4" fill="#d9a49a" ${S(1.6)}/></svg>`;
  const ICON_NOTE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8,18 V5 L18,3 V15" fill="none" ${S(2)}/><ellipse cx="6" cy="18" rx="3.4" ry="2.6" fill="#8a5a7a" ${S(1.6)}/><ellipse cx="16" cy="15.5" rx="3.4" ry="2.6" fill="#8a5a7a" ${S(1.6)}/></svg>`;
  const ICON_MOON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14,3 C7,4 5,14 11,19 C15,22 20,20 21,17 C15,18 10,12 14,3Z" fill="#d4a843" ${S(1.8)}/><path d="M6,6 l.8,1.8 1.9,.3 -1.4,1.3 .4,1.9 -1.7,-1 -1.7,1 .4,-1.9 -1.4,-1.3 1.9,-.3Z" fill="#d4a843"/></svg>`;

  function sweetDreams(host) {
    const el = host.el, api = host.api, reduced = host.reduced, snd = host.sound;
    const kind = host.pick("kind").id, col = host.pick("colour"), bl = host.pick("blanket"), wl = host.pick("wall");
    // (picky run1) the close-up follows the room's picks: the pile's height, the treasure, the plushie buddy
    const pileId = host.pick("pile").id, PD = pileId === "grand" ? -14 : pileId === "little" ? 10 : 0;
    let mood = host.pick("mood").id === "happy" ? 1 : 0, strokes = 0, dreamAt = Math.floor(Math.random() * DREAMS.length), humming = false;
    const timers = [], later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const headFn = kind === "long" ? longHead : kind === "baby" ? babyHead : kind === "wyvern" ? wyvernHead : kind === "feathered" ? featheredHead : classicHead;
    const pat = api.uid("asc");
    el.innerHTML = `<style>
      .ca-stage{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}
      .ca-stage svg{display:block;border:3px solid ${INK};border-radius:22px;background:#f5ecd6;touch-action:manipulation;user-select:none;-webkit-user-select:none}
      .ca-cap{margin:0;text-align:center;font-weight:900;font-size:15px;color:#9a6e50;min-height:2.6em;display:flex;align-items:center;justify-content:center;padding:0 8px}
      .ca-row{display:flex;gap:10px;justify-content:center}
      .ca-btn{flex:1;max-width:240px;display:inline-flex;align-items:center;justify-content:center;gap:8px;height:58px;border-radius:18px;background:#f5ecd6;border:2.5px solid ${INK};box-shadow:0 3px 0 ${INK};font:inherit;font-size:16px;font-weight:900;color:${INK};cursor:pointer}
      .ca-btn svg{width:28px;height:28px}
      .ca-btn:active{transform:translateY(3px);box-shadow:none}
      .ca-btn[disabled]{opacity:.6}
      .ca-up{animation:ca-up 1.7s ease-out forwards}
      @keyframes ca-up{0%{opacity:0;transform:translate(0,10px) scale(.6)}15%{opacity:1}100%{opacity:0;transform:translate(var(--dx,0px),-90px) scale(1.1)}}
      .ca-wiggle{animation:ca-wiggle .7s ease-in-out}
      @keyframes ca-wiggle{0%,100%{transform:rotate(0)}30%{transform:rotate(-3deg)}65%{transform:rotate(2.5deg)}}
      .ca-pop{animation:ca-pop .5s cubic-bezier(.3,1.6,.5,1) both}
      @keyframes ca-pop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
      .ca-curl{animation:ca-curl 1.4s ease-in-out 2}
      @keyframes ca-curl{0%,100%{transform:rotate(0)}50%{transform:rotate(-24deg)}}
      .ca-breathe{animation:rm-breathe 4.8s ease-in-out infinite}
      @keyframes rm-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,1.03)}}
      @media (prefers-reduced-motion: reduce){.ca-up,.ca-wiggle,.ca-pop,.ca-curl,.ca-breathe{animation:none!important}.ca-up{opacity:1}}
    </style>
    <div class="ca-stage"><svg id="ca-svg" viewBox="0 0 390 430" preserveAspectRatio="xMidYMid meet" role="img" aria-label="The sleeping dragon, close up"></svg></div>
    <p class="ca-cap" id="ca-cap">Shh... it's fast asleep. Give it a gentle stroke, or hum it a lullaby.</p>
    <div class="ca-row"><button type="button" class="ca-btn" id="ca-stroke">${ICON_PAW}<span>Stroke</span></button><button type="button" class="ca-btn" id="ca-hum">${ICON_NOTE}<span>Hum a lullaby</span></button></div>`;
    const $ = (id) => el.querySelector("#" + id), svg = $("ca-svg");

    // the close-up: the wall, its back behind its head, the coins, its paws, the head, the tail tip
    function hump() {
      const d = "M120,330 C110,210 200,140 300,140 C380,140 430,220 420,330Z";
      let s = `<defs>${scalePattern(pat, col, 30, 18)}<clipPath id="${pat}c"><path d="${d}"/></clipPath></defs>`;
      if (kind === "long" || kind === "feathered") for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * .13), nx = Math.cos(a), ny = Math.sin(a); s += plate(300 + nx * 118, 300 + ny * 158, nx, ny, 26, 24, col.mane, 2.2); }
      else for (let i = 0; i < 6; i++) { const a = Math.PI * (1.12 + i * .14), nx = Math.cos(a), ny = Math.sin(a); s += plate(300 + nx * 118, 300 + ny * 158, nx, ny, 26, 20, col.dark, 2.2); }
      // refined: a flat shade on the lower side, the belly in its own tone with plate lines, a wing folded close
      s += `<path d="${d}" fill="${col.body}" ${S(2.8)}/><g clip-path="url(#${pat}c)"><rect x="100" y="130" width="330" height="200" fill="url(#${pat})"/>` +
        `<path d="M100,250 C200,226 330,224 430,246 V340 H100Z" fill="#3a2a1a" opacity=".1"/>` +
        `<path d="M100,296 C200,280 340,280 430,292 V340 H100Z" fill="${col.belly}" ${S(2.2)}/>` +
        [150, 186, 222, 258, 294, 330, 366, 400].map((x) => `<path d="M${x},${f1(289 - Math.abs(x - 280) * .02)} q-3,16 0,34" fill="none" stroke="${col.scale}" stroke-width="1.8"/>`).join("") + `</g>`;
      // (Jaime: the blanket sat too low) the blanket drapes OVER the top of the back, its hem hanging down both sides,
      // a soft fold or two, a tassel at a hem point; the folded wing lies on top of it
      if (bl && bl.id !== "none") {
        const pid = api.uid("abp"), bd = "M150,262 C142,200 206,136 300,136 C386,136 426,204 424,262 Q413,272 402,254 Q391,265 380,248 Q369,259 358,243 Q347,255 336,239 Q325,252 314,237 Q303,250 292,236 Q281,250 270,236 Q259,251 248,238 Q237,253 226,241 Q215,257 204,246 Q193,262 182,251 Q171,269 160,258 Q155,274 150,262Z";
        s += `<defs>${blanketPattern(bl, pid)}</defs><path d="${bd}" fill="url(#${pid})" ${S(2.6)}/>` +
          `<path d="M214,170 C222,200 226,230 224,252 M370,166 C376,196 380,226 380,250" fill="none" stroke="#3a2a1a" stroke-width="5" opacity=".1" stroke-linecap="round"/>` +
          `<path d="M380,248 v8" stroke="${BRASS2}" stroke-width="2"/><circle cx="380" cy="260" r="4.4" fill="${BRASS}" ${thin(1.4)}/><path d="M380,264 l-5,15 h10Z" fill="${BRASS}" ${thin(1.4)}/><path d="M376,270 h8" stroke="${BRASS2}" stroke-width="1.2"/>`;
      }
      if (kind === "classic" || kind === "wyvern") s += `<g transform="translate(262 262) scale(1.05)">${batWing(col, [-40, -40], [6, -90], [[6, -90], [62, -74], [90, -50], [100, -24], [94, -4]])}</g>`;
      if (kind === "baby") s += `<g transform="translate(270 256) scale(1)">${batWing(col, [-30, -30], [0, -64], [[0, -64], [40, -50], [58, -28], [54, -8]])}</g>`;
      return s;
    }
    function coins() {
      // (Jaime: the room's picks show the same way here) the room's hoard: its coins, and three of its own pieces
      const hs = host.pick("hoard").id, CS = COINS[hs === "silver" ? "silver" : "gold"];
      let d = `M0,430 V${318 + PD}`;
      for (let x = 0; x <= 390; x += 6) d += ` L${x},${f1(312 + PD - 4 * Math.abs(Math.sin((x + 3) / 10)))}`;
      let s = `<path d="${d} V430Z" fill="${CS.base}" ${S(2.6)}/>`;
      // the same real heap as the room: overlapping coins of mixed sizes at angles, each with a rim
      const cg = CS, rn = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
      for (let i = 0, y = 322 + PD; y < 436; y += 10) for (let x = 2 + rn(i++) * 14; x < 392; x += 18 + rn(i++) * 10) {
        const yy = f1(y + rn(i++) * 6 - 3), r = 8 + rn(i++) * 6, a = f1(rn(i++) * 40 - 20), X = f1(x);
        s += `<g transform="rotate(${a} ${X} ${yy})"><ellipse cx="${X}" cy="${yy}" rx="${f1(r)}" ry="${f1(r * .42)}" fill="${cg.fills[Math.floor(rn(i++) * 3)]}" stroke="${cg.line}" stroke-width="1.8"/>` +
          `<ellipse cx="${X}" cy="${yy}" rx="${f1(r * .6)}" ry="${f1(r * .24)}" fill="none" stroke="${cg.line}" stroke-width="1.3" opacity=".7"/></g>`;
      }
      s += sgem(120, 402, 22, "blue", -6) + sgem(300, 416, 20, "red", 8) + (hs === "gems" ? sgem(196, 412, 20, "green", 4) + sgem(250, 398, 17, "purple", -10) : "");
      // a couple of neat coin stacks and one big star coin, sitting on the pile
      const stack = (x, y, n) => { let t = ""; for (let i = n - 1; i >= 0; i--) t += `<ellipse cx="${x}" cy="${y - i * 7}" rx="16" ry="6" fill="${CS.fills[i % 3]}" stroke="${CS.line}" stroke-width="2"/>`; return `<path d="M${x - 16},${y} V${y - (n - 1) * 7} M${x + 16},${y} V${y - (n - 1) * 7}" stroke="${CS.line}" stroke-width="2"/>` + t; };
      // the room's treasure sits on the heap at the left (where a coin stack and the star coin were)
      s += stack(356, 404, 3) + (pileId === "grand" ? stack(300, 398, 5) : "") +
        `<g transform="translate(52 ${420 + PD * .4}) scale(.82) translate(-346 -590)">${treasure(host.pick("treasure").id, col, 346, 590, !reduced)}</g>`;
      const kinds = PIECES[hs] || PIECES.gold;
      s += [[158, 408, 2], [262, 392, 1], [214, 424, 4]].map(([x, y, i]) => `<g transform="translate(${x} ${y}) scale(1.5) translate(${-x} ${-y})">${P_[kinds[i]](x, y, CS, i)}</g>`).join("");
      return s;
    }
    function tail() {
      const t = tube([[400, 300], [352, 318], [320, 352], [334, 384]], 30, 12, 10);
      const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
      const tip = kind === "long" ? `<path d="M-4,-4 C8,-26 26,-24 36,-10 C28,-14 22,-10 24,-4 C34,-4 42,4 40,14 C32,6 22,6 18,10 C22,18 18,26 10,28 C10,18 2,10 -4,6Z" fill="${col.mane}" ${S(2.2)}/>`
        : kind === "feathered" ? [-46, -24, -2, 20, 42].map((a, i) => feather(0, 0, a, i % 2 ? 46 : 56, i % 2 ? col.mane : col.mem, col.dark)).join("")
        : `<path d="M-3,0 C5,-3 9,-10 7,-17 C17,-12 25,-6 31,0 C25,6 17,12 7,17 C9,10 5,3 -3,0Z" fill="${col.dark}" ${S(2.2)}/><path d="M4,0 H22" stroke="${col.mem}" stroke-width="1.6" stroke-linecap="round"/>`;
      return `<g id="ca-tail" style="transform-origin:352px 318px"><path d="${t.d}" fill="${col.body}" ${S(2.6)}/>${tubeBelly(t, col, .1, .95)}<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})">${tip}</g></g>`;
    }
    function paws() { if (kind === "feathered") return ""; return `<g transform="translate(110 318) scale(1.6)">${paw(0, 0, col)}</g><g transform="translate(226 320) scale(1.6)">${paw(0, 0, col)}</g>`; }
    // the room's plushie buddy, snuggled against the dragon's side
    function buddy() { return `<ellipse cx="300" cy="${330 + PD * .4}" rx="34" ry="5" fill="${SHADOW}" opacity=".22"/><svg x="254" y="${222 + PD * .4}" width="92" height="106" viewBox="-34 -50 268 306" overflow="visible">${plushSvg(api, host.pick("plush").id)}</svg>`; }
    // where its murmurs are said from: its snout, to the left, so a bubble never runs into the dream cloud
    const sayAt = `<rect id="ca-sayat" x="40" y="208" width="70" height="8" fill="none" pointer-events="none"/>`;
    function head() { return `<g id="ca-head" style="transform-origin:165px 300px;cursor:pointer"><g class="${reduced ? "" : "ca-breathe"}" style="transform-origin:165px 300px"><g transform="translate(165 232) scale(1.7)">${headFn(col, false, mood)}</g></g></g>`; }
    function draw() {
      // the wall reaches up to y = -200, for tall phones (host.fit grows the picture upward)
      const wallArt = wl.kind === "loose" ? `<g transform="translate(0 -400)">${looseWall(wl)}</g>` + looseWall(wl) : wl.kind === "hall" ? `<g transform="translate(0 -200)">${hallWall(wl, FLOOR + 200)}</g>` : api.wall(wl, 0, -200, W, FLOOR + 200);
      // (hub pick) the hall frames the close-up: the ceiling beam, the chosen lights and the tapestry fill the wall above it
      const tp = host.pick("tapestry"), lt = host.pick("light").id, hall = `<g transform="translate(0 -200)">${beams(!reduced)}${tapestry(tp, 140, 34, 110, 160, !reduced)}</g><g transform="translate(0 -170)">${lights(lt, api, !reduced)}</g>`;
      svg.innerHTML = wallArt + hall + actDecor() + hump() + coins() + tail() + buddy() + paws() + head() + sayAt + `<g id="ca-fx"></g><g id="ca-dream"></g>`;
      $("ca-head") && $("ca-head").addEventListener("click", stroke);
    }
    const fx = () => $("ca-fx");
    function float(art, x, y, dx, delay) {
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.innerHTML = art; g.setAttribute("style", `transform-origin:${x}px ${y}px;--dx:${dx}px;animation-delay:${delay}s`);
      if (!reduced) g.setAttribute("class", "ca-up");
      fx().appendChild(g);
      later(() => g.remove(), reduced ? 2400 : 1800 + delay * 1000);
    }
    function happy() {
      const h = $("ca-head"); if (!h || reduced) return;
      h.classList.remove("ca-wiggle"); void h.getBBox(); h.classList.add("ca-wiggle");
    }
    function curl() { const t = $("ca-tail"); if (!t || reduced) return; t.classList.remove("ca-curl"); void t.getBBox(); t.classList.add("ca-curl"); }
    function setMood(m) {
      if (m <= mood) return;
      mood = Math.min(2, m); draw();
      if (mood >= 1) host.setPick("mood", "happy");
    }
    function stroke() {
      strokes++;
      setMood(strokes >= 4 ? 2 : 1);
      happy();
      [[-40, 150], [0, 140], [40, 150]].forEach(([dx, y], i) => float(`<path d="${heartPath(165 + dx, y, 2.2)}" fill="#c98478" ${S(2)}/>`, 165 + dx, y, dx * .4, i * .15));
      if (snd) { snd.hush(0, .5, { freq: 260, q: .6, vol: .12 }); snd.tone(523, .05, .3, { type: "sine", vol: .12 }); snd.tone(659, .18, .4, { type: "sine", vol: .1 }); }
      if (mood >= 2) curl();
      $("ca-cap").textContent = mood >= 2 ? "It's smiling in its sleep. So cozy!" : "Mmm... it likes that.";
      if (strokes % 3 === 0) host.say($("ca-sayat"), ["Mmm... purrr...", "Zzz... that's nice...", "Mmm... more please...", "Zzz... so cozy..."]);
    }
    function hum() {
      if (humming) return;
      humming = true; $("ca-hum").disabled = true;
      $("ca-cap").textContent = "La la la... a soft lullaby...";
      // a little tune of our own: soft sine notes, slow (it follows the town's sound switch)
      if (snd) snd.notes([[392, 0, 1], [330, 1, 1], [392, 2, 2], [440, 4, 1], [392, 5, 1], [330, 6, 2], [294, 8, 1], [330, 9, 1], [262, 10, 3]], 96, { type: "sine", vol: .22 });
      // (picky run1: the notes rose faint from the coins, far from the dragon) they rise from beside its head, over the wall
      for (let i = 0; i < 6; i++) later(() => float(notePath(34 + (i % 3) * 22, 196), 34, 196, 16 + i * 8, 0), i * 700);
      later(() => {
        humming = false; $("ca-hum").disabled = false;
        setMood(2); happy(); curl();
        const dr = DREAMS[dreamAt++ % DREAMS.length], g = $("ca-dream");
        g.innerHTML = `<g class="${reduced ? "" : "ca-pop"}" style="transform-origin:300px 80px">` +
          `<circle cx="226" cy="168" r="7" fill="#f5ecd6" ${S(2.2)}/><circle cx="242" cy="146" r="10" fill="#f5ecd6" ${S(2.2)}/>` +
          `<path d="M250,96 C236,96 232,70 252,64 C250,40 280,30 296,42 C310,22 346,28 350,50 C374,50 382,80 364,92 C376,112 350,130 332,120 C318,138 282,134 276,118 C256,126 238,112 250,96Z" fill="#f5ecd6" ${S(2.6)}/>` +
          `<g transform="translate(304 82)">${dreamArt(dr.id, api)}</g></g>`;
        $("ca-cap").textContent = dr.text;
        if (snd) snd.tone(784, 0, .5, { type: "sine", vol: .12 });
      }, reduced ? 1200 : 4400);
    }
    // the close-up keeps its shape: as big as the space under the top bar allows
    draw();
    if (host.fit) host.fit(el.querySelector(".ca-stage"), svg, { w: 390, h: 430, maxH: 630 });
    $("ca-stroke").addEventListener("click", stroke);
    $("ca-hum").addEventListener("click", hum);
    return () => timers.forEach(clearTimeout);
  }

  const MURMURS = ["Zzz... mmm... my shiny coins...", "Mmm... five more minutes...", "Zzz... checkmate... zzz...", "Snnrk... is it breakfast?",
    "Zzz... the sparkliest gem... mine...", "Mmm... so warm and cozy...", "Zzz... hearts on hearts... zzz..."];

  // ================= REFINED dragons (Jaime 2026-12-26: "Dragon is kind of ugly. He needs a couple rounds still") =================
  // These declarations come last, so they replace the house-style heads and wings above (a later function declaration
  // wins). Every dragon now sleeps with its head in a soft 3/4 profile, facing left: a long elegant snout resting on its
  // paws, a closed eye with lashes under a brow ridge, horns swept back along the neck, an ear fin, a jaw line in the
  // belly tone. Inner detail has no outline colour (REFINED.md): ridges, scale arcs and lashes are darker tones.
  // Head-local: (0, 0) is the middle of the skull, the snout tip near (-66, 12), the back of the skull near (44, -4).
  const HEADS = {
    classic: { snout: 1, horns: "curved", fin: 1 },
    wyvern: { snout: 1.06, horns: "swept", fin: 1.25, nose: true },
    long: { snout: 1, horns: "antlers", fin: 0, whiskers: true, mane: true, beard: true },
    baby: { snout: .72, horns: "nubs", fin: .8, eye: 1.25 },
    feathered: { snout: 1, horns: "feathers", fin: 0, brows: true },
  };
  const shadeOf = (col) => col.dark;
  function profileHead(kind, col, live, m = 0) {
    const H = HEADS[kind] || HEADS.classic, q = H.snout, X = (x) => f1(x < 0 ? x * q : x), ek = H.eye || 1;
    // a domed skull, a soft stop above the eye, a straight bridge tapering to a rounded nose with a nostril bump
    const skull = `M44,-6 C42,-28 22,-40 0,-38 C-12,-37 -20,-31 ${X(-25)},-23 C${X(-36)},-18 ${X(-50)},-12 ${X(-60)},-5 C${X(-68)},1 ${X(-71)},9 ${X(-67)},16 ` +
      `C${X(-63)},22 ${X(-55)},24 ${X(-46)},24 C${X(-30)},26 -8,34 12,32 C30,30 42,22 45,12 C47,4 47,-2 44,-6Z`;
    const jaw = `M${X(-56)},24 C${X(-40)},33 -8,38 22,32 C33,28 40,21 43,13 C30,23 2,27 ${X(-20)},26 C${X(-36)},26 ${X(-48)},25 ${X(-56)},24Z`;
    let back = "", front = "";
    // the long dragon's mane, behind the head
    if (H.mane) for (let i = 0; i < 5; i++) { const a = -1.1 + i * .5, nx = Math.cos(a), ny = Math.sin(a); back += plate(34 + nx * 8, 2 + ny * 18, nx, ny, 16, 18, col.mane, 1.8); }
    // the ear fin, sweeping back
    if (H.fin) back += `<g transform="translate(30 -10) scale(${H.fin})"><path d="M0,-4 C14,-12 30,-18 40,-16 C34,-8 28,2 10,8Z" fill="${col.mem}" ${S(2)}/><path d="M6,-2 C16,-8 26,-12 34,-13 M8,3 C16,0 22,-3 28,-6" fill="none" stroke="${col.dark}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    // horns
    const horn = (x, y, len, lift, fill) => `<path d="M${x},${y} C${x + len * .24},${y - lift * .8} ${x + len * .6},${y - lift} ${x + len},${y - lift * .9} C${x + len * .7},${y - lift * .6} ${x + len * .4},${y - lift * .3} ${x + 14},${y + 6}Z" fill="${fill}" ${S(2.2)}/>` +
      [.34, .52, .7].map((t) => `<path d="M${f1(x + len * t)},${f1(y - lift * (.72 + t * .2))} l${f1(-3 + t * 2)},${f1(lift * .2)}" stroke="${col.dark}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`).join("");
    // the far horn a step darker than the near one (both ivory-ish, so they read against the body)
    if (H.horns === "curved") back += horn(2, -34, 60, 32, "#d9c39a") + horn(12, -30, 70, 28, col.belly);
    if (H.horns === "swept") back += horn(0, -34, 80, 22, "#d9c39a") + horn(12, -30, 88, 16, col.belly);
    if (H.horns === "nubs") back += horn(4, -30, 26, 20, col.belly) + horn(16, -26, 26, 16, col.belly);
    if (H.horns === "antlers") {
      const ant = (dx, c) => { const d = `M${6 + dx},-30 C${10 + dx},-50 ${22 + dx},-62 ${40 + dx},-72 M${18 + dx},-50 C${26 + dx},-52 ${34 + dx},-50 ${42 + dx},-44 M${28 + dx},-62 C${28 + dx},-70 ${30 + dx},-76 ${34 + dx},-82`;
        return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`; };
      back += ant(-6, col.dark) + ant(6, "#e6cc96");
    }
    if (H.horns === "feathers") for (let i = 0; i < 6; i++) { const a = -150 + i * 22; back += feather(14 + i * 6, -28 + i * 4, a + 90, i % 2 ? 34 : 42, i % 2 ? col.mane : col.mem, col.dark, 1.8); }
    // the head itself, the jaw in the belly tone, a few scale arcs over the skull
    let s = back + `<path d="${skull}" fill="${col.body}" ${S(2.4)}/><path d="${jaw}" fill="${col.belly}"/>` +
      `<path d="M-2,-30 a6,6 0 0 1 12,0 M12,-26 a6,6 0 0 1 12,0 M24,-20 a6,6 0 0 1 11,0 M4,-22 a6,6 0 0 1 12,0" fill="none" stroke="${col.scale}" stroke-width="1.6" stroke-linecap="round"/>`;
    // little ridge plates along the bridge of the snout

    if (H.nose) s += `<path d="M${X(-50)},-10 C${X(-50)},-22 ${X(-44)},-28 ${X(-38)},-30 C${X(-38)},-22 ${X(-40)},-16 ${X(-42)},-10Z" fill="${col.belly}" ${S(1.8)}/>`;
    // brow ridge, closed eye with lashes, blush, nostril
    const ex = -6, ey = -11;
    s += H.brows ? `<path d="M${ex - 16},${ey - 6} C${ex - 6},${ey - 18} ${ex + 10},${ey - 16} ${ex + 16},${ey - 8} C${ex + 6},${ey - 11} ${ex - 6},${ey - 10} ${ex - 16},${ey - 6}Z" fill="${col.mane}" ${S(1.6)}/>`
      : `<path d="M${ex - 14},${ey - 7} C${ex - 6},${ey - 14} ${ex + 8},${ey - 14} ${ex + 14},${ey - 7}" fill="none" stroke="${col.dark}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<path d="M${f1(ex - 10 * ek)},${ey} Q${ex},${f1(ey + 8 * ek)} ${f1(ex + 10 * ek)},${ey}" fill="none" ${S(2.4)}/>` +
      [[-7, 4, -2], [0, 5.5, 0], [7, 4, 2]].map(([dx, l, sx]) => `<path d="M${f1(ex + dx * ek)},${f1(ey + (dx ? 4.6 : 6) * ek)} l${sx},${f1(l * ek * .7)}" ${S(1.6)}/>`).join("") +
      `<ellipse cx="${ex + 4}" cy="${ey + 18}" rx="${8 + m * 1.5}" ry="${4.4 + m * .8}" fill="#c98478" opacity=".5"/>` +
      `<path d="M${X(-64)},5 c2,-4 7,-4 8,0" fill="none" ${S(2)}/>`;
    // the sleeping smile along the jaw: soft, happy, or an open dreamy grin
    const a = [X(-62), 17], b = [X(-30), 21];
    s += m >= 2 ? `<path d="M${a[0]},${a[1]} C${X(-50)},26 ${X(-38)},29 ${b[0]},${b[1] - 4} C${X(-40)},22 ${X(-52)},20 ${a[0]},${a[1]}Z" fill="#b85a4a" ${S(2)}/>`
      : `<path d="M${a[0]},${a[1]} C${X(-50)},${21 + m * 2} ${X(-38)},${23 + m * 2} ${b[0]},${b[1] - m * 4}" fill="none" ${S(2.2)}/>`;
    // whiskers and a beard for the long dragon
    if (H.whiskers) {
      const wd = (dy, len) => `M${X(-58)},${4 + dy} C${X(-74)},${dy} ${X(-84)},${14 + dy} ${f1(X(-92) - len)},${10 + dy}`;
      s += `<g${anim(live, "rm-whisk")} style="transform-origin:${X(-58)}px 4px">` + [wd(0, 6), wd(6, 0)].map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col.mane}" stroke-width="2" stroke-linecap="round"/>`).join("") + `</g>`;
    }
    if (H.beard) s += `<path d="M${X(-40)},30 C${X(-40)},40 ${X(-34)},46 ${X(-26)},48 C${X(-26)},42 ${X(-24)},36 ${X(-22)},31Z" fill="${col.mane}" ${S(1.8)}/>`;
    return s + front + smoke(f1(X(-60)), 0, live);
  }
  function classicHead(col, live, m = 0) { return profileHead("classic", col, live, m); }
  function wyvernHead(col, live, m = 0) { return profileHead("wyvern", col, live, m); }
  function longHead(col, live, m = 0) { return profileHead("long", col, live, m); }
  function babyHead(col, live, m = 0) { return profileHead("baby", col, live, m); }
  function featheredHead(col, live, m = 0) { return profileHead("feathered", col, live, m); }

  // folded wings, refined: the arm in the dark tone, the fingers as thin dark lines (no outline), close together,
  // lying back along the body; the skin in two tones (the lower panels in shade)
  function batWing(col, sh, wr, tips) {
    let d = `M${sh[0]},${sh[1]} L${wr[0]},${wr[1]}`;
    tips.forEach((t, i) => { const p = i ? tips[i - 1] : wr; d += i ? ` Q${f1((p[0] + t[0]) / 2 + (t[1] - p[1]) * .14)},${f1((p[1] + t[1]) / 2 - (t[0] - p[0]) * .14)} ${t[0]},${t[1]}` : ` L${t[0]},${t[1]}`; });
    d += ` Q${f1((tips[tips.length - 1][0] + sh[0]) / 2)},${f1((tips[tips.length - 1][1] + sh[1]) / 2 + 10)} ${sh[0]},${sh[1]}Z`;
    const id = "bw" + Math.round(Math.abs(sh[0] * 7 + wr[1] * 3 + tips.length));
    const fingers = tips.slice(1).map((t) => `M${wr[0]},${wr[1]} Q${f1((wr[0] + t[0]) / 2 + 4)},${f1((wr[1] + t[1]) / 2 - 4)} ${t[0]},${t[1]}`).join(" ");
    const arm = `M${sh[0]},${sh[1]} Q${f1((sh[0] + wr[0]) / 2 - 6)},${f1((sh[1] + wr[1]) / 2 - 4)} ${wr[0]},${wr[1]}`;
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${col.mem}"/>` +
      `<g clip-path="url(#${id})"><path d="M${tips[0][0]},${tips[0][1] + 40} L${tips[tips.length - 1][0] + 40},${tips[tips.length - 1][1] + 60} L${sh[0] - 40},${sh[1] + 80}Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="${d}" fill="none" ${S(2.4)}/><path d="${fingers}" fill="none" stroke="${col.dark}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${col.dark}" stroke-width="5.4" stroke-linecap="round"/>` +
      `<path d="M${wr[0] - 3},${wr[1] - 1} C${wr[0] - 3},${wr[1] - 10} ${wr[0] + 2},${wr[1] - 15} ${wr[0] + 7},${wr[1] - 16} C${wr[0] + 6},${wr[1] - 10} ${wr[0] + 6},${wr[1] - 5} ${wr[0] + 5},${wr[1] + 1}Z" fill="${col.belly}" ${S(1.6)}/>`;
  }
  // the Classic, refined: the same curled body, a flat shade on its lower side, belly plates, and a wing folded close
  function classicBack(col, api) {
    const pat = api.uid("sc"), clip = api.uid("bc");
    let s = `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${BODY}"/></clipPath></defs>`;
    s += curvePlates([[-125, 0], [-132, -62], [-72, -114], [8, -114]], [.32, .46, .6, .74, .88], 20, 16, col.dark) + curvePlates([[8, -114], [92, -114], [138, -62], [130, 0]], [.12, .26, .4, .54, .68, .82], 20, 16, col.dark);
    s += `<path d="${BODY}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-140" y="-120" width="280" height="120" fill="url(#${pat})"/>` +
      `<path d="M-140,-34 C-60,-58 60,-62 140,-40 V0 H-140Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-121,-12 C-90,-30 70,-34 127,-14 L130,0 H-125Z" fill="${col.belly}" ${S(2)}/>` +
      [-86, -58, -30, -2, 26, 54, 82].map((x) => `<path d="M${x},-27 q-3,12 0,26" fill="none" stroke="${col.scale}" stroke-width="1.6"/>`).join("");
    s += batWing(col, [-40, -92], [4, -140], [[4, -140], [68, -126], [104, -104], [120, -82], [118, -64]]);
    return s;
  }
  // the Wyvern's cloak wing and far wing go through batWing (above); its feet and tail stay
  // a clear, simple old key on an iron peg: a round bow with a hole, a straight shaft, two square teeth
  function keys(x, y) {
    return `<circle cx="${x}" cy="${y - 4}" r="2.6" fill="#4a4a48"/><path d="M${x},${y - 2} V${y + 2}" stroke="#4a4a48" stroke-width="2.2" stroke-linecap="round"/>` +
      `<circle cx="${x}" cy="${y + 10}" r="8" fill="${BRASS}" ${thin(1.6)}/><circle cx="${x}" cy="${y + 10}" r="3.2" fill="#3a2a1a" opacity=".55"/>` +
      `<rect x="${x - 2}" y="${y + 17}" width="4" height="24" rx="1" fill="${BRASS}" ${thin(1.4)}/>` +
      `<path d="M${x + 2},${y + 33} h7 v3 h-3 v3 h4 v3 h-8Z" fill="${BRASS}" ${thin(1.4)}/>`;
  }

  // ================= REFINED dragons, round 3 (Jaime 2026-12-27: "These dragons look really funny. They need a lot of help") =================
  // These come after the earlier refined block, so these declarations win. Goals, from her notes:
  // an elegant TAPERED head (long muzzle narrowing to the nose, a brow and cheekbone, the jaw sweeping back to the ear,
  // horns flowing back along the skull); the far wing BEHIND the near one, off the same shoulder; the serpents lie in a
  // loose S along the hoard (head, neck, a hump, a dip into the coins, a second hump, the tail curling round the front);
  // real feet (digits with knuckles, hooked claws, a pad); a shapelier Baby.
  const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const farCol = (col) => ({ ...col, mem: mixHex(col.mem, "#3a2a1a", .16), body: mixHex(col.body, "#3a2a1a", .14), dark: mixHex(col.dark, "#3a2a1a", .1) });
  const HEADS2 = {
    classic: { q: 1, horns: "curved", fin: 1 },
    wyvern: { q: 1.08, horns: "swept", fin: 1.15, nose: true, spikes: true },
    long: { q: 1.1, horns: "antlers", fin: 0, whiskers: true, mane: true, beard: true },
    baby: { q: .72, horns: "nubs", fin: .85, eye: 1.15, dome: 1.12 },
    feathered: { q: 1.02, horns: "feathers", fin: 0, brows: true },
  };
  // Head-local: (0, 0) the middle of the skull; the nose tip near (-76, 0); the back of the skull near (44, -8).
  function profileHead(kind, col, live, m = 0) {
    const H = HEADS2[kind] || HEADS2.classic, q = H.q, X = (x) => f1(x < -12 ? -12 + (x + 12) * q : x), d = H.dome || 1, Y = (y) => f1(y * d);
    const skull = `M42,-8 C40,${Y(-24)} 30,${Y(-33)} 16,${Y(-35)} C4,${Y(-37)} -6,${Y(-34)} -12,${Y(-28)} C${X(-18)},-23 ${X(-24)},-21 ${X(-32)},-19 ` +
      `C${X(-46)},-16 ${X(-60)},-12 ${X(-68)},-9 C${X(-74)},-7 ${X(-78)},-2 ${X(-76)},3 C${X(-74)},7 ${X(-69)},9 ${X(-62)},9 ` +
      `C${X(-50)},10 ${X(-34)},13 -14,15 C2,17 16,20 26,17 C36,14 44,6 42,-8Z`;
    const jaw = `M${X(-64)},8 C${X(-50)},10 ${X(-34)},13 -14,15 C2,17 16,20 26,17 C18,12 4,9 -14,8 C${X(-34)},6 ${X(-50)},5 ${X(-64)},8Z`;
    let back = "";
    // horns flow back from the crown, continuing the rise of the bridge; the far one a step darker and higher
    const horn = (x, y, len, lift, curl, fill) => `<path d="M${x},${y} C${f1(x + len * .35)},${f1(y - lift * .5)} ${f1(x + len * .7)},${f1(y - lift * .85)} ${f1(x + len)},${f1(y - lift - curl)} ` +
      `C${f1(x + len * .74)},${f1(y - lift * .45)} ${f1(x + len * .42)},${f1(y - lift * .05)} ${x + 12},${y + 7}Z" fill="${fill}" ${S(2.2)}/>` +
      [.3, .48, .66].map((t) => `<path d="M${f1(x + len * t + 1)},${f1(y - lift * t * 1.05 - 3)} l${f1(-1.5)},${f1(4.5 - t * 2)}" stroke="#b9a37a" stroke-width="1.6" stroke-linecap="round"/>`).join("");
    if (H.horns === "curved") back += horn(4, Y(-34), 58, 24, 6, "#d9c39a") + horn(14, Y(-30), 66, 16, 7, "#efe4cc");
    if (H.horns === "swept") back += horn(2, Y(-34), 82, 16, 3, "#d9c39a") + horn(14, Y(-30), 92, 8, 3, "#efe4cc");
    if (H.horns === "nubs") back += horn(6, Y(-34), 24, 12, 3, "#d9c39a") + horn(16, Y(-30), 26, 8, 3, "#efe4cc");
    if (H.horns === "antlers") {
      const ant = (dx, dy, c) => { const p = `M${8 + dx},${-30 + dy} C${22 + dx},${-44 + dy} ${42 + dx},${-50 + dy} ${64 + dx},${-54 + dy} M${30 + dx},${-45 + dy} C${32 + dx},${-55 + dy} ${36 + dx},${-61 + dy} ${43 + dx},${-66 + dy} M${48 + dx},${-51 + dy} C${53 + dx},${-59 + dy} ${59 + dx},${-63 + dy} ${66 + dx},${-65 + dy}`;
        return `<path d="${p}" fill="none" stroke="${INK}" stroke-width="7.6" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`; };
      back += ant(-6, -4, "#d9c39a") + ant(4, 0, "#efe4cc");
    }
    if (H.horns === "feathers") [[14, -34, -30, 40], [24, -31, -20, 46], [33, -25, -10, 42], [39, -17, 0, 38], [42, -8, 10, 32], [41, 1, 20, 26]]
      .forEach(([x, y, a, l], i) => { back += feather(x, y, a, l, i % 2 ? col.mane : col.mem, col.dark, 1.8); });
    // the long dragon's mane: soft tufts down the back of the head, pointing back
    if (H.mane) [[30, -30, .7, -.7], [38, -18, .9, -.4], [42, -4, 1, -.1], [40, 10, .9, .3]].forEach(([x, y, nx, ny]) => { back += plate(x, y, nx, ny, 18, 22, col.mane, 1.8); });
    // the ear frill, sweeping back from behind the cheek
    if (H.fin) back += `<g transform="translate(28 -6) scale(${H.fin})"><path d="M0,-6 C12,-14 28,-20 42,-18 C34,-10 30,-2 34,8 C22,6 10,4 0,4Z" fill="${col.mem}" ${S(2)}/>` +
      `<path d="M4,-4 C14,-10 26,-15 36,-16 M6,1 C16,-1 24,-2 30,0" fill="none" stroke="${col.dark}" stroke-width="1.6" stroke-linecap="round"/></g>`;
    // the head, its jaw line in the belly tone, a cheekbone, scale arcs over the crown and along the bridge
    let s = back + `<path d="${skull}" fill="${col.body}" ${S(2.4)}/><path d="${jaw}" fill="${col.belly}"/>` +
      `<path d="M-24,-1 C-10,3 8,1 24,-7" fill="none" stroke="${col.dark}" stroke-width="1.8" stroke-linecap="round" opacity=".8"/>` +
      `<path d="M2,${Y(-30)} a5,5 0 0 1 10,0 M14,${Y(-28)} a5,5 0 0 1 10,0 M25,${Y(-22)} a5,5 0 0 1 9,0 M${X(-36)},-14 a4,4 0 0 1 8,0 M${X(-50)},-10 a4,4 0 0 1 8,0" fill="none" stroke="${col.scale}" stroke-width="1.6" stroke-linecap="round"/>`;
    if (H.nose) s += `<path d="M${X(-56)},-11 C${X(-56)},-21 ${X(-50)},-27 ${X(-44)},-29 C${X(-44)},-22 ${X(-46)},-17 ${X(-47)},-13Z" fill="#efe4cc" ${S(1.8)}/>`;
    if (H.spikes) [[14, 17, .3, 1], [24, 15, .6, .8], [33, 10, .9, .5]].forEach(([x, y, nx, ny]) => { s += plate(x, y, nx, ny, 9, 10, col.dark, 1.6); });
    // the brow ridge over a long closed eye, lashes at its outer corner; a soft blush; a nostril curl
    const ek = H.eye || 1, ex = -8, ey = -15;
    s += H.brows ? `<path d="M${ex - 16},${ey - 4} C${ex - 6},${ey - 15} ${ex + 10},${ey - 15} ${ex + 18},${ey - 7} C${ex + 8},${ey - 9} ${ex - 4},${ey - 9} ${ex - 16},${ey - 4}Z" fill="${col.mane}" ${S(1.6)}/>`
      : `<path d="M${ex - 16},${ey - 5} C${ex - 8},${ey - 13} ${ex + 6},${ey - 14} ${ex + 16},${ey - 8} C${ex + 6},${ey - 10} ${ex - 6},${ey - 9} ${ex - 16},${ey - 5}Z" fill="${col.dark}"/>`;
    s += `<path d="M${f1(ex - 11 * ek)},${ey} Q${ex},${f1(ey + 7 * ek)} ${f1(ex + 11 * ek)},${f1(ey - 2)}" fill="none" ${S(2.4)}/>` +
      `<path d="M${f1(ex + 11 * ek)},${f1(ey - 2)} l4,-2.4 M${f1(ex + 8 * ek)},${f1(ey + 2.4 * ek)} l3.6,1.4 M${f1(ex + 3 * ek)},${f1(ey + 4.6 * ek)} l2,2.6" ${S(1.6)}/>` +
      `<ellipse cx="${ex + 2}" cy="${ey + 13}" rx="${7 + m * 1.4}" ry="${3.6 + m * .6}" fill="#c98478" opacity=".45"/>` +
      `<path d="M${X(-69)},-3 c1.5,-3.5 6,-3.5 7,0.5" fill="none" ${S(1.8)}/>`;
    // the sleeping smile: a soft line, a happier curve, or a dreamy open grin
    const a0 = X(-70), a1 = X(-40);
    s += m >= 2 ? `<path d="M${a0},5 C${X(-60)},12 ${X(-48)},13 ${a1},6 C${X(-50)},8 ${X(-60)},8 ${a0},5Z" fill="#b85a4a" ${S(1.8)}/>`
      : `<path d="M${a0},5 C${X(-60)},${7 + m * 2} ${X(-48)},${7 + m * 2} ${a1},${3 - m * 2}" fill="none" ${S(2)}/>`;
    if (H.whiskers) {
      const wd = (dy, ln) => `M${X(-70)},${2 + dy} C${X(-84)},${4 + dy} ${X(-90)},${16 + dy} ${f1(X(-100) - ln)},${14 + dy}`;
      s += `<g${anim(live, "rm-whisk")} style="transform-origin:${X(-70)}px 2px">` + [wd(0, 6), wd(5, 0)].map((p) => `<path d="${p}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${col.mane}" stroke-width="1.8" stroke-linecap="round"/>`).join("") + `</g>`;
    }
    if (H.beard) [[-46, 0], [-38, 2], [-30, 3]].forEach(([bx, k]) => { s += `<path d="M${X(bx)},${11 + k} C${X(bx - 2)},${19 + k} ${X(bx + 2)},${25 + k} ${X(bx + 10)},${27 + k} C${X(bx + 7)},${21 + k} ${X(bx + 7)},${16 + k} ${X(bx + 6)},${12 + k}Z" fill="${col.mane}" ${S(1.5)}/>`; });
    return s + smoke(X(-70), -6, live);
  }
  function classicHead(col, live, m = 0) { return profileHead("classic", col, live, m); }
  function wyvernHead(col, live, m = 0) { return profileHead("wyvern", col, live, m); }
  function longHead(col, live, m = 0) { return profileHead("long", col, live, m); }
  function babyHead(col, live, m = 0) { return profileHead("baby", col, live, m); }
  function featheredHead(col, live, m = 0) { return profileHead("feathered", col, live, m); }

  // ---------- the Classic: the far wing peeks up behind the near one, off the same shoulder ----------
  const CLASSIC_NEAR = [[-40, -92], [4, -140], [[4, -140], [68, -126], [104, -104], [120, -82], [118, -64]]];
  const offWing = (w, dx, dy) => [[w[0][0] + dx * .4, w[0][1] + dy * .4], [w[1][0] + dx, w[1][1] + dy], w[2].map(([x, y]) => [x + dx, y + dy])];
  function classicBack(col, api) {
    const pat = api.uid("sc"), clip = api.uid("bc"), far = offWing(CLASSIC_NEAR, 16, -12);
    let s = batWing(farCol(col), far[0], far[1], far[2]) + `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${BODY}"/></clipPath></defs>`;
    s += curvePlates([[-125, 0], [-132, -62], [-72, -114], [8, -114]], [.32, .46, .6, .74, .88], 20, 16, col.dark) + curvePlates([[8, -114], [92, -114], [138, -62], [130, 0]], [.12, .26, .4, .54, .68, .82], 20, 16, col.dark);
    s += `<path d="${BODY}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-140" y="-120" width="280" height="120" fill="url(#${pat})"/>` +
      `<path d="M-140,-34 C-60,-58 60,-62 140,-40 V0 H-140Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-121,-12 C-90,-30 70,-34 127,-14 L130,0 H-125Z" fill="${col.belly}" ${S(2)}/>` +
      [-86, -58, -30, -2, 26, 54, 82].map((x) => `<path d="M${x},-27 q-3,12 0,26" fill="none" stroke="${col.scale}" stroke-width="1.6"/>`).join("");
    return s + batWing(col, CLASSIC_NEAR[0], CLASSIC_NEAR[1], CLASSIC_NEAR[2]);
  }

  // ---------- the Wyvern: big wings folded along its back (far behind near), two strong feet, a spade tail ----------
  const WYV_NEAR = [[-46, -86], [-2, -144], [[-2, -144], [62, -130], [100, -106], [120, -78], [116, -52], [72, -46]]];
  function wyvernBack(col, api) {
    const pat = api.uid("ws"), clip = api.uid("wc"), far = offWing(WYV_NEAR, 16, -12);
    let s = batWing(farCol(col), far[0], far[1], far[2]) + `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${WYV}"/></clipPath></defs>`;
    s += curvePlates([[-96, 0], [-100, -72], [-36, -122], [30, -122]], [.4, .54, .68, .82, .95], 18, 14, col.dark) + curvePlates([[30, -122], [98, -122], [134, -72], [128, 0]], [.1, .24, .38, .52, .66], 18, 14, col.dark);
    s += `<path d="${WYV}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-110" y="-130" width="250" height="130" fill="url(#${pat})"/>` +
      `<path d="M-110,-36 C-40,-56 60,-60 140,-40 V0 H-110Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-93,-12 C-60,-30 80,-32 125,-12 L128,0 H-96Z" fill="${col.belly}" ${S(2)}/>`;
    return s + batWing(col, WYV_NEAR[0], WYV_NEAR[1], WYV_NEAR[2]);
  }
  function wyvernFront(col, live, coin) {
    const t = tube([[120, -24], [150, -2], [146, 30], [108, 50], [56, 58]], 26, 9, 12);
    let s = `<path d="${t.d}" fill="${col.body}" ${S(2.4)}/>` + tubeBelly(t, col, .08, .96) + tubeScales(t, col, 15, .1, .85);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}><path d="M-3,0 C5,-3 9,-10 7,-17 C17,-12 25,-6 31,0 C25,6 17,12 7,17 C9,10 5,3 -3,0Z" fill="${col.dark}" ${S(2.2)}/><path d="M4,0 H22" stroke="${col.mem}" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
    const tail = `<g${anim(live, "rm-tailcurl")} style="transform-origin:110px -20px">${s}</g>`;
    const head = `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-104px 0px"><g transform="translate(-106 -26) rotate(-4)">${wyvernHead(col, live, MOOD)}</g></g></g>`;
    return tail + paw(-16, 4, col, 24, 13) + paw(66, 6, col, 24, 13) + coin(-44, 10, 1) + coin(-30, 16, 2) + head;
  }

  // ---------- the Baby: chubby but shapely, a gentle back from the hip down to the shoulder; little wings, far behind near ----------
  const BABY2 = "M-80,0 C-88,-40 -62,-78 -14,-90 C34,-102 96,-100 126,-64 C144,-40 148,-14 140,0Z";
  DRAPES.baby = { top: [[-68, -54], [-38, -80], [14, -94], [74, -94], [118, -70], [140, -34]], x0: -72, x1: 142, yb: -28 };
  function babyBack(col, api) {
    const pat = api.uid("bs"), clip = api.uid("bb");
    const wing = (c, x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0,0 C4,-30 26,-44 42,-40 C40,-30 46,-22 38,-14 C40,-6 32,0 24,-2 C18,6 6,6 0,0Z" fill="${c.mem}" ${S(2.2)}/>` +
      `<path d="M2,-2 C10,-18 24,-30 40,-38 M6,0 C14,-8 26,-12 36,-14" fill="none" stroke="${c.dark}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    let s = wing(farCol(col), 30, -98, -2) + `<defs>${scalePattern(pat, col, 28, 16)}<clipPath id="${clip}"><path d="${BABY2}"/></clipPath></defs>`;
    s += curvePlates([[-80, 0], [-88, -40], [-62, -78], [-14, -90]], [.55, .72, .9], 18, 13, col.dark) + curvePlates([[-14, -90], [34, -102], [96, -100], [126, -64]], [.12, .3, .48, .66, .84], 18, 13, col.dark);
    s += `<path d="${BABY2}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-100" y="-130" width="260" height="130" fill="url(#${pat})"/>` +
      `<path d="M-100,-34 C-30,-56 80,-60 160,-40 V0 H-100Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-74,-14 C-40,-34 100,-38 138,-14 L140,0 H-78Z" fill="${col.belly}" ${S(2)}/>` +
      [-40, -10, 20, 50, 80, 108].map((x) => `<path d="M${x},-29 q-3,12 0,28" fill="none" stroke="${col.scale}" stroke-width="1.6"/>`).join("") + wing(col, 16, -90, -8);
    return s;
  }

  // ---------- the serpents (Long, Feathered): a loose S along the hoard ----------
  // the head rests on the coins at the left; the neck rises from behind it into a first hump, dips into the coins, rises
  // in a second hump at the right, and the tail comes round the front of the hoard to curl up near the middle
  const SERP_BACK = [[-62, -20], [-40, -56], [-4, -78], [36, -70], [62, -38], [86, 16], [112, -28], [136, -46], [158, -30], [168, 0]];
  const SERP_FRONT = [[166, -8], [172, 24], [148, 52], [94, 62], [40, 62], [2, 54], [-22, 44]];
  function serpBack(col, kind, live) {
    const t = tube(SERP_BACK, 40, 30, 12);
    if (kind === "feathered") return featherWing(farCol(col), -6, -90, -10, 1) + featherTube(t, col);
    const pearl = `<path d="M90,-24 C84,-38 90,-48 98,-54 C98,-44 104,-40 106,-32 C110,-42 118,-44 124,-42 C118,-36 120,-26 116,-16Z" fill="#e8a33a" ${S(2)}/>` +
      `<path d="M96,-26 C94,-34 98,-40 102,-44 C102,-36 106,-34 106,-28Z" fill="#f2c870"/>` +
      `<circle cx="102" cy="-12" r="16" fill="#efe6e4" ${S(2.4)}/><path d="M110,-25 C119,-18 119,-3 106,3 C113,-4 115,-15 110,-25Z" fill="#d9c8cc"/>` +
      `<path d="M93,-18 C95,-23 100,-26 106,-25" fill="none" stroke="#fbf7f2" stroke-width="3" stroke-linecap="round"/>`;
    const arm = "M136,-40 Q128,-36 118,-30";
    return longTube(t, col, .16, .96) + pearl + `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${col.body}" stroke-width="10" stroke-linecap="round"/>` + `<g transform="translate(112 -26) scale(.6) rotate(18)">${paw(0, 0, col)}</g>`;
  }
  function serpFront(col, kind, live, coin) {
    const t = tube(SERP_FRONT, 30, 11, 12);
    let s = kind === "feathered" ? featherTube(t, col) : longTube(t, col, .06, .9);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    let tip;
    if (kind === "feathered") { tip = ""; [-46, -24, -2, 20, 42].forEach((a, i) => { tip += feather(0, 0, a, i % 2 ? 40 : 50, i % 2 ? col.mane : col.mem, col.dark); }); }
    else tip = [-30, 30, 0].map((a, i) => `<g transform="rotate(${a})"><path d="M-4,-5 C10,-10 ${i < 2 ? 22 : 30},-8 ${i < 2 ? 30 : 40},0 C${i < 2 ? 22 : 30},8 10,10 -4,5Z" fill="${col.mane}" ${S(2)}/><path d="M4,0 H${i < 2 ? 20 : 28}" stroke="${col.dark}" stroke-width="1.4" stroke-linecap="round" opacity=".6"/></g>`).join("");
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}>${tip}</g></g>`;
    s = `<g${anim(live, "rm-tailcurl")} style="transform-origin:80px 40px">${s}</g>`;
    if (kind === "feathered") s = featherWing(col, -22, -80, -2, 1.08) + s;
    // (Picky: three loose coins hovered over the crown here; the heap has plenty)
    const hk = kind === "feathered" ? "featheredHead" : "longHead";
    s += `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-110px 8px"><g transform="translate(-108 -10) rotate(-3)">${(hk === "longHead" ? longHead : featheredHead)(col, live, MOOD)}</g></g></g>`;
    return s;
  }
  function longBack(col, live) { return serpBack(col, "long", live); }
  function longFront(col, live, coin) { return serpFront(col, "long", live, coin); }
  function featheredBack(col, live) { return serpBack(col, "feathered", live); }
  function featheredFront(col, live, coin) { return serpFront(col, "feathered", live, coin); }

  // ---------- the hall walls, fancier for a royal treasure hall ----------
  // dressed stone courses between y0 and y1
  function ashlar(w, y0, y1, a, c, line) {
    let s = "";
    for (let r = 0, y = y0; y < y1 - 8; r++, y += 34) {
      const hh = Math.min(30, y1 - y - 4); let x = -24 + (r % 2) * 30, i = 0;
      while (x < w) { const bw = [60, 52, 66, 56, 62][(r * 3 + i) % 5]; s += `<rect x="${x}" y="${y}" width="${bw - 4}" height="${hh}" rx="2" fill="${(r * 7 + i * 3) % 3 ? a : c}" stroke="${line}" stroke-width="1.3"/>`; x += bw; i++; }
    }
    return s;
  }
  const fleur = (x, y, f) => `<g transform="translate(${x} ${y})" fill="${f}"><path d="M0,-12 C5,-6 5,0 0,4 C-5,0 -5,-6 0,-12Z"/><path d="M-2,2 C-8,-2 -14,0 -12,-7 C-10,-2 -6,-2 -2,-1Z M2,2 C8,-2 14,0 12,-7 C10,-2 6,-2 2,-1Z"/>` +
    `<rect x="-7" y="3" width="14" height="3" rx="1"/><path d="M-3,6 L0,12 L3,6Z"/></g>`;
  const rosette = (x, y, c, line) => `<g transform="translate(${x} ${y})">` + [0, 45, 90, 135].map((a) => `<ellipse rx="9" ry="3.6" transform="rotate(${a})" fill="${c}" stroke="${line}" stroke-width="1.2"/>`).join("") + `<circle r="3.4" fill="${line}"/></g>`;
  function hallWallV3(wl, h, w = W) {
    if (wl.style === "royal") {
      let s = `<rect width="${w}" height="${h}" fill="#c9a676"/>` + ashlar(w, 60, h - 54, "#dcbf90", "#d4b483", "#b08a5c");
      // a carved frieze under the beam: a band of rosettes on a running vine, a moulding each side, a dentil row below
      s += `<rect y="18" width="${w}" height="34" fill="#c49e6a"/><rect y="18" width="${w}" height="4" fill="#a8804e"/><rect y="48" width="${w}" height="4" fill="#a8804e"/>`;
      let vine = "M-10,35"; for (let x = -10; x < w + 20; x += 40) vine += ` q10,-10 20,0 q10,10 20,0`;
      s += `<path d="${vine}" fill="none" stroke="#a8804e" stroke-width="1.8"/>` + Array.from({ length: 11 }, (_, i) => rosette(i * 40, 35, "#d4b483", "#a8804e")).join("");
      for (let x = 2; x < w; x += 12) s += `<rect x="${x}" y="52" width="7" height="6" fill="#c49e6a" stroke="#a8804e" stroke-width="1"/>`;
      // a plinth moulding near the floor
      return s + `<rect y="${h - 54}" width="${w}" height="8" fill="#c49e6a" stroke="#a8804e" stroke-width="1.4"/>` + ashlar(w, h - 44, h + 30, "#cfae7c", "#c8a674", "#a8804e");
    }
    if (wl.style === "heraldic") {
      let s = `<rect width="${w}" height="${h}" fill="#8f4438"/>`;
      for (let r = 0, y = 70; y < h - 90; r++, y += 58) for (let x = (r % 2) * 34 + 10; x < w; x += 68) s += fleur(x, y, "#c9a050");
      s += `<rect y="18" width="${w}" height="22" fill="#6f342c"/><rect y="40" width="${w}" height="3" fill="${BRASS}"/>`;
      for (let x = 10; x < w; x += 24) s += `<path d="M${x},23 l6,6 -6,6 -6,-6Z" fill="${BRASS}"/>`;
      // (picky run2: the red tapestry was lost on the red wall) it hangs in a shadowed recess cut into the wall
      if (w >= 300) s += `<path d="M128,214 V64 Q128,50 142,50 H248 Q262,50 262,64 V214Z" fill="#5a2620" stroke="#4a1e1a" stroke-width="1.4"/><path d="M134,214 V66 Q134,56 144,56 H246 Q256,56 256,66" fill="none" stroke="#3a1612" stroke-width="5" opacity=".5"/>`;
      return s + `<rect y="${h - 80}" width="${w}" height="10" fill="${BRASS}" ${thin(1.4)}/>` + `<rect y="${h - 70}" width="${w}" height="70" fill="#a89f90"/>` + ashlar(w, h - 66, h + 30, "#c2b9a8", "#b9b0a0", "#8f877a");
    }
    if (wl.style === "blue") {
      let s = `<rect width="${w}" height="${h}" fill="#a89f90"/>` + ashlar(w, 20, h + 30, "#c2b9a8", "#b9b0a0", "#8f877a");
      // royal blue hangings over the stone, on a pelmet under the beam, each with folds, a gold hem and tassels
      [[-6, 104], [143, 104], [292, 104]].forEach(([x, pw]) => {
        const b = h - 70; let hem = `M${x},${b}`; const n = 4, sw = pw / n;
        for (let i = 0; i < n; i++) hem += ` Q${x + sw * i + sw / 2},${b + 14} ${x + sw * (i + 1)},${b}`;
        s += `<path d="M${x},30 H${x + pw} V${b} ` + Array.from({ length: n }, (_, i) => `Q${x + pw - sw * i - sw / 2},${b + 14} ${x + pw - sw * (i + 1)},${b}`).join(" ") + `Z" fill="#3f5a86" ${thin(1.6)}/>`;
        for (let fx = x + 13; fx < x + pw - 6; fx += 15) s += `<path d="M${fx},34 V${b + 4}" stroke="#33496e" stroke-width="2.2" stroke-linecap="round"/>`;
        s += Array.from({ length: n }, (_, i) => { const tx = x + pw - sw * i - sw / 2; return `<path d="M${tx},${b + 7} l-4,12 h8Z" fill="${BRASS}" ${thin(1.2)}/><circle cx="${tx}" cy="${b + 8}" r="3" fill="${BRASS}" ${thin(1.2)}/>`; }).join("");
      });
      s += `<rect y="18" width="${w}" height="16" fill="#33496e" ${thin(1.6)}/><rect y="31" width="${w}" height="4" fill="${BRASS}"/>`;
      return s;
    }
    if (wl.style === "gilded") {
      const r = Math.round(h * .68);
      let s = `<rect width="${w}" height="${h}" fill="#b3a68c"/>` + ashlar(w, 20, r, "#cdbf9f", "#c4b694", "#9c8f74");
      s += `<rect y="${r}" width="${w}" height="${h - r + 30}" fill="${WAL.base}"/>`;
      // a proper wainscot: narrow bays between stiles, each with a small square panel over a taller one, a gilt bead round each
      const ph = h - r - 30, top = Math.round(ph * .34);
      for (let x = 6; x < w; x += 42) [[r + 18, top - 6], [r + 18 + top, ph - top - 4]].forEach(([py, hh]) => {
        if (hh > 2) s += `<rect x="${x}" y="${py}" width="34" height="${hh}" rx="1.5" fill="${WAL.light}" stroke="${BRASS}" stroke-width="2"/>` + (hh > 12 ? `<rect x="${x + 4}" y="${py + 4}" width="26" height="${hh - 8}" rx="1" fill="none" stroke="${BRASS2}" stroke-width="1"/>` : "");
      });
      return s + `<rect y="${r}" width="${w}" height="12" fill="${BRASS}" ${thin(1.6)}/><path d="M0,${r + 6} H${w}" stroke="${BRASS2}" stroke-width="1.4"/>`;
    }
    return looseWall(wl);
  }

  // ================= round 4 (Jaime 2026-12-27): a lower Classic with a neck, real bat wings, richer hangings, moss on stone =================
  // a bat wing: the arm to the wrist (with its claw), finger spars radiating from the wrist, and between each spar tip the
  // membrane scallops UP toward the wrist, so even folded it shows the bat-wing hem
  function batWing(col, sh, wr, tips) {
    const toward = (a, b, k) => [f1((a[0] + b[0]) / 2 + (wr[0] - (a[0] + b[0]) / 2) * k), f1((a[1] + b[1]) / 2 + (wr[1] - (a[1] + b[1]) / 2) * k)];
    let d = `M${sh[0]},${sh[1]} L${wr[0]},${wr[1]} L${tips[0][0]},${tips[0][1]}`;
    for (let i = 1; i < tips.length; i++) { const c = toward(tips[i - 1], tips[i], .32); d += ` Q${c[0]},${c[1]} ${tips[i][0]},${tips[i][1]}`; }
    const cl = toward(tips[tips.length - 1], sh, .22); d += ` Q${cl[0]},${cl[1]} ${sh[0]},${sh[1]}Z`;
    const id = "bw" + Math.round(Math.abs(sh[0] * 7 + wr[1] * 3 + tips[1][0] * 5 + tips.length));
    const fingers = tips.slice(1).map((t) => `M${wr[0]},${wr[1]} Q${f1((wr[0] + t[0]) / 2 + 3)},${f1((wr[1] + t[1]) / 2 - 3)} ${t[0]},${t[1]}`).join(" ");
    const arm = `M${sh[0]},${sh[1]} Q${f1((sh[0] + wr[0]) / 2 - 6)},${f1((sh[1] + wr[1]) / 2 - 4)} ${wr[0]},${wr[1]}`;
    return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${col.mem}"/>` +
      `<g clip-path="url(#${id})"><path d="M${tips[0][0]},${tips[0][1] + 40} L${tips[tips.length - 1][0] + 40},${tips[tips.length - 1][1] + 60} L${sh[0] - 40},${sh[1] + 80}Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="${d}" fill="none" ${S(2.4)}/><path d="${fingers}" fill="none" stroke="${col.dark}" stroke-width="2.6" stroke-linecap="round"/>` +
      `<path d="${arm}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${arm}" fill="none" stroke="${col.dark}" stroke-width="5.4" stroke-linecap="round"/>` +
      `<path d="M${wr[0] - 3},${wr[1] - 1} C${wr[0] - 3},${wr[1] - 10} ${wr[0] + 2},${wr[1] - 15} ${wr[0] + 7},${wr[1] - 16} C${wr[0] + 6},${wr[1] - 10} ${wr[0] + 6},${wr[1] - 5} ${wr[0] + 5},${wr[1] + 1}Z" fill="#efe4cc" ${S(1.6)}/>`;
  }

  // the Classic, lower and leaner (the Wyvern's proportions), with a neck curving down from the shoulder to the resting head
  const BODY4 = "M-104,0 C-110,-48 -62,-94 12,-96 C88,-98 132,-56 128,0Z";
  const CLASSIC4 = [[-30, -80], [10, -126], [[10, -126], [70, -114], [104, -94], [120, -72], [116, -52]]];
  DRAPES.classic = { top: [[-86, -54], [-62, -86], [-6, -104], [56, -102], [100, -80], [120, -46]], x0: -90, x1: 122, yb: -26 };
  function classicBack(col, api) {
    const pat = api.uid("sc"), clip = api.uid("bc"), far = offWing(CLASSIC4, 16, -12);
    let s = batWing(farCol(col), far[0], far[1], far[2]) + `<defs>${scalePattern(pat, col)}<clipPath id="${clip}"><path d="${BODY4}"/></clipPath></defs>`;
    s += curvePlates([[-104, 0], [-110, -48], [-62, -94], [12, -96]], [.5, .64, .78, .92], 18, 14, col.dark) + curvePlates([[12, -96], [88, -98], [132, -56], [128, 0]], [.1, .24, .38, .52, .66, .8], 18, 14, col.dark);
    s += `<path d="${BODY4}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-120" y="-110" width="260" height="110" fill="url(#${pat})"/>` +
      `<path d="M-120,-30 C-50,-50 60,-54 140,-36 V0 H-120Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-101,-12 C-70,-28 80,-30 125,-12 L128,0 H-104Z" fill="${col.belly}" ${S(2)}/>` +
      [-70, -42, -14, 14, 42, 70, 98].map((x) => `<path d="M${x},-25 q-3,12 0,24" fill="none" stroke="${col.scale}" stroke-width="1.6"/>`).join("");
    return s + batWing(col, CLASSIC4[0], CLASSIC4[1], CLASSIC4[2]);
  }
  function classicFront(col, live, coin) {
    const t = tube([[118, -8], [140, 12], [130, 40], [92, 56], [36, 62], [18, 58], [6, 50]], 28, 8, 12);
    let s = "";
    for (let i = 4; i < t.c.length * .8; i += 6) { const u = upSide(t, i), [nx, ny] = t.N[i], p = t.c[i], w = t.Wd[i]; s += plate(p[0] + nx * u * w * .42, p[1] + ny * u * w * .42, nx * u, ny * u, w * .7, w * .5, col.dark, 2); }
    s += `<path d="${t.d}" fill="${col.body}" ${S(2.4)}/>` + tubeBelly(t, col, .08, .96) + tubeScales(t, col, 15, .1, .9);
    const e = t.c[t.c.length - 1], ang = Math.atan2(t.N[t.N.length - 1][3], t.N[t.N.length - 1][2]) * 180 / Math.PI;
    s += `<g transform="translate(${f1(e[0])} ${f1(e[1])}) rotate(${f1(ang)})"><g${anim(live, "rm-tailtip")}><path d="M-3,0 C5,-3 9,-10 7,-17 C17,-12 25,-6 31,0 C25,6 17,12 7,17 C9,10 5,3 -3,0Z" fill="${col.dark}" ${S(2.2)}/><path d="M4,0 H22" stroke="${col.mem}" stroke-width="1.6" stroke-linecap="round"/></g></g>`;
    const tail = `<g${anim(live, "rm-tailcurl")} style="transform-origin:100px -20px">${s}</g>`;
    const leg = paw(84, 2, col, 24, 11) + coin(112, 0, 0) + coin(128, 4, 1) + coin(120, 10, 2) + coin(138, -2, 2);
    const head = `<g data-say="dragon"><g${anim(live, "rm-nod")} style="transform-origin:-110px 6px"><g transform="translate(-122 -16) rotate(-3)">${classicHead(col, live, MOOD)}</g></g></g>`;
    return tail + leg + paw(-142, 12, col) + paw(-86, 12, col) + head;
  }
  // the Baby's little wings, as bat wings too
  function babyBack(col, api) {
    const pat = api.uid("bs"), clip = api.uid("bb");
    const wing = (c, x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">${batWing(c, [0, 0], [16, -40], [[16, -40], [44, -36], [56, -20], [50, -4]])}</g>`;
    let s = wing(farCol(col), 30, -96, -2) + `<defs>${scalePattern(pat, col, 28, 16)}<clipPath id="${clip}"><path d="${BABY2}"/></clipPath></defs>`;
    s += curvePlates([[-80, 0], [-88, -40], [-62, -78], [-14, -90]], [.55, .72, .9], 18, 13, col.dark) + curvePlates([[-14, -90], [34, -102], [96, -100], [126, -64]], [.12, .3, .48, .66, .84], 18, 13, col.dark);
    s += `<path d="${BABY2}" fill="${col.body}" ${S(2.4)}/><g clip-path="url(#${clip})"><rect x="-100" y="-130" width="260" height="130" fill="url(#${pat})"/>` +
      `<path d="M-100,-34 C-30,-56 80,-60 160,-40 V0 H-100Z" fill="#3a2a1a" opacity=".1"/></g>` +
      `<path d="M-74,-14 C-40,-34 100,-38 138,-14 L140,0 H-78Z" fill="${col.belly}" ${S(2)}/>` +
      [-40, -10, 20, 50, 80, 108].map((x) => `<path d="M${x},-29 q-3,12 0,28" fill="none" stroke="${col.scale}" stroke-width="1.6"/>`).join("") + wing(col, 14, -88, -8);
    return s;
  }

  // ---------- walls, round 4: richer blue hangings, and real moss on stone ----------
  function hallWall(wl, h, w = W) {
    if (wl.style === "blue") return blueHangings(h, w);
    if (wl.style === "moss") return mossStone(h, w);
    return hallWallV3(wl, h, w);
  }
  // deep blue drapes on a gilt pelmet: soft folds in light and shade, an embroidered gold border with a lozenge band,
  // a gold fringe along the hem; the left drape is gathered back by a cord and tassel
  function blueHangings(h, w) {
    const B = "#3f5a86", LT = "#4f6c9c", DK = "#2f4570", G = BRASS;
    let s = `<rect width="${w}" height="${h}" fill="#a89f90"/>` + ashlar(w, 20, h + 30, "#c2b9a8", "#b9b0a0", "#8f877a");
    const b = h - 64;
    const fringe = (x0, x1, y) => { let f = `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="5" fill="${G}" ${thin(1.2)}/>`; for (let x = x0 + 3; x < x1 - 1; x += 5) f += `<path d="M${x},${y + 5} v8" stroke="${G}" stroke-width="2.2" stroke-linecap="round"/>`; return f; };
    const border = (x0, x1, y) => { let e = `<rect x="${x0}" y="${y - 14}" width="${x1 - x0}" height="14" fill="${G}"/>`; for (let x = x0 + 7; x < x1 - 4; x += 12) e += `<path d="M${x},${y - 12} l4,5 -4,5 -4,-5Z" fill="${DK}"/>`; return e + `<path d="M${x0},${y - 14} H${x1} M${x0},${y} H${x1}" stroke="#8f6e2c" stroke-width="1.2"/>`; };
    // straight drapes (the middle one and the right one)
    [[143, 104], [292, 110]].forEach(([x, pw]) => {
      s += `<rect x="${x}" y="30" width="${pw}" height="${b - 30}" fill="${B}" ${thin(1.6)}/>`;
      for (let fx = x + 6, k = 0; fx < x + pw - 6; fx += 16, k++) s += `<rect x="${fx}" y="32" width="7" height="${b - 34}" fill="${k % 2 ? DK : LT}" opacity=".85"/>`;
      s += `<rect x="${x + 2}" y="32" width="7" height="${b - 34}" fill="${G}" opacity=".9"/><rect x="${x + pw - 9}" y="32" width="7" height="${b - 34}" fill="${G}" opacity=".9"/>`;
      s += border(x, x + pw, b) + fringe(x, x + pw, b);
    });
    // the gathered drape on the left: its inner edge sweeps in to a cord, then flares out to the floor
    const tx = 18, ty = Math.round(b * .66);
    // (picky run2: the left torch sat over the drape) it is gathered further to the wall, so the torch hangs on stone
    const dp = `M-6,30 H38 C36,${ty - 90} 24,${ty - 30} ${tx + 4},${ty} C${tx + 34},${ty + 30} 70,${b - 40} 84,${b} H-6Z`;
    s += `<path d="${dp}" fill="${B}" ${thin(1.6)}/>`;
    [[4, LT], [13, DK], [22, LT], [31, DK]].forEach(([fx, c]) => { s += `<path d="M${fx},32 C${fx},${ty - 50} ${tx + 2},${ty - 10} ${tx + 6},${ty} C${tx + 6},${ty + 30} ${fx + 4},${b - 30} ${fx + 6},${b - 2}" fill="none" stroke="${c}" stroke-width="6" opacity=".85"/>`; });
    s += border(-6, 84, b) + fringe(-6, 84, b);
    s += `<path d="M${tx - 12},${ty - 4} C${tx},${ty + 8} ${tx + 24},${ty + 8} ${tx + 34},${ty - 6}" fill="none" stroke="${G}" stroke-width="4" stroke-linecap="round"/>` +
      `<circle cx="${tx + 10}" cy="${ty + 5}" r="4.4" fill="${G}" ${thin(1.2)}/><path d="M${tx + 10},${ty + 9} l-5,16 h10Z" fill="${G}" ${thin(1.2)}/><path d="M${tx + 7},${ty + 18} h6" stroke="#8f6e2c" stroke-width="1.2"/>`;
    // the pelmet, gilt-edged, with a scalloped lower edge
    let pel = `M0,18 H${w} V36`; for (let x = w; x > 0; x -= 26) pel += ` Q${x - 13},46 ${x - 26},36`; pel += " Z";
    s += `<path d="${pel}" fill="${DK}" ${thin(1.6)}/><path d="M0,24 H${w}" stroke="${G}" stroke-width="3"/>`;
    for (let x = 13; x < w; x += 26) s += `<path d="M${x},41 l-3,8 h6Z" fill="${G}"/>`;
    return s;
  }
  // warm grey stone with moss growing in the joints and over the top edges of some blocks
  function mossStone(h, w) {
    const rn = (i) => { const v = Math.sin(i * 91.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
    let s = `<rect width="${w}" height="${h}" fill="#a39c8c"/>`, moss = "";
    for (let r = 0, y = 14; y < h - 8; r++, y += 34) {
      let x = -24 + (r % 2) * 30, i = 0;
      while (x < w) {
        const bw = [60, 52, 66, 56, 62][(r * 3 + i) % 5], k = r * 31 + i * 7;
        s += `<rect x="${x}" y="${y}" width="${bw - 4}" height="30" rx="3" fill="${(r * 7 + i * 3) % 3 ? "#c2bbaa" : "#b9b1a0"}" stroke="#8f887a" stroke-width="1.3"/>`;
        if (rn(k) < .5 + (y / h) * .3) {   // a cushion of moss along the block's top edge (more of it low down, where it's damp):
          // a row of soft bumps on top, a darker lip underneath where it hangs over the face, and a strand or two trailing down
          // (picky run2: "the same tuft stamped on every row") each cushion its own width, bump count and green
          const mx = x + 4 + rn(k + 1) * (bw - 36), mw = 18 + rn(k + 2) * 40, nb = Math.max(2, Math.round(mw / (6 + rn(k + 6) * 7))), mf = ["#7f9658", "#8fa462", "#728b50"][Math.floor(rn(k + 8) * 3)];
          let top = `M${f1(mx)},${y + 3}`;
          for (let j = 0; j < nb; j++) { const x0 = mx + mw * j / nb, x1 = mx + mw * (j + 1) / nb, up = 2 + rn(k + 9 + j) * 7; top += ` C${f1(x0)},${f1(y - up)} ${f1(x1)},${f1(y - up)} ${f1(x1)},${y + 1}`; }
          const lip = ` C${f1(mx + mw * .8)},${y + 9} ${f1(mx + mw * .55)},${y + 6} ${f1(mx + mw * .4)},${y + 9} C${f1(mx + mw * .25)},${y + 11} ${f1(mx + mw * .1)},${y + 7} ${f1(mx)},${y + 3}Z`;
          moss += `<path d="${top}${lip}" fill="${mf}" stroke="#5f7742" stroke-width="1.1"/>` +
            `<path d="M${f1(mx + 3)},${y + 4} C${f1(mx + mw * .4)},${y + 7} ${f1(mx + mw * .7)},${y + 6} ${f1(mx + mw - 3)},${y + 3}" fill="none" stroke="#627a44" stroke-width="2.4" stroke-linecap="round"/>`;
          for (let j = 1; j < nb; j += 2) { const bx = mx + mw * (j + .5) / nb; moss += `<path d="M${f1(bx - 3)},${y - 2} C${f1(bx - 1)},${y - 4} ${f1(bx + 1)},${y - 4} ${f1(bx + 3)},${y - 2}" fill="none" stroke="#a3b673" stroke-width="1.8" stroke-linecap="round"/>`; }
          // trailing strands under about half the cushions, of different lengths, some ending in a leaf or a curl
          if (rn(k + 3) < .45) for (let q = 0; q < 1 + Math.floor(rn(k + 11) * 2); q++) {
            const sx = mx + mw * (.15 + rn(k + 4 + q * 5) * .7), L = 8 + rn(k + 12 + q) * 16, ey = y + 6 + L, tip = rn(k + 13 + q);
            moss += `<path d="M${f1(sx)},${y + 6} C${f1(sx + 2)},${f1(y + 6 + L * .35)} ${f1(sx - 2)},${f1(y + 6 + L * .7)} ${f1(sx + (tip < .66 && tip >= .33 ? 0 : 1))},${f1(ey)}" fill="none" stroke="#6f8a4c" stroke-width="2" stroke-linecap="round"/>` +
              (tip < .33 ? `<path d="M${f1(sx + 1)},${f1(ey)} c3,1 5,-1 5,-4 c-3,-1 -5,1 -5,4Z" fill="#8fa462" stroke="#5f7742" stroke-width=".8"/>` : tip < .66 ? `<path d="M${f1(sx)},${f1(ey)} c0,3 4,3 4,0 c0,-2 -2,-2 -2,-.6" fill="none" stroke="#6f8a4c" stroke-width="1.6" stroke-linecap="round"/>` : "");
          }
        }
        // moss creeping along a joint: a soft green strip in the mortar under a block
        if (rn(k + 7) < .4 + (y / h) * .25) moss += `<path d="M${x + 6},${y + 31} C${x + bw * .3},${y + 34} ${x + bw * .6},${y + 33} ${x + bw - 10},${y + 31}" fill="none" stroke="#6f8a4c" stroke-width="4.6" stroke-linecap="round"/>`;
        if (rn(k + 5) < .3) moss += `<path d="M${x - 3},${y + 6} C${x - 1},${y + 14} ${x - 4},${y + 20} ${x - 2},${y + 28}" fill="none" stroke="#6f8a4c" stroke-width="3" stroke-linecap="round"/>`;
        x += bw; i++;
      }
    }
    return s + moss;
  }

  // the room's music (room-music.js plays it; Jaime 2026-12-27: "add some music to all of the special rooms"):
  // a lute with the tune over a harp's rolling chords: slow and regal, but cosy.
  // D minor with a turn to F major for the B, 3/4 at 70; about 2 minutes
  const MUSIC = {
    bpm: 70, meter: 3, level: 3.28, echo: [2.2, 0.3], accLo: 50, pattern: "harp3",
    inst: { lead: "lute", alt: "harp", acc: "harp", bass: "harp" }, mix: { acc: 0.45, bass: 0.6 },
    sections: {
      A: { chords: "Dm F C Dm Bb F Gm A",
        tune: "A4:1 D5:1.5 E5:0.5 | F5:2 C5:1 | E5:1.5 D5:0.5 C5:1 | D5:3 | F5:1 D5:1 Bb4:1 | A4:1 C5:1 F5:1 | D5:1 C5:0.5 Bb4:0.5 A4:1 | A4:2 C#5:1" },
      B: { chords: "F C Dm A Bb F Gm,A Dm",
        tune: "C5:1 F5:1 A5:1 | G5:2 E5:1 | F5:1 E5:1 D5:1 | E5:3 | F5:1.5 G5:0.5 F5:1 | C5:2 A4:1 | Bb4:1 G4:1 C#5:1 | D5:3" },
    },
    form: [{ s: "A" }, { s: "A", lead: "alt", oct: 1 }, { s: "B" }, { s: "A" }, { s: "B", lead: "alt", oct: 1 }, { s: "A", lead: false }],
  };
  R.add({
    music: MUSIC,
    id: "castle2", title: "Treasure Hall", sub: "in the Castle", building: "castle", view: [W, H], mark: MARK, needs: ["plush"], scripts: ["../sparkle-swap/js/gems.js?v=20261227castle5"],
    slots: [
      { id: "kind", label: "Dragon", options: KINDS, tile: kindTile, pickTitle: "Which dragon sleeps here?" },
      { id: "colour", label: "Colour", options: COLOURS, tile: colourTile, pickTitle: "Pick your dragon's colour" },
      { id: "blanket", label: "Blanket", options: BLANKETS, tile: blanketTile, pickTitle: "Tuck it in with a blanket?" },
      { id: "plush", label: "Buddy", options: PLUSHIES, tile: plushTile, pickTitle: "Who keeps the dragon company?" },
      { id: "hoard", label: "Hoard", options: HOARDS, tile: hoardTile, pickTitle: "What's in the hoard?" },
      { id: "pile", label: "Pile", options: PILES, tile: pileTile, pickTitle: "How big is the hoard?" },
      { id: "treasure", label: "Treasure", options: TREASURES, tile: treasureTile, pickTitle: "Pick the special treasure" },
      { id: "tapestry", label: "Tapestry", options: TAPESTRIES, tile: tapestryTile, pickTitle: "Pick the tapestry" },
      { id: "light", label: "Light", options: LIGHTS, tile: lightTile, pickTitle: "Torches, lanterns or windows?" },
      wallTile(R.wallSlot({ options: CWALLS, floor: CFLOORS[0], pickTitle: "Pick the hall walls" })),
      R.floorSlot({ options: CFLOORS, wall: CWALLS[0], pickTitle: "Pick the hall floor" }),
      { id: "mood", hidden: true, options: [{ id: "sleepy", name: "Sleepy" }, { id: "happy", name: "Happy" }], tile: () => "" },
    ],
    groups: [
      { id: "dragon", label: "Dragon", slots: ["kind", "colour", "blanket", "plush"] },
      { id: "hoard", label: "Hoard", slots: ["hoard", "pile", "treasure"] },
      { id: "hall", label: "Hall", slots: ["tapestry", "light", "wall", "floor"] },
    ],
    activities: [{ id: "dreams", label: "Sweet dreams", title: "Sweet Dreams", sub: "in the Treasure Hall", icon: ICON_MOON, pin: { x: 30, y: 98 }, open: sweetDreams }],
    talk: { dragon: (api) => { const k = api.pick("kind").id; return k === "long" ? MURMURS.concat(["Mmm... my pearl... so round...", "Zzz... floating on the clouds..."]) : k === "wyvern" ? MURMURS.concat(["Zzz... wrapped up... snug as a bug...", "Mmm... my wings are a blanket..."]) : k === "feathered" ? MURMURS.concat(["Mmm... soft feathers... zzz...", "Zzz... gliding over the treetops..."]) : MURMURS; } },
    draw,
  });
})();
