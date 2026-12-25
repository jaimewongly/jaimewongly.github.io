/* Leelee, the panda: host of Comfy Clues. Her look is final in Dim Sums (kakuro/js/leelee.js); this copy keeps
   it exactly and only swaps what she holds: a book or a pencil, never dim sum (Jaime, 2026-12-21).
   Drawn on the shared house body (js/mascots.js, Mabel's body), following house-style.md.
   LEELEE.svg(look, pose, opt) -> <svg> string. look: "a", pose: "idle" | "tada", opt.hold: "book" | "pencil" | "none". */
window.LEELEE = (function () {
  "use strict";
  const O = "#7a4e32", SW = 5;
  const FUR = "#fffdf8", DARK = "#5e5359", BELLY = "#fbe7cf", MUZ = "#fff6ea";
  const HEAD = "M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z";
  const ARM_R = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  const ARM_L = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(1)},${y}`);
  const EAR = "M36,78 C24,66 28,42 50,40 C66,38 78,50 74,66 Z";
  const S = (f, w = 4) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

  // the dark ears (the builder fills ears with the fur colour, so they're painted dark outside the head)
  const earsDark = `<defs><clipPath id="llx"><path d="M-60,-60 H260 V320 H-60 Z ${HEAD}" clip-rule="evenodd"/></clipPath></defs>` +
    `<g clip-path="url(#llx)" fill="${DARK}"><path d="${EAR}"/><path d="${mir(EAR)}"/></g>`;
  // eye patches: big, tall soft drops that tilt down and out (Jaime picked these over brows, 2026-12-21)
  const patch = () => `<ellipse cx="77" cy="111" rx="20" ry="25.5" fill="${DARK}" transform="rotate(22 77 111)"/><ellipse cx="123" cy="111" rx="20" ry="25.5" fill="${DARK}" transform="rotate(-22 123 111)"/>`;
  const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const FEET = "M50,222 C58,214 92,214 100,226 L100,250 L50,250 Z M150,222 C142,214 108,214 100,226 L100,250 L150,250 Z";
  const face = (o) => {
    const eye = (x) => `<ellipse cx="${x}" cy="112" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="${x}" cy="112" rx="5.33" ry="10.4" fill="${O}"/><circle cx="${x + 1.82}" cy="107.3" r="1.71" fill="#fff"/>`;
    return eye(78) + eye(122) +
      `<ellipse cx="54" cy="140" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="146" cy="140" rx="11" ry="6.5" fill="#ffb0c0"/>` +
      `<path d="M93,128 Q100,124 107,128 Q105,134 100,135 Q95,134 93,128 Z" fill="${DARK}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>` +
      (o.open ? `<path d="M90,140 Q100,153 110,140 Z" fill="#e8687f" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>`
        : `<path d="M91,140 Q95.5,145 100,140 Q104.5,145 109,140" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`);
  };
  // dark arms and the shoulder band, then the belly on top again
  const marks = (up, belly = true) => {
    const tf = up ? ` transform="rotate(80 64 182)"` : "";
    const band = `<path d="M40,150 H160 V172 Q100,184 40,172 Z" fill="${DARK}"/>`;
    // raised: the arm tucks behind her body (body redrawn on top with its own outline), so no black spills onto her front
    return band + `<path d="${ARM_R}" fill="${DARK}"/><path d="${ARM_L}" fill="${DARK}"${tf}/>` +
      (up ? `<path d="${BODY}" fill="${FUR}" stroke="${O}" stroke-width="5" stroke-linejoin="round"/><path d="${FEET}" fill="${DARK}"/>` +
        `<clipPath id="llb"><path d="${BODY}"/></clipPath><g clip-path="url(#llb)">${band}<path d="${ARM_R}" fill="${DARK}"/></g>` : "") +
      (belly ? `<ellipse cx="100" cy="199" rx="23" ry="21" fill="${BELLY}"/>` : "") +
""
  };

  // what she holds in her right paw: a teal book with a mustard band, or a pencil tipped outwards at 22.5 degrees.
  // No second paw is drawn: the item is clipped away where her own paw is, so her paw shows in front of it.
  let hid = 0;
  const inPaw = (art) => { const c = "llhold" + (++hid);
    return `<defs><clipPath id="${c}"><path clip-rule="evenodd" d="M-60,-60 H260 V320 H-60 Z M160,190 a15.5,13.5 0 1 0 0.1,0 Z"/></clipPath></defs><g clip-path="url(#${c})">${art}</g>`; };
  const COVER = `x="-17" y="-25" width="34" height="44" rx="4"`;
  // the cover's fill, then the band and spine inside it, then the cover's outline on top (bands never cross outlines)
  const BOOK = inPaw(`<g transform="translate(172 184) rotate(12)">` +
    `<path d="M-8 -30 V-20 L-5 -23 L-2 -20 V-30" fill="#e0715c" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>` +
    `<rect ${COVER} fill="#3f7f7b"/><rect x="-16" y="-13" width="28" height="9" fill="#f2c66d"/><path d="M-16 -13 H12 M-16 -4 H12" stroke="${O}" stroke-width="2.2"/>` +
    `<path d="M13 -24 V18" stroke="#fbf3e2" stroke-width="5"/><path d="M10.5 -24 V18" stroke="${O}" stroke-width="2"/>` +
    `<rect ${COVER} fill="none" stroke="${O}" stroke-width="4" stroke-linejoin="round"/></g>`);
  // the pencil sits fully on top of her arm and paw, tipped outwards at 22.5 degrees (Jaime, 2026-12-21)
  // (wrapped in .ll-pencil so the play page can wiggle it while she scribbles; the drawing is unchanged)
  const PENCIL = (`<g class="ll-pencil"><g transform="translate(160 206) rotate(22.5)">` +
    `<rect x="-6" y="-62" width="12" height="58" fill="#f2c66d"/><path d="M0 -61 V-5" stroke="#e5ac45" stroke-width="2.4"/>` +
    `<rect x="-6" y="-62" width="12" height="58" rx="2" fill="none" stroke="${O}" stroke-width="3.6"/>` +
    `<path d="M-6 -62 L0 -78 L6 -62 Z" ${S("#f4dfc4", 3.4)}/><path d="M-2.2 -72.5 L0 -78 L2.2 -72.5 Z" fill="${O}"/>` +
    `<rect x="-6" y="-2" width="12" height="9" rx="3" ${S("#e39a6a", 3.4)}/><rect x="-6" y="-8" width="12" height="7" fill="#c9c2b8" stroke="${O}" stroke-width="3"/></g></g>`);

  // the final look (Jaime picked draft A, 2026-12-21): a plain plush with a mustard ribbon bow
  const LOOKS = {
    // A: just a plush, with a big mustard ribbon bow at her neck
    a: {
      neck: `<g transform="translate(100 174) scale(.9)"><path ${S("#f5bf4f")} d="M-2 0 C-12 -12 -30 -10 -28 0 C-30 10 -12 12 -2 0 Z M2 0 C12 -12 30 -10 28 0 C30 10 12 12 2 0 Z"/>` +
        `<path ${S("#f5bf4f")} d="M-4 3 L-12 20 L-5 18 L-2 4 Z M4 3 L12 20 L5 18 L2 4 Z"/><rect ${S("#f5bf4f")} x="-6.5" y="-6.5" width="13" height="13" rx="4"/></g>`,
      body: (up) => marks(up),
      item: (opt) => opt.hold === "none" ? "" : opt.hold === "pencil" ? PENCIL : BOOK,
    },
  };

  function spec(look, up) {
    const L = LOOKS[look] || LOOKS.a;
    return {
      fur: FUR, ears: [EAR, mir(EAR)], brow: [22, 92],
      earIn: earsDark,
      headPatch: patch() + `<ellipse cx="100" cy="136" rx="22" ry="15" fill="${MUZ}"/>`,
      face, paws: DARK, feet: DARK,
      body: L.body(up), neck: L.neck || "", fullChin: !!L.fullChin, hat: L.hat || "", item: L.item,
    };
  }
  return {
    looks: ["a"],
    svg(look = "a", pose = "idle", opt = {}) { return window.MASCOTS.build(spec(look, pose === "tada"), pose, opt); },
  };
})();
