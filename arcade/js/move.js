/* Move my progress (Jaime, 2026-12-24: "I don't want her to lose all her beetles and everything").
 * The website (jaimewongly.github.io) and the App Store app (capacitor://localhost) keep their saves in separate places,
 * and so does every other device. This page packs every arcade save into one code the player copies themselves, and
 * unpacks a code on the other side. No server, no account: nothing is sent anywhere.
 *
 * The code: "cozy1" + method + "." + checksum + "." + data
 *   method   d = deflate (CompressionStream), j = plain (a browser without CompressionStream)
 *   checksum CRC-32 of the JSON before packing, 8 hex digits
 *   data     base64url of the packed JSON: { v: 1, at: "2026-12-24T...", keys: { "beetlematch.v1": "...", ... } }
 * A code only ever writes keys that start with one of SAVES below (and never the app's own or this page's keys).
 *
 * Every game's save keys, found by reading each game's code for localStorage (2026-12-24). A NEW GAME WITH A NEW SAVE
 * NAME MUST BE ADDED HERE, or its progress won't move. Every game uses localStorage only (no IndexedDB, no cookies).
 */
(function () {
  "use strict";
  const SAVES = [
    "arcade.", "cozy.",                                   // the arcade (plays, hearts, town, notice board) and the shared closet, town and settings
    "balance:", "balloonheights:", "beetlematch.", "bento.", "bentobox.", "cakestacks:", "carrot-patch-", "chesspals.",
    "circuit-trace.", "circus-tents.", "cookiebox:", "crossroads:", "double-bubble.", "dressup.", "ducksahoy.",
    "fins-frosting-", "fishtanks.", "fours-company-", "galaxies:", "hamstertubes:", "hashi-bridges.", "kakuro.",
    "lantern-festival.", "little-lagoons-", "little-pinball.", "masyu-", "merry-rounds:", "parcel-post.", "pixelpals.",
    "plain-crossword-", "roly-poly-lanes.", "slitherlink:", "snowfall-stars.", "sockdrawer.", "sparkle-swap-",
    "spider-solitaire.", "stuffy-sort-", "sunmoon:", "sunnyslice.", "sunnystacks.", "sweet-sleuth.", "teacup-cryptics-",
    "teeny-golf.", "tile-garden-", "toy-box-", "wordgrid.", "yarn-paws.", "bonk-a-clown.", "sound-lab-", "spotoftea.", "theusual.", "molepop.", "billiards.", "hoodoodigs.", "hivefive.",
    "teeny-golf.", "tile-garden-", "toy-box-", "wordgrid.", "yarn-paws.", "bonk-a-clown.", "sound-lab-", "spotoftea.", "theusual.", "molepop.", "billiards.", "hoodoodigs.",
    "trailride.", "jazz-jam-",   // TRAIL RIDE (trail-ride branch)
    "marblerun.",   // MARBLE RUN (marble-run branch)
    "stained-glass-",   // STAINED GLASS (stained-glass branch)
    // retired games whose pages are still on the website (not in the app): their saves come along between browsers
    "cookierush.", "cozyKitchen.", "lets-go-fishing-", "mossandpip.", "snackSnake.",
  ];
  // never packed and never written: the app's own copy of every save (app-bridge.js), its flag, this page's backup,
  // and whether this device downloaded the offline copy (a fact about this device, not progress)
  const NEVER = ["cozy.saves.", "cozy.bridge.", "cozy.move.", "arcade.offline"];
  const BACKUP = "cozy.move.backup";
  const MAX_CODE = 8e6, MAX_KEYS = 5000;
  const ok = (k) => typeof k === "string" && k.length <= 200 && SAVES.some((p) => k.startsWith(p)) && !NEVER.some((p) => k.startsWith(p));

  const $ = (id) => document.getElementById(id);
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  window.COZY_MOVE = { SAVES, NEVER, ok };   // for the tests

  function mine() {   // this device's progress: { key: value } for every allowed key
    const out = {};
    if (!ls) return out;
    try { for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (ok(k)) { const v = ls.getItem(k); if (v != null) out[k] = v; } } } catch (e) { /* private mode */ }
    return out;
  }

  // ---------- what's inside: each game's own arcade line (games.js read), over a set of keys ----------
  const HIDDEN = window.ARCADE_HIDDEN || [];
  const GAMES = (window.ARCADE_GAMES || []).filter((g) => !HIDDEN.includes(g.id) && !g.soon);
  function shim(keys) {
    let touched = false;
    const has = (k) => Object.prototype.hasOwnProperty.call(keys, k);
    const json = (k) => { if (!has(k)) return null; touched = true; try { return JSON.parse(keys[k]); } catch (e) { return null; } };
    const S = {
      json, num(k) { if (!has(k)) return 0; touched = true; const n = parseFloat(keys[k]); return isFinite(n) ? n : 0; },
      keys(p) { const r = Object.keys(keys).filter((k) => k.startsWith(p)); if (r.length) touched = true; return r; },
      vals(o) { return o && typeof o === "object" ? Object.values(o).filter((v) => v != null && v !== false) : []; },
      size(o) { return o && typeof o === "object" ? Object.keys(o).length : 0; },
      time() { return ""; },
    };
    return { S, touched: () => touched, reset() { touched = false; } };
  }
  function summary(keys) {
    const sh = shim(keys), games = [];
    GAMES.forEach((g) => {
      if (!g.read) return;
      sh.reset(); let r = null;
      try { r = g.read(sh.S); } catch (e) { r = null; }
      if (!sh.touched()) return;
      const stats = r && Array.isArray(r.stats) ? r.stats.filter(Boolean) : [];
      games.push({ name: g.name, stats });
    });
    const n = (k, f) => { try { return f(JSON.parse(keys[k])); } catch (e) { return 0; } };
    const beetles = n("beetlematch.v1", (d) => (d && Array.isArray(d.found) ? d.found.length : 0));
    const dressed = n("cozy.wardrobe", (w) => (w ? Object.keys(w).filter((k) => k !== "v" && w[k] && typeof w[k] === "object" && Object.keys(w[k]).length).length : 0));
    const golf = n("teeny-golf.v1", (d) => (d && d.worlds && typeof d.worlds === "object" ? Object.values(d.worlds).filter((w) => w && typeof w.best === "number").length : 0));
    const bits = [`${games.length} game${games.length === 1 ? "" : "s"}`];
    if (beetles) bits.push(`${beetles} beetle${beetles === 1 ? "" : "s"}`);
    if (golf) bits.push(`${golf} golf world${golf === 1 ? "" : "s"} done`);
    if (dressed) bits.push(`${dressed} friend${dressed === 1 ? "" : "s"} dressed up`);
    return { games, line: bits.length > 2 ? bits.slice(0, -1).join(", ") + " and " + bits[bits.length - 1] : bits.join(" and "), count: Object.keys(keys).length };
  }
  function showSummary(sumEl, listEl, s, lead) {
    sumEl.textContent = s.games.length ? `${lead}${s.line}.` : (lead ? "This code has no game progress in it yet." : "No progress on this device yet: play a game first, then make a code.");
    const shown = s.games.slice(0, 40);
    listEl.innerHTML = shown.map((g) => `<li><b>${esc(g.name)}</b>${g.stats.length ? ": " + esc(g.stats.join(", ")) : ""}</li>`).join("") +
      (s.games.length > shown.length ? `<li class="more">and ${s.games.length - shown.length} more</li>` : "");
  }

  // ---------- packing ----------
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(bytes) { let c = 0xffffffff; for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 0xff] ^ (c >>> 8); return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, "0"); }
  function b64url(bytes) {
    let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unb64url(t) {
    const s = atob(t.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((t.length + 3) % 4));
    const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    return b;
  }
  async function through(bytes, stream) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer()); }
  const canPack = () => typeof CompressionStream === "function";
  async function pack(keys, plain) {
    const raw = new TextEncoder().encode(JSON.stringify({ v: 1, at: new Date().toISOString(), keys }));
    const sum = crc32(raw);
    if (!plain && canPack()) { try { return `cozy1d.${sum}.${b64url(await through(raw, new CompressionStream("deflate")))}`; } catch (e) { /* fall back to plain */ } }
    return `cozy1j.${sum}.${b64url(raw)}`;
  }
  class Kind extends Error {}
  async function unpack(text) {
    // a code pasted out of a message may have been wrapped onto several lines: line breaks go, spaces still end the code
    const t = String(text || "").replace(/[\r\n]+/g, "").trim();
    if (!t) throw new Kind("Paste a code first. It starts with cozy1.");
    const m = t.match(/cozy(\d+)([a-z])\.([0-9a-f]{8})\.([A-Za-z0-9_-]+)/);
    if (!m) throw new Kind(/cozy\d/.test(t) ? "That code looks cut short. Try copying the whole code again." : "That doesn't look like a Cozy Arcade code. It should start with cozy1.");
    if (m[1] !== "1") throw new Kind("That code was made by a newer Cozy Arcade. Update this one, then try again.");
    if (m[4].length > MAX_CODE) throw new Kind("That code is too big to read.");
    let bytes;
    try { bytes = unb64url(m[4]); } catch (e) { throw new Kind("That code has a mistake in it. Try copying the whole code again."); }
    if (m[2] === "d") {
      if (typeof DecompressionStream !== "function") throw new Kind("This browser can't open that code. Update it, or make a new code on a device that's up to date.");
      try { bytes = await through(bytes, new DecompressionStream("deflate")); } catch (e) { throw new Kind("That code is missing a piece. Try copying the whole code again."); }
    } else if (m[2] !== "j") throw new Kind("That code was made by a newer Cozy Arcade. Update this one, then try again.");
    if (crc32(bytes) !== m[3]) throw new Kind("That code has a mistake in it. Try copying the whole code again.");
    let d;
    try { d = JSON.parse(new TextDecoder().decode(bytes)); } catch (e) { throw new Kind("That code has a mistake in it. Try copying the whole code again."); }
    if (!d || typeof d !== "object" || d.v !== 1 || !d.keys || typeof d.keys !== "object" || Array.isArray(d.keys)) throw new Kind("That code was made by a newer Cozy Arcade. Update this one, then try again.");
    const keys = {};
    let n = 0;
    for (const [k, v] of Object.entries(d.keys)) { if (ok(k) && typeof v === "string" && ++n <= MAX_KEYS) keys[k] = v; }
    return { keys, at: typeof d.at === "string" ? d.at : "" };
  }

  // ---------- writing: back up this device first, so Undo can put it back ----------
  function replaceWith(keys) {   // swaps this device's progress for `keys`; on failure puts the old progress back
    const before = mine();
    const write = (set) => { Object.keys(mine()).forEach((k) => ls.removeItem(k)); Object.entries(set).forEach(([k, v]) => ls.setItem(k, v)); };
    try { write(keys); }
    catch (e) { try { write(before); } catch (x) { /* nothing more to do */ } throw new Kind("This device ran out of room for it. Free some space, then try again."); }
    return before;
  }
  function saveBackup(before) {
    try { ls.setItem(BACKUP, JSON.stringify({ at: new Date().toISOString(), keys: before })); return true; } catch (e) { return false; }
  }
  function readBackup() { try { const b = JSON.parse(ls.getItem(BACKUP)); return b && b.keys && typeof b.keys === "object" ? b : null; } catch (e) { return null; } }

  // ---------- the page ----------
  let code = "", incoming = null, lastBefore = null;
  function refreshMine() { showSummary($("mine"), $("mine-list"), summary(mine()), "On this device: "); }
  function oops(msg) { $("oops").textContent = msg; $("oops").hidden = !msg; }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(() => true, () => fallback());
    return Promise.resolve(fallback());
    function fallback() { const a = $("code-out"); a.focus(); a.select(); a.setSelectionRange(0, t.length); try { return document.execCommand("copy"); } catch (e) { return false; } }
  }
  const kb = (n) => (n < 1024 ? `${n} letters` : `${Math.round(n / 1024)}k letters`);

  $("make-btn").addEventListener("click", async () => {
    const b = $("make-btn"); b.disabled = true;
    try {
      const keys = mine();
      if (!Object.keys(keys).length) { $("mine").textContent = "No progress on this device yet: play a game first, then make a code."; return; }
      code = await pack(keys);
      $("code-out").value = code; $("code-size").textContent = `(${kb(code.length)})`;
      $("code-box").hidden = false; $("share-btn").hidden = !navigator.share;
      $("copy-note").className = "note"; $("copy-note").textContent = "Send it to yourself (a message, an email or a note), then open Move my progress on the other device.";
    } finally { b.disabled = false; }
  });
  $("copy-btn").addEventListener("click", async () => {
    const done = await copyText(code);
    $("copy-note").className = done ? "note ok" : "note";
    $("copy-note").textContent = done ? "Copied! Now paste it on the other device." : "Couldn't copy it automatically: press and hold the code, then choose Copy.";
  });
  $("share-btn").addEventListener("click", async () => {
    try { await navigator.share({ title: "My Cozy Arcade progress", text: code }); } catch (e) { /* closed the share sheet */ }
  });
  if (navigator.clipboard && navigator.clipboard.readText) {
    $("paste-btn").hidden = false;
    $("paste-btn").addEventListener("click", async () => { try { const t = await navigator.clipboard.readText(); if (t) { $("code-in").value = t; check(); } } catch (e) { $("code-in").focus(); } });
  }
  async function check() {
    oops(""); $("theirs").hidden = true; $("confirm").hidden = true; $("done").hidden = true; incoming = null;
    try {
      const r = await unpack($("code-in").value);
      const s = summary(r.keys);
      if (!s.count) throw new Kind("That code has no game progress in it yet.");
      incoming = r.keys;
      const when = r.at && !isNaN(Date.parse(r.at)) ? ` (made ${new Date(r.at).toLocaleDateString(undefined, { day: "numeric", month: "long" })})` : "";
      showSummary($("theirs-sum"), $("theirs-list"), s, `In this code${when}: `);
      $("theirs").hidden = false; $("move-btn").hidden = false;
    } catch (e) { oops(e instanceof Kind ? e.message : "That code has a mistake in it. Try copying the whole code again."); }
  }
  $("check-btn").addEventListener("click", check);
  $("move-btn").addEventListener("click", () => { $("confirm").hidden = false; $("move-btn").hidden = true; $("yes-btn").focus(); });
  $("no-btn").addEventListener("click", () => { $("confirm").hidden = true; $("move-btn").hidden = false; });
  $("yes-btn").addEventListener("click", () => {
    if (!incoming || !ls) return;
    try {
      const before = replaceWith(incoming);
      lastBefore = before; saveBackup(before);
      $("theirs").hidden = true; $("done").hidden = false; $("undo-btn").hidden = false; $("undo-later").hidden = true;
      $("done-msg").textContent = "Moved! Your games are ready here.";
      refreshMine();
    } catch (e) { oops(e instanceof Kind ? e.message : "Something went wrong, and nothing was changed."); }
  });
  function undo() {
    const b = lastBefore || (readBackup() || {}).keys;
    if (!b) return;
    try {
      replaceWith(b);
      try { ls.removeItem(BACKUP); } catch (e) { /* fine */ }
      lastBefore = null;
      $("done").hidden = false; $("undo-btn").hidden = true; $("undo-later").hidden = true; $("theirs").hidden = true;
      $("done-msg").textContent = "Undone: this device has its own progress back.";
      refreshMine();
    } catch (e) { oops(e instanceof Kind ? e.message : "Something went wrong, and nothing was changed."); }
  }
  $("undo-btn").addEventListener("click", undo);
  $("undo-old").addEventListener("click", undo);
  if (readBackup()) $("undo-later").hidden = false;
  refreshMine();
})();
