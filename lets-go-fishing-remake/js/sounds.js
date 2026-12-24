// Let's Go Fishing! - every sound is made on the fly with Web Audio (no files), played through
// a soft little room and a limiter so nothing is ever sharp or loud.
window.LGF_SOUNDS = (function () {
  "use strict";
  let G = null, on = true;
  const MASTER = 0.5;

  function graph() {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const master = c.createGain(); master.gain.value = MASTER;
    master.connect(comp).connect(c.destination);
    const len = Math.floor(c.sampleRate * 1.2), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4); }
    const verb = c.createConvolver(), lp = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 4500; room.gain.value = 0.6;
    room.connect(lp).connect(verb).connect(master);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return { c, out: master, room, noise: nb };
  }
  function ensure() { if (!G) G = graph(); if (G.c.state === "suspended") G.c.resume(); return G; }

  function env(g, t, a, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.01));
  }
  function send(node, wet) { const d = G.c.createGain(), w = G.c.createGain(); d.gain.value = 1; w.gain.value = wet; node.connect(d).connect(G.out); node.connect(w).connect(G.room); }
  // a simple tone: frequency f gliding to `to`
  function tone({ at = 0, f, to, glide = 0.1, dur = 0.2, vol = 0.2, type = "sine", attack = 0.005, wet = 0.25 }) {
    const t = G.c.currentTime + at, o = G.c.createOscillator(), g = G.c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + glide);
    env(g, t, attack, dur, vol); o.connect(g); send(g, wet); o.start(t); o.stop(t + dur + 0.05);
  }
  // a little bell / thumb piano note: a few sine partials that fade at different speeds
  function bell({ at = 0, f, vol = 0.12, parts = [[1, 1, 0.7], [5.95, 0.2, 0.07], [3.01, 0.06, 0.12]], wet = 0.3 }) {
    for (const [r, v, d] of parts) tone({ at, f: f * r, dur: d, vol: vol * v, attack: 0.003, wet });
  }
  // filtered noise: splashes and whooshes
  function hiss({ at = 0, dur = 0.3, vol = 0.2, f = 1200, q = 0.8, type = "bandpass", to, attack = 0.01, wet = 0.2 }) {
    const t = G.c.currentTime + at, s = G.c.createBufferSource(), bp = G.c.createBiquadFilter(), g = G.c.createGain();
    s.buffer = G.noise; bp.type = type; bp.frequency.setValueAtTime(f, t); bp.Q.value = q;
    if (to) bp.frequency.exponentialRampToValueAtTime(to, t + dur);
    env(g, t, attack, dur, vol); s.connect(bp).connect(g); send(g, wet); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  // ---- the Sound Lab's voice (sound-lab js/synth.js), so Jaime's picks sound exactly as in the lab ----
  // v.tone / v.noise / v.bell with the lab's soft envelope, and the lab's small soft "room" for the
  // wet sends. The room and noise are made once per audio context (kept in a WeakMap, so the fresh
  // context built after a phone wakes up gets its own; nothing from an old context is reused).
  const labRooms = new WeakMap();
  function labRoom(c, dest) {
    let R = labRooms.get(c);
    if (R) return R;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const verb = c.createConvolver(), lp = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 5000;
    room.connect(lp).connect(verb).connect(dest);
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    R = { room, noise };
    labRooms.set(c, R);
    return R;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // a voice that plays into dest (the game's own output) from time t0, everything scaled by level
  function labVoice(c, dest, t0, level) {
    const R = labRoom(c, dest), dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level; dry.connect(dest); wet.connect(R.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        labEnv(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        let last = osc;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
        if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
        last.connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      // filtered noise (swishes, squishes, splashes): the filter sweeps from f to `to`
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise; src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass"; f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      // a few sine partials, each with its own fade: [frequency ratio, loudness, seconds]
      bell(o) {
        for (const [ratio, amp, decay] of o.parts || [[1, 1, 1]]) {
          if (o.f * ratio > 16000) continue; // too high to hear, skip it
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }

  // Jaime's Sound Lab picks (sound-lab js/games/lets-go-fishing.js), each turned to the loudness of
  // the sound it replaced (loudest 100 ms, ear-weighted, through this game's own output)
  const LAB = { tap: 0.496, ear: 2.54, bite: 1.047, hook: 1.496, splash: 1.679, catch: 1.084, junk: 1.259, newfish: 1.549, lost: 1.514, yip: 0.389 };
  const INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
  };
  const lab = (name, fn, at) => fn(labVoice(G.c, G.out, G.c.currentTime + (at || 0), LAB[name]));

  const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5;
  const S = {
    // Boat Tok: a soft knock on the little wooden boat (A5)
    tap: () => lab("tap", (v) => v.bell({ f: 880, vol: 0.1, parts: INST.marimba, len: 0.35, wet: 0.08 })),
    whoosh: () => hiss({ dur: 0.35, vol: 0.12, f: 600, to: 2400, q: 1.2, attack: 0.08 }),
    // the bobber landing: a round plop and a little spray
    plop: () => { tone({ f: 520, to: 130, glide: 0.12, dur: 0.16, vol: 0.28, wet: 0.35 }); hiss({ at: 0.01, dur: 0.18, vol: 0.06, f: 2200, q: 0.9 }); },
    nibble: () => tone({ f: 1100, to: 800, glide: 0.03, dur: 0.05, vol: 0.06, wet: 0.2 }),
    // a bite! Exclamation!: a cartoon "ding-ding!" going up (E6, B6)
    bite: () => lab("bite", (v) => { v.bell({ f: 1318.51, vol: 0.08, parts: INST.glock, wet: 0.3 }); v.bell({ at: 0.09, f: 1975.53, vol: 0.08, parts: INST.glock, wet: 0.3 }); }),
    // Curious Boop: a little "hm?" that bends up
    ear: () => lab("ear", (v) => v.tone({ f: 800, to: 1250, glide: 0.1, dur: 0.13, vol: 0.06, type: "triangle", attack: 0.01, lp: 3000, wet: 0.2 })),
    // Line Zing: the line pulls tight with a bright "zing"
    hook: () => lab("hook", (v) => { v.tone({ f: 900, to: 1800, glide: 0.08, dur: 0.14, vol: 0.07, type: "triangle", attack: 0.004, lp: 4000, wet: 0.2 }); v.noise({ f: 2500, dur: 0.06, vol: 0.05, q: 1.2, attack: 0.002 }); }),
    click: () => tone({ f: 2400 + Math.random() * 300, dur: 0.018, vol: 0.035, type: "square", attack: 0.001, wet: 0.05 }),
    // Sparkly Splash: a splash with droplets plinking down
    splash: () => lab("splash", (v) => { v.noise({ f: 1600, to: 600, dur: 0.3, vol: 0.13, q: 0.6, attack: 0.005, wet: 0.15 }); [0.12, 0.2, 0.3].forEach((at, i) => v.tone({ at, f: 1000 - i * 120, to: 1700 - i * 150, glide: 0.03, dur: 0.05, vol: 0.05, attack: 0.002, wet: 0.3 })); }),
    // Splashy Yay: a splash out of the water, then a kalimba "yay" (G5, C6)
    catch: () => lab("catch", (v) => { v.noise({ f: 1400, to: 500, dur: 0.35, vol: 0.13, q: 0.6 }); [G5, C6].forEach((f, i) => v.bell({ at: 0.2 + i * 0.1, f, vol: 0.13, parts: INST.kalimba, wet: 0.3 })); }),
    // Fish-Book Sparkle: a page flip and a shiny sparkle (E6, B6), half a second after the catch
    newfish: () => lab("newfish", (v) => { v.noise({ f: 1200, to: 3000, dur: 0.16, vol: 0.07, q: 0.6, attack: 0.03 }); [1318.51, 1975.53].forEach((f, i) => v.bell({ at: 0.16 + i * 0.07, f, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.5 })); }, 0.5),
    // Silly Squeak: a rubber-ducky "squeak?"
    junk: () => lab("junk", (v) => v.tone({ f: 1100, to: 1500, glide: 0.12, dur: 0.16, vol: 0.06, type: "triangle", vib: [22, 40], lp: 3500, attack: 0.01, wet: 0.2 })),
    // Aww Bubbles: three slow bubbles drifting down
    lost: () => lab("lost", (v) => [520, 400, 300].forEach((f, i) => v.tone({ at: i * 0.18, f, to: f * 1.6, glide: 0.1, dur: 0.14, vol: 0.07, attack: 0.008 }))),
    complete: () => [C5, E5, G5, C6, E6, G5 * 2].forEach((f, i) => bell({ at: i * 0.1, f, vol: 0.11 })),
  };
  // a happy yip for each pup: Soft Arf, two round, friendly little "arf"s. The Sheltie's is the lab's
  // exactly; the Papillon's is higher and quicker, the Shih Tzu x Peke's a low, slower "boof"
  const YIP = { papillon: [1250, 0.09], sheltie: [900, 0.11], shihpeke: [520, 0.14] };
  function yip(dog) {
    const [a, d] = YIP[dog] || YIP.sheltie, k = a / 900, s = d / 0.11;
    lab("yip", (v) => [0, d + 0.06].forEach((at) => {
      v.tone({ at, f: 820 * k, to: 1150 * k, glide: 0.035 * s, dur: 0.1 * s, vol: 0.1, type: "triangle", attack: 0.008, lp: 2500 * k, wet: 0.12 });
      v.noise({ at, f: 1800 * k, dur: 0.05 * s, vol: 0.04, q: 2, attack: 0.005 });
    }));
  }

  return {
    play(name, arg) { if (!on) return; try { ensure(); name === "yip" ? yip(arg) : S[name] && S[name](arg); } catch (e) { /* sound is optional */ } },
    unlock() { try { ensure(); } catch (e) {} },
    get on() { return on; }, set on(v) { on = !!v; },
  };
})();
