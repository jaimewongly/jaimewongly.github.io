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

  const ICON = {
    back: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14,5 L7,12 L14,19" fill="none" ${S(3.2)}/></svg>`,
    town: `<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M3,21 V11 L8,6 L13,11 V21Z M13,21 V13 H21 V21Z" fill="#ffe08a" ${S(2)}/></svg>`,
    close: `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6,6 L18,18 M18,6 L6,18" fill="none" ${S(3.2)}/></svg>`,
  };

  window.COZY_ROOMS = {
    KEY, INK, C, S, ICON, uid, found, plush, cast, shelf, spot,
    add(room) {
      if (!room || typeof room.id !== "string" || typeof room.draw !== "function") throw new Error("rooms: a room needs an id and a draw()");
      room.slots = Array.isArray(room.slots) ? room.slots : [];
      room.needs = Array.isArray(room.needs) ? room.needs : [];
      rooms.set(room.id, room);
    },
    get: (id) => rooms.get(id) || null,
    ids: () => [...rooms.keys()],
    pickOf, setPick, readAll,
  };
})();
