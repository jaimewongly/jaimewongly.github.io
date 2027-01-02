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
 *             The first option is the default (or the one marked default: true). tile() draws the option's picture in
 *             the picker (viewBox 0 0 80 80). An option with opens(api) -> activity id (or null) opens that activity
 *             instead of being picked, while it returns one (e.g. My Own Tea before any tea is made).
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
 *   rain      (optional) rain(api) -> true while the picks show rain outside (a Rainy Day window): a soft rain sound
 *             plays under the room's music (room-music.js), in the room and its activity, on the same music switch.
 *   groups    (optional) tabs over the buttons for a room with many slots: [{ id, label, slots: [slot ids] }]
 *   scripts   (optional) the room's own extra files loaded before it is drawn, e.g. ["../hamster-tubes/js/art.js?v=..."].
 *             Many games' art files set the same global (window.ART): load at most one such file per room.
 *   later     (optional) art loaded AFTER the room is up, then the room is drawn again: ["cast"] (friends' photos).
 *             Draw a stand-in until then (api.cast() gives "" before it has loaded).
 *   needs     (optional) what the room draws with, loaded only for rooms that ask (keeps each room light):
 *             "plush" (the plushies, house/js/plushies.js, 185 KB), "beetles" / "fish" / "cupcakes" (museum-data.js, plus beetles.json),
 *             "pixelpals" (Pixel Pals pictures), "ffart" (Two by Two's cupcake and sea-friend drawings,
 *             window.FF_STICKERS from double-bubble/js/stickers.js). The page draws once they are in.
 *             Collectible shelves are OPTIONAL (Jaime, 2026-12-26): show finds only where they fit naturally; a room
 *             that is all customising is fine. Don't put beetles, fish and cupcakes in every room.
 *
 * The api handed to draw() and tile():
 *   api.pick(slotId)         the chosen option object (the saved pick, or the slot's first option)
 *   api.uid(prefix)          an id unique on the page (for patterns, clip paths)
 *   R.plushOptions(lead)     (on window.COZY_ROOMS, not api) every plushie as picker options (see the comment at plushOptions): use it for ANY plushie spot
 *   api.plush(castId, bow)   a plushie (cast id) as an SVG string, its own viewBox (-34 -50 268 306): wrap it in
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
 *   COZY_ROOMS.refined       helpers for REFINED rooms (REFINED.md), each returning SVG: ivy({x,y,len,dir}),
 *                            fern({x,y,k,pot}), hangingBasket({x,y,len,k,top}), contactShadow({cx,cy,rx,ry,opacity}),
 *                            dimCorner({side,w,foot,h,top,opacity}, sceneW), lightShaft({win,patch,reduced,drift}); .P = colours
 *                            rug({style,cx,cy,...}): a woven rug lying flat in the room's perspective, with border, motifs,
 *                            fringe, weave and its own floor shadow. style "kilim" | "persian" | "runner": cx, cy (its middle),
 *                            wNear, wFar (near/far edge widths), h (height on screen), depth (plan depth, sets how squashed
 *                            the motifs are; a flat top-down picker tile wants depth ~ h), bw (border px), n (kilim lozenges),
 *                            motif (persian centre: lobed | crescent | sun | star), pal (P.rugs.slate/sage/navy/wheat or your
 *                            own { b, g, f, m, a, e, fr }). style "braided": cx, cy, rx, ry, cols ([colour, darker] x3), n rounds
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
    return slot.options.find((o) => o.id === id) || slot.options.find((o) => o.default) || slot.options[0];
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
  // EVERY plushie in window.PLUSH (house/js/plushies.js), as picker options [{ id, name }], so a new friend's plushie shows up
  // in every room's plushie spot with no edit here. `lead` (ids or {id} objects) goes first and sets the default
  // (the first option); everyone else follows in plushies.js order. Use it as a getter on the slot, because the plushies
  // load after the room file does:   { id: "stuffy", options: ..., get options() { return R.plushOptions(["lion"]); } }
  // Until they have loaded it is just the lead list.
  const PLUSH_NAMES = { snowball: "Pudding", snowpig: "Snowball", gator: "Pickle" };   // how a cast id is said aloud
  function plushOptions(lead) {
    const ids = (lead || []).map((o) => (typeof o === "string" ? o : o.id));
    const all = window.PLUSH ? Object.keys(window.PLUSH) : [];
    const order = ids.filter((id) => !all.length || all.indexOf(id) >= 0).concat(all.filter((id) => ids.indexOf(id) < 0));
    return order.map((id) => ({ id, name: PLUSH_NAMES[id] || id.charAt(0).toUpperCase() + id.slice(1) }));
  }
  // a plushie, ids made unique for this copy (window.PLUSH, from house/js/plushies.js)
  // bow: a colour for the bow tie, or nothing for a plain plushie with no accessories (Jaime: "probably with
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
  // cast.js keeps swappable colours as @tokens@ and swappable parts as @MARKERS@ with their options in frags; the
  // closet fills them from each friend's home options. CAST_HOME is those home picks (from dress-up/js/closet.js
  // FRIENDS, home(p) of each piece; regenerate if a friend's usual look changes), so a friend shows their usual look:
  // their own hat, scarf and held thing in their own colours. Without it, Rosie's teapot body drew black (fill="@pt@").
  // Shared closet pieces (Tumble's overalls, from closet.js OUTFITS) are not drawn here. Anything still unfilled is cleared.
  const CAST_HOME = {"tumble":{"f":{"ITEM":"hearts"},"c":{"ov":"#6f9fd8","ovp":"#5b88c2"}},"capy":{"f":{"HAT":"yuzu","NECK":"lei"},"c":{"l0":"#ffa3bd","l1":"#ef7396","l2":"#ff8466","l3":"#e0563c","l4":"#ffc94a","l5":"#f2a92c","l6":"#ee4e5c","l7":"#c23442"}},"baba":{"f":{"HAT":"own","NECK":"own","ITEM":"ticket"},"c":{"cap":"#7fa7d6","capb":"#5b7fb4","caps":"#fffaf3","badge":"#ffd166","nk":"#e5534b","nkd":"#d8433b"}},"skunky":{"f":{"HAT":"chef"}},"leelee":{"f":{"NECK":"own","ITEM":"hargow"},"c":{"bow":"#f5bf4f"}},"jingles":{"f":{"HAT":"own","NECK":"own"},"c":{"h1":"#4ecdc4","h2":"#ff6b6b","hb":"#ffd166","rf":"#ffd166","rfd":"#f2b43a"}},"daisy":{"f":{"NECK":"own","ITEM":"carrot"},"c":{"nk":"#e8504f"}},"snowball":{"f":{"NECK":"own"},"c":{"sc":"#ff7a6b","scs":"#fff4e8"}},"hazel":{"f":{"HAT":"own","ITEM":"acorn"},"c":{"hb":"#8fd47a","fl":"#ff9ab5"}},"lion":{"f":{"HAT":"chess","ITEM":"k"},"c":{"cr":"#ffd166","gem":"#ff8fb8"}},"pepper":{"f":{"HAT":"own","NECK":"own"},"c":{"nk":"#e5534b","nkd":"#d8433b"}},"pip":{"f":{"HAT":"own"},"c":{"ball":"#ff8070","band":"#fff4dc"}},"luigi":{"f":{"NECK":"own"},"c":{"bt":"#7fb6e8"}},"cheese":{"f":{"ITEM":"seed"}},"snowpig":{"f":{"NECK":"own","ITEM":"pinwheel"},"c":{"rb":"#ebb54a"}},"gator":{"f":{"ITEM":"b"}},"camel":{"f":{"BAG":"own","HAT":"own","BAGSTRAP":"own"},"c":{"bag":"#f7cf55","cap":"#8fbdf0","capd":"#6f9fd6"}},"rosie":{"f":{"PAT":"berries"},"c":{"pt":"#fff6ea","ld":"#ee6a6a","kn":"#9fd8a8","pw":"#9fd8a8"}},"mabel":{},"lenteja":{},"blueberry":{},"typhoon":{}};
  function cast(id) {
    const c = window.CAST && window.CAST[id], src = c && typeof c.svg === "string" ? c.svg : "";
    if (!src) return "";
    const h = CAST_HOME[id] || {}, cols = Object.entries(h.c || {});
    const tint = (g) => { for (const [t, col] of cols) g = g.split(`@${t}@`).join(col); return g; };
    let s = tint(src);
    for (const [m, key] of Object.entries(h.f || {})) s = s.split(`@${m}@`).join(tint((c.frags && c.frags[m] && c.frags[m][key]) || ""));
    s = s.replace(/@[A-Z]+@/g, "").replace(/="@[A-Za-z0-9_]+@"/g, '="none"');
    const n = ++UID;
    return s.replace(/id="([^"]+)"/g, `id="$1-c${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-c${n})`).replace(/href="#([^"]+)"/g, `href="#$1-c${n}"`)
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
          ac = new A(); ac.__born = performance.now(); master = ac.createGain(); master.gain.value = 0.3;
          const comp = ac.createDynamicsCompressor(); comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
          const lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
          master.connect(comp).connect(lim).connect(ac.destination);
        }
        if (ac.state !== "running") ac.resume().catch(() => {});
        return ac;
      } catch (e) { return null; }
    }
    // Phones can leave audio asleep after the page was away, or "running" but silent, and a resume may never bring it
    // back. On a real tap, a context a second or more old that is stuck is let go; the tap's own sound builds a fresh
    // one (inside the tap, so it may play). (2026-12-27, the games' house pattern)
    let stale = false;
    document.addEventListener("visibilitychange", () => { if (!document.hidden) stale = true; });
    addEventListener("pageshow", (e) => { if (e.persisted) stale = true; });   // back from the browser's page cache
    function frozen(c) {   // running, but its clock stopped between two taps
      const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
      return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
    }
    ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, () => {
      if (!ac || performance.now() - (ac.__born || 0) < 1000) return;
      if (frozen(ac) || stale || ac.state !== "running") { try { ac.close().catch(() => {}); } catch (e) { /* ignore */ } ac = null; master = null; stale = false; }
    }, { capture: true, passive: true }));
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

  // ---------- refined helpers (REFINED.md, the refined rooms' look). Each returns SVG markup; colours are REFINED.md's.
  // Nothing here changes any room that does not call it. Options objects; all numbers are scene units.
  const RP = {
    shadow: "#5a3e2a", dim: "#3a2a1a", sun: "#fff3d6", cord: "#4a4a48",
    greens: ["#4f7a45", "#6e9a52", "#97b872"], stem: "#5d8a50", fern: ["#5d8a50", "#6e9a52", "#4f7a45"],
    pot: "#b87048", potRim: "#c98a5e", potBand: "#8f5434",
    // woven rug palettes: b border, g guard, f field, m motif, a accent, e light, fr fringe; braid = [colour, darker] x3
    rugs: {
      slate: { b: "#7e4a38", g: "#e0d2b0", f: "#5f6e82", m: "#c4a066", a: "#a65e48", e: "#e6d8b8", fr: "#e0d2b0" },
      sage: { b: "#5e6e4a", g: "#e2d6b4", f: "#8fa07a", m: "#c79a5a", a: "#a4583e", e: "#ece0c0", fr: "#e2d6b4" },
      navy: { b: "#7a3e36", g: "#d8c79c", f: "#2f3d5c", m: "#b8924e", a: "#8f4a3e", e: "#e8dcb8", fr: "#e0d2b0" },
      wheat: { b: "#3f4c6a", g: "#efe2c2", f: "#d6bf8a", m: "#4f5f82", a: "#9a5440", e: "#f4ead0", fr: "#efe2c2" },
      braid: [["#9aa6a0", "#7c8984"], ["#c9a77a", "#a8875c"], ["#b07060", "#8f5446"]],
    },
  };
  const n1 = (v) => Math.round(v * 10) / 10;
  // ivy({ x, y, len, dir = 1, leaves = 6 }): a trailing stem hanging down from (x, y) by len; dir -1 mirrors it
  function ivy(o) {
    const x = o.x, y = o.y, len = o.len || 50, k = o.dir || 1, nl = o.leaves || 6;
    let s = `<path d="M${x},${y} C${n1(x + 6 * k)},${n1(y + len * .3)} ${n1(x - 6 * k)},${n1(y + len * .65)} ${n1(x + 2 * k)},${n1(y + len)}" fill="none" stroke="${RP.stem}" stroke-width="1.6"/>`;
    for (let i = 1; i <= nl; i++) {
      const t = i / (nl + .4), yy = n1(y + len * t), xx = n1(x + Math.sin(t * 7) * 5 * k), sd = i % 2 ? 1 : -1;
      s += `<path d="M${xx},${yy} q${n1(7 * sd * k)},${n1(-3 * Math.abs(k))} ${n1(9 * sd * k)},${n1(3 * Math.abs(k))} q${n1(-4 * sd * k)},${n1(4 * Math.abs(k))} ${n1(-9 * sd * k)},${n1(-3 * Math.abs(k))}Z" fill="${RP.greens[i % 3]}" stroke="${INK}" stroke-width="1.2"/>`;
    }
    return s;
  }
  // fern({ x, y, k = 1, pot = true }): a fern in a clay pot, the pot's foot on y (pot: false gives just the fronds, their base on y)
  function fern(o) {
    const x = o.x, k = o.k || 1, pot = o.pot !== false, y = o.y, b = pot ? y - 18 * k : y;
    let s = pot ? contactShadow({ cx: x, cy: y + 1, rx: 18 * k, ry: 4 * k }) : "";
    // five fronds fanned upward, each a leaf shape (two curves either side of its middle line)
    s += [-162, -128, -90, -52, -18].map((deg, i) => {
      const r = deg * Math.PI / 180, L = 30 * k, dx = Math.cos(r), dy = Math.sin(r), px = -dy * 7 * k, py = dx * 7 * k;
      const tx = n1(x + dx * L), ty = n1(b + dy * L), mx = x + dx * L * .5, my = b + dy * L * .5;
      return `<path d="M${x},${n1(b)} Q${n1(mx + px)},${n1(my + py)} ${tx},${ty} Q${n1(mx - px)},${n1(my - py)} ${x},${n1(b)}Z" fill="${RP.fern[i % 3]}" stroke="${INK}" stroke-width="1.3"/>` +
        `<path d="M${x},${n1(b)} L${n1(x + dx * L * .85)},${n1(b + dy * L * .85)}" stroke="#3f6338" stroke-width="1.2" opacity=".55"/>`;
    }).join("");
    if (pot) s += `<path d="M${n1(x - 11 * k)},${n1(b)} H${n1(x + 11 * k)} L${n1(x + 8 * k)},${y} H${n1(x - 8 * k)}Z" fill="${RP.pot}" ${S(1.8)}/>` +
      `<rect x="${n1(x - 12.5 * k)}" y="${n1(b - 3 * k)}" width="${n1(25 * k)}" height="${n1(5 * k)}" rx="1.5" fill="${RP.potRim}" ${S(1.6)}/>`;
    return s;
  }
  // hangingBasket({ x, y, len = 50, k = 1, top = 0 }): a clay basket whose rim is at y, hung on cords from y = top, with
  // three ivy stems spilling len down from it
  function hangingBasket(o) {
    const x = o.x, y = o.y, len = o.len || 50, k = o.k || 1, top = o.top || 0, w = 16 * k;
    return `<path d="M${x},${top} V${n1(y - 16 * k)} M${n1(x - w + 2)},${y} L${x},${n1(y - 16 * k)} L${n1(x + w - 2)},${y}" stroke="${RP.cord}" stroke-width="1.3" fill="none"/>` +
      ivy({ x: n1(x - w * .6), y: n1(y + 6 * k), len: len * .8 }) + ivy({ x: n1(x + w * .55), y: n1(y + 6 * k), len, dir: -.9 }) + ivy({ x, y: n1(y + 8 * k), len: len * .55 }) +
      `<path d="M${n1(x - w)},${y} H${n1(x + w)} Q${n1(x + w * .88)},${n1(y + 14 * k)} ${x},${n1(y + 15 * k)} Q${n1(x - w * .88)},${n1(y + 14 * k)} ${n1(x - w)},${y}Z" fill="${RP.pot}" ${S(1.8)}/>` +
      `<path d="M${n1(x - w + 2)},${n1(y + 5 * k)} H${n1(x + w - 2)}" stroke="${RP.potBand}" stroke-width="1.4"/><path d="M${n1(x - w + 1)},${y} q${n1(6 * k)},${n1(-12 * k)} ${n1(w - 1)},${n1(-6 * k)} q${n1(9 * k)},${n1(-7 * k)} ${n1(w - 1)},${n1(6 * k)}Z" fill="${RP.greens[0]}" ${S(1.4)}/>`;
  }
  // contactShadow({ cx, cy, rx, ry = rx / 7, opacity = .16 }): the flat shadow under a piece of furniture
  function contactShadow(o) {
    return `<ellipse cx="${n1(o.cx)}" cy="${n1(o.cy)}" rx="${n1(o.rx)}" ry="${n1(o.ry || o.rx / 7)}" fill="${RP.shadow}" opacity="${o.opacity || .16}"/>`;
  }
  // dimCorner({ side = "right", w = 80, foot = w / 2, h, top = 0, opacity = .12 }, sceneW): the shade side of the room away
  // from the window, a flat band w wide at the top narrowing to foot at the bottom (h: its height, the scene's height)
  function dimCorner(o, sceneW) {
    const w = o.w || 80, f = o.foot == null ? w / 2 : o.foot, top = o.top || 0, h = o.h, W = sceneW || o.W || 390;
    const d = (o.side || "right") === "left" ? `M0,${top} H${w} L${f},${top + h} H0Z` : `M${W - w},${top} H${W} V${top + h} H${W - f}Z`;
    return `<path d="${d}" fill="${RP.dim}" opacity="${o.opacity || .12}"/>`;
  }
  // lightShaft({ win: { x, y, w, h }, patch: { x, y, w, h, skew = 0 }, reduced, drift = 6, shaft = .22, glow = .3 }):
  // a flat sunbeam from the window box down to a patch of sun on the floor (the patch a parallelogram, its top edge
  // skew to the right of its bottom edge), never a gradient. Unless reduced, it drifts a few units sideways over 9 s.
  function lightShaft(o) {
    const a = o.win, p = o.patch, sk = p.skew || 0;
    const pp = [[p.x + sk, p.y], [p.x + p.w + sk, p.y], [p.x + p.w, p.y + p.h], [p.x, p.y + p.h]];
    const pts = [[a.x, a.y], [a.x + a.w, a.y], [a.x + a.w, a.y + a.h], [a.x, a.y + a.h]].concat(pp).sort((u, v) => u[0] - v[0] || u[1] - v[1]);
    const cross = (O, A, B) => (A[0] - O[0]) * (B[1] - O[1]) - (A[1] - O[1]) * (B[0] - O[0]);
    const lo = [], hi = [];
    for (const q of pts) { while (lo.length > 1 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of pts.slice().reverse()) { while (hi.length > 1 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    const hull = lo.slice(0, -1).concat(hi.slice(0, -1)), poly = (l) => l.map((q) => `${n1(q[0])},${n1(q[1])}`).join(" ");
    const dr = o.drift == null ? 6 : o.drift, live = !o.reduced && dr > 0;
    const inner = `<polygon points="${poly(hull)}" fill="${RP.sun}" opacity="${o.shaft || .22}"/><polygon points="${poly(pp)}" fill="${RP.sun}" opacity="${o.glow || .3}"/>`;
    return live ? `<style>@keyframes rr-drift{0%,100%{transform:translateX(0)}50%{transform:translateX(${dr}px)}}.rm-anim.rr-drift{animation:rr-drift 9s ease-in-out infinite}</style><g class="rm-anim rr-drift">${inner}</g>` : `<g>${inner}</g>`;
  }
  // ---------- woven rugs (Jaime: "the rugs are still an eyesore"). rug(o) is the one to call; see the top comment.
  // a colour part way from one hex colour to another (t = 0..1), for woven motifs in a tone of the ground
  const rugMix = (h1, h2, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h1.substr(i, 2), 16) * (1 - t) + parseInt(h2.substr(i, 2), 16) * t).toString(16).padStart(2, "0")).join("");
  const rugShadow = (cx, cy, rx, ry, op) => `<g pointer-events="none">${contactShadow({ cx, cy, rx, ry, opacity: op })}</g>`;
  function rugW(o, cx, cy, wf, wn, h) {
    const c = o.pal, W2 = (wf + wn) / 4, D2 = (o.depth || (wf + wn) / 2 * .62) / 2;
    const P = (u, v) => { const t = (v + 1) / 2, hw = (wf + (wn - wf) * t) / 2; return n1(cx + u * hw) + "," + n1(cy - h / 2 + t * h); };
    const poly = (pts) => "M" + pts.map(([u, v]) => P(u, v)).join(" L") + "Z";
    const quad = (u0, v0, u1, v1) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    const U = (px) => px / W2, V = (px) => px / D2;      // plan px to rug units
    const dia = (u, v, r, fill, extra = "") => `<path d="${poly([[u, v - V(r)], [u + U(r), v], [u, v + V(r)], [u - U(r), v]])}" fill="${fill}"${extra}/>`;
    // a stepped (hooked) diamond, the kilim's lozenge
    const step = (u, v, r, fill) => { const q = r / 3, pts = [[0, -3], [1, -3], [1, -2], [2, -2], [2, -1], [3, -1], [3, 1], [2, 1], [2, 2], [1, 2], [1, 3], [-1, 3], [-1, 2], [-2, 2], [-2, 1], [-3, 1], [-3, -1], [-2, -1], [-2, -2], [-1, -2], [-1, -3]];
      return `<path d="${poly(pts.map(([a, b]) => [u + U(a * q), v + V(b * q)]))}" fill="${fill}"/>`; };
    let s = rugShadow(cx, cy + h / 2 + 1, (wn / 2) * .96, 3.4, .16);
    // fringe on the two short ends (near and far), knotted tassels
    const fr = (v, dir) => { let g = ""; for (let i = 0; i <= 18; i++) { const u = -.92 + i * 1.84 / 18, p = P(u, v).split(",").map(Number);
      g += `<path d="M${n1(p[0])},${n1(p[1])} l${n1((i % 2 ? .6 : -.6))},${n1(dir * (dir > 0 ? 6 : 3.2))}" stroke="${c.fr}" stroke-width="1.5" stroke-linecap="round"/>`; } return g; };
    s += fr(-1, -1) + fr(1, 1);
    const bU = U(o.bw || 12), bV = V(o.bw || 12), gU = U(3), gV = V(3);
    s += `<path d="${quad(-1, -1, 1, 1)}" fill="${c.b}"/>`;
    // the border motif, round the band
    const bm = (u, v) => o.style === "persian" ? dia(u, v, 3.6, c.m) + dia(u, v, 1.6, c.e) : step(u, v, 4.2, c.a);
    for (let i = 0; i < 13; i++) { const u = -1 + bU / 2 + (2 - bU) * (i + .5) / 13; s += bm(u, -1 + bV / 2) + bm(u, 1 - bV / 2); }
    for (let i = 0; i < 5; i++) { const v = -1 + bV + (2 - 2 * bV) * (i + .5) / 5; s += bm(-1 + bU / 2, v) + bm(1 - bU / 2, v); }
    s += `<path d="${quad(-1 + bU, -1 + bV, 1 - bU, 1 - bV)}" fill="${c.g}"/><path d="${quad(-1 + bU + gU, -1 + bV + gV, 1 - bU - gU, 1 - bV - gV)}" fill="${c.f}"/>`;
    const fu = 1 - bU - gU, fv = 1 - bV - gV;
    if (o.style === "persian") {
      // small stepped corner motifs woven in a medium tone of the border (never bright gold, which reads as a crescent in
      // steep perspective), a lobed central medallion with its pendants, little flowers in the field
      const cm = rugMix(c.b, c.g, .32);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const p = (du, dv) => [a * (fu - U(du)), b * (fv - V(dv))];
        s += `<path d="${poly([p(0, 0), p(16, 0), p(16, 4), p(10, 4), p(10, 10), p(4, 10), p(4, 16), p(0, 16)])}" fill="${cm}"/>` + dia(a * (fu - U(5)), b * (fv - V(5)), 2.2, c.b); });
      const R = 34, lob = (r, fill) => { const pts = []; for (let k = 0; k < 32; k++) { const ang = k / 32 * Math.PI * 2, rr = r * (1 + .1 * Math.cos(ang * 8)); pts.push([U(rr * Math.cos(ang)), V(rr * Math.sin(ang))]); } return `<path d="${poly(pts)}" fill="${fill}"/>`; };
      s += dia(0, -V(R + 10), 8, c.m) + dia(0, V(R + 10), 8, c.m) + lob(R, c.m) + lob(R * .72, c.e) + lob(R * .52, c.a);
      if (o.motif === "crescent") { const pts = []; for (let k = 0; k <= 20; k++) { const ang = -Math.PI / 2 + k / 20 * Math.PI; pts.push([U(-15 * Math.cos(ang) + 2), V(15 * Math.sin(ang))]); } for (let k = 20; k >= 0; k--) { const ang = -Math.PI / 2 + k / 20 * Math.PI; pts.push([U(-8 * Math.cos(ang) + 2), V(13 * Math.sin(ang))]); } s += `<path d="${poly(pts)}" fill="${c.e}"/>`; }
      else if (o.motif === "sun" || o.motif === "star") { const n = o.motif === "sun" ? 12 : 5, pts = []; for (let k = 0; k < n * 2; k++) { const ang = -Math.PI / 2 + k * Math.PI / n, rr = k % 2 ? (o.motif === "sun" ? 11 : 7) : (o.motif === "sun" ? 16 : 17); pts.push([U(rr * Math.cos(ang)), V(rr * Math.sin(ang))]); } s += `<path d="${poly(pts)}" fill="${c.e}"/>`; }
      else s += dia(0, 0, 10, c.e) + dia(0, 0, 5, c.m);
      [[-.55, -.45], [.55, -.45], [-.55, .45], [.55, .45], [-.75, 0], [.75, 0]].forEach(([u, v]) => { s += dia(u * fu, v * fv, 5, c.a) + dia(u * fu, v * fv, 2, c.e); });
    } else if (o.style === "runner") {
      // a flatweave: three bands of small diamonds across, wavy lines between
      [-.5, 0, .5].forEach((v, j) => { for (let i = 0; i < 9; i++) { const u = -fu + (2 * fu) * (i + .5) / 9; s += dia(u, v * fv, j === 1 ? 7 : 5, j === 1 ? c.m : c.a) + (j === 1 ? dia(u, v * fv, 3, c.e) : ""); } });
      [-.25, .25].forEach((v) => { let pts = ""; for (let i = 0; i <= 24; i++) { const u = -fu + 2 * fu * i / 24; pts += (i ? " L" : "M") + P(u, v * fv + V(i % 2 ? 2 : -2)); } s += `<path d="${pts}" fill="none" stroke="${c.e}" stroke-width="1.4" stroke-linejoin="round"/>`; });
    } else {
      // kilim: three big stepped lozenges in a row, rows of small hooks above and below
      const n = o.n || 3; for (let i = 0; i < n; i++) { const u = -fu + 2 * fu * (i + .5) / n, r = Math.min(26, W2 * fu / n * .8);
        s += step(u, 0, r, c.m) + step(u, 0, r * .62, c.a) + step(u, 0, r * .3, c.e); }
      [-.72, .72].forEach((v) => { for (let i = 0; i < 2 * n + 2; i++) { const u = -fu + 2 * fu * (i + .5) / (2 * n + 2); s += dia(u, v * fv, 4, c.m); } });
    }
    // the weave: faint weft lines across, and a soft shade on the far half
    for (let k = 1; k < 14; k++) { const v = -1 + k * 2 / 14; s += `<path d="M${P(-1, v)} L${P(1, v)}" stroke="#3a2a1a" stroke-width=".9" opacity=".07"/>`; }
    s += `<path d="${quad(-1, -1, 1, -.2)}" fill="#3a2a1a" opacity=".05"/><path d="${quad(-1, -1, 1, 1)}" fill="none" ${S(1.6)}/>`;
    return s;
  }
  // a round braided rag rug lying on the floor: rounds of plait wound out from the middle, cols = [c, darker] pairs
  function braidRug(cx, cy, rx, ry, cols, n = 9) {
    let s = rugShadow(cx, cy + ry * .25, rx * .98, ry * .9, .14);
    const seq = [0, 0, 1, 2, 2, 1, 0, 2, 1, 0, 1];
    for (let i = 0; i < n; i++) { const k = 1 - i / n, [c, d] = cols[seq[i % seq.length]], a = rx * k, b = ry * k, w = rx / n;
      s += `<ellipse cx="${cx}" cy="${cy}" rx="${n1(a)}" ry="${n1(b)}" fill="${c}"${i === 0 ? ` ${S(1.6)}` : ""}/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${n1(a - w / 2)}" ry="${n1(Math.max(.8, b - w / 2 * ry / rx))}" fill="none" stroke="${d}" stroke-width="${n1(w * .55)}" stroke-dasharray="${n1(w * .3)} ${n1(w * .36)}" opacity=".8"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${n1(a - w)}" ry="${n1(Math.max(.6, b - w * ry / rx))}" fill="none" stroke="#3a2a1a" stroke-width=".8" opacity=".18"/>`; }
    return s + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" ${S(1.6)}/>`;
  }
  // rug({ style, ... }): style "kilim" | "persian" | "runner" -> rugW, "braided" -> braidRug; missing colours come from
  // P.rugs.slate (woven) or P.rugs.braid (braided)
  function rug(o) {
    if (o.style === "braided") return braidRug(o.cx, o.cy, o.rx, o.ry || o.rx * .32, o.cols || RP.rugs.braid, o.n || 9);
    const wn = o.wNear || o.w || 200, wf = o.wFar || wn * .8;
    return rugW(Object.assign({}, o, { pal: Object.assign({}, RP.rugs.slate, o.pal || {}) }), o.cx, o.cy, wf, wn, o.h || wn * .3);
  }
  const refined = { P: RP, ivy, fern, hangingBasket, lightShaft, dimCorner, contactShadow, rug };

  window.COZY_ROOMS = {
    KEY, INK, C, S, ICON, uid, found, plush, plushOptions, cast, shelf, spot, wall, floor, wallSlot, floorSlot, WALLS, FLOORS, sound, refined,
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
