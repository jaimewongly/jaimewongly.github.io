/* Hive Five art: drawn in code, flat fills, one brown outline (#7a4e32), no gradients or glow.
 *   HIVE_ART.bee({ pose, eyes, id })  the bee, in a 200-wide box (viewBox "0 -10 200 260"), body on x = 100, feet at y 244.
 *                                      pose: "stand" (arms down), "fly" (arms out, feet tucked), "tada" (arms up)
 *                                      eyes: "open" (house tall-oval eyes with cream rings) or "happy" (closed arcs)
 *   HIVE_ART.skep({ comb, id })       the straw skep on its stand, viewBox "0 0 200 170". comb: true adds the honeycomb
 *                                      window (cells .cell, filled by the win show)
 *   HIVE_ART.hex(cx, cy, r)           a pointy-top hexagon path
 *   HIVE_ART.mark(state, x, y, k)     the colour-blind marks: a tick (right spot) or a left-right arrow (wrong spot)
 *   HIVE_ART.gear(), .back()          small drawn icons
 * The bee is only for this game (Jaime, 2026-12-27: bees are allowed in Hive Five, for Han). It has two eyes, one
 * mouth, two antennae, two wings and no stinger. Every clip id is made fresh, so many bees can share a page. */
window.HIVE_ART = (function () {
  "use strict";
  const O = "#7a4e32";
  const C = { yellow: "#ffd45e", band: "#6b4a33", limb: "#f2b43c", wing: "#e6f2fb", vein: "#b9d6ec", cheek: "#ffb0c0", ring: "#fffaf2",
    straw: "#f2c66d", coil: "#d9a548", wood: "#c48e58", door: "#6b4a33", wax: "#fbe7b0", honey: "#f2a93b", honeyL: "#f9c766" };
  let uid = 0;
  const hex = (cx, cy, r) => {
    let d = "";
    for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); d += (i ? "L" : "M") + (cx + r * Math.cos(a)).toFixed(2) + " " + (cy + r * Math.sin(a)).toFixed(2); }
    return d + "Z";
  };

  // ---------- the bee ----------
  // head: a round, slightly wide face (house head size); body: a round, banded tummy; wings behind the shoulders
  const HEAD = "M100 36 C140 36 164 62 164 98 C164 134 138 154 100 154 C62 154 36 134 36 98 C36 62 60 36 100 36 Z";
  const BODY = "M100 138 C134 138 152 162 152 190 C152 222 128 240 100 240 C72 240 48 222 48 190 C48 162 66 138 100 138 Z";
  function bee(o = {}) {
    const id = "hvb" + (++uid), pose = o.pose || "stand", happy = o.eyes === "happy";
    const fly = pose === "fly", tada = pose === "tada";
    // wings: rounded leaves behind the shoulders, each in its own group so the game can flap it from the root
    const wing = (sx) => {
      const rx = 100 + sx * 34, ry = 150;
      const d = `M${rx} ${ry} C${100 + sx * 58} ${96} ${100 + sx * 102} ${94} ${100 + sx * 96} ${130} C${100 + sx * 92} ${154} ${100 + sx * 62} ${166} ${rx} ${ry} Z`;
      return `<g class="wing ${sx < 0 ? "wl" : "wr"}" style="transform-origin:${rx}px ${ry}px">` +
        `<path d="${d}" fill="${C.wing}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>` +
        `<path d="M${100 + sx * 52} ${136} C${100 + sx * 64} ${120} ${100 + sx * 76} ${114} ${100 + sx * 84} ${116}" fill="none" stroke="${C.vein}" stroke-width="4" stroke-linecap="round"/></g>`;
    };
    // arms: short and simple, straight from the shoulders (Mabel's body), round paws; up for ta-da
    const arm = (sx) => {
      const x = 100 + sx * (tada ? 60 : fly ? 52 : 50), y = tada ? 170 : fly ? 198 : 184, rot = tada ? sx * -50 : fly ? sx * -18 : sx * 22;   // fly: in the yellow between the bands; ta-da: raised from the shoulders, in front of everything
      return `<ellipse cx="${x}" cy="${y}" rx="15" ry="11" fill="${C.limb}" stroke="${O}" stroke-width="4.5" transform="rotate(${rot} ${x} ${y})"/>`;
    };
    const foot = (sx) => fly
      ? `<ellipse cx="${100 + sx * 18}" cy="238" rx="12" ry="8" fill="${C.limb}" stroke="${O}" stroke-width="4.5"/>`
      : `<ellipse cx="${100 + sx * 24}" cy="242" rx="16" ry="9" fill="${C.limb}" stroke="${O}" stroke-width="4.5"/>`;
    // antennae: from the top of the head, round tips
    const ant = (sx) => `<path d="M${100 + sx * 18} 42 C${100 + sx * 22} 22 ${100 + sx * 30} 10 ${100 + sx * 42} 4" fill="none" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/>` +
      `<circle cx="${100 + sx * 44}" cy="3" r="9" fill="${C.band}" stroke="${O}" stroke-width="4.5"/>`;
    // house eyes: a tall brown oval with a small highlight, on a cream ring; happy eyes are closed arcs with no ring
    const eye = (x) => happy
      ? `<path d="M${x - 9} 104 Q${x} 92 ${x + 9} 104" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="100" rx="8" ry="13" fill="${C.ring}"/><ellipse cx="${x}" cy="100" rx="5.33" ry="10.4" fill="${O}"/>` +
        `<circle cx="${x + 1.9}" cy="95.4" r="1.8" fill="#fff"/>`;
    const brow = (x) => `<ellipse cx="${x}" cy="74" rx="6.5" ry="3.6" fill="${C.ring}"/>`;
    return `<g class="bee-art">` +
      `<defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs>` +
      wing(-1) + wing(1) + foot(-1) + foot(1) +
      `<path d="${BODY}" fill="${C.yellow}"/>` +
      `<g clip-path="url(#${id})" fill="${C.band}"><path d="M30 172 Q100 160 170 172 V190 Q100 178 30 190 Z"/><path d="M30 206 Q100 194 170 206 V222 Q100 210 30 222 Z"/></g>` +
      `<path d="${BODY}" fill="none" stroke="${O}" stroke-width="5"/>` +
      (tada ? "" : arm(-1) + arm(1)) + ant(-1) + ant(1) +
      `<path d="${HEAD}" fill="${C.yellow}" stroke="${O}" stroke-width="5"/>` + (tada ? arm(-1) + arm(1) : "") +
      brow(78) + brow(122) + eye(78) + eye(122) +
      `<ellipse cx="58" cy="122" rx="10" ry="6" fill="${C.cheek}"/><ellipse cx="142" cy="122" rx="10" ry="6" fill="${C.cheek}"/>` +
      `<path d="M89 121 Q94.5 128 100 121 Q105.5 128 111 121" fill="none" stroke="${O}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `</g>`;
  }
  const beeSvg = (o = {}) => `<svg class="bee ${o.cls || ""}" viewBox="0 -10 200 260" aria-hidden="true">${bee(o)}</svg>`;

  // ---------- the skep: a straw hive on a little wooden stand ----------
  const SKEP = "M30 146 C22 104 46 30 100 26 C154 30 178 104 170 146 Z";
  const WINDOW = "M58 140 L58 92 C58 62 78 46 100 46 C122 46 142 62 142 92 L142 140 Z";
  function combCells() {
    // honeycomb cells inside the window, in the order the honey fills them (bottom row first, left to right)
    const r = 10.2, w = r * Math.sqrt(3), out = [];
    for (let row = 0; row < 9; row++) {
      const y = 136 - row * r * 1.5, off = row % 2 ? w / 2 : 0;
      for (let x = 52 + off; x < 150; x += w) out.push([x, y]);
    }
    return { r, cells: out };
  }
  function skep(o = {}) {
    const id = "hvs" + (++uid), h = [];
    h.push(`<rect x="22" y="146" width="156" height="14" rx="4" fill="${C.wood}" stroke="${O}" stroke-width="4.5"/>`);
    h.push(`<path d="M44 160 V168 M156 160 V168" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`);
    h.push(`<defs><clipPath id="${id}"><path d="${SKEP}"/></clipPath>${o.comb ? `<clipPath id="${id}w"><path d="${WINDOW}"/></clipPath>` : ""}</defs>`);
    h.push(`<path d="${SKEP}" fill="${C.straw}"/>`);
    // the straw coils: a few soft curved lines, kept inside the skep
    h.push(`<g clip-path="url(#${id})" fill="none" stroke="${C.coil}" stroke-width="5" stroke-linecap="round">${[52, 72, 92, 112, 132].map((y) => `<path d="M10 ${y} Q100 ${y + 9} 190 ${y}"/>`).join("")}</g>`);
    if (o.comb) {
      const { r, cells } = combCells();
      h.push(`<path d="${WINDOW}" fill="${C.wax}" stroke="${O}" stroke-width="4.5"/>`);
      h.push(`<g clip-path="url(#${id}w)">` + cells.map(([x, y], i) => `<path class="cell" data-i="${i}" d="${hex(x, y, r - 1.2)}" fill="${C.wax}" stroke="#e0b25e" stroke-width="2.4" stroke-linejoin="round"/>`).join("") + `</g>`);
      h.push(`<path d="${WINDOW}" fill="none" stroke="${O}" stroke-width="4.5"/>`);
    }
    h.push(`<path d="${SKEP}" fill="none" stroke="${O}" stroke-width="5" stroke-linejoin="round"/>`);
    if (!o.comb) h.push(`<path d="M84 146 V128 a16 16 0 0 1 32 0 V146 Z" fill="${C.door}" stroke="${O}" stroke-width="4.5"/>`);
    return h.join("");
  }
  const skepSvg = (o = {}) => `<svg class="skep ${o.cls || ""}" viewBox="0 0 200 170" aria-hidden="true">${skep(o)}</svg>`;
  const combCount = () => combCells().cells.length;

  // ---------- the colour-blind marks (drawn, never characters): a tick, or a left-right arrow ----------
  function mark(state, x, y, k = 1) {
    const s = (d, w) => `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (state === "hit") {
      const d = `M${x - 6 * k} ${y} l${4 * k} ${4 * k} l${8 * k} ${-8 * k}`;
      return s(d, 5.2 * k) + `<path d="${d}" fill="none" stroke="#fffaf3" stroke-width="${2.4 * k}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (state === "near") return s(`M${x - 8 * k} ${y} h${16 * k} M${x - 4 * k} ${y - 4 * k} l${-4 * k} ${4 * k} l${4 * k} ${4 * k} M${x + 4 * k} ${y - 4 * k} l${4 * k} ${4 * k} l${-4 * k} ${4 * k}`, 2.8 * k);
    return "";
  }

  const gear = () => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 2.6h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9-2.6-.5v-3.4l2.6-.5.8-1.9-1.5-2.2 2.4-2.4 2.2 1.5 1.9-.8Z" fill="#cfd8e3" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.2" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/></svg>`;
  const back = () => `<svg viewBox="0 0 26 20" aria-hidden="true"><path d="M9 2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-7-8Z" fill="#fffaf3" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M12 7l6 6M18 7l-6 6" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/></svg>`;

  return { O, C, hex, bee, beeSvg, skep, skepSvg, combCount, mark, gear, back };
})();
