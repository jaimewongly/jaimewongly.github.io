// eye rings: a cream oval behind every open eye, as Tumble has (Jaime, 2026-12-21)
// Parcel Post art: flat retro chibi, one warm-brown outline (#7a4e32), drawn in code.
(function () {
  const O = "#7a4e32";
  const PAPERS = ["#ffd3dc", "#c9ecd9", "#fff0a8", "#cfe3fb", "#e8d8f6", "#ffdcc0", "#c6eeee", "#e3f2bf"];
  const STAMPS = ["#ff9fb2", "#86d3ac", "#f7cf55", "#8fbdf0", "#c3a6ea", "#ffb98a", "#7fd2d2", "#b9dc7f"];

  // Postage-stamp edge: a rectangle whose sides are bitten by little half-circles (perforations).
  function stampPath(x, y, w, h, r) {
    const n = Math.max(2, Math.round(w / (r * 3.4))), m = Math.max(2, Math.round(h / (r * 3.4)));
    let d = `M${x},${y}`;
    const side = (len, cnt, dx, dy) => {
      const sp = len / cnt, st = (sp - 2 * r) / 2;
      for (let i = 0; i < cnt; i++) {
        d += ` l${dx * st},${dy * st} a${r},${r} 0 0 0 ${dx * 2 * r},${dy * 2 * r} l${dx * st},${dy * st}`;
      }
    };
    side(w, n, 1, 0); side(h, m, 0, 1); side(w, n, -1, 0); side(h, m, 0, -1);
    return d + "Z";
  }

  // A clue stamp. state: "" | "bad" (a rule is broken) | "stuck" (no room left)
  function stamp(cx, cy, s, n, k, state) {
    const x = cx - s / 2, y = cy - s / 2, r = s * 0.06;
    const ink = state === "bad" ? "#e05a6c" : O;
    const face = state === "bad" ? "#ffd6dc" : STAMPS[k % STAMPS.length];
    const sw = Math.max(1.6, s * 0.045);
    let g = `<g class="stamp">`;
    g += `<path d="${stampPath(x, y, s, s, r)}" fill="#fffdf7" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    const p = s * 0.16;
    g += `<rect x="${x + p}" y="${y + p}" width="${s - 2 * p}" height="${s - 2 * p}" rx="${s * 0.06}" fill="${face}"/>`;
    g += `<text x="${cx}" y="${cy + s * 0.2}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="${s * 0.56}" fill="${ink}">${n}</text>`;
    if (state === "stuck") {
      g += `<circle cx="${x + s * 0.98}" cy="${y + s * 0.02}" r="${s * 0.2}" fill="#fff" stroke="#e05a6c" stroke-width="${sw * 0.9}"/>`;
      g += `<text x="${x + s * 0.98}" y="${y + s * 0.1}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="${s * 0.26}" fill="#e05a6c">?</text>`;
    }
    return g + `</g>`;
  }

  // mix two #rrggbb colours (t = share of b)
  function mix(a, b, t) {
    const pa = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  const RIBBONS = PAPERS.map((p, i) => mix(p, STAMPS[i], 0.42));

  // A wrapped parcel covering cols x rows squares of size cs, with its top-left corner at (x, y).
  // The ribbon runs through the MIDDLE of a square (never along a grid line), so the brown outline
  // is the only thing that reads as an edge. 1-wide parcels get a single band; 1x1 gets no ribbon.
  // opt: { stamp: [row, col] inside the parcel, bad, bow, bowScale }
  function parcel(x, y, cols, rows, cs, k, opt = {}) {
    const i = Math.max(2, cs * 0.055), rx = Math.max(4, cs * 0.14);
    const X = x + i, Y = y + i, W = cols * cs - 2 * i, H = rows * cs - 2 * i;
    const paper = opt.bad ? "#ffe0e4" : PAPERS[k % PAPERS.length];
    const ink = opt.bad ? "#e05a6c" : O;
    const sw = Math.max(1.8, Math.min(2.6, cs * 0.05));
    let g = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${rx}" fill="${paper}"/>`;
    // glow-up (2026-12-25): each paper has its own printed motif, a soft fold shade and a shine along the top
    if (!opt.bad && opt.pat) g += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${rx}" fill="url(#${opt.pat}${k % PAPERS.length})"/>`;
    g += `<path d="M${X + rx},${Y + H - cs * 0.09} H${X + W - rx}" stroke="${opt.bad ? "#f6c2ca" : mix(paper, O, 0.14)}" stroke-width="${Math.max(2, cs * 0.07)}" stroke-linecap="round" opacity=".55"/>`;
    g += `<path d="M${X + rx},${Y + cs * 0.07} H${X + Math.min(W - rx, W * 0.55)}" stroke="#fff" stroke-width="${Math.max(1.6, cs * 0.045)}" stroke-linecap="round" opacity=".6"/>`;
    g += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="${rx}" fill="none" stroke="${ink}" stroke-width="${sw}" ${opt.bad ? `stroke-dasharray="${cs * 0.14} ${cs * 0.1}"` : ""}/>`;
    // the knot sits in the middle of a square: the centre square, moved off the stamp's square
    let kc = Math.floor((cols - 1) / 2), kr = Math.floor((rows - 1) / 2);
    const st = opt.stamp || [-9, -9];
    if (kr === st[0] && kc === st[1]) {
      if (cols >= rows && cols > 1) kc = st[1] + 1 < cols ? st[1] + 1 : st[1] - 1;
      else if (rows > 1) kr = st[0] + 1 < rows ? st[0] + 1 : st[0] - 1;
    }
    let cx = x + (kc + 0.5) * cs, cy = y + (kr + 0.5) * cs;
    const rib = opt.bad ? "#f6b9c3" : RIBBONS[k % RIBBONS.length];
    const rw = Math.max(2.2, cs * 0.07);
    const band = (d) => `<path d="${d}" stroke="${rib}" stroke-width="${rw}" stroke-linecap="butt"/><path d="${d}" stroke="#fff" stroke-width="${Math.max(0.8, rw * 0.22)}" stroke-linecap="butt" opacity=".55"/>`;
    const tiny = cols === 1 && rows === 1;
    // an address label on bigger parcels, in a corner square away from the stamp and the knot (the string runs over it)
    if (!tiny && cols * rows >= 4 && cs >= 22) {
      const spots = [[rows - 1, cols - 1], [rows - 1, 0], [0, cols - 1], [0, 0]];
      const sp = spots.find(([r, c]) => !(r === st[0] && c === st[1]) && !(r === kr && c === kc) && c !== kc && r !== kr) || spots.find(([r, c]) => !(r === st[0] && c === st[1]) && !(r === kr && c === kc));
      if (sp) {
        const lx = x + (sp[1] + 0.5) * cs, ly = y + (sp[0] + 0.5) * cs, lw = cs * 0.62, lh = cs * 0.4, lsw = Math.max(1.2, sw * 0.6);
        g += `<g transform="rotate(${(k % 3) * 3 - 3} ${lx} ${ly})"><rect x="${lx - lw / 2}" y="${ly - lh / 2}" width="${lw}" height="${lh}" rx="${cs * 0.05}" fill="#fffdf7" stroke="${ink}" stroke-width="${lsw}"/>` +
          `<path d="M${lx - lw * 0.34},${ly - lh * 0.12} H${lx + lw * 0.3} M${lx - lw * 0.34},${ly + lh * 0.18} H${lx + lw * 0.12}" stroke="${mix(paper, O, 0.5)}" stroke-width="${Math.max(1, cs * 0.035)}" stroke-linecap="round"/></g>`;
      }
    }
    if (tiny) { cx = X + W - cs * 0.12; cy = Y + cs * 0.12; }
    else {
      const inset = sw * 0.5;
      if (rows > 1 || cols === 1) g += band(`M${cx},${Y + inset} V${Y + H - inset}`);
      if (cols > 1 || rows === 1) g += band(`M${X + inset},${cy} H${X + W - inset}`);
    }
    if (opt.bow) g += `<g class="bowpop">${bow(cx, cy, (tiny ? 0.5 : 0.78) * cs / 56 * (opt.bowScale || 1))}</g>`;
    return g;
  }


  // The printed wrapping paper: one small motif per paper colour (hearts, stars, envelopes, flowers, diamonds,
  // moons, clovers, little parcels), in a deeper tone of the paper. id: a prefix unique to the SVG they go in.
  function paperDefs(id, cs) {
    const u = cs * 0.5, M = [
      `<path d="M0,1.2 C-1.6,-0.6 -1.2,-2.4 0,-1.4 C1.2,-2.4 1.6,-0.6 0,1.2Z"/>`,
      `<path d="M0,-2 L.6,-.6 L2,-.5 L.9,.4 L1.2,1.9 L0,1.1 L-1.2,1.9 L-.9,.4 L-2,-.5 L-.6,-.6Z"/>`,
      `<rect x="-1.8" y="-1.2" width="3.6" height="2.4" rx=".4"/>`,
      `<circle cx="0" cy="-1.1" r=".75"/><circle cx="1.05" cy="-.35" r=".75"/><circle cx=".65" cy=".9" r=".75"/><circle cx="-.65" cy=".9" r=".75"/><circle cx="-1.05" cy="-.35" r=".75"/>`,
      `<path d="M0,-1.9 L1.3,0 L0,1.9 L-1.3,0Z"/>`,
      `<path d="M.6,-1.8 A1.9,1.9 0 1 0 .6,1.8 A1.45,1.45 0 1 1 .6,-1.8Z"/>`,
      `<circle cx="0" cy="-.85" r=".8"/><circle cx=".85" cy=".2" r=".8"/><circle cx="-.85" cy=".2" r=".8"/>`,
      `<rect x="-1.5" y="-1.5" width="3" height="3" rx=".4"/>`,
    ];
    return `<defs>` + PAPERS.map((p, i) => `<pattern id="${id}${i}" patternUnits="userSpaceOnUse" width="${u}" height="${u}">` +
      `<g fill="${mix(p, STAMPS[i], 0.5)}" opacity=".55"><g transform="translate(${u * 0.25},${u * 0.25}) scale(${u / 13})">${M[i]}</g>` +
      `<g transform="translate(${u * 0.75},${u * 0.75}) scale(${u / 15}) rotate(${i * 20 - 15})">${M[i]}</g></g></pattern>`).join("") + `</defs>`;
  }

  // A perky two-loop bow, centred on the knot: see-through loops (the parcel shows through each one),
  // two long notched tails and a round knot. Jaime's pick, 2026-12-23 (option B2, shrunk a little so
  // the tails end inside the parcel with a gap above its bottom edge).
  function bow(cx, cy, s) {
    const K = 0.86;                                              // the art is drawn a touch big; this fits it to the parcel
    const w = Math.max(1.5, Math.min(2.2, 2.6 * s)) / (s * K);   // outline stays about 1.5-2.2px on screen at every sheet size
    const F = "#ff8fa6";
    const outer = `M-1,1 C-1,-12 -11,-23 -21,-18.5 C-32,-13 -26,5 -1,1 Z`;
    const hole = `M-7.5,-3 C-8.5,-9 -13,-15 -18.5,-13 C-24.5,-10.5 -20.5,-1.5 -7.5,-3 Z`;
    // the loop's inner edge: brown on big bows; on small sheets brown would swallow the pink, so it goes darker pink
    const inner = s >= 0.65 ? `stroke="${O}" stroke-width="${w * 0.8}"` : `stroke="#ee708c" stroke-width="${w * 0.6}"`;
    const half =
      `<path d="M-4,2 C-7,10 -14,18 -20.5,24.5 L-13.5,24 L-10.5,28 C-6.5,20 -1,12 2,5 Z" fill="${F}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<path d="${outer} ${hole}" fill="${F}" fill-rule="evenodd"/>` +
      `<path d="${outer}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linejoin="round"/>` +
      `<path d="${hole}" fill="none" ${inner} stroke-linejoin="round"/>`;
    return `<g class="bow" transform="translate(${cx},${cy}) scale(${s * K})">` +
      half + `<g transform="scale(-1,1)">${half}</g>` +
      `<circle cx="0" cy="0" r="6.2" fill="#ff7393" stroke="${O}" stroke-width="${w}"/>` +
      `</g>`;
  }

  // Mabel the post-office mouse. viewBox 0 0 200 250. pose: "idle" | "wave" | "cheer" | "think"
  let clipN = 0;
  function mouse(pose = "idle", opt = {}) {
    const FUR = "#efe3d6", INNER = "#ffbccb", CAP = "#8fbdf0", CAPD = "#6f9fd6", BAG = "#f7cf55";
    const SW = 5;
    // silhouette parts (drawn twice: brown at double width, then fill, so the outline wraps the union)
    const earL = "M58,72 C30,74 14,54 20,34 C26,14 52,8 68,22 C80,33 80,52 74,64 Z";
    const earR = "M142,72 C170,74 186,54 180,34 C174,14 148,8 132,22 C120,33 120,52 126,64 Z";
    const head = "M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z";
    const body = "M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z";
    const armDnR = "M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z";
    const armDnL = "M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z";
    // wave uses her left paw (the side away from the tail and satchel); cheer raises both
    // A raised arm is the same short hanging arm, swung up at the shoulder (no elbow, no long reach).
    const RAISE = 80, upR = pose === "cheer", upL = pose === "wave" || pose === "cheer";
    const armR = armDnR, armL = armDnL;
    const tfR = upR ? `transform="rotate(-${RAISE} 136 182)"` : "", tfL = upL ? `transform="rotate(${RAISE} 64 182)"` : "";
    const tail = "M132,214 C160,222 180,206 172,188 C168,178 178,170 186,176";
    // the head (ears, face, cap) sits UP px higher than the body; HU = that shift as an SVG transform
    const UP = 6, HU = `transform="translate(0,-${UP})"`;
    // a round shoulder joint under a raised arm, so the swung arm meets the body with no stray outline
    const joint = (cx) => `M${cx - 11},168 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0 Z`;
    const parts = [[earL, 1], [earR, 1], [body], ...(upL ? [[joint(76)]] : []), ...(upR ? [[joint(124)]] : []), [armL, 0, tfL], [armR, 0, tfR], [head, 1]];
    const P = ([d, up, tf]) => `<path d="${d}"${up ? " " + HU : ""}${tf ? " " + tf : ""}/>`;
    let s = `<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" class="mabel">`;
    s += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
    s += `<path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW + 4.5}" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${INNER}" stroke-width="4.5" stroke-linecap="round"/>`;
    // satchel strap goes behind the outline pass so the bag reads as one shape with Mabel
    s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + parts.map(P).join("") + `</g>`;
    s += `<g fill="${FUR}">` + parts.map(P).join("") + `</g>`;
    // inner ears, belly (no outlines)
    s += `<g ${HU}>`;
    s += `<path d="M58,64 C40,64 30,52 34,40 C38,28 54,26 62,34 C68,41 68,54 64,60 Z" fill="${INNER}"/>`;
    s += `<path d="M142,64 C160,64 170,52 166,40 C162,28 146,26 138,34 C132,41 132,54 136,60 Z" fill="${INNER}"/>`;
    s += `</g>`;
    // satchel: strap across the chest, bag at the hip
    const cid = "mbl" + (++clipN), STRAP = "M72,155 L128,206";
    s += `<clipPath id="${cid}"><path d="${body}"/><path d="${armL}" ${tfL}/><path d="${armR}" ${tfR}/></clipPath>`;
    // round belly, like the rest of the cast (Jaime, 2026-12-21); the satchel strap goes over it
    s += `<g clip-path="url(#${cid})"><ellipse cx="100" cy="204" rx="24" ry="24" fill="#fffaf3"/></g>`;
    s += `<g clip-path="url(#${cid})"><path d="${STRAP}" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="${STRAP}" stroke="${CAPD}" stroke-width="4" stroke-linecap="round"/></g>`;
    // the strap runs up to the shoulder and tucks under the head: fill the head again on top
    s += `<path d="${head}" fill="${FUR}" ${HU}/>`;
    // NECK RULE (fullChin): the head's outline, at the silhouette's weight, drawn over the body and strap so one
    // chin line runs right across. Double-width stroke with its inner half clipped away (outside the head only),
    // and kept to the lower head (y > 120) so the ears stay joined as before.
    const hdUp = head.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`);
    s += `<clipPath id="${cid}o"><path d="M-60,-60 H260 V320 H-60 Z ${hdUp}" clip-rule="evenodd"/></clipPath><clipPath id="${cid}l"><rect x="-60" y="120" width="320" height="200"/></clipPath>`;
    s += `<g clip-path="url(#${cid}o)"><g clip-path="url(#${cid}l)"><path d="${head}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU}/></g></g>`;
    s += `<path d="M110,196 H146 C150,196 152,199 152,203 V220 C152,226 148,228 144,228 H112 C108,228 104,226 104,220 V203 C104,199 106,196 110,196 Z" fill="${BAG}" stroke="${O}" stroke-width="${SW - 1}" stroke-linejoin="round"/>`;
    s += `<path d="M104,204 C116,214 140,214 152,204" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round"/>`;
    // a little clasp on the flap in the bag's yellow, no letter poking out (Jaime, 2026-12-21)
    s += `<rect x="124.5" y="204.5" width="7" height="11" rx="2.5" fill="${BAG}" stroke="${O}" stroke-width="2.8"/>`;
    // face (moves up with the head)
    s += `<g ${HU}>`;
    const blink = opt.happy;
    // soft white brows and one lash tucked behind each eye (Jaime, 2026-12-22); thinking, the brows tip up at the inner ends
    const tilt = pose === "think" ? 20 : 0, by = tilt ? 85 : 86;
    s += [78, 122].map((x, i) => `<ellipse cx="${x}" cy="${by}" rx="6.5" ry="3.6" fill="#fffaf2"${tilt ? ` transform="rotate(${i ? tilt : -tilt} ${x} ${by})"` : ""}/>`).join("");
    if (blink) {
      s += `<path d="M70,114 Q78,104 86,114 M114,114 Q122,104 130,114" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      s += `<path d="M74.02,106.19 L66.09,103.14 M125.98,106.19 L133.91,103.14" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
      s += `<ellipse cx="78" cy="112" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="78" cy="112" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="122" cy="112" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="122" cy="112" rx="5.33" ry="10.4" fill="${O}"/>`;
      s += `<circle cx="79.82" cy="107.32" r="1.71" fill="#fff"/><circle cx="123.82" cy="107.32" r="1.71" fill="#fff"/>`;
    }
    s += `<ellipse cx="60" cy="132" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="140" cy="132" rx="11" ry="6.5" fill="#ffb0c0"/>`;
    s += `<path d="M94,122 Q100,118 106,122 Q104,128 100,130 Q96,128 94,122 Z" fill="#ff7f9c" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
    s += pose === "cheer" ? `<path d="M90,135 Q100,148 110,135 Z" fill="#e8687f" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`
      : `<path d="M91,134 Q95.5,139 100,134 Q104.5,139 109,134" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    // whiskers (Jaime, 2026-12-21: whiskers, no dots)
    s += `<path d="M48,122 L24,117 M45,130 L20,131 M152,122 L176,117 M155,130 L180,131" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
    // postal cap: a soft crown and a brim, with a tiny envelope badge
    s += `<path d="M64,70 C62,50 78,38 100,38 C122,38 138,50 136,70 Z" fill="${CAP}" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`;
    s += `<path d="M58,72 C76,64 124,64 142,72 C146,74 146,80 140,80 C122,76 78,76 60,80 C54,80 54,74 58,72 Z" fill="${CAPD}" stroke="${O}" stroke-width="${SW - 1}" stroke-linejoin="round"/>`;
    s += `<rect x="91" y="48" width="18" height="12" rx="2" fill="#fffdf7" stroke="${O}" stroke-width="2.4"/><path d="M91.5,49 L100,55.5 L108.5,49" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `</g>`;
    return s + `</svg>`;
  }

  // A postmark slapped on at the win: a round date-stamp with wavy cancel lines.
  function postmark(text = "ALL WRAPPED") {
    let s = `<svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg">`;
    s += `<g fill="none" stroke="#e0574b" stroke-width="5" stroke-linecap="round" opacity=".92">`;
    s += `<circle cx="60" cy="60" r="48"/><circle cx="60" cy="60" r="36" stroke-width="2.4"/>`;
    for (let i = 0; i < 4; i++) s += `<path d="M118,${24 + i * 24} q12,-9 24,0 t24,0 t24,0 t24,0"/>`;
    s += `</g><text x="60" y="56" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="15" fill="#e0574b">${text.split(" ")[0]}</text>`;
    s += `<text x="60" y="74" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="15" fill="#e0574b">${text.split(" ").slice(1).join(" ")}</text>`;
    return s + `</svg>`;
  }

  // Small flying envelope for the win confetti.
  function envelope(fill = "#fffdf7") {
    return `<svg viewBox="0 0 40 30" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="34" height="23" rx="3" fill="${fill}" stroke="${O}" stroke-width="2.2"/><path d="M4,6 L20,18 L36,6" fill="none" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><path d="M17,17 c-3,-4 3,-6 3,-2 c0,-4 6,-2 3,2 l-3,3 z" fill="#ff8fa6"/></svg>`;
  }

  // Camel, Parcel Post's delivery camel (Jaime, 2026-12-23: he takes over from Mabel). He's the closet's Camel exactly:
  // the house mascot kit (js/mascots.js, Little Lagoons' copy) with his spec (js/camel.js, the closet's tools/camel.js),
  // wearing Parcel Post's postal cap (small, on his head puff) and satchel, cut from Mabel's own drawing so they stay
  // the same. pose: "idle" | "wave" | "cheer" | "think" (the kit raises one arm: wave and cheer both use it)
  let postal = null;
  function camel(pose = "idle", opt = {}) {
    if (!postal) {
      const s = mouse("idle");
      const ca = s.indexOf('<path d="M64,70 C62,50'), cb = s.indexOf("</g>", s.indexOf('<path d="M91.5,49 L100,55.5'));
      const st = s.search(/<g clip-path="url\(#mbl\d+\)"><path d="M72,155/), se = s.indexOf("</g>", st) + 4;
      const ba = s.indexOf('<path d="M110,196'), bb = s.indexOf("/>", s.indexOf('<rect x="124.5" y="204.5"')) + 2;
      postal = { cap: s.slice(ca, cb), strap: s.slice(st, se).replace(/^<g clip-path="url\(#mbl\d+\)">/, "<g>"), bag: s.slice(ba, bb) };
    }
    const A = window.CAMELS.a, up = pose === "wave" || pose === "cheer";
    const spec = { ...A, body: (A.body || "") + postal.strap, item: postal.bag,
      hat: `<g transform="translate(100,49) scale(.62) translate(-100,-80)">${postal.cap}</g>` };
    return window.MASCOTS.build(spec, up ? "tada" : "idle", { vb: "0 0 200 250", mood: pose === "cheer" || opt.happy ? "happy" : "idle" });
  }

  window.ART = { O, PAPERS, STAMPS, RIBBONS, mix, stamp, stampPath, parcel, paperDefs, bow, mouse, camel, postmark, envelope };
})();
