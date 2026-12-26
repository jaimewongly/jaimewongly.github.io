/* Cozy Arcade rooms: the shared base every building's inside room is built on (room.html?b=<id>).
 *
 * FIRST DRAFT, UNLISTED (Jaime, 2026-12-26): nothing links here yet (not the town, not the arcade, not sw.js), so it
 * goes in an update when it is ready. How to add a room: ROOMS.md in the hub notes.
 *
 * A room file calls COZY_ROOMS.add({...}) (see room-cottage.js for a whole example):
 *   id        the building's id in the town ("cottage", "fair", ...): the page is room.html?b=<id>
 *   title     the big name in the top bar ("My Room"); sub: the small line under it
 *   view      [w, h] of the scene's viewBox. Draw for a 390-wide phone; the page scales it to fit.
 *   mark      (optional) a little SVG of the building for the top bar's right side
 *   slots     what can be customised: [{ id, label, options: [{ id, name, ... }], tile(opt, api) -> SVG string }]
 *             The first option is the default. tile() draws the option's picture in the picker (viewBox 0 0 80 80).
 *   talk      (optional, a little something extra; not every room needs it) lines a thing says when tapped:
 *             { "<key>": ["line", ...] } or { "<key>": (api) => [...] }. Mark the thing data-say="<key>" in draw().
 *             A thing that is also a slot gets a "Change" pill in its bubble. COZY_ROOMS.say(el, lines) works too.
 *   activities (optional; Jaime 2026-12-26: one per room, a small gentle mini game on its own screen)
 *             [{ id, label, title, sub, icon, pin, open(host) }]. A pill on the scene ("label", with icon, an SVG in a
 *             0 0 24 24 box) opens room.html?b=<room>&act=<id>: the same top bar ("title", "sub"), its Back goes to the
 *             room. Check the pill in your shots: it must not cover a thing in the scene (the bottom-left corner of
 *             the floor is the default; move it with pin where that corner is busy). label, title and sub may be functions (api) => string (e.g. "Visit Crumbs"). pin: where the pill sits on the scene, { x, y } in percent of the scene (default bottom left).
 *             A thing in the scene marked data-act="<id>" opens it too.
 *             open(host) builds the activity inside host.el and may return a clean-up function. host gives:
 *               el, api (as draw's), room, pick(slotId), setPick(slotId, optId) (results are saved as picks),
 *               say(anchor, lines) and hush() (close the bubble), sound (COZY_ROOMS.sound), reduced, back() (to the room),
 *               fit(box, svg, { w, h, maxH }): the scene fills its box with no empty bands. host.el is already sized
 *               to exactly what the top bar leaves (it is measured, so a two-line title is fine) and is a flex column:
 *               give the scene's box flex: 1; min-height: 0 and put the controls under it. The scene is drawn in
 *               0 0 w h; on an upright phone the picture grows upward to at most maxH tall, so draw the wall or sky up
 *               to y = h - maxH.
 *             THE RULES: no needs, no hunger, no counters or scores, no fail states, no timers that run out, no
 *             streaks, nothing that can go wrong. Everything is a gentle "do something nice and watch it happen".
 *             Reduced motion: no spinning, no drifting; still show the happy result (a pose, a heart, a note).
 *   slots[].hidden  a slot with hidden: true has no button (an activity's saved result, e.g. the hamster's bow);
 *             it is saved and read like any pick.
 *   draw(api) -> the scene's inner SVG (everything inside <svg viewBox>). Give a tappable part data-slot="<slot id>"
 *             and tapping it opens that slot's picker. data-hop on a part makes it do a little hop when its slot changes.
 *   groups    (optional) tabs over the buttons for a room with many slots: [{ id, label, slots: [slot ids] }]
 *   scripts   (optional) the room's own extra files loaded before it is drawn, e.g. ["../hamster-tubes/js/art.js?v=..."].
 *             Many games' art files set the same global (window.ART): load at most one such file per room.
 *   later     (optional) art loaded AFTER the room is up, then the room is drawn again: ["cast"] (friends' photos).
 *             Draw a stand-in until then (api.cast() gives "" before it has loaded).
 *   needs     (optional) what the room draws with, loaded only for rooms that ask (keeps each room light):
 *             "plush" (Stuffy Sort plushies, 185 KB), "beetles" / "fish" / "cupcakes" (museum-data.js, plus beetles.json),
 *             "pixelpals" (Pixel Pals pictures), "ffart" (Two by Two's cupcake and sea-friend drawings,
 *             window.FF_STICKERS from double-bubble/js/stickers.js). The page draws once they are in.
 *             Collectible shelves are OPTIONAL (Jaime, 2026-12-26): show finds only where they fit naturally; a room
 *             that is all customising is fine. Don't put beetles, fish and cupcakes in every room.
 *
 * The api handed to draw() and tile():
 *   api.pick(slotId)         the chosen option object (the saved pick, or the slot's first option)
 *   api.uid(prefix)          an id unique on the page (for patterns, clip paths)
 *   api.plush(castId, bow)   a Stuffy Sort plushie (cast id) as an SVG string, its own viewBox (-34 -50 268 306): wrap it in
 *                            <svg x y width height>. No bow colour = no bow tie (a plain plushie, no accessories).
 *   api.cast(castId)         a friend's own Dress-Up Closet art (needs/later "cast"), viewBox 0 -40 200 290; "" until loaded
 *   api.wall(opt, x, y, w, h) / api.floor(opt, x, y, w, h)   draw the picked wall / floor (kinds: see "walls and floors")
 *   EVERY ROOM has a wall slot and a floor slot: COZY_ROOMS.wallSlot({...}) and COZY_ROOMS.floorSlot({...}) make them
 *   (ready lists COZY_ROOMS.WALLS / FLOORS, or your own options in your room's palette)
 *   api.shelf({...})         a wooden shelf with spots: real collected things, and soft empty spots for the rest
 *   api.spot(cx, baseY, w, h) one soft empty spot on its own
 *   api.found.beetles()      Beetle Match beetles found: [{ id, name, img }] (empty until beetles.json has loaded)
 *   api.found.pixelpals()    Pixel Pals pictures solved: [{ id, name, palette, rows }] in the game's own order
 *   api.found.fish() / .cupcakes()  the museum's Two by Two finds (found ones only), via MUSEUM_DATA
 *   api.reduced              true when the player asked for less motion
 *   api.INK and api.C        the house outline colour and a few house colours
 *
 * Saves: ONE key, "cozy.rooms.v1" = { v: 1, "<room id>": { "<slot id>": "<option id>" } }. Rooms only READ other
 * games' saves; they never write them. Collected things are shown, never counted (no "3 of 60", no streaks). */
