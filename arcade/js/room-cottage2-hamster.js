/* Cozy Arcade rooms, REFINED: the refined Cottage's (cottage2) hamster visit (room.html?b=cottage2&act=hamster).
 * The same visit as room-hamster.js, drawn in REFINED.md's look (a real cottage corner, warm wood, muted palette);
 * the hamster stays the house chibi. It sets window.COTTAGE2_HAMSTER = (host) => cleanup, for cottage2's activity.
 *
 * Jaime, 2026-12-26: "you click a button and then it takes you to another screen where the hamster's all zoomed up":
 * pet it, give it a snack, put a bow tie on it and pick the colour, give it a bath, and ask it to dance ("complete
 * silliness... maybe even a surprising moment where a disco ball drops down, or some music").
 *
 * The hamster is the one picked in the room's hamster slot, drawn with Hamster Tubes' own art (window.ART, loaded as
 * the room's script). Its bow is saved as two hidden picks (hambow, hambowc) and shows in the room too.
 * Gentle on purpose: no hunger, no needs, no counters, nothing that can go wrong. Any action can be tapped any time
 * (it simply takes over from the one before). No strobe or flashing: the disco lights are flat shapes that drift
 * slowly. Reduced motion: nothing moves, but every action still shows its happy result (a pose, a heart, a note). */
