// Sparkle Swap sounds, made on the fly with Web Audio (no sound files).
// Recipes are written for the Sound Lab's little toolkit (tone / noise / bell); the everyday
// actions use Jaime's House sounds (Soft Tick, Soft Boop, Puff, Glock Pair), so they sound the same
// as in her other games. Everything goes through one master volume, then the shared loudness chain
// (volume-standard.md: a gentle compressor, then a safety limiter).
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true, lastClear = 0;

  // master volume, tuned so the sound you hear most (gems clearing) measures about -32
  const VOLUME = 0.105;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = VOLUME;
      outChain(ctx, master);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // Phones and iPads pause audio when you leave the page, and sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press, so once the page has been hidden or
  // reshown, the next real tap builds a fresh audio context and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; lastClear = -1;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["pointerdown", "touchstart", "touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // ---- the Sound Lab toolkit (tones, filtered noise, bells, a small soft room) -------------------
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    celesta: [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    chime: [[1, 1, 1], [2.76, 0.18, 0.35], [5.4, 0.05, 0.12]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
  };
  const N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 3; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  const rooms = new WeakMap();
  function room(c) {
    let R = rooms.get(c);
    if (!R) {
      const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
      }
      const verb = c.createConvolver(), soft = c.createBiquadFilter(), inp = c.createGain();
      verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
      inp.connect(soft).connect(verb).connect(master);
      const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
      for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      R = { inp, noise: nb };
      rooms.set(c, R);
    }
    return R;
  }
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  function lab(level, fn) {
    const c = ensure(); if (!c) return;
    const R = room(c), t0 = c.currentTime + 0.005;
    const dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level;
    dry.connect(master); wet.connect(R.inp);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const filt = (node, o) => {
      if (!o.lp) return node;
      const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = 0.5; node.connect(f); return f;
    };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filt(osc, o).connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise; f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    fn(v);
  }

  // how loud each sound plays (1 = as written); the clear chime is the main sound
  // balanced 2026-12-20 (Jaime: "some were louder than the others"), measured as the loudest 100 ms:
  // a plain match -32; special moments about -29.5 even with the match under them; the win -28;
  // swap and landing quieter, about -40 and -39 to -41
  const LEVEL = { land: 1.1, tap: 1.57, swap: 1.8, clear: 0.8, clink: 0.8, cross: 0.38, beam: 1, rainbow: 1, bad: 1.52, made: 0.6, blast: 0.75, shuffle: 1, win: 1.18, section: 1 };
  // the clear chime climbs a major scale as a cascade goes on, so chains sound like a little tune
  const CHAIN = [N.E5, N.G5, N.A5, N.C6, N.D6, N.E6, N.G6, N.A6];

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts: notes start at currentTime + 0.005 + at. Buzzes follow their own
  // switch, not the sound switch, so a muted game still buzzes.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((0.005 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const S = {
    buzz,
    get on() { return on; },
    set(v) { on = !!v; if (on) ensure(); },
    unlock() { ensure(); },
    // is the sound asleep (an iPad/phone paused it)? used to show "tap anywhere for sound"
    asleep() { return on && !!ctx && (audioStale || ctx.state !== "running"); },
    // gems landing after they fall (Jaime: "when the gems fill in there should be a sound"). Options for her
    // to pick on the try-it page; quiet, under the match clink. cols = the columns that filled, left to right.
    //   settle  one soft, muted settle, like gems dropping onto velvet (live since 2026-12-20)
    //   patter  a light pitter-patter of tiny crystal taps, one per column as it settles
    //   marble  soft round marble plinks, a few, staggered
    //   ripple  a gentle little chime ripple down a pentatonic scale
    //   none    silence
    landStyle: "settle",
    land(rows, cols, style) {
      const st = style || S.landStyle, r = Math.min(4, rows || 1);
      const cs = (cols && cols.length ? cols : [3, 4]).slice().sort((a, b) => a - b);
      if (st === "none") return;
      if (st === "patter") return lab(LEVEL.land * 0.93, (v) => cs.forEach((c, n) => {
        const f = 2300 + c * 90 + (Math.random() * 120 - 60);
        v.tone({ at: n * 0.032, f, to: f * 0.92, glide: 0.02, dur: 0.035, vol: 0.05, type: "triangle", lp: 5200, attack: 0.001, wet: 0.25 });
        v.tone({ at: n * 0.032, f: f * 2.01, dur: 0.02, vol: 0.012, type: "sine", attack: 0.001 });
      }));
      if (st === "marble") return lab(LEVEL.land * 0.73, (v) => cs.filter((_, n) => n % 2 === 0).slice(0, 4).forEach((c, n) => {
        const f = 980 + c * 35 - n * 60;
        v.tone({ at: n * 0.055, f: f * 1.25, to: f, glide: 0.018, dur: 0.11, vol: 0.07, type: "sine", attack: 0.002, wet: 0.3 });
        v.tone({ at: n * 0.055, f: f * 2.7, dur: 0.04, vol: 0.012, type: "sine", attack: 0.001 });
      }));
      if (st === "ripple") return lab(LEVEL.land * 0.92, (v) => [N.A6, N.E6, N.D6, N.A5].slice(0, 2 + Math.min(2, cs.length >> 1)).forEach((f, n) =>
        v.bell({ at: n * 0.045, f, vol: 0.022, parts: INST.celesta, len: 0.5, wet: 0.4 })));
      const f = 620 - r * 40;
      lab(LEVEL.land, (v) => {
        v.tone({ f, to: f * 0.82, glide: 0.05, dur: 0.07, vol: 0.09, type: "triangle", lp: 1800, attack: 0.002, wet: 0.15 });
        v.tone({ at: 0.045, f: f * 1.5, to: f * 1.3, glide: 0.04, dur: 0.05, vol: 0.04, type: "triangle", lp: 2200, attack: 0.002, wet: 0.15 });
        v.noise({ f: 900, q: 0.8, dur: 0.04, vol: 0.025, filter: "lowpass" });
      });
    },
    // picking a gem: Soft Tick (house tap)
    tap() { lab(LEVEL.tap, (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 })); },
    // two gems trade places. Jaime found the first swish "dry", so there are gem-like options:
    //   swish   the original soft brushy swish
    //   clack   two little crystal taps, like gems knocking together as they pass
    //   slide   a short glassy glide up with a whisper of shimmer
    //   pop     a round, soft bubble pop
    swapStyle: "clack", // Jaime picked "A", Crystal clack (2026-12-20); swish, pop and slide stay as options
    swap(style) {
      const st = style || S.swapStyle;
      if (st === "clack") lab(LEVEL.swap * 0.35, (v) => {
        v.bell({ f: N.G6, vol: 0.07, parts: [[1, 1, 0.07], [2.32, 0.45, 0.04], [4.1, 0.2, 0.025]], wet: 0.2 });
        v.bell({ at: 0.055, f: N.C7, vol: 0.06, parts: [[1, 1, 0.08], [2.32, 0.4, 0.045]], wet: 0.25 });
      });
      else if (st === "slide") lab(LEVEL.swap * 0.5, (v) => {
        v.tone({ f: N.A5, to: N.E6, glide: 0.09, dur: 0.12, vol: 0.06, type: "triangle", lp: 4000, attack: 0.012, wet: 0.25 });
        v.noise({ filter: "highpass", f: 7000, at: 0.04, dur: 0.12, vol: 0.025, attack: 0.03 });
      });
      else if (st === "pop") lab(LEVEL.swap * 0.35, (v) => {
        v.tone({ f: 1300, to: 620, glide: 0.05, dur: 0.07, vol: 0.12, attack: 0.002 });
        v.noise({ filter: "bandpass", f: 2600, q: 2, dur: 0.02, vol: 0.05, attack: 0.001 });
      });
      else lab(LEVEL.swap, (v) => v.noise({ f: 900, to: 2200, q: 1.3, dur: 0.11, vol: 0.12, attack: 0.03 }));
    },
    // gems sparkle away: a celesta note plus a tiny twinkle; higher for each step of a cascade
    clear(chain, size) {
      const c = ensure(); if (!c) return;
      // a rebuilt context's clock starts again at 0, so a time ahead of the clock must never block the sound
      const since = c.currentTime - lastClear;
      if (since >= 0 && since < 0.04) return;
      lastClear = c.currentTime;
      const f = CHAIN[Math.min(CHAIN.length - 1, (chain || 1) - 1)];
      lab(LEVEL.clear, (v) => {
        v.bell({ f, vol: 0.09, parts: INST.celesta, wet: 0.3 });
        v.bell({ at: 0.05, f: f * 2, vol: 0.03, parts: INST.triangle, len: 0.4, wet: 0.45 });
        if ((size || 3) >= 4) v.bell({ at: 0.1, f: f * 1.5, vol: 0.05, parts: INST.celesta, wet: 0.35 });
      });
      S.clink(chain);
    },
    // the match itself: a bright glassy "clink" as the gems pop (two crystal taps and a tiny
    // sparkle of air), pitched up a step for each link of a combo like the chime
    clink(chain) {
      const k = Math.pow(2, Math.min(7, (chain || 1) - 1) * 2 / 12);
      lab(LEVEL.clink, (v) => {
        v.noise({ filter: "highpass", f: 5200, dur: 0.05, vol: 0.06, attack: 0.002 });
        v.bell({ f: N.A6 * k, vol: 0.075, parts: [[1, 1, 0.16], [2.32, 0.5, 0.09], [4.1, 0.25, 0.05]], wet: 0.25 });
        v.bell({ at: 0.035, f: N.E7 * k, vol: 0.05, parts: [[1, 1, 0.12], [2.32, 0.4, 0.07]], wet: 0.3 });
      });
    },
    // one swap made a row AND a column at once: a bright little fanfare, both chimes together
    cross() { lab(LEVEL.cross, (v) => {
      [N.C6, N.E6, N.G6].forEach((f) => v.bell({ f, vol: 0.05, parts: INST.glock, wet: 0.35 }));
      [N.C7, N.E7, N.G7, N.C8].forEach((f, i) => v.bell({ at: 0.09 + i * 0.045, f, vol: 0.03, parts: INST.triangle, len: 0.5, wet: 0.5 }));
    }); },
    // the swap didn't make a line: Soft Boop (house mistake), and the gems slide back
    bad() { lab(LEVEL.bad, (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 })); },
    // a sparkly gem is made: Magic Dust, a soft shimmer that floats down
    made() { lab(LEVEL.made, (v) => { v.noise({ filter: "highpass", f: 6000, dur: 0.3, vol: 0.04, attack: 0.05 });
      [N.C8, N.G7, N.E7, N.C7].forEach((f, i) => v.bell({ at: i * 0.05, f, vol: 0.035, parts: INST.celesta, wet: 0.5 })); }); },
    // a sparkly gem goes off: a soft puff and a chime shimmer
    blast() { lab(LEVEL.blast, (v) => { v.noise({ filter: "lowpass", f: 2400, to: 700, dur: 0.16, vol: 0.14, attack: 0.01 });
      [N.A6, N.E6, N.C7, N.G6].forEach((f, i) => v.bell({ at: 0.03 + i * 0.045, f, vol: 0.03, parts: INST.chime, len: 0.6, wet: 0.45 })); }); },
    // a cross gem goes off: two bright beams sweep out along the row and the column ("zing")
    beam() { lab(LEVEL.beam, (v) => {
      v.noise({ f: 1500, to: 7000, q: 3, dur: 0.22, vol: 0.09, attack: 0.01 });
      v.noise({ at: 0.03, f: 1200, to: 5500, q: 3, dur: 0.22, vol: 0.07, attack: 0.01 });
      v.tone({ f: N.E6, to: N.E7, glide: 0.18, dur: 0.24, vol: 0.05, type: "triangle", lp: 6000, wet: 0.3 });
      [N.B6, N.E7].forEach((f, i) => v.bell({ at: 0.16 + i * 0.06, f, vol: 0.035, parts: INST.chime, len: 0.6, wet: 0.45 }));
    }); },
    // a rainbow gem goes off: a sweep of celesta notes, one for each colour, climbing into a shimmer
    rainbow() { lab(LEVEL.rainbow, (v) => {
      [N.C6, N.D6, N.E6, N.G6, N.A6, N.C7, N.E7].forEach((f, i) => v.bell({ at: i * 0.045, f, vol: 0.045, parts: INST.celesta, wet: 0.45 }));
      v.noise({ filter: "highpass", f: 6500, at: 0.1, dur: 0.45, vol: 0.035, attack: 0.08 });
      v.bell({ at: 0.34, f: N.G7, vol: 0.03, parts: INST.triangle, len: 0.7, wet: 0.55 });
    }); },
    // a rainbow gem is made: a music-box twinkle going up
    madeRainbow() { lab(LEVEL.made, (v) => {
      [N.G6, N.B6, N.D7, N.G7].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.04, parts: INST.musicBox, wet: 0.45 }));
      v.noise({ filter: "highpass", f: 6000, dur: 0.3, vol: 0.03, attack: 0.05 });
    }); },
    // no moves left, the gems mix: Puff (house clear) then Chime Sparkle
    shuffle() { lab(LEVEL.shuffle, (v) => { v.noise({ filter: "lowpass", f: 2400, to: 900, dur: 0.1, vol: 0.12, attack: 0.02 });
      [N.A6, N.E6, N.C7, N.G6].forEach((f, i) => v.bell({ at: 0.12 + i * 0.05, f, vol: 0.03, parts: INST.chime, len: 0.6, wet: 0.45 })); }); },
    // Relax milestones and a Levels target reached on the bar: Glock Pair (house section)
    section() { lab(LEVEL.section, (v) => { v.bell({ f: N.G5, vol: 0.06, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.08, f: N.C6, vol: 0.06, parts: INST.glock, wet: 0.3 }); }); },
    // a Relax board with no moves left and no new best: two soft glock notes settling down
    over() { lab(LEVEL.section, (v) => { v.bell({ f: N.E6, vol: 0.05, parts: INST.glock, wet: 0.4 }); v.bell({ at: 0.16, f: N.C6, vol: 0.05, parts: INST.glock, wet: 0.4 }); }); },
    // level / daily done: a music-box run up to a little sparkle
    win() { lab(LEVEL.win, (v) => {
      [N.G5, N.C6, N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.09, parts: INST.musicBox, wet: 0.35 }));
      [N.E7, N.B6, N.G7].forEach((f, i) => v.bell({ at: 0.5 + i * 0.07, f, vol: 0.035, parts: INST.triangle, len: 0.5, wet: 0.5 }));
    }); },
  };
  S._levels = LEVEL; S._volume = VOLUME;
  return S;
})();