(function () {
  "use strict";
  const KEY = "cozy.rooms.v1";
  const INK = "#7a4e32";
  const C = { ink: INK, soft: "#9a6e50", cream: "#fffdf8", paper: "#fbf1dd", yel: "#ffe08a", rose: "#ff7f9c",
    gold: "#e0b04a", wood: "#d99a5c", woodDark: "#a86c3a", woodLight: "#f0c48a" };
  const S = (w = 2.5) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const rooms = new Map();
  let UID = 0;
  const uid = (p = "r") => `${p}${++UID}`;

  // ---------- saves ----------
  function readAll() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === "object" && !Array.isArray(v) ? v : { v: 1 }; }
    catch (e) { return { v: 1 }; }
  }
  function writeAll(all) { try { all.v = 1; localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* private mode: picks last this visit */ } }
  function pickOf(room, slot) {
    const mine = readAll()[room.id], id = mine && typeof mine === "object" ? mine[slot.id] : null;
    return slot.options.find((o) => o.id === id) || slot.options[0];
  }
  function setPick(room, slotId, optId) {
    const slot = room.slots.find((s) => s.id === slotId);
    if (!slot || !slot.options.some((o) => o.id === optId)) return;
    const all = readAll(), mine = all[room.id] && typeof all[room.id] === "object" ? all[room.id] : {};
    mine[slotId] = optId; all[room.id] = mine; writeAll(all);
  }

  // ---------- collections (read only) ----------
  function readJSON(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  const found = {
    beetles() {
      const D = window.MUSEUM_DATA;
      return D ? D.shown("beetle").filter((b) => b.found) : [];
    },
    pixelpals() {
      const s = readJSON("pixelpals.solved"), all = Array.isArray(window.PUZZLES) ? window.PUZZLES : [];
      if (!s || typeof s !== "object" || Array.isArray(s)) return [];
      return all.filter((p) => p && typeof p.id === "string" && s[p.id] && Array.isArray(p.rows) && p.palette);
    },
    fish() { const D = window.MUSEUM_DATA; return D ? D.shown("fish").filter((f) => f.found) : []; },
    cupcakes() { const D = window.MUSEUM_DATA; return D ? D.shown("cupcake").filter((f) => f.found) : []; },
  };

  // ---------- drawing helpers ----------
  // a Stuffy Sort plushie, ids made unique for this copy (window.PLUSH, from stuffy-sort/js/plushies.js)
  // bow: a colour for Stuffy Sort's bow tie, or nothing for a plain plushie with no accessories (Jaime: "probably with
  // no accessories", the stuffy on the bed)
  function plush(id, bow) {
    const src = window.PLUSH && window.PLUSH[id];
    if (!src) return "";
    const n = ++UID;
    const s = bow ? src : src.replace(/<path d="M100,170 L78,157[\s\S]*?<circle cx="100" cy="170"[^>]*><\/circle>/, "");
    return s.replace(/@BOW@/g, bow || "none")
      .replace(/id="([^"]+)"/g, `id="$1-p${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-p${n})`).replace(/href="#([^"]+)"/g, `href="#$1-p${n}"`)
      .replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
  }
  // a friend's own character art from the Dress-Up Closet (window.CAST, loaded when a room lists "cast" in needs or
  // later), ids made unique; its own viewBox is 0 -40 200 290. "" until the art has loaded: draw a stand-in then.
  function cast(id) {
    const c = window.CAST && window.CAST[id], src = c && typeof c.svg === "string" ? c.svg : "";
    if (!src) return "";
    const n = ++UID;
    return src.replace(/id="([^"]+)"/g, `id="$1-c${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-c${n})`).replace(/href="#([^"]+)"/g, `href="#$1-c${n}"`)
      .replace(/<svg /, '<svg aria-hidden="true" focusable="false" ');
  }
  // a soft empty spot: where something found will sit one day. Pale, dashed, no "?" and no count.
  function spot(cx, baseY, w = 30, h = 30) {
    return `<rect x="${cx - w / 2}" y="${baseY - h}" width="${w}" height="${h}" rx="${Math.min(w, h) * .32}" fill="${C.cream}" fill-opacity=".45" stroke="${INK}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 5"/>`;
  }
  // A shelf: a plank from x to x+w with its top at y, and n evenly spaced spots on it. items[i] is drawn in spot i by
  // draw(item, cx, y, size); the spots past the last item are soft empty spots. size is the spot's width.
  function shelf({ x, y, w, n = 4, items = [], draw = () => "", spotH, plank = C.wood, edge = C.woodDark }) {
    const step = w / n, size = Math.min(step - 8, 40), h = spotH || size;
    let s = "";
    for (let i = 0; i < n; i++) {
      const cx = x + step * (i + .5);
      s += i < items.length ? draw(items[i], cx, y, size) : spot(cx, y - 2, size * .8, h * .8);
    }
    return `<g class="rm-shelf"><path d="M${x + 8},${y + 8} L${x + 14},${y + 20} M${x + w - 8},${y + 8} L${x + w - 14},${y + 20}" fill="none" ${S(3)}/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="9" rx="3" fill="${plank}" ${S()}/><path d="M${x + 3},${y + 6.5} H${x + w - 3}" stroke="${edge}" stroke-width="2" opacity=".55"/>` +
      `${s}</g>`;
  }

  // ---------- walls and floors: every room has both as slots (Jaime, 2026-12-26: "wall and floor goes without saying") ----------
  // An option is { id, name, kind, ...colours }. Make your own with your room's palette, or start from WALLS / FLOORS.
  //   wall kinds:  paint   { base }                     a plain painted wall, a soft rail line near the top
  //                paper   { base, a, motif, k }        wallpaper: motif dots | hearts | stars | flowers | leaves | diamonds;
  //                                                     k spaces it out (default 2: sparse, so it stays a background)
  //                panel   { base, panel, line }        paint above, wooden or painted panelling below (wainscot)
  //                stone   { base, a, b }               rows of soft rounded stones (a fill, b edge) on base
  //                brick   { base, a }                  brick rows (a) on mortar (base)
  //   floor kinds: boards  { a, b }                     wooden boards (b: the joins)
  //                tiles   { a, b }                     square tiles, one colour (b: grout). No two-colour checks.
  //                flags   { a, b }                     flagstones of different widths (b: the gaps)
  //                carpet  { a, b }                     wall-to-wall carpet with a soft stitched edge (b)
  // Draw them with api.wall(opt, x, y, w, h) and api.floor(opt, x, y, w, h); make the slots with wallSlot / floorSlot.
  const motif = (m, x, y, k, f) => {
    if (m === "hearts") return `<path d="M${x},${y + 5 * k} C${x - 8 * k},${y - k} ${x - 5 * k},${y - 8 * k} ${x},${y - 4 * k} C${x + 5 * k},${y - 8 * k} ${x + 8 * k},${y - k} ${x},${y + 5 * k}Z" fill="${f}"/>`;
    if (m === "stars") { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = (i % 2 ? 2.9 : 6) * k; d += (i ? "L" : "M") + (x + q * Math.cos(a)).toFixed(1) + "," + (y + q * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="${f}" stroke="${f}" stroke-width="${1.4 * k}" stroke-linejoin="round"/>`; }
    if (m === "flowers") { let s = ""; for (let i = 0; i < 5; i++) { const a = i * 1.2566; s += `<circle cx="${(x + 4.6 * k * Math.sin(a)).toFixed(1)}" cy="${(y - 4.6 * k * Math.cos(a)).toFixed(1)}" r="${2.9 * k}" fill="${f}"/>`; } return s; }
    if (m === "leaves") return `<path d="M${x - 6 * k},${y + 3 * k} q${6 * k},${-9 * k} ${12 * k},${-6 * k} q${-5 * k},${8 * k} ${-12 * k},${6 * k}Z" fill="${f}"/>`;
    if (m === "diamonds") return `<path d="M${x},${y - 7 * k} L${x + 5 * k},${y} L${x},${y + 7 * k} L${x - 5 * k},${y}Z" fill="${f}"/>`;
    return `<circle cx="${x}" cy="${y}" r="${4.6 * k}" fill="${f}"/>`;
  };
  function wall(o, x, y, w, h) {
    const k = o.k || 2, base = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.base}"/>`;
    if (o.kind === "paper") {
      const id = uid("wp"), t = 32 * k / 2;
      return `<defs><pattern id="${id}" x="${x}" y="${y}" width="${t}" height="${t}" patternUnits="userSpaceOnUse">` +
        `${motif(o.motif, t * .25, t * .28, k / 2, o.a)}${motif(o.motif, t * .75, t * .78, k / 2, o.a)}</pattern></defs>${base}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
    }
    if (o.kind === "panel") {
      const top = y + h * .6, n = Math.max(2, Math.round(w / 70)), pw = w / n;
      let s = base + `<rect x="${x}" y="${top}" width="${w}" height="${h - (top - y)}" fill="${o.panel}"/>`;
      const ph = Math.min(h - (top - y) - 26, 120), py = top + Math.min(14, (h - (top - y)) * .25), ph2 = ph > 6 ? ph : (h - (top - y)) * .5;
      for (let i = 0; i < n; i++) s += `<rect x="${x + i * pw + 8}" y="${py}" width="${pw - 16}" height="${ph2.toFixed(1)}" rx="5" fill="none" stroke="${o.line}" stroke-width="2.4"/>`;
      return s + `<rect x="${x}" y="${top - 4}" width="${w}" height="8" fill="${o.line}" ${S(2)}/>`;
    }
    if (o.kind === "stone" || o.kind === "brick") {
      const stone = o.kind === "stone", rh = stone ? 34 : 18, gap = stone ? 6 : 4;
      let s = base;
      for (let r = 0, yy = y + 4; yy < y + h; r++, yy += rh) {
        let xx = x - (r % 2 ? (stone ? 28 : 22) : 6), i = 0;
        while (xx < x + w) {
          const bw = stone ? [52, 44, 60, 48, 56][(r * 3 + i) % 5] : 44;
          s += `<rect x="${xx}" y="${yy}" width="${bw - gap}" height="${rh - gap}" rx="${stone ? 8 : 3}" fill="${o.a}"${stone ? ` stroke="${o.b}" stroke-width="2.4"` : ""}/>`;
          xx += bw; i++;
        }
      }
      return `<g>${s}</g>`;
    }
    // paint
    return base + `<path d="M${x},${y + 30} H${x + w}" stroke="${INK}" stroke-width="2" opacity=".12"/>`;
  }
  function floor(o, x, y, w, h) {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.a}"/>`;
    if (o.kind === "tiles") {
      for (let yy = y + 34; yy < y + h; yy += 34) s += `<path d="M${x},${yy} H${x + w}" stroke="${o.b}" stroke-width="3"/>`;
      for (let xx = x + 30; xx < x + w; xx += 40) s += `<path d="M${xx},${y} V${y + h}" stroke="${o.b}" stroke-width="3"/>`;
    } else if (o.kind === "flags") {
      s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.b}"/>`;
      for (let r = 0, yy = y + 3; yy < y + h; r++, yy += 36) {
        let xx = x - (r % 2 ? 34 : 10), i = 0;
        while (xx < x + w) { const bw = [70, 56, 84, 62][(r + i) % 4]; s += `<rect x="${xx}" y="${yy}" width="${bw - 5}" height="31" rx="7" fill="${o.a}"/>`; xx += bw; i++; }
      }
    } else if (o.kind === "carpet") {
      s += `<path d="M${x},${y + 10} H${x + w}" stroke="${o.b}" stroke-width="2.4" stroke-dasharray="6 6"/>`;
    } else {   // boards
      // the joins of each row start at the row above (the first row's at the floor line, never above it on the wall)
      for (let yy = y + 26, i = 0; yy < y + h; yy += 30, i++) { const t = Math.max(y, yy - 30); s += `<path d="M${x},${yy} H${x + w} M${x + (i * 97 + 60) % w},${t} V${yy} M${x + (i * 97 + 250) % w},${t} V${yy}" stroke="${o.b}" stroke-width="2.4"/>`; }
    }
    return s;
  }
  // picker tiles (viewBox 0 0 80 80): a little corner of a room, the wall above the floor
  function cornerTile(wo, fo) {
    const id = uid("ct");
    return `<defs><clipPath id="${id}"><rect x="6" y="6" width="68" height="68" rx="14"/></clipPath></defs><g clip-path="url(#${id})">` +
      `<g transform="translate(6 6) scale(.7)">${wall(wo, 0, 0, 98, 54)}</g><g transform="translate(6 46) scale(.7)">${floor(fo, 0, 0, 98, 42)}</g>` +
      `<rect x="2" y="42" width="76" height="5" fill="${C.woodLight}" ${S(2)}/></g><rect x="6" y="6" width="68" height="68" rx="14" fill="none" ${S(2.6)}/>`;
  }
  const PLAIN_FLOOR = { kind: "boards", a: "#d9a066", b: "#c48a52" }, PLAIN_WALL = { kind: "paint", base: "#fff4e3" };
  const WALLS = [
    { id: "peach", name: "Peach Paint", kind: "paint", base: "#ffe7c7" },
    { id: "mintleaf", name: "Mint Leaves", kind: "paper", base: "#e6f4e4", a: "#c8e6c6", motif: "leaves" },
    { id: "skydots", name: "Sky Dots", kind: "paper", base: "#e2effa", a: "#f6fbff", motif: "dots" },
    { id: "butterstar", name: "Butter Stars", kind: "paper", base: "#fff2cf", a: "#ffe3a0", motif: "stars" },
    { id: "lilacflower", name: "Lilac Flowers", kind: "paper", base: "#efe6fa", a: "#fbf7ff", motif: "flowers" },
    { id: "panel", name: "Cream Panels", kind: "panel", base: "#fff4e3", panel: "#f0c48a", line: "#d99a5c" },
    { id: "stone", name: "Soft Stone", kind: "stone", base: "#efe7dc", a: "#e4d8c8", b: "#d3c3ae" },
    { id: "brick", name: "Rosy Brick", kind: "brick", base: "#f3dccd", a: "#e9b9a2" },
  ];
  const FLOORS = [
    { id: "honey", name: "Honey Oak", kind: "boards", a: "#d9a066", b: "#c48a52" }, { id: "maple", name: "Maple", kind: "boards", a: "#ebc794", b: "#d6ab72" },
    { id: "cherry", name: "Cherry", kind: "boards", a: "#c07c52", b: "#a5653f" }, { id: "whitewash", name: "Whitewash", kind: "boards", a: "#efe2cf", b: "#d9c7ae" },
    { id: "creamtile", name: "Cream Tiles", kind: "tiles", a: "#fbf1dd", b: "#e3d3b8" }, { id: "minttile", name: "Mint Tiles", kind: "tiles", a: "#cdebd8", b: "#a9d4b9" },
    { id: "flags", name: "Flagstones", kind: "flags", a: "#e0d2bc", b: "#c4ab88" }, { id: "carpet", name: "Rose Carpet", kind: "carpet", a: "#f6c6cf", b: "#fbe3e8" },
  ];
  // the slots: wallSlot({ options, only, label, pickTitle, floor }) / floorSlot({ options, only, label, pickTitle, wall })
  //   options: your own list (default WALLS / FLOORS); only: ids to keep from it; floor / wall: the option shown under /
  //   over it in the tiles (pass the room's default so the tiles look like the room)
  function wallSlot(o = {}) {
    let opts = o.options || WALLS; if (o.only) opts = o.only.map((id) => opts.find((x) => x.id === id)).filter(Boolean);
    return { id: o.id || "wall", label: o.label || "Wall", options: opts, pickTitle: o.pickTitle || "Pick your walls", tile: (opt) => cornerTile(opt, o.floor || PLAIN_FLOOR) };
  }
  function floorSlot(o = {}) {
    let opts = o.options || FLOORS; if (o.only) opts = o.only.map((id) => opts.find((x) => x.id === id)).filter(Boolean);
    return { id: o.id || "floor", label: o.label || "Floor", options: opts, pickTitle: o.pickTitle || "Pick your floor", tile: (opt) => cornerTile(o.wall || PLAIN_WALL, opt) };
  }

  // ---------- sound (activities): the arcade's town sound switch, the house output chain, a few soft voices ----------
  // localStorage "cozy.town.sound" ("0" = off), the speaker in the town's header. Made live, no audio files.
  const sound = (() => {
    const on = () => { try { return localStorage.getItem("cozy.town.sound") !== "0"; } catch (e) { return true; } };
    let ac = null, master = null;
    function ctx() {
      if (!on()) return null;
      try {
        if (!ac) {
          const A = window.AudioContext || window.webkitAudioContext; if (!A) return null;
          ac = new A(); master = ac.createGain(); master.gain.value = 0.3;
          const comp = ac.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
          const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
          master.connect(comp).connect(lim).connect(ac.destination);
        }
        if (ac.state === "suspended") ac.resume();
        return ac;
      } catch (e) { return null; }
    }
    // tone(freq, when (s from now), dur, { type, vol, slide }): one soft note with a quick rise and a gentle fall
    function tone(f, at = 0, dur = 0.18, o = {}) {
      const c = ctx(); if (!c) return;
      const t = c.currentTime + at, osc = c.createOscillator(), g = c.createGain();
      osc.type = o.type || "triangle"; osc.frequency.setValueAtTime(f, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.35, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(master); osc.start(t); osc.stop(t + dur + 0.05);
    }
    // notes([[freq, beat, beats], ...], bpm, opts): a little tune
    function notes(seq, bpm = 132, o = {}) { const b = 60 / bpm; seq.forEach(([f, at, len]) => f && tone(f, at * b, Math.max(0.08, (len || 1) * b * 0.9), o)); }
    // soft noise (a scrub, a splash): dur seconds of filtered noise
    function hush(at = 0, dur = 0.25, o = {}) {
      const c = ctx(); if (!c) return;
      const n = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at;
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = o.freq || 1800; f.Q.value = o.q || 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.25, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(master); src.start(t); src.stop(t + dur + 0.05);
    }
    return { on, ctx, tone, notes, hush };
  })();

  const ICON = {
    back: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14,5 L7,12 L14,19" fill="none" ${S(3.2)}/></svg>`,
    town: `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M3,21 V11 L8,6 L13,11 V21Z M13,21 V13 H21 V21Z" fill="#ffe08a" ${S(2)}/></svg>`,
    room: `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M3,21 V9 L12,3 L21,9 V21Z" fill="#ffc2cf" ${S(2)}/><path d="M9.5,21 V14 H14.5 V21" fill="#fffdf8" ${S(2)}/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" fill="none" ${S(3.2)}/></svg>`,
  };

  window.COZY_ROOMS = {
    KEY, INK, C, S, ICON, uid, found, plush, cast, shelf, spot, wall, floor, wallSlot, floorSlot, WALLS, FLOORS, sound,
    add(room) {
      if (!room || typeof room.id !== "string" || typeof room.draw !== "function") throw new Error("rooms: a room needs an id and a draw()");
      room.slots = Array.isArray(room.slots) ? room.slots : [];
      room.needs = Array.isArray(room.needs) ? room.needs : [];
      room.activities = Array.isArray(room.activities) ? room.activities : [];
      rooms.set(room.id, room);
    },
    get: (id) => rooms.get(id) || null,
    ids: () => [...rooms.keys()],
    pickOf, setPick, readAll,
  };
})();
