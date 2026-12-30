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


  // 1. Pinafore over a tee: a wide square bib on wide straps (no buttons, so it isn't the overalls), joined to an
  // A-line skirt that flares well past the body, with two pressed pleats and one pocket.
  OUT["cand-pinafore"] = tee("@t1@") + inBody(
    `<path d="M80,180 L77,156 M120,180 L123,156" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M80,180 L77,156 M120,180 L123,156" stroke="@n1@" stroke-width="8.4" stroke-linecap="round"/>` +
    `<path d="M72,200 V180 C72,177.5 73.5,176 76,176 H124 C126.5,176 128,177.5 128,180 V200 Z" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>`);
  const PIN = "M57.5,196 H142.5 L155,220 C120,227 80,227 45,220 Z";
  OUT["cand-pinafore-skirt"] = skirt(PIN, "@n1@", `<path d="M80,203 L75,224 M120,203 L125,224" stroke="${O}" stroke-width="2.8" stroke-linecap="round"/>` +
    `<path d="M93,202 H107 V208 C107,211 105,213 102,213 H98 C95,213 93,211 93,208 Z" fill="@n2@" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`) +
    `<path d="M58,196 H142" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`;

  // 2. Puff-sleeve smock dress: round puffs sitting on the shoulder joints with gathered cuffs, a high (empire) waist
  // seam just under the arms with gathers below it, and a full skirt that swings out past the body.
  OUT["cand-smock"] = inBody(`<rect x="40" y="150" width="120" height="62" fill="@n1@"/>`);
  const SMK = "M60,186 H140 L156,221 C120,229 80,229 44,221 Z";
  const PUFF = "M83,162 C75,157 61,159 53,166 C45,173 45,183 51,188 C58,192 66,191 72,186 C77,180 80,172 83,162 Z";
  const ticks = [72, 83, 93, 100, 107, 117, 128].map((x) => `M${x},190 v4`).join(" ");
  const puffs = `<path d="${PUFF} ${mir(PUFF)}" fill="@n1@" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
    `<path d="M50,184 C57,189 65,189 72,183 ${mir("M50,184 C57,189 65,189 72,183")}" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M62,165 C59,170 58,176 59,182 M71,163 C69,168 68,174 69,180 ${mir("M62,165 C59,170 58,176 59,182 M71,163 C69,168 68,174 69,180")}" fill="none" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
  OUT["cand-smock-skirt"] = offArms(`<path d="${SMK}" fill="@n1@"/><path d="${ticks}" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>` +
    edge("M140,186 L156,221 C120,229 80,229 44,221 L60,186")) + armLine(SMK) +
    `<path d="M60,186 C80,188.5 120,188.5 140,186" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/>` + puffs;

  // (a tiered skirt and tee was tried and dropped: at phone size its tier seams read as stripes, gather ticks as a
  // ruler and wavy seams as ric-rac; the arms hide the step at the skirt's sides)

  // 3. Cardigan over a sundress: long sleeves with ribbed cuffs, open down the front over the dress's bodice, three
  // buttons on its edge and a ribbed hem at the hips; the dress's skirt shows below it.
  OUT["cand-cardigan"] = sleeves("@n1@", LONG, 6) + inBody(`<rect x="78" y="180" width="44" height="40" fill="@t1@"/>`);   // the dress shows only between the fronts
  const SD = (OUT["sundress-skirt"] || "").split("@n1@").join("@t1@").split("@n2@").join("@t2@");
  const CL = "M40,150 H92 L81,205 H40 Z", CR = "M160,150 H108 L119,205 H160 Z";
  OUT["cand-cardigan-skirt"] = SD + `<path d="M80,180 H120" stroke="${O}" stroke-width="3"/>` + offArms(inBody(`<path d="${CL} ${CR}" fill="@n1@"/><path d="M40,199 H81.8 M118.2,199 H160" stroke="${O}" stroke-width="2.6"/>` +
    `<path d="M92,150 L81,205 H40 M108,150 L119,205 H160" fill="none" stroke="${O}" stroke-width="3.4" stroke-linejoin="round"/>` +
    [172, 182, 192].map((y) => `<circle cx="${(92 - (y - 150) * 11 / 55 - 5).toFixed(1)}" cy="${y}" r="3" fill="@t1@" stroke="${O}" stroke-width="1.8"/>`).join(""))) + SEAM;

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

  // the candidates, as OUTFIT_SHARED rows would list them: one soft colour (sage) and cream for an under layer
  const C = { n1: "#a9c99a", n2: "#8fb37f", t1: "#fff4dc", t2: "#f0dfbf" };
  window.OUTFIT_CANDIDATES = [
    ["cand-pinafore", "Pinafore over a tee"], ["cand-smock", "Puff-sleeve smock dress"],
    ["cand-cardigan", "Cardigan over a sundress"], ["cand-wrap", "Wrap dress"], ["cand-hoodie", "Hoodie"],
    ["cand-swingcoat", "Swing coat"],
  ].map(([id, label]) => ({ id, label, outfit: id, nc: C }));
})();
