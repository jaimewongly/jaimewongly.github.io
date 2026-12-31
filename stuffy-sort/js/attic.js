// Stuffy Sort: THE ATTIC AT MIDNIGHT, the spooky look (Jaime's pick (a), 2026-12-31: "cute by day, spooky by night").
// The cute bedtime bookcase stays the default; the look switch at the end of the difficulty row flips to this one.
// Same puzzle, same win beats: only the art changes. Every plushie keeps its body colours, bow tie, ears, whiskers and
// tail (the sorting rules read the same); it just gets worn: one eye X-stitched shut, a patch on a foot OR stuffing
// poking out of a split side seam, and a safety pin on an arm OR a loose thread off a foot.
// House rules: flat colour, no gradients, never pure white, no cobwebs or spiders. The set uses the night outline
// #2a1c17; plushies and buttons keep #7a4e32.
(function () {
  "use strict";
  const O = "#7a4e32", NO = "#2a1c17", T = "#3e2f3a";   // house outline, night outline (the set), dark thread
  const SVGNS = "http://www.w3.org/2000/svg";

  // ---------- the worn plushies ----------
  // patch colours: plum, oatmeal, cocoa, heather (never a bow-tie colour). Each friend's wear is picked by hand so a
  // patch never matches its foot and a loose thread never trails across a tail.
  const PC = { plum: "#a58aa8", oat: "#d8c49c", cocoa: "#a98466", heather: "#b9adc4", sage: "#a9b48e" };
  const WEAR = {
    baba: ["patch", "oat", "pin"],       jingles: ["stuff", "", "thread"],     snowball: ["patch", "plum", "thread"],
    leelee: ["stuff", "", "pin"],        capy: ["patch", "plum", "pin"],       mabel: ["stuff", "", "thread"],
    hazel: ["patch", "heather", "pin"],  cheese: ["stuff", "", "thread"],      tumble: ["patch", "oat", "thread"],
    skunky: ["stuff", "", "pin"],        pepper: ["patch", "heather", "pin"],  daisy: ["stuff", "", "thread"],
    lion: ["patch", "plum", "thread"],   pip: ["stuff", "", "pin"],            gator: ["patch", "cocoa", "pin"],
    camel: ["stuff", "", "thread"],      snowpig: ["patch", "sage", "pin"],    lenteja: ["patch", "oat", "thread"],
    luigi: ["stuff", "", "pin"],         blueberry: ["patch", "cocoa", "thread"],
  };
  const PALE = { leelee: true };   // dark eye patches: the X is sewn in pale thread

  // the X stitch (Jaime's pick 2026-12-31, "B bolder dashes"): each arm is three short round-ended dashes in the face-seam
  // style at about 1.5x the seam weight, in the outline brown (cream on a dark eye patch); the two middle dashes cross
  // as one small tidy centre stitch. No dent or shadow behind it.
  const f2 = (n) => Math.round(n * 100) / 100;
  // sw: thread width, d: dash body, gv: the gap you see (round caps eat sw); defaults sized for the shelf plushies
  function xStitch(cx, cy, pale, sw = 3.8, d = 5, gv = 3.4) {
    const c = pale ? "#efe4cc" : O, g = gv + sw, ux = 1 / Math.hypot(1, 1.08), uy = 1.08 / Math.hypot(1, 1.08);
    let o = `<g class="xs">`;
    for (const sx of [1, -1]) {   // the under arm first, the top arm over it
      const dx = ux * sx, dy = uy;
      for (let j = -1; j <= 1; j++) { const c0 = j * (d + g) - d / 2, c1 = c0 + d;
        o += `<path d="M${f2(cx + dx * c0)},${f2(cy + dy * c0)} L${f2(cx + dx * c1)},${f2(cy + dy * c1)}" stroke="${c}" stroke-width="${sw}" stroke-linecap="round"/>`; }
    }
    return o + `</g>`;
  }

  // a patch sewn over the right foot's sole (the paw pads hide under it): one square of felt, two big tack stitches
  const patch = (c) => `<g transform="rotate(-7 124 221)"><rect x="110" y="208.5" width="28" height="25" rx="4" fill="${c}" stroke="${O}" stroke-width="3.6" stroke-linejoin="round"/>` +
    `<path d="M113.5,213.5 l5,-1.4 M134,229.5 l3.4,1.2 M126.5,211 l1.2,-3.4 M117,231.5 l-1,3" stroke="${T}" stroke-width="3.2" stroke-linecap="round"/></g>`;
  // stuffing puffing out of a split seam on the left side of the tummy, between the bow tie and the foot
  const stuffing = () => `<g transform="translate(88 202) scale(.86) translate(-88 -199)">` +
    `<path d="M74,201 C78,194 96,192 102,197 C98,205 80,208 74,201 Z" fill="${T}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<path d="M76,197 C71,192 76,186 82,189 C84,184 92,184 94,189 C100,188 103,194 99,198 C97,202 80,203 76,197 Z" fill="#efe4cc" stroke="${O}" stroke-width="3.2" stroke-linejoin="round"/>` +
    `<path d="M80,195 q3,-3 6,0 M89,192 q2.6,-2.6 5.2,0" fill="none" stroke="#c9b892" stroke-width="2.2" stroke-linecap="round"/>` +
    `<path d="M71,204 l-3,2 M104,198 l3.4,-0.6" stroke="${T}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  // a safety pin laid along the right arm, clasp end at the shoulder
  const pin = () => `<g transform="rotate(57 142 190) translate(3 4)"><path d="M127,182 H150 a4.4,4.4 0 0 1 0,8.8 H129" fill="none" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/>` +
    `<path d="M127,182 H150 a4.4,4.4 0 0 1 0,8.8 H129" fill="none" stroke="#d4cdbc" stroke-width="2.6" stroke-linecap="round"/>` +
    `<rect x="121" y="179.5" width="9.5" height="9" rx="2" fill="#c9a050" stroke="${O}" stroke-width="2.4"/></g>`;
  // a loose thread trailing off the left foot, under the tag, ending in a little knot
  const thread = () => { const d = "M58,233 C50,238 46,231 40,235 C33,240 37,248 28,248"; return `<path d="${d}" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e3d3ab" stroke-width="2.6" stroke-linecap="round"/><circle cx="27" cy="248" r="4" fill="#e3d3ab" stroke="${O}" stroke-width="2.2"/>`; };

  const isLight = (f) => /^#(fff|ffffff|fffaf0|fffaf2|fffaf3|fdfcf7)$/i.test(f || "");
  // svg: a plushie drawing (bow tie already scaled, @BOW@ still in it). Returns the worn copy.
  function spooky(svgStr, id) {
    const doc = new DOMParser().parseFromString(svgStr, "image/svg+xml"), svg = doc.documentElement;
    if (svg.nodeName !== "svg") return svgStr;
    const add = (parent, html) => { const g = doc.createElementNS(SVGNS, "g"); parent.appendChild(g); g.innerHTML = html; };
    // 1. one eye (the viewer's right) X-stitched shut, sewn right where the eye is
    const pupils = [...svg.querySelectorAll("ellipse")].filter((e) => e.getAttribute("fill") === O && +e.getAttribute("ry") >= 9);
    if (pupils.length) {
      const p = pupils.sort((a, b) => +b.getAttribute("cx") - +a.getAttribute("cx"))[0], par = p.parentNode;
      const ex = +p.getAttribute("cx"), ey = +p.getAttribute("cy");
      [...svg.querySelectorAll("circle,ellipse")].forEach((c) => {   // the eye's white (even a second white drawn under a mask, Tumble's) and its shine go too
        if (c === p || !/^(circle|ellipse)$/.test(c.nodeName)) return;
        if (isLight(c.getAttribute("fill")) && Math.hypot(+c.getAttribute("cx") - ex, +c.getAttribute("cy") - ey) < 12) c.remove();
      });
      p.remove();
      // lashes and lids drawn at the sewn eye go too (Leelee's white lash, Camel's lid and lashes, the cats' side lash); seams are dashed, so they stay
      svg.querySelectorAll("path").forEach((el) => {
        const st = el.getAttribute("stroke"); if (!(st === "#fffaf2" || (st === O && /^(none)?$/.test(el.getAttribute("fill") || ""))) || el.getAttribute("stroke-dasharray")) return;
        const subs = (el.getAttribute("d") || "").trim().split(/(?=M)/).filter((sd) => { const m = sd.match(/^M([\d.]+),([\d.]+)/); return !(m && Math.hypot(+m[1] - ex, +m[2] - ey) < 16); });
        if (subs.length) el.setAttribute("d", subs.join(" ").trim()); else el.remove();
      });
      // a filled lid over the sewn eye goes too (Camel's tan lid left a faint blob behind the stitches)
      svg.querySelectorAll("path").forEach((el) => {
        const fl = el.getAttribute("fill"); if (!fl || fl === "none" || el.getAttribute("stroke") || /url\(/.test(fl)) return;
        const n = (el.getAttribute("d") || "").replace(/[HV]\s*-?[\d.]+/gi, "").match(/-?[\d.]+/g); if (!n || n.length < 4) return;   // H/V carry one number: left out of the x,y pairs
        const xs = n.filter((_, k) => k % 2 === 0).map(Number), ys = n.filter((_, k) => k % 2).map(Number);
        if (Math.hypot(xs[0] - ex, ys[0] - ey) < 16 && Math.max(...xs) - Math.min(...xs) < 30 && Math.max(...ys) - Math.min(...ys) < 30) el.remove();
      });
      add(par, xStitch(ex, ey, PALE[id]));
    } else {
      // closed, curved eyes (Capy, Jingles): find the right eye's arc, take it out, and sew the X over it
      let best = null;
      svg.querySelectorAll("path").forEach((el) => {
        if (el.getAttribute("stroke") !== O || el.getAttribute("fill") !== "none") return;
        const subs = (el.getAttribute("d") || "").trim().split(/(?=M)/);
        subs.forEach((sd, k) => {
          const m = sd.trim().match(/^M([\d.]+),([\d.]+) Q([\d.]+),([\d.]+) ([\d.]+),([\d.]+)$/);
          if (!m) return;
          const [x1, y1, qx, qy, x2, y2] = m.slice(1).map(Number);
          if (Math.abs(y1 - y2) > 1 || y1 < 90 || y1 > 122 || x1 < 104 || x2 - x1 > 24) return;
          if (!best || x1 > best.x1) best = { el, subs, k, x1, y1, qx, qy, x2 };
        });
      });
      if (best) {
        const rest = best.subs.filter((_, k) => k !== best.k).join(" ").trim(), par = best.el.parentNode;
        if (rest) best.el.setAttribute("d", rest); else best.el.remove();
        add(par, xStitch((best.x1 + best.x2) / 2, best.y1 + (best.qy - best.y1) * 0.35, PALE[id]));
      }
    }
    // 2 and 3. the wear on the body (in the plushie's own frame: feet at y 222, arms from the shoulders)
    const w = WEAR[id] || ["patch", "plum", "pin"];
    add(svg, (w[0] === "patch" ? patch(PC[w[1]] || PC.plum) : stuffing()) + (w[2] === "pin" ? pin() : thread()));
    return new XMLSerializer().serializeToString(svg);
  }

  // ---------- the set ----------
  // the palette: an indigo attic wall (the calm main field), dusty walnut, brass (the warm accent), moonlight, plum
  const C = {
    wall: "#2d2a47", roof: "#24223a", beam: "#4a3a3e", beamL: "#5a4648", floor: "#3a2f42", floorSeam: "#30273a", skirting: "#4a3a3e",
    wal: "#6e4a36", walD: "#5a3c2c", walL: "#86593f", walTop: "#8f6447", plank: "#74503a",
    inside: "#3b3352", insideSeam: "#433a5c", shade: "#322b47",
    brass: "#c9a050", brassD: "#a8823a", brassL: "#e0bd72",
    moon: "#f3e2a8", crater: "#e3cf8e", glass: "#45557f", glassD: "#3c4a72", star: "#efe0b0",
    trunk: "#5e4766", trunkD: "#4d3a56", lining: "#3a3050", liningSeam: "#433859",
    dust: "#cfc6e0",
  };
  const r1 = (n) => Math.round(n * 10) / 10;
  const P = (name, o) => (window.HOUSE_PROPS ? HOUSE_PROPS.svg(name, o) : "");
  let ID = 0;

  // a brass corner cap (an L-shaped plate with two rivets), drawn for the top-left corner and turned for the others
  function cap(x, y, rot, s = 1) {
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${rot}) scale(${s})"><path d="M-1,-1 H15 Q15,4 10,5 H5 V10 Q4,15 -1,15 Z" fill="${C.brass}" stroke="${NO}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<circle cx="10" cy="1.6" r="1.4" fill="${C.brassD}"/><circle cx="1.6" cy="10" r="1.4" fill="${C.brassD}"/></g>`;
  }
  const rivet = (x, y, r = 2.2) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${C.brass}" stroke="${NO}" stroke-width="1.3"/>`;

  // the round gable window with the moon in it (the night's light), above the trunk-shelf's top
  function windowArt(cx, cy, r) {
    const id = "aw" + (++ID);
    let s = `<defs><clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath></defs>`;
    s += `<circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="${C.walD}" stroke="${NO}" stroke-width="2.2"/>`;
    s += `<g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${C.glass}"/>` +
      `<path d="M${cx - r},${cy + r * 0.55} Q${cx - r * 0.3},${cy + r * 0.35} ${cx + r},${cy + r * 0.62} V${cy + r} H${cx - r} Z" fill="${C.glassD}"/>` +
      `<circle cx="${r1(cx + r * 0.36)}" cy="${r1(cy - r * 0.3)}" r="${r1(r * 0.4)}" fill="${C.moon}"/>` +
      `<circle cx="${r1(cx + r * 0.46)}" cy="${r1(cy - r * 0.42)}" r="${r1(r * 0.08)}" fill="${C.crater}"/><circle cx="${r1(cx + r * 0.24)}" cy="${r1(cy - r * 0.2)}" r="${r1(r * 0.06)}" fill="${C.crater}"/><circle cx="${r1(cx + r * 0.5)}" cy="${r1(cy - r * 0.12)}" r="${r1(r * 0.05)}" fill="${C.crater}"/>` +
      `<g fill="${C.star}"><circle cx="${r1(cx - r * 0.55)}" cy="${r1(cy - r * 0.45)}" r="1.3"/><circle cx="${r1(cx - r * 0.25)}" cy="${r1(cy - r * 0.7)}" r="1"/><circle cx="${r1(cx - r * 0.7)}" cy="${r1(cy + r * 0.05)}" r="1.1"/><circle cx="${r1(cx + r * 0.1)}" cy="${r1(cy + r * 0.25)}" r=".9"/></g>` +
      // a little bat crossing the moonlit glass
      `<g class="bat" transform="translate(${r1(cx - r * 0.38)} ${r1(cy - r * 0.08)}) scale(${r1(r / 40)})"><path d="M-12,0 q4,-7 9,-3 q1,-4 3,-4 q2,0 3,4 q5,-4 9,3 q-6,-1 -8,4 q-2,-2 -4,0 q-2,-2 -4,0 q-2,-5 -8,-4 Z" fill="#1f1c33"/></g></g>`;
    // the frame ring and the mullions
    s += `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="none" stroke="${C.wal}" stroke-width="6"/>` +
      `<path d="M${cx},${cy - r} V${cy + r} M${cx - r},${cy} H${cx + r}" stroke="${C.wal}" stroke-width="4"/>` +
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${NO}" stroke-width="1.6"/><circle cx="${cx}" cy="${cy}" r="${r + 7}" fill="none" stroke="${NO}" stroke-width="2"/>`;
    return s;
  }

  // a round hatbox with a lid and a cream ribbon tied in a bow
  function hatbox(x, base, w) {
    const h = w * 0.62, rx = w / 2, ry = w * 0.15, top = base - h;
    return `<g stroke="${NO}" stroke-width="1.8" stroke-linejoin="round">` +
      `<path d="M${x - rx},${top} V${base - ry * 0.4} A${rx},${ry} 0 0 0 ${x + rx},${base - ry * 0.4} V${top} Z" fill="#8a6c8e"/>` +
      `<path d="M${x - rx + 4},${top + 6} V${base - ry * 0.6}" stroke="#7a5e80" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${x - 2.6},${top + 3} V${base + ry * 0.5} H${x + 2.6} V${top + 3} Z" fill="#e8dcc0" stroke-width="1.2"/>` +
      `<ellipse cx="${x}" cy="${top}" rx="${rx + 2}" ry="${ry + 1}" fill="#9b7d9f"/>` +
      `<path d="M${x - rx - 2},${top} V${top + 4} A${rx + 2},${ry + 1} 0 0 0 ${x + rx + 2},${top + 4} V${top}" fill="#7d6181"/>` +
      `<ellipse cx="${x}" cy="${top}" rx="${rx + 2}" ry="${ry + 1}" fill="#9b7d9f"/>` +
      `<path d="M${x},${top} c-7,-7 -13,-1 -9,2 c3,2 7,0 9,-2 c2,2 6,4 9,2 c4,-3 -2,-9 -9,-2 Z" fill="#e8dcc0" stroke-width="1.4"/><circle cx="${x}" cy="${top}" r="2.2" fill="#e8dcc0" stroke-width="1.2"/>` +
      `<path d="M${x - 1},${top + 1} l-5,8 M${x + 1},${top + 1} l5,7" stroke="#e8dcc0" stroke-width="2.4" stroke-linecap="round"/></g>`;
  }

  // the bookcase as a dusty walnut trunk-shelf: flat top with the round window behind it, brass corners and studs,
  // two dark cubbies, and the open steamer trunk (the toy bin) in front, the rocking chair beside it
  function caseSvg(L, W, x0, x1) {
    const { rows, inTop, panelBot, fb, faceH, frontH, cb } = L, Lx = 4, Rx = W - 4;
    let s = `<svg class="case" width="${L.SW}" height="${L.H}" viewBox="0 0 ${L.SW} ${L.H}" aria-hidden="true">`;
    // behind the top: the round window, and its moonbeam slanting down to the left
    const wy = Math.max(30, cb - 22), wr = Math.min(31, cb - 16);
    s += windowArt(W / 2, wy, wr);
    s += `<path d="M${W / 2 - wr * 0.6},${wy + wr * 0.2} L${W / 2 - wr * 2.9},${cb - 6} H${W / 2 - wr * 0.9} Z" fill="#e9dcae" opacity=".11"/>`;
    s += `<g class="motes" fill="${C.dust}"><circle cx="${W / 2 - wr * 1.2}" cy="${cb - 22}" r="1.8" opacity=".75"/><circle cx="${W / 2 - wr * 1.8}" cy="${cb - 13}" r="1.4" opacity=".65"/><circle cx="${W / 2 - wr * 0.95}" cy="${cb - 11}" r="1.2" opacity=".6"/><circle cx="${W / 2 - wr * 1.55}" cy="${cb - 31}" r="1.1" opacity=".55"/></g>`;
    // bun feet with brass caps
    for (const fx of [31, W - 31]) s += `<path d="M${fx - 15},${fb - 4} H${fx + 15} V${fb + 2} Q${fx + 15},${fb + 11} ${fx},${fb + 11} Q${fx - 15},${fb + 11} ${fx - 15},${fb + 2} Z" fill="${C.walD}" stroke="${NO}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${fx - 15},${fb + 1} H${fx + 15}" stroke="${C.brass}" stroke-width="3"/>`;
    // the carcass, and a cornice board along the top
    s += `<rect x="${Lx}" y="${cb}" width="${Rx - Lx}" height="${fb - cb}" rx="7" fill="${C.wal}" stroke="${NO}" stroke-width="2.8"/>`;
    s += `<path d="M${Lx + 6},${cb + 5} H${Rx - 6}" stroke="${C.walL}" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<rect x="${Lx - 4}" y="${cb - 8}" width="${Rx - Lx + 8}" height="12" rx="4" fill="${C.walD}" stroke="${NO}" stroke-width="2.6"/><path d="M${Lx + 2},${cb - 4.5} H${Rx - 2}" stroke="${C.walTop}" stroke-width="2" stroke-linecap="round"/>`;
    // dust along the top board, and a few worn grain lines down the sides
    s += `<g fill="${C.dust}" opacity=".45"><circle cx="${W * 0.18}" cy="${cb - 6}" r="1.2"/><circle cx="${W * 0.33}" cy="${cb - 6.5}" r="1"/><circle cx="${W * 0.71}" cy="${cb - 6}" r="1.2"/><circle cx="${W * 0.86}" cy="${cb - 6.4}" r="1"/></g>`;
    // the inside: dark back boards (three soft seams), each cubby shaded under the shelf above
    s += `<rect x="${x0}" y="${inTop}" width="${x1 - x0}" height="${panelBot - inTop}" fill="${C.inside}"/>`;
    for (const f of [0.25, 0.5, 0.75]) s += `<path d="M${r1(x0 + (x1 - x0) * f)},${inTop} V${panelBot}" stroke="${C.insideSeam}" stroke-width="2"/>`;
    for (let r = 0; r < rows; r++) {
      const { faceY } = L.shelfY(r), fy = faceY + faceH, top = inTop + r * L.rowH;
      s += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="10" fill="${C.shade}"/><rect x="${x0}" y="${top}" width="7" height="${faceY - top}" fill="${C.shade}"/>`;
      s += `<rect x="${x0}" y="${faceY}" width="${x1 - x0}" height="${faceH}" fill="${C.walTop}"/><rect x="${x0}" y="${fy}" width="${x1 - x0}" height="${frontH}" fill="${C.plank}"/>`;
      s += `<path d="M${x0 + 3},${fy + 3.5} H${x1 - 3}" stroke="${C.walL}" stroke-width="1.8" stroke-linecap="round"/>`;
      s += `<path d="M${x0},${faceY} H${x1} M${x0},${fy} H${x1}" stroke="${NO}" stroke-width="2.6"/>`;
      if (r < rows - 1) s += `<path d="M${x0},${fy + frontH} H${x1}" stroke="${NO}" stroke-width="2.6"/>`;
      // brass brackets in the cubby's top corners, brass studs at the plank's ends, a little dust on the shelf
      s += `<path d="M${x0},${top} h16 l-16,16 Z" fill="${C.brass}" stroke="${NO}" stroke-width="1.6" stroke-linejoin="round"/><path d="M${x1},${top} h-16 l16,16 Z" fill="${C.brass}" stroke="${NO}" stroke-width="1.6" stroke-linejoin="round"/>`;
      s += rivet(x0 + 10, fy + frontH / 2 + 1) + rivet(x1 - 10, fy + frontH / 2 + 1);
      s += `<g fill="${C.dust}" opacity=".4"><circle cx="${x0 + 30 + r * 40}" cy="${faceY + 4}" r="1.1"/><circle cx="${x1 - 60 - r * 30}" cy="${faceY + 5}" r="1"/></g>`;
    }
    s += `<rect x="${x0}" y="${inTop}" width="${x1 - x0}" height="${panelBot - inTop}" fill="none" stroke="${NO}" stroke-width="2.6"/>`;
    // studs down the side boards and the brass corner caps of the whole trunk-shelf
    for (let y = inTop + 18; y < panelBot - 10; y += 46) s += rivet(Lx + 7, y, 1.8) + rivet(Rx - 7, y, 1.8);
    s += cap(Lx - 3, cb - 7, 0) + cap(Rx + 3, cb - 7, 90) + cap(Rx, fb, 180) + cap(Lx, fb, 270);

    // the steamer trunk: its lid propped open behind, a plum body with wooden end slats, a dark lining
    const bx = L.binX, bw = L.binW, by = L.binTop, bh = L.binH;
    // the lid's top edge: on phones it may lean over the bookcase's feet, never its shelves; beside the bookcase
    // (wide screens) the trunk stands on a low wooden stand so it meets the same floor
    const lt = by - Math.max(8, Math.min(28, L.SIDE ? by - 4 : by - L.fb + 6)), floorY = L.fb + 11;
    if (L.SIDE && floorY > by + bh + 6) {
      for (const lx of [bx + 22, bx + bw - 30]) s += `<rect x="${lx}" y="${by + bh - 4}" width="8" height="${floorY - by - bh + 4}" rx="2" fill="${C.walD}" stroke="${NO}" stroke-width="2"/>`;
      s += `<rect x="${bx + 14}" y="${r1((by + bh + floorY) / 2 - 3)}" width="${bw - 28}" height="7" rx="3" fill="${C.wal}" stroke="${NO}" stroke-width="2"/>`;
    }
    s += `<path d="M${bx + 6},${by + 4} L${bx + 16},${lt} H${bx + bw - 16} L${bx + bw - 6},${by + 4} Z" fill="${C.trunkD}" stroke="${NO}" stroke-width="2.4" stroke-linejoin="round"/>` +
      `<path d="M${bx + 18},${by + 2} L${bx + 25},${lt + 7} H${bx + bw - 25} L${bx + bw - 18},${by + 2} Z" fill="${C.lining}" stroke="${NO}" stroke-width="1.2" stroke-linejoin="round"/>` +
      `<path d="M${bx + bw / 2 - 30},${lt + 4} H${bx + bw / 2 + 30}" stroke="${C.walL}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M${bx + 16},${lt} l12,0 l-4,9 Z M${bx + bw - 16},${lt} l-12,0 l4,9 Z" fill="${C.brass}" stroke="${NO}" stroke-width="1.4" stroke-linejoin="round"/>`;
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="9" fill="${C.trunk}" stroke="${NO}" stroke-width="2.8"/>`;
    s += `<rect x="${bx + 9}" y="${by + 8}" width="${bw - 18}" height="${bh - 14}" rx="5" fill="${C.lining}"/>`;
    s += `<path d="M${bx + 14},${by + 12} H${bx + bw - 14}" stroke="${C.liningSeam}" stroke-width="2"/>`;
    // leather carry handles on the trunk's ends
    s += `<path d="M${bx - 1},${by + bh * 0.34} q-7,0 -7,8 q0,8 7,8" fill="none" stroke="${NO}" stroke-width="6" stroke-linecap="round"/><path d="M${bx - 1},${by + bh * 0.34} q-7,0 -7,8 q0,8 7,8" fill="none" stroke="#8a5a3a" stroke-width="3.2" stroke-linecap="round"/>`;
    s += `<rect x="${bx}" y="${by}" width="9" height="${bh}" rx="4" fill="${C.wal}" stroke="${NO}" stroke-width="1.8"/><rect x="${bx + bw - 9}" y="${by}" width="9" height="${bh}" rx="4" fill="${C.wal}" stroke="${NO}" stroke-width="1.8"/>`;
    s += cap(bx - 2, by - 2, 0, 0.9) + cap(bx + bw + 2, by - 2, 90, 0.9) + cap(bx + bw + 2, by + bh + 2, 180, 0.9) + cap(bx - 2, by + bh + 2, 270, 0.9);
    // the rocking chair beside the trunk (phones: the trunk is a little narrower to leave it room)
    if (L.chair) s += chair(bx + bw + 6, W - 3, by - 22, by + bh + 2);
    s += `</svg>`;

    // the front slats sit over the bin plushies' feet, so they're drawn in a second layer, with the trunk's brass lock
    let lips = `<svg class="lips" width="${L.SW}" height="${L.H}" viewBox="0 0 ${L.SW} ${L.H}" aria-hidden="true" style="position:absolute;left:0;top:0;z-index:5;pointer-events:none">`;
    for (let r = 0; r < L.binRows; r++) {
      const y = L.binTop + 12 + (r + 1) * L.binRowH - 9;
      lips += `<rect x="${bx + 3}" y="${y}" width="${bw - 6}" height="11" rx="4" fill="${C.walL}" stroke="${NO}" stroke-width="2.2"/><path d="M${bx + 9},${y + 3.4} H${bx + bw - 9}" stroke="${C.walTop}" stroke-width="1.6" stroke-linecap="round"/>` +
        rivet(bx + 10, y + 5.5, 2) + rivet(bx + bw - 10, y + 5.5, 2);
    }
    const lx = bx + bw / 2;
    lips += `<rect x="${lx - 11}" y="${by - 5}" width="22" height="17" rx="3" fill="${C.brass}" stroke="${NO}" stroke-width="2"/><path d="M${lx - 7},${by - 1.5} H${lx + 7}" stroke="${C.brassL}" stroke-width="1.6" stroke-linecap="round"/><circle cx="${lx}" cy="${by + 4}" r="2.2" fill="${NO}"/><path d="M${lx},${by + 4} V${by + 8.5}" stroke="${NO}" stroke-width="1.8" stroke-linecap="round"/>`;
    return s + lips + `</svg>`;
  }

  // a wooden rocking chair seen from the side, facing the trunk (front to the left): a tall spindle back leaning back
  // under a crest rail, a seat with a worn plum cushion, armrests, and on each side a front and a back leg standing
  // on one curved rocker (the far side peeks out behind, a shade darker). Drawn in its own frame (58 wide, floor at
  // y 0, y up) and scaled to the gap beside the trunk, standing on the trunk's floor line.
  function chair(xa, xb, top, base) {
    const k = (xb - xa) / 58, X = (x) => r1(xa + x * k), Y = (y) => r1(base - y * k);
    const pts = (a) => a.map(([x, y], i) => `${i ? "L" : "M"}${X(x)},${Y(y)}`).join(" ");
    const wood = (a, wd, c) => { const d = pts(a); return `<path d="${d}" fill="none" stroke="${NO}" stroke-width="${r1(wd * k + 2.4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(wd * k)}" stroke-linecap="round" stroke-linejoin="round"/>`; };
    const ry = (x) => 2.4 + 0.0135 * (x - 27) * (x - 27);   // the rocker's top edge: a shallow bowl, lowest mid-seat
    const rocker = (dx, dy) => { const a = []; for (let x = 1; x <= 54.01; x += 3.4) a.push([x + dx, ry(x) + dy]); return a; };
    const fx = 12, bx = 40;   // where the front and back legs meet the seat
    // one side's frame: front leg, back leg, a stretcher between them, the rocker under both, the arm post and the arm
    const side = (dx, dy, c) =>
      wood([[fx - 1 + dx, ry(fx - 1) + dy], [fx + 2 + dx, 38 + dy]], 3.8, c) + wood([[bx + dx, ry(bx) + dy], [bx - 0.6 + dx, 38 + dy]], 3.8, c) +
      wood([[fx + 0.6 + dx, 16 + dy], [bx - 0.3 + dx, 16 + dy]], 2.4, c) + wood(rocker(dx, dy), 4.2, c) +
      wood([[fx + 2 + dx, 40 + dy], [fx + 2.6 + dx, 58 + dy]], 3, c) + wood([[7 + dx, 58.5 + dy], [24 + dx, 60.6 + dy], [37 + dx, 61.4 + dy]], 3.8, c);
    let s = `<g class="rocker">`;
    s += side(4, 3, C.wal);   // the far side, peeking out behind
    // the back: a rear post (in line with the back leg), a front stile, three spindles, the crest rail on top
    s += wood([[41.4, 37], [49.6, 95]], 4.4, C.walL) + wood([[33.6, 41], [41, 93]], 3, C.walL);
    for (const f of [0.27, 0.52, 0.77]) s += wood([[33.6 + 8 * f, 41], [41 + 8.6 * f, 94]], 1.8, C.walL);
    s += wood([[37.5, 95.4], [45, 97.4], [52.5, 98]], 5.6, C.walL);
    s += `<path d="M${X(39.5)},${Y(97)} L${X(50.5)},${Y(98.8)}" stroke="${C.walTop}" stroke-width="${r1(1.6 * k)}" stroke-linecap="round"/>`;
    // the near legs and their stretcher go under the seat
    s += wood([[fx - 1, ry(fx - 1)], [fx + 2, 38]], 4.2, C.walL) + wood([[bx, ry(bx)], [bx - 0.6, 38]], 4.2, C.walL);
    s += wood([[fx + 0.6, 16], [bx - 0.3, 16]], 2.6, C.walL);
    // the seat: a thick board, and the cushion on it with a tuft
    s += `<path d="${pts([[7, 35.4], [43, 35.4], [43, 40.6], [7, 40.6]])} Z" fill="${C.walL}" stroke="${NO}" stroke-width="2" stroke-linejoin="round"/>`;
    s += `<path d="M${X(9)},${Y(37.6)} H${X(41)}" stroke="${C.walTop}" stroke-width="${r1(1.2 * k)}" stroke-linecap="round"/>`;
    s += `<path d="M${X(9)},${Y(40.6)} C${X(8)},${Y(47.4)} ${X(12)},${Y(48)} ${X(22)},${Y(47.8)} C${X(32)},${Y(48)} ${X(36)},${Y(47.8)} ${X(36.8)},${Y(40.6)} Z" fill="#8a6c8e" stroke="${NO}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<path d="M${X(21)},${Y(44.4)} l${r1(2.2 * k)},0" stroke="#6e5472" stroke-width="${r1(1.6 * k)}" stroke-linecap="round"/>`;
    // the near rocker, the arm post rising from the front leg, the armrest running back to the back
    s += wood(rocker(0, 0), 4.6, C.walL);
    s += `<path d="${pts(rocker(0, 0.9).slice(2, -3))}" fill="none" stroke="${C.walTop}" stroke-width="${r1(1.2 * k)}" stroke-linecap="round"/>`;
    s += wood([[fx + 2, 40], [fx + 2.6, 58]], 3.2, C.walL);
    s += wood([[6.5, 58.5], [24, 60.6], [36.6, 61.4]], 4.2, C.walL);
    s += `<circle cx="${X(6.5)}" cy="${Y(58.5)}" r="${r1(2.6 * k)}" fill="${C.walL}" stroke="${NO}" stroke-width="1.4"/>`;
    return s + `</g>`;
  }

  // things on top of the trunk-shelf, either side of the window: dried lavender in a jug; a hatbox and a book stack
  function nook(L, W) {
    const base = L.cb - 8;
    let s = `<svg class="nook" width="${W}" height="${L.cb}" viewBox="0 0 ${W} ${L.cb}" aria-hidden="true" style="position:absolute;left:0;top:0;z-index:6;pointer-events:none;overflow:visible">`;
    s += P("dried-flowers", { x: 96, y: base, size: 40 });
    s += hatbox(W - 118, base, 40);
    s += P("book", { x: W - 62, y: base, size: 40, variant: 2 });
    return s + `</svg>`;
  }

  // ---------- the room behind everything (a whole-page layer, lined up with the bookcase) ----------
  // g: { w, h: page size; cx: the bookcase's middle; top: its top; floor: the floor line; k: its scale }
  function room(g) {
    const { w, h, cx, top, floor } = g;
    let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
    s += `<rect width="${w}" height="${h}" fill="${C.wall}"/>`;
    // the sloping roof: rafters from a peak behind the title plate down to the walls at the bookcase's top
    const px = w / 2, peak = -30, eave = Math.max(top - 10, 120), half = Math.max(w / 2 + 40, 240), sl = (eave - peak) / half;
    const yl = peak + sl * px, yr = peak + sl * (w - px), along = (dy) => `M0,${r1(yl + dy)} L${px},${r1(peak + dy)} L${w},${r1(yr + dy)}`;
    s += `<path d="${along(0)} V-50 H0 Z" fill="${C.roof}"/>`;
    // roof boards between the rafters (a few soft lines along the slope)
    for (const dy of [-0.3, -0.6]) s += `<path d="${along(dy * (eave - peak))}" fill="none" stroke="#2a2842" stroke-width="2"/>`;
    s += `<path d="${along(0)}" fill="none" stroke="${NO}" stroke-width="22" stroke-linejoin="round"/><path d="${along(0)}" fill="none" stroke="${C.beam}" stroke-width="17" stroke-linejoin="round"/>` +
      `<path d="${along(-5)}" fill="none" stroke="${C.beamL}" stroke-width="3" stroke-linejoin="round"/>`;
    // the hanging brass candle lantern on a chain from the left rafter, the warm light of the room
    const lx = Math.max(24, cx - 160 * g.k), ly = top - 10 * g.k, ch = peak + sl * Math.abs(px - lx);
    s += `<path d="M${lx},${r1(ch)} V${r1(ly - 40 * g.k)}" stroke="#8a7a6a" stroke-width="2" stroke-dasharray="3 2"/>`;
    s += `<circle cx="${lx}" cy="${r1(ly - 20 * g.k)}" r="${r1(22 * g.k)}" fill="#ffb43d" opacity=".1"/>`;
    s += P("lantern", { x: lx, y: ly, size: 38 * g.k, variant: 2 });
    // the floor: plain boards with a skirting board where it meets the wall
    s += `<rect x="0" y="${floor}" width="${w}" height="${h - floor}" fill="${C.floor}"/><rect x="0" y="${floor - 8}" width="${w}" height="10" fill="${C.skirting}"/><path d="M0,${floor + 2} H${w}" stroke="${NO}" stroke-width="2"/>`;
    if (g.rug) s += rugArt(g.rug);
    return s + `</svg>`;
  }

  // the floor in front of the trunk (phones): a worn rug tucked under the trunk, and on it a sewing basket with yarn,
  // a spool of thread, a pincushion and a candle stub in a brass dish. r: { x, w: the board's left and width on the
  // page; y0: the trunk's bottom; y1: the buttons' top; k: the board's scale }
  function rugArt(r) {
    const { x, w, y0, y1, k } = r, gap = y1 - y0;
    if (gap < 14 * k) return "";
    const rx0 = r1(x + 8 * k), rx1 = r1(x + w - 8 * k), rt = r1(y0 - 12 * k), rb = r1(y0 + Math.min(gap - 10 * k, 64 * k)), rh = rb - rt;
    let s = `<g class="rug">`;
    // fringe on both ends, then the rug: a faded rose field, a plum border band, a worn diamond, a bald patch
    for (let y = rt + 5 * k; y < rb - 3 * k; y += 5 * k) s += `<path d="M${rx0},${r1(y)} h${r1(-5 * k)} M${rx1},${r1(y)} h${r1(5 * k)}" stroke="#c9b892" stroke-width="${r1(1.6 * k)}" stroke-linecap="round"/>`;
    s += `<rect x="${rx0}" y="${rt}" width="${r1(rx1 - rx0)}" height="${r1(rh)}" rx="${r1(5 * k)}" fill="#523a5c" stroke="${NO}" stroke-width="2"/>`;
    const bi = 5 * k;
    s += `<rect x="${r1(rx0 + bi)}" y="${r1(rt + bi)}" width="${r1(rx1 - rx0 - 2 * bi)}" height="${r1(rh - 2 * bi)}" rx="${r1(3 * k)}" fill="#644862" stroke="#4a3352" stroke-width="${r1(1.6 * k)}"/>`;
    const mx = (rx0 + rx1) / 2, my = rt + rh / 2, dw = Math.min(70 * k, (rx1 - rx0) * 0.22), dh = Math.max(4, rh / 2 - bi - 4 * k);
    s += `<path d="M${r1(mx - dw)},${r1(my)} L${r1(mx)},${r1(my - dh)} L${r1(mx + dw)},${r1(my)} L${r1(mx)},${r1(my + dh)} Z" fill="#76566c" stroke="#4a3352" stroke-width="${r1(1.4 * k)}"/>`;
    s += `<ellipse cx="${r1(rx0 + (rx1 - rx0) * 0.68)}" cy="${r1(my + rh * 0.12)}" rx="${r1(26 * k)}" ry="${r1(Math.min(9 * k, rh * 0.18))}" fill="#76586e" opacity=".8"/>`;
    // a frayed corner: a little notch and two loose threads
    s += `<path d="M${r1(rx1 - 16 * k)},${rb} l${r1(4 * k)},${r1(-4 * k)} l${r1(4 * k)},${r1(3 * k)} l${r1(4 * k)},${r1(-3 * k)}" fill="none" stroke="${NO}" stroke-width="1.4"/>`;
    s += `</g>`;
    // the bits sit on the rug in front of the trunk, at board size (smaller if the strip is short; none if tiny)
    const q = Math.min(k, (rb - y0 - 4 * k) / 27);
    if (q < 0.6 * k) return s;
    const base = r1(Math.min(rb - 4 * q, y0 + 27 * q + 6 * k));
    const at = (f, art) => `<g transform="translate(${r1(x + w * f)} ${base}) scale(${r1(q * 100) / 100})" stroke-linejoin="round" stroke-linecap="round">${art}</g>`;
    const sh = (rx) => `<ellipse cx="0" cy="0" rx="${rx}" ry="2.6" fill="#2a1c26" opacity=".35"/>`;
    // a wicker sewing basket with two balls of yarn and a knitting needle, a strand trailing out onto the rug
    s += at(0.2, sh(18) + `<path d="M15,-9 C24,-6 21,1 33,0" fill="none" stroke="${O}" stroke-width="3.6"/><path d="M15,-9 C24,-6 21,1 33,0" fill="none" stroke="#d8c49c" stroke-width="1.8"/>` +
      `<path d="M2,-17 L13,-31" stroke="${NO}" stroke-width="3.4"/><path d="M2,-17 L13,-31" stroke="${C.brassL}" stroke-width="1.6"/><circle cx="13.4" cy="-31.6" r="2.2" fill="${C.brass}" stroke="${NO}" stroke-width="1.2"/>` +
      `<circle cx="-6" cy="-17" r="7.4" fill="#a58aa8" stroke="${NO}" stroke-width="1.6"/><path d="M-11,-19 Q-6,-14 -1,-21 M-10,-13 Q-5,-17 -2,-12" fill="none" stroke="#7e6482" stroke-width="1.3"/>` +
      `<circle cx="6" cy="-16" r="6.2" fill="#d8c49c" stroke="${NO}" stroke-width="1.6"/><path d="M2,-18 Q6,-13 10,-18" fill="none" stroke="#b8a37a" stroke-width="1.3"/>` +
      `<path d="M-16,-12 L-13,-1 Q0,2 13,-1 L16,-12 Z" fill="#8a6040" stroke="${NO}" stroke-width="1.8"/>` +
      `<path d="M-10,-10 V-2 M-4,-10 V-1 M2,-10 V-1 M8,-10 V-2 M-14,-6 H14" stroke="#6e4a36" stroke-width="1.3"/>` +
      `<ellipse cx="0" cy="-12" rx="17" ry="3.6" fill="#a57650" stroke="${NO}" stroke-width="1.6"/>`);
    // a wooden spool of rust thread, lying on its side, a thread end loose
    s += at(0.43, sh(9) + `<path d="M7,-6 q6,1 9,4" fill="none" stroke="#b0674a" stroke-width="1.4"/>` +
      `<rect x="-6" y="-12" width="12" height="9" fill="#b0674a" stroke="${NO}" stroke-width="1.4"/><path d="M-6,-9.6 H6 M-6,-6.6 H6" stroke="#8e5038" stroke-width="1"/>` +
      `<rect x="-8.5" y="-14" width="3.2" height="13.4" rx="1.4" fill="${C.walL}" stroke="${NO}" stroke-width="1.4"/><rect x="5.3" y="-14" width="3.2" height="13.4" rx="1.4" fill="${C.walL}" stroke="${NO}" stroke-width="1.4"/>`);
    // a tomato pincushion with two pins in it
    s += at(0.58, sh(10) + `<path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="${NO}" stroke-width="2.4"/><path d="M-3,-11 L-7,-20 M4,-11 L8,-19" stroke="#d4cdbc" stroke-width="1"/>` +
      `<circle cx="-7.2" cy="-20.4" r="2" fill="${C.brass}" stroke="${NO}" stroke-width="1"/><circle cx="8.2" cy="-19.4" r="2" fill="#c9b3cc" stroke="${NO}" stroke-width="1"/>` +
      `<ellipse cx="0" cy="-7" rx="10" ry="7" fill="#a8564a" stroke="${NO}" stroke-width="1.6"/><path d="M-4,-13 Q-6,-7 -4,-1 M4,-13 Q6,-7 4,-1 M0,-14 V0" fill="none" stroke="#86423a" stroke-width="1.2"/>` +
      `<path d="M-3,-13.6 L0,-12 L3,-13.6 L1.4,-15.6 L-1.4,-15.6 Z" fill="#a9b48e" stroke="${NO}" stroke-width="1"/>`);
    // a candle stub in a brass dish, a small flame and its soft glow
    s += at(0.8, `<circle cx="0" cy="-20" r="13" fill="#ffb43d" opacity=".09"/>` + sh(12) +
      `<path d="M8,-3 a4,4 0 1 1 6,-2" fill="none" stroke="${NO}" stroke-width="3.6"/><path d="M8,-3 a4,4 0 1 1 6,-2" fill="none" stroke="${C.brass}" stroke-width="1.8"/>` +
      `<ellipse cx="0" cy="-2.4" rx="10.5" ry="3.2" fill="${C.brass}" stroke="${NO}" stroke-width="1.6"/>` +
      `<path d="M-4.4,-3 V-13 Q0,-14.4 4.4,-13 V-3 Z" fill="#e8dcc0" stroke="${NO}" stroke-width="1.4"/><path d="M1.6,-13.4 V-8.6 a1.2,1.2 0 0 0 2.4,0 V-12.6" fill="#d8c8a6"/>` +
      `<path d="M0,-13.6 V-16" stroke="${NO}" stroke-width="1.2"/><path class="flame" d="M0,-25 C3,-21 3.4,-17.6 0,-16.4 C-3.4,-17.6 -3,-21 0,-25 Z" fill="#ffb43d"/><path d="M0,-21.4 C1.4,-19.6 1.4,-18 0,-17.4 C-1.4,-18 -1.4,-19.6 0,-21.4 Z" fill="${C.moon}"/>`);
    return s;
  }

  // ---------- small drawings: the look switch's pictures, the plate ornament ----------
  // Baba's head, as the toggle's picture: cute (two button eyes) or worn (one eye X-stitched, a loose thread)
  function babaHead(worn) {
    let s = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="9.5" cy="10" r="6.4" fill="#8983aa" stroke="${O}" stroke-width="2.4"/><circle cx="30.5" cy="10" r="6.4" fill="#8983aa" stroke="${O}" stroke-width="2.4"/>` +
      `<circle cx="9.5" cy="10" r="3" fill="#c9b3cc"/><circle cx="30.5" cy="10" r="3" fill="#c9b3cc"/>` +
      `<ellipse cx="20" cy="22" rx="15.5" ry="13.5" fill="#8983aa" stroke="${O}" stroke-width="2.4"/>` +
      `<ellipse cx="20" cy="27" rx="6.4" ry="4.8" fill="#d2a77c"/><path d="M17.4,24.6 Q20,23.4 22.6,24.6 Q21,27 20,27 Q19,27 17.4,24.6 Z" fill="#4a3a44"/>` +
      `<circle cx="10.5" cy="27" r="2.2" fill="#ffb0c0"/><circle cx="29.5" cy="27" r="2.2" fill="#ffb0c0"/>` +
      `<ellipse cx="14" cy="20.5" rx="1.9" ry="2.8" fill="${O}"/>`;
    s += worn ? xStitch(26, 20.4, false, 1.5, 1.4, 1.1) + `<path d="M34.6,24 q3,2 1.6,5.4 q-1,2.4 1.4,4" fill="none" stroke="${T}" stroke-width="1.5" stroke-linecap="round"/>`
      : `<ellipse cx="26" cy="20.5" rx="1.9" ry="2.8" fill="${O}"/>`;
    return s + `</svg>`;
  }

  window.ATTIC = { spooky, caseSvg, nook, room, babaHead, C, O, NO, T };
})();
