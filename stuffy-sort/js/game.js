// Stuffy Sort: the game. Honey oak bookcase with rules carved into each plank, four ghost seats per shelf,
// a toy bin below. Tap a plushie then a seat (or drag). No timer, no move limit, free undo, gentle feedback.
// Endless only (house rule, 2026-12-27: games that make their own puzzles have no numbered packs): each puzzle is made
// fresh in the browser by js/engine.js (SHELF.generate, a few milliseconds; Hard about a tenth of a second at most).
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const O = "#7a4e32";
  const SND = window.STUFFY_SOUND;
  const play = (k, n) => SND.play(k, n);
  const buzz = (k, at) => SND.buzz(k, at);   // haptics in the iPhone app (nothing on the website)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => play("tap"));

  // ---------- colours and drawing bits ----------
  const COL = { red: "#e5534b", blue: "#7fb6e8", yellow: "#f5bf4f", green: "#8cc98a" };
  const DARK = { red: "#c4463e", blue: "#5b8fc4", yellow: "#d9a63e", green: "#5f9e6a" };
  // honey oak (Jaime, 2026-12-31: the richer oak from mock B, the old one read pale and washed out)
  const OAK = { frame: "#d08a4a", dark: "#a8693a", top: "#eab06f", grainC: "#b06f3a", back: "#e9bd85", seam: "#d29a5c", ghostFill: "#f4d6a8", ghostLine: "#b98250", carve: "#8a5428" };
  const VB = [-34, -50, 268, 306], GROUND = 254;          // plushie art box; soles rest on y = GROUND
  const heartP = (x, y, k) => `M${x},${y + 6 * k} C${x - 9 * k},${y - 1 * k} ${x - 7 * k},${y - 9 * k} ${x},${y - 4 * k} C${x + 7 * k},${y - 9 * k} ${x + 9 * k},${y - 1 * k} ${x},${y + 6 * k} Z`;
  let UID = 0;
  const uniq = (svg) => { const n = ++UID; return svg.replace(/id="([^"]+)"/g, `id="$1-u${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-u${n})`).replace(/href="#([^"]+)"/g, `href="#$1-u${n}"`); };
  // milk and a cookie jar (mock-ups for Jaime): "shoulders" = flat shoulders either side of a scalloped arch on the crown,
  // "bin" = sitting on the toy bin's rim; ?treats=0 for none
  const TQ = (location.search.match(/[?&]treats=(\w+)/) || [])[1];
  const TREATS = !window.COOKIES || TQ === "0" ? "" : TQ === "bin" ? "bin" : TQ === "shoulders" ? "shoulders" : "nook";
  // where the crown's carved heart goes with the nook (mock-ups): "two" = a heart either side, "low" = one, small, under the treats, "jar" = the jar's knob
  // the bookcase glow-up (mock-up): ?case=classic for the plain one
  const GLOW = !/[?&]case=classic\b/.test(location.search);
  const HEART = (location.search.match(/[?&]heart=(\w+)/) || [])[1] || "two";
  const JAR_COOKIES = ["jamSwirl", "chocChip", "pbCross", "chocDip-scallop"];   // Jaime's four: they read as cookies at a glance
  const COOKIE_KEYS = JAR_COOKIES;
  // the look (house theme toggle, 2026-12-31): "cute" is the bedtime bookcase, always the first visit; "attic" is the
  // attic at midnight (js/attic.js). The last pick is kept in its own key; the puzzle and its save don't change.
  const LOOK_KEY = "stuffy-sort-look";
  let LOOK = (() => { try { return window.ATTIC && localStorage.getItem(LOOK_KEY) === "attic" ? "attic" : "cute"; } catch (e) { return "cute"; } })();
  const ATT = () => LOOK === "attic";
  // one plushie: the baked drawing, its bow tie in the puzzle's colour, every id made unique for this copy
  const BASE = {};
  function plushBase(id) {
    const k = LOOK + ":" + id;
    if (!BASE[k]) {
      // a bigger bow tie (Jaime: the colours were hard to see at shelf size); it grows from under the chin
      let s = PLUSH[id].replace(/(<path d="M100,170 L78,157[\s\S]*?<circle cx="100" cy="170"[^>]*><\/circle>)/, '<g transform="translate(100 168) scale(1.32) translate(-100 -168)">$1</g>');
      if (ATT()) s = ATTIC.spooky(s, id);   // worn: an X-stitched eye, a patch or stuffing, a pin or a loose thread
      BASE[k] = s;
    }
    return BASE[k];
  }
  function plushSvg(p) {
    const n = ++UID;
    return plushBase(p.id)
      .replace(/@BOW@/g, COL[p.tie])
      .replace(/id="([^"]+)"/g, `id="$1-s${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-s${n})`).replace(/href="#([^"]+)"/g, `href="#$1-s${n}"`)
      .replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
  }
  // a ghost seat: a soft plushie-shaped space, no ears (Jaime's pick), dashed outer edge
  const GHOSTS = {};
  // the lower shelf is backed in slate-blue felt (Jaime, 2026-12-31, from mock B): its seats are slate too
  const FELT = { back: "#3b4f7e", stitch: "#f6e2bd", ghostFill: "#4a5f90", ghostLine: "#a9b8de" };
  const ghostSvg = (felt) => GHOSTS[LOOK + felt] || (GHOSTS[LOOK + felt] = ((line, fill) => {
    const sh = [`<ellipse cx="100" cy="114" rx="68" ry="60"/>`, `<ellipse cx="54" cy="188" rx="15" ry="26" transform="rotate(28 54 188)"/>`,
      `<ellipse cx="146" cy="188" rx="15" ry="26" transform="rotate(-28 146 188)"/>`, `<ellipse cx="100" cy="202" rx="46" ry="42"/>`,
      `<circle cx="58" cy="238" r="17"/>`, `<circle cx="142" cy="238" r="17"/>`].join("");
    return `<svg viewBox="${VB.join(" ")}" aria-hidden="true"><g class="gl" fill="none" stroke="${line}" stroke-width="9" stroke-dasharray="16 13" stroke-linecap="round">${sh}</g><g class="gf" fill="${fill}">${sh}</g></svg>`;
  })(ATT() ? "#6f6792" : felt ? FELT.ghostLine : OAK.ghostLine, ATT() ? "#463e60" : felt ? FELT.ghostFill : OAK.ghostFill));

  // rule chip icons (flat, outlined)
  const sv = (w, inner, h = 20) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  const ICON = {
    only: sv(14, `<path d="M2,10 L6,15 L12,4" fill="none" stroke="#fff3d6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`),
    no: (inner) => sv(18, `<circle cx="9" cy="10" r="6.8" fill="#fffaf3" stroke="#e5534b" stroke-width="2.6"/><path d="M4.4,14.6 L13.6,5.4" stroke="#e5534b" stroke-width="2.6" stroke-linecap="round"/>`) + inner,
    tie: (c) => sv(24, `<path d="M12,10 L2,4 L2,16 Z M12,10 L22,4 L22,16 Z" fill="${COL[c]}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><rect x="9" y="7" width="6" height="6" rx="2" fill="${DARK[c]}" stroke="${O}" stroke-width="1.6"/>`),
    bear: sv(22, `<circle cx="5" cy="6" r="4" fill="#c99a6a" stroke="${O}" stroke-width="1.8"/><circle cx="17" cy="6" r="4" fill="#c99a6a" stroke="${O}" stroke-width="1.8"/><circle cx="11" cy="12" r="7" fill="#c99a6a" stroke="${O}" stroke-width="1.8"/><ellipse cx="11" cy="14.5" rx="3.2" ry="2.4" fill="#fbe7cf"/><circle cx="11" cy="13.6" r="1" fill="${O}"/>`),
    rodent: sv(22, `<circle cx="4.5" cy="7" r="4.5" fill="#e4dace" stroke="${O}" stroke-width="1.8"/><circle cx="17.5" cy="7" r="4.5" fill="#e4dace" stroke="${O}" stroke-width="1.8"/><circle cx="4.5" cy="7" r="2" fill="#ffb0c0"/><circle cx="17.5" cy="7" r="2" fill="#ffb0c0"/><ellipse cx="11" cy="13" rx="6" ry="6" fill="#e4dace" stroke="${O}" stroke-width="1.8"/><circle cx="11" cy="14" r="1.3" fill="${O}"/><path d="M5,14 L1.5,13.2 M5,15.6 L1.8,16.4 M17,14 L20.5,13.2 M17,15.6 L20.2,16.4" stroke="${O}" stroke-width="1.1" stroke-linecap="round"/>`),
    cat: sv(22, `<path d="M4,13 L3.5,3 L9,7 H13 L18.5,3 L18,13 Z" fill="#f2a468" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="11" cy="13" rx="7.5" ry="6" fill="#f2a468" stroke="${O}" stroke-width="1.8"/><path d="M1,13 L6,14 M1,16 L6,15.5 M21,13 L16,14 M21,16 L16,15.5" stroke="${O}" stroke-width="1.2" stroke-linecap="round"/><circle cx="11" cy="14" r="1" fill="${O}"/>`),
    whisk: sv(24, `<ellipse cx="12" cy="11" rx="6" ry="5" fill="#fbe7cf" stroke="${O}" stroke-width="1.8"/><circle cx="12" cy="9.5" r="1.4" fill="${O}"/><path d="M8,10 L1,8 M8,12 L1,12.5 M8,13.5 L2,16 M16,10 L23,8 M16,12 L23,12.5 M16,13.5 L22,16" stroke="${O}" stroke-width="1.4" stroke-linecap="round"/>`),
    round: sv(26, `<circle cx="6" cy="8" r="5" fill="#fbe7cf" stroke="${O}" stroke-width="1.8"/><circle cx="20" cy="8" r="5" fill="#fbe7cf" stroke="${O}" stroke-width="1.8"/><path d="M2,19 C4,10 22,10 24,19 Z" fill="#fbe7cf" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`),
    pointy: sv(26, `<path d="M2,15 L4,2 L11,10 Z M24,15 L22,2 L15,10 Z" fill="#fbe7cf" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M2,19 C4,10 22,10 24,19 Z" fill="#fbe7cf" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`),
  };
  function chipIcon(c) {
    if (c.k === "tie") return ICON.tie(c.v);
    if (c.k === "fam") return ICON[c.v];
    if (c.k === "ears") return ICON[c.v];
    if (c.k === "whisk") return ICON.whisk;
    return "";
  }
  function chipInner(r) {
    if (r.t === "only") return ICON.only + r.chips.map(chipIcon).join(`<span class="or">or</span>`);
    if (r.t === "no") return ICON.no(chipIcon(r.chip));
    if (r.t === "exactly") return `<span class="n">=${r.n}</span>` + chipIcon(r.chip);
    if (r.t === "atleast") return `<span class="n">${r.n}+</span>` + chipIcon(r.chip);
    return "";
  }
  const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const ruleWords = (r) => cap1(SHELF.ruleText(r));

  // ---------- puzzles ----------
  const LV = ["easy", "medium", "hard"];
  const FR = {}; SHELF.FRIENDS.forEach((f) => { FR[f.id] = f; });
  // a fresh puzzle, kept in the save as { p: [friend, bow-tie colour], s: each shelf's rules, a: the answer }
  function fresh(lv) {
    for (let k = 0; k < 20; k++) {
      const g = SHELF.generate(lv, (Math.random() * 2 ** 31) >>> 0, 1500);
      if (g) return { p: g.plushies.map((x) => [x.id, x.tie]), s: g.shelves.map((sh) => sh.rules), a: g.solution.slice() };
    }
    return null;
  }
  // a saved puzzle is only used if it can still be drawn and answered
  const okPuz = (d) => !!d && typeof d === "object" && Array.isArray(d.p) && Array.isArray(d.s) && Array.isArray(d.a) && d.p.length > 0 &&
    d.a.length === d.p.length && d.p.every((x) => Array.isArray(x) && Object.hasOwn(FR, x[0]) && typeof x[1] === "string") &&
    d.s.length > 0 && d.s.every((r) => Array.isArray(r) && r.every((q) => q && typeof q === "object" && typeof q.t === "string")) &&
    d.a.every((v) => Number.isInteger(v) && v >= 0 && v < d.s.length) && (() => { try { return SHELF.isSolution(load("easy", d), d.a); } catch (e) { return false; } })();
  function load(lv, d) {
    const plushies = d.p.map(([id, tie]) => Object.assign({}, FR[id], { tie }));
    return { level: lv, open: true, plushies, shelves: d.s.map((rules) => ({ cap: 4, rules })), solution: d.a.slice() };
  }

  // ---------- saved progress ----------
  const KEY = "stuffy-sort-v1";
  const save = (() => { const b = { lv: "easy", cur: {}, count: {}, sound: true }; try { const o = JSON.parse(localStorage.getItem(KEY) || "{}"); return Object.assign(b, o && typeof o === "object" && !Array.isArray(o) ? o : {}); } catch (e) { return b; } })();
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };
  SND.on = save.sound !== false;
  if (save.picks !== 2) { delete save.winSound; delete save.winFx; save.picks = 2; }   // Jaime chose squeaks + heart wave: forget earlier lab tries
  if (save.winSound) SND.win = save.winSound;
  // a damaged save can't stop the game: anything unreadable goes back to the start
  const isObj = (o) => !!o && typeof o === "object" && !Array.isArray(o);
  if (!LV.includes(save.lv)) save.lv = "easy";
  for (const k of ["cur", "count", "bestTimes"]) if (!isObj(save[k])) save[k] = {};
  // endless only now (Jaime, 2026-12-27): an old save's puzzle numbers and solved marks are let go quietly; how many
  // it solved stays, as the count the Arcade page reads
  if ("idx" in save || "solved" in save || "packs" in save) {
    const was = isObj(save.solved) ? save.solved : {};
    for (const lv of LV) if (Array.isArray(was[lv]) && !(save.count[lv] > 0)) save.count[lv] = was[lv].length;
    delete save.idx; delete save.solved; delete save.packs; delete save.owed;
  }
  for (const lv of LV) {
    if (!okPuz(save.cur[lv])) delete save.cur[lv];
    if (!(Number.isInteger(save.count[lv]) && save.count[lv] >= 0)) save.count[lv] = 0;
  }
  if (save.owed && !(typeof save.owed === "string" && LV.includes(save.owed))) delete save.owed;
  persist();

  // ---------- game state ----------
  let puz, place, seat, undoStack, sel = null, won = false, hintStep = null, hintLevel = 0;
  const N = () => puz.plushies.length;

  // ---------- layout (board drawn at 375 wide) ----------
  const W = 375, x0 = 18, x1 = W - 18, SEATW = (x1 - x0) / 4;
  let L;   // current layout
  function layout() {
    const rows = puz.shelves.length;
    const PW = rows >= 4 ? 74 : rows === 3 ? 82 : 100, PH = (PW * VB[3]) / VB[2], gpx = ((GROUND - VB[1]) / VB[3]) * PH;
    const faceH = 9, frontH = 32, rowH = Math.ceil(PH * 0.82) + 4 + faceH + frontH;   // the art box has headroom above the ears: let it overlap the shelf above
    const ct = 6 + (TREATS === "shoulders" ? 50 : TREATS === "nook" ? 38 : 0), cb = ct + 16, inTop = cb + 22, panelBot = inTop + rows * rowH, fb = panelBot + 8;
    // on a wide screen (desktop) the toy bin stands beside the bookcase instead of under it, so everything can be bigger
    const SIDE = window.innerWidth >= 700 && window.innerWidth > window.innerHeight * 1.15;
    const perRow = SIDE ? 3 : N() <= 8 ? 4 : 6, binRows = Math.ceil(N() / perRow), BW = SIDE ? 72 : N() <= 8 ? 64 : 50, BH = (BW * VB[3]) / VB[2], bgpx = ((GROUND - VB[1]) / VB[3]) * BH;
    const chair = ATT() && !SIDE;   // the attic: a rocking chair stands beside the trunk, so the trunk is a little narrower
    const binGap = SIDE ? 12 : 8, binX = SIDE ? W + 10 : 10, binW = SIDE ? perRow * (BW + binGap) + 22 : W - 20 - (chair ? 52 : 0);
    const binTop = SIDE ? inTop : fb + (TREATS === "bin" ? 74 : 22), binRowH = Math.ceil(BH * 0.8) + 10, binH = binRows * binRowH + 18;
    const H = SIDE ? Math.max(fb + 14, binTop + binH + 6) : binTop + binH + 6, SW = SIDE ? binX + binW + 4 : W;
    const shelfY = (s) => { const rowTop = inTop + s * rowH; return { rowTop, faceY: rowTop + rowH - frontH - faceH }; };
    L = { rows, PW, PH, gpx, faceH, frontH, rowH, ct, cb, inTop, panelBot, fb, perRow, binRows, BW, BH, bgpx, binTop, binRowH, binH, H, shelfY, SIDE, binX, binW, binGap, SW, chair };
  }
  function seatXY(s, k) { const { faceY } = L.shelfY(s); const cx = x0 + SEATW * (k + 0.5); return { x: cx - L.PW / 2, y: faceY + 3 - L.gpx, w: L.PW, h: L.PH }; }
  function binXY(i) {
    const row = Math.floor(i / L.perRow), inRow = Math.min(L.perRow, N() - row * L.perRow), col = i - row * L.perRow, step = L.BW + L.binGap;
    const cx = L.binX + L.binW / 2 + (col - (inRow - 1) / 2) * step, floor = L.binTop + 12 + (row + 1) * L.binRowH - 4;
    return { x: cx - L.BW / 2, y: floor - L.bgpx, w: L.BW, h: L.BH };
  }

  // ---------- the bookcase picture ----------
  let PID = 0;
  function caseSvg() {
    const { rows, inTop, panelBot, fb, faceH, frontH, cb } = L, Lx = 4, Rx = W - 4, pid = "oakb" + (++PID);
    let s = `<svg class="case" width="${L.SW}" height="${L.H}" viewBox="0 0 ${L.SW} ${L.H}" aria-hidden="true">`;
    s += `<defs><pattern id="${pid}" x="${x0}" width="${(x1 - x0) / 7}" height="600" patternUnits="userSpaceOnUse"><rect width="60" height="600" fill="${OAK.back}"/><rect x="${(x1 - x0) / 7 - 2}" width="2" height="600" fill="${OAK.seam}"/><path d="M14,40 C16,110 12,190 15,280 M30,320 C32,400 28,470 31,560" stroke="#dcac72" stroke-width="1.6" fill="none"/></pattern></defs>`;
    // feet, then frame + crown as ONE outline (scallops are arcs along the top)
    if (GLOW) for (const fx of [31, W - 31]) s += `<path d="M${fx - 15},${fb - 4} H${fx + 15} V${fb + 1} Q${fx + 15},${fb + 11} ${fx},${fb + 11} Q${fx - 15},${fb + 11} ${fx - 15},${fb + 1} Z" fill="${OAK.dark}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M${fx - 8},${fb + 4} Q${fx - 6},${fb + 7} ${fx - 2},${fb + 7.6}" fill="none" stroke="${OAK.frame}" stroke-width="2" stroke-linecap="round"/>`;
    else s += `<rect x="18" y="${fb - 4}" width="26" height="13" rx="6" fill="${OAK.dark}" stroke="${O}" stroke-width="3"/><rect x="${W - 44}" y="${fb - 4}" width="26" height="13" rx="6" fill="${OAK.dark}" stroke="${O}" stroke-width="3"/>`;
    const n = 12, sw = (Rx - Lx) / n;
    let d = `M${Lx},${fb - 8} V${cb}`;
    if (TREATS === "shoulders") {   // flat shoulders for the treats, the scallops kept as an arch around the heart
      const k = 5, xa = W / 2 - (k * sw) / 2;
      d += ` H${xa}`; for (let i = 0; i < k; i++) d += ` a${sw / 2},${(sw / 2) * 0.92} 0 0 1 ${sw},0`; d += ` H${Rx}`;
    } else if (TREATS === "nook") {   // a flat ledge in the middle of the crown for the milk and cookie jar, scallops either side
      for (let i = 0; i < 4; i++) d += ` a${sw / 2},${(sw / 2) * 0.92} 0 0 1 ${sw},0`;
      d += ` h${4 * sw}`;
      for (let i = 0; i < 4; i++) d += ` a${sw / 2},${(sw / 2) * 0.92} 0 0 1 ${sw},0`;
    } else for (let i = 0; i < n; i++) d += ` a${sw / 2},${(sw / 2) * 0.92} 0 0 1 ${sw},0`;
    d += ` V${fb - 8} Q${Rx},${fb} ${Rx - 8},${fb} H${Lx + 8} Q${Lx},${fb} ${Lx},${fb - 8} Z`;
    s += `<path d="${d}" fill="${OAK.frame}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
    if (GLOW) {
      // a carved bead inside every scallop
      const nook = TREATS === "nook";
      for (let i = 0; i < n; i++) {
        if ((nook && i >= 4 && i < 8) || (TREATS === "shoulders" && (i < 3.5 || i > 8))) continue;
        const cx = Lx + sw * (i + 0.5), rr = sw / 2 - 5;
        s += `<path d="M${cx - rr},${cb + 1} a${rr},${rr * 0.92} 0 0 1 ${rr * 2},0" fill="none" stroke="#f8d6a2" stroke-width="2.8" stroke-linecap="round"/>`;
      }
      if (nook) {   // the same pale bead carried along the flat ledge, curving up into the scallop beads either side
        const a = Lx + 4 * sw, b = Lx + 8 * sw, y = cb + 5;
        s += `<path d="M${a - 5},${cb + 1} Q${a - 3},${y} ${a + 2},${y} H${b - 2} Q${b + 3},${y} ${b + 5},${cb + 1}" fill="none" stroke="#f8d6a2" stroke-width="2.8" stroke-linecap="round"/>`;
      }
    }
    const carved = (x, y, k) => {
      if (!GLOW) return `<path d="${heartP(x, y, k)}" fill="#b8763c" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`;
      const id = "hc" + (++UID);   // engraved like the rule cards: sunken, with a shadow just inside the top edge
      return `<clipPath id="${id}"><path d="${heartP(x, y, k)}"/></clipPath><path d="${heartP(x, y, k)}" fill="#8a5428"/>` +
        `<path d="${heartP(x, y + 2, k)}" fill="#b8763c" clip-path="url(#${id})"/><path d="${heartP(x, y, k)}" fill="none" stroke="${OAK.carve}" stroke-width="2" stroke-linejoin="round"/>`;
    };
    if (TREATS !== "nook") s += carved(W / 2, cb + 4, 1.2);
    else if (HEART === "two") for (const k of [-5, -4, -3, 3, 4, 5]) s += carved(W / 2 + k * sw, cb + 11, 1);
    else if (HEART === "low") s += carved(W / 2, cb + 11, 0.95);
    s += `<path d="M11,${inTop + 20} C12,${inTop + 140} 10,${inTop + 260} 12,${fb - 20} M${W - 11},${inTop + 40} C${W - 10},${inTop + 170} ${W - 12},${inTop + 280} ${W - 10},${fb - 30}" stroke="${OAK.dark}" stroke-width="1.6" fill="none"/>`;
    s += `<rect x="${x0}" y="${inTop}" width="${x1 - x0}" height="${panelBot - inTop}" fill="url(#${pid})"/>`;
    { const { rowTop, faceY } = L.shelfY(rows - 1);   // the lower shelf: slate felt with a running stitch inside its edge
      s += `<rect x="${x0}" y="${rowTop}" width="${x1 - x0}" height="${faceY - rowTop}" fill="${FELT.back}"/><rect x="${x0 + 6}" y="${rowTop + 6}" width="${x1 - x0 - 12}" height="${faceY - rowTop - 9}" rx="5" fill="none" stroke="${FELT.stitch}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round" opacity=".8"/>`; }
    for (let r = 0; r < rows; r++) {
      const { faceY } = L.shelfY(r), fy = faceY + faceH;
      s += `<rect x="${x0}" y="${faceY}" width="${x1 - x0}" height="${faceH}" fill="${OAK.top}"/><rect x="${x0}" y="${fy}" width="${x1 - x0}" height="${frontH}" fill="${OAK.frame}"/>`;
      if (!GLOW) s += `<g transform="translate(${x0},${fy})" fill="none" stroke="${OAK.grainC}" stroke-width="1.6" stroke-linecap="round"><path d="M20,${7 + (r % 2) * 2} C70,6 110,12 160,8 M200,${28 - (r % 2) * 3} C240,27 290,33 330,29"/><path d="M${262 - r * 40},8 C${275 - r * 40},3 ${290 - r * 40},3 ${300 - r * 40},9 C${290 - r * 40},15 ${275 - r * 40},15 ${262 - r * 40},8 Z"/></g>`;
      if (GLOW) {
        const top = inTop + r * L.rowH;
        // the inside of each cubby is in shadow under the shelf above and along the left wall
        s += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="10" fill="${r === rows - 1 ? "rgba(0,0,0,.2)" : "#cf955a"}"/><rect x="${x0}" y="${top}" width="7" height="${faceY - top}" fill="${r === rows - 1 ? "rgba(0,0,0,.1)" : "#dba66b"}"/>`;
      }
      s += `<path d="M${x0},${faceY} H${x1} M${x0},${fy} H${x1}" stroke="${O}" stroke-width="3"/>`;
      if (r < rows - 1) s += `<path d="M${x0},${fy + frontH} H${x1}" stroke="${O}" stroke-width="3"/>`;
    }
    s += `<rect x="${x0}" y="${inTop}" width="${x1 - x0}" height="${panelBot - inTop}" fill="none" stroke="${O}" stroke-width="3"/>`;
    // the toy bin: a felt-lined wooden crate with one low front lip per row
    const bx = L.binX, bw = L.binW, by = L.binTop, bh = L.binH;
    s += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="${OAK.frame}" stroke="${O}" stroke-width="3"/>`;
    s += `<rect x="${bx + 8}" y="${by + 8}" width="${bw - 16}" height="${bh - 16}" rx="9" fill="#fbe9cf" stroke="#e3c393" stroke-width="2" stroke-dasharray="6 5"/>`;
    s += `</svg>`;
    // the front lips sit over the bin plushies' feet, so they're drawn in a second layer
    let lips = `<svg class="lips" width="${L.SW}" height="${L.H}" viewBox="0 0 ${L.SW} ${L.H}" aria-hidden="true" style="position:absolute;left:0;top:0;z-index:5;pointer-events:none">`;
    for (let r = 0; r < L.binRows; r++) {
      const y = L.binTop + 12 + (r + 1) * L.binRowH - 9;
      lips += `<rect x="${bx + 3}" y="${y}" width="${bw - 6}" height="11" rx="5.5" fill="${OAK.frame}" stroke="${O}" stroke-width="2.5"/>`;
    }
    const hy = by - 2;
    lips += `<path d="${heartP(bx + bw / 2, hy + 1, 0.9)}" fill="#ff8fb0" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return s + lips + `</svg>`;
  }

  // a glass of milk: a tapered tumbler with a thick glass base, the milk inside with a soft shadow down one side,
  // a little shine on the empty glass above the milk, and a pink-striped bendy straw dipping in
  function milkSvg(w) {
    const h = w * 64 / 48, id = "mk" + (++UID);
    const glass = "M6.5,11 L9.6,55.5 Q10.2,62 16.6,62 H31.4 Q37.8,62 38.4,55.5 L41.5,11 Z";
    const milk = "M9.4,21 L11.8,52.6 Q12.2,55 14.8,55 H33.2 Q35.8,55 36.2,52.6 L38.6,21 Z";
    const straw = "M30.2,20.2 L32.8,3.6 Q33.3,1.2 35.7,1.6 L43.4,3.4";
    return `<svg width="${w}" height="${h.toFixed(1)}" viewBox="0 0 48 64"><defs><clipPath id="${id}"><path d="${milk}"/></clipPath></defs>
      <path d="${glass}" fill="#cfe6f6"/>
      <path d="${milk}" fill="#fffdf8"/>
      <g clip-path="url(#${id})"><path d="M33.4,18 L31.6,58 H40 V18 Z" fill="#eef2f4"/></g>
      <path d="M12.4,55 Q13,58.6 16.6,58.6 H31.4 Q35,58.6 35.6,55" fill="none" stroke="#a9cfe9" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="24" cy="11" rx="17.5" ry="4" fill="#e4f1fa"/>
      <path d="M6.5,11 A17.5,4 0 0 1 41.5,11" fill="none" stroke="${O}" stroke-width="2.4"/>
      <path d="${straw}" fill="none" stroke="${O}" stroke-width="6.6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${straw}" fill="none" stroke="#fffaf3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M30.6,17.6 L30.9,15.4 M31.4,12.4 L31.9,9.8 M32.5,6 L32.9,3.6 M37.8,2 L40.6,2.7" stroke="#ff8fb0" stroke-width="3.2"/>
      <ellipse cx="24" cy="21" rx="14.6" ry="3" fill="#ffffff"/>
      <path d="M9.6,21.6 Q24,25.4 38.4,21.6" fill="none" stroke="#e4ddd0" stroke-width="1.2"/>
      <path d="M10.2,15.6 L10.6,19.4" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
      <path d="${glass.replace(" Z", "")}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M6.5,11 A17.5,4 0 0 0 41.5,11" fill="none" stroke="${O}" stroke-width="2.4"/>
    </svg>`;
  }
  // a little round-shouldered glass cookie jar with a honey oak lid: the four cookies stacked inside,
  // a pale glass tint over them, a shine down the left, and a knob (a heart when ?heart=jar)
  function jarSvg(w) {
    const h = w * 72 / 60, id = "jar" + (++UID);
    const ck = (k, x, y, sz, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${uniq(COOKIES[k]).replace("<svg ", `<svg x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" `)}</g>`;
    const body = "M15,23 H45 Q55.5,24.5 55.5,36 V60 Q55.5,70 45.5,70 H14.5 Q4.5,70 4.5,60 V36 Q4.5,24.5 15,23 Z";
    const knob = HEART === "jar" ? `<path d="${heartP(30, 6.6, 0.82)}" fill="#ff8fb0" stroke="${O}" stroke-width="2"/>`
      : `<circle cx="30" cy="5.6" r="4.4" fill="${OAK.dark}" stroke="${O}" stroke-width="2.2"/><circle cx="28.6" cy="4.3" r="1.2" fill="${OAK.top}"/>`;
    return `<svg width="${w}" height="${h.toFixed(1)}" viewBox="0 0 60 72"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
      <path d="${body}" fill="#e7f3fb"/>
      <g clip-path="url(#${id})">${ck("chocChip", 18, 57.5, 27, -10)}${ck("pbCross", 42, 58, 27, 8)}${ck("chocDip-scallop", 19.5, 37.5, 25, -14)}${ck("jamSwirl", 41, 38, 25, 12)}
        <path d="${body}" fill="#cfe6f6" opacity=".28"/></g>
      <path d="M9.5,36 Q9.5,30 14,28" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M9.5,41 V58" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
      <path d="${body}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="13" y="17.5" width="34" height="6.5" rx="2.4" fill="#e7f3fb" stroke="${O}" stroke-width="2.2"/>
      <rect x="7.5" y="9" width="45" height="10.5" rx="5.2" fill="${OAK.frame}" stroke="${O}" stroke-width="2.4"/>
      <path d="M12.5,12.6 H47.5" stroke="${OAK.top}" stroke-width="1.8" stroke-linecap="round"/>
      ${knob}
    </svg>`;
  }
  function treatsSvg() {
    let jarX, milkX, base;
    let JW = 50, MW = 38;
    if (TREATS === "nook") { base = L.cb + 1.5; JW = 44; MW = 34; jarX = W / 2 - 22; milkX = W / 2 + 25; }
    else if (TREATS === "shoulders") { base = L.cb + 1.5; jarX = 46; milkX = W - 46; }
    else { base = L.binTop + 1.5; jarX = W - 104; milkX = W - 46; }
    const JH = JW * 72 / 60, MH = MW * 64 / 48;
    const top = Math.min(base - JH, base - MH) - 2;
    return `<div class="treats" aria-hidden="true" style="position:absolute;left:0;top:0;width:${W}px;height:${base}px;z-index:6;pointer-events:none">` +
      `<div style="position:absolute;left:${jarX - JW / 2}px;top:${base - JH}px">${jarSvg(JW)}</div>` +
      `<div style="position:absolute;left:${milkX - MW / 2}px;top:${base - MH}px">${milkSvg(MW)}</div></div>`;
  }

  // engraved scrolls on each shelf front, in the free wood either side of the rule cards (never under them)
  let BUILT = 0;
  function flourishes(b) {
    if (b !== BUILT || !stage.querySelector("svg.case")) return;
    let svg = `<svg class="scrolls" width="${W}" height="${L.H}" viewBox="0 0 ${W} ${L.H}" aria-hidden="true" style="position:absolute;left:0;top:0;pointer-events:none">`;
    const scroll = (cx, cy, dir) => {   // a leafy S-scroll with a curl at its outer end, pointing toward the cards
      const d = `M${cx - 17 * dir},${cy + 1} c${4 * dir},-1 ${3 * dir},-6.5 ${-1 * dir},-6 c${-4 * dir},0.6 ${-3.6 * dir},7 ${2 * dir},8.2 c${7 * dir},1.3 ${11 * dir},-8 ${19 * dir},-8 c${5 * dir},0 ${8 * dir},2.6 ${12 * dir},5.8`;
      const leaf = `M${cx + 2 * dir},${cy - 3.6} q${3.6 * dir},-6.4 ${9 * dir},-5.2 q${-1.6 * dir},5 ${-9 * dir},5.2 Z`;
      return `<g transform="translate(${cx} ${cy}) scale(1.22) translate(${-cx} ${-cy})"><path d="${d}" transform="translate(0 1.4)" fill="none" stroke="#eab06f" stroke-width="2.2" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OAK.carve}" stroke-width="2.2" stroke-linecap="round"/>` +
        `<path d="${leaf}" fill="#b8763c" stroke="${OAK.carve}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="${cx + 16 * dir}" cy="${cy + 4.6}" r="1.9" fill="${OAK.carve}"/></g>`;
    };
    for (let s = 0; s < L.rows; s++) {
      const cs = chipEls[s]; if (!cs || !cs.length) continue;
      const pl = cs[0].parentNode, l = pl.offsetLeft + cs[0].offsetLeft, rgt = pl.offsetLeft + cs[cs.length - 1].offsetLeft + cs[cs.length - 1].offsetWidth;
      const cy = L.shelfY(s).faceY + L.faceH + L.frontH / 2;
      const lx = l - 28, rx = rgt + 28;
      if (lx - 22 > x0 + 6) svg += scroll(lx, cy, 1);
      if (rx + 22 < x1 - 6) svg += scroll(rx, cy, -1);
    }
    stage.querySelector("svg.case").insertAdjacentHTML("afterend", svg + `</svg>`);
  }

  // ---------- build a puzzle on screen ----------
  const stage = $("stage");
  let plEls = [], ghostEls = [], chipEls = [], numEls = [];
  function build() {
    layout();
    stage.innerHTML = ATT() ? ATTIC.caseSvg(L, W, x0, x1) + ATTIC.nook(L, W) : caseSvg() + (TREATS ? treatsSvg() : "");
    stage.style.height = L.H + "px"; stage.style.width = L.SW + "px";
    plEls = []; ghostEls = []; chipEls = []; numEls = [];
    for (let s = 0; s < L.rows; s++) {
      ghostEls[s] = [];
      for (let k = 0; k < 4; k++) {
        const g = document.createElement("button"); const felt = !ATT() && s === L.rows - 1; g.className = felt ? "ghost felt" : "ghost"; g.innerHTML = ghostSvg(felt);
        g.setAttribute("aria-label", named(`Empty seat on shelf ${s + 1}`));
        const p = seatXY(s, k); Object.assign(g.style, { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px" });
        g.addEventListener("click", () => { if (sel !== null) moveTo(sel, s, k); else say("Tap a plushie first, then tap a seat.", "tip"); });
        stage.appendChild(g); ghostEls[s][k] = g;
      }
      const { faceY } = L.shelfY(s), fy = faceY + L.faceH;
      const pl = document.createElement("div"); pl.className = "plank";
      Object.assign(pl.style, { left: x0 + 4 + "px", width: x1 - x0 - 8 + "px", top: fy + "px", height: L.frontH + "px" });
      chipEls[s] = puz.shelves[s].rules.map((r, ri) => {
        const c = document.createElement("button"); c.className = "chip"; c.innerHTML = chipInner(r);
        c.setAttribute("aria-label", named(`Shelf ${s + 1}`) + `: ${ruleWords(r)}`);
        c.addEventListener("click", (e) => { e.stopPropagation(); explainRule(s, ri); });
        pl.appendChild(c); return c;
      });
      stage.appendChild(pl);
    }
    if (GLOW && !ATT()) { const b = ++BUILT; requestAnimationFrame(() => flourishes(b)); }
    puz.plushies.forEach((p, i) => {
      const el = document.createElement("div"); el.className = "pl"; el.tabIndex = 0; el.setAttribute("role", "button");
      el.innerHTML = plushSvg(p); el.dataset.i = i;
      el.addEventListener("pointerdown", (e) => grab(e, i));
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tapPlush(i); } });
      stage.appendChild(el); plEls[i] = el;
    });
    // tapping the bin with a plushie picked up puts it back
    stage.onclick = (e) => {
      if (sel === null || e.target.closest(".pl,.ghost,.chip")) return;
      const pt = toStage(e);
      if (inBin(pt)) moveTo(sel, -1);
      else { const s = shelfAt(pt); if (s >= 0) { const k = nearestFree(s, pt.x); if (k >= 0) moveTo(sel, s, k); else full(s); } }
    };
    fit();
  }
  function label(i) {
    const p = puz.plushies[i], where = place[i] < 0 ? "in the toy bin" : named(`on shelf ${place[i] + 1}`);
    plEls[i].setAttribute("aria-label", `${p.name} the ${p.animal}, ${p.tie} bow tie, ${where}`);
  }
  function draw() {
    const taken = puz.shelves.map(() => [false, false, false, false]);
    puz.plushies.forEach((p, i) => {
      const el = plEls[i], pos = place[i] < 0 ? binXY(i) : seatXY(place[i], seat[i]);
      if (place[i] >= 0) taken[place[i]][seat[i]] = true;
      Object.assign(el.style, { left: pos.x + "px", top: pos.y + "px", width: pos.w + "px", height: pos.h + "px" });
      el.classList.toggle("sel", sel === i);
      label(i);
    });
    ghostEls.forEach((row, s) => row.forEach((g, k) => g.classList.toggle("full", taken[s][k])));
    stage.classList.toggle("holding", sel !== null);
    $("undo").disabled = !undoStack.length || won;
    $("tidy").disabled = won || place.every((x) => x < 0);
    $("hint").disabled = won;
  }
  // scale the 375-wide board to the room there is (a little bigger on wide screens)
  function fit() {
    if (!L) return;
    const wrap = $("wrap"), aw = wrap.clientWidth - 8;
    const used = [".hf", ".bar", "#strip", "#msg", ".controls"].reduce((a, q) => { const e = document.querySelector(q), cs = getComputedStyle(e);
      // the message bubble grows to three lines once a plushie is picked up: keep that room from the start, so the page never
      // ends up taller than the screen (it scrolled a little on iPhones and iPads)
      const h = q === "#msg" ? Math.max(e.offsetHeight, Math.ceil(3 * (parseFloat(cs.lineHeight) || 20) + 21)) : e.offsetHeight;
      return a + h + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom); }, 0);
    const app = getComputedStyle($("app")), pads = parseFloat(app.paddingTop) + parseFloat(app.paddingBottom);
    const ah = Math.max(260, window.innerHeight - used - pads - 6);
    const tablet = window.innerWidth >= 700 && window.innerHeight >= 700;   // iPad: the bookcase may grow past 1.7x to fill the screen
    let k = Math.min(aw / L.SW, ah / L.H, tablet ? 2.6 : 1.7);
    k = Math.max(k, Math.min(1, aw / L.SW) * (window.innerWidth < 360 ? 0.5 : 0.68));   // 320-wide phones may shrink further so the buttons stay on screen
    stage.style.transform = `scale(${k})`;
    wrap.style.height = L.H * k + "px";
    stage.dataset.k = k;
    drawRoom();
  }
  // the attic's room (wall, rafters, hanging lantern, floor) is one page-size picture behind everything
  const roomEl = document.createElement("div"); roomEl.id = "room"; roomEl.setAttribute("aria-hidden", "true"); document.body.prepend(roomEl);
  let roomKey = "";
  function drawRoom() {
    if (!ATT() || !L) { roomEl.innerHTML = ""; roomKey = ""; return; }
    const r = stage.getBoundingClientRect(), k = scaleK(), sy = window.scrollY, w = document.documentElement.clientWidth;
    const h = Math.max(document.documentElement.scrollHeight, window.innerHeight);
    const g = { w, h, k, cx: Math.round(r.left + (W * k) / 2), top: Math.round(r.top + sy + L.cb * k), floor: Math.round(r.top + sy + (L.fb + 11) * k) };
    // phones: the floor between the trunk and the buttons gets a rug and a few sewing bits (js/attic.js rugArt)
    const ctl = document.querySelector(".controls");
    if (!L.SIDE && ctl) g.rug = { k: Math.round(k * 1000) / 1000, x: Math.round(r.left), w: Math.round(W * k), y0: Math.round(r.top + sy + (L.binTop + L.binH) * k), y1: Math.round(ctl.getBoundingClientRect().top + sy) };
    const key = JSON.stringify(g);
    if (key === roomKey) return;
    roomKey = key; roomEl.style.height = h + "px"; roomEl.innerHTML = ATTIC.room(g);
  }
  const inBin = (pt) => (L.SIDE ? pt.x > W + 2 : pt.y > L.binTop - 8);
  window.addEventListener("resize", () => {   // crossing between phone and desktop shapes moves the toy bin
    const wide = window.innerWidth >= 700 && window.innerWidth > window.innerHeight * 1.15;
    if (L && wide !== L.SIDE) { build(); draw(); } else fit();
  });
  const scaleK = () => +stage.dataset.k || 1;
  function toStage(e) { const r = stage.getBoundingClientRect(), k = scaleK(); return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; }
  function shelfAt(pt) {
    for (let s = 0; s < L.rows; s++) { const { rowTop, faceY } = L.shelfY(s); if (pt.y >= rowTop && pt.y <= faceY + L.faceH + L.frontH && pt.x > x0 - 10 && pt.x < x1 + 10) return s; }
    return -1;
  }
  function nearestFree(s, x, except) {
    let best = -1, bd = 1e9;
    for (let k = 0; k < 4; k++) {
      if (puz.plushies.some((_, j) => j !== except && place[j] === s && seat[j] === k)) continue;
      const d = Math.abs(x0 + SEATW * (k + 0.5) - x); if (d < bd) { bd = d; best = k; }
    }
    return best;
  }

  // ---------- picking up, dragging, tapping ----------
  let drag = null;
  function grab(e, i) {
    // something we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag && (e.pointerId === drag.id || (e.pointerType !== "mouse" && e.isPrimary))) dropStale();
    if (won || (e.button !== undefined && e.button !== 0)) return;
    e.preventDefault();
    const el = plEls[i], start = toStage(e), r = { x: parseFloat(el.style.left), y: parseFloat(el.style.top) };
    drag = { i, start, r, moved: false, id: e.pointerId };
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const move = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const pt = toStage(ev), dx = pt.x - start.x, dy = pt.y - start.y;
      if (!drag.moved && Math.hypot(dx, dy) < 7) return;
      if (!drag.moved) { drag.moved = true; el.classList.add("drag"); if (sel !== i) { sel = i; draw(); } play("pick"); buzz("select"); clearHint(); }
      el.style.left = r.x + dx + "px"; el.style.top = r.y + dy + "px";
    };
    const up = (ev) => {
      if (!drag || ev.pointerId !== drag.id) return;
      el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      const d = drag; drag = null; el.classList.remove("drag");
      if (d.stale) { if (d.moved) { sel = null; draw(); } return; }   // let go by the safety net below: back where it was
      if (!d.moved) { tapPlush(i); return; }
      // drop where the plushie's feet are
      const pt = toStage(ev), w = parseFloat(el.style.width), h = parseFloat(el.style.height);
      const foot = { x: parseFloat(el.style.left) + w / 2, y: parseFloat(el.style.top) + h * 0.8 };
      const probe = pt.y > foot.y ? pt : foot;
      if (inBin(probe) || inBin(pt)) { moveTo(i, -1); return; }
      const s = shelfAt(probe) >= 0 ? shelfAt(probe) : shelfAt(pt);
      if (s >= 0) {
        const k = Math.max(0, Math.min(3, Math.floor((foot.x - x0) / SEATW)));
        const j = puz.plushies.findIndex((_, q) => q !== i && place[q] === s && seat[q] === k);
        if (j >= 0) { swap(i, j); return; }           // dropped on another plushie: they trade places
        moveTo(i, s, k); return;
      }
      sel = null; draw();
    };
    el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
  }
  function dropStale() { if (!drag) return; drag.stale = true; plEls[drag.i].dispatchEvent(new PointerEvent("pointercancel", { pointerId: drag.id })); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the plushie stayed hanging in the air.
  // With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());
  function tapPlush(i) {
    if (won) return;
    clearHint();
    if (sel === i) { sel = null; draw(); say(""); return; }
    if (sel !== null && place[i] >= 0) { swap(sel, i); return; }      // picked one up, then tapped a seated one: trade places
    if (sel === null && place[i] >= 0) { moveTo(i, -1); return; }      // tap a seated plushie: back to the toy bin
    sel = i; play("pick"); buzz("select"); draw();
    const p = puz.plushies[i];
    say(`<b>${p.name}</b> the ${p.animal}: ${describe(p)}. Tap a seat, or a plushie to swap with.`);
  }
  function full(s) { play("oops"); say(`Shelf ${s + 1} is full. Every shelf has four seats.`, "oops"); }

  function snapshot() { return { place: place.slice(), seat: seat.slice() }; }
  function moveTo(i, s, k) {
    if (place[i] === s && (s < 0 || seat[i] === k)) { sel = null; draw(); return; }
    if (s >= 0 && (k === undefined || k < 0)) k = nearestFree(s, x0 + SEATW * 1.5, i);
    if (s >= 0 && puz.plushies.some((_, j) => j !== i && place[j] === s && seat[j] === k)) { const kk = nearestFree(s, x0 + SEATW * (k + 0.5), i); if (kk < 0) { full(s); return; } k = kk; }
    undoStack.push(snapshot());
    place[i] = s; seat[i] = s < 0 ? -1 : k; sel = null;
    clearHint();
    play(s < 0 ? "bin" : "seat", s); buzz(s < 0 ? "select" : "light");   // a plushie sat on a shelf: a light tap (back to the bin: a tick)
    draw(); check(i);
  }

  function swap(i, j) {
    undoStack.push(snapshot());
    [place[i], place[j]] = [place[j], place[i]]; [seat[i], seat[j]] = [seat[j], seat[i]];
    sel = null; clearHint();
    play(place[i] < 0 ? "bin" : "seat", place[i]); buzz(place[i] < 0 ? "select" : "light");
    draw();
    if (!check(i) && place[j] >= 0) check(j);
  }

  // ---------- words about a plushie ----------
  const FAMW = { bear: "a bear", rodent: "a rodent", cat: "a cat" };
  const article = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
  function fact(p, c) {
    switch (c.k) {
      case "tie": return `${p.name} wears ${article(p.tie)} bow tie`;
      case "ears": return p.ears === "none" ? `${p.name} has no ears` : `${p.name} has ${p.ears} ears`;
      case "whisk": return p.whisk ? `${p.name} has whiskers` : `${p.name} has no whiskers`;
      case "fam": return p.fam ? `${p.name} is ${FAMW[p.fam]}` : `${p.name} is ${article(p.animal)}, not ${FAMW[c.v]}`;
    }
    return p.name;
  }
  function describe(p) {
    const bits = [`${p.tie} bow tie`, p.ears === "none" ? "no ears" : `${p.ears} ears`, p.whisk ? "whiskers" : "no whiskers"];
    if (p.fam) bits.push(FAMW[p.fam]);
    return bits.join(", ");
  }

  // ---------- checking: gentle feedback, and the win ----------
  function members(s) { return puz.plushies.filter((_, i) => place[i] === s); }
  function check(moved) {
    const done = place.every((x) => x >= 0);
    let first = null;
    chipEls.forEach((row) => row.forEach((c) => c.classList.remove("bad", "ok", "lit")));
    numEls.forEach((n) => n.classList.remove("lit"));
    puz.shelves.forEach((sh, s) => {
      const broken = SHELF.brokenRules(puz, s, members(s), done);
      broken.forEach((ri) => { chipEls[s][ri].classList.add("bad"); if (!first || s === place[moved]) first = first && first.s === place[moved] ? first : { s, ri }; });
    });
    if (done && !first && SHELF.isSolution(puz, place)) { win(); return true; }
    if (moved !== undefined && place[moved] >= 0) {
      const s = place[moved], p = puz.plushies[moved], br = SHELF.brokenRules(puz, s, members(s), done);
      const own = br.find((ri) => { const r = puz.shelves[s].rules[ri]; return (r.t === "only" || r.t === "no") && !SHELF.staticFit(p, { rules: [r] }); });
      if (own !== undefined) {
        const r = puz.shelves[s].rules[own], c = r.t === "no" ? r.chip : r.chips[0];
        plEls[moved].classList.remove("wob"); void plEls[moved].offsetWidth; plEls[moved].classList.add("wob");
        play("oops");
        say(`${fact(p, c)}. Shelf ${s + 1} says <b>"${ruleWords(r)}"</b>.`, "oops"); return true;
      }
      const cnt = br.find((ri) => puz.shelves[s].rules[ri].t === "exactly");
      if (cnt !== undefined && !done) { play("oops"); return !say(`Shelf ${s + 1} wants <b>${SHELF.ruleText(puz.shelves[s].rules[cnt]).toLowerCase()}</b>, and that's one too many.`, "oops"); }
    }
    if (done && first) {
      play("oops");
      const r = puz.shelves[first.s].rules[first.ri];
      return !say(`Everyone has a seat, but shelf ${first.s + 1} wants <b>${SHELF.ruleText(r).toLowerCase()}</b>.`, "oops");
    }
    if (moved !== undefined) say("");
    return false;
  }
  function explainRule(s, ri) {
    const r = puz.shelves[s].rules[ri], c = r.t === "no" || r.t === "exactly" || r.t === "atleast" ? r.chip : null;
    let extra = "";
    const chips = r.t === "only" ? r.chips : [c];
    if (chips.some((x) => x.k !== "tie")) {
      const who = puz.plushies.filter((p) => chips.some((x) => SHELF.matches(p, x))).map((p) => p.name);
      extra = who.length ? ` Here that's ${who.length === 1 ? who[0] : who.slice(0, -1).join(", ") + " and " + who[who.length - 1]}.` : " Nobody here.";
    }
    if (r.t === "exactly" || r.t === "atleast") extra += " Counted once everyone is seated.";
    chipEls.forEach((row) => row.forEach((x) => x.classList.remove("lit")));
    chipEls[s][ri].classList.add("lit");
    say(`Shelf ${s + 1}: <b>${ruleWords(r)}</b>.${extra}`);
  }

  // ---------- hints: point at the plushie with only one home, then say why ----------
  function clearHint() {
    plEls.forEach((e) => e.classList.remove("hint")); chipEls.forEach((row) => row.forEach((c) => c.classList.remove("lit")));
    hintStep = null; hintLevel = 0;
  }
  function hint() {
    if (won) return;
    play("hint");
    sel = null; draw();
    if (hintStep && hintLevel === 1) {    // second tap: show where and why
      hintLevel = 2;
      (hintStep.place || []).forEach(([, s]) => chipEls[s].forEach((c) => c.classList.add("lit")));
      const pre = (hintStep.before || []).slice(-1).map((t) => t + " ").join("");
      return say(pre + hintStep.why, "tip");
    }
    clearHint();
    const h = SHELF.hint(puz, place);
    if (!h) return say("Everyone looks settled. Check the carved rules!", "tip");
    hintStep = h; hintLevel = 1;
    if (h.kind === "wrong") {
      plEls[h.i].classList.add("hint");
      hintLevel = 2;
      return say(`${h.why} Tap them to send them back to the toy bin.`, "tip");
    }
    const who = (h.place || []).map(([i]) => i);
    who.forEach((i) => plEls[i].classList.add("hint"));
    const names = who.map((i) => puz.plushies[i].name);
    if (h.tier === 1) return say(`Look at <b>${names[0]}</b>: only one shelf fits. Tap Hint again to see which.`, "tip");
    return say(`Look at <b>${names.join(" and ")}</b>. Tap Hint again for why.`, "tip");
  }

  // ---------- messages ----------
  // the shelves aren't numbered on the bookcase, so "shelf 2" (here and in the engine's hints) becomes "the middle shelf"
  function shelfWord(i) { const n = L.rows; return i === 0 ? "top" : i === n - 1 ? "bottom" : n === 3 ? "middle" : ["", "second", "third"][i]; }
  const named = (t) => String(t).replace(/\b([Ss])helf (\d+)/g, (m, c, d) => (c === "S" ? "The " : "the ") + shelfWord(+d - 1) + " shelf");
  function say(html, kind) { html = html && named(html); $("msg").innerHTML = html ? `<span class="say ${kind || ""}">${html}</span>` : ""; }

  // ---------- the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // TIME and this difficulty's BEST in the status strip; it pauses by itself while How to play or the ask is open. A
  // bookcase starts again at 0 (the seats aren't saved); the bests are save.bestTimes[lv] (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock") });

  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("stuffy-sort-tips", "#msg.first-tip");
  // (the selector matches nothing on purpose: #msg is shared with feedback, so only the opening line is gated)

  // ---------- the win ----------
  function win(demo) {
    won = true; sel = null; clearHint(); draw();
    const lv = puz.level;
    const winT = clock.stop(), prevBest = demo ? null : save.bestTimes[lv] || null;   // prevBest: this difficulty's best before this win (the card's line)
    if (!demo && !(save.bestTimes[lv] <= winT)) save.bestTimes[lv] = Math.max(1, winT); clock.best = save.bestTimes[lv] || null;
    if (!demo) { save.count[lv] = (save.count[lv] || 0) + 1; firstTips.done(puz); }
    if (!demo) save.owed = lv;   // solved but not moved on from: coming back opens a fresh one
    persist();
    chipEls.forEach((row) => row.forEach((c) => c.classList.add("ok")));
    const F = WIN_FX[save.winFx] || WIN_FX.wave;
    if (!F.ownSound) play("win"); else buzz("medium", 0.1);   // the solve, clear of the last seat's own tap (a win sound carries its own beats)
    const wait = F.run() || 700;
    say("");
    $("r-msg").textContent = "Every plushie has the right seat.";
    HOUSE_CLOCK.bestLine($("r-best"), winT, prevBest);   // the house "New best time!" line, only on a real new best
    const run = RUN, card = () => { if (won && run === RUN) { endSkip(); $("ribbon").hidden = false; cardAt = performance.now(); buzz("success"); } };
    setTimeout(card, wait);
    if (wait > 1200) skipFor(() => {   // a tap after the grace jumps to the finished bookcase and the card
      RUN++; $("confetti").innerHTML = ""; stage.querySelectorAll(".fx:not(.garland)").forEach((e) => e.remove());
      plEls.forEach((el) => el.classList.remove("pop1", "hop", "hopall", "sway", "twirl", "squish"));
      if (won) { $("ribbon").hidden = false; cardAt = performance.now(); buzz("success"); }
    });
  }
  // the house win skip: taps and keys do nothing for the first 1.2 s, then a "Tap to skip" chip shows
  let endSkip = () => {};
  function skipFor(skip) {
    endSkip();
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const onTap = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) { if (e.type === "keydown") e.preventDefault(); return; }
      e.preventDefault(); e.stopPropagation(); endSkip(); skip();
    };
    document.addEventListener("pointerdown", onTap, true); document.addEventListener("keydown", onTap, true);
    endSkip = () => { clearTimeout(chipT); chip.remove(); document.removeEventListener("pointerdown", onTap, true); document.removeEventListener("keydown", onTap, true); endSkip = () => {}; };
  }
  let RUN = 0;   // each new puzzle (or replay) stops the last win animation's timers
  // ---------- win animations (Jaime picks one in the lab; "hop" until then) ----------
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const starP = (k) => `M0,${-11 * k} L${3 * k},${-3 * k} L${11 * k},0 L${3 * k},${3 * k} L0,${11 * k} L${-3 * k},${3 * k} L${-11 * k},0 L${-3 * k},${-3 * k} Z`;
  const feltHeart = (c, k = 1.15) => `<path d="${heartP(0, 0, k)}" fill="${c}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="${heartP(0, 0, k * 0.6)}" fill="none" stroke="${O}" stroke-width="1" stroke-dasharray="1.6 1.6" opacity=".7"/>`;
  const feltStar = (c, k = 1) => `<path d="${starP(k)}" fill="${c}" stroke="${O}" stroke-width="1.6" stroke-linejoin="round"/><path d="${starP(k * 0.55)}" fill="none" stroke="#fffaf3" stroke-width="1" stroke-dasharray="1.6 1.6"/>`;
  const COLS = ["#ff8fb0", "#f5bf4f", "#8cc98a", "#7fb6e8", "#ff8466"];
  // the attic win: the same show, sewn from the attic's scraps (brass, plum, oatmeal, moon blue, rust felt)
  const ACOLS = ["#e0bd72", "#b99abb", "#e6d3a8", "#9fb3d6", "#d08a68"];
  const moonP = (k) => `M${3 * k},${-11 * k} A${11 * k},${11 * k} 0 1 0 ${10 * k},${5 * k} A${8.5 * k},${8.5 * k} 0 0 1 ${3 * k},${-11 * k} Z`;
  const feltMoon = (c, k = 1) => `<path d="${moonP(k)}" fill="${c}" stroke="${O}" stroke-width="1.7" stroke-linejoin="round"/><path d="${moonP(k * 0.66)}" fill="none" stroke="${O}" stroke-width="1" stroke-dasharray="1.6 1.6" opacity=".7" transform="translate(${-1.2 * k} ${0.6 * k})"/>`;
  const sewButton = (c) => `<circle r="10.5" fill="${c}" stroke="${O}" stroke-width="1.8"/><circle r="7" fill="none" stroke="${O}" stroke-width="1" opacity=".55"/><g fill="${O}"><circle cx="-2.4" cy="-2.4" r="1.4"/><circle cx="2.4" cy="-2.4" r="1.4"/><circle cx="-2.4" cy="2.4" r="1.4"/><circle cx="2.4" cy="2.4" r="1.4"/></g>`;
  const charm = (k, hk) => ATT() ? (k % 2 ? feltMoon(ACOLS[k % ACOLS.length], hk * 0.78) : feltStar(ACOLS[k % ACOLS.length], hk / 1.15)) : feltHeart(COLS[k % COLS.length], hk);
  function confetti(shape) {
    const box = $("confetti"); box.innerHTML = "";
    if (reduced()) return;
    if (shape === "party") {   // lots of felt hearts, with cookies tumbling down among them
      for (let k = 0; k < 130; k++) {
        const cookie = TREATS && k % 3 === 2, d = document.createElement("div");
        const inner = cookie && ATT() ? `<svg viewBox="-12 -12 24 24" width="100%" height="100%">${sewButton(ACOLS[(k >> 1) % ACOLS.length])}</svg>`
          : cookie ? uniq(COOKIES[COOKIE_KEYS[k % COOKIE_KEYS.length]]).replace("<svg ", '<svg width="100%" height="100%" ') : `<svg viewBox="-12 -12 24 24" width="100%" height="100%">${charm(k, 1.15)}</svg>`;
        d.className = "drop" + (cookie ? " ck" : "");
        d.style.cssText = `left:${Math.random() * 100}vw;--dx:${(Math.random() - 0.5) * 140}px;--r:${(Math.random() - 0.5) * 540}deg;animation-duration:${2.6 + Math.random() * 2.2}s;animation-delay:${Math.random() * 2.4}s`;
        d.innerHTML = inner; box.appendChild(d);
      }
      setTimeout(() => { box.innerHTML = ""; }, 8000);
      return;
    }
    for (let k = 0; k < 34; k++) {
      const c = shape === "star" ? (k % 3 ? "#f5d98a" : "#fff3d6") : COLS[k % COLS.length], d = document.createElement("div");
      d.innerHTML = `<svg viewBox="-12 -12 24 24" style="left:${Math.random() * 100}vw;--dx:${(Math.random() - 0.5) * 120}px;--r:${(Math.random() - 0.5) * (shape === "star" ? 180 : 540)}deg;animation-duration:${(shape === "star" ? 3.4 : 2.4) + Math.random() * 2}s;animation-delay:${Math.random() * 0.9}s">${shape === "star" ? feltStar(c) : feltHeart(c)}</svg>`;
      box.appendChild(d.firstChild);
    }
    setTimeout(() => { box.innerHTML = ""; }, 6400);
  }
  // little things drawn on the board for an effect; cleared with the next puzzle
  function fx(html, x, y, cls, style) {
    const d = document.createElement("div"); d.className = "fx " + (cls || ""); d.innerHTML = html;
    Object.assign(d.style, { left: x + "px", top: y + "px" }, style || {}); stage.appendChild(d); return d;
  }
  const order = () => puz.plushies.map((_, i) => i).sort((a, b) => place[a] - place[b] || seat[a] - seat[b]);
  const topOf = (i) => { const p = seatXY(place[i], seat[i]); return { x: p.x + p.w / 2, y: p.y + p.h * 0.12 }; };
  const crown = () => ({ x: W / 2, y: L.cb + 4 });
  const WIN_FX = {
    hop: { name: "Happy hops", note: "everyone hops in a ripple while felt hearts fall",
      run() { plEls.forEach((el, j) => { el.style.setProperty("--d", (j % 5) * 0.12 + "s"); el.classList.add("hop"); }); confetti("heart"); } },
    bedtime: { name: "Bedtime stars", note: "plushies sway sleepily, the carved heart glows and stitched stars drift down",
      run() { plEls.forEach((el, j) => { el.style.setProperty("--d", (j % 4) * 0.2 + "s"); el.classList.add("sway"); });
        const c = crown(); fx(`<svg viewBox="-16 -16 32 32"><path d="${heartP(0, 0, 1.5)}" fill="#ffd27a" stroke="${O}" stroke-width="2"/></svg>`, c.x - 16, c.y - 16, "glow"); confetti("star"); } },
    wave: { name: "Heart wave", note: "one by one, each plushie pops up with a squeak and a heart; then everyone hops, a heart garland drops in and hearts and cookies rain down",
      ownSound: true,
      run() {
        const run = RUN, ord = order(), step = 170, ok = () => won && run === RUN;
        ord.forEach((i, k) => setTimeout(() => { if (!ok()) return; const el = plEls[i]; el.classList.remove("pop1"); void el.offsetWidth; el.classList.add("pop1");
          const t = topOf(i); fx(`<svg viewBox="-12 -12 24 24">${charm(k, 1.15)}</svg>`, t.x - 11, t.y - 14, "rise"); play("squeak", k); if (k && k % 2 === 0) buzz("light"); }, step * k));   // a soft tap on every second squeak (340 ms apart)
        const fin = step * ord.length + 250;
        setTimeout(() => {   // the finale
          if (!ok()) return;
          play("win");
          plEls.forEach((el, j) => { el.classList.remove("pop1"); el.style.setProperty("--d", (j % 3) * 0.06 + "s"); el.classList.add("hopall"); });
          // a garland of felt hearts on a string, dropped in across the top of the bookcase
          const y0 = L.cb + 4, sag = 22, n = 11; let hearts = "";
          for (let k = 0; k < n; k++) { const x = 14 + ((W - 28) * (k + 0.5)) / n, tt = (x - 14) / (W - 28), y = y0 + 4 * sag * tt * (1 - tt);
            hearts += `<g transform="translate(${x.toFixed(1)} ${(y + 9).toFixed(1)})"><g class="hang" style="animation-delay:${(k % 4) * 0.15}s">${charm(k, 0.95)}</g></g>`; }
          const nail = ATT() ? "#c9a050" : OAK.carve;
          fx(`<svg viewBox="0 0 ${W} 80" width="${W}" height="80"><path d="M10,${y0} Q${W / 2},${y0 + 2 * sag} ${W - 10},${y0}" fill="none" stroke="${O}" stroke-width="2"/>${hearts}<circle cx="10" cy="${y0}" r="3.5" fill="${nail}" stroke="${O}" stroke-width="1.6"/><circle cx="${W - 10}" cy="${y0}" r="3.5" fill="${nail}" stroke="${O}" stroke-width="1.6"/></svg>`, 0, 0, "garland", { width: W + "px", height: "80px" });
          confetti("party");
        }, fin);
        return fin + 900;
      } },
    twirl: { name: "Twirl and sparkle", note: "plushies twirl in turn while sparkles burst out of the carved heart",
      run() { plEls.forEach((el, j) => { el.style.setProperty("--d", j * 0.09 + "s"); el.classList.add("twirl"); });
        const c = crown(); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2, d = 90 + (k % 3) * 40;
          fx(`<svg viewBox="-12 -12 24 24">${feltStar(COLS[k % COLS.length], 0.9)}</svg>`, c.x - 10, c.y - 10, "burst", { "--bx": Math.cos(a) * d + "px", "--by": Math.abs(Math.sin(a)) * d * 1.6 + 20 + "px" }); } } },
    bigheart: { name: "Big felt heart", note: "a big stitched heart puffs up over the bookcase and bursts into little hearts",
      run() { const run = RUN; const cx = W / 2, cy = L.panelBot / 2;
        fx(`<svg viewBox="-24 -24 48 48">${feltHeart("#ff8fb0", 2.6)}</svg>`, cx - 80, cy - 80, "big");
        setTimeout(() => { if (!won || run !== RUN) return; for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, d = 110 + (k % 3) * 40;
          fx(`<svg viewBox="-12 -12 24 24">${feltHeart(COLS[k % COLS.length])}</svg>`, cx - 11, cy - 11, "burst", { "--bx": Math.cos(a) * d + "px", "--by": Math.sin(a) * d + "px" }); }
          plEls.forEach((el) => el.classList.add("squish")); }, 900); } },
    nightlight: { name: "Night lights", note: "the bookcase dims and a little star lights up over each plushie in turn",
      run() { const run = RUN; fx("", x0, L.inTop, "dim", { width: x1 - x0 + "px", height: L.panelBot - L.inTop + "px" });
        order().forEach((i, k) => setTimeout(() => { if (!won || run !== RUN) return; const t = topOf(i); fx(`<svg viewBox="-12 -12 24 24">${feltStar("#f5d98a", 0.9)}</svg>`, t.x - 10, t.y - 24, "lamp"); plEls[i].classList.add("sway"); }, 400 + 220 * k)); } },
  };

  // ---------- start a puzzle ----------
  // fresh: a new puzzle for this difficulty; otherwise its current one (a new one if it has none)
  function start(lv, isNew) {
    delete save.owed;
    save.lv = lv;
    if (isNew || !save.cur[lv]) { const d = fresh(lv) || fresh("easy"); if (d) save.cur[lv] = d; }
    persist();
    puz = load(lv, save.cur[lv]);
    place = puz.plushies.map(() => -1); seat = place.slice(); undoStack = []; sel = null; won = false;
    RUN++; endSkip(); $("ribbon").hidden = true; $("confetti").innerHTML = ""; stage.querySelectorAll(".fx").forEach((e) => e.remove());
    clearHint(); build(); draw(); drawTabs();
    clock.best = save.bestTimes[lv] || null; clock.reset(0); clock.start(0);
    say(firstTips.on && lv === "easy" && !LV.some((k) => save.count[k]) ? "Tap a plushie, then tap a seat on a shelf that fits its rules." : "");
  }
  function drawTabs() { document.querySelectorAll(".tab[data-lv]").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.lv === save.lv))); }

  // ---------- buttons ----------
  document.querySelectorAll(".tab[data-lv]").forEach((t) => t.addEventListener("click", () => { if (t.dataset.lv !== save.lv) start(t.dataset.lv); }));
  // New: a fresh bookcase of this difficulty; with plushies seated it asks first (house rule)
  $("new").addEventListener("click", () => { if (!won && place.some((x) => x >= 0)) $("ask").showModal(); else start(save.lv, true); });
  $("ask").addEventListener("close", () => { if ($("ask").returnValue === "yes") { firstTips.done(puz); start(save.lv, true); } $("ask").returnValue = ""; });
  $("ask").addEventListener("click", (e) => { if (e.target === $("ask")) $("ask").close(); });
  $("undo").addEventListener("click", () => {
    if (!undoStack.length || won) return;
    const u = undoStack.pop(); place = u.place; seat = u.seat; sel = null; clearHint(); buzz("light"); draw(); check(); say("");
  });
  $("tidy").addEventListener("click", () => {
    if (won || place.every((x) => x < 0)) return;
    undoStack.push(snapshot()); place = place.map(() => -1); seat = place.slice(); sel = null; clearHint(); play("bin"); buzz("light"); draw(); check();
    say("Everyone's back in the toy bin. Undo brings them back.");
  });
  $("hint").addEventListener("click", hint);
  $("again").addEventListener("click", () => start(save.lv));
  $("next").addEventListener("click", () => start(save.lv, true));
  // Admire it: hide the card to look at the finished bookcase; the bubble offers the card back, or the next puzzle
  $("admire").addEventListener("click", () => {
    $("ribbon").hidden = true;
    say(`Everyone's tucked in. <span class="say-btns"><button class="btn sm" data-a="card">Show card</button><button class="btn sm primary" data-a="next">Next puzzle</button></span>`);
  });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let cardAt = 0;
  document.addEventListener("click", (e) => {
    if ($("ribbon").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire").click();
  });
  $("msg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b || !won) return;
    if (b.dataset.a === "card") { say(""); $("ribbon").hidden = false; } else $("next").click();
  });
  const how = $("how");
  $("help").addEventListener("click", () => { if (how.showModal) how.showModal(); else how.setAttribute("open", ""); how.scrollTop = 0; });
  $("how").addEventListener("click", () => how.close ? how.close() : how.removeAttribute("open"));
  HOUSE_CLOCK.mountSwitch($("how-foot"), $("how-ok"));   // "Show the clock", one switch for the whole arcade   // a tap anywhere closes it, the card or around it (Jaime, 2026-12-23)
  const egRule = (r) => `<span class="chip">${chipInner(r)}</span>`;
  $("eg-only").innerHTML = egRule({ t: "only", chips: [{ k: "fam", v: "cat" }] });
  $("eg-no").innerHTML = egRule({ t: "no", chip: { k: "tie", v: "red" } });
  $("eg-eq").innerHTML = egRule({ t: "exactly", n: 2, chip: { k: "ears", v: "round" } });
  $("eg-plus").innerHTML = egRule({ t: "atleast", n: 1, chip: { k: "whisk" } });
  const sndBtn = $("snd");
  const drawSnd = () => { sndBtn.innerHTML = HOUSE_ICONS.svg(SND.on ? "sound" : "sound-off"); sndBtn.setAttribute("aria-pressed", String(SND.on)); };
  sndBtn.addEventListener("click", () => { SND.on = !SND.on; save.sound = SND.on; persist(); drawSnd(); if (SND.on) play("tap"); });
  drawSnd();
  // the title ornament: a little plushie bear head with a bow tie (in the attic: Baba, worn)
  const ORN_CUTE = `<svg viewBox="0 0 40 40"><circle cx="10" cy="10" r="6" fill="#c99a6a" stroke="${O}" stroke-width="2.4"/><circle cx="30" cy="10" r="6" fill="#c99a6a" stroke="${O}" stroke-width="2.4"/><circle cx="20" cy="20" r="13" fill="#c99a6a" stroke="${O}" stroke-width="2.4"/><ellipse cx="20" cy="24" rx="5.5" ry="4" fill="#fbe7cf"/><circle cx="20" cy="22.6" r="1.4" fill="${O}"/><circle cx="15" cy="18" r="1.6" fill="${O}"/><circle cx="25" cy="18" r="1.6" fill="${O}"/><circle cx="12" cy="23" r="2" fill="#ffb0c0"/><circle cx="28" cy="23" r="2" fill="#ffb0c0"/><path d="M20,35 L13,31 L13,39 Z M20,35 L27,31 L27,39 Z" fill="${COL.red}" stroke="${O}" stroke-width="2" stroke-linejoin="round"/><circle cx="20" cy="35" r="2.2" fill="${DARK.red}" stroke="${O}" stroke-width="1.6"/></svg>`;
  // ---------- the look switch (house rule "Theme toggles"): a two-button pill at the end of the difficulty row ----------
  const lookBtns = [...document.querySelectorAll(".tlook[data-look]")];
  if (window.ATTIC) lookBtns.forEach((b) => { b.innerHTML = ATTIC.babaHead(b.dataset.look === "attic"); b.addEventListener("click", () => setLook(b.dataset.look)); });
  else { const sg = document.querySelector(".tseg"); if (sg) sg.hidden = true; }
  function applyLook() {
    document.body.classList.toggle("look-attic", ATT());
    lookBtns.forEach((b) => b.setAttribute("aria-checked", String(b.dataset.look === LOOK)));
    $("orn").innerHTML = ATT() ? ATTIC.babaHead(true) : ORN_CUTE;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = ATT() ? ATTIC.C.wall : "#3b4f7e";
  }
  // switching keeps the puzzle: only the drawings change (seats, rule marks and hints stay as they were)
  function setLook(l) {
    if (l === LOOK || !window.ATTIC || !puz) return;
    LOOK = l; try { localStorage.setItem(LOOK_KEY, l); } catch (e) { /* private mode */ }
    play("tap");
    const chipCls = chipEls.map((row) => row.map((c) => c.className)), hinted = plEls.map((e) => e.classList.contains("hint"));
    if (won) { RUN++; endSkip(); $("confetti").innerHTML = ""; }   // mid-show: the show ends, as a tap to skip would
    applyLook(); build(); draw();
    chipEls.forEach((row, s) => row.forEach((c, ri) => { if (chipCls[s] && chipCls[s][ri]) c.className = chipCls[s][ri]; }));
    plEls.forEach((e, i) => e.classList.toggle("hint", !!hinted[i]));
    if (won && $("ribbon").hidden && !$("msg").querySelector("[data-a]")) { $("ribbon").hidden = false; cardAt = performance.now(); }
  }
  applyLook();
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sel !== null) { sel = null; draw(); say(""); }
    if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); $("undo").click(); }
  });

  // ---------- go ----------
  // left after a win (often on the card): on to a fresh puzzle, as the card's Next puzzle would have
  start(save.lv, save.owed === save.lv);
  requestAnimationFrame(fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // In the iOS app the notch and home-bar insets arrive a moment after the page loads, with no resize event: the
  // bookcase was sized for a bare screen and the page then scrolled. Watch the insets and fit again when they change.
  if (window.ResizeObserver) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;left:0;top:0;width:1px;visibility:hidden;pointer-events:none;height:calc(env(safe-area-inset-top) + env(safe-area-inset-bottom))";
    document.body.appendChild(probe);
    new ResizeObserver(() => fit()).observe(probe);
  }
  try { if (!/[?&]lab\b/.test(location.search) && !localStorage.getItem(KEY + "-seen")) { localStorage.setItem(KEY + "-seen", "1"); setTimeout(() => $("help").click(), 400); } } catch (e) { /* ignore */ }
  // demoWin plays a win on the current puzzle without counting it (used for recording the win)
  function demoWin(k) {
    if (k) save.winFx = k;
    start(save.lv);
    const used = puz.shelves.map(() => 0);
    puz.solution.forEach((s, j) => { place[j] = s; seat[j] = used[s]++; });
    draw(); setTimeout(() => win(true), 380);
  }
  window.__STUFFY = { get puz() { return puz; }, get place() { return place; }, moveTo, start, hint, demoWin, WIN_FX, chipInner, save, persist, setLook, get look() { return LOOK; } };   // tests and the lab
})();
