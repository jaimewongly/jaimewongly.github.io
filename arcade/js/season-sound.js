/* Cozy Arcade town: each season's own soft sound accents (Jaime, 2026-12-27: "should we add special sounds for the
 * other seasons?", and for winter: "how about gentle bells... like jingle bells"). Made live by the browser's
 * synthesizer like the rain (rain-sound.js), no files. Occasional accents, not loops: about the town rain's level or a
 * little over, clearly heard at normal phone volume but well under any music (Jaime: the first take was too quiet).
 *   winter  far-off sleigh bells, a short jingle as if a sleigh passes in the distance (every 8-15 s), and nothing
 *           else: no wind (Jaime, 2026-12-27: the windy, sea-like wash drowned the bells; music plus bells is enough)
 *   autumn  leaves rustling in gusts (every 5-11 s), and now and then a soft wooden wind-chime clonk
 *   summer  day: soft sea waves lapping and a warm low breeze; night: a frog croak now and then, clearly heard
 *           (Jaime: "even louder"), sometimes answered (no insects: no crickets, cicadas or bees, ever)
 *   spring  the town bed's birds and the rain stay as they are; by day (not in the rain) a brighter birdsong trill
 *           every 16-30 s
 *
 * COZY_SEASON_SOUND.voice(c, out, { season, night, rain }, offline) starts them on audio context c into the gain node
 * `out` (the caller sets the level and the fades, as for the rain); it returns { plan(until), stop(t) } or null when the
 * season has nothing to add: call plan(c.currentTime + 0.6) every 200 ms or so. offline: seconds, for an
 * OfflineAudioContext (plans everything at once). COZY_SEASON_SOUND.LEVEL: the level into the destination. */
