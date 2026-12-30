/* Jazz Jam: a calm rhythm game in the museum's Jazz Lounge. Lion plays the double bass; the notes slide down his four
 * strings to the rings by his paw. Tap the string as its note reaches the ring, hold the long ones. A missed note still
 * plays, only softer, and nothing ever stops the song. Each song gives one to three stars for the notes played (any
 * tap inside the window is a hit; 97% for three, 85% for two), and a gold record for a Perfect take (every note hit;
 * a hold counts on its first tap, and holding it through just rings it out).
 * Then the curtain call: every friend takes a spotlight.
 *
 * Saves in localStorage "jazz-jam-v1": { v: 2, diff, genre (the crate last opened), best: { songId: { easy, hard } },
 * perfect: { songId: { easy, hard } }, played: { songId: true }, open: { songId: true }, help, offset (ms), sound }.
 * A damaged save is ignored. v 2 (the genres): each genre opens on its own; a v 1 save carries every song it had open
 * into `open`, once, so nobody loses a song. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const GRACE = 1200;   // the house win grace (ms): taps are ignored this long, then "Tap to skip"
  const S = window.JJ_SONGS, M = window.JJ_MUSIC, HI = window.HOUSE_ICONS;
  const INK = "#7a4e32", CREAM = "#fffaf3";
  const LANE_COL = ["#8fdc9a", "#8fc6f0", "#ff9fb2", "#ffd45e"];
  const LANE_DEEP = ["#5aa86a", "#4f8fb0", "#d0607a", "#d9a72a"];
  const EZ_COL = "#ffd45e", EZ_DEEP = "#d9a72a";   // Easy's one colour: the bar and every note
  const KEY_LANE = { d: 0, f: 1, j: 2, k: 3, 1: 0, 2: 1, 3: 2, 4: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the save ----------
  const KEY = "jazz-jam-v1";
  let save = { v: 2, diff: "easy", genre: null, best: {}, perfect: {}, played: {}, open: {}, help: false, offset: 0, sound: true };
  let migrate = false;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      if (raw.diff === "hard" || raw.diff === "easy") save.diff = raw.diff;
      ["best", "perfect", "played", "open"].forEach((k) => { if (raw[k] && typeof raw[k] === "object" && !Array.isArray(raw[k])) save[k] = raw[k]; });
      if (typeof raw.genre === "string") save.genre = raw.genre;
      migrate = raw.v !== 2;
      save.help = !!raw.help; save.sound = raw.sound !== false;
      if (typeof raw.offset === "number" && isFinite(raw.offset)) save.offset = Math.max(-250, Math.min(250, raw.offset));
    }
  } catch (e) { /* a damaged save: start fresh */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* full or private */ } };
  const bestOf = (id, d = save.diff) => { const b = save.best[id]; return b && typeof b === "object" ? (b[d] | 0) : 0; };
  const perfectOf = (id, d = save.diff) => { const p = save.perfect[id]; return !!(p && typeof p === "object" && p[d]); };
  // the one-time carry-over from the single set list (v 1): its old rule over its old order opened the first three
  // songs and each one after a played song; every song it opened stays open
  const OLD_ORDER = ["walking-home", "lamplight-stroll", "honey-toast", "velvet-chairs", "marble-floor-shuffle", "little-bossa", "teacup-waltz", "brass-rail-blues",
    "midnight-navy", "spotlight-swing", "rainy-window", "last-call", "pompadour-bop", "heavy-velvet", "boots-and-bluebells", "thunder-paws"];
  if (migrate) {
    OLD_ORDER.forEach((id, i) => { if (i < 3 || save.played[OLD_ORDER[i - 1]]) save.open[id] = true; });
    save.v = 2; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* full or private */ }
  }
  // ---------- genres: each crate opens on its own ----------
  const songById = (id) => S.SONGS.find((s) => s.id === id);
  const genreOf = (id) => S.GENRES.find((g) => g.id === id);
  const songsIn = (gid) => S.SONGS.filter((s) => s.genre === gid);
  const liveGenres = () => S.GENRES.filter((g) => songsIn(g.id).length);   // a crate shows once it has a song
  // open: the first song of its genre, a song played, the song after a played one, or one the old list had open
  function unlocked(song) {
    if (!song) return false;
    const list = songsIn(song.genre), k = list.indexOf(song);
    return k <= 0 || !!save.played[song.id] || !!save.played[list[k - 1].id] || !!save.open[song.id];
  }
  const nextIn = (song) => { const list = songsIn(song.genre); return list[list.indexOf(song) + 1] || null; };
  const songCol = (s) => s.col || (genreOf(s.genre) || { c: ["#ffd45e", "#ffd45e"] }).c[1];
  M.set(save.sound);

  // ---------- small drawings ----------
  const star = (on, cls = "") => `<svg class="st ${cls}" viewBox="0 0 24 24" aria-hidden="true">${HI ? HI.svg(on ? "star" : "star-empty").replace(/^<svg[^>]*>|<\/svg>$/g, "") : ""}</svg>`;
  function record(col, gold, size = 44) {
    const lab = gold ? "#ffd45e" : col, disc = gold ? "#e0b04a" : "#3a2a26", groove = gold ? "#f6d784" : "#6a5048";
    return `<svg viewBox="-22 -22 44 44" width="${size}" height="${size}" aria-hidden="true"><circle r="20" fill="${disc}" stroke="${INK}" stroke-width="2.4"/>
      <circle r="15" fill="none" stroke="${groove}" stroke-width="1.2"/><circle r="11.5" fill="none" stroke="${groove}" stroke-width="1"/>
      <path d="M-12,-8 A14.5,14.5 0 0 1 -4,-13.8" fill="none" stroke="${gold ? "#fff3c4" : "#8a6c62"}" stroke-width="2" stroke-linecap="round"/>
      <circle r="7" fill="${lab}" stroke="${INK}" stroke-width="1.8"/><circle r="1.6" fill="${INK}"/></svg>`;
  }
  const LOCK = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${HI ? HI.svg("lock").replace(/^<svg[^>]*>|<\/svg>$/g, "") : ""}</svg>`;

  // ---------- the stage (the museum lounge's own drawing, baked) ----------
  const stageBox = $("stage");
  let stageReady = false;
  // ---------- the band's look, per genre (the look hook) ----------
  // Each genre has a look: the band's clothes and instruments (tools/genre-art.js), baked to one stage drawing per look
  // by tools/bake_stage.py (img/stage.svg is jazz, img/stage-<look>.svg the rest, all in SHELL). A genre's look is its
  // own id when there is a stage for it, else S.GENRES[].look, else jazz. Only one stage is fetched and kept at a time,
  // when a song starts or a crate opens.
  const STV = "20261229venue3";
  const STAGES = { jazz: "img/stage.svg?v=" + STV };
  ["ballad", "latin", "rockabilly", "country", "metal", "emo", "metalcore", "pop", "idol", "poppunk", "ska", "funk", "lofi", "chiptune", "adventure"]
    .forEach((k) => { STAGES[k] = `img/stage-${k}.svg?v=${STV}`; });
  const lookOf = (genre) => { const g = genreOf(genre); return STAGES[genre] ? genre : g && STAGES[g.look] ? g.look : "jazz"; };
  // Lion's bass on the play screen per look: upright for jazz, ballads, Latin and rockabilly, acoustic for country,
  // electric for the rest. Only the wood, the edge line (purfling), the board, side dots and the strings change:
  // nothing static goes across the board, so the scrolling beat lines stay readable.
  const NECK_UP = { wood: "#c98548", purf: "#e8ad74", board: "#3a2a26" };
  const NECKS = {
    jazz: NECK_UP, ballad: NECK_UP, latin: NECK_UP,
    rockabilly: { wood: "#ecc98a", purf: "#fffaf3", board: "#3a2a26" },
    country: { wood: "#ecc57e", purf: "#8a5c40", board: "#5a3a2a", dots: "#fff1dc", rosette: true },
    metal: { wood: "#2e2628", purf: "#d8323f", board: "#3a2a26", dots: "#d9dde3", steel: true },
    emo: { wood: "#8fc6f0", purf: "#fffaf3", board: "#3a2a26", dots: "#fff1dc", steel: true },
    metalcore: { wood: "#c8323e", purf: "#2e2628", board: "#2e2628", dots: "#d9dde3", steel: true },
    pop: { wood: "#fff1dc", purf: "#8fdcc8", board: "#3a2a26", dots: "#fff1dc", steel: true },
    idol: { wood: "#fff1dc", purf: "#ff7a6b", board: "#3a2a26", dots: "#ffd45e", steel: true },
    poppunk: { wood: "#8fdc9a", purf: "#fffaf3", board: "#3a2a26", dots: "#fff1dc", steel: true },
    ska: { wood: "#2e6a86", purf: "#fffaf3", board: "#3a2a26", dots: "#fff1dc", steel: true },
    funk: { wood: "#8e3a2a", purf: "#ffd45e", board: "#3a2a26", dots: "#fff1dc", steel: true },
    lofi: { wood: "#b8865a", purf: "#f3e2c4", board: "#3a2a26", dots: "#f3e2c4", steel: true },
    chiptune: { wood: "#8fdc9a", purf: "#2e2628", board: "#2e2628", dots: "#ffd45e", steel: true },
    adventure: { wood: "#3a8f86", purf: "#fffaf3", board: "#3a2a26", dots: "#fff1dc", steel: true },
  };
  // ---------- the venue, per crate (docs/ADD-A-VENUE.md) ----------
  // A look with a venue has its own room baked into its stage drawing (tools/venues.js), its own page backdrop and
  // stage lights in the CSS (body[data-look] / .stage[data-look]), and its name on a plate when a song starts there.
  // Its lights swap on the beat by one attribute (data-bt on the stage), so nothing is redrawn. Jazz keeps the lounge.
  const VENUES = { metal: "Rumble Arena", country: "Chinook Rodeo", idol: "Starlight Stage", emo: "The Basement", chiptune: "Pixel Arcade",
    ballad: "Lantern Roof Garden", latin: "Sunset Plaza", rockabilly: "Comet Diner", metalcore: "The Steel Yard", pop: "Studio Seven",
    poppunk: "Kickflip Park", ska: "Gull Pier Bandstand", funk: "The Glide Rink", lofi: "The Rainy Room", adventure: "Firefly Glade" };
  let helloLook = null;   // the venue whose name was last shown (shown again only when the venue changes)
  function venueHello() {
    if (!play || !GS || play.state === "curtain" || play.state === "card") return;
    const look = lookOf(play.song.genre);
    if (!VENUES[look] || stageBox.dataset.look !== look || helloLook === look) return;
    helloLook = look; plate(`<small>Live at</small><b>${VENUES[look]}</b>`, "jg-up venue");
  }
  let stageLook = null;
  function drawBand(genre) {
    const look = lookOf(genre);
    if (look === stageLook) return;
    stageLook = look;
    fetch(STAGES[look]).then((r) => (r.ok ? r.text() : "")).then((t) => {
      if (!/^\s*<svg/.test(t) || stageLook !== look) return;
      stageBox.innerHTML = t; stageBox.dataset.look = look; document.body.dataset.look = look; stageBox.classList.toggle("venue", !!VENUES[look]);
      const svg = stageBox.querySelector("svg");
      svg.setAttribute("viewBox", "0 48 390 356"); svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
      svg.setAttribute("aria-hidden", "true");
      stageReady = true; grooveStage(svg); lightStage(); venueHello();
    }).catch(() => { if (stageLook === look) stageLook = null; });
  }
  function lightStage() {
    if (!stageReady) return;
    const band = play ? play.song.band : view === "menu" ? ["lion", "pepper", "leelee", "luigi", "snowpig"] : [];
    stageBox.querySelectorAll(".jz-p").forEach((g) => g.classList.toggle("on", band.includes(g.dataset.who)));
    stageBox.querySelectorAll(".jz-cone").forEach((g) => g.classList.toggle("rest", !band.includes(g.dataset.c)));
    stageBox.dataset.mood = play ? play.song.feel : "";   // (the metal song's stage glows red)
    const name = stageBox.querySelector("#muJzName"); if (name) name.textContent = play ? play.song.name : "Jazz Jam";
  }
  // ---------- the groove on the stage ----------
  // Five levels (0 to 4). Each one lights the stage more and gets the room moving: 0 dim and still; 1 the lights come
  // up and the band sways; 2 the spotlights swing, the band bounces and the audience pops up at the front; 3 coloured
  // beams, Pepper's cymbal shines, the audience claps; 4 everything at full, the horns lift and the marquee bulbs chase.
  // All of it is on the stage and the edges of the bass: nothing ever goes over the notes.
  const SVGNS = "http://www.w3.org/2000/svg";
  const BEAMS = [["#ff9fb2", 14, 30, 1], ["#ffd45e", 376, 30, -1]];   // one rose and one gold, each sweeping its own side
  let GS = null;
  const CROWD_Y = 410;   // the audience's head line, just under the stage's front edge (the drawing shows down to 388)   // the stage's groove parts, once the drawing is in
  function grooveStage(svg) {
    const mk = (tag, at, html) => { const e = document.createElementNS(SVGNS, tag); Object.keys(at || {}).forEach((k) => e.setAttribute(k, at[k])); if (html) e.innerHTML = html; return e; };
    const cones = svg.querySelector(".jz-cones");
    const beams = BEAMS.map(([c, x, y, dir], i) => { const e = mk("path", { class: "jg-beam", d: `M${x - 7},${y} L${x + dir * 120 - 40},404 L${x + dir * 120 + 40},404 L${x + 7},${y} Z`, fill: c }); e.dataset.x = x; e.dataset.y = y; e.dataset.i = i; return e; });
    if (cones) beams.slice().reverse().forEach((b) => cones.insertBefore(b, cones.firstChild));
    const dim = mk("rect", { class: "jg-dim", x: -20, y: 0, width: 430, height: 700, fill: "#141a38" });
    const riser = svg.querySelector(".jz-riser") || svg.querySelector('rect[x="92"][y="301"]') || svg.querySelector(".jz-p");
    if (riser) riser.parentNode.insertBefore(dim, riser); else svg.appendChild(dim);
    // Pepper's ride cymbal: a little shine on the beat
    const cym = mk("g", { class: "jg-cym", transform: "translate(304 244)" }, `<path d="M0,-12 Q1.6,-1.6 12,0 Q1.6,1.6 0,12 Q-1.6,1.6 -12,0 Q-1.6,-1.6 0,-12 Z" fill="#fff4c8" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`);
    svg.appendChild(cym);
    // the audience: a row of heads in silhouette at the front (cat, bunny and round ears), clapping paws over them
    const ears = (k, x) => k === 0 ? `<path d="M${x - 17},-10 L${x - 15},-27 L${x - 5},-18 Z M${x + 17},-10 L${x + 15},-27 L${x + 5},-18 Z"/>`
      : `<circle cx="${x - 16}" cy="-15" r="7.5"/><circle cx="${x + 16}" cy="-15" r="7.5"/>`;
    const crowd = mk("g", { class: "jg-crowd", transform: `translate(0 ${CROWD_Y + 44})` });
    const rows = [0, 1].map((par) => {
      const row = mk("g", { class: "jg-row" }), lp = mk("g", { class: "jg-paws" }), rp = mk("g", { class: "jg-paws" });
      let heads = "", pl = "", pr = "";
      for (let i = par; i < 6; i += 2) {
        const x = 42 + i * 61, k = i % 2, dy = i % 3 === 1 ? 3 : 0;
        heads += `<g transform="translate(0 ${dy})" fill="${["#3a4680", "#5a4a7e", "#6b4636"][i % 3]}">${ears(k, x)}<ellipse cx="${x}" cy="0" rx="24" ry="20"/></g>`;
        pl += `<ellipse cx="${x - 19}" cy="${dy - 22}" rx="6" ry="7"/>`; pr += `<ellipse cx="${x + 19}" cy="${dy - 22}" rx="6" ry="7"/>`;
      }
      lp.innerHTML = pl; rp.innerHTML = pr;
      row.appendChild(lp); row.appendChild(rp); row.appendChild(mk("g", {}, heads));
      crowd.appendChild(row); return { row, lp, rp };
    });
    crowd.setAttribute("fill", "#5a4a7e"); crowd.setAttribute("stroke", INK); crowd.setAttribute("stroke-width", "2.6");
    crowd.setAttribute("stroke-linejoin", "round");
    svg.appendChild(crowd);
    // the marquee bulbs along the top of the stage
    const bulbs = document.createElement("div"); bulbs.className = "jg-bulbs"; bulbs.setAttribute("aria-hidden", "true");
    const up = document.createElement("div"); up.className = "jg-up"; up.setAttribute("aria-hidden", "true"); up.hidden = true;
    stageBox.appendChild(bulbs); stageBox.appendChild(up);
    const players = {};
    svg.querySelectorAll(".jz-p").forEach((g) => { players[g.dataset.who] = g; });
    GS = { svg, beams, cym, crowd, rows, bulbs, up, players, cones: [...svg.querySelectorAll(".jz-cone, .jz-hot")].map((e) => ({ e, x: (+e.getAttribute("d").split(/[ ,LMZ]+/)[1] || 0) + 9 })), crowdY: 40, n: 0 };
    fitBulbs();
  }
  function fitBulbs() {
    if (!GS) return;
    const w = stageBox.clientWidth || 360, n = Math.max(8, Math.round((w - 16) / 26));
    if (GS.n === n) return;
    GS.n = n; let h = "";
    for (let i = 0; i < n; i++) h += `<i data-k="${i}"></i>`;
    GS.bulbs.innerHTML = h; GS.bulbAt = -1;
  }
  // the visual level (the song's groove, or 4 for the curtain call) onto the stage; motion on the beat
  function grooveLevel(lv) {
    if (stageBox.dataset.g !== String(lv)) { stageBox.dataset.g = lv; if (GS) GS.bulbAt = -1; }
    stageBox.style.setProperty("--groove", (lv / 4).toFixed(2));
  }
  const SWAY = [0, 1.6, 2, 2.4, 3], HOP = [0, 0, 3, 5, 7], SPIN = [0, 0, 5, 8, 11];
  function stageFrame(now, beat, lv, moving) {
    if (!GS) return;
    const still = reduced() || !moving, b = now / beat, ph = b - Math.floor(b), hop = Math.sin(Math.PI * ph);
    // the band: sway at 1, bounce on every beat from 2, the horns lift at 4 (the curtain call has its own hop)
    if (stageBox.classList.contains("live")) {
      Object.keys(GS.players).forEach((who, i) => {
        const g = GS.players[who];
        if (!g.classList.contains("on") || still || lv === 0) { if (g.style.transform) g.style.transform = ""; return; }
        const a = SWAY[lv] * Math.sin(Math.PI * b * 0.5 + i * 0.9), y = -HOP[lv] * hop * (who === "lion" || who === "pepper" ? 0.8 : 1);
        const lift = lv >= 4 && (who === "luigi" || who === "snowpig") ? (who === "luigi" ? -5 : 5) : 0;
        g.style.transform = `translate(0px, ${y.toFixed(1)}px) rotate(${(a + lift).toFixed(2)}deg)`;
      });
    }
    // the spotlights swing from their lamps, the coloured beams sweep
    const sw = still ? 0 : SPIN[lv];
    GS.cones.forEach((c, i) => { const a = sw * Math.sin(Math.PI * b * 0.25 + i * 0.55); c.e.setAttribute("transform", a ? `rotate(${a.toFixed(2)} ${c.x} 67)` : ""); });
    GS.beams.forEach((e) => { const i = +e.dataset.i, a = still ? 0 : (e.dataset.i === "0" ? -1 : 1) * (6 + lv * 2) * (1 + Math.sin(Math.PI * b * 0.25 + i * 1.7)) * 0.5; e.setAttribute("transform", `rotate(${a.toFixed(2)} ${e.dataset.x} ${e.dataset.y})`); });
    // the cymbal shines on each beat
    if (lv >= 3) { const k = still ? 0.7 : Math.max(0, 1 - ph * 2.6); GS.cym.setAttribute("opacity", k.toFixed(2)); GS.cym.setAttribute("transform", `translate(304 244) scale(${(0.7 + k * 0.45).toFixed(2)})`); }
    // the audience rises in at 2, bobs on the beat, claps on the backbeat at 3 and 4
    const target = lv >= 2 ? 0 : 44;
    GS.crowdY += (target - GS.crowdY) * (still ? 1 : 0.12); if (Math.abs(GS.crowdY - target) < 0.3) GS.crowdY = target;
    GS.crowd.setAttribute("transform", `translate(0 ${(CROWD_Y + GS.crowdY).toFixed(1)})`);
    const bpb = play && play.state === "curtain" ? 4 : play ? play.plan.bpb : 4, beatN = Math.floor(b) % bpb, back = bpb === 3 ? beatN > 0 : beatN % 2 === 1;
    GS.rows.forEach((r, par) => {
      const bob = still || lv < 2 ? 0 : -3.5 * Math.sin(Math.PI * ph + par * Math.PI / 2) ** 2;
      r.row.setAttribute("transform", `translate(0 ${bob.toFixed(1)})`);
      const clap = lv >= 3 ? (still ? 0.5 : back ? Math.max(0, 1 - ph * 3) : 0) : -1;
      const dx = clap < 0 ? 0 : 6 * clap, show = clap < 0 ? 0 : 1;
      r.lp.setAttribute("opacity", show); r.rp.setAttribute("opacity", show);
      r.lp.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`); r.rp.setAttribute("transform", `translate(${(-dx).toFixed(1)} 0)`);
    });
    // a venue's lights swap on every beat from groove 1 (one attribute: the CSS does the rest)
    const bt = still || lv < 1 ? null : String(Math.floor(b) % 2);
    if ((stageBox.dataset.bt || null) !== bt) { if (bt) stageBox.dataset.bt = bt; else delete stageBox.dataset.bt; }
    // the bulbs: more lit at each level; at 4 they chase on the beat
    const key = lv * 100 + (lv >= 4 && !still ? Math.floor(b) % 2 : 0);
    if (key !== GS.bulbAt) {
      GS.bulbAt = key;
      const lit = Math.round(GS.n * [0, 0.25, 0.5, 0.75, 1][lv]), from = Math.floor((GS.n - lit) / 2);
      [...GS.bulbs.children].forEach((e, i) => { e.className = i >= from && i < from + lit ? (lv >= 4 ? ((i + key) % 2 ? "on" : "on hot") : "on") : ""; });
    }
  }
  function grooveRest() {
    stageBox.classList.remove("live"); delete stageBox.dataset.g; delete stageBox.dataset.bt; stageBox.style.removeProperty("--groove");
    if (!GS) return;
    Object.values(GS.players).forEach((g) => { g.style.transform = ""; });
    GS.crowdY = 44; GS.crowd.setAttribute("transform", `translate(0 ${CROWD_Y + 44})`); GS.up.hidden = true;
  }
  // the curtain call's plate over the stage, so it reads as the show after the song (a groove level-up has no
  // plate: the lights, bulbs, crash and fuller band say it)
  let upT = 0;
  function curtainPlate() { plate("<b>Curtain call!</b>", "jg-up"); }
  function plate(html, cl) {
    if (!GS) return;
    clearTimeout(upT);
    const el = GS.up; el.hidden = false; el.className = cl; el.innerHTML = html; void el.offsetWidth; el.classList.add("go");
    upT = setTimeout(() => { el.hidden = true; }, 1500);
  }
  function soloLight(who) { if (stageBox.dataset.solo !== (who || "")) { if (who) stageBox.dataset.solo = who; else delete stageBox.dataset.solo; } }
  function pluckStage() { const g = stageBox.querySelector('.jz-p[data-who="lion"]'); if (!g) return; g.classList.remove("pl"); void g.getBBox; requestAnimationFrame(() => g.classList.add("pl")); }

  // ---------- views ----------
  let view = "menu";
  function show(v) {
    view = v;
    $("menu").hidden = v !== "menu"; $("play").hidden = v !== "play";
    document.body.dataset.view = v;
    lightStage(); fit();
  }

  // ---------- the set list: record crates, one a genre, then the crate's songs ----------
  let crate = null;   // the crate whose songs show (null: all the crates)
  const ico = (n, w) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true">${HI ? HI.svg(n).replace(/^<svg[^>]*>|<\/svg>$/g, "") : ""}</svg>`;
  const lens = {};   // a song's length (s), worked out once
  const lenOf = (s) => (lens[s.id] = lens[s.id] || Math.round(S.build(s).total));
  // a crate: a wooden crate front with two record sleeves standing up out of it, in the genre's two colours
  function crateArt(g) {
    const [a, b] = g.c;
    return `<svg class="cr-top" viewBox="0 0 100 26" aria-hidden="true">
      <g transform="rotate(-7 40 26)"><rect x="24" y="2" width="34" height="34" rx="3" fill="${a}" stroke="${INK}" stroke-width="2.2"/><circle cx="41" cy="16" r="7" fill="${b}" stroke="${INK}" stroke-width="1.8"/></g>
      <g transform="rotate(6 60 26)"><rect x="46" y="5" width="34" height="34" rx="3" fill="${b}" stroke="${INK}" stroke-width="2.2"/><circle cx="63" cy="19" r="7" fill="${a}" stroke="${INK}" stroke-width="1.8"/><circle cx="63" cy="19" r="1.6" fill="${INK}"/></g></svg>`;
  }
  const diffName = () => (save.diff === "easy" ? "Easy" : "Hard");
  function drawMenu() {
    $("diffEasy").setAttribute("aria-pressed", save.diff === "easy"); $("diffHard").setAttribute("aria-pressed", save.diff === "hard");
    $("diffNote").textContent = save.diff === "easy" ? "Easy: the beats, on one wide bar. Tap anywhere." : "Hard: every note, on its own string.";
    if (crate && !songsIn(crate).length) crate = null;
    $("menu").dataset.show = crate ? "songs" : "crates";
    $("crates").hidden = !!crate; $("cratesNote").hidden = !!crate; $("shelfHead").hidden = !crate; $("songs").hidden = !crate;
    if (!crate) {
      $("crates").innerHTML = liveGenres().map((g) => {
        const list = songsIn(g.id), stars = list.reduce((t, s) => t + bestOf(s.id), 0), golds = list.filter((s) => perfectOf(s.id)).length, on = g.id === (save.genre || "jazz");
        return `<button class="crate${on ? " on" : ""}" data-g="${g.id}" aria-label="${g.name}: ${list.length} song${list.length === 1 ? "" : "s"}, ${stars} of ${list.length * 3} stars, ${golds} gold record${golds === 1 ? "" : "s"}">${crateArt(g)}<span class="cr-front"><b>${g.name}</b>
          <small><i class="cr-st${stars ? "" : " none"}">${ico("star", 13)}${stars}/${list.length * 3}</i><i class="cr-gd${golds ? "" : " none"}">${record("#ffd45e", true, 13)}${golds}/${list.length}</i></small></span></button>`;
      }).join("");
      $("cratesNote").textContent = `Every crate is open. Stars are for ${diffName()}.`;
      const done = S.SONGS.filter((s) => bestOf(s.id)).length, gold = S.SONGS.filter((s) => perfectOf(s.id)).length;
      $("menuNote").textContent = done ? `${done} of ${S.SONGS.length} songs played on ${diffName()}${gold ? `, ${gold} Perfect take${gold === 1 ? "" : "s"}` : ""}.` : "Each song you play opens the next one in its crate.";
      return;
    }
    const g = genreOf(crate), list = songsIn(crate);
    let h = "", firstShut = list.findIndex((s) => !unlocked(s));
    list.forEach((s, k) => {
      const open = unlocked(s), b = bestOf(s.id), p = perfectOf(s.id), secs = open ? lenOf(s) : 0, prev = list[k - 1];
      h += `<button class="song${open ? "" : " locked"}" data-id="${s.id}" ${open ? "" : 'aria-disabled="true"'} aria-label="${s.name}${open ? `, ${b} of 3 stars${p ? ", a Perfect take" : ""}` : ", locked"}">
        <span class="rec">${open ? record(songCol(s), p) : `<span class="rec-lock">${LOCK}</span>`}</span>
        <span class="t"><b>${k + 1}. ${s.name}</b><small>${open ? s.blurb : k === firstShut ? `Play ${prev.name} to open it` : `Opens after ${prev.name}`}</small></span>
        <span class="r">${open ? `<span class="stars">${[0, 1, 2].map((j) => star(j < b)).join("")}</span><small>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</small>` : ""}</span></button>`;
    });
    $("songs").innerHTML = h;
    $("shelfName").textContent = g.name;
    $("shelfCount").textContent = `${list.filter((s) => bestOf(s.id)).length} of ${list.length} played on ${diffName()}`;
    const gold = list.filter((s) => perfectOf(s.id)).length;
    $("menuNote").textContent = gold ? `${gold} gold record${gold === 1 ? "" : "s"} in this crate. Stars are for notes played.` : "Stars are for notes played. Hit every note for a gold record.";
  }
  function openCrate(gid) { crate = gid; save.genre = gid; store(); drawBand(gid); drawMenu(); $("menu").scrollTop = 0; }
  $("crates").addEventListener("click", (e) => {
    const b = e.target.closest(".crate"); if (!b) return;
    M.sfx.tap(); openCrate(b.dataset.g);
  });
  $("backBtn").addEventListener("click", () => { M.sfx.tap(); crate = null; drawMenu(); $("menu").scrollTop = 0; });
  $("songs").addEventListener("click", (e) => {
    const b = e.target.closest(".song"); if (!b) return;
    const s = songById(b.dataset.id); if (!s) return;
    if (!unlocked(s)) { const list = songsIn(s.genre); M.sfx.tap(); toast(`Play ${list[list.indexOf(s) - 1].name} to open this one.`); return; }
    M.sfx.pick(60 + (songsIn(s.genre).indexOf(s) % 7) * 2);
    begin(s);
  });
  function setDiff(d) { if (save.diff === d) return; save.diff = d; store(); M.sfx.tap(); drawMenu(); }
  $("diffEasy").addEventListener("click", () => setDiff("easy"));
  $("diffHard").addEventListener("click", () => setDiff("hard"));

  // ---------- a song ----------
  let play = null;   // { i, song, plan, notes, diff, score..., state: "count"|"song"|"curtain"|"card" }
  // timing windows (s, either side of the note): [0] and [1] are unused now (stars are for notes hit, not timing),
  // [2] is the last moment a tap still counts as a hit. MISS_GRACE:
  // the frame loop waits this much past the window before calling a note missed, so a tap whose event arrives a
  // frame or two late (its own timestamp is inside the window) is never pre-empted
  const WIN = { easy: [0.08, 0.15, 0.23], hard: [0.06, 0.115, 0.19] }, MISS_GRACE = 0.12;
  function begin(song, again) {
    const plan = S.build(song), diff = save.diff;
    drawBand(song.genre);
    const notes = plan.bass.map((n) => Object.assign({}, n, { ts: n.t * plan.beat, te: (n.t + (n.hd || n.d)) * plan.beat, play: diff === "hard" || n.easy, judged: null }));
    const lastTs = notes.filter((n) => n.play).reduce((a, n) => Math.max(a, n.ts), 0), lastTe = notes.filter((n) => n.play && n.hold).reduce((a, n) => Math.max(a, n.te), 0);
    // the groove: a level (0 to 4) and how full the next lamp is; a level takes about six or seven seconds of good playing
    const np = notes.filter((n) => n.play).length, per = Math.max(4, Math.min(14, Math.round((np / plan.total) * 6.5)));
    M.groove(0);
    play = { song, plan, notes, diff, gl: 0, gf: 0, per, dropAt: -9, lastLane: 1, paw: 1, pawHit: -9, fx: [], state: "load", travel: Math.max(1.3, Math.min(2.2, 3.4 * plan.beat)), sections: plan.sections, lastTs, lastTe };
    hideCard(); show("play");
    $("songName").textContent = song.name;
    $("hintLine").textContent = song === S.SONGS[0] && !again && !save.played[song.id] ? "Tap " + (diff === "easy" ? "anywhere as each note reaches the bar." : "a string as its note reaches the ring.") : "";
    lightStage(); soloLight(null); grooveRest(); stageBox.classList.add("live"); grooveLevel(0); drawLamps();
    stageBox.style.setProperty("--beat", (plan.beat * (plan.bpb === 3 ? 1.5 : 2)).toFixed(3) + "s");
    $("tuning").hidden = false; venueHello();
    const me = play;
    M.prepare(function go() {
      if (play !== me) return;
      // a sheet open (help, settings) or the page away: the band waits
      if (sheetOpen() || document.hidden) { setTimeout(go, 150); return; }
      // the sound may have been rebuilt meanwhile (the app came back): draw the band again first
      if (!M.start(plan, { chart: notes, lead: 0.7 })) { M.prepare(go); return; }
      $("tuning").hidden = true;
      play.state = "song";
      loop();
    });
  }
  function leave() {
    const play0 = play && play.song;
    M.stop(); releaseAll(true); play = null; hideCard(); hideSkip(); soloLight(null); stageBox.classList.remove("show"); cv.classList.remove("rest"); grooveRest();
    if (play0) crate = play0.genre;
    show("menu"); drawMenu();
  }

  // ---------- pause (the button, or the page hiding) ----------
  // quiet: held for a sheet (help, settings); the song carries on by itself when the sheet closes
  let pausedAt = null, quietPause = false, resuming = false;
  function pause(auto, quiet) {
    if (!play || play.state !== "song") return;
    if (pausedAt != null) { if (!quiet && !resuming) { quietPause = false; if (!sheetOpen()) $("pauseBack").hidden = false; } return; }
    pausedAt = M.heard() || 0; releaseAll(true); M.stop();
    quietPause = !!quiet;
    if (!quiet) $("pauseBack").hidden = false;
    if (!auto) M.sfx.tap();
  }
  function resume() {
    if (!play || pausedAt == null || resuming) return;
    $("pauseBack").hidden = true; quietPause = false; resuming = true;
    const from = Math.max(0, pausedAt - 2 * play.plan.beat), me = play;
    M.prepare(function again() {
      resuming = false;
      if (play !== me || pausedAt == null) return;
      if (document.hidden) { $("pauseBack").hidden = false; return; }   // still paused, still at the same place
      if (!M.start(play.plan, { chart: play.notes, from, lead: 1.0 })) { resuming = true; M.prepare(again); return; }
      pausedAt = null;
    });
  }
  $("pauseBtn").addEventListener("click", () => pause(false));
  $("goOn").addEventListener("click", () => { M.sfx.tap(); resume(); });
  $("restart").addEventListener("click", () => { $("pauseBack").hidden = true; pausedAt = null; quietPause = false; M.sfx.tap(); begin(play.song, true); });
  $("toList").addEventListener("click", () => { $("pauseBack").hidden = true; pausedAt = null; quietPause = false; M.sfx.tap(); leave(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(true); if (play && play.state === "curtain") skipShow(); } });
  window.addEventListener("pagehide", () => pause(true));
  window.addEventListener("blur", () => releaseAll(false));

  // ---------- the neck (canvas) ----------
  const cv = $("neck"), g = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function fit() {
    const r = cv.getBoundingClientRect(); DPR = Math.min(3, window.devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (view === "play") draw();
  }
  window.addEventListener("resize", () => { fit(); fitBulbs(); });
  const geo = () => {
    const pluckY = H - Math.min(78, Math.max(58, H * 0.17)), top = 4, bw = Math.min(W * 0.94, 560), tw = bw * 0.46;
    return { pluckY, top, bw, tw, cx: W / 2 };
  };
  const spacing = (G, y) => { const u = Math.max(0, Math.min(1.2, (y - G.top) / (G.pluckY - G.top))); return (G.tw + (G.bw - G.tw) * u) / 3.95; };
  const ringR = (G) => Math.min(28, spacing(G, G.pluckY) * 0.36);
  // Easy: any string counts, so every note falls down the middle onto one wide bar across all four strings
  const easyOn = () => !!(play && play.diff === "easy");
  const barHalf = (G) => [1.5 * spacing(G, G.pluckY) + ringR(G), ringR(G) * 0.86];
  // (a note: a wide pill across the four strings, never thinner than 7 px either side, so it reads from the top)
  const ezHalf = (G, y) => { const r = noteR(G, y); return [1.5 * spacing(G, y) + r * 0.9, Math.max(7, r * 0.82)]; };
  const ezRib = (G, y) => noteR(G, y) * 1.7;
  const laneX = (G, lane, y) => G.cx + (lane - 1.5) * spacing(G, y);
  const K = 1.25;
  const yAt = (G, p) => (p >= 0 ? G.pluckY - (G.pluckY - G.top) * (p * (1 + K)) / (1 + K * p) : G.pluckY - (G.pluckY - G.top) * p * (1 + K));
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  // the groove on the bass: the wood warms, the purfling turns gold, bulbs light along it, the strings take their colours
  const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const WOOD = ["#b47645", "#c07e47", "#c98548", "#d08c4c", "#d6914f"], PURF = ["#d49a64", "#e8ad74", "#f0c070", "#ffd45e", "#ffe08a"];
  const STR = [0, 1, 2, 3, 4].map((lv) => LANE_COL.map((c) => lv === 0 ? "#d9c6a4" : lv === 1 ? "#f3e2c4" : lv === 2 ? mix("#f3e2c4", c, 0.45) : lv === 3 ? mix("#f3e2c4", c, 0.8) : c));
  const STEEL = [0, 1, 2, 3, 4].map((lv) => LANE_COL.map((c) => lv === 0 ? "#c9ccd2" : lv === 1 ? "#e6e8ec" : lv === 2 ? mix("#e6e8ec", c, 0.45) : lv === 3 ? mix("#e6e8ec", c, 0.8) : c));
  const neckLv = () => (!play ? 0 : play.state === "song" || play.state === "load" ? play.gl : 4);
  // the neck's colours for the band's look: the jazz upright keeps its own five groove steps; any other bass warms its
  // own wood a touch with the groove, and its edge line turns gold at 3 and 4
  let neckKey = null, NK = null;
  function neckTheme() {
    const look = lookOf(play ? play.song.genre : crate || save.genre);
    if (look === neckKey) return NK;
    const T = NECKS[look] || NECK_UP; neckKey = look;
    NK = T === NECK_UP ? { wood: WOOD, purf: PURF, board: "#3a2a26", str: STR }
      : { wood: [0.16, 0.08, 0, -0.05, -0.1].map((k) => k > 0 ? mix(T.wood, "#2a1a14", k) : mix(T.wood, "#fff6e0", -k)), purf: [T.purf, T.purf, T.purf, "#ffd45e", "#ffe08a"], board: T.board, dots: T.dots, rosette: T.rosette, str: T.steel ? STEEL : STR };
    return NK;
  }
  function draw() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const G = geo(), now = play ? M.heard() : null, lv = neckLv(), T = neckTheme();
    const bt = play && now != null ? now / (play.state === "curtain" && play.cur ? play.cur.beat : play.plan.beat) : 0, still = reduced();
    // the bass's body around the fingerboard: its wood, one purfling line
    g.fillStyle = T.wood[lv]; g.fillRect(0, 0, W, H);
    g.strokeStyle = T.purf[lv]; g.lineWidth = 3 + Math.max(0, lv - 2);
    g.beginPath(); g.moveTo(G.cx - G.tw / 2 - 18, 0); g.lineTo(G.cx - G.bw / 2 - 18, H); g.moveTo(G.cx + G.tw / 2 + 18, 0); g.lineTo(G.cx + G.bw / 2 + 18, H); g.stroke();
    if (T.rosette) {   // the acoustic's sound-hole rosette, just peeking in at the bottom corners, under the paw
      for (const r of [64, 54]) { g.beginPath(); g.arc(G.cx, H + 40, r + G.bw / 2 - 40, Math.PI * 1.08, Math.PI * 1.92); g.lineWidth = r === 64 ? 4 : 2; g.strokeStyle = "#8a5c40"; g.stroke(); }
    }
    // from groove 3: a row of bulbs down each side of the bass, out on the wood; at 4 they chase on the beat
    if (lv >= 3) {
      for (const side of [-1, 1]) for (let k = 0; ; k++) {
        const y = 22 + k * 40; if (y > G.pluckY - 10) break;
        const u = y / H, x = G.cx + side * ((G.tw + (G.bw - G.tw) * u) / 2 + 34);
        if (x < 9 || x > W - 9) break;
        const on = lv < 4 || still || (k + Math.floor(bt)) % 2 === 0;
        g.beginPath(); g.arc(x, y, 5.2, 0, Math.PI * 2); g.fillStyle = on ? "#ffe08a" : "#9a6438"; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      }
    }
    // the fingerboard: ebony, outlined, its rounded end just below the rings
    const endY = G.pluckY + 30, bl = G.cx - G.bw / 2 - 6, br = G.cx + G.bw / 2 + 6;
    g.beginPath(); g.moveTo(G.cx - G.tw / 2, -4); g.lineTo(G.cx + G.tw / 2, -4); g.lineTo(br, endY - 22);
    g.quadraticCurveTo(br, endY, br - 24, endY); g.lineTo(bl + 24, endY); g.quadraticCurveTo(bl, endY, bl, endY - 22); g.closePath();
    g.fillStyle = T.board; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    if (T.dots) for (let k = 0; k < 4; k++) {   // side-dot inlays along the board's two edges (they sit still; nothing crosses the board)
      const y = 40 + k * 72; if (y > G.pluckY - 30) break;
      const u = (y - G.top) / (G.pluckY - G.top), half = (G.tw + (G.bw - G.tw) * u) / 2 - 5;
      for (const sd of [-1, 1]) { g.beginPath(); g.arc(G.cx + sd * half, y, 2.8, 0, Math.PI * 2); g.fillStyle = T.dots; g.fill(); }
    }
    // the beat lines: thin across the board, a brass line at each bar
    if (play && now != null) {
      const cu = play.state === "curtain" && play.cur, b = cu ? cu.beat : play.plan.beat, bpb = cu ? 4 : play.plan.bpb, first = Math.ceil((now - 0.3) / b), last = Math.floor((now + play.travel) / b);
      for (let k = Math.max(0, first); k <= last; k++) {
        const p = (k * b - now) / play.travel, y = yAt(G, p); if (y < G.top || y > endY - 4) continue;
        const sp = spacing(G, y) * 2.15, bar = k % bpb === 0;
        g.strokeStyle = bar ? "#8a6a4a" : "#4e3a32"; g.lineWidth = bar ? 2.4 : 1.4;
        g.beginPath(); g.moveTo(G.cx - sp, y); g.lineTo(G.cx + sp, y); g.stroke();
      }
    }
    // the strings: thick low E to thin G, cream with a soft outline; the plucked one shimmers a moment
    for (let l = 0; l < 4; l++) {
      const ez = easyOn(), yEnd = ez ? G.pluckY : endY;   // (Easy: the strings end inside the bar, no stubs below it)
      const w = 4.2 - l * 0.7, x0 = laneX(G, l, -4), x1 = laneX(G, l, yEnd);
      const ring = play && play.ringOn && play.ringOn[l] > performance.now();
      const ww = w + (lv >= 4 ? 0.8 : 0);
      g.strokeStyle = INK; g.lineWidth = ww + 2.2; g.beginPath(); g.moveTo(x0, -4); g.lineTo(x1, yEnd); g.stroke();
      g.strokeStyle = ring ? "#fff4c8" : T.str[lv][l]; g.lineWidth = ww; g.beginPath(); g.moveTo(x0, -4);
      if (ring && !reduced()) { const n = 18; for (let i = 1; i <= n; i++) { const t = i / n, y = -4 + (yEnd + 4) * t; g.lineTo(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * Math.sin(performance.now() / 18 + t * 9) * 2.2, y); } }
      else g.lineTo(x1, yEnd);
      g.stroke();
    }
    // the rings at the pluck line (Easy: one wide bar)
    if (easyOn()) drawBar(G, lv, bt, still);
    else for (let l = 0; l < 4; l++) {
      // a missed note gives its ring a small soft wobble
      const sh = play && play.ringMiss ? Math.max(0, 1 - (performance.now() - play.ringMiss[l]) / 260) : 0;
      const x = laneX(G, l, G.pluckY) + (sh && !reduced() ? Math.sin(sh * 22) * 3.2 * sh : 0), pressed = lanesDown[l], r = ringR(G);
      if (lv >= 3) {   // a halo ring in the string's colour (it breathes on the beat at 4)
        const hr = Math.min(r + 8, spacing(G, G.pluckY) / 2 - 5) + (lv >= 4 && !still ? 2.2 * Math.max(0, 1 - (bt - Math.floor(bt)) * 2.5) : 0);
        g.beginPath(); g.arc(x, G.pluckY, hr, 0, Math.PI * 2); g.lineWidth = 3; g.strokeStyle = LANE_COL[l]; g.stroke();
      }
      g.beginPath(); g.arc(x, G.pluckY, r, 0, Math.PI * 2); g.fillStyle = pressed ? LANE_COL[l] : "#2b1f1c"; g.fill();
      g.lineWidth = 4.5; g.strokeStyle = LANE_COL[l]; g.stroke();
      g.beginPath(); g.arc(x, G.pluckY, r + 2.6, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x, G.pluckY, r - 2.6, 0, Math.PI * 2); g.lineWidth = 1.5; g.stroke();
    }
    // (the curtain call is a show to watch: no beads fall, the lane rests dimmed, Lion's rings just light as he plays)
    if (play && now != null && play.state === "song") drawNotes(G, now, play.notes);
    drawPaw(G);
    drawFx(G);
  }
  // Easy's hit bar: a long ring across all four strings; a miss wobbles it, any finger down lights it
  function drawBar(G, lv, bt, still) {
    const sh = play.ringMiss ? Math.max(0, 1 - (performance.now() - Math.max(...play.ringMiss)) / 260) : 0;
    const [hw, hh] = barHalf(G), x = G.cx + (sh && !reduced() ? Math.sin(sh * 22) * 3.2 * sh : 0), y = G.pluckY;
    const pressed = lanesDown.some(Boolean), pill = (e) => rr(x - hw - e, y - hh - e, 2 * (hw + e), 2 * (hh + e), hh + e);
    if (lv >= 3) { pill(7 + (lv >= 4 && !still ? 2.2 * Math.max(0, 1 - (bt - Math.floor(bt)) * 2.5) : 0)); g.lineWidth = 3; g.strokeStyle = EZ_COL; g.stroke(); }
    pill(0); g.fillStyle = pressed ? EZ_COL : "#2b1f1c"; g.fill(); g.lineWidth = 4.5; g.strokeStyle = EZ_COL; g.stroke();
    pill(2.6); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    pill(-2.6); g.lineWidth = 1.5; g.stroke();
  }
  // an Easy note: a wide pill, an outer colour round an inner one
  function ezNote(x, y, hw, hh, out, inn) {
    rr(x - hw, y - hh, hw * 2, hh * 2, hh); g.fillStyle = out; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    const ih = hh * 0.52, iw = hw - hh * 0.48; rr(x - iw, y - ih, iw * 2, ih * 2, ih); g.fillStyle = inn; g.fill(); g.lineWidth = 1.8; g.stroke();
  }
  function noteR(G, y) { return Math.max(7, Math.min(23, spacing(G, y) * 0.3)); }
  // a hold's head: a long bead in the string's colour, so it never looks like a tap's round cream bead
  function holdHead(x, y, r, l) {
    const w = r * 0.92, h = r * 1.5;
    rr(x - w, y - h, w * 2, h * 2, w); g.fillStyle = LANE_COL[l]; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    rr(x - w * 0.46, y - h * 0.62, w * 0.92, h * 1.24, w * 0.46); g.fillStyle = CREAM; g.fill(); g.lineWidth = 1.8; g.stroke();
  }
  function drawNotes(G, now, list) {
    const T = play.travel, ez = easyOn(), X = (l, y) => (ez ? G.cx : laneX(G, l, y));
    // back to front: the far ones first
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      if (n.ts - now > T + 0.05) continue;
      if ((n.hold ? n.te : n.ts) - now < -0.6) continue;
      if (n.judged && n.judged !== "miss" && !n.hold) continue;
      const pH = (n.ts - now) / T, l = n.lane, playable = n.play || n.auto;
      if (!playable) {   // Easy: the in-between notes play by themselves; a small dot shows them go by
        const y = yAt(G, pH); if (y > G.pluckY + 6 || y < G.top) continue;
        g.beginPath(); g.arc(X(l, y), y, noteR(G, y) * 0.28, 0, Math.PI * 2); g.fillStyle = "#6a5048"; g.fill();
        continue;
      }
      if (n.judged === "miss" && n.missAt) {   // greyed, tipping off the string and fading
        const k = Math.min(1, (performance.now() - n.missAt) / 520); if (k >= 1) continue;
        const y0 = G.pluckY + 4, drop = reduced() ? 0 : k * k * 70, side = reduced() || ez ? 0 : (n.lane < 2 ? -1 : 1) * k * 26;
        const x = X(l, y0) + side, y = y0 + drop, r = noteR(G, y0) * (1 - k * 0.25);
        g.globalAlpha = 1 - k;
        if (ez) { const [hw, hh] = ezHalf(G, y0); rr(x - hw * (1 - k * 0.25), y - hh * (1 - k * 0.25), hw * 2 * (1 - k * 0.25), hh * 2 * (1 - k * 0.25), hh * (1 - k * 0.25)); }
        else if (n.hold) { const w = r * 0.92, h = r * 1.5; rr(x - w, y - h, w * 2, h * 2, w); } else { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }
        g.fillStyle = "#9a8a84"; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
        g.globalAlpha = 1; continue;
      }
      const alpha = n.judged === "miss" ? 0.4 : 1;
      g.globalAlpha = alpha;
      if (n.hold) {
        const holding = held(n), headP = holding || (n.judged && n.judged !== "miss" && !n.broke) ? Math.max(0, pH) : pH;
        const pT = Math.min(1.02, (n.te - now) / T), tNow = performance.now();
        // the ribbon: thick and bold up the string, the string's deep colour round its bright middle; while held the
        // middle fills cream and the edges ring like a plucked string
        if (pT > -0.2 && !(n.done && !n.broke)) {
          const y0 = Math.min(G.pluckY + 30, yAt(G, holding ? 0 : headP)), y1 = Math.max(G.top, yAt(G, pT));
          if (y0 > y1) {
            const N = 14, ring = holding && !reduced(), side = (k, sc) => {
              const y = y0 + (y1 - y0) * k, w = (ez ? ezRib(G, y) : noteR(G, y)) * sc, wob = ring ? Math.sin(tNow / 30 + k * 14) * 1.6 * (1 - k * 0.6) : 0;
              return [X(l, y), y, w + wob];
            };
            const ribbon = (sc) => {
              g.beginPath();
              for (let q = 0; q <= N; q++) { const [x, y, w] = side(q / N, sc); q ? g.lineTo(x - w, y) : g.moveTo(x - w, y); }
              const [xe, ye, we] = side(1, sc); g.arc(xe, ye, Math.max(1, we), Math.PI, 0);
              for (let q = N; q >= 0; q--) { const [x, y, w] = side(q / N, sc); g.lineTo(x + w, y); }
              g.closePath();
            };
            ribbon(0.86); g.fillStyle = n.broke ? "#8a6c62" : ez ? EZ_DEEP : LANE_DEEP[l]; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
            ribbon(0.44); g.fillStyle = n.broke ? "#a8948a" : holding ? "#fff4c8" : ez ? EZ_COL : LANE_COL[l]; g.fill();
          }
        }
        if (holding) {   // the head sits in its ring while held, a ring of light breathing round it
          const x = X(l, G.pluckY), r = noteR(G, G.pluckY), pulse = reduced() ? 0 : Math.sin(tNow / 90) * 1.6;
          if (ez) { const [bw, bh] = barHalf(G), e = 5 + pulse; rr(G.cx - bw - e, G.pluckY - bh - e, 2 * (bw + e), 2 * (bh + e), bh + e); }
          else { g.beginPath(); g.arc(x, G.pluckY, ringR(G) + 5 + pulse, 0, Math.PI * 2); }
          g.lineWidth = 3.4; g.strokeStyle = "#fff4c8"; g.stroke();
          if (ez) { const [hw, hh] = ezHalf(G, G.pluckY); ezNote(x, G.pluckY, hw, hh, EZ_COL, CREAM); } else holdHead(x, G.pluckY, r, l);
        }
        if (holding || (n.judged && n.judged !== "miss")) { g.globalAlpha = 1; continue; }
        const y = yAt(G, pH); if (y < G.top - 10 || y > G.pluckY + 24) { g.globalAlpha = 1; continue; }
        if (ez) { const [hw, hh] = ezHalf(G, y); ezNote(G.cx, y, hw, hh, EZ_COL, CREAM); } else holdHead(laneX(G, l, y), y, noteR(G, y), l);
        g.globalAlpha = 1; continue;
      }
      const y = yAt(G, pH); if (y < G.top - 10 || y > G.pluckY + 24) { g.globalAlpha = 1; continue; }
      if (ez) { const [hw, hh] = ezHalf(G, y), k = n.light ? 0.86 : 1; ezNote(G.cx, y, hw, hh * k, CREAM, EZ_COL); g.globalAlpha = 1; continue; }
      const x = laneX(G, l, y), r = noteR(G, y) * (n.light ? 0.86 : 1);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = CREAM; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x, y, r * 0.52, 0, Math.PI * 2); g.fillStyle = LANE_COL[l]; g.fill(); g.lineWidth = 1.8; g.stroke();
      g.globalAlpha = 1;
    }
  }
  function drawPaw(G) {
    if (!play) return;
    const target = laneX(G, play.lastLane, G.pluckY);
    play.paw += (target - play.paw) * 0.3;
    if (Math.abs(play.paw - target) < 0.5) play.paw = target;
    const since = performance.now() - play.pawHit, dip = since < 140 && !reduced() ? Math.sin((since / 140) * Math.PI) * 7 : 0;
    if (play.state === "card") return;
    const x = play.paw, y = G.pluckY + 54 + dip, FUR = "#ffcf7a";
    // the arm straight up from below the screen, then the back of his paw, seen straight on: four round toes, four little claws
    g.lineCap = "round"; g.lineJoin = "round";
    g.fillStyle = FUR; g.strokeStyle = INK; g.lineWidth = 3.2;
    g.beginPath(); g.moveTo(x - 17, H + 4); g.lineTo(x - 17, y + 4); g.lineTo(x + 17, y + 4); g.lineTo(x + 17, H + 4); g.closePath(); g.fill(); g.stroke();
    // the paw, seen from the back: a round palm with four round toes in a gentle arc along its top, the middle two a touch
    // higher (outlined as one shape, so there are no lines inside the paw)
    const toes = [[-18.2, -10.5, 6.6], [-6.5, -15, 6.8], [6.5, -15, 6.8], [18.2, -10.5, 6.6]];
    const shape = () => { g.beginPath(); g.ellipse(x, y + 1.5, 23.5, 14.5, 0, 0, Math.PI * 2); toes.forEach(([dx, dy, r]) => { g.moveTo(x + dx + r, y + dy); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); }); };
    shape(); g.lineWidth = 6.4; g.strokeStyle = INK; g.stroke();
    shape(); g.fillStyle = FUR; g.fill();
    // a tiny claw peeking out of the tip of each toe, the outer two leaning out a little
    toes.forEach(([dx, dy, r]) => {
      const a = dx * 0.014, cx = x + dx + Math.sin(a) * r, cy = y + dy - Math.cos(a) * r + 2.2;
      g.save(); g.translate(cx, cy); g.rotate(a);
      g.beginPath(); g.moveTo(-2.7, 0); g.quadraticCurveTo(-1.9, -3.6, 0, -5.4); g.quadraticCurveTo(1.9, -3.6, 2.7, 0); g.closePath();
      g.fillStyle = CREAM; g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke();
      g.restore();
    });
    g.lineCap = "butt"; g.lineJoin = "miter";
  }
  function drawFx(G) {
    const t = performance.now();
    play && (play.fx = play.fx.filter((f) => t - f.at < f.life));
    if (!play) return;
    play.fx.forEach((f) => {
      const k = (t - f.at) / f.life, x = laneX(G, f.lane, G.pluckY), r0 = ringR(G);
      if (f.kind === "burst" && f.wide && !reduced()) {   // Easy: little rays all round the bar
        const [hw, hh] = barHalf(G), d0 = 6 + k * 8, d1 = d0 + 7 - k * 4, y = G.pluckY, rays = [];
        for (let i = 0; i < 4; i++) { const xi = G.cx + (i - 1.5) * hw * 0.5; rays.push([xi, y - hh - d0, xi, y - hh - d1], [xi, y + hh + d0, xi, y + hh + d1]); }
        rays.push([G.cx - hw - d0, y, G.cx - hw - d1, y], [G.cx + hw + d0, y, G.cx + hw + d1, y]);
        g.lineCap = "round"; g.globalAlpha = 1 - k;
        rays.forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.strokeStyle = f.col; g.lineWidth = 2.8; g.stroke(); });
        g.lineCap = "butt"; g.globalAlpha = 1;
      } else if (f.kind === "burst" && !reduced()) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + 0.39, d0 = r0 + 6 + k * 8, d1 = d0 + 7 - k * 4;
          g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = "round"; g.globalAlpha = 1 - k;
          g.beginPath(); g.moveTo(x + Math.cos(a) * d0, G.pluckY + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * d1, G.pluckY + Math.sin(a) * d1); g.stroke();
          g.strokeStyle = f.col; g.lineWidth = 2.8; g.stroke(); g.lineCap = "butt";
        }
        g.globalAlpha = 1;
      }
    });
  }

  // ---------- playing: taps, holds, misses ----------
  const lanesDown = [false, false, false, false];
  const pointers = new Map();   // pointerId -> lane
  const offset = () => save.offset / 1000;
  function laneFromX(x) { const G = geo(); let best = 0, d = 1e9; for (let l = 0; l < 4; l++) { const dd = Math.abs(laneX(G, l, G.pluckY) - x); if (dd < d) { d = dd; best = l; } } return best; }
  // ---------- the groove: every hit fills the next lamp (all hits equal); a full lamp is a new level ----------
  function grooveAdd(w) {
    if (!play || play.state !== "song" || play.pin != null) return;
    play.gf += w / (play.per * (play.gl === 0 ? 0.5 : 1));
    if (play.gf >= 1 && play.gl < 4) {
      play.gl++; play.gf = play.gl >= 4 ? 1 : 0.15;
      const d = M.groove(play.gl, true);
      M.buzz(play.gl >= 4 ? "heavy" : "medium", d);
    }
    play.gf = Math.min(1, play.gf);
    drawLamps();
  }
  // a missed note drains the lamp; an empty one drops a single level, at most one every 1.5 s (never a punishment)
  // a miss shows when it happens: the bead greys and drops off its string, the ring wobbles, a soft low thunk
  function missNote(n) {
    n.judged = "miss"; n.missAt = performance.now(); grooveMiss();
    play.ringMiss = play.ringMiss || [0, 0, 0, 0]; play.ringMiss[n.lane] = performance.now();
    M.sfx.miss();
  }
  function grooveMiss() {
    if (play.pin != null) return;
    play.gf -= 0.5;
    if (play.gf < 0) {
      const t = performance.now();
      if (play.gl > 0 && t - play.dropAt > 1500) { play.gl--; play.gf = 0.5; play.dropAt = t; M.groove(play.gl); }
      else play.gf = 0;
    }
    drawLamps();
  }
  function drawLamps() {
    const el = $("groove"); if (!play) return;
    const n = play.state === "song" || play.state === "load" ? play.gl : 4;
    el.dataset.n = n;
    [...el.children].forEach((e, i) => e.style.setProperty("--f", i < n ? 1 : i === n ? (Math.round(play.gf * 10) / 10) : 0));
  }
  function press(lane, perf) {
    lanesDown[lane] = true;
    if (!play || play.state !== "song" || pausedAt != null) return;
    const now = M.heard(perf); if (now == null) return;
    const t = now - offset(), win = WIN[play.diff], easy = play.diff === "easy";
    let best = null, bd = 1e9;
    for (const n of play.notes) {
      if (!n.play || n.judged) continue;
      if (n.ts - t > win[2]) break;
      const d = Math.abs(n.ts - t);
      if (d <= win[2] && (easy || n.lane === lane) && d < bd) { best = n; bd = d; }
    }
    if (!best) return;
    // any tap inside the window is a hit: no timing grade, no word (the lag still feeds the card's early/late hint)
    best.judged = "hit"; best.lag = t - best.ts;
    M.hit(best);
    M.buzz("light");
    if (best.hold) { best.holding = lane; }
    grooveAdd(0.9);
    // (Easy: the paw and the string that rings are the ones tapped, wherever that was)
    const pl = easy ? lane : best.lane;
    play.lastLane = pl; play.pawHit = performance.now();
    play.ringOn = play.ringOn || [0, 0, 0, 0]; play.ringOn[pl] = performance.now() + 260;
    play.fx.push({ kind: "burst", lane: pl, at: performance.now(), life: 320, col: "#ffe08a", wide: easy });
    pluckStage();
  }
  function release(lane, perf) {
    lanesDown[lane] = [...pointers.values()].includes(lane) || keysDown.has(lane);
    if (lanesDown[lane] || !play) return;
    const now = M.heard(perf); if (now == null) return;
    const t = now - offset();
    play.notes.forEach((n) => {
      if (n.hold && n.holding === lane && !n.done) {
        n.holding = false;
        if (t < n.te - liftEarly(n)) { n.broke = true; M.fade(n); }
        else n.coast = true;   // near enough the end: it rings out and its tail runs on into the ring
      }
    });
  }
  // lifting off a little before a hold's end counts as held all the way (sound and picture), so a finger can leave
  // early and be ready for the next note
  const liftEarly = (n) => Math.max(0.2, Math.min(0.45, (n.te - n.ts) * 0.3));
  // a hold still going: a finger on it (its lane, 0 counts), or let go near the end and ringing out
  const held = (n) => n.hold && !n.done && !n.broke && ((n.holding != null && n.holding !== false) || !!n.coast);
  function holdDone(n) { n.done = true; n.holding = false; grooveAdd(0.5); play.fx.push({ kind: "burst", lane: n.lane, at: performance.now(), life: 300, col: "#ffe08a", wide: easyOn() }); }
  function releaseAll(kind) {
    pointers.clear(); keysDown.clear();
    for (let l = 0; l < 4; l++) lanesDown[l] = false;
    if (!play) return;
    // leaving the page (or a lost finger) never spoils a hold: it counts as held
    play.notes.forEach((n) => { if (held(n)) holdDone(n); });
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (play && play.state === "curtain") return;
    const r = cv.getBoundingClientRect(), lane = laneFromX(e.clientX - r.left);
    // a fresh first finger means any older hold is stale
    if (e.isPrimary && pointers.size && e.pointerType !== "mouse") { [...pointers.keys()].forEach((id) => { const l = pointers.get(id); pointers.delete(id); release(l); }); }
    pointers.set(e.pointerId, lane);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    press(lane, e.timeStamp);
  });
  const up = (e) => { if (!pointers.has(e.pointerId)) return; const l = pointers.get(e.pointerId); pointers.delete(e.pointerId); release(l, e.timeStamp); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", up);
  document.addEventListener("touchend", (e) => { if (e.touches.length === 0 && pointers.size) setTimeout(() => { if (pointers.size) { [...pointers.keys()].forEach((id) => { const l = pointers.get(id); pointers.delete(id); release(l); }); } }, 0); });
  document.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) releaseAll(true); });
  const keysDown = new Set();
  document.addEventListener("keydown", (e) => {
    if (sheetOpen()) return;
    if (view !== "play" || !play) return;
    if (play.state === "curtain") return;   // the skip handler has these
    if (e.key === "Escape" || e.key === "p" || e.key === " ") { if (play.state === "song") { e.preventDefault(); pausedAt == null ? pause(false) : resume(); } return; }
    const lane = KEY_LANE[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (lane == null || e.repeat) return;
    e.preventDefault(); keysDown.add(lane); press(lane, e.timeStamp);
  });
  document.addEventListener("keyup", (e) => { const lane = KEY_LANE[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (lane == null || !keysDown.has(lane)) return; keysDown.delete(lane); release(lane, e.timeStamp); });

  // ---------- the frame loop ----------
  let raf = 0;
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (!play) return;
    const now = M.heard();
    if (play.state === "song" && now != null && pausedAt == null) {
      const t = now - offset(), win = WIN[play.diff];
      for (const n of play.notes) {
        if (n.ts - t > 0.5) break;
        if (n.play && !n.judged && t > n.ts + win[2] + MISS_GRACE) missNote(n);
        // a hold completes the moment its tail's end reaches the ring, just as its sound ends
        if (held(n) && t >= n.te) holdDone(n);
      }
      // the lead's spotlight, the groove's warm lights, the progress
      let sec = null; for (const s of play.sections) { if (s.t * play.plan.beat <= now) sec = s; else break; }
      soloLight(sec && sec.lead ? (sec.lead === "sax" ? "luigi" : sec.lead === "piano" ? "leelee" : "snowpig") : null);   // (a "piano" lead: the trio)
      grooveLevel(play.gl); stageFrame(now, play.plan.beat, play.gl, true);
      $("progFill").style.width = Math.max(0, Math.min(100, (now / play.plan.total) * 100)).toFixed(1) + "%";
      // (and never before the last hold has played out)
      if (now > Math.max(play.plan.total - 0.1, play.lastTs + win[2] + MISS_GRACE + 0.05, play.lastTe + 0.15) + Math.max(0, offset())) finish();   // (the loop runs on: it drives the curtain call)
    }
    if (play.state === "curtain") { showFrame(); if (play && play.state === "curtain" && show_ && !show_.done && performance.now() > show_.endBy) endShow(); }
    draw();
    raf = requestAnimationFrame(frame);
  }

  // ---------- the end of a song: the result, then the curtain call ----------
  function result() {
    const ns = play.notes.filter((n) => n.play);
    // stars are for notes hit (a hold whose head was hit is a hit): 97% for three, 85% for two
    let hits = 0, max = 0, missed = 0, broke = 0;
    ns.forEach((n) => {
      max += 1;
      if (n.judged === "miss" || !n.judged) missed++; else hits++;
    });
    const pct = max ? hits / max : 1;
    const lags = ns.filter((n) => typeof n.lag === "number").map((n) => n.lag), lag = lags.length ? lags.reduce((a, b) => a + b, 0) / lags.length : 0;
    return { pct, hits, notes: max, stars: missed === 0 || pct >= 0.97 ? 3 : pct >= 0.85 ? 2 : 1, perfect: missed === 0 && ns.length > 0, missed, broke, lag };
  }
  function finish(forced) {
    play.notes.forEach((n) => { if (held(n)) holdDone(n); });
    const res = forced || result(), s = play.song, d = play.diff;
    play.res = res;
    const b = save.best[s.id] && typeof save.best[s.id] === "object" ? save.best[s.id] : {};
    const newBest = res.stars > (b[d] | 0); b[d] = Math.max(b[d] | 0, res.stars); save.best[s.id] = b;
    const p = save.perfect[s.id] && typeof save.perfect[s.id] === "object" ? save.perfect[s.id] : {};
    res.newPerfect = res.perfect && !p[d]; if (res.perfect) p[d] = true; save.perfect[s.id] = p;
    const firstTime = !save.played[s.id]; save.played[s.id] = true; store();
    // the next song in this crate opens the first time this one is played (if it wasn't open already)
    const nx = nextIn(s); res.opened = firstTime && nx && !save.open[nx.id] && !save.played[nx.id] ? nx.name : null;
    res.newBest = newBest;
    releaseAll(false);
    startShow();
  }

  // the curtain call: Pepper, Leelee, Luigi, Snowball and Lion each take a bar in the spotlight, then the last chord
  let show_ = null;
  function startShow() {
    const cur = S.curtain(play.song);
    play.state = "curtain"; play.cur = cur; stageBox.classList.remove("live"); Object.values(GS ? GS.players : {}).forEach((g) => { g.style.transform = ""; }); drawLamps();
    const notes = [];   // Lion's notes in the curtain call slide down the strings and pluck themselves
    cur.events.filter((e) => e.k === "bass").forEach((e) => notes.push(Object.assign({ t: e.t, d: e.d, m: e.m, lane: S.laneOf(Math.min(55, e.m)), ts: e.t * cur.beat, te: (e.t + e.d) * cur.beat, play: false, auto: true, judged: null, hold: false })));
    play.showNotes = notes;
    // (endBy: the page clock's safety net, should the sound never start or stall: the card always comes)
    show_ = { at: performance.now(), skipOk: performance.now() + GRACE, spot: -1, done: false, buzzed: {}, endBy: performance.now() + (cur.end * cur.beat + 0.8 + 3) * 1000 };
    M.prepare(function go() { if (play && play.state === "curtain" && show_ && !show_.done && !M.curtain(cur, 0.35)) M.prepare(go); });
    stageBox.classList.add("show"); cv.classList.add("rest");
    curtainPlate();
    $("hintLine").textContent = "";
    setTimeout(() => { if (show_ && !show_.done) showSkip(); }, GRACE);
  }
  function showFrame() {
    const cur = play.cur, now = M.heard();
    if (now == null) return;
    const b = now / cur.beat;
    let k = -1; cur.spots.forEach((s, i) => { if (s.t <= b) k = i; });
    if (k !== show_.spot && k >= 0) {
      show_.spot = k; const who = cur.spots[k].who;
      soloLight(who === "all" ? "all" : who);
      if (who === "all") { M.buzz("heavy"); M.buzz("medium", 0.35); }
      else if (k % 2 === 0) M.buzz("light");
    }
    // Lion's notes pluck themselves as they reach the rings
    play.showNotes.forEach((n) => { if (!n.judged && now >= n.ts) { n.judged = "auto"; play.lastLane = n.lane; play.pawHit = performance.now(); play.ringOn = play.ringOn || [0, 0, 0, 0]; play.ringOn[n.lane] = performance.now() + 200; play.fx.push({ kind: "burst", lane: n.lane, at: performance.now(), life: 300, col: LANE_COL[n.lane], wide: easyOn() }); if (cur.spots[show_.spot] && cur.spots[show_.spot].who === "lion") pluckStage(); } });
    $("progFill").style.width = "100%";
    grooveLevel(4); stageFrame(now, cur.beat, 4, true);
    if (b >= cur.end + 0.8 / cur.beat) endShow();
  }
  function endShow() {
    if (!show_ || show_.done) return;
    show_.done = true; hideSkip(); stageBox.classList.remove("show"); delete stageBox.dataset.bt; cv.classList.remove("rest"); soloLight(null);
    play.state = "card"; showCard();
  }
  let cardAt = 0;
  function skipShow() { if (!show_ || show_.done) return; M.stop(); endShow(); }
  // the click that follows a skipping tap, and any click in the card's first moment, lands on nothing
  document.addEventListener("click", (e) => { if (performance.now() - cardAt < 450 && e.target.closest && e.target.closest("#card")) { e.stopPropagation(); e.preventDefault(); } }, true);
  function showSkip() { $("skipNote").hidden = false; }
  function hideSkip() { $("skipNote").hidden = true; }
  // a tap or Enter, Space or Escape skips the show (after the 1.2 s grace)
  function trySkip(e) {
    if (!play || play.state !== "curtain" || !show_ || show_.done) return;
    if (performance.now() < show_.skipOk) return;
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault(); skipShow();
  }
  document.addEventListener("pointerdown", trySkip, true);
  document.addEventListener("keydown", trySkip, true);

  // the card, over the middle of the neck
  function showCard() {
    const r = play.res, s = play.song;
    $("cardTitle").textContent = s.name;
    $("cardStars").innerHTML = [0, 1, 2].map((k) => star(k < r.stars, "land")).join("");
    [...$("cardStars").children].forEach((el, k) => { el.style.animationDelay = (0.15 + k * 0.32) + "s"; el.classList.toggle("off", k >= r.stars); });
    const bits = [];
    const all = r.notes != null ? r.notes : 0, hit = r.hits != null ? r.hits : all - (r.missed || 0);
    $("cardLine").textContent = r.missed ? `${hit} of ${all} notes hit.` : `All ${all} notes hit.`;
    cardAt = performance.now();
    $("cardGold").hidden = !r.perfect;
    $("cardGoldArt").innerHTML = record("#ffd45e", true, 56);
    $("cardGoldText").textContent = r.newPerfect ? "A Perfect take! A gold record for this song." : "A Perfect take.";
    $("cardNew").hidden = !r.opened; $("cardNew").textContent = r.opened ? `${r.opened} is open now.` : "";
    const nx = nextIn(s);   // (Next song stays in the same crate)
    $("nextBtn").hidden = !(nx && unlocked(nx));
    $("card").hidden = false; $("admireBack").hidden = true;
    for (let k = 0; k < r.stars; k++) M.sfx.star(k, 0.15 + k * 0.32);
    if (r.perfect) M.sfx.perfect(0.15 + r.stars * 0.32 + 0.2); else M.sfx.done(0.15 + r.stars * 0.32 + 0.3);
    $("hintLine").textContent = Math.abs(r.lag || 0) > 0.045 ? `Your taps ran a little ${r.lag > 0 ? "late" : "early"}. Settings, Timing can allow for it.` : "";
  }
  function hideCard() { $("card").hidden = true; $("admireBack").hidden = true; $("hintLine").style.visibility = ""; }
  $("cardX").addEventListener("click", () => { M.sfx.tap(); $("card").hidden = true; $("admireBack").hidden = false; $("hintLine").style.visibility = "hidden"; });
  $("admireBack").addEventListener("click", () => { M.sfx.tap(); $("card").hidden = false; $("admireBack").hidden = true; $("hintLine").style.visibility = ""; });
  // a tap around the card closes it, the same as its close button (Admire it, wins.md); a tap on the card or a button
  // does what it did, and a tap in the card's first moment is ignored, so the skipping tap never closes the card
  document.addEventListener("click", (e) => {
    if ($("card").hidden || performance.now() - cardAt < 400) return;
    if (e.target.closest("#card, button, a, input, select, label, dialog")) return;
    $("cardX").click();
  });
  $("nextBtn").addEventListener("click", () => { M.sfx.tap(); const nx = nextIn(play.song); if (nx) begin(nx); });
  $("againBtn").addEventListener("click", () => { M.sfx.tap(); begin(play.song, true); });
  $("listBtn").addEventListener("click", () => { M.sfx.tap(); leave(); });

  // ---------- sheets: how to play, settings, timing ----------
  const sheets = ["helpBack", "setBack", "calBack", "pauseBack"];
  const sheetOpen = () => sheets.some((id) => !$(id).hidden);
  function openSheet(id) { $(id).hidden = false; const sh = $(id).querySelector(".sheet"); if (sh) sh.scrollTop = 0; }
  function closeSheet(id) {
    $(id).hidden = true; if (id === "helpBack" && !save.help) { save.help = true; store(); } if (id === "calBack") calStop();
    if (quietPause && !sheetOpen()) resume();
  }
  $("helpBtn").addEventListener("click", () => { M.sfx.tap(); if (play && play.state === "song") pause(true, true); openSheet("helpBack"); });
  // How to play closes on a tap anywhere
  $("helpBack").addEventListener("click", () => { closeSheet("helpBack"); });
  $("setBtn").addEventListener("click", () => { M.sfx.tap(); if (play && play.state === "song") pause(true, true); drawSettings(); openSheet("setBack"); });
  $("setBack").addEventListener("click", (e) => { if (e.target === $("setBack")) closeSheet("setBack"); });
  $("setX").addEventListener("click", () => { M.sfx.tap(); closeSheet("setBack"); });
  $("setOk").addEventListener("click", () => { M.sfx.tap(); closeSheet("setBack"); });
  $("soundRow").addEventListener("click", () => { save.sound = !save.sound; M.set(save.sound); store(); drawSettings(); M.sfx.tap(); });
  $("setHelp").addEventListener("click", () => { M.sfx.tap(); openSheet("helpBack"); closeSheet("setBack"); });
  $("timingRow").addEventListener("click", () => { M.sfx.tap(); openCal(); closeSheet("setBack"); });
  document.addEventListener("keydown", (e) => { if (!$("pauseBack").hidden && (e.key === " " || e.key === "Enter") && e.target === document.body) { e.preventDefault(); resume(); return; } if (e.key !== "Escape") return; for (const id of sheets) if (!$(id).hidden) { if (id === "pauseBack") resume(); else closeSheet(id); e.preventDefault(); return; } });
  function drawSettings() {
    $("soundRow").setAttribute("aria-checked", save.sound);
    $("timingVal").textContent = save.offset === 0 ? "no change" : `${Math.abs(save.offset)} ms ${save.offset > 0 ? "later" : "earlier"}`;
  }

  // the timing check: eight clicks; tap along with each; the average lag becomes the offset
  let cal = null;
  function openCal() { openSheet("calBack"); calShow(); }
  function calShow(msg) {
    $("calVal").textContent = save.offset === 0 ? "0 ms" : `${save.offset > 0 ? "+" : "-"}${Math.abs(save.offset)} ms`;
    $("calMsg").textContent = msg || "Press Start, then tap the big button with each click. Four clicks to listen, then eight to tap along.";
  }
  function calStop() { if (cal) { clearTimeout(cal.timer); cal = null; } $("calPad").classList.remove("live"); }
  $("calStart").addEventListener("click", () => {
    calStop();
    if (!M.on) { calShow("Turn Sound on in Settings first: the check plays clicks to tap along with."); return; }
    M.prepare(() => {
      if ($("calBack").hidden) return;
      const c = M.ensure(); if (!c) return;
      const beat = 0.6;
      cal = { t0: c.currentTime + 0.01 + 0.5, beat, taps: [] };   // the audio clock's time of the first click
      for (let i = 0; i < 12; i++) M.sfx.click(0.5 + i * beat, i % 4 === 0);
      $("calPad").classList.add("live");
      calShow("Listen to four... then tap along with the next eight.");
      cal.timer = setTimeout(() => {
        if (!cal) return;
        const lags = cal.taps.filter((x) => x.i >= 4).map((x) => x.lag).sort((a, b) => a - b);
        calStop();
        if (lags.length < 4) { calShow("Not enough taps heard. Try once more."); return; }
        const mid = lags[Math.floor(lags.length / 2)];
        save.offset = Math.max(-250, Math.min(250, Math.round(mid * 1000 / 5) * 5)); store();
        calShow(save.offset === 0 ? "Right on time. Saved." : `You tap ${Math.abs(save.offset)} ms ${save.offset > 0 ? "late" : "early"}. The game will allow for it. Saved.`);
      }, (0.5 + 12 * beat + 0.6) * 1000);
    });
  });
  $("calPad").addEventListener("pointerdown", (e) => {
    e.preventDefault(); $("calPad").classList.remove("hit"); void $("calPad").offsetWidth; $("calPad").classList.add("hit");
    if (!cal) return;
    const t = M.heardCtx(e.timeStamp) - cal.t0, i = Math.round(t / cal.beat);
    if (i < 0 || i > 11) return;
    cal.taps.push({ i, lag: t - i * cal.beat });
    M.buzz("light");
  });
  $("calMinus").addEventListener("click", () => { save.offset = Math.max(-250, save.offset - 10); store(); M.sfx.tap(); calShow(); });
  $("calPlus").addEventListener("click", () => { save.offset = Math.min(250, save.offset + 10); store(); M.sfx.tap(); calShow(); });
  $("calReset").addEventListener("click", () => { save.offset = 0; store(); M.sfx.tap(); calShow(); });
  $("calX").addEventListener("click", () => { M.sfx.tap(); closeSheet("calBack"); });
  $("calOk").addEventListener("click", () => { M.sfx.tap(); closeSheet("calBack"); });
  $("calBack").addEventListener("click", (e) => { if (e.target === $("calBack")) closeSheet("calBack"); });

  // ---------- the help demo: a note slides down a string into its ring ----------
  function demoArt() {
    let s = `<svg viewBox="0 0 300 170" aria-hidden="true"><rect width="300" height="170" fill="#c98548"/><path d="M95,-4 H205 L262,150 Q262,166 246,166 H54 Q38,166 38,150 Z" fill="#3a2a26" stroke="${INK}" stroke-width="3"/>`;
    for (let l = 0; l < 4; l++) { const xt = 108 + l * 28, xb = 66 + l * 56; s += `<path d="M${xt},-4 L${xb},166" stroke="${INK}" stroke-width="${6 - l * 0.7}"/><path d="M${xt},-4 L${xb},166" stroke="${LANE_COL[l]}" stroke-width="${4 - l * 0.7}"/>`; }
    for (let l = 0; l < 4; l++) { const x = 66 + l * 56 - (66 + l * 56 - (108 + l * 28)) * (24 / 170); s += `<circle cx="${x}" cy="142" r="16" fill="#2b1f1c" stroke="${LANE_COL[l]}" stroke-width="4"/><circle cx="${x}" cy="142" r="18.4" fill="none" stroke="${INK}" stroke-width="1.6"/>`; }
    s += `<g class="demo-note"><circle r="14" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle r="7" fill="${LANE_COL[1]}" stroke="${INK}" stroke-width="1.6"/></g>`;
    s += `<g class="demo-hold"><path d="M-6,0 L-4,-60 A4,4 0 0 1 4,-60 L6,0 Z" fill="${LANE_COL[3]}" stroke="${INK}" stroke-width="2.2"/><circle r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle r="6" fill="${LANE_COL[3]}" stroke="${INK}" stroke-width="1.6"/></g>`;
    return s + "</svg>";
  }
  $("demo").innerHTML = demoArt();

  // ---------- small things ----------
  let toastT = 0;
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2200); }
  if (HI) { HI.hydrate && HI.hydrate(); }
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => M.sfx.tap());
  M.onRevive = () => { /* a fresh sound context after the app was away: the bank is drawn again on the next song */ };
  // the plate's ornament: a little upright bass, standing on its end pin, with its scroll, pegs and f-holes
  $("plateOrn").innerHTML = `<svg viewBox="-36 -178 72 192" aria-hidden="true"><g stroke="${INK}" stroke-linejoin="round" stroke-linecap="round">
    <path d="M0,12 V-8" stroke-width="6"/>
    <path d="M0,-8 C20,-8 33,-16 33,-32 C33,-46 22,-52 21,-62 C21,-70 27,-74 27,-84 C27,-96 16,-102 0,-102 C-16,-102 -27,-96 -27,-84 C-27,-74 -21,-70 -21,-62 C-22,-52 -33,-46 -33,-32 C-33,-16 -20,-8 0,-8 Z" fill="#c98548" stroke-width="5"/>
    <path d="M-13,-58 c-5,4 5,10 0,16 M13,-58 c5,4 -5,10 0,16" fill="none" stroke-width="3.6"/>
    <path d="M-7,-14 L-4.5,-32 H4.5 L7,-14 Z" fill="#5a3a2a" stroke-width="3.4"/><path d="M-12,-46 H12 L10,-53 H-10 Z" fill="#fffaf3" stroke-width="3.2"/>
    <path d="M-5.5,-50 L-5,-150 H5 L5.5,-50 Z" fill="#5a3a2a" stroke-width="3.6"/>
    <path d="M-5,-150 C-13,-154 -14,-176 1,-176 C13,-176 14,-160 5,-157 L5,-150 Z" fill="#c98548" stroke-width="4"/>
    <path d="M2,-164 C-3,-164 -3,-170 2,-170 C6,-170 6,-166 3,-166" fill="none" stroke-width="3"/>
    <path d="M-6,-146 h-7 M-6,-136 h-7 M6,-146 h7 M6,-136 h7" stroke-width="4.4"/></g></svg>`;

  // ---------- test hooks (the smoke robot and the play sheet) ----------
  window.JAZZ = {
    // jump straight to a song's curtain call with a result: JAZZ.demoWin("walking-home", 3, true)
    demoWin(id = "walking-home", stars = 3, perfect = true) {
      closeSheet("helpBack");
      begin(songById(id) || S.SONGS[0], true);
      const go = () => { if (!play || play.state !== "song") return setTimeout(go, 50); M.stop(); finish({ pct: stars === 3 ? (perfect ? 1 : 0.98) : stars === 2 ? 0.9 : 0.7, hits: stars === 3 ? (perfect ? 60 : 59) : stars === 2 ? 54 : 42, notes: 60, stars, perfect, missed: stars === 3 ? (perfect ? 0 : 1) : stars === 2 ? 6 : 18, broke: 0 }); loop(); };
      go(); return 1;
    },
    // play a song with a robot finger (for pictures and the timing test): JAZZ.autoplay("walking-home", 0.9)
    // (jitter: each tap lands up to that many seconds early or late; diff: "easy" or "hard")
    autoplay(id = "walking-home", skill = 1, jitter = 0, diff) {
      if (diff) save.diff = diff;
      closeSheet("helpBack"); begin(songById(id) || S.SONGS[0], true);
      play.notes.forEach((n) => { n.jit = (Math.random() * 2 - 1) * jitter; });
      const bot = setInterval(() => {
        if (!play || play.state !== "song") return play && play.state === "curtain" ? clearInterval(bot) : 0;
        const now = M.heard(); if (now == null) return;
        play.notes.forEach((n) => {
          if (n.play && !n.judged && !n.bot && now >= n.ts + (n.jit || 0) - 0.004) { n.bot = true; if (Math.random() < skill) { press(n.lane); if (!n.hold) setTimeout(() => release(n.lane), 60); else setTimeout(() => release(n.lane), (n.te - n.ts) * 1000 - 80); } }
        });
      }, 8);
      return 1;
    },
    seek(sec) { if (!play) return; M.start(play.plan, { chart: play.notes, from: sec, lead: 0.1 }); },
    // set the groove level by hand (for pictures): JAZZ.groove(4)
    // (pin: true holds it there, whatever the timing)
    groove(n, pin) { if (!play) return; const up = n > play.gl; play.gl = Math.max(0, Math.min(4, n)); play.gf = 0.5; play.pin = pin ? play.gl : null; M.groove(play.gl, up); drawLamps(); return play.gl; },
    // (falling: beads on the strings now; total: the song's length; for the end-of-song timeline test)
    state: () => play && { state: play.state, now: M.heard(), total: play.plan.total, falling: (() => { const now = M.heard(); if (now == null) return 0; const list = play.state === "song" ? play.notes : []; return list.filter((n) => (n.play || n.auto) && !n.judged && n.ts - now < play.travel && n.ts - now > -0.3).length; })(), groove: play.gl, fill: play.gf, solo: stageBox.dataset.solo || null },
  };

  // ---------- start ----------
  // (test hooks for the menu: open a crate, or go back to all of them)
  window.JAZZ.crate = (gid) => { if (gid) openCrate(gid); else { crate = null; drawMenu(); } return crate; };
  window.JAZZ.unlocked = (id) => unlocked(songById(id));

  drawBand(save.genre); drawMenu(); show("menu");
  if (!save.help && !/[?&]nohelp/.test(location.search)) openSheet("helpBack");
  requestAnimationFrame(fit);
})();