(function () {
  "use strict";
  const NS = "h2";
  const INK = "#7a4e32";
  const SVGNS = "http://www.w3.org/2000/svg";
  const S = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // ---------- the things you can give ----------
  const SNACKS = [
    { id: "seed", name: "Pumpkin Seed", line: "Crunchy!" }, { id: "sunflower", name: "Sunflower Seed", line: "My favourite!" },
    { id: "strawberry", name: "Strawberry", line: "So juicy!" }, { id: "carrot", name: "Carrot Slice", line: "Crunch crunch!" },
    { id: "cheese", name: "Cheese", line: "Cheesy!" }, { id: "pea", name: "Peas", line: "Pea-fect!" },
  ];
  // a snack, its middle at (0, 0), about 30 across (k scales it)
  let SBN = 0;
  function snack(id, k = 1) {
    const g = (s) => `<g transform="scale(${k})">${s}</g>`;
    // (Jaime 2026-12-27) the seeds are Hamster Tubes' own (hamster-tubes/js/art.js wallpaper seeds), and the strawberry is
    // the racer's treasure strawberry (racer/js/treasures.js), the same one as the room's
    if (id === "seed") return g(`<g transform="scale(1.9)"><path d="M0-8C5-6 5 5 0 8C-5 5-5-6 0-8Z" fill="#ece4bd" ${S(1.1)}/><path d="M0-5.5V5" stroke="#d6cc9c" stroke-width="1.1" stroke-linecap="round"/></g>`);
    if (id === "sunflower") return g(`<g transform="scale(1.6)"><path d="M0-9.5C5.4-5 5.4 5 0 9.5C-5.4 5-5.4-5 0-9.5Z" fill="#6e625c" ${S(1.3)}/><path d="M-1.9-6.2V6.4M1.9-6.2V6.4" stroke="#efe5d6" stroke-width="1.1" stroke-linecap="round"/><path d="M0-8V8" stroke="#efe5d6" stroke-width=".8" stroke-linecap="round" opacity=".7"/></g>`);
    if (id === "strawberry") {
      const B = "M50,90 C26,82 12,58 17,41 C21,27 37,24 50,29 C63,24 79,27 83,41 C88,58 74,82 50,90Z", cid = `${NS}sb${++SBN}`, L = 2 / .4;
      return g(`<g transform="scale(.4) translate(-50 -56)"><clipPath id="${cid}"><path d="${B}"/></clipPath><path d="${B}" fill="#ff5f73"/><g clip-path="url(#${cid})"><ellipse cx="66" cy="70" rx="26" ry="24" fill="#e8465d"/><ellipse cx="56" cy="56" rx="28" ry="27" fill="#ff5f73"/></g>` +
        `<path d="${B}" fill="none" stroke="#7a4e32" stroke-width="${L}" stroke-linejoin="round"/>` +
        [[33, 44, -23], [50, 42, 0], [67, 44, 23], [27, 58, -29], [42, 56, -11], [58, 56, 11], [73, 58, 29], [36, 70, -17], [50, 70, 0], [64, 70, 17], [50, 82, 0]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="2.6" ry="3.8" transform="rotate(${r} ${a} ${b})" fill="#ffd166"/>`).join("") +
        `<ellipse cx="30" cy="42" rx="4.5" ry="8" transform="rotate(29 30 42)" fill="#fffaf3" opacity=".9"/>` +
        [[36, 28, 13, 5.5, -20], [64, 28, 13, 5.5, 20], [44, 24, 5.5, 10, -29], [56, 24, 5.5, 10, 29]].map(([a, b, rx, ry, r]) => `<ellipse cx="${a}" cy="${b}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${a} ${b})" fill="#86d07e" stroke="#7a4e32" stroke-width="${L * .8}"/>`).join("") +
        `<ellipse cx="50" cy="27" rx="9" ry="5" fill="#86d07e"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="#7a4e32" stroke-width="${L * 1.9}" stroke-linecap="round"/><path d="M50,24 Q50,14 55,9" fill="none" stroke="#5faa58" stroke-width="${L * .8}" stroke-linecap="round"/></g>`);
    }
    if (id === "carrot") return g(`<circle r="14" fill="#ff9f4a" ${S(2.2)}/><circle r="8.5" fill="#ffb86e" stroke="#e8832e" stroke-width="2"/><circle r="3" fill="#ffd29a"/>`);
    if (id === "cheese") return g(`<path d="M-15,9 L15,9 L15,-3 L-11,-12 Z" fill="#ffd86a" ${S(2.2)}/><path d="M-15,9 L-11,-12 L15,-3" fill="none" ${S(2.2)}/>` +
      `<circle cx="-3" cy="2" r="3.2" fill="#f2b94a"/><circle cx="8" cy="4" r="2.4" fill="#f2b94a"/><circle cx="5" cy="-3.6" r="1.8" fill="#f2b94a"/>`);
    return g(`<path d="M-16,2 C-12,-9 12,-9 16,2 C12,9 -12,9 -16,2Z" fill="#9bd583" ${S(2.2)}/>` +
      [-8, 0, 8].map((x) => `<circle cx="${x}" cy="0" r="4.6" fill="#c4ec9a" ${S(1.8)}/>`).join("") + `<path d="M16,2 Q20,-2 19,-6" fill="none" ${S(2)}/>`);
  }

  // ---------- the drawn icons on the buttons (24-unit boxes) ----------
  const IC = {
    pet: `<path d="M12,20 C4,14 3,9 6,6.5 C8.5,4.5 11,5.5 12,8 C13,5.5 15.5,4.5 18,6.5 C21,9 20,14 12,20Z" fill="#c98478" ${S(2)}/>`,
    snack: `<g transform="translate(12 12) rotate(30) scale(.62)">${snack("sunflower")}</g>`,
    bow: `<path d="M12,12 C8,6 3,7 3.5,10.5 C4,14 8,15 12,12Z M12,12 C16,6 21,7 20.5,10.5 C20,14 16,15 12,12Z" fill="#c98478" ${S(2)}/><circle cx="12" cy="12" r="2.6" fill="#e0b0a4" ${S(1.8)}/>`,
    bath: `<path d="M4,11 H20 C20,17 17,20 12,20 C7,20 4,17 4,11Z" fill="#b9d6d3" ${S(2)}/><path d="M20,13 C23,13 23,17 19.5,17" fill="none" ${S(2)}/><circle cx="9" cy="7.5" r="2.6" fill="#f5ecd6" ${S(1.6)}/><circle cx="14.5" cy="5.5" r="2" fill="#f5ecd6" ${S(1.6)}/>`,
    dance: `<path d="M9,18 V6 L19,4 V15" fill="none" ${S(2.2)}/><ellipse cx="7" cy="18" rx="3.2" ry="2.5" fill="#8fb8d8" ${S(2)}/><ellipse cx="17" cy="15.5" rx="3.2" ry="2.5" fill="#8fb8d8" ${S(2)}/>`,
  };
  const COLOURS = [
    { id: "rose", name: "Madder Rose", c: "#c98478" }, { id: "red", name: "Cherry", c: "#b85a4a" }, { id: "sky", name: "Dusty Blue", c: "#7d97b5" },
    { id: "mint", name: "Moss", c: "#7d8f55" }, { id: "butter", name: "Mustard", c: "#d4a843" }, { id: "lilac", name: "Plum", c: "#8a5a7a" },
  ];
  const STYLES = [{ id: "none", name: "None" }, { id: "tie", name: "Bow Tie" }, { id: "bow", name: "Head Bow" }];

  // ---------- the hamster's bow, in Hamster Tubes' art units (viewBox -1 -2 62 46; it faces right) ----------
  // tie: a bow tie on its front, under the chin; bow: a little bow on its head, just before the ears
  // (picky run1: the tie sat low on the belly with a wing past the outline) now just under the cheek, a little smaller
  // (picky run2: still low on the belly; the head bow crowded Crumbs' sunflower; the outline swamped the fill) the tie
  // tucked right under the cheek, and on the small shelf hamster a thinner outline
  const BOWAT = { tie: [45.4, 29.8, -10, .7], bow: [29.5, 9.2, -6] };
  function bowShape(style, c, sf) {
    const s = `stroke="${INK}" stroke-width="${sf}" stroke-linejoin="round" stroke-linecap="round"`;
    if (style === "tie") return `<path d="M0,0 L-6,-3.6 C-7.4,-1.4 -7.4,1.4 -6,3.6 Z M0,0 L6,-3.6 C7.4,-1.4 7.4,1.4 6,3.6 Z" fill="${c}" ${s}/><rect x="-1.8" y="-2" width="3.6" height="4" rx="1.4" fill="${c}" ${s}/>`;
    if (style === "bow") return `<path d="M0,0 C-3,-4.6 -7,-4 -6.6,-1 C-6.3,1.6 -3,2 0,0 Z M0,0 C3,-4.6 7,-4 6.6,-1 C6.3,1.6 3,2 0,0 Z" fill="${c}" ${s}/><circle r="1.7" fill="${c}" ${s}/>`;
    return "";
  }
  const colourOf = (id) => (COLOURS.find((x) => x.id === id) || COLOURS[0]).c;
  // the head bow sits on the top of the head behind the eye; the hamster who already wears a bow there (Bow, k 3)
  // gets it further forward, by its ear
  // bk scales the bow up for a small hamster (the bedroom shelf), so what was put on in the visit still reads there
  function bowArt(style, col, sf = 1.6, k, bk = 1) {
    let at = BOWAT[style]; if (!at) return "";
    if (style === "bow" && k === 3) at = [41.5, 10.4, 14];
    if (style === "tie" && k === 2) at = [45.4, 31.2, -10, .7];
    const sc = (bk > 1 ? 1.4 : 1) * (at[3] || 1), lw = bk > 1 ? sf * .62 : sf;
    return `<g transform="translate(${at[0]} ${at[1]}) rotate(${at[2]}) scale(${sc})">${bowShape(style, colourOf(col), +(lw / sc).toFixed(2))}</g>`;
  }
  // the whole hamster as an SVG string, its feet at (x, y), w wide. o: its HAMSTERS option. st: { munch, happy, fluffy, bow, col }
  function hamsterArt(o, x, y, w, st = {}) {
    const A = window.ART && typeof window.ART.hamster === "function" ? window.ART : null;
    if (!A || !o) return "";
    const h = w * 46 / 62, sf = +Math.max(.9, (w >= 60 ? 2.5 : 1.75) * 62 / w).toFixed(2);
    // the visit's big hamster has its own richer close-up drawing (hamster-closeup.js); the small ones stay the game's
    const HC = window.HAMSTER_CLOSEUP;
    if (HC && w >= 120) {
      const tie = st.bow === "tie" ? ' transform="translate(.4 1.3)"' : "";
      const svg = HC.draw(o.k, st, w).replace(/<\/svg>$/, `<g${tie}>` + bowArt(st.bow, st.col, +(2.5 * 62 / w * .75).toFixed(2), o.k, 1) + "</g></svg>");
      return svg.replace(/<svg class="ham" viewBox="-1 -2 62 46"/, `<svg x="${x - w / 2}" y="${y - h * .9}" width="${w}" height="${h}" viewBox="-1 -2 62 46" overflow="visible"`);
    }
    let svg = A.hamster(w, !!st.munch, o.k);
    if (st.happy) svg = svg.replace(/<g class="ey">[\s\S]*?<\/g>/, `<g class="ey"><path d="M43.8,21.4 Q46,18.2 48.2,21.4" fill="none" stroke="${INK}" stroke-width="${sf}" stroke-linecap="round"/></g>`);
    let add = bowArt(st.bow, st.col, sf, o.k, w < 50 ? 1.7 : 1);
    // fresh from the bath: soft tufts of fur stand up on its back and head
    if (st.fluffy) add = [[12, 15.5, -48], [19.5, 11.4, -26], [28, 9.6, -4], [36.5, 10.2, 14], [7.6, 22, -70]].map(([tx, ty, r]) =>
      `<path d="M${tx - 2.8},${ty + 1.2} C${tx - 2.6},${ty - 2.8} ${tx - .7},${ty - 3.6} ${tx},${ty - 1.2} C${tx + .7},${ty - 3.6} ${tx + 2.6},${ty - 2.8} ${tx + 2.8},${ty + 1.2}" transform="rotate(${r} ${tx} ${ty})" fill="none" stroke="${INK}" stroke-width="${(sf * .8).toFixed(2)}" stroke-linecap="round" opacity=".6"/>`).join("") + add;
    svg = svg.replace(/<\/svg>$/, add + "</svg>");
    return svg.replace(/<svg class="ham" viewBox="-1 -2 62 46"/, `<svg x="${x - w / 2}" y="${y - h * .9}" width="${w}" height="${h}" viewBox="-1 -2 62 46" overflow="visible"`);
  }

  // ---------- the hamster's corner, refined (viewBox 0 0 390 470; drawn up to y -260 for tall phones) ----------
  // REFINED.md: a real corner of the cottage. Linen plaster with a window upper left and its light shaft; an oak
  // enclosure full of wood shavings; a glass tube, a wooden wheel, a glass bottle; Hamster Tubes' house in terracotta.
  const P = { sage: "#b9c4a0", sageS: "#a3af8b", sageM: "#aab593", oak: "#c48e58", oakS: "#a8743f", oakL: "#d8a874", walnut: "#8a5a3a", walnutS: "#74482d",
    sky: "#cfe3e6", hills: "#9fbf98", glass: "#b9d6d3", gleam: "#e8f2ee", water: "#94b6b2", brass: "#c9a050", brassS: "#a8823a", iron: "#5e5c58",
    deep: "#4f7a45", mid: "#6e9a52", light: "#97b872", fern: "#5d8a50", sun: "#fff3d6", shadow: "#5a3e2a", dim: "#3a2a1a", paper: "#f5ecd6", linen: "#efe4cc",
    straw: "#d9b878", strawS: "#c4a263", terra: "#db9070", terraS: "#b8643e", poppy: "#d9574a", marigold: "#e8a33a", plum: "#8a5a7a", indigo: "#4f6688" };
  const T = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const leaf = (x, y, r, k = 1, c = P.mid) => `<path d="M0,0 C${4 * k},${-6 * k} ${12 * k},${-6 * k} ${16 * k},0 C${12 * k},${6 * k} ${4 * k},${6 * k} 0,0Z" transform="translate(${x} ${y}) rotate(${r})" fill="${c}" ${T(1.3)}/>`;
  // a trailing stem from (x, y) down: leaves either side, getting smaller
  const trail = (pts, c1 = P.deep, c2 = P.mid) => `<path d="M${pts.map((p) => p.join(",")).join(" L")}" fill="none" stroke="${P.fern}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>` +
    pts.slice(1).map(([x, y], i) => leaf(x, y, i % 2 ? 20 + i * 6 : 150 - i * 6, 1 - i * .05, i % 2 ? c1 : c2)).join("");
  // wall: the room's own wallpaper pick (Jaime: an activity shows what was picked in the room); the room shares its
  // pattern drawer as window.COTTAGE2_ROOM. Without it, the sage damask below.
  function stage(wall) {
    const A = window.ART || {};
    let s = "";
    // the wall: sage damask above, oak panelling below a chair rail
    s += `<defs><pattern id="${NS}dm" width="64" height="84" patternUnits="userSpaceOnUse" x="-8">` +
      `<rect width="64" height="84" fill="${P.sage}"/>` +
      `<path d="M32,8 C40,18 46,24 46,34 C46,44 38,48 32,58 C26,48 18,44 18,34 C18,24 24,18 32,8Z M32,22 C36,28 38,31 38,35 C38,40 35,42 32,46 C29,42 26,40 26,35 C26,31 28,28 32,22Z" fill="${P.sageM}" fill-rule="evenodd"/>` +
      `<path d="M32,58 C30,66 26,70 20,72 M32,58 C34,66 38,70 44,72 M0,76 C6,72 10,72 14,76 C10,80 6,80 0,76Z M64,76 C58,72 54,72 50,76 C54,80 58,80 64,76Z" fill="${P.sageM}" stroke="${P.sageM}" stroke-width="2"/>` +
      [0, 64].map((x) => `<path d="M${x},28 C${x + 4},32 ${x + 4},36 ${x},40 C${x - 4},36 ${x - 4},32 ${x},28Z" fill="${P.sageM}"/>`).join("") + `</pattern></defs>`;
    const RM = window.COTTAGE2_ROOM;
    if (RM && wall && wall.kind) { const pid = `${NS}wl${RM.uid()}`; s += `<defs>${RM.pattern(pid, wall, 1.5)}</defs><rect x="0" y="-260" width="390" height="460" fill="url(#${pid})"/>`; }
    else s += `<rect x="0" y="-260" width="390" height="460" fill="url(#${NS}dm)"/>`;
    // the panelling: four raised panels, light on their window (right) side, shade on the other
    s += `<rect x="0" y="200" width="390" height="120" fill="${P.oak}"/>`;
    [[8, 92], [104, 92], [200, 92], [296, 90]].forEach(([x, w]) => {
      s += `<rect x="${x}" y="214" width="${w}" height="92" rx="3" fill="${P.oak}" ${T(1.6)}/><path d="M${x + 3},${306 - 3} H${x + w - 3} V${214 + 3}" fill="none" stroke="${P.oakL}" stroke-width="2.4"/><path d="M${x + 3},${306 - 3} V${214 + 3} H${x + w - 3}" fill="none" stroke="${P.oakS}" stroke-width="2.4"/>`;
    });
    s += `<rect x="-4" y="192" width="398" height="12" fill="${P.walnut}" ${T(2)}/><path d="M-4,194 H394" stroke="${P.oakL}" stroke-width="2" opacity=".7"/>`;
    // the window, right: a walnut frame with depth, the hills outside, a sill
    s += `<rect x="232" y="-206" width="140" height="196" rx="4" fill="${P.walnut}" ${T(2.2)}/><rect x="242" y="-196" width="120" height="176" fill="${P.sky}"/>` +
      // the view, as in the bedroom's window: far blue-green hills with slim cypresses, a furrowed field, a hedge and fence, a tree
      `<path d="M242,-96 C262,-112 292,-108 312,-104 C332,-114 350,-112 362,-108 V-20 H242Z" fill="#a9c3ae"/>` +
      [[252, -98, 6], [260, -99, 5], [326, -106, 6], [336, -107, 7], [348, -105, 5]].map(([x, y, r]) => `<path d="M${x},${y} C${x - r * .7},${y - r * .8} ${x - r * .6},${y - r * 2.6} ${x},${y - r * 3.4} C${x + r * .6},${y - r * 2.6} ${x + r * .7},${y - r * .8} ${x},${y}Z" fill="#8aab90"/><path d="M${x},${y} C${x + r * .7},${y - r * .8} ${x + r * .6},${y - r * 2.6} ${x},${y - r * 3.4}Z" fill="#7a9a80"/>`).join("") +
      `<path d="M242,-82 Q290,-98 330,-88 T362,-92 V-20 H242Z" fill="#a3bd8a"/>` + [-74, -66, -58].map((y, i) => `<path d="M242,${y} Q${296 + i * 6},${y - 10} 362,${y - 4}" fill="none" stroke="#8ea874" stroke-width="1.6" opacity=".8"/>`).join("") +
      `<path d="M242,-50 C262,-56 290,-54 312,-52 C330,-56 348,-56 362,-53 V-42 H242Z" fill="#5f7d4c"/><path d="M242,-44 Q300,-50 362,-46 V-20 H242Z" fill="#7d9a64"/>` +
      `<path d="M242,-40 L362,-44 M242,-33 L362,-37" stroke="#c4b294" stroke-width="2"/>` + [250, 274, 298, 322, 346].map((x, i) => `<path d="M${x},${-28 - i} V${-44 - i}" stroke="#a8977a" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
      // the tree: a forked trunk, a crown of small unoutlined leaves in three tones (lit upper left), its shadow
      `<ellipse cx="334" cy="-56" rx="15" ry="2.4" fill="#3a2a1a" opacity=".18"/><path d="M333,-56 C334,-64 332,-68 334,-74 M334,-68 C338,-71 341,-73 343,-76 M333,-67 C329,-70 327,-72 325,-75" fill="none" stroke="#6a5240" stroke-width="2.6" stroke-linecap="round"/>` +
      (() => { let t = `<path d="M318,-78 C316,-90 326,-98 334,-97 C344,-98 352,-90 350,-78 C346,-70 322,-70 318,-78Z" fill="#4f6a40"/>`, kk = 5; const rn = () => (kk = (kk * 9301 + 49297) % 233280) / 233280;
        for (let i = 0; i < 34; i++) { const a = rn() * Math.PI * 2, d = Math.sqrt(rn()), x = 334 + Math.cos(a) * 15 * d, y = -84 + Math.sin(a) * 11 * d, lit = -(Math.cos(a) + Math.sin(a)) * .7 * d + (rn() - .5) * .4;
          t += `<path d="M0,0 C1.6,-1.8 4.4,-1.8 6,0 C4.4,1.8 1.6,1.8 0,0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 57.3).toFixed(0)})" fill="${lit > .3 ? "#8fb46c" : lit > -.2 ? "#6e9a52" : "#4f7a45"}"/>`; }
        return t; })() +
      [[268, -168, 1], [326, -176, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16,4 C-20,4 -20,-3 -14,-3 C-14,-10 -5,-12 -1,-7 C2,-13 12,-12 13,-5 C19,-6 21,3 15,4Z" fill="#f2f5ef"/><path d="M-16,4 C-8,6 8,6 15,4 C12,1 -12,1 -16,4Z" fill="#d6e0dc"/></g>`).join("") +
      `<path d="M302,-196 V-20 M242,-108 H362" stroke="${P.walnut}" stroke-width="7"/><rect x="242" y="-196" width="120" height="176" fill="none" ${T(1.8)}/>` +
      `<path d="M248,-190 L266,-190 L248,-158Z" fill="${P.gleam}" opacity=".75"/>` +
      `<path d="M222,-12 H382 L376,4 H228Z" fill="${P.oakL}" ${T(2)}/><path d="M228,4 H376" stroke="${P.oakS}" stroke-width="2"/>` +
      // on the sill: a pot of marigolds and a little jar
      `<path d="M255,-12 L257,-32 H279 L281,-12Z" fill="${P.terra}" ${T(1.8)}/><path d="M279,-32 L281,-12 H275 L274,-32Z" fill="${P.dim}" opacity=".14"/><path d="M256,-17 H280" stroke="${P.terraS}" stroke-width="2" opacity=".6"/><rect x="253" y="-38" width="30" height="7" rx="2" fill="#e8a888" ${T(1.6)}/><path d="M255,-36 H281" stroke="${P.sun}" stroke-width="1.2" opacity=".5"/>` +
      [[-120, 1.1], [-80, 1.2], [-40, 1.1], [-100, 1, P.deep], [-60, 1, P.deep]].map(([r, k, c]) => leaf(268, -36, r, k, c)).join("") +
      [[258, -52], [270, -58], [281, -50]].map(([x, y]) => { let d = ""; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, a2 = (i + .5) * Math.PI / 5; d += `${i ? "L" : "M"}${(x + Math.cos(a) * 6.4).toFixed(1)},${(y + Math.sin(a) * 6.4).toFixed(1)} L${(x + Math.cos(a2) * 4.8).toFixed(1)},${(y + Math.sin(a2) * 4.8).toFixed(1)} `; }
        return `<path d="${d}Z" fill="${P.marigold}" ${T(1.2)}/><path d="M${x - 3},${y - 1} Q${x},${y - 4} ${x + 3},${y - 1} Q${x},${y + 3} ${x - 3},${y - 1}Z" fill="#d48a2a"/><path d="M${x - 2},${y - 1} H${x + 2}" stroke="${P.terraS}" stroke-width="1.2"/>`; }).join("") +
      `<rect x="330" y="-32" width="18" height="20" rx="3" fill="${P.glass}" opacity=".9" ${T(1.6)}/><rect x="331" y="-38" width="16" height="7" rx="1.5" fill="${P.brass}" ${T(1.4)}/>`;
    // the light: a warm shaft in two layers from the window down and left to a sunlit patch on the shavings
    s += `<g class="${NS}-shaft"><path d="M242,-196 L242,-20 L90,392 L-20,392 L-20,330 Z" fill="${P.sun}" opacity=".2"/><path d="M242,-150 L242,-40 L150,392 L40,392 Z" fill="${P.sun}" opacity=".2"/>` +
      `<ellipse cx="130" cy="386" rx="110" ry="22" fill="${P.sun}" opacity=".24"/></g>`;
    // the dim side: the far corner away from the window (right, beyond the window's own wall) is in shade
    s += `<path d="M372,-260 H390 V320 H372Z" fill="${P.dim}" opacity=".12"/><path d="M0,-260 H40 C30,-100 50,60 30,200 H0Z" fill="${P.dim}" opacity=".05"/>`;
    // a framed botanical print (a fern) and a little framed hamster sketch, on the damask
    s += `<rect x="134" y="-222" width="72" height="92" rx="2" fill="${P.walnut}" ${T(2)}/><rect x="142" y="-214" width="56" height="76" fill="${P.paper}" ${T(1.4)}/>` +
      `<path d="M170,-146 C170,-170 168,-190 172,-206" fill="none" stroke="${P.fern}" stroke-width="1.8" stroke-linecap="round"/>` +
      [[-196, 1], [-186, 1], [-176, 1], [-166, 1], [-156, 1]].map(([y], i) => `<path d="M171,${y} C164,${y - 4} 158,${y - 2} 154,${y + 3} M171,${y} C178,${y - 4} 184,${y - 2} 188,${y + 3}" fill="none" stroke="${i % 2 ? P.fern : P.mid}" stroke-width="2.6" stroke-linecap="round"/>`).join("") +
      `<rect x="150" y="-104" width="44" height="36" rx="2" fill="${P.oakL}" ${T(1.8)}/><rect x="156" y="-98" width="32" height="24" fill="${P.paper}"/>` +
      `<path d="M160,-78 C160,-90 168,-94 176,-92 C182,-91 186,-86 185,-80 Z" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/><circle cx="180" cy="-86" r="1" fill="${INK}" opacity=".6"/>`;
    // a small shelf with seed jars: sunflower seeds, pumpkin seeds, millet; and a little book lying down
    s += `<rect x="128" y="0" width="96" height="9" rx="2" fill="${P.oak}" ${T(1.8)}/><path d="M130,9 H222" stroke="${P.oakS}" stroke-width="2.4"/>` +
      `<path d="M140,9 L144,26 M210,9 L206,26" ${T(1.8)}/><ellipse cx="176" cy="12" rx="44" ry="3" fill="${P.shadow}" opacity=".16"/>` +
      [[146, "sun"], [170, "pumpkin"], [194, "millet"]].map(([x, kind]) => {
        // the seeds inside, as seeds (never dots): striped sunflower seeds, pale pumpkin seeds, short millet strokes
        const fill = { sun: "#e6dcc4", pumpkin: "#efe8cc", millet: "#efd98a" }[kind];
        let seeds = "";
        if (kind === "sun") [[-4, -12, 20], [3, -11, -30], [-1, -6, 60], [5, -5, 10], [-5, -4, -40]].forEach(([dx, dy, r]) => { seeds += `<g transform="translate(${x + dx} ${dy}) rotate(${r})"><path d="M0,-3.4 C2,-2 2,2 0,3.4 C-2,2 -2,-2 0,-3.4Z" fill="#5e544e"/><path d="M0,-2.6 V2.6" stroke="#efe5d6" stroke-width=".8"/></g>`; });
        else if (kind === "pumpkin") [[-4, -12, 30], [3, -12, -20], [0, -6, 80], [5, -5, 0], [-5, -5, -50]].forEach(([dx, dy, r]) => { seeds += `<g transform="translate(${x + dx} ${dy}) rotate(${r})"><path d="M0,-3.6 C2.4,-2 2.4,2 0,3.6 C-2.4,2 -2.4,-2 0,-3.6Z" fill="#f6f0d8" stroke="#c9bd8c" stroke-width=".8"/></g>`; });
        else for (let i = 0; i < 9; i++) seeds += `<path d="M${x - 6 + (i % 3) * 5 + (i % 2)},${-13 + Math.floor(i / 3) * 4} l2,-.6" stroke="#c9a84a" stroke-width="1.6" stroke-linecap="round"/>`;
        return `<rect x="${x - 9}" y="-26" width="18" height="26" rx="4" fill="${P.glass}" opacity=".55" ${T(1.6)}/><rect x="${x - 7}" y="-16" width="14" height="14" rx="2" fill="${fill}"/>${seeds}` +
          `<path d="M${x - 9},-6 H${x + 9}" stroke="${P.gleam}" stroke-width="1" opacity=".6"/><path d="M${x - 5},-24 V-18" stroke="${P.gleam}" stroke-width="2" stroke-linecap="round" opacity=".8"/>` +
          // the cloth top, gathered under a string, its frill hanging over the rim
          `<path d="M${x - 11},-26 C${x - 12},-34 ${x + 12},-34 ${x + 11},-26 L${x + 12},-22 C${x + 6},-20 ${x - 6},-20 ${x - 12},-22Z" fill="${P.linen}" ${T(1.3)}/><path d="M${x - 10},-25.5 H${x + 10}" stroke="#a8823a" stroke-width="1.4"/>` +
          `<path d="M${x + 9},-25.5 l3,3 M${x + 9},-25.5 l1,4" stroke="#a8823a" stroke-width="1.1" stroke-linecap="round"/>`;
      }).join("") +
      // a little wooden scoop resting by the jars
      `<path d="M206,-2 C206,-8 220,-8 220,-2 Z" fill="${P.oakL}" ${T(1.3)}/><path d="M219,-4 L230,-9" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><path d="M219,-4 L230,-9" stroke="${P.oak}" stroke-width="1.8" stroke-linecap="round"/>`;
    // a hanging plant in a macrame sling, top left, spilling down
    s += `<path d="M54,-262 V-176 M54,-176 L38,-150 M54,-176 L70,-150" fill="none" stroke="${P.linen}" stroke-width="2.2"/><path d="M54,-262 V-176" stroke="${INK}" stroke-width="1" opacity=".4"/>` +
      `<path d="M34,-150 H74 L68,-124 C64,-118 44,-118 40,-124Z" fill="${P.terra}" ${T(1.8)}/><path d="M36,-142 H72" stroke="${P.terraS}" stroke-width="2"/>` +
      trail([[44, -146], [34, -126], [30, -104], [34, -82], [28, -60], [32, -40]]) + trail([[66, -146], [76, -124], [78, -100], [72, -80]], P.mid, P.light) +
      [[-150, 1.2], [-110, 1.3], [-70, 1.2], [-30, 1.1], [-90, 1, P.deep]].map(([r, k, c]) => leaf(54, -150, r, k, c)).join("");
    // ivy trailing over the window from the top right
    s += trail([[388, -262], [376, -236], [366, -214], [352, -206], [340, -196], [326, -190]]) + trail([[372, -236], [384, -214], [380, -190], [386, -168]], P.mid, P.light);
    // the disco lights live on the wall (they only come out for a dance surprise)
    s += `<g id="${NS}lights"></g>`;
    // the oak enclosure: its back rim, then the shavings
    s += `<path d="M0,316 H390 V330 H0Z" fill="${P.oakS}" ${T(2)}/><path d="M0,316 H390" stroke="${P.oakL}" stroke-width="2.4"/>`;
    // the glass tube from the house up to the shelf beam and out of sight
    const tube = "M60,282 V250 C60,180 104,160 104,100 V-270";
    s += `<path d="${tube}" fill="none" stroke="${INK}" stroke-width="29" stroke-linecap="round"/><path d="${tube}" fill="none" stroke="${P.glass}" stroke-width="25" stroke-linecap="round"/>` +
      `<path d="M52,226 C54,186 84,166 92,124 V-200" fill="none" stroke="${P.gleam}" stroke-width="4" stroke-linecap="round" opacity=".9"/>` +
      [[100, 132], [104, 30], [104, -90]].map(([x, y]) => `<path d="M${x - 14},${y} H${x + 14}" stroke="${P.brassS}" stroke-width="3"/>`).join("");
    // the wooden wheel on an iron stand
    s += `<ellipse cx="320" cy="336" rx="40" ry="7" fill="${P.shadow}" opacity=".16"/><path d="M300,330 L320,248 L340,330" fill="none" stroke="${P.iron}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<g id="${NS}wheel"><circle cx="320" cy="248" r="58" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="320" cy="248" r="58" fill="none" stroke="${P.oak}" stroke-width="8.6"/>` +
      `<path d="M346,196 A58,58 0 0 1 376,240" fill="none" stroke="${P.oakL}" stroke-width="3" stroke-linecap="round"/>` +
      [0, 30, 60, 90, 120, 150].map((a) => { const c = Math.cos(a * Math.PI / 180) * 52, n = Math.sin(a * Math.PI / 180) * 52; return `<path d="M${(320 + c).toFixed(1)},${(248 + n).toFixed(1)} L${(320 - c).toFixed(1)},${(248 - n).toFixed(1)}" stroke="${P.walnut}" stroke-width="2.6" stroke-linecap="round"/>`; }).join("") +
      `<circle cx="320" cy="248" r="8" fill="${P.brass}" ${T(1.8)}/></g>`;
    // the bottle: glass with a brass cap and spout, hung on the right-hand bars
    s += `<path d="M352,62 C352,48 370,44 370,34 M374,62 C374,52 384,48 384,40" fill="none" stroke="${P.iron}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="342" y="56" width="40" height="84" rx="12" fill="${P.glass}" ${T(2)}/><path d="M344,96 H380 V126 C380,134 374,138 362,138 C350,138 344,134 344,126Z" fill="${P.water}"/>` +
      `<rect x="342" y="56" width="40" height="84" rx="12" fill="none" ${T(2)}/><path d="M352,66 V88" stroke="${P.gleam}" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="340" y="50" width="44" height="12" rx="4" fill="${P.brass}" ${T(1.8)}/><rect x="354" y="138" width="16" height="10" rx="2" fill="${P.brass}" ${T(1.8)}/>` +
      `<path d="M362,148 L359,178" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M362,148 L359,178" stroke="${P.brass}" stroke-width="2.2" stroke-linecap="round"/>`;
    // the shavings: a deep bed of curled wood chips in four tones, big and small, never tiny dots
    s += `<path d="M0,330 H390 V470 H0Z" fill="#e2c795"/>`;
    let k = 7;
    const rnd = () => (k = (k * 9301 + 49297) % 233280) / 233280;
    for (let n = 0; n < 56; n++) {
      const x = rnd() * 400 - 5, y = 334 + rnd() * 86, r = rnd() * 360, sc = .8 + rnd() * .9, c = ["#d4b07a", "#c4995e", "#ead2a2", "#b88a52"][n % 4];
      s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)}) scale(${sc.toFixed(2)})"><path d="M-12,3 C-8,-8 9,-8 12,1 C6,-3 -5,-3 -12,3Z" fill="${c}"/><path d="M-8,-1 C-3,-5 4,-5 8,-3" fill="none" stroke="#f1dfba" stroke-width="1.4" stroke-linecap="round"/></g>`;
    }
    // Hamster Tubes' own little house, in terracotta, with its contact shadow
    s += `<ellipse cx="62" cy="336" rx="40" ry="8" fill="${P.shadow}" opacity=".16"/>`;
    if (typeof A.house === "function") s += `<g transform="translate(62 334) scale(3) translate(-20 -32.5)">${A.house("#dcbca0", true, 120).replace(/<g class="hm">[\s\S]*?<\/g>/, "")}</g>`;
    // the tube plugs into the house roof through a brass collar (it used to vanish into the roof)
    s += `<rect x="44" y="261" width="32" height="10" rx="3" fill="${P.brass}" ${T(1.8)}/><path d="M46,264 H74" stroke="${P.sun}" stroke-width="1.4" opacity=".7"/>`;
    // a woven seagrass mat for it to sit on
    s += `<ellipse cx="205" cy="370" rx="104" ry="24" fill="${P.shadow}" opacity=".16"/><ellipse cx="205" cy="364" rx="100" ry="24" fill="${P.straw}" ${T(2)}/>` +
      `<ellipse cx="205" cy="364" rx="76" ry="17" fill="none" stroke="${P.strawS}" stroke-width="2"/><ellipse cx="205" cy="364" rx="50" ry="11" fill="none" stroke="${P.strawS}" stroke-width="2"/><ellipse cx="205" cy="364" rx="88" ry="20.5" fill="none" stroke="#e6cc96" stroke-width="1.6"/>`;
    // the disco ball comes down here; then the hamster; then what happens in front of it
    s += `<g id="${NS}disco"></g><g id="${NS}back"></g><g id="${NS}ham"><ellipse cx="205" cy="364" rx="70" ry="9" fill="${P.shadow}" opacity=".16"/><g id="${NS}pose"></g></g><g id="${NS}front"></g>`;
    // in front: a poppy-red ceramic bowl of seeds (left), a little hay bale (right corner, cropped by the frame)
    s += `<ellipse cx="116" cy="412" rx="32" ry="7" fill="${P.shadow}" opacity=".16"/><path d="M86,396 C88,414 100,420 116,420 C132,420 144,414 146,396Z" fill="${P.poppy}" ${T(2)}/>` +
      `<ellipse cx="116" cy="396" rx="30" ry="7" fill="#b8463a" ${T(2)}/><path d="M96,395 C104,390 128,390 136,395 C128,398 104,398 96,395Z" fill="#d9c08a"/>` +
      [[104, 393, 30], [114, 391, -20], [126, 393, 60], [120, 395, 10]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2" transform="rotate(${r} ${x} ${y})" fill="#6e625c"/>`).join("") +
      `<path d="M92,404 C104,410 128,410 140,404" fill="none" stroke="${P.paper}" stroke-width="2" opacity=".6"/>`;
    s += `<ellipse cx="358" cy="418" rx="46" ry="8" fill="${P.shadow}" opacity=".16"/><rect x="316" y="378" width="84" height="42" rx="6" fill="${P.straw}" ${T(2)}/>` +
      `<path d="M322,388 C340,384 370,390 398,386 M320,400 C344,396 372,402 398,398 M322,412 C342,408 368,414 398,410" fill="none" stroke="${P.strawS}" stroke-width="1.8" stroke-linecap="round"/>` +
      `<path d="M346,378 V420 M376,378 V420" stroke="${P.terraS}" stroke-width="3"/><path d="M330,378 L324,368 M338,378 L340,366 M362,378 L366,368" stroke="${P.strawS}" stroke-width="1.8" stroke-linecap="round"/>`;
    // the enclosure front: an oak board of two planks with grain, its top edge catching the light; iron bars at the sides
    s += `<path d="M-6,422 H396 V480 H-6Z" fill="${P.oak}" ${T(2.2)}/><path d="M-6,422 H396" stroke="${P.oakL}" stroke-width="3"/><path d="M-6,450 H396" stroke="${P.oakS}" stroke-width="2"/>` +
      `<path d="M30,436 C70,432 110,440 150,434 M220,440 C260,436 300,442 350,436 M60,462 C120,458 180,466 240,460" fill="none" stroke="${P.oakS}" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M-6,416 H396 V422 H-6Z" fill="${P.shadow}" opacity=".12"/>`;
    [8, 24, 366, 382].forEach((x) => { s += `<path d="M${x},-270 V424" stroke="${INK}" stroke-width="4.4" stroke-linecap="round"/><path d="M${x},-270 V424" stroke="${P.iron}" stroke-width="2.2" stroke-linecap="round"/>`; });
    s += `<g id="${NS}think"></g>`;
    return s;
  }

  const CSS = `
.${NS}-stage { flex: 1; min-height: 0; overflow: hidden; display: flex; justify-content: center; align-items: center; }
.${NS}-stage svg { display: block; flex: none; border: 3px solid ${INK}; border-radius: 22px; background: #b9c4a0; user-select: none; -webkit-user-select: none; touch-action: none; }
.${NS}-side { display: flex; flex-direction: column; gap: 8px; }
.${NS}-tray { display: flex; gap: 8px; overflow-x: auto; padding: 2px 2px 5px; scrollbar-width: none; align-items: center; }
.${NS}-tray::-webkit-scrollbar { display: none; }
.${NS}-tray button { flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; width: 70px; height: 64px; padding: 3px 4px;
  border-radius: 16px; background: #f5ecd6; border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; font-size: 10.5px; font-weight: 900; line-height: 1.05; cursor: pointer; text-align: center; }
.${NS}-tray button.on { background: #e6cc96; }
.${NS}-tray button svg { width: 32px; height: 32px; display: block; flex: none; }
.${NS}-tray .${NS}-sw { width: 44px; height: 44px; border-radius: 50%; padding: 0; }
.${NS}-tray .${NS}-sw.on { background: #e6cc96; }
.${NS}-tray .${NS}-sw span { display: block; width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid ${INK}; }
.${NS}-tray .${NS}-gap { flex: none; width: 3px; height: 44px; background: #dccfae; border-radius: 2px; }
.${NS}-bar { display: grid; grid-template-columns: repeat(5, 1fr); gap: 7px; }
.${NS}-bar button { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; height: 62px; border-radius: 18px; background: #f5ecd6;
  border: 2.5px solid ${INK}; box-shadow: 0 3px 0 ${INK}; font-size: 13px; font-weight: 900; cursor: pointer; padding: 0; }
.${NS}-bar button svg { width: 30px; height: 30px; display: block; }
.${NS}-bar button.on { background: #e6cc96; }
.${NS}-bar button:active, .${NS}-tray button:active { transform: translateY(3px); box-shadow: none; }
@media (orientation: landscape) and (max-height: 540px) {
  .rm-act { flex-direction: row; }
  .${NS}-side { width: 320px; flex: none; justify-content: flex-end; }
  .${NS}-tray { flex-wrap: wrap; overflow: visible; }
  .${NS}-tray button { width: 62px; height: 56px; } .${NS}-tray .${NS}-sw { width: 40px; height: 40px; } .${NS}-tray .${NS}-gap { display: none; }
  .${NS}-bar { grid-template-columns: repeat(5, 1fr); } .${NS}-bar button { height: 58px; font-size: 12px; }
}
/* the moves; every one ends where it started, so with less motion each action simply shows its happy result */
.${NS}-m, #${NS}pose, #${NS}ham, #${NS}wheel { transform-box: fill-box; transform-origin: 50% 50%; }
#${NS}pose { transform-origin: 50% 100%; }
.${NS}-lean { animation: ${NS}-lean 1.6s ease-in-out both; }
@keyframes ${NS}-lean { 0% { transform: none; } 25%, 70% { transform: rotate(-5deg) translate(-4px, 2px) scale(1.02, .98); } 100% { transform: none; } }
/* petting: it leans into your hand with a contented little wiggle */
.${NS}-petwig { animation: ${NS}-petwig 2.2s ease-in-out both; }
/* (picky 2026-12-28: the whole-body rotation lifted the front foot off the mat) it leans by skewing from the floor, so
   both feet stay down; only the little hop at the end leaves the ground, with both feet */
@keyframes ${NS}-petwig { 0% { transform: none; } 10% { transform: translate(-5px, 0) skewX(7deg) scale(1.05, .95); }
  20% { transform: translate(-7px, 0) skewX(9deg) scale(1.06, .94); } 30% { transform: translate(-4px, 0) skewX(4deg) scale(1.02, .99); }
  40% { transform: translate(-7px, 0) skewX(9deg) scale(1.06, .94); } 50% { transform: translate(-4px, 0) skewX(4deg) scale(1.02, .99); }
  60% { transform: translate(-7px, 0) skewX(9deg) scale(1.06, .94); } 72% { transform: translate(-4px, 0) skewX(5deg) scale(1.04, .96); }
  84% { transform: translate(0, -12px) scale(.97, 1.04); } 92% { transform: translate(0, 1px) scale(1.04, .96); } 100% { transform: none; } }
.${NS}-float { animation: ${NS}-float 1.8s ease-out both; }
@keyframes ${NS}-float { 0% { opacity: 0; transform: translate(0, 10px) scale(.6); } 15% { opacity: 1; transform: none; } 80% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--dx, 0), -70px); } }
.${NS}-drop { animation: ${NS}-drop .7s cubic-bezier(.3,.1,.5,1.3) both; }
@keyframes ${NS}-drop { from { transform: translate(0, -660px); } to { transform: none; } }
.${NS}-chew .ck { transform-box: fill-box; transform-origin: 50% 50%; animation: ${NS}-chew .26s ease-in-out infinite alternate; }
@keyframes ${NS}-chew { from { transform: none; } to { transform: scale(1.25, 1.12); } }
.${NS}-pop { transform-origin: 0% 100%; animation: ${NS}-pop .35s ease-out both; }
@keyframes ${NS}-pop { from { transform: scale(.4); opacity: 0; } to { transform: none; opacity: 1; } }
.${NS}-cupin { animation: ${NS}-cupin .6s ease-out both; }
@keyframes ${NS}-cupin { from { transform: translate(0, 240px); } to { transform: none; } }
.${NS}-cupout { animation: ${NS}-cupout .6s ease-in both; }
@keyframes ${NS}-cupout { from { transform: none; } to { transform: translate(0, 260px); } }
.${NS}-hopin { animation: ${NS}-hopin .7s ease-in-out both; }
@keyframes ${NS}-hopin { 0% { transform: none; } 45% { transform: translate(0, -60px); } 100% { transform: translate(0, 12px); } }
.${NS}-inbath { transform: translate(0, 12px); }
.${NS}-hopout { animation: ${NS}-hopout .7s ease-in-out both; }
@keyframes ${NS}-hopout { 0% { transform: translate(0, 12px); } 50% { transform: translate(0, -50px); } 100% { transform: none; } }
.${NS}-bob { animation: ${NS}-bob 2.2s ease-in-out infinite alternate; }
@keyframes ${NS}-bob { from { transform: translate(0, 4px); } to { transform: translate(var(--dx, 0), -16px); } }
.${NS}-scrub { animation: ${NS}-scrub .5s ease-in-out infinite alternate; }
@keyframes ${NS}-scrub { from { transform: translate(-24px, 0) rotate(-8deg); } to { transform: translate(24px, -6px) rotate(8deg); } }
.${NS}-shake { animation: ${NS}-shake .9s ease-in-out both; }
@keyframes ${NS}-shake { 0%, 100% { transform: none; } 12%, 37%, 62% { transform: rotate(-7deg); } 25%, 50%, 75% { transform: rotate(7deg); } 87% { transform: rotate(-3deg); } }
.${NS}-fly { animation: ${NS}-fly .8s ease-out both; }
@keyframes ${NS}-fly { 0% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)); } }
.${NS}-towel { animation: ${NS}-towel .5s ease-out both; }
@keyframes ${NS}-towel { 0% { opacity: 0; transform: translate(0, -120px) scale(1, .92); } 55% { opacity: 1; transform: translate(0, 5px) scale(1.01, .97); } 100% { transform: none; } }
.${NS}-towelrub { animation: ${NS}-towelrub .4s ease-in-out .5s 4 alternate; }
@keyframes ${NS}-towelrub { from { transform: translate(-4px, 0); } to { transform: translate(4px, 0); } }
.${NS}-puff { animation: ${NS}-puff 2.4s ease-in-out both; }
@keyframes ${NS}-puff { 0% { transform: none; } 15%, 75% { transform: scale(1.08, 1.06); } 100% { transform: none; } }
.${NS}-dance { transform-origin: 50% 62% !important; animation: ${NS}-dance 4.2s ease-in-out both; }
@keyframes ${NS}-dance {
  0% { transform: none; } 8% { transform: translate(0, -40px); } 14% { transform: none; } 20% { transform: translate(0, -30px) rotate(-6deg); } 26% { transform: none; }
  32% { transform: rotate(-10deg); } 38% { transform: rotate(10deg); } 44% { transform: rotate(-10deg); } 50% { transform: rotate(10deg); } 54% { transform: none; }
  58% { transform: translate(0, -46px) rotate(0deg); } 72% { transform: translate(0, -46px) rotate(360deg); } 80% { transform: rotate(360deg); }
  86% { transform: translate(0, -24px) rotate(360deg); } 92%, 100% { transform: rotate(360deg); } }
.${NS}-spin { animation: ${NS}-spin 4.2s ease-in-out both; }
@keyframes ${NS}-spin { from { transform: none; } to { transform: rotate(720deg); } }
.${NS}-ballin { animation: ${NS}-ballin 1.1s cubic-bezier(.3,.1,.4,1.2) both; }
@keyframes ${NS}-ballin { from { transform: translate(0, -520px); } to { transform: none; } }
.${NS}-ballout { animation: ${NS}-ballout .9s ease-in both; }
@keyframes ${NS}-ballout { from { transform: none; } to { transform: translate(0, -530px); } }
.${NS}-sway { transform-origin: 50% 0 !important; animation: ${NS}-sway 2.2s ease-in-out infinite alternate; }
@keyframes ${NS}-sway { from { transform: rotate(-3deg); } to { transform: rotate(3deg); } }
.${NS}-drift { animation: ${NS}-drift var(--t, 6s) ease-in-out infinite alternate; }
@keyframes ${NS}-drift { from { transform: none; } to { transform: translate(var(--dx), var(--dy)); } }
.${NS}-shaft { animation: ${NS}-shaft 9s ease-in-out infinite alternate; }
@keyframes ${NS}-shaft { from { transform: none; } to { transform: translate(6px, 0); } }
.${NS}-steam { animation: ${NS}-steam 3s ease-in-out infinite; }
@keyframes ${NS}-steam { 0%, 100% { opacity: .2; transform: none; } 50% { opacity: .9; transform: translate(0, -4px); } }
.${NS}-fadein { animation: ${NS}-fadein 1s ease-out both; }
@keyframes ${NS}-fadein { from { opacity: 0; } to { opacity: 1; } }
`;

  // ---------- the visit ----------
  function open(host, o) {
    const el = host.el, reduced = host.reduced, snd = host.sound, name = o.name;
    if (!document.getElementById(`${NS}-css`)) { const st = document.createElement("style"); st.id = `${NS}-css`; st.textContent = CSS; document.head.appendChild(st); }
    el.innerHTML = `<div class="${NS}-stage"><svg viewBox="0 0 390 470" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${name} in the hamster corner">${stage(host.pick("wall"))}</svg></div>` +
      `<div class="${NS}-side"><div class="${NS}-tray" hidden></div><div class="${NS}-bar" role="group" aria-label="Things to do with ${name}">` +
      [["pet", "Pet"], ["snack", "Snack"], ["bow", "Bow"], ["bath", "Bath"], ["dance", "Dance"]].map(([id, t]) => `<button type="button" data-do="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[id]}</svg>${t}</button>`).join("") + `</div></div>`;
    const $ = (id) => el.querySelector("#" + NS + id), tray = el.querySelector(`.${NS}-tray`);
    // pet, eat and settle are the close-up hamster's (hamster-closeup.js); still: reduced motion, nothing inside it moves
    const st = { munch: false, happy: false, fluffy: false, pet: false, eat: null, settle: false, still: !!reduced };
    const bowOf = () => ({ bow: host.pick("hambow").id, col: host.pick("hambowc").id });
    let timers = [], busy = null, dances = 0, discoSeen = false;
    const later = (ms, fn) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
    const setCls = (node, c) => { if (node) node.setAttribute("class", c || ""); };
    const replay = (node, c) => { if (!node || reduced) return; node.setAttribute("class", ""); node.getBoundingClientRect(); node.setAttribute("class", c); };
    const mk = (html) => { const g = document.createElementNS(SVGNS, "g"); g.innerHTML = html; return g; };
    const m = (c) => `${NS}-m${reduced || !c ? "" : ` ${NS}-${c}`}`;
    function drawHam() {
      $("pose").innerHTML = hamsterArt(o, 205, 362, 236, Object.assign({}, st, bowOf()));
      $("ham").classList.toggle(`${NS}-chew`, !!st.munch && !reduced);
    }
    // stop whatever was going on: every layer back to rest
    function settle() {
      timers.forEach(clearTimeout); timers = []; busy = null;
      ["back", "front", "think", "disco", "lights"].forEach((k) => { $(k).innerHTML = ""; });
      setCls($("ham"), ""); setCls($("pose"), ""); setCls($("wheel"), "");
      st.munch = st.happy = st.fluffy = st.pet = st.settle = false; st.eat = null; drawHam();
    }
    const heart = (x, y, k = 1, c = "#c98478") => `<path d="M${x},${y + 9 * k} C${x - 14 * k},${y - 1 * k} ${x - 9 * k},${y - 14 * k} ${x},${y - 6 * k} C${x + 9 * k},${y - 14 * k} ${x + 14 * k},${y - 1 * k} ${x},${y + 9 * k}Z" fill="${c}" ${S(2.4)}/>`;
    const note = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M5,8 V-14 L15,-17 V4" fill="none" ${S(2.6)}/><ellipse cx="0" cy="8" rx="6" ry="4.6" fill="${c}" ${S(2.4)}/><ellipse cx="10" cy="4" rx="6" ry="4.6" fill="${c}" ${S(2.4)}/></g>`;
    // things that float up and away (with less motion they simply show, then go)
    const floaters = (items, gap = 260, stay = 1900) => items.forEach((svg, i) => later(i * gap, () => {
      const g = mk(svg); g.setAttribute("class", m("float")); g.style.setProperty("--dx", (i % 2 ? 14 : -14) + "px");
      $("front").appendChild(g); later(stay, () => g.remove());
    }));
    // a thought bubble over its head
    function think(inner, ms = 2600) {
      $("think").innerHTML = `<g class="${m("pop")}"><circle cx="262" cy="224" r="6" fill="#f5ecd6" ${S(2.4)}/><circle cx="276" cy="206" r="9" fill="#f5ecd6" ${S(2.4)}/>` +
        `<path d="M276,178 C258,178 258,154 272,150 C272,130 298,124 308,136 C318,122 344,128 344,146 C362,148 362,174 346,178 C344,192 314,196 306,186 C296,196 276,192 276,178Z" fill="#f5ecd6" ${S(2.6)}/>` +
        `<g transform="translate(310 162)">${inner}</g></g>`;
      later(ms, () => { $("think").innerHTML = ""; });
    }
    const talk = (lines, stay = 2200) => host.say($("pose"), lines, { stay });

    // a four-point sparkle, for the petting
    const sparkle = (x, y, r) => `<path d="M${x},${y - r} C${x + r * .14},${y - r * .2} ${x + r * .2},${y - r * .14} ${x + r},${y} C${x + r * .2},${y + r * .14} ${x + r * .14},${y + r * .2} ${x},${y + r} C${x - r * .14},${y + r * .2} ${x - r * .2},${y + r * .14} ${x - r},${y} C${x - r * .2},${y - r * .14} ${x - r * .14},${y - r * .2} ${x},${y - r}Z" fill="#fff3c4" ${S(2.2)}/>`;
    // 1. pet (Jaime 2026-12-27: "hardly animated"): its eyes squeeze shut happily, its ears fold back, its head tilts
    // into your hand, it leans in with a contented little wiggle, and hearts and a sparkle float up
    function pet() {
      host.buzz("light"); settle(); busy = "pet"; st.pet = true; st.happy = true; drawHam();
      replay($("pose"), `${NS}-petwig`);
      floaters([heart(258, 214, 1.4, "#e0909a"), sparkle(300, 240, 12), heart(170, 200, 1.1, "#d98490"), heart(224, 160, 1.25, "#e0909a")], 240);
      if (snd) { snd.tone(1320, 0, .09, { vol: .2 }); snd.tone(1760, .11, .12, { vol: .18 }); snd.tone(990, .5, .3, { type: "sine", vol: .14, slide: 1180 }); }
      later(2200, () => { st.pet = false; st.happy = false; drawHam(); think(heart(0, 0, 1.15), 1800); busy = null; });
    }
    // 2. a snack (Jaime 2026-12-27: upgraded): it drops in front of its nose; the hamster takes it up in its front paw
    // and nibbles it, bite by bite: quick nibbles (jaw going, crumbs falling), then a pause to chew with its cheek pouch
    // filling up, the snack smaller each time; when it is gone, a last chew, then it thinks of it happily.
    // Without the close-up art (hamster-closeup.js), the old simple munch.
    function feed(id) {
      host.buzz("light"); settle(); busy = "snack"; const sn = SNACKS.find((x) => x.id === id) || SNACKS[0];
      const g = mk(`<g transform="translate(316 346)"><g class="${m("drop")}"><g id="${NS}bite">${snack(sn.id, 1.25)}</g></g></g>`);
      $("front").appendChild(g);
      if (snd) snd.tone(880, 0, .1, { vol: .14, slide: 660 });
      const done = () => {
        st.eat = null; st.munch = false; st.happy = true; drawHam();
        think(`<g transform="translate(-15 0)">${heart(0, 0, .8)}</g><g transform="translate(17 0)">${snack(sn.id, .75)}</g>`, 2600);
        talk([sn.line], 2400);
        host.buzz("medium"); if (snd) { snd.tone(1046, 0, .14, { vol: .16 }); snd.tone(1318, .12, .2, { vol: .14 }); }
        later(2600, () => { st.happy = false; drawHam(); busy = null; });
      };
      if (!window.HAMSTER_CLOSEUP) {
        later(reduced ? 250 : 750, () => {
          st.munch = true; drawHam();
          [0, 1, 2].forEach((i) => later(i * 520, () => {
            const b = $("bite"); if (b) b.setAttribute("transform", `scale(${(1 - (i + 1) * .3).toFixed(2)})`);
            if (snd) snd.hush(0, .09, { freq: 3200, vol: .16 });
          }));
          later(1650, () => { g.remove(); done(); });
        });
        return;
      }
      const food = snack(sn.id, 1), NIB = 640, BITE = 1000;
      const crumbC = { seed: "#ece4bd", sunflower: "#efe5d6", strawberry: "#ff5f73", carrot: "#ffb86e", cheese: "#ffd86a", pea: "#c4ec9a" }[sn.id];
      later(reduced ? 250 : 750, () => {
        // it picks the snack up in both paws
        g.remove(); st.eat = { food, crumbC, bite: 0, pouch: 0, nib: false, crumbs: 0, floor: 0 }; drawHam();
        if (snd) snd.tone(1200, 0, .06, { vol: .1 });
        [0, 1, 2, 3].forEach((i) => {
          const t = 260 + i * BITE;
          // quick nibbles, crumbs falling
          later(t, () => {
            st.munch = false; st.eat = Object.assign({}, st.eat, { nib: true, crumbs: i === 3 ? 2 : 3 }); drawHam();
            if (snd) [0, .16, .32, .48].forEach((d) => snd.hush(d, .05, { freq: 3400, vol: .12 }));
          });
          // a pause to chew: the snack a bite smaller, the cheek pouch fuller, the crumbs landed
          later(t + NIB, () => {
            st.munch = true; st.eat = Object.assign({}, st.eat, { nib: false, crumbs: 0, bite: i + 1, pouch: Math.min(3, i + 1), floor: Math.min(5, st.eat.floor + 2), food: i === 3 ? "" : food }); drawHam();
          });
        });
        later(260 + 4 * BITE + 300, done);
      });
    }
    // 3. the bow: a style and a colour, saved as the room's hidden picks (it shows in the room too)
    function setBow(style, col) {
      if (style) host.setPick("hambow", style);
      if (col) { host.setPick("hambowc", col); if (bowOf().bow === "none") host.setPick("hambow", "tie"); }
      host.buzz("light"); if (busy) settle();
      st.happy = true; drawHam(); replay($("pose"), `${NS}-puff`);
      later(1200, () => { st.happy = false; drawHam(); });
      if (snd) { snd.tone(1568, 0, .1, { vol: .14 }); snd.tone(2093, .09, .14, { vol: .1 }); }
      showTray("bow");
    }
    // the bath towel (Jaime 2026-12-27: the old one was a stiff arch, "goofy"): a soft towel draped over the hamster's
    // back like a little cape, lying close round its back and bum, hanging in soft folds, with a wavy hem, a woven
    // stripe band near the edge and a short fringe; the face stays out, in front. Drawn in the hamster's own units
    // (the close-up's viewBox -1 -2 62 46, placed as in hamsterArt at 205, 362, 236 wide)
    function towel() {
      const k = 236 / 62, ox = 205 - 118 + k, oy = 362 - 236 * 46 / 62 * .9 + 2 * k;
      const P = (u, v) => `${(ox + u * k).toFixed(1)},${(oy + v * k).toFixed(1)}`;
      // the loaf's back and bum (Hamster Tubes' super-ellipse), pushed out a little so the towel lies on the fur
      const top = [];
      for (let i = 0; i <= 80; i++) {
        const t = Math.PI * .98 + (i / 80) * Math.PI * .64, c = Math.cos(t), sn = Math.sin(t), e = 2.35;
        const x = 30 + 24 * Math.sign(c) * Math.pow(Math.abs(c), 2 / e), y = 25 + 15.5 * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / e);
        const dx = x - 30, dy = y - 25, d = Math.hypot(dx, dy) || 1;
        const off = 1.7 + .3 * Math.sin(i * .42);
        top.push([x + dx / d * off, y + dy / d * off]);
      }
      const topAt = (u) => { let best = top[0]; for (const q of top) if (Math.abs(q[0] - u) < Math.abs(best[0] - u)) best = q; return best[1]; };
      // the hem: lower at the bum, rising toward the front; it dips where each fold hangs (soft, a little uneven)
      const FOLDS = [[8.6, 1.5], [16.4, 1.8], [24.2, 1.55], [31.4, 1.3]];
      const hemAt = (u) => 34.2 - (u - 4) * .1 + FOLDS.reduce((a, [fu, amp]) => a + amp * Math.exp(-Math.pow((u - fu) / 2.1, 2)), 0) - .9;
      const U1 = 37.2, hem = []; for (let u = U1; u >= 3.2; u -= .4) hem.push([+u.toFixed(2), hemAt(u)]);
      const line = (pts) => pts.map(([u, v], i) => (i ? "L" : "M") + P(u, v)).join("");
      const back = top.filter(([u, v]) => u < 34.5 && v < hemAt(Math.max(3.2, u)));
      const end = back[back.length - 1];
      // the front edge, just behind the eye and ear: a rounded corner over the crown, then one soft S down to the hem
      const front = `C${P(end[0] + 1.6, end[1] - .2)} ${P(37.4, end[1] + 1.4)} ${P(37, 14.5)}C${P(36.4, 18.5)} ${P(34.8, 22)} ${P(35.4, 26)}C${P(35.9, 29.2)} ${P(37.2, 30.6)} ${P(U1, hemAt(U1))}`;
      const body = line([[hem[hem.length - 1][0], hem[hem.length - 1][1]], ...back]) + front + hem.map(([u, v]) => "L" + P(u, v)).join("") + "Z";
      const TOWEL = "#e3b7a9", SHADE = "#d6a596", LIGHT = "#edc9bd", BAND = "#f5ecd6", BAND2 = "#b97566";
      const band = (a, b) => line([...hem.map(([u, v]) => [u, v - a]), ...hem.slice().reverse().map(([u, v]) => [u, v - b])]) + "Z";
      // each fold: a slim shaded crease, from narrow on the back to wider where it hangs at the hem, and a lit ridge beside it
      const folds = FOLDS.map(([fu]) => {
        const t = topAt(fu) + 2.4, h = hemAt(fu);
        return `<path d="M${P(fu - .2, t)}Q${P(fu - .9, (t + h) / 2)} ${P(fu - 1.3, h + .5)}L${P(fu + 1.2, h + .5)}Q${P(fu + .5, (t + h) / 2)} ${P(fu + .2, t)}Z" fill="${SHADE}"/>` +
          `<path d="M${P(fu + 2.3, t + 1.2)}Q${P(fu + 2.1, (t + h) / 2)} ${P(fu + 2.6, h - 1)}" fill="none" stroke="${LIGHT}" stroke-width="${(k * .7).toFixed(1)}" stroke-linecap="round"/>`;
      }).join("");
      const fringe = hem.filter((_, i) => i % 2 === 0 && i > 0).map(([u, v]) => `M${P(u, v + .1)}L${P(u - .12, v + 1.15)}`).join("");
      return `<path d="${fringe}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><path d="${fringe}" fill="none" stroke="${BAND}" stroke-width="1.1" stroke-linecap="round"/>` +
        `<defs><clipPath id="${NS}towelc"><path d="${body}"/></clipPath></defs><path d="${body}" fill="${TOWEL}"/>` +
        `<g clip-path="url(#${NS}towelc)">${folds}<path d="${band(3.3, 2.3)}" fill="${BAND}"/><path d="${band(2.95, 2.65)}" fill="${BAND2}"/><path d="${band(1.6, 1)}" fill="${BAND}"/></g>` +
        `<path d="${body}" fill="none" ${S(3)}/>`;
    }
    // 4. a bath in a big teacup: in it hops, bubbles and a gentle scrub, out again, a shake, a towel, fluffy fur
    function bath() {
      host.buzz("light"); settle(); busy = "bath";
      const cupBack = `<g class="${m("cupin")}"><ellipse cx="205" cy="302" rx="112" ry="20" fill="#94b6b2" ${S(3)}/><path d="M118,300 C150,292 260,292 292,300" fill="none" stroke="#b9d6d3" stroke-width="5" stroke-linecap="round"/></g>`;
      const bubbles = [[122, 298, 13], [154, 288, 10], [266, 292, 12], [292, 302, 9], [200, 284, 9], [238, 282, 11]].map(([x, y, r], i) =>
        `<g class="${m("bob")}" style="--dx:${i % 2 ? 6 : -6}px;animation-delay:${(i * .25).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="${r}" fill="#f5ecd6" ${S(2.2)}/><path d="M${x - r * .5},${y - r * .1} A${r * .5},${r * .5} 0 0 1 ${x - r * .05},${y - r * .5}" fill="none" stroke="#94b6b2" stroke-width="2" stroke-linecap="round"/></g>`).join("");
      const roses = [134, 205, 276].map((x, i) => { const y = 362 + (i === 1 ? 14 : 0); return `<circle cx="${x}" cy="${y}" r="11" fill="#c98478" ${S(2)}/><path d="M${x - 4},${y - 1} C${x - 2},${y - 6} ${x + 5},${y - 4} ${x + 3},${y + 2}" fill="none" stroke="#c98478" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + 10},${y + 4} C${x + 18},${y + 2} ${x + 20},${y + 8} ${x + 14},${y + 11} C${x + 12},${y + 8} ${x + 11},${y + 6} ${x + 10},${y + 4}Z" fill="#6e9a52" ${S(1.6)}/>`; }).join("");
      const cupFront = `<g class="${m("cupin")}"><path d="M306,320 C346,318 348,364 304,366" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M306,320 C346,318 348,364 304,366" fill="none" stroke="#f5ecd6" stroke-width="7" stroke-linecap="round"/>` +
        `<ellipse cx="205" cy="424" rx="138" ry="15" fill="#b9d6d3" ${S(3)}/>` +
        `<path d="M93,302 C93,390 145,420 205,420 C265,420 317,390 317,302 C290,316 120,316 93,302Z" fill="#f5ecd6" ${S(3)}/>` + roses +
        `<path d="M110,330 C114,370 140,396 170,404" fill="none" stroke="#e8f2ee" stroke-width="6" stroke-linecap="round"/><g>${bubbles}</g></g>`;
      $("back").innerHTML = cupBack; $("front").innerHTML = cupFront;
      if (snd) snd.hush(0, .35, { freq: 900, vol: .2 });
      later(reduced ? 150 : 600, () => {
        if (reduced) setCls($("ham"), `${NS}-inbath`); else replay($("ham"), `${NS}-hopin`);
        later(reduced ? 50 : 700, () => {
          setCls($("ham"), `${NS}-inbath`); st.happy = true; drawHam();
          if (snd) snd.hush(0, .45, { freq: 700, vol: .22 });
          const sp = mk(`<g transform="translate(176 268)"><g class="${m("scrub")}"><rect x="-24" y="-16" width="48" height="32" rx="12" fill="#d4a843" ${S(2.6)}/><circle cx="-8" cy="-3" r="4" fill="#b8902e"/><circle cx="9" cy="4" r="3.2" fill="#b8902e"/></g></g>`);
          $("front").appendChild(sp);
          if (!reduced) [0, 1, 2, 3].forEach((i) => later(i * 520, () => { if (snd) { snd.hush(0, .22, { freq: 2400, vol: .12 }); snd.tone(1400 + i * 120, .1, .08, { type: "sine", vol: .08, slide: 1900 }); } }));
          talk(["Bubbles!", "Scrub-a-dub!", "Ooh, warm!"], 1800);
          later(reduced ? 1600 : 2300, () => {
            sp.remove();
            if (!reduced) { replay($("ham"), `${NS}-hopout`); el.querySelectorAll(`.${NS}-cupin`).forEach((n) => n.setAttribute("class", `${NS}-m ${NS}-cupout`)); }
            later(reduced ? 0 : 700, () => {
              $("front").innerHTML = ""; $("back").innerHTML = ""; setCls($("ham"), "");
              // a shake-off, with drops flying
              replay($("pose"), `${NS}-shake`);
              if (snd) snd.hush(0, .7, { freq: 1500, vol: .14, q: 2 });
              // (picky 2026-12-28: a drop by the closed eye read as a tear) they start on the back and top, away from the face
              $("front").innerHTML = [[-90, -40], [-60, -86], [0, -104], [62, -84], [96, -38], [-110, 6], [112, 10]].filter(([dx]) => !reduced || dx < 50).map(([dx, dy]) =>
                `<g class="${m("fly")}" style="--dx:${dx}px;--dy:${dy}px"><path d="M${205 + dx * .3},${268 + dy * .35} c-6,9 -6,15 0,15 c6,0 6,-6 0,-15Z" fill="#94b6b2" ${S(2)}/></g>`).join("");
              later(reduced ? 700 : 950, () => {
                // the towel: it drops on, a little rub, then off again
                $("front").innerHTML = `<g class="${m("towel")}"><g class="${m("towelrub")}">${towel()}</g></g>`;
                if (snd) snd.hush(0, .5, { freq: 1100, vol: .12 });
                later(reduced ? 1000 : 2000, () => {
                  $("front").innerHTML = ""; st.fluffy = true; st.happy = true; drawHam();
                  replay($("pose"), `${NS}-puff`);
                  host.buzz("success");
                  talk(["So fluffy!", "Squeaky clean!", "Fresh as a daisy!"], 2400);
                  if (snd) snd.notes([[1046, 0, .5], [1318, .5, .5], [1568, 1, 1]], 180, { vol: .14 });
                  // then the fluff settles back down
                  later(2800, () => { st.fluffy = false; st.happy = false; st.settle = !reduced; drawHam(); busy = null; if (st.settle) later(950, () => { st.settle = false; drawHam(); }); });
                });
              });
            });
          });
        });
      });
    }
    // 5. dance: hops, a wiggle and a spin to a happy little tune. Sometimes, a surprise: a disco ball lowers on a
    // string and soft flat lights drift slowly over the walls (never flashing), and the tune goes on a little longer
    const TUNE = [[784, 0, 1], [988, 1, 1], [1175, 2, 1], [988, 3, 1], [1046, 4, 1.5], [880, 5.5, .5], [988, 6, 1], [784, 7, 1],
      [784, 8, 1], [988, 9, 1], [1175, 10, 1], [1318, 11, 1], [1175, 12, 1], [1046, 13, 1], [1568, 14, 2]];
    const BASS = [[196, 0, 2], [247, 2, 2], [262, 4, 2], [196, 6, 2], [196, 8, 2], [247, 10, 2], [294, 12, 2], [392, 14, 2]];
    function dance(force) {
      host.buzz("medium"); settle(); busy = "dance"; dances++;
      // the surprise: never the first dance; by the third at the latest; then now and then
      const surprise = force === true || (!discoSeen ? dances >= 3 || (dances === 2 && Math.random() < .5) : Math.random() < .35);
      st.happy = true; drawHam();
      replay($("pose"), `${NS}-dance`); replay($("wheel"), `${NS}-spin`);
      if (snd) { snd.notes(TUNE, 230, { vol: .16 }); snd.notes(BASS, 230, { type: "sine", vol: .2 }); }
      floaters([note(258, 226, "#8fb8d8"), note(150, 210, "#e0b0a4"), note(276, 180, "#a3b58e"), note(130, 170, "#d4a843")], 700, reduced ? 3600 : 1900);
      let len = 4300;
      if (surprise) {
        discoSeen = true; len = 7000;
        const facets = [];
        for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) facets.push(`<rect x="${-26 + c * 10.6}" y="${-26 + r * 10.6}" width="9.4" height="9.4" rx="2" fill="${["#b9d6d3", "#e0b0a4", "#efe0b0", "#cdd5b6", "#c9b3c4"][(r * 2 + c) % 5]}"/>`);
        $("disco").innerHTML = `<defs><clipPath id="${NS}ballc"><circle r="27"/></clipPath></defs><g class="${m("ballin")}"><g class="${m("sway")}"><path d="M205,-270 V56" ${S(2.6)}/>` +
          `<rect x="197" y="52" width="16" height="9" rx="2" fill="#c9a050" ${S(2.2)}/><g transform="translate(205 90)"><circle r="30" fill="#e6e2d6"/><g clip-path="url(#${NS}ballc)">${facets.join("")}</g><circle r="30" fill="none" ${S(3)}/>` +
          `<path d="M-15,-17 A22,22 0 0 1 3,-24" fill="none" stroke="#f5ecd6" stroke-width="4.5" stroke-linecap="round"/></g></g></g>`;
        if (snd) { snd.tone(2093, 0, .25, { type: "sine", vol: .12 }); snd.tone(2637, .15, .3, { type: "sine", vol: .1 }); }
        // the lights: big flat soft diamonds on the wall, drifting slowly (left out with less motion)
        if (!reduced) later(900, () => {
          $("lights").innerHTML = `<g class="${NS}-fadein">` + [[40, 60], [118, 150], [176, 36], [262, 140], [300, 40], [52, 232], [156, 272], [244, 226], [196, 196], [36, 150]].map(([x, y], i) =>
            `<g class="${NS}-m ${NS}-drift" style="--dx:${(i % 2 ? 1 : -1) * (30 + (i * 7) % 30)}px;--dy:${(i % 3 - 1) * 22}px;--t:${5 + (i % 4)}s"><path d="M${x},${y - 14} L${x + 12},${y} L${x},${y + 14} L${x - 12},${y}Z" fill="${["#e0b0a4", "#b9d6d3", "#efe0b0", "#cdd5b6", "#c9b3c4"][i % 5]}"/></g>`).join("") + `</g>`;
        });
        later(4300, () => { replay($("pose"), `${NS}-dance`); replay($("wheel"), `${NS}-spin`);
          if (snd) { snd.notes([[1175, 0, 1], [1318, 1, 1], [1568, 2, 1], [1318, 3, 1], [1760, 4, 1], [1568, 5, 1], [2093, 6, 2]], 230, { vol: .14 }); snd.notes([[262, 0, 2], [330, 2, 2], [392, 4, 2], [523, 6, 2]], 230, { type: "sine", vol: .18 }); } });
        later(len - 200, () => { $("lights").innerHTML = ""; const b = $("disco").querySelector(`.${NS}-ballin`); if (b) b.setAttribute("class", `${NS}-m ${NS}-ballout`); });
      }
      later(len + (surprise && !reduced ? 700 : 0), () => {
        $("disco").innerHTML = ""; setCls($("wheel"), "");
        think(note(-8, 0, "#8fb8d8"), 1800);
        talk(surprise ? ["Disco time!", "Did you see that?!", "Groovy!"] : ["Ta-da!", "Wheee!", "One more?", "I've got moves!"]);
        later(1800, () => { st.happy = false; drawHam(); busy = null; });
      });
    }

    // ---------- the buttons, and the tray above them for snacks and the bow ----------
    let trayOf = null;
    function showTray(kind) {
      trayOf = kind; tray.hidden = !kind;
      el.querySelectorAll("[data-do]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-do") === kind));
      if (kind === "snack") tray.innerHTML = SNACKS.map((s) => `<button type="button" data-snack="${s.id}"><svg viewBox="-20 -20 40 40" aria-hidden="true">${snack(s.id)}</svg>${s.name}</button>`).join("");
      else if (kind === "bow") {
        const b = bowOf(), c = colourOf(b.col);
        tray.innerHTML = STYLES.map((s) => `<button type="button" data-style="${s.id}" class="${s.id === b.bow ? "on" : ""}" aria-pressed="${s.id === b.bow}"><svg viewBox="-10 -10 20 20" aria-hidden="true">` +
          (s.id === "none" ? `<path d="M-5,-5 L5,5 M5,-5 L-5,5" fill="none" stroke="#bdb09a" stroke-width="2.4" stroke-linecap="round"/>` : `<g transform="scale(1.25)">${bowShape(s.id, c, 1.3)}</g>`) + `</svg>${s.name}</button>`).join("") +
          `<span class="${NS}-gap" aria-hidden="true"></span>` +
          COLOURS.map((x) => `<button type="button" class="${NS}-sw${x.id === b.col ? " on" : ""}" data-col="${x.id}" aria-label="${x.name}" aria-pressed="${x.id === b.col}"><span style="background:${x.c}"></span></button>`).join("");
      } else tray.innerHTML = "";
    }
    el.querySelector(`.${NS}-bar`).addEventListener("click", (e) => {
      const b = e.target.closest("[data-do]"); if (!b) return; const d = b.getAttribute("data-do");
      if (d === "snack" || d === "bow") { showTray(trayOf === d ? null : d); return; }
      showTray(null);
      ({ pet, bath, dance })[d]();
    });
    tray.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.snack) feed(b.dataset.snack);
      else if (b.dataset.style) setBow(b.dataset.style, null);
      else if (b.dataset.col) setBow(null, b.dataset.col);
    });
    // stroking or tapping the hamster itself pets it
    let stroke = 0;
    const svg = el.querySelector(`.${NS}-stage svg`);
    svg.addEventListener("click", (e) => { if (e.target.closest(`#${NS}ham`) && !busy) pet(); });
    svg.addEventListener("pointermove", (e) => { if (e.buttons && e.target.closest(`#${NS}ham`) && !busy && (stroke += Math.abs(e.movementX) + Math.abs(e.movementY)) > 60) { stroke = 0; pet(); } });
    $("ham").style.cursor = "pointer";
    // the picture fills the space between the top bar and the buttons (the base's fit: taller on an upright phone)
    host.fit(el.querySelector(`.${NS}-stage`), svg, { w: 390, h: 470, maxH: 720 });
    drawHam();
    later(500, () => talk([`Hi! It's me, ${name}!`, "You came to visit!", "Squeak squeak! Hello!"]));
    // for the test pictures only: window.COTTAGE2_HAMSTER.now.dance(true) shows the surprise
    window.COTTAGE2_HAMSTER.now = { pet, feed, setBow, bath, dance, settle };
    return () => { timers.forEach(clearTimeout); timers = []; };
  }

  // the refined room's activity: open(host) with the hamster picked in the room (its slot "hamster"), the bow saved in
  // the hidden slots "hambow" and "hambowc" (cottage2 lists them as in room-cottage.js)
  window.COTTAGE2_HAMSTER = function (host) {
    const fallback = { id: "golden", name: "Crumbs", k: 6 };
    const safe = (id) => { try { return host.pick(id); } catch (e) { return null; } };
    const h = Object.assign({}, host, { pick: (id) => safe(id) || (id === "hamster" ? fallback : id === "hambow" ? { id: "none" } : id === "hambowc" ? { id: "rose" } : null) });
    return open(h, h.pick("hamster") || fallback);
  };
  Object.assign(window.COTTAGE2_HAMSTER, { hamsterArt, bowArt, snack, COLOURS, STYLES, SNACKS });
})();
