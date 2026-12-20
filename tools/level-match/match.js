/* Level match: renders every sound in the lab offline, measures its loudness (loudest 100 ms,
 * K-weighted) and works out a gain for each one, then shows js/levels.js to save.
 *   - each game gets one gain that brings its "Now" sounds (median) to the lab's common level,
 *     so the games sound equally loud but keep their own balance (taps quieter than wins);
 *   - every alternative is then matched to the "Now" of its own event, within 0.5 dB.
 * Serve the sound-lab folder and open tools/level-match/run.html. Result in window.__levels.
 */
(async function () {
  "use strict";
  const S = window.SL_SYNTH, SR = 48000;
  const status = (t) => { document.getElementById("status").textContent = t; };

  // load every game file listed in index.html
  const html = await (await fetch("../../index.html", { cache: "no-store" })).text();
  const srcs = [...html.matchAll(/src="(js\/games\/[^"]+)"/g)].map((m) => m[1]);
  for (const src of srcs) await new Promise((ok, bad) => { const s = document.createElement("script"); s.src = "../../" + src + "?t=" + Date.now(); s.onload = ok; s.onerror = () => bad(new Error("can't load " + src)); document.head.appendChild(s); });
  const games = window.SoundLab.games;

  const kw = (x) => { // BS.1770 K-weighting at 48 kHz
    const y = new Float32Array(x.length);
    let a1 = -1.69065929318241, a2 = 0.73248077421585, b0 = 1.53512485958697, b1 = -2.69169618940638, b2 = 1.19839281085285;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
    a1 = -1.99004745483398; a2 = 0.99007225036621; x1 = x2 = y1 = y2 = 0;
    for (let i = 0; i < y.length; i++) { const xi = y[i]; const v = xi - 2 * x1 + x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = xi; y2 = y1; y1 = v; y[i] = v; }
    return y;
  };
  async function measure(fn, gainDb) {
    const oc = new OfflineAudioContext(2, SR * 3, SR);
    S.schedule(S.buildGraph(oc), fn, [2], 0, 0.01, Math.pow(10, gainDb / 20));
    const buf = await oc.startRendering();
    const k = [kw(buf.getChannelData(0)), kw(buf.getChannelData(1))];
    let peak = 0;
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; } }
    const W = Math.floor(0.1 * SR), n = k[0].length; let acc = 0, best = 0;
    const sq = (i) => k[0][i] * k[0][i] + k[1][i] * k[1][i];
    for (let i = 0; i < W; i++) acc += sq(i);
    for (let i = W; i < n; i++) { if (acc > best) best = acc; acc += sq(i) - sq(i - W); }
    return { loud: best > 0 ? -0.691 + 10 * Math.log10(best / W) : -120, peak: 20 * Math.log10(peak || 1e-9) };
  }
  const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[(s.length - 1) >> 1] + s[s.length >> 1]) / 2 : 0; };
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

  // 1. raw loudness of everything
  const items = [];
  for (const g of games) for (const ev of g.events) for (const c of ev.candidates) items.push({ g, ev, c, key: g.id + "/" + ev.id + "/" + c.id });
  let i = 0;
  for (const it of items) { status("Measuring " + (++i) + " of " + items.length); it.raw = await measure(it.c.play, 0); }

  // 2. one gain per game, so every game's "Now" sounds sit at the same median level
  const nowOf = (g, ev) => items.find((it) => it.g === g && it.ev === ev && it.c.now);
  const gameMed = {};
  for (const g of games) { const l = g.events.map((ev) => nowOf(g, ev)).filter(Boolean).map((it) => it.raw.loud); if (l.length) gameMed[g.id] = median(l); }
  const TARGET = median(Object.values(gameMed));
  const gainOfGame = (id) => (id in gameMed ? clamp(TARGET - gameMed[id], -15, 15) : 0);
  // a house sound matches the (levelled) "Now" of the game events it stands for
  const H = window.SL_HOUSE || {}, houseRef = {};
  for (const id in H) {
    const refs = H[id].map((k) => items.find((it) => it.key === k + "/now")).filter(Boolean).map((it) => it.raw.loud + gainOfGame(it.g.id));
    if (refs.length) houseRef[id] = median(refs);
  }
  // a game with no "Now" yet can say what each event should sit with: levelAs { event: [house id or "win", dB] }
  houseRef.win = median(items.filter((it) => it.ev.id === "win" && it.c.now).map((it) => it.raw.loud + gainOfGame(it.g.id)));
  const asRef = (g, ev) => { const a = g.levelAs && g.levelAs[ev.id]; return a && houseRef[a[0]] != null ? houseRef[a[0]] + (a[1] || 0) : null; };
  for (const it of items) {
    const gg = gainOfGame(it.g.id);
    const now = nowOf(it.g, it.ev);
    const as = asRef(it.g, it.ev);
    const ref = now ? now.raw.loud + gg : as != null ? as : it.g.id === "house" && houseRef[it.ev.id] != null ? houseRef[it.ev.id] : TARGET;
    it.target = it.c.now ? null : ref;
    it.gain = it.c.now ? gg : clamp(ref - it.raw.loud, -24, 24);
  }
  // 3. the room compressor isn't linear: measure again and nudge, twice
  for (let pass = 0; pass < 2; pass++) {
    i = 0;
    for (const it of items) {
      status("Matching, pass " + (pass + 1) + ": " + (++i) + " of " + items.length);
      it.m = await measure(it.c.play, it.gain);
      if (it.target != null) it.gain = clamp(it.gain + (it.target - it.m.loud), -24, 24);
    }
  }
  for (const it of items) it.m = await measure(it.c.play, it.gain);

  const levels = {}, report = [];
  for (const it of items) {
    if (Math.abs(it.gain) >= 0.05) levels[it.key] = +it.gain.toFixed(1);
    const off = it.target != null ? it.m.loud - it.target : 0;
    report.push({ key: it.key, raw: +it.raw.loud.toFixed(1), gain: +it.gain.toFixed(1), loud: +it.m.loud.toFixed(1), peak: +it.m.peak.toFixed(1), off: +off.toFixed(1) });
  }
  const js = "/* Made by tools/level-match: a gain in dB per sound (game/event/candidate), so every choice\n * plays as loud as the sound it would replace and every game sits at the same level. */\nwindow.SL_LEVELS = " + JSON.stringify(levels, null, 1) + ";\n";
  window.__levels = { js, report, target: TARGET, gameMed };
  status("Done: " + items.length + " sounds. Lab level " + TARGET.toFixed(1));
  document.getElementById("out").textContent = js;
})().catch((e) => { document.getElementById("status").textContent = "Error: " + e.message; window.__levels = { error: e.message }; });
