/* Lofty (balloon-heights repo) - Jaime's sky-high logic puzzle. "Now" is the game's placeholder
 * voices (js/sound.js); the rest are the proposed hot-air-balloon sounds (hub notes:
 * lofty-sounds-proposal.md): a burner whoosh, airy wind chimes, and a warm win with the burner
 * roaring up. Two flavours where they differ: Breezier (no pitched note on place) and Music Box
 * (triangle plucks instead of chimes).
 * Every sound goes through the game's own output chain (gain 0.0988, 4.8 kHz lowpass, compressor,
 * limiter), so the balance between sounds is the game's; the lab then matches each choice to "Now".
 */
(function () {
  "use strict";

  // the game's output chain, made fresh for each sound
  function chain(v) {
    const c = v.ctx, m = c.createGain(), lp = c.createBiquadFilter(), comp = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(), out = c.createGain();
    m.gain.value = 0.0988; lp.type = "lowpass"; lp.frequency.value = 4800;
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    m.connect(lp).connect(comp).connect(lim).connect(out); v.out(out);
    return m;
  }
  // the game's tools, given a voice v and its chain m (times from the start of the sound)
  function kit(v) {
    const c = v.ctx, m = chain(v);
    // one soft note: a quick rise and a gentle fall; glide bends it a little
    function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", glide = 1) {
      const t = v.t0 + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t + len * 0.6);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(m); o.start(t); o.stop(t + len + 0.02);
    }
    // a breath of filtered noise: the burner "fwoosh"
    function whoosh(at = 0, len = 0.28, vol = 0.8, f0 = 500, f1 = 1400, q = 1.2) {
      const t = v.t0 + at, n = Math.ceil(c.sampleRate * 1.5), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
      s.buffer = buf; bp.type = "bandpass"; bp.Q.value = q;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + len * 0.7);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * 0.25);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      s.connect(bp).connect(g).connect(m); s.start(t, Math.random() * 0.2); s.stop(t + len + 0.05);
    }
    // a soft bell with wind-chime overtones
    const chime = (freq, at = 0, len = 0.9, vol = 0.5) => [[1, 1], [2.76, 0.28], [5.4, 0.1]].forEach(([k, a], i) => note(freq * k, at, len / (1 + i * 1.2), vol * a, "sine"));
    // the Music Box flavour: a triangle pluck with a quiet octave
    const pluck = (freq, at = 0, len = 0.9, vol = 0.5) => { note(freq, at, len * 0.6, vol, "triangle"); note(freq * 2, at, len * 0.3, vol * 0.2, "triangle"); };
    return { note, whoosh, chime, pluck };
  }

  const SCALE = [0, 392, 440, 494, 523, 587, 659, 740];
  const CLIMB = [1, 4, 7];                      // the place sounds play three heights, low to high
  const climb = (play) => (v) => CLIMB.forEach((h, i) => play(v, h, i * 0.4));

  // the game today (js/sound.js), at offset `at`
  const now = {
    place: (k, h, at) => { const f = SCALE[h] || 523; k.note(f, at, 0.22, 0.9, "triangle", 1.04); k.note(f * 2, at + 0.01, 0.12, 0.25); },
    pencil: (k) => k.note(880, 0, 0.08, 0.35),
    erase: (k) => k.note(330, 0, 0.12, 0.5, "triangle", 0.94),
    tick: (k) => k.note(660, 0, 0.06, 0.3),
    boop: (k) => { k.note(262, 0, 0.18, 0.55, "triangle"); k.note(247, 0.09, 0.2, 0.45, "triangle"); },
    happy: (k) => { k.note(784, 0, 0.16, 0.5); k.note(988, 0.08, 0.2, 0.45); },
    check: (k) => { k.note(659, 0, 0.12, 0.45); k.note(784, 0.07, 0.16, 0.4); },
    win: (k) => { [523, 659, 784, 1047].forEach((f, i) => k.note(f, i * 0.11, 0.35, 0.7, "triangle", 1.02)); k.note(1319, 0.48, 0.5, 0.4); },
  };
  // the proposal; bell = chime (Lofty) or pluck (Music Box)
  const lofty = (bell) => ({
    place: (k, h, at) => { const f = SCALE[h] || 523; k.whoosh(at, 0.26, 0.7, 380 + h * 60, 1100 + h * 140); k.note(f, at + 0.03, 0.3, 0.45, "sine", 1.03); },
    pencil: (k) => k[bell](1760, 0, 0.25, 0.18),
    erase: (k) => k.whoosh(0, 0.18, 0.4, 1200, 500, 0.9),
    tick: (k) => k.note(1320, 0, 0.05, 0.18),
    boop: (k) => { k.note(294, 0, 0.22, 0.4, "triangle", 0.97); k.note(277, 0.1, 0.24, 0.35, "triangle", 0.97); },
    happy: (k) => { k[bell](784, 0, 0.7, 0.4); k[bell](988, 0.09, 0.8, 0.35); },
    check: (k) => { k[bell](659, 0, 0.6, 0.35); k[bell](988, 0.08, 0.7, 0.3); },
    win: (k) => {
      k.whoosh(0, 1.1, 0.9, 260, 1600, 0.8);
      [392, 494, 587, 784].forEach((f, i) => { k.note(f, 0.08 + i * 0.09, 1.4, 0.32, "triangle", 1.015); k.note(f * 1.004, 0.08 + i * 0.09, 1.4, 0.18, "sine"); });
      [1568, 1319, 1175, 988, 1175, 1568, 1976].forEach((f, i) => k[bell](f, 0.55 + i * 0.11, 1.0, 0.22));
    },
  });
  const LOFTY = lofty("chime"), BOX = lofty("pluck");
  const breezyPlace = (k, h, at) => k.whoosh(at, 0.26, 0.7, 380 + h * 60, 1100 + h * 140);

  // one event's candidates: Now, Lofty, and (where it differs) Breezier / Music Box
  function choices(id) {
    const isPlace = id === "place";
    const mk = (fn) => isPlace ? climb((v, h, at) => fn(kit(v), h, at)) : (v) => fn(kit(v));
    const list = [
      { id: "now", now: true, name: "Today's sound", desc: "The game's placeholder: a plain soft blip", play: mk(now[id]) },
      { id: "lofty", name: "Lofty", desc: { place: "A puff of the burner with a warm note inside; taller is brighter", pencil: "A tiny high wind chime", erase: "A little sigh of air, downwards", tick: "A tiny, high, soft tick", boop: "A gentle 'uh-oh', two soft low notes", happy: "Two airy wind chimes", check: "Two airy wind chimes, a little lower", win: "The burner roars up, a warm chord rises, chimes tumble down" }[id], play: mk(LOFTY[id]) },
    ];
    if (isPlace) list.push({ id: "breezier", name: "Breezier", desc: "Just the burner puff, no note", play: mk(breezyPlace) });
    if (["pencil", "happy", "check", "win"].includes(id)) list.push({ id: "music-box", name: "Music Box", desc: "Lofty, with little music-box plucks instead of chimes", play: mk(BOX[id]) });
    return list;
  }

  window.SoundLab.addGame({
    id: "lofty",
    name: "Lofty",
    emoji: "🎈",
    group: "spotlight",
    spotlight: true,
    accent: "#e98a7a",
    accent2: "#9ccbe8",
    blurb: "Jaime's sky-high balloon logic puzzle. Its sounds today are plain placeholder blips; these are hot-air-balloon sounds to try: a soft burner whoosh, airy wind chimes, and a warm win. Heart your favourites and they'll be wired in.",
    events: [
      { id: "place", name: "Put up a balloon", emoji: "🎈", note: "Plays three heights, low to high: each height has its own note, and in Lofty the burner gets brighter as the balloon gets taller.", candidates: choices("place") },
      { id: "win", name: "Puzzle solved", emoji: "🎉", note: "Plays once, under the storm of balloons at the end.", candidates: choices("win") },
      { id: "happy", name: "A line comes out right", emoji: "😊", note: "Plays when a row or column is complete and correct. Also plays when you turn sound on.", candidates: choices("happy") },
      { id: "check", name: "Check: all right so far", emoji: "✔️", note: "Plays when you check and everything you've put up is right.", candidates: choices("check") },
      { id: "boop", name: "Not quite", emoji: "🙊", note: "Plays when a balloon clashes or a check finds a wrong one. Kind, never a buzzer.", candidates: choices("boop") },
      { id: "pencil", name: "Notes on or off", emoji: "✏️", note: "Plays when you switch pencil notes on or off, and when you pencil a note in.", candidates: choices("pencil") },
      { id: "erase", name: "Take a balloon down", emoji: "🧽", note: "Plays when you clear a square or tap a balloon off.", candidates: choices("erase") },
      { id: "tick", name: "Tap", emoji: "👆", note: "The small tap for buttons and menus, heard most of all. It needs to stay tiny.", candidates: choices("tick") },
    ],
  });
})();
