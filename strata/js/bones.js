/* Strata: the bone kit and the skeleton registry. Every creature's drawing lives in a group file (bones-1.js ...),
 * which adds it with STRATA_ART.add(id, def). The kit is the same bone style as the old dig game's (strata/js/dino-art.js,
 * copied so the game works offline in its own folder): flat bone fills, the one outline #7a4e32, round joins, the
 * soft-outline "ghost" for a missing piece, and the masked bone texture. Skeletons face right in a 240 x 130 space
 * (ground at about y 126) unless a creature gives its own box.
 *
 *   STRATA_ART.skeleton(id, foundPieceIds, { ground }) -> a whole skeleton <svg>, missing pieces as soft outlines
 *   STRATA_ART.find(pieceId, { ghost })                 -> one piece in its own box (the fossil in the rock, the tray)
 *   STRATA_ART.piece(pieceId, ghost)                    -> a piece's inside, in its skeleton's space
 *   STRATA_ART.box(pieceId), .skelBox(id), .chatter(id), .has(id), .ids(), .kit (the helpers, for the group files)
 * Piece ids are "<creature>-<piece>" (creature ids have no "-"). A creature with no drawing is left out everywhere. */
window.STRATA_ART = (() => {
  "use strict";
  const O = "#7a4e32", LW = 1.6;
  const f = (n) => Math.round(n * 100) / 100;
  let uid = 0;
  // the colours of a drawing; the "ghost" set draws the same shapes as a soft outline for a missing piece
  const SOLID = { O, bone: "#f5e7c8", bone2: "#e6cfa3", far: "#e9d6ae", hole: "#b88a64", plate: "#e8c991", ghost: false };
  const GHOST = { O: "#e0cfb2", bone: "#f8f2e6", bone2: "#f2e9d8", far: "#f8f2e6", hole: "#f2e9d8", plate: "#f2e9d8", ghost: true };

  // ---------- bones ----------
  // a tube: a brown stroke with a bone-coloured core, round ends (vertebrae, ribs, little bones)
  const tube = (k, d, w, c) => `<path d="${d}" fill="none" stroke="${k.O}" stroke-width="${f(w + LW * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${c || k.bone}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a long bone with two knobbly ends, drawn as one outline then one fill so the knobs join the shaft
  function bone(k, x1, y1, x2, y2, w, c, plainEnds) {
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r = w * 0.42, off = w * 0.36;
    const ends = [[x1, y1], [x2, y2]].flatMap(([x, y]) => [[x + nx * off, y + ny * off], [x - nx * off, y - ny * off]]);
    const d = `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}`, sx = nx * w * 0.16, sy = ny * w * 0.16;
    // the shaft's shaded side (a flat darker tone, no outline) and a worn groove near each end
    const shade = `M${f(x1 + dx * 0.2 + sx)} ${f(y1 + dy * 0.2 + sy)}L${f(x2 - dx * 0.2 + sx)} ${f(y2 - dy * 0.2 + sy)}`;
    const ring = (t) => { const x = x1 + dx * t, y = y1 + dy * t; return `M${f(x + nx * w * 0.3)} ${f(y + ny * w * 0.3)}L${f(x - nx * w * 0.3)} ${f(y - ny * w * 0.3)}`; };
    return ends.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r + LW)}" fill="${k.O}"/>`).join("") +
      `<path d="${d}" stroke="${k.O}" stroke-width="${f(w * 0.72 + LW * 2)}" stroke-linecap="round" fill="none"/>` +
      ends.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c || k.bone}"/>`).join("") +
      `<path d="${d}" stroke="${c || k.bone}" stroke-width="${f(w * 0.72)}" stroke-linecap="round" fill="none"/>` +
      `<path d="${shade}" stroke="${k.bone2}" stroke-width="${f(w * 0.24)}" stroke-linecap="round" fill="none"/>` +
      (plainEnds ? "" : `<path d="${ring(0.13)}${ring(0.87)}" stroke="${k.bone2}" stroke-width="${f(Math.max(0.8, w * 0.1))}" stroke-linecap="round" fill="none"/>`);
  }
  // a point along a polyline, t from 0 to 1, with its direction
  function along(pts, t) {
    const segs = []; let tot = 0;
    for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segs.push(l); tot += l; }
    let d = t * tot;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i] || i === segs.length - 1) {
        const p = Math.min(1, d / (segs[i] || 1)), a = pts[i], b = pts[i + 1];
        return { x: a[0] + (b[0] - a[0]) * p, y: a[1] + (b[1] - a[1]) * p, dx: (b[0] - a[0]) / (segs[i] || 1), dy: (b[1] - a[1]) / (segs[i] || 1) };
      }
      d -= segs[i];
    }
    return { x: pts[0][0], y: pts[0][1], dx: 1, dy: 0 };
  }
  // a row of vertebrae along a path, from w0 to w1 thick: each an hourglass with flared ends, its lower half in a
  // shaded tone, a joint line, and a little spine on top
  function chain(k, pts, n, w0, w1, spike = 0.9, c) {
    let spikes = "", bodies = "";
    for (let i = 0; i < n; i++) {
      const w = w0 + (w1 - w0) * (n > 1 ? i / (n - 1) : 0);
      const a = along(pts, (i + 0.1) / n), b = along(pts, (i + 0.9) / n), m = along(pts, (i + 0.5) / n);
      let nx = -m.dy, ny = m.dx; if (ny > 0) { nx = -nx; ny = -ny; }
      if (spike > 0) spikes += tube(k, `M${f(m.x)} ${f(m.y)}l${f(nx * w * spike - m.dx * w * 0.25)} ${f(ny * w * spike - m.dy * w * 0.25)}`, w * 0.42, c);
      const h = w / 2, q = w * 0.34, P = (p, s2) => `${f(p.x + nx * s2)} ${f(p.y + ny * s2)}`;
      bodies += `<path d="M${P(a, h)}Q${P(m, q)} ${P(b, h)}L${P(b, -h)}Q${P(m, -q)} ${P(a, -h)}Z" fill="${c || k.bone}" stroke="${k.O}" stroke-width="${LW}" stroke-linejoin="round"/>` +
        `<path d="M${P(a, -h * 0.15)}Q${P(m, -q * 0.15)} ${P(b, -h * 0.15)}L${P(b, -h + 0.9)}Q${P(m, -q + 0.9)} ${P(a, -h + 0.9)}Z" fill="${k.bone2}"/>` +
        (w > 5 ? `<path d="M${P(m, q * 0.7)}L${P(m, -q * 0.7)}" stroke="${k.bone2}" stroke-width="1" stroke-linecap="round"/>` : "");
    }
    return spikes + bodies;
  }
  // a short, thick column leg (thigh and shin) with a round foot pad: for the low, sturdy armoured dinosaur
  function column(k, x, top, w, far) {
    const c = far ? k.far : k.bone;
    return bone(k, x, top, x + 1.5, top + 14, w, c, true) + bone(k, x + 1.5, top + 14, x, top + 26, w * 0.9, c, true) +
      shape(k, `M${x - w * 0.62} ${top + 30}C${x - w * 0.6} ${top + 26} ${x + w * 0.6} ${top + 26} ${x + w * 0.7} ${top + 30}Z`, c);
  }
  // a long neck's cervical ribs: thin rods running along under each vertebra, so it reads as bone, not beads
  function neckRibs(k, pts, n, w0, w1) {
    let out = "";
    for (let i = 0; i < n; i++) {
      const w = w0 + (w1 - w0) * (n > 1 ? i / (n - 1) : 0), a = along(pts, (i + 0.05) / n), b = along(pts, Math.min(1, (i + 1.25) / n));
      let nx = -a.dy, ny = a.dx; if (ny < 0) { nx = -nx; ny = -ny; }
      out += tube(k, `M${f(a.x + nx * w * 0.55)} ${f(a.y + ny * w * 0.55)}L${f(b.x + nx * w * 0.5)} ${f(b.y + ny * w * 0.5)}`, 1.6);
    }
    return out;
  }
  // ribs hang from the spine and curve back a little; each rib's shade runs along its own curve, on its back edge,
  // kept well inside the rib's outline
  function ribs(k, pts, xs, lens, w = 3) {
    return xs.map((x, i) => {
      const p = along(pts, (x - pts[0][0]) / (pts[pts.length - 1][0] - pts[0][0])), L = lens[i];
      const P0 = [p.x, p.y + 3], P1 = [p.x + L * 0.32, p.y + L * 0.5], P2 = [p.x - L * 0.12, p.y + L];
      const d = `M${f(P0[0])} ${f(P0[1])}Q${f(P1[0])} ${f(P1[1])} ${f(P2[0])} ${f(P2[1])}`;
      let sh = "";
      for (let j = 0; j <= 10; j++) {
        const t = 0.14 + (0.72 * j) / 10, u = 1 - t;
        const x0 = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], y0 = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
        const dx = 2 * u * (P1[0] - P0[0]) + 2 * t * (P2[0] - P1[0]), dy = 2 * u * (P1[1] - P0[1]) + 2 * t * (P2[1] - P1[1]), l = Math.hypot(dx, dy) || 1;
        let nx = -dy / l, ny = dx / l; if (nx > 0) { nx = -nx; ny = -ny; }   // the rib's back (left) edge
        sh += (j ? "L" : "M") + f(x0 + nx * w * 0.2) + " " + f(y0 + ny * w * 0.2);
      }
      return tube(k, d, w) + `<path d="${sh}" fill="none" stroke="${k.bone2}" stroke-width="${f(w * 0.28)}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join("");
  }
  // a leg: thigh, shin and foot, with a little toe bump
  function leg(k, hip, knee, ankle, toe, w, far) {
    const c = far ? k.far : k.bone;
    return bone(k, hip[0], hip[1], knee[0], knee[1], w, c) + bone(k, knee[0], knee[1], ankle[0], ankle[1], w * 0.8, c) +
      tube(k, `M${f(ankle[0])} ${f(ankle[1])}L${f(toe[0])} ${f(toe[1])}`, w * 0.5, c) + tube(k, `M${f(ankle[0])} ${f(ankle[1])}L${f(toe[0] - 2)} ${f(toe[1] + 2)}`, w * 0.42, c);
  }
  const shape = (k, d, fill, w = LW) => `<path d="${d}" fill="${fill || k.bone}" stroke="${k.O}" stroke-width="${f(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const hole = (k, cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${k.hole}"/>`;
  // a deep eye socket: the opening, then a darker hollow inside it
  const socket = (k, cx, cy, rx, ry) => hole(k, cx, cy, rx, ry) + `<ellipse cx="${f(cx + rx * 0.12)}" cy="${f(cy + ry * 0.18)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.58)}" fill="${k.ghost ? k.hole : "#94664a"}"/>`;
  const suture = (k, d) => `<path d="${d}" fill="none" stroke="${k.ghost ? k.bone2 : "#d2b582"}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>`;
  const shadeLine = (k, d, w = 3) => `<path d="${d}" fill="none" stroke="${k.bone2}" stroke-width="${w}" stroke-linecap="round"/>`;
  // a row of rounded little teeth along an edge from (x0, y0) to (x1, y1); dir 1 points down, -1 up
  function teeth(k, x0, y0, x1, y1, size, dir) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (size * 1.25)));
    let d = "";
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, h = size * (i % 3 === 1 ? 1.2 : 1) * dir;
      d += `M${f(x - size * 0.42)} ${f(y)}Q${f(x - size * 0.2)} ${f(y + h)} ${f(x + size * 0.1)} ${f(y + h * 1.05)}Q${f(x + size * 0.3)} ${f(y + h * 0.5)} ${f(x + size * 0.42)} ${f(y)}Z`;
    }
    return `<path d="${d}" fill="${k.ghost ? k.bone : "#fffaf0"}" stroke="${k.O}" stroke-width="1.1" stroke-linejoin="round"/>`;
  }
  // a skull: the jaw (in its own group, so it can chatter round its hinge) then the head over it
  const skullOf = (jaw, head, hx, hy) => (k) => `<g class="fd-jaw" data-hx="${hx}" data-hy="${hy}">${jaw(k)}</g>${head(k)}`;

  const SKEL_BOX = [0, 0, 240, 130];
  // Bone texture. The drawing is copied into a mask (bone white; outlines, holes and soft-outline parts black), and a
  // repeating tile of flat pits, worn nicks and grain dashes is laid through it, so the texture sits only on real bone.
  const DARK = new Set(["#f4e4c3", O, "#b88a64", "#94664a", "#5a3e2a", GHOST.O, GHOST.bone, GHOST.bone2, GHOST.far, "#f2e9d8", "#d2b582"]);
  function textured(svg, box) {
    if (!/fill="#f5e7c8"|stroke="#f5e7c8"|fill="#e9d6ae"|stroke="#e9d6ae"/.test(svg)) return svg;   // nothing solid to texture
    const n = ++uid, m = "sfm" + n, p = "sfp" + n;
    const mask = svg.replace(/(fill|stroke)="([^"]+)"/g, (all, a, c) => (c === "none" ? all : `${a}="${DARK.has(c) ? "#000" : "#fff"}"`))
      .replace(/ class="fd-jaw"/g, "");
    const [x, y, w, h] = box;
    return svg + `<defs><mask id="${m}" maskUnits="userSpaceOnUse" x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}">${mask}</mask>` +
      `<pattern id="${p}" patternUnits="userSpaceOnUse" width="13" height="11" patternTransform="rotate(-18)">` +
      `<ellipse cx="2.4" cy="2.6" rx=".85" ry=".65" fill="#ddc597"/><ellipse cx="8.6" cy="7.4" rx=".55" ry=".45" fill="#ddc597"/>` +
      `<path d="M5.2 1.8H8.4M1.4 7.6H3.8M9.6 3.8H11.6" stroke="#e5cfa4" stroke-width=".7" stroke-linecap="round"/><circle cx="11.4" cy="9.6" r=".4" fill="#d3b886"/></pattern></defs>` +
      `<rect x="${x - 10}" y="${y - 10}" width="${w + 20}" height="${h + 20}" fill="url(#${p})" mask="url(#${m})"/>`;
  }

  // ---------- a few more bones for Strata's creatures (wings, flippers, sails, feather prints) ----------
  // a hand or foot of little bones fanning out from (x, y): list of [dx, dy] tips, each a tapering tube
  function digits(k, x, y, tips, w = 2.2, c) {
    return tips.map(([dx, dy], i) => tube(k, `M${f(x)} ${f(y)}L${f(x + dx * 0.55)} ${f(y + dy * 0.55)}L${f(x + dx)} ${f(y + dy)}`, w * (1 - i * 0.06), c)).join("");
  }
  // a paddle flipper: a fan of short finger rows from a root (x, y), pointing along angle a (degrees), n rows long L
  function flipper(k, x, y, a, L, n = 4, w = 3, c) {
    const t = (a * Math.PI) / 180, ux = Math.cos(t), uy = Math.sin(t), nx = -uy, ny = ux;
    let out = "";
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * w * 1.15, len = L * (1 - Math.abs(i - (n - 1) / 2) * 0.16);
      const bx = x + nx * s * 0.4, by = y + ny * s * 0.4, ex = x + ux * len + nx * s, ey = y + uy * len + ny * s;
      const steps = Math.max(3, Math.round(len / (w * 1.9)));
      for (let j = 0; j < steps; j++) {
        const p0 = j / steps, p1 = (j + 0.78) / steps;
        out += tube(k, `M${f(bx + (ex - bx) * p0)} ${f(by + (ey - by) * p0)}L${f(bx + (ex - bx) * p1)} ${f(by + (ey - by) * p1)}`, w * (1 - j / (steps * 2.2)), c);
      }
    }
    return out;
  }
  // a soft print in the stone (feathers, a wing membrane, skin): a flat pale shape with no outline, drawn under bones
  const imprint = (k, d, c) => k.ghost ? "" : `<path d="${d}" fill="${c || "#e2cfa6"}"/>`;
  // a fan of feather prints from a bone line: n feathers along pts, each length L pointing at angle a (degrees)
  function feathers(k, pts, n, L, a, c) {
    if (k.ghost) return "";
    let out = "";
    for (let i = 0; i < n; i++) {
      const p = along(pts, (i + 0.5) / n), t = ((a + i * 1.5) * Math.PI) / 180, len = L * (0.75 + 0.25 * Math.sin((i / n) * Math.PI));
      const ex = p.x + Math.cos(t) * len, ey = p.y + Math.sin(t) * len;
      out += `<path d="M${f(p.x)} ${f(p.y)}Q${f((p.x + ex) / 2 + 2)} ${f((p.y + ey) / 2 - 2)} ${f(ex)} ${f(ey)}" fill="none" stroke="${c || "#d8c194"}" stroke-width="3.4" stroke-linecap="round"/>`;
    }
    return out;
  }
  // tall neural spines (for sails): from each point along pts, a spine of height h[i] leaning lean
  function spines(k, pts, hs, w = 2.4, lean = 0.12, c) {
    return hs.map((h, i) => { const p = along(pts, (i + 0.5) / hs.length); return tube(k, `M${f(p.x)} ${f(p.y)}L${f(p.x - h * lean)} ${f(p.y - h)}`, w, c); }).join("");
  }

  // ---------- the creatures: each group file adds its own with STRATA_ART.add(id, def) ----------
  // def: { box: [x, y, w, h] (default 0 0 240 130, ground about y 126), toe: feet y (default 126),
  //        order: [part names, drawn first to last], parts: { name: (k) => svg }, pieces: { piece: { parts: [names], box? } },
  //        pose: "stand" | "swim" | "fly" (the museum mounts swimmers and fliers on rods) }
  const DEFS = {};
  const add = (id, def) => { DEFS[id] = def; };
  const has = (id) => !!DEFS[id];
  const skelBox = (id) => ((DEFS[id] && DEFS[id].box) || SKEL_BOX).slice();
  const splitId = (id) => { const i = id.lastIndexOf("-"); return [id.slice(0, i), id.slice(i + 1)]; };
  const partsOf = (D) => D.order || Object.keys(D.parts);
  function pieceInner(id, ghost) {
    const [set, part] = splitId(id), D = DEFS[set], p = D && D.pieces[part];
    if (!p) return "";
    const k = ghost ? GHOST : SOLID;
    const raw = partsOf(D).filter((n) => p.parts.includes(n) && D.parts[n]).map((n) => D.parts[n](k)).join("");
    return ghost ? raw : textured(raw, box(id));
  }
  // a whole skeleton: found pieces solid, missing ones a soft outline. opts.ground false: no contact shadow
  function skeleton(setId, foundIds, opts = {}) {
    const D = DEFS[setId]; if (!D) return "";
    const vb = skelBox(setId), have = new Set(foundIds || []);
    const pieceOf = {}; Object.entries(D.pieces).forEach(([pn, p]) => p.parts.forEach((n) => { pieceOf[n] = setId + "-" + pn; }));
    // opts.fade: the missing pieces drawn fainter still (the museum wing, where a found bone must stand out)
    const body = partsOf(D).filter((n) => D.parts[n] && pieceOf[n]).map((n) => { const got = have.has(pieceOf[n]), d = D.parts[n](got ? SOLID : GHOST); return !got && opts.fade ? `<g opacity=".42">${d}</g>` : d; }).join("");
    const toe = D.toe || 126, cx = vb[0] + vb[2] / 2;
    const shadow = opts.ground === false || D.pose === "swim" || D.pose === "fly" ? "" : `<ellipse cx="${f(cx)}" cy="${toe}" rx="${f(vb[2] * 0.4)}" ry="4" fill="#5a3e2a" opacity=".09"/>`;
    return `<svg viewBox="${vb.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${shadow}${textured(body, [vb[0], vb[1] - 10, vb[2], vb[3] + 20])}</svg>`;
  }
  // a piece's own box: declared, or measured once in the page (a hidden <svg>) and kept
  const MEASURED = {};
  function box(id) {
    const [set, part] = splitId(id), D = DEFS[set], p = D && D.pieces[part];
    if (!p) return [0, 0, 40, 40];
    if (p.box) return p.box;
    if (MEASURED[id]) return MEASURED[id];
    let b = null;
    try {
      const host = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      host.setAttribute("style", "position:absolute;left:-9999px;top:0;width:10px;height:10px;visibility:hidden");
      host.innerHTML = pieceInner(id, true); document.body.appendChild(host);
      const r = host.getBBox(); host.remove();
      if (r.width > 0) b = [f(r.x - 3), f(r.y - 3), f(r.width + 6), f(r.height + 6)];
    } catch (e) { b = null; }
    return (MEASURED[id] = b || skelBox(set));
  }
  const find = (id, o = {}) => { const b = box(id); return `<svg viewBox="${b.join(" ")}" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true">${pieceInner(id, o.ghost)}</svg>`; };
  // the skull alone, for the win's chattering skull (its jaw is the .fd-jaw group, if it has one)
  function chatter(setId) { const D = DEFS[setId]; if (!D) return ""; const pn = D.pieces.skull ? "skull" : Object.keys(D.pieces)[0]; return find(setId + "-" + pn); }
  const kit = { O, LW, f, tube, bone, along, chain, column, neckRibs, ribs, leg, shape, hole, socket, suture, shadeLine, teeth, skullOf, digits, flipper, imprint, feathers, spines, SOLID, GHOST };
  return { add, has, kit, skeleton, piece: pieceInner, find, box, skelBox, chatter, DEFS, ids: () => Object.keys(DEFS) };
})();
