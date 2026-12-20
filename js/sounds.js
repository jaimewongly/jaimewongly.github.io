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

  const C5 = 523.25, E5 = 659.25, G5 = 783.99, A5 = 880, C6 = 1046.5, E6 = 1318.5, D5 = 587.33, B4 = 493.88;
  const S = {
    tap: () => tone({ f: 620, to: 900, glide: 0.04, dur: 0.07, vol: 0.08, wet: 0.1 }),
    whoosh: () => hiss({ dur: 0.35, vol: 0.12, f: 600, to: 2400, q: 1.2, attack: 0.08 }),
    // the bobber landing: a round plop and a little spray
    plop: () => { tone({ f: 520, to: 130, glide: 0.12, dur: 0.16, vol: 0.28, wet: 0.35 }); hiss({ at: 0.01, dur: 0.18, vol: 0.06, f: 2200, q: 0.9 }); },
    nibble: () => tone({ f: 1100, to: 800, glide: 0.03, dur: 0.05, vol: 0.06, wet: 0.2 }),
    // a bite: the bobber goes under, then a bright two-note "now!"
    bite: () => { tone({ f: 300, to: 110, glide: 0.1, dur: 0.14, vol: 0.25, wet: 0.3 }); bell({ at: 0.08, f: E6, vol: 0.1 }); bell({ at: 0.18, f: A5 * 2, vol: 0.1 }); },
    ear: () => { bell({ f: G5 * 2, vol: 0.05 }); },
    hook: () => { hiss({ dur: 0.25, vol: 0.14, f: 900, q: 0.7, to: 400 }); tone({ f: 200, to: 360, glide: 0.08, dur: 0.12, vol: 0.12, type: "triangle" }); },
    click: () => tone({ f: 2400 + Math.random() * 300, dur: 0.018, vol: 0.035, type: "square", attack: 0.001, wet: 0.05 }),
    splash: () => { hiss({ dur: 0.45, vol: 0.18, f: 1400, to: 500, q: 0.6 }); hiss({ at: 0.05, dur: 0.3, vol: 0.08, f: 3200, q: 1 }); },
    catch: () => [C5, E5, G5, C6].forEach((f, i) => bell({ at: 0.1 + i * 0.09, f, vol: 0.13 })),
    newfish: () => [G5, C6, E6].forEach((f, i) => bell({ at: 0.5 + i * 0.08, f, vol: 0.07, parts: [[1, 1, 1], [2.76, 0.2, 0.3]] })),
    junk: () => [G5, E5, C5].forEach((f, i) => tone({ at: i * 0.11, f, dur: 0.16, vol: 0.09, type: "triangle" })),
    lost: () => { tone({ f: D5, to: B4, glide: 0.2, dur: 0.3, vol: 0.09, type: "triangle" }); tone({ at: 0.22, f: B4, to: 392, glide: 0.25, dur: 0.38, vol: 0.08, type: "triangle" }); },
    complete: () => [C5, E5, G5, C6, E6, G5 * 2].forEach((f, i) => bell({ at: i * 0.1, f, vol: 0.11 })),
  };
  // a happy yip for each pup: higher and quicker for the Papillon, a huffy low "boof" for the Shih Tzu x Peke
  const YIP = { papillon: [1250, 1600, 0.09], sheltie: [900, 1200, 0.11], shihpeke: [520, 640, 0.14] };
  function yip(dog) {
    const [a, b, d] = YIP[dog] || YIP.sheltie, t = G.c.currentTime;
    for (let n = 0; n < 2; n++) {
      const o = G.c.createOscillator(), bp = G.c.createBiquadFilter(), g = G.c.createGain(), t0 = t + n * (d + 0.06);
      o.type = "sawtooth"; o.frequency.setValueAtTime(a, t0); o.frequency.exponentialRampToValueAtTime(b, t0 + d * 0.35); o.frequency.exponentialRampToValueAtTime(a * 0.8, t0 + d);
      bp.type = "bandpass"; bp.frequency.value = b * 1.3; bp.Q.value = 3;
      env(g, t0, 0.01, d, 0.12); o.connect(bp).connect(g); send(g, 0.2); o.start(t0); o.stop(t0 + d + 0.05);
    }
  }

  return {
    play(name, arg) { if (!on) return; try { ensure(); name === "yip" ? yip(arg) : S[name] && S[name](arg); } catch (e) { /* sound is optional */ } },
    unlock() { try { ensure(); } catch (e) {} },
    get on() { return on; }, set on(v) { on = !!v; },
  };
})();