window.COZY_SEASON_SOUND = (function () {
  "use strict";
  // Winter's optional soft bed under the bells (the town has no music, so the bells otherwise ring out of quiet).
  // "" = none (the default), "fire" = a cozy fireplace crackle, "musicbox" = a slow music-box lullaby; both sit well
  // under the bells. Not switched on yet: samples first (2026-12-27). o.winterBed overrides it, for the samples.
  const WINTER_BED = "";
  // With the town's music in (Jaime, 2026-12-27: "the waves and wind and the birds are way too loud, and the music is
  // too quiet"): the soft beds (summer's waves and warm air at WAVES of their first level, autumn's rustling leaves at BED and
  // spring's songbird at BIRD, so they sit under the music; the bells (+3 dB) and frogs (+1 dB) and the wood chime stay the accents, a little over the music's peaks.
  const BED = 0.35, WAVES = 0.25, BIRD = 0.5;
  function voice(c, out, o, offline) {
    const season = o.season, night = !!o.night;
    if (season === "spring" && (night || o.rain)) return null;
    let seed = offline ? 2718 : (Date.now() % 99991) + 1;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const span = (a, b) => a + rnd() * (b - a);
    const F = (type, f, q) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const G = (v) => { const g = c.createGain(); g.gain.value = v; return g; };
    const pan = (v, into) => { into = into || out; if (!c.createStereoPanner) return into; const p = c.createStereoPanner(); p.pan.value = v; p.connect(into); return p; };
    // a few seconds of white noise (the same every time)
    const nb = c.createBuffer(1, Math.floor(c.sampleRate * 3), c.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0, s = 17; i < nd.length; i++) { s = (s * 16807) % 2147483647; nd[i] = s / 1073741823.5 - 1; }
    const nodes = [];
    // a soft, endless wash of filtered noise that swells and settles on two slow waves
    function wash(w) {
      const src = c.createBufferSource(); src.buffer = nb; src.loop = true; src.playbackRate.value = w.rate || 1;
      const hp = F("highpass", w.hp, 0.5), lp = F("lowpass", w.lp, 0.5), g = G(w.vol);
      src.connect(hp).connect(lp).connect(g).connect(out);
      const l1 = c.createOscillator(), d1 = G(w.vol * w.swell); l1.frequency.value = w.lf || 0.06; l1.connect(d1).connect(g.gain);
      const l2 = c.createOscillator(), d2 = G(w.sweep || 0); l2.frequency.value = (w.lf || 0.06) * 0.61; l2.connect(d2).connect(lp.frequency);
      src.start(); l1.start(); l2.start(); nodes.push(src, l1, l2);
    }
    // a noise burst through a filter, with its own envelope [[time, level], ...]
    function puff(t, dur, type, f, q, env, into, f2) {
      const src = c.createBufferSource(); src.buffer = nb; src.loop = true; const bq = F(type, f, q), g = G(0);   // looped: a long wave never runs out of noise
      if (f2) { bq.frequency.setValueAtTime(f, t); f2.forEach(([k, v]) => bq.frequency.linearRampToValueAtTime(v, t + k * dur)); }
      g.gain.setValueAtTime(0.0001, t); env.forEach(([k, v]) => g.gain.linearRampToValueAtTime(v, t + k * dur));
      src.connect(bq).connect(g).connect(into || out); src.start(t, rnd() * 2.5); src.stop(t + dur + 0.05);
    }
    // one sine partial with a quick attack and an exponential fade
    function ping(t, f, vol, dec, into, type) {
      const os = c.createOscillator(), g = c.createGain(); os.type = type || "sine"; os.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      os.connect(g).connect(into); os.start(t); os.stop(t + dec + 0.05);
    }
    const ev = [];   // the accents: [next time, [min gap, max gap], play(t)]
    const every = (first, gap, fn) => ev.push({ next: c.currentTime + first, gap, fn });

    if (season === "winter") {
      // the optional bed, on its own dice so the bells ring exactly the same with or without it
      let s2 = offline ? 3141 : (Date.now() % 77773) + 1;
      const r2 = () => { s2 = (s2 * 16807) % 2147483647; return s2 / 2147483647; };
      const bed = o.winterBed !== undefined ? o.winterBed : WINTER_BED;
      if (bed === "fire") {
        // a fire in the hearth: a low, soft roar, little crackles and now and then a bigger pop
        wash({ hp: 60, lp: 380, vol: 0.022, swell: 0.35, lf: 0.08, sweep: 60 });
        const hearth = F("lowpass", 4200, 0.5); hearth.connect(out);
        ev.push({ next: c.currentTime + 0.3, gap: null, fn: (t) => {
          const big = r2() < 0.07, into = pan((r2() - 0.5) * 0.5, hearth), v = big ? 0.05 + r2() * 0.03 : 0.012 + r2() * 0.022;
          const src = c.createBufferSource(); src.buffer = nb; const bq = F("bandpass", big ? 1400 + r2() * 900 : 2200 + r2() * 3000, big ? 1.2 : 1.8), g = G(0);
          const d = big ? 0.03 + r2() * 0.03 : 0.006 + r2() * 0.012;
          g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          src.connect(bq).connect(g).connect(into); src.start(t, r2() * 2.5); src.stop(t + d + 0.02);
          return r2() < 0.25 ? 0.02 + r2() * 0.05 : 0.08 + r2() * 0.45;   // crackles come in little clusters
        } });
      } else if (bed === "musicbox") {
        // a slow music-box lullaby, soft and far, round and round (a 16-step tune in G, a low note under each bar)
        const box = F("lowpass", 3000, 0.5), bg = G(0.55); box.connect(bg).connect(out);
        const TUNE = [784, 659, 587, 659, 784, 880, 784, 659, 587, 659, 784, 659, 587, 494, 587, 0];
        const LOW = [196, 262, 196, 147];
        let k = 0;
        ev.push({ next: c.currentTime + 0.5, gap: null, fn: (t) => {
          const f = TUNE[k % 16];
          if (f) { ping(t, f, 0.014, 1.5, box); ping(t, f * 3.98, 0.0016, 0.3, box); ping(t, f * 2, 0.002, 0.5, box); }
          if (k % 4 === 0) ping(t, LOW[(k / 4) % 4] * 2, 0.008, 2.2, box);
          k++;
          return 0.72;
        } });
      }
      // sleigh bells far away: a run of little jingles in a trotting rhythm, swelling as it passes, then fading,
      // drifting across from one side to the other; soft and a little dulled by the distance
      const far = F("lowpass", 5200, 0.5); far.connect(out);
      every(span(2, 5), [8, 15], (t) => {
        const n = 9 + Math.floor(rnd() * 7), p0 = (rnd() < 0.5 ? -1 : 1) * span(0.35, 0.65), base = span(2300, 2900);
        let at = t;
        for (let i = 0; i < n; i++) {
          const x = i / (n - 1), a = Math.pow(Math.sin(Math.PI * (0.08 + x * 0.84)), 1.6), into = pan(p0 * (1 - 2 * x), far);
          for (let b = 0; b < 3; b++) {   // three little bells in the shake, a touch apart
            const tb = at + rnd() * 0.018, f = base * span(0.9, 1.25);
            [[1, 1, 0.16], [1.48, 0.55, 0.11], [2.12, 0.3, 0.07]].forEach(([r, v, d]) => ping(tb, f * r, 0.042 * a * v, d * span(0.85, 1.3), into));
          }
          puff(at, 0.025, "highpass", 6500, 0.7, [[0.1, 0.03 * a], [1, 0.0001]], into);
          at += (i % 2 ? 0.105 : 0.2) * span(0.92, 1.08);
        }
      });
    } else if (season === "autumn") {
      // leaves rustling in a gust: lots of tiny dry crackles under a soft swell of air
      const gust = (t) => {
        const d = span(1.6, 3.2), into = pan(span(-0.6, 0.6));
        puff(t, d, "bandpass", 1300, 0.6, [[0.4, 0.04 * BED], [1, 0.0001]], into, [[0.45, 1900], [1, 1200]]);
        const n = Math.floor(d * 34);
        for (let i = 0; i < n; i++) {
          const x = rnd(), a = Math.pow(Math.sin(Math.PI * x), 1.4) * span(0.4, 1);
          puff(t + x * d, span(0.012, 0.035), "bandpass", span(2600, 6000), 1.4, [[0.15, 0.085 * a * BED], [1, 0.0001]], into);
        }
      };
      every(span(1, 3), [5, 11], gust);
      // a soft wooden wind chime: two to four hollow clonks, pentatonic, low and woody
      const NOTES = [392, 440, 523, 587, 659];
      every(span(6, 12), [14, 26], (t) => {
        const into = pan(span(-0.4, 0.4)), k = 2 + Math.floor(rnd() * 3);
        let at = t;
        for (let i = 0; i < k; i++) {
          const f = NOTES[Math.floor(rnd() * NOTES.length)] * 0.75, v = span(0.7, 1);
          ping(at, f, 0.075 * v, 0.42, into); ping(at, f * 2.9, 0.03 * v, 0.09, into); ping(at, f * 4.1, 0.015 * v, 0.05, into, "triangle");
          puff(at, 0.02, "bandpass", f * 3, 2, [[0.1, 0.03 * v], [1, 0.0001]], into);
          at += span(0.14, 0.5);
        }
      });
    } else if (season === "summer" && !night) {
      // a warm, low breeze, and soft waves lapping in, one after another
      wash({ hp: 120, lp: 520, vol: 0.06 * WAVES, swell: 0.6, lf: 0.05, sweep: 120 });
      ev.push({ next: c.currentTime + 0.4, gap: null, fn: (t) => {
        const d = span(5.5, 8.5), p = span(-0.3, 0.3), into = pan(p);
        puff(t, d, "lowpass", 260, 0.7, [[0.38, 0.135 * WAVES], [0.6, 0.095 * WAVES], [1, 0.0001]], into, [[0.38, 1100], [1, 300]]);
        puff(t + d * 0.3, d * 0.55, "highpass", 2600, 0.5, [[0.18, 0.025 * WAVES], [1, 0.0001]], into);   // the hiss of it on the sand
        return d * span(0.72, 0.85);
      } });
    } else if (season === "summer") {
      // a summer night: the faintest warm air, and a frog now and then (sometimes another answers)
      wash({ hp: 120, lp: 420, vol: 0.025 * BED, swell: 0.5, lf: 0.04, sweep: 60 });
      const croak = (t, f, p) => {
        const into = pan(p), bp = F("bandpass", f * 4.5, 2.2), lp = F("lowpass", 1600, 0.5), g = G(0), os = c.createOscillator();
        os.type = "sawtooth"; os.frequency.setValueAtTime(f, t); os.frequency.linearRampToValueAtTime(f * 0.86, t + 0.36);
        os.connect(bp).connect(lp).connect(g).connect(into);
        g.gain.setValueAtTime(0, t);
        let at = t;
        [0.09, 0.13].forEach((len, j) => {   // rib-bit: two pulsed syllables (0.71: 5 dB over the first take, Jaime: "even louder")
          for (let x = 0; x < len; x += 0.024) { g.gain.setValueAtTime(0, at + x); g.gain.linearRampToValueAtTime(0.8 * (j ? 0.85 : 1), at + x + 0.006); g.gain.linearRampToValueAtTime(0, at + x + 0.02); }
          at += len + 0.07;
        });
        os.start(t); os.stop(at + 0.05);
      };
      every(span(1.5, 4), [4, 10], (t) => {
        const p = span(-0.7, 0.7); croak(t, span(120, 170), p);
        if (rnd() < 0.4) croak(t + span(0.6, 1.3), span(150, 210), -p * 0.8);
      });
    } else if (season === "spring") {
      // a brighter songbird by day: a quick warbling trill that ends in a rising flourish
      every(span(5, 10), [16, 30], (t) => {
        const into = pan(span(-0.7, 0.7)), f0 = span(2900, 3700), n = 6 + Math.floor(rnd() * 4);
        for (let i = 0; i < n; i++) {
          const os = c.createOscillator(), g = c.createGain(), at = t + i * 0.068, f = f0 * (1 + ((i % 3) - 1) * 0.09) * (1 + i * 0.012);
          os.frequency.setValueAtTime(f, at); os.frequency.exponentialRampToValueAtTime(f * (i % 2 ? 0.88 : 1.16), at + 0.05);
          g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.08 * BIRD, at + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
          os.connect(g).connect(into); os.start(at); os.stop(at + 0.08);
        }
        const at = t + n * 0.068 + 0.05, os = c.createOscillator(), g = c.createGain();
        os.frequency.setValueAtTime(f0 * 0.9, at); os.frequency.exponentialRampToValueAtTime(f0 * 1.45, at + 0.2);
        g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.07 * BIRD, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
        os.connect(g).connect(into); os.start(at); os.stop(at + 0.28);
      });
    } else return null;

    function plan(until) {
      ev.forEach((e) => {
        while (e.next < until) { const r = e.fn(e.next); e.next += e.gap ? span(e.gap[0], e.gap[1]) : r; }
      });
    }
    if (offline) plan(offline);
    return { plan, stop(t) { nodes.forEach((x) => { try { x.stop(t); } catch (e) { /* already */ } }); } };
  }
  return { voice, LEVEL: 0.38 };
})();
