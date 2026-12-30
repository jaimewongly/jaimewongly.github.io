// Dress-Up Closet: NEW OUTFIT SHAPES, candidates only (2026-12-29). Not loaded by the closet: only the review sheet
// dress-up/tools/shapes.html loads it, after cast.js and closet.js. Each shape is drawn in the closet's real format
// (window.OUTFITS[key], plus key + "-skirt" for the layer that reaches past the body), so a picked shape moves into
// closet.js's outfit block as it is, with its colour list in OUTFIT_SHARED and its ids in ORDER.
// How garments fit the house body: docs/playbooks/clothes.md.
// Tokens: @n1@ the cloth, @n2@ its shade (cuffs, bands, pockets), @t1@ the under layer (tee, dress), @t2@ its shade.
(function () {
  const O = "#7a4e32";
  // the house body (feet lobes at the bottom), its two arms, as cast.js draws them (200-wide box, body on x = 100)
  const BODY = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
  const ARMS = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
  const SEAM = `<path d="M84,159 L60,190 M116,159 L140,190" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;
  const mir = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${+(200 - x).toFixed(2)},${y}`);   // left to right
  let N = 0; const uid = (s) => "cs" + s + (++N);
  // a sleeve: a band of colour on the arm from the shoulder to a cuff line [x1,y1,x2,y2] across the arm (left arm;
  // the right is mirrored). cuffBand adds a ribbed band of @n2@ that wide just above the cuff.
  const SHORT = [36, 163, 65, 197], LONG = [33, 180, 62, 205];
  function sleeves(c, cuff, band) {
    const [x1, y1, x2, y2] = cuff, id = uid("a");
    const zone = (k) => { const ux = (x2 - x1), uy = (y2 - y1), L = Math.hypot(ux, uy), nx = uy / L, ny = -ux / L;   // toward the shoulder
      const a = [x1 + nx * k, y1 + ny * k], b = [x2 + nx * k, y2 + ny * k];
      return `M${(a[0] - ux * .3).toFixed(1)},${(a[1] - uy * .3).toFixed(1)} L${(b[0] + ux * .3).toFixed(1)},${(b[1] + uy * .3).toFixed(1)} L120,150 L80,108 Z`; };
    const line = (k) => { const ux = (x2 - x1), uy = (y2 - y1), L = Math.hypot(ux, uy), nx = uy / L * k, ny = -ux / L * k;
      return `M${(x1 + nx - ux * .3).toFixed(1)},${(y1 + ny - uy * .3).toFixed(1)} L${(x2 + nx + ux * .3).toFixed(1)},${(y2 + ny + uy * .3).toFixed(1)}`; };
    const Z = zone(0), B = band ? zone(band) : "";
    return `<defs><clipPath id="${id}"><path d="${ARMS}"/></clipPath></defs><g clip-path="url(#${id})">` +
      `<path d="${Z} ${mir(Z)}" fill="${c}"/>` + (band ? `<path d="${Z} ${mir(Z)}" fill="@n2@"/><path d="${B} ${mir(B)}" fill="${c}"/>` +
        `<path d="${line(band)} ${mir(line(band))}" stroke="${O}" stroke-width="2.6"/>` : "") +
      `<path d="${line(0)} ${mir(line(0))}" stroke="${O}" stroke-width="4"/></g>` + SEAM;
  }
  const inBody = (inner) => { const id = uid("b"); return `<defs><clipPath id="${id}"><path d="${BODY}"/></clipPath></defs><g clip-path="url(#${id})">${inner}</g>`; };
  // the arms hang in front of a skirt: their shape is cut out of it, and their outline drawn again where they cross it
  const offArms = (inner) => { const id = uid("m"); return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="100" width="220" height="160"><rect x="-10" y="100" width="220" height="160" fill="#fff"/><path d="${ARMS}" fill="#000"/></mask></defs><g mask="url(#${id})">${inner}</g>`; };
  const armLine = (region) => { const id = uid("l"); return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="100" width="220" height="160"><path d="${region}" fill="#fff"/><path d="${ARMS}" fill="#000"/></mask></defs>` +
    `<path d="${ARMS}" fill="none" stroke="${O}" stroke-width="10" stroke-linejoin="round" mask="url(#${id})"/>`; };
  // a garment's outline, left out where it runs along the body's own edge (two lines there make a dark crease)
  const edge = (d, w) => { const id = uid("x"); return `<defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="220" height="280"><rect x="-10" y="-10" width="220" height="280" fill="#fff"/><path d="${BODY}" fill="none" stroke="#000" stroke-width="5"/></mask></defs>` +
    `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w || 3.4}" stroke-linejoin="round" stroke-linecap="round" mask="url(#${id})"/>`; };
  // a skirt that flares past the body, arms in front: fill, outline (not along the body), the arms' outline over it
  const skirt = (d, fill, extra) => offArms(`<path d="${d}" fill="${fill}"/>${extra || ""}` + edge(d.replace(/^M([\d.]+),([\d.]+) H([\d.]+) (.*) Z$/, "M$3,$2 $4 L$1,$2"))) + armLine(d);
  const tee = (c) => sleeves(c, SHORT) + inBody(`<rect x="40" y="150" width="120" height="60" fill="${c}"/>`);
  const OUT = window.OUTFITS = window.OUTFITS || {};


  // 1 to 3 (the pinafore over a tee, the puff-sleeve smock dress and the cardigan over a sundress) went into the
  // closet on 2026-12-29: Jaime picked them. Their drawings are in closet.js's outfit block now.

  // 4. Wrap dress: an open V neck where one front crosses over the other, short fitted sleeves, a small bow at the
  // waist on one side, and a flared skirt whose wrapped edge curves down from the bow to the hem.
  OUT["cand-wrap"] = sleeves("@n1@", SHORT) + inBody(`<path d="M40,150 H70 L84.6,186 L126,150 H160 V212 H40 Z" fill="@n1@"/>` +
    `<path d="M70,150 L84.6,186 M126,150 L80,190" fill="none" stroke="${O}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`);
  const WR = "M58,190 H142 L152,221 C120,228 80,228 48,221 Z";
  const bow = `<g transform="translate(78 190) scale(1.3)"><path d="M0,0 L-6,10 L-1,11 Z M0,0 L5,10 L9,8 Z" fill="@n1@" stroke="${O}" stroke-width="1.85" stroke-linejoin="round"/>` +
    `<path d="M0,0 C-4,-6 -12,-6 -12,0 C-12,6 -4,6 0,0 Z M0,0 C4,-6 12,-6 12,0 C12,6 4,6 0,0 Z" fill="@n1@" stroke="${O}" stroke-width="1.85" stroke-linejoin="round"/><circle r="3" fill="@n1@" stroke="${O}" stroke-width="1.7"/></g>`;
  OUT["cand-wrap-skirt"] = skirt(WR, "@n1@", `<path d="M80,192 C78,203 72,214 64,226" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/>`) +
    `<path d="M58.5,190 H141.5" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` + bow;

  // 5. Hoodie: long sleeves and a hem with ribbed bands, a front pocket you can put both paws in, two drawstrings
  // that come out at the neck, and the hood lying down behind the head, a soft roll showing on each shoulder.
  OUT["cand-hoodie"] = sleeves("@n1@", LONG, 6) + inBody(`<rect x="40" y="150" width="120" height="56" fill="@n1@"/><path d="M40,205 H160 V213 C130,219 70,219 40,213 Z" fill="@n2@"/>` +
    `<path d="M40,205 H160 M40,213 C70,219 130,219 160,213" fill="none" stroke="${O}" stroke-width="3"/>` +
    `<path d="M80,186 H120 C121,193 124,199 129,204 H71 C76,199 79,193 80,186 Z" fill="@n1@" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M93,163 V182 M107,163 V182" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M93,163 V182 M107,163 V182" stroke="@t1@" stroke-width="2" stroke-linecap="round"/>`);
  const HOOD = "M84,150 C70,147 52,149 46,158 C42,165 47,170 56,169 C66,168 76,164 84,160 Z";
  OUT["cand-hoodie-skirt"] = `<path d="${HOOD} ${mir(HOOD)}" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
    `<path d="M50,160 C55,156 66,155 76,157 ${mir("M50,160 C55,156 66,155 76,157")}" fill="none" stroke="@n2@" stroke-width="3" stroke-linecap="round"/>`;

  // 6. Swing coat: long sleeves with cuffs, two lapels lying on the shoulders, a trapeze coat that widens from under
  // the arms to well past the body at its hem (above the feet), one centre row of three big buttons, two round
  // patch pockets.
  OUT["cand-swingcoat"] = sleeves("@n1@", LONG, 5) + inBody(`<rect x="40" y="150" width="120" height="70" fill="@n1@"/>`);
  const RC = "M60,186 H140 L161,221 C120,228 80,228 39,221 Z";
  const LAPEL = "M90,158 L68,161 C70,169 79,177 92,183 L99,171 Z";
  const patch = (x) => `<path d="M${x},204 H${x + 15} V211 C${x + 15},214.5 ${x + 12.5},217 ${x + 9},217 H${x + 6} C${x + 2.5},217 ${x},214.5 ${x},211 Z" fill="@n1@" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
  OUT["cand-swingcoat-skirt"] = skirt(RC, "@n1@", patch(62) + patch(123)) +
    `<path d="M100,164 V226" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` + [174, 189, 204].map((y) => `<circle cx="104.5" cy="${y + 4}" r="4.2" fill="@n2@" stroke="${O}" stroke-width="2.2"/>`).join("") +
    `<path d="${LAPEL} ${mir(LAPEL)}" fill="@n2@" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;

  // (a poncho was tried and dropped after three rounds: with the arms under it, it kept reading as a cape, a bib or
  // a napkin laid over the body, and a neck band is hidden by the head)

  // 7 to 10 (the boys' outfits) went into the closet on 2026-12-29: Jaime picked all four. Their drawings, with the
  // trousers helper, are in closet.js's outfit block now.

  // the candidates, as OUTFIT_SHARED rows would list them, numbered as Jaime saw them: one soft colour (sage) and
  // cream for an under layer
  const C = { n1: "#a9c99a", n2: "#8fb37f", t1: "#fff4dc", t2: "#f0dfbf" };
  window.OUTFIT_CANDIDATES = [
    [4, "cand-wrap", "Wrap dress"], [5, "cand-hoodie", "Hoodie"], [6, "cand-swingcoat", "Swing coat"],
  ].map(([n, id, label]) => ({ n, id, label, outfit: id, nc: C }));
  // (2026-12-29, round 4) COLOUR candidates for the live shapes, shown on the review sheet only (shapes.html?recolour=1):
  // Jaime: "try a couple recolors to replace where we have rose, lilac, and burgundy ... also maybe the berry color"
  // (the burgundy varsity stays). Two options (A, B) for each colourway they'd replace, then near-monochrome utility
  // sets ("a little closer to a monochrome look") and braces with a white shirt (warm off-white, never #fff). Nothing
  // here is live; a pick moves into closet.js's OUTFIT_SHARED in place of the colourway it replaces.
  const CR = "#fff4dc";
  const pin = (n1, n2, t1) => ({ outfit: "pinafore", nc: { n1, n2, t1 } });
  const smock = (n1) => ({ outfit: "smock", nc: { n1 } });
  const cardi = (n1, n2, t1) => ({ outfit: "cardigan", nc: { n1, n2, t1, t2: CR } });
  const os = (n1, n2, p1, p2) => ({ outfit: "overshirt", nc: { n1, n2, t1: CR, p1, p2 } });
  const uv = (n1, n2, t1, p1, p2) => ({ outfit: "utility", nc: { n1, n2, t1, p1, p2 } });
  const br = (n1, n2, t1, t3, p1, p2, t2) => ({ outfit: "braces", nc: { n1, n2, t1, t2: t2 || CR, t3, p1, p2 } });
  const WH = "#fbf6ec", WHC = "#e3d8c4", WHB = "#d8c9ae";   // the white shirt, its rolled cuff, its buttons
  window.COLOUR_CANDIDATES = [
    // [replaces, option, label, look]; round 2 after both reviewers (anything under 8 recoloured)
    ["pin-rose", "A", "Pinafore, teal, cream tee", pin("#3f8f88", "#2f7470", CR)],
    ["pin-rose", "B", "Pinafore, seafoam, cream tee", pin("#6fbfae", "#56a493", CR)],
    ["pin-berry", "A", "Pinafore, brick, cream tee", pin("#a8432f", "#8c3524", CR)],
    ["pin-berry", "B", "Pinafore, forest, cream tee", pin("#6f9f6a", "#567f52", CR)],
    ["smock-rose", "A", "Smock dress, teal", smock("#4f9c95")],
    ["smock-rose", "B", "Smock dress, ochre", smock("#b07a1f")],
    ["smock-lilac", "A", "Smock dress, denim", smock("#4f6f9c")],
    ["smock-lilac", "B", "Smock dress, forest", smock("#4f7a4a")],
    ["cardi-mustard", "A", "Cardigan, ochre, sage sundress", cardi("#c48a22", "#a8731a", "#a9c99a")],
    ["cardi-mustard", "B", "Cardigan, ochre, denim sundress", cardi("#c48a22", "#a8731a", "#6f9fd8")],
    ["cardi-rose", "A", "Cardigan, teal, oat sundress", cardi("#3f8f88", "#2f7470", "#d9c49a")],
    ["cardi-rose", "B", "Cardigan, forest, sky sundress", cardi("#6f9f6a", "#5a8756", "#bcd6e6")],
    ["os-berry", "A", "Overshirt, ochre, indigo jeans", os("#b07a1f", "#946516", "#3f5d99", "#344e82")],
    ["os-berry", "B", "Overshirt, denim, olive jeans", os("#4f6f9c", "#3f5c85", "#7f8466", "#666b4f")],
    ["os-teal", "A", "Overshirt, teal, olive jeans", os("#6fb3a8", "#579a8f", "#7f8466", "#666b4f")],
    ["os-teal", "B", "Overshirt, olive-khaki, slate jeans", os("#7a7a3a", "#64642e", "#4f5f78", "#3f4c62")],
    // the plum overshirt is purple too (the second reviewer's flag), so two options for it as well
    ["os-plum", "A", "Overshirt, warm stone, indigo jeans", os("#8f8270", "#7a6e5e", "#3f5d99", "#344e82")],
    ["os-plum", "B", "Overshirt, rust, olive jeans", os("#a5532e", "#8a4426", "#7f8466", "#666b4f")],
    ["br-burgundy", "A", "Braces, dark ochre, sky shirt, olive trousers", br("#b07a1e", "#946516", "#bcdaf2", "#9cc3e6", "#7f8466", "#666b4f")],
    ["br-burgundy", "B", "Braces, deep navy, sky shirt, olive trousers", br("#2f3a5c", "#252e4a", "#bcdaf2", "#9cc3e6", "#7f8466", "#666b4f")],
    ["br-teal", "A", "Braces, teal, oat shirt, slate trousers", br("#5f8f8c", "#47716e", "#dcc89c", "#c6b083", "#4f6390", "#3e4f78")],
    ["br-teal", "B", "Braces, teal, pale teal shirt, slate trousers", br("#5f8f8c", "#47716e", "#d6ebe6", "#b9d9d1", "#4f6390", "#3e4f78")],
    // the utility vest, near-monochrome: one family for the vest, the tee a pale tint of it, the cargos its dark
    ["uv-mono", "1", "Utility vest, olive, pale olive tee, olive-grey cargos", uv("#8d8f55", "#77793f", "#d9dcb8", "#6a6d52", "#55583f")],
    ["uv-mono", "2", "Utility vest, charcoal, stone tee, slate cargos", uv("#6b7380", "#596170", "#dcd6cc", "#3a4250", "#2e3540")],
    ["uv-mono", "3", "Utility vest, teal, pale teal tee, deep teal cargos", uv("#3f7f7a", "#336a66", "#d6ebe6", "#2f5552", "#244442")],
    ["uv-mono", "4", "Utility vest, navy, pale blue tee, denim-slate cargos", uv("#4f6390", "#3e4f78", "#d3deee", "#5d7090", "#4a5b78")],
    ["uv-mono", "5", "Utility vest, forest, pale sage tee, deep olive cargos", uv("#5a8756", "#4a7046", "#d8e6cb", "#5e6b4a", "#4b563a")],
    ["uv-mono", "6", "Utility vest, taupe, cream tee, dark taupe cargos", uv("#7a7066", "#665d54", CR, "#5e554a", "#4b443a")],
    // braces with a white shirt (warm off-white; the rolled cuff and buttons a shade darker so it reads on pale friends)
    ["br-white", "1", "Braces, denim blue, white shirt, charcoal trousers", br("#4f6f9c", "#3f5c85", WH, WHC, "#3a3f4a", "#2e323b", WHB)],
    ["br-white", "2", "Braces, red, white shirt, olive trousers", br("#d9655e", "#c04f49", WH, WHC, "#5d6b3a", "#4b5730", WHB)],
    ["br-white", "3", "Braces, forest, white shirt, olive trousers", br("#2f4a2c", "#243a22", WH, WHC, "#7f8466", "#666b4f", WHB)],
    ["br-white", "4", "Braces, dark ochre, white shirt, charcoal trousers", br("#b07a1e", "#946516", WH, WHC, "#2e3440", "#232831", WHB)],
  ].map(([replaces, opt, label, o]) => ({ id: `rc-${replaces}-${opt}`, replaces, opt, label, outfit: o.outfit, nc: o.nc }));
})();
