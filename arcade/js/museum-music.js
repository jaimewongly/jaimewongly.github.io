/* Cozy Arcade Museum: the background music (museum.html). An original, slow gallery-jazz tune played live by the
 * browser's synthesizer, made the same way as Sunny Slice's Cozy Radio band: no audio files at all.
 *
 * The band: a warm electric piano holding long seventh and ninth chords, a gentle walking bass, a vibraphone tune
 * and brushes on the snare at a whisper. 72 beats a minute, lightly swung, in F. The tune is a 32-bar song
 * (A A B A, about 107 s); the second time round the vibraphone plays the first half of each phrase and makes up
 * the rest, and the bass walks where it first played a slow two-feel, so the whole loop is about 3.5 minutes
 * before anything repeats exactly. It loops with no seam.
 *
 * Each room colours it a little: the hall has the vibraphone; the aquarium a glassy vibraphone with a slower
 * shimmer and more echo; the café the electric piano takes the tune; the bug zoo a wooden marimba; the Dinosaur Hall
 * keeps the hall's vibraphone and adds a skull snapping its jaw in time (the Hoodoo Digs win's clack, DINO_LAYER below).
 * The Jazz Lounge has its own house band instead (Lounge, below): four tunes to pick from and a solo for each player.
 * After its own four tunes, the Lounge's song picker lists every Jazz Jam song you have played at least once (Requests,
 * below): the band plays the game's real arrangement, through Jazz Jam's own songs.js and music.js.
 *
 * One switch, the museum's sound (localStorage "cozy.museum.sound", "0" = off), turns the music and the museum's
 * little sounds off together. Buzzes have their own switch in the app and are not touched here.
 * The music starts the moment the museum opens wherever the browser lets sound play by itself (the app does), and
 * otherwise on the very first touch, click or key anywhere on the page (most browsers ask for one; no extra tap and
 * no pop-up). Its first chord sounds within a few hundredths of a second of being allowed, with a quick fade in
 * (Jaime, 2026-12-25: it used to take a couple of seconds to be heard, because it only ever started on a tap and then
 * crept in over 2.5 s from near silence). It stops while the page is hidden and comes back on return. It plays at the house music loudness, under the effects (about -30, see the handbook's style guide). */
(function () {
  "use strict";
  const KEY = "cozy.museum.sound";
  const BPM = 72, BEAT = 60 / BPM, SWING = 0.62;   // the off-beat eighth lands at 62% of the beat: a lazy swing
  const LEVEL = 0.032;   // the whole band's level into the house chain. Measured: about -34 at its loudest 100 ms and -43 on average, in every room: just under the house music level (-30), because the museum's own little sounds are soft (its tap is about -39) and they should sit on top

  // ---------- the song ----------
  const PC = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
  // the electric piano's voicings (rootless, from the root), and the notes the bass may walk on
  const VOICE = { maj9: [4, 7, 11, 14], m9: [3, 7, 10, 14], m11: [3, 7, 10, 17], 13: [10, 14, 16, 21], 9: [4, 7, 10, 14], sus: [7, 10, 14, 17] };
  const TONES = { maj9: [0, 4, 7, 9], m9: [0, 3, 7, 10], m11: [0, 3, 7, 10], 13: [0, 4, 7, 10], 9: [0, 4, 7, 10], sus: [0, 5, 7, 10] };
  // 32 bars; a bar holds one chord, or two (the second from beat 3)
  const A1 = ["F maj9", "D m9", "G m9", "C 13", "A m11", "D 9", "G m9", "C sus"];
  const A2 = ["F maj9", "D m9", "G m9", "C 13", "F maj9", "Bb maj9", "G m9|C 13", "F maj9"];
  const B = ["C m9", "F 13", "Bb maj9", "Eb 9", "A m11", "D 9", "G m9", "C 13"];
  const A3 = ["F maj9", "D m9", "G m9", "C 13", "F maj9", "Bb maj9", "G m9|C 13", "F maj9|C 13"];
  const BARS = [...A1, ...A2, ...B, ...A3].map((s) => s.split("|").map((c) => { const [r, q] = c.split(" "); return { pc: PC[r], q }; }));
  // the tune: per bar, [eighth (0-7), note, length in eighths]
  const TUNE = [
    [[1, 72, 1], [2, 74, 1], [3, 76, 5]], [[0, 74, 2], [2, 72, 2], [4, 69, 4]], [[0, 70, 3], [3, 74, 1], [4, 77, 3], [7, 76, 1]], [[0, 74, 6]],
    [[1, 72, 1], [2, 76, 1], [3, 79, 4]], [[0, 78, 2], [2, 76, 2], [4, 72, 4]], [[0, 74, 2], [2, 70, 2], [4, 69, 2], [6, 70, 2]], [[0, 72, 6]],
    [[1, 72, 1], [2, 74, 1], [3, 76, 5]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]], [[0, 70, 2], [2, 74, 2], [4, 81, 3], [7, 79, 1]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
    [[0, 69, 4], [4, 72, 4]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 70, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2]], [[0, 65, 6]],
    [[1, 70, 1], [2, 74, 1], [3, 75, 5]], [[0, 74, 2], [2, 72, 2], [4, 69, 4]], [[0, 72, 3], [3, 74, 1], [4, 77, 4]], [[0, 79, 2], [2, 77, 2], [4, 73, 4]],
    [[0, 72, 3], [3, 76, 1], [4, 79, 4]], [[0, 78, 2], [2, 76, 2], [4, 74, 2], [6, 72, 2]], [[0, 70, 4], [4, 74, 4]], [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 70, 2]],
    [[0, 69, 3], [3, 72, 1], [4, 76, 4]], [[0, 77, 2], [2, 76, 2], [4, 74, 4]], [[0, 70, 2], [2, 74, 2], [4, 81, 3], [7, 79, 1]], [[0, 76, 3], [3, 74, 1], [4, 72, 4]],
    [[0, 77, 4], [4, 76, 4]], [[0, 74, 3], [3, 72, 1], [4, 69, 4]], [[0, 70, 2], [2, 69, 2], [4, 67, 2], [6, 64, 2]], [[0, 65, 5]],
  ];
  const NB = BARS.length, CYCLE = NB * 2 * 4;   // two choruses, in beats

  // a small steady dice, so the made-up parts are the same every time round (the loop stays seamless)
  const dice = (n) => { let x = Math.imul(n + 1, 0x9E3779B1) ^ 0x5bd1e995; x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d); x ^= x >>> 12; return ((x >>> 0) % 10000) / 10000; };
  const chordAt = (bar, beat) => { const b = BARS[bar % NB]; return b[b.length > 1 && beat >= 2 ? 1 : 0]; };
  const bassRoot = (pc) => 36 + pc;   // C2 to B2
  const near = (pc, to) => { let m = pc + 12 * Math.round((to - pc) / 12); while (m < 33) m += 12; while (m > 52) m -= 12; return m; };
  const voicing = (c) => { const n = VOICE[c.q].map((i) => c.pc + i); let s = 0; while (n[0] + s < 52) s += 12; while (n[0] + s > 63) s -= 12; return n.map((m) => m + s); };

  // the bass for one bar of 4 beats: a slow two-feel (beats 1 and 3) or a walk
  function bassBar(bar, chorus, two) {
    const c1 = chordAt(bar, 0), c2 = chordAt(bar, 2), nx = chordAt(bar + 1, 0), seed = bar * 7 + chorus * 131;
    const r1 = bassRoot(c1.pc), T = TONES[c1.q];
    if (two) return [[0, r1, 2], [2, c2 === c1 ? r1 + 7 : near(c2.pc, r1), 2]];
    const out = [[0, r1, 1]];
    let b1 = r1 + (dice(seed) < 0.5 ? T[1] : T[2]);
    let b2 = c2 !== c1 ? near(c2.pc, b1) : (dice(seed + 1) < 0.5 ? r1 + T[2] : r1 + T[3]);
    if (c2 === c1 && b2 === b1) b2 = r1 + T[3];
    const target = near(nx.pc, b2), app = target + (dice(seed + 2) < 0.6 ? -1 : 1);
    out.push([1, b1, 1], [2, b2, 1], [3, app, 1]);
    return out;
  }
  // the electric piano's rhythm for one bar: [eighth, length in eighths, which chord]
  function compBar(bar, chorus) {
    const b = BARS[bar % NB]; if (b.length > 1) return [[0, 4, 0], [4, 4, 1]];
    const d = dice(bar * 3 + chorus * 17), bridge = bar >= 16 && bar < 24;
    if (d < (bridge ? 0.2 : 0.45)) return [[0, 7, 0]];                 // one long chord
    if (d < (bridge ? 0.6 : 0.8)) return [[0, 3, 0], [3, 5, 0]];         // the Charleston: 1, and-of-2
    return [[0, 4, 0], [4, 4, 0]];                                      // two halves
  }
  // the tune for one bar; the second chorus keeps each phrase's opening and makes up its answer
  function tuneBar(bar, chorus) {
    const t = TUNE[bar % NB];
    if (!chorus || bar % 4 < 2) return t;
    const c = chordAt(bar, 0), pool = VOICE[c.q].map((i) => c.pc + i).concat([c.pc + 12]).map((m) => { while (m < 67) m += 12; while (m > 81) m -= 12; return m; }).sort((p, q) => p - q);
    const seed = bar * 11 + 5, n = 2 + Math.floor(dice(seed) * 3), out = [];
    let e = dice(seed + 1) < 0.5 ? 0 : 1, k = Math.floor(dice(seed + 2) * pool.length);
    for (let j = 0; j < n && e < 8; j++) {
      const len = j === n - 1 ? 8 - e : 1 + Math.floor(dice(seed + 3 + j) * 2);
      out.push([e, pool[k], Math.max(1, Math.min(len, 8 - e))]);
      e += len; k = Math.max(0, Math.min(pool.length - 1, k + (dice(seed + 9 + j) < 0.5 ? -1 : 1)));
    }
    return out;
  }

  // ---------- the room colours ----------
  // The Dinosaur Hall's layer: a skull snapping its jaw, the very clack of the Hoodoo Digs win (hoodoo-digs/js/sound.js
  // clack: a hollow wooden tock gliding down, a low one then a high one, with a dusty tick on top).
  //   "A": clack-clack (low, high) on beat 4 and its off-beat, every bar (about every 3.3 s): Jaime's pick
  //   "B": a little chatter, four quick clacks on beat 4, at the end of every 8 bars (about every 27 s)
  const DINO_LAYER = "A";
  const CLACK = 3.5;   // the clack's loudness in the band: measured, a clack is about -47 at its loudest 100 ms, a little under the vibraphone tune (-44)
  const CLACKS = {
    A: () => [[3, 0, 0], [3, SWING, 1]],   // [beat, how far into it, high?]: every bar, "la la la la, clack-clack" (Jaime's pick)
    B: (bar) => bar % 8 === 7 ? [[3, 0, 0], [3, 0.25, 1], [3, 0.5, 0], [3, 0.75, 1]] : [],
  };
  const ROOM = {
    hall: { lead: "vibes", echo: 0.16, cut: 5200, trem: 4.6 },
    aquarium: { lead: "glass", echo: 0.24, cut: 4200, trem: 2.8 },
    cafe: { lead: "ep", echo: 0.12, cut: 5600, trem: 4.6 },
    bugzoo: { lead: "marimba", echo: 0.13, cut: 5200, trem: 4.6 },
    dinohall: { lead: "vibes", echo: 0.16, cut: 5200, trem: 4.6, clack: true },
  };

  // ---------- the band: everything it plays goes into `out` ----------
  function Band(ctx, out, roomId) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    let room = ROOM[roomId] || ROOM.hall;
    // mix -> warm low-pass -> out, with an echo send for a little gallery air
    const mix = gainNode(1), warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = room.cut; warm.Q.value = 0.5;
    mix.connect(warm).connect(out);
    const send = gainNode(room.echo), dl = ctx.createDelay(1), fb = gainNode(0.3), dark = ctx.createBiquadFilter();
    dl.delayTime.value = BEAT * 0.75; dark.type = "lowpass"; dark.frequency.value = 2000;
    mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    // a slow shimmer (vibraphone motor / electric piano tremolo) on its own bus
    const shimmer = (rate, depth) => { const bus = gainNode(1 - depth), lfo = ctx.createOscillator(), amt = gainNode(depth); lfo.frequency.value = rate; lfo.connect(amt).connect(bus.gain); lfo.start(); bus.connect(mix); return { bus, lfo }; };
    const ep = shimmer(4.2, 0.12), vib = shimmer(room.trem, 0.28);
    const bassF = ctx.createBiquadFilter(); bassF.type = "lowpass"; bassF.frequency.value = 900; bassF.connect(mix);
    const brush = ctx.createBiquadFilter(); brush.type = "bandpass"; brush.frequency.value = 3800; brush.Q.value = 0.6; brush.connect(mix);
    let noise = null;
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };

    // a warm electric piano note: a soft FM tine that mellows as it rings
    function epNote(m, t, dur, vol, bright, to) {
      const f = hz(m), g = ctx.createGain(), mg = ctx.createGain(), end = t + dur + 0.5;
      env(g, t, vol, 0.006, dur + 0.5); g.connect(to || ep.bus);
      const car = osc("sine", f, t, end, g), mod = osc("sine", f, t, end, mg); mg.connect(car.frequency);
      mg.gain.setValueAtTime(f * (bright || 1.6), t); mg.gain.exponentialRampToValueAtTime(f * 0.2, t + 0.7);
    }
    function bassNote(m, t, dur) {
      const f = hz(m), g = ctx.createGain(), h = ctx.createGain(), end = t + dur;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.09, t + 0.22); g.gain.exponentialRampToValueAtTime(0.0001, end);
      g.connect(bassF); osc("triangle", f, t, end, g);
      env(h, t, 0.05, 0.015, dur * 0.7); h.connect(bassF); osc("sine", f * 2, t, end, h);   // a little octave so phones can hear it
    }
    function leadNote(m, t, dur) {
      const f = hz(m), kind = room.lead;
      if (kind === "ep") { epNote(m, t, dur, 0.075, 2.4, ep.bus); return; }
      if (kind === "marimba") {
        const g = ctx.createGain(), k = ctx.createGain(); env(g, t, 0.1, 0.004, 0.75); g.connect(mix); osc("sine", f, t, t + 0.8, g);
        env(k, t, 0.03, 0.002, 0.09); k.connect(mix); osc("sine", f * 3.93, t, t + 0.12, k);
        return;
      }
      const ring = Math.max(1.4, dur + 1), g = ctx.createGain(), k = ctx.createGain(); env(g, t, 0.085, 0.004, ring); g.connect(vib.bus); osc("sine", f, t, t + ring, g);
      env(k, t, 0.02, 0.003, 0.25); k.connect(vib.bus); osc("sine", f * 4, t, t + 0.3, k);
      if (kind === "glass") { const s = ctx.createGain(); env(s, t, 0.014, 0.02, ring * 0.8); s.connect(vib.bus); osc("sine", f * 2, t, t + ring, s); }
    }
    function brushHit(t, vol, len, tap, bp, to) {
      if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 1; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
      const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = noise; src.loopStart = 0; src.loop = true;
      if (bp) { bp.type = "bandpass"; bp.frequency.value = 2200; bp.Q.value = 1; bp.connect(to); }
      env(g, t, vol, tap ? (bp ? 0.004 : 0.003) : 0.07, len); src.connect(g).connect(bp || brush); src.start(t, (t * 0.37) % 0.9); src.stop(t + len + 0.05);
    }
    // the skull's jaw: the Sound Lab recipe of the dig's clack, played here on the band's own clock
    function clack(t, hi, layer) {
      const f = hi ? 980 : 820, to = hi ? 760 : 640, dur = 0.045, v = 0.09 * CLACK, o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
      lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(layer); o.start(t); o.stop(t + dur + 0.05);
      brushHit(t, 0.03 * CLACK, 0.025, true, ctx.createBiquadFilter(), layer);   // the dusty tick (band-passed at 2200)
    }
    const clackBus = gainNode(1); clackBus.connect(mix);
    // a skeleton dancing in the hall clacks its own jaw: the room's clack layer rests from t for len seconds, then
    // fades back in (so the two never pile up)
    function duck(t, len) { const g = clackBus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.04); g.setTargetAtTime(1, t + len, 0.3); }

    const at = (barT, e) => barT + Math.floor(e / 2) * BEAT + (e % 2 ? BEAT * SWING : 0);
    // play one beat (beat 0 .. CYCLE-1), starting at time t
    function beat(n, t) {
      const bar = Math.floor(n / 4) % NB, chorus = Math.floor(n / (NB * 4)) % 2, b = n % 4, barT = t - b * BEAT;
      const two = chorus === 0 && bar < 8, mine = (e) => e >= b * 2 && e < b * 2 + 2;
      bassBar(bar, chorus, two).forEach(([q, m, len]) => { if (q === b) bassNote(m, t, len * BEAT * 0.92); });
      compBar(bar, chorus).forEach(([e, len, w]) => { if (!mine(e)) return;
        const c = BARS[bar][w], st = at(barT, e), soft = e % 2 ? 0.75 : 1;
        voicing(c).forEach((m, k) => epNote(m, st + k * 0.014, len * BEAT / 2 * 0.95, 0.034 * soft));
      });
      tuneBar(bar, chorus).forEach(([e, m, len]) => { if (mine(e)) leadNote(m, at(barT, e), len * BEAT / 2); });
      // brushes: a slow swish on every beat and the lightest tap on 2 and 4, quieter still in the two-feel
      const hush = two ? 0.6 : 1;
      brushHit(t, 0.03 * hush, BEAT * 0.9, false);
      if (b % 2) brushHit(t, 0.035 * hush, 0.06, true);
      if (b === 3 && !two) brushHit(at(barT, 7), 0.02, 0.05, true);
      if (room.clack) (CLACKS[DINO_LAYER] || CLACKS.A)(bar).forEach(([q, f, hi]) => { if (q === b) clack(t + f * BEAT, hi, clackBus); });
    }
    function setRoom(id, t) {
      const r = ROOM[id] || ROOM.hall; if (r === room) return; room = r;
      send.gain.setTargetAtTime(r.echo, t, 0.5); warm.frequency.setTargetAtTime(r.cut, t, 0.5); vib.lfo.frequency.setTargetAtTime(r.trem, t, 0.5);
    }
    function close() { try { ep.lfo.stop(); vib.lfo.stop(); mix.disconnect(); } catch (e) { /* gone */ } }
    return { beat, setRoom, close, duck };
  }

  // ================= the Jazz Lounge's house band (museum.html#lounge) =================
  // A real little band, louder and fuller than the gallery's: a plucked double bass up front (Jaime's favourite jazz
  // sound: a bright pluck with its overtones, so a phone speaker carries it), alto sax and trumpet, a piano comping
  // (a nylon guitar in the bossa nova) and the drums: ride cymbal and hi-hat, brushes in the ballad, rim-click and
  // shaker in the bossa. Four tunes, each a 16-bar song played four times round: the sax has the tune, then the
  // trumpet, then the two of them trade made-up lines (the ballad: the piano), then both horns together in harmony.
  // A solo (MUSEUM_MUSIC.solo(who)) brings one player forward for a few bars from the next beat: the sax or the trumpet
  // makes up a busy line; Lion walks a louder bass with pickups; Leelee runs up and down the keys; Pepper takes a drum
  // break while the band stops on the ones. The tune picked stays picked (cozy.museum.tune).
  const LQ = {
    maj7: { v: [4, 7, 11, 14], t: [0, 4, 7, 11], s: [0, 2, 4, 5, 7, 9, 11] },
    6: { v: [4, 7, 9, 14], t: [0, 4, 7, 9], s: [0, 2, 4, 5, 7, 9, 11] },
    7: { v: [4, 10, 14, 21], t: [0, 4, 7, 10], s: [0, 2, 4, 5, 7, 9, 10] },
    m7: { v: [3, 7, 10, 14], t: [0, 3, 7, 10], s: [0, 2, 3, 5, 7, 9, 10] },
    m6: { v: [3, 7, 9, 14], t: [0, 3, 7, 9], s: [0, 2, 3, 5, 7, 9, 11] },
    dim7: { v: [3, 6, 9, 12], t: [0, 3, 6, 9], s: [0, 2, 3, 5, 6, 8, 9, 11] },
  };
  const chords = (list) => list.map((s) => s.split("|").map((c) => { const [r, q] = c.split(" "); return { pc: PC[r], q: LQ[q] }; }));
  // each tune: per bar the chords, and the tune itself as [eighth (0-7), note, length in eighths]
  const TUNES = [
    { name: "Teacup Swing", bpm: 132, feel: "swing",
      bars: chords(["F 6", "D 7", "G m7", "C 7", "F 6", "D 7", "G m7|C 7", "F 6", "Bb 6", "B dim7", "F 6", "D 7", "G m7", "C 7", "F 6|D 7", "G m7|C 7"]),
      head: [[[0, 72, 1], [1, 74, 1], [2, 72, 2], [4, 69, 3]], [[0, 66, 1], [1, 69, 1], [2, 72, 3], [5, 74, 3]], [[0, 70, 2], [2, 74, 2], [4, 77, 4]], [[0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 70, 2]],
        [[0, 69, 4], [5, 72, 1], [6, 74, 1], [7, 77, 1]], [[0, 78, 3], [3, 77, 1], [4, 74, 2], [6, 72, 2]], [[0, 70, 2], [2, 74, 2], [4, 76, 2], [6, 79, 2]], [[0, 77, 6]],
        [[0, 74, 2], [2, 77, 2], [4, 79, 3], [7, 77, 1]], [[0, 74, 2], [2, 77, 2], [4, 80, 4]], [[0, 81, 3], [3, 79, 1], [4, 77, 2], [6, 74, 2]], [[0, 78, 4], [4, 74, 2], [6, 72, 2]],
        [[1, 70, 1], [2, 74, 1], [3, 77, 1], [4, 79, 4]], [[0, 76, 2], [2, 72, 2], [4, 70, 2], [6, 67, 2]], [[0, 69, 3], [3, 72, 1], [4, 66, 4]], [[0, 67, 2], [2, 70, 2], [4, 72, 4]]] },
    { name: "Lemon Breeze Bossa", bpm: 128, feel: "bossa",
      bars: chords(["C maj7", "C maj7", "D 7", "D 7", "D m7", "G 7", "E m7|A 7", "D m7|G 7", "C maj7", "A m7", "F maj7", "F m6", "E m7", "A 7", "D m7|G 7", "C maj7"]),
      head: [[[0, 79, 3], [3, 76, 1], [4, 76, 2], [6, 74, 2]], [[0, 79, 3], [3, 76, 3], [6, 74, 1], [7, 76, 1]], [[0, 78, 3], [3, 76, 1], [4, 78, 2], [6, 81, 2]], [[0, 78, 6]],
        [[0, 77, 3], [3, 74, 1], [4, 74, 2], [6, 72, 2]], [[0, 77, 3], [3, 74, 3], [6, 71, 2]], [[0, 76, 3], [3, 74, 1], [4, 73, 4]], [[0, 74, 2], [2, 72, 2], [4, 71, 4]],
        [[0, 72, 3], [3, 76, 3], [6, 79, 2]], [[0, 81, 3], [3, 79, 1], [4, 76, 4]], [[0, 77, 3], [3, 76, 1], [4, 72, 2], [6, 69, 2]], [[0, 68, 6]],
        [[0, 71, 3], [3, 74, 3], [6, 79, 2]], [[0, 79, 3], [3, 76, 1], [4, 73, 4]], [[0, 74, 3], [3, 77, 1], [4, 71, 4]], [[0, 72, 6]]] },
    { name: "Moonlit Marmalade", bpm: 76, feel: "ballad",
      bars: chords(["Eb maj7", "C m7", "F m7", "Bb 7", "G m7", "C 7", "F m7", "Bb 7", "Ab maj7", "Ab m6", "G m7", "C 7", "F m7", "Bb 7", "Eb maj7|C 7", "F m7|Bb 7"]),
      head: [[[0, 70, 3], [3, 74, 1], [4, 75, 4]], [[0, 74, 2], [2, 72, 2], [4, 67, 4]], [[0, 68, 3], [3, 72, 1], [4, 75, 4]], [[0, 74, 6]],
        [[0, 70, 3], [3, 74, 1], [4, 77, 4]], [[0, 76, 2], [2, 74, 2], [4, 72, 4]], [[0, 72, 3], [3, 68, 1], [4, 65, 4]], [[0, 67, 2], [2, 68, 2], [4, 70, 4]],
        [[0, 72, 3], [3, 75, 1], [4, 79, 4]], [[0, 77, 3], [3, 75, 1], [4, 71, 4]], [[0, 70, 6]], [[0, 70, 2], [2, 72, 2], [4, 76, 4]],
        [[0, 77, 3], [3, 75, 1], [4, 72, 4]], [[0, 74, 2], [2, 72, 2], [4, 68, 4]], [[0, 67, 4], [4, 70, 4]], [[0, 68, 2], [2, 72, 2], [4, 74, 4]]] },
    { name: "Biscuit Bounce", bpm: 152, feel: "swing", riffs: true,
      bars: chords(["Bb 6|G 7", "C m7|F 7", "D m7|G 7", "C m7|F 7", "F m7|Bb 7", "Eb 6|Eb m6", "D m7|G 7", "C m7|F 7", "D 7", "D 7", "G 7", "G 7", "C 7", "C 7", "F 7", "F 7"]),
      head: [[[0, 70, 1], [1, 74, 1], [2, 77, 2], [4, 79, 1], [5, 77, 3]], [[0, 75, 2], [2, 72, 1], [3, 69, 3], [6, 70, 2]], [[0, 70, 1], [1, 74, 1], [2, 77, 2], [4, 79, 1], [5, 82, 3]], [[0, 79, 2], [2, 75, 2], [4, 72, 4]],
        [[0, 68, 1], [1, 72, 1], [2, 75, 2], [4, 74, 2], [6, 72, 2]], [[0, 70, 2], [2, 72, 2], [4, 66, 4]], [[0, 69, 2], [2, 72, 2], [4, 71, 2], [6, 74, 2]], [[0, 70, 6]],
        [[0, 78, 3], [3, 81, 1], [4, 78, 4]], [[0, 74, 2], [2, 72, 2], [4, 69, 4]], [[0, 71, 3], [3, 74, 1], [4, 71, 4]], [[0, 77, 2], [2, 74, 2], [4, 71, 4]],
        [[0, 76, 3], [3, 79, 1], [4, 76, 4]], [[0, 72, 2], [2, 70, 2], [4, 67, 4]], [[0, 69, 2], [2, 72, 2], [4, 75, 2], [6, 77, 2]], [[0, 76, 2], [2, 75, 2], [4, 74, 2], [6, 72, 2]]] },
  ];
  const TKEY = "cozy.museum.tune";
  const savedTune = () => { try { const v = parseInt(localStorage.getItem(TKEY), 10); return v >= 0 && v < TUNES.length ? v : 0; } catch (e) { return 0; } };
  const pcOf = (m, root) => ((m - root) % 12 + 12) % 12;
  // the note nearest `to` in [lo, hi] whose step above `root` is in `set` (not `not`)
  const nearestIn = (root, set, to, lo, hi, not) => { let best = null, bd = 1e9; for (let m = lo; m <= hi; m++) { if (m === not || set.indexOf(pcOf(m, root)) < 0) continue; const d = Math.abs(m - to); if (d < bd) { bd = d; best = m; } } return best === null ? Math.max(lo, Math.min(hi, to)) : best; };

  function Lounge(ctx, out) {
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const gainNode = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const pan = (p) => { if (!ctx.createStereoPanner) return gainNode(1); const s = ctx.createStereoPanner(); s.pan.value = p; return s; };
    // mix -> warm low-pass -> out, with a short room echo
    const mix = gainNode(1), warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 7000; warm.Q.value = 0.5; mix.connect(warm).connect(out);
    const send = gainNode(0.13), dl = ctx.createDelay(1), fb = gainNode(0.25), dark = ctx.createBiquadFilter(); dl.delayTime.value = 0.19; dark.type = "lowpass"; dark.frequency.value = 2400;
    mix.connect(send).connect(dl).connect(dark).connect(fb).connect(dl); dark.connect(warm);
    const busBass = pan(0), busPiano = pan(-0.18), busSax = pan(-0.3), busTpt = pan(0.32), busDrums = pan(0.12);
    [busBass, busPiano, busSax, busTpt, busDrums].forEach((b) => b.connect(mix));
    let noise = null;
    const noiseBuf = () => { if (!noise) { const n = ctx.sampleRate; noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } } return noise; };
    const osc = (type, f, t, end, to) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(to); o.start(t); o.stop(end + 0.05); return o; };
    const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
    const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q !== undefined) b.Q.value = q; return b; };
    const hiss = (t, len, to, off) => { const s = ctx.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; s.connect(to); s.start(t, off === undefined ? (t * 0.37) % 0.9 : off); s.stop(t + len + 0.05); return s; };

    // ---- the instruments ----
    // the double bass: a plucked string, bright at the pluck and warming as it rings, with its fundamental under it
    function bassNote(m, t, dur, v) {
      const f = hz(m), end = t + dur + 0.14, g = ctx.createGain(), lp = filt("lowpass", 1600, 1.4), sub = gainNode(0.7), oct = gainNode(0.35);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.007); g.gain.exponentialRampToValueAtTime(v * 0.45, t + 0.15);
      g.gain.exponentialRampToValueAtTime(v * 0.28, t + Math.max(0.16, dur)); g.gain.exponentialRampToValueAtTime(0.0001, end);
      lp.frequency.setValueAtTime(1900, t); lp.frequency.exponentialRampToValueAtTime(650, t + 0.22);
      osc("sawtooth", f, t, end, lp); lp.connect(g); osc("sine", f, t, end, sub); sub.connect(g); osc("sine", f * 2, t, end, oct); oct.connect(g); g.connect(busBass);   // (the octave: so a phone's little speaker carries it)
      const th = ctx.createGain(), c = filt("bandpass", 1100, 1.5); env(th, t, v * 0.35, 0.002, 0.05); hiss(t, 0.06, c); c.connect(th).connect(busBass);   // the finger's click
    }
    // sax and trumpet: a reedy or brassy buzz with a little scoop into each note and a late vibrato on the long ones
    function horn(kind, m, t, dur, v) {
      const f = hz(m), sx = kind === "sax", end = t + dur + 0.09, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(f * (sx ? 0.965 : 0.985), t); o.frequency.exponentialRampToValueAtTime(f, t + (sx ? 0.06 : 0.04));
      if (dur > 0.32) { const lfo = ctx.createOscillator(), dep = ctx.createGain(); lfo.frequency.value = sx ? 5.2 : 5.6; dep.gain.setValueAtTime(0, t); dep.gain.linearRampToValueAtTime(0, t + 0.2); dep.gain.linearRampToValueAtTime(f * (sx ? 0.008 : 0.006), t + 0.45); lfo.connect(dep).connect(o.frequency); lfo.start(t); lfo.stop(end + 0.05); }
      const lp = filt("lowpass", sx ? 2000 : 2400, sx ? 0.9 : 1.3), body = filt("peaking", sx ? 950 : 1300, 1); body.gain.value = sx ? 6 : 4;
      if (!sx) { lp.frequency.setValueAtTime(700, t); lp.frequency.exponentialRampToValueAtTime(3000, t + 0.045); lp.frequency.exponentialRampToValueAtTime(2200, t + 0.3); }
      const hp = filt("highpass", sx ? 180 : 260);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (sx ? 0.04 : 0.025)); g.gain.setValueAtTime(v * 0.88, t + Math.max(0.05, dur * 0.6)); g.gain.exponentialRampToValueAtTime(v * 0.7, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(hp).connect(body).connect(lp).connect(g).connect(sx ? busSax : busTpt); o.start(t); o.stop(end + 0.05);
      if (sx) { const b = ctx.createGain(), bp = filt("bandpass", 2600, 1.4); env(b, t, v * 0.18, 0.02, 0.12); hiss(t, 0.13, bp); bp.connect(b).connect(busSax); }   // a breath
    }
    // the piano: a few ringing partials, bright first and mellowing
    function pianoNote(m, t, dur, v) {
      const f = hz(m), ring = Math.min(2.4, dur + 0.35);
      [[1, 1], [2, 0.42], [3, 0.16], [4, 0.07]].forEach(([k, a]) => { const g = ctx.createGain(), len = Math.min(ring, 1.8 / k + 0.15);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * a, t + 0.004); g.gain.exponentialRampToValueAtTime(v * a * 0.3, t + len * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
        osc(k === 1 ? "triangle" : "sine", f * k * (k > 1 ? 1.0015 : 1), t, t + len, g); g.connect(busPiano); });
    }
    // the bossa's nylon guitar: a soft pluck that rounds off quickly
    function guitarNote(m, t, dur, v) {
      const f = hz(m), end = t + dur + 0.35, g = ctx.createGain(), lp = filt("lowpass", 2600, 0.8);
      lp.frequency.setValueAtTime(2800, t); lp.frequency.exponentialRampToValueAtTime(900, t + 0.25);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(v * 0.35, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, end);
      osc("triangle", f, t, end, lp); const h = gainNode(0.25); osc("sawtooth", f, t, end, h); h.connect(lp); lp.connect(g).connect(busPiano);
    }
    // the drums
    const metal = [2047, 2963, 3891, 5340];
    function ride(t, v) {
      const g = ctx.createGain(), bp = filt("bandpass", 7200, 0.6), hp = filt("highpass", 3800);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(v * 0.25, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      metal.forEach((f) => osc("square", f, t, t + 0.9, bp)); bp.connect(hp).connect(g).connect(busDrums);
      const n = ctx.createGain(), nh = filt("highpass", 8000); env(n, t, v * 0.6, 0.001, 0.12); hiss(t, 0.13, nh); nh.connect(n).connect(busDrums);
    }
    function crash(t, v) { const g = ctx.createGain(), hp = filt("highpass", 4500); env(g, t, v, 0.003, 1.6); hiss(t, 1.7, hp); hp.connect(g).connect(busDrums); ride(t, v * 0.6); }
    function hat(t, v, len = 0.045) { const g = ctx.createGain(), hp = filt("highpass", 7500); env(g, t, v, 0.002, len); hiss(t, len + 0.02, hp); hp.connect(g).connect(busDrums); }
    function kick(t, v) { const g = ctx.createGain(), o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12); env(g, t, v, 0.004, 0.28); o.connect(g).connect(busDrums); o.start(t); o.stop(t + 0.32); }
    function snare(t, v) {
      const g = ctx.createGain(), bp = filt("bandpass", 2000, 0.7); env(g, t, v, 0.002, 0.17); hiss(t, 0.18, bp); bp.connect(g).connect(busDrums);
      const tg = ctx.createGain(), o = ctx.createOscillator(); o.type = "triangle"; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(160, t + 0.07); env(tg, t, v * 0.8, 0.002, 0.09); o.connect(tg).connect(busDrums); o.start(t); o.stop(t + 0.12);
    }
    function tom(t, v, f) { const g = ctx.createGain(), o = ctx.createOscillator(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.72, t + 0.25); env(g, t, v, 0.003, 0.32); o.connect(g).connect(busDrums); o.start(t); o.stop(t + 0.36); }
    function rim(t, v) { const g = ctx.createGain(), bp = filt("bandpass", 1750, 4); env(g, t, v, 0.001, 0.04); osc("square", 1750, t, t + 0.05, bp); const nb = filt("bandpass", 3000, 1); hiss(t, 0.03, nb); nb.connect(bp); bp.connect(g).connect(busDrums); }
    function shaker(t, v) { const g = ctx.createGain(), bp = filt("bandpass", 6000, 1.2); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); hiss(t, 0.1, bp); bp.connect(g).connect(busDrums); }
    function brush(t, v, len, tap) { const g = ctx.createGain(), bp = filt("bandpass", 3800, 0.6); env(g, t, v, tap ? 0.003 : 0.07, len); hiss(t, len, bp); bp.connect(g).connect(busDrums); }

    // ---- the song ----
    let ti = savedTune(), want = ti, n = 0, abs = 0, solo = null, was = null, cache = null;
    const st = { sax: { last: 72, dir: 1 }, tpt: { last: 76, dir: -1 }, piano: { last: 79, dir: 1 }, bass: 41 };
    const tune = () => TUNES[ti];
    const NBAR = () => tune().bars.length;
    const chordAt = (bar, e) => { const b = tune().bars[bar % NBAR()]; return b[b.length > 1 && e >= 4 ? 1 : 0]; };
    const swing = () => ({ swing: 0.64, ballad: 0.6, bossa: 0.5 })[tune().feel];
    // a voicing for the comping hand, its lowest note between E3 and Eb4
    const voicing = (c) => { const v = c.q.v.map((i) => c.pc + i); let s = 0; while (v[0] + s < 52) s += 12; while (v[0] + s > 63) s -= 12; return v.map((m) => m + s); };
    // a harmony note under a tune note: the nearest chord tone 3 to 9 steps below
    const under = (m, c) => { for (let d = 3; d <= 9; d++) if (c.q.t.indexOf(pcOf(m - d, c.pc)) >= 0) return m - d; return m - 5; };
    // a made-up line for one bar: chord tones on the beats, scale steps between, walking up and down its range
    function line(bar, who, lo, hi, busy, seed) {
      const pats = busy ? [[0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 3, 4, 5, 6], [1, 2, 3, 4, 6, 7], [0, 1, 2, 4, 5, 6, 7], [0, 3, 4, 5, 6, 7]]
        : [[0, 2, 3, 4], [1, 2, 3, 5], [0, 3, 4, 6], [2, 3, 4, 5, 6], [0, 1, 2, 4]];
      const p = pats[Math.floor(dice(seed) * pats.length)], s = st[who], out = [];
      p.forEach((e, j) => {
        const c = chordAt(bar, e), set = e % 2 ? c.q.s : c.q.t;
        if (dice(seed + 7 + j) < 0.18) s.dir = -s.dir;
        let m = nearestIn(c.pc, set, s.last + s.dir * (e % 2 ? 1 : 2), lo, hi, s.last);
        if (m >= hi - 1) s.dir = -1; else if (m <= lo + 1) s.dir = 1;
        const next = j + 1 < p.length ? p[j + 1] : 8, len = j + 1 < p.length ? next - e : Math.min(busy ? 2 : 3, 8 - e);
        out.push([e, m, Math.max(1, len)]); s.last = m;
      });
      return out;
    }
    const rootNear = (pc, to, lo = 31, hi = 47) => nearestIn(pc, [0], to, lo, hi);

    function build(bar, mode, soloBar) {
      const T = tune(), ev = [], bi = bar % NBAR(), chorus = Math.floor(bar / NBAR()) % 4, feel = T.feel;
      const add = (k, e, m, len, v) => ev.push({ k, e, m, len, v });
      const c0 = chordAt(bar, 0), c1 = chordAt(bar, 4), split = c0 !== c1, nx = chordAt(bar + 1, 0), seed = bar * 31 + ti * 977 + abs;
      const lead = mode === "lion", hornsOut = mode === "lion" || mode === "leelee" || mode === "pepper";
      // --- the double bass ---
      if (mode === "pepper") add("bass", 0, rootNear(c0.pc, st.bass), 2, 1.1);
      else if (feel === "bossa") {
        const r0 = rootNear(c0.pc, 38, 33, 44), r1 = rootNear(c1.pc, 38, 33, 44), f0 = r0 + 7 > 50 ? r0 - 5 : r0 + 7, f1 = r1 + 7 > 50 ? r1 - 5 : r1 + 7;
        if (split) [[0, r0, 3], [3, f0, 1], [4, r1, 3], [7, f1, 1]].forEach(([e, m, l]) => add("bass", e, m, l, lead ? 1.5 : 0.95));
        else [[0, r0, 3], [3, f0, 1], [4, f0, 3], [7, r0, 1]].forEach(([e, m, l]) => add("bass", e, m, l, lead ? 1.5 : 0.95));
        if (lead) { add("bass", 2, r0 + 12, 1, 1.2); add("bass", 6, f0 + 12 > 55 ? f0 : f0 + 12, 1, 1.2); }
      } else if (feel === "ballad" && (chorus === 0 || chorus === 3) && !lead) {
        const r0 = rootNear(c0.pc, st.bass), r1 = split ? rootNear(c1.pc, r0) : (r0 + 7 > 47 ? r0 - 5 : r0 + 7); st.bass = r0;
        add("bass", 0, r0, 4, 1); add("bass", 4, r1, 4, 0.9);
      } else {   // walking quarters
        const hi = lead ? 55 : 47; let last = st.bass;
        for (let j = 0; j < 4; j++) {
          const c = chordAt(bar, j * 2), change = j === 0 || (split && j === 2), ahead = split && j === 1 ? c1 : j === 3 ? nx : null;
          let m;
          if (change) m = rootNear(c.pc, last, 31, hi);
          else if (ahead) { const tgt = rootNear(ahead.pc, last, 31, hi); m = dice(seed + j) < 0.6 ? tgt + (dice(seed + j + 9) < 0.5 ? -1 : 1) : nearestIn(c.pc, c.q.t, tgt + 3, 31, hi, last); }
          else m = nearestIn(c.pc, c.q.t, last + (dice(seed + j + 3) < 0.5 ? 3 : -3), 31, hi, last);
          if (lead && j === 2 && dice(seed + 40) < 0.35 && m + 12 <= 58) m += 12;   // Lion leaps up the neck now and then
          add("bass", j * 2, m, lead ? 1.6 : 1.8, lead ? 1.55 : 1);
          if (lead && (j === 1 || j === 3) && dice(seed + 20 + j) < 0.7) { const tgt = j === 3 ? rootNear(nx.pc, m, 31, hi) : m; add("bass", j * 2 + 1, tgt + (m > tgt ? 1 : -1) * (dice(seed + j) < 0.5 ? 1 : 2), 1, 1.15); }
          last = m;
        }
        st.bass = last;
      }
      // --- the comping: piano (the bossa: guitar) ---
      const cv = mode === "luigi" || mode === "snowpig" ? 0.75 : 1;
      if (mode === "pepper") add("chord", 0, c0, 2, 0.9);
      else if (mode === "lion") { if (bar % 2 === 0) add("chord", 0, c0, 3, 0.55); }
      else if (mode === "leelee") { add("chord", 0, c0, 3, 0.7); if (split) add("chord", 4, c1, 3, 0.7); }
      else if (feel === "bossa") ((split ? [[0, 2], [3, 1], [4, 2], [6, 2]] : bar % 2 ? [[2, 2], [5, 3]] : [[0, 2], [3, 2], [6, 2]])).forEach(([e, l]) => add("chord", e, chordAt(bar, e), l, cv));
      else if (feel === "ballad") { add("chord", 0, c0, split ? 4 : 8, cv); if (split) add("chord", 4, c1, 4, cv); }
      else {
        const d = dice(seed + 5), pat = split ? [[0, 2], [4, 2]] : d < 0.3 ? [[0, 1], [3, 2]] : d < 0.55 ? [[3, 2], [6, 1]] : d < 0.75 ? [[2, 1], [5, 2]] : d < 0.9 ? [[0, 2], [5, 1]] : [[0, 6]];
        pat.forEach(([e, l]) => add("chord", e, chordAt(bar, e), l, cv));
      }
      // --- the horns, and the piano's own lines ---
      const head = T.head[bi], half = bi < NBAR() / 2;
      if (mode === "luigi") line(bar, "sax", 62, 84, true, seed).forEach(([e, m, l]) => add("sax", e, m, l, 1.15));
      else if (mode === "snowpig") line(bar, "tpt", 65, 86, true, seed).forEach(([e, m, l]) => add("tpt", e, m, l, 1.15));
      else if (mode === "leelee") {   // runs up the keys one bar, down the next
        const up = soloBar % 2 === 0, s = st.piano; let m = nearestIn(c0.pc, c0.q.t, up ? 67 : 91, 64, 94);
        for (let e = 0; e < 8; e++) { const c = chordAt(bar, e); add("piano", e, m, 1, e % 2 ? 0.8 : 1);
          let k = m; do { k += up ? 1 : -1; } while (c.q.s.indexOf(pcOf(k, c.pc)) < 0 && Math.abs(k - m) < 4); m = Math.max(60, Math.min(96, k)); }
        s.last = m;
      } else if (!hornsOut) {
        const both = chorus === 3 || (T.riffs && chorus === 0);
        if (both) head.forEach(([e, m, l]) => { add("tpt", e, m, l, 0.85); add("sax", e, under(m, chordAt(bar, e)), l, 0.7); });
        else if (chorus === 0) head.forEach(([e, m, l]) => add("sax", e, m, l, 1));
        else if (chorus === 1) { head.forEach(([e, m, l]) => add("tpt", e, m, l, T.feel === "bossa" ? 0.8 : 0.95));
          if (feel === "swing" && bi % 2 === 0) add("sax", 0, nearestIn(c0.pc, [c0.q.t[1], c0.q.t[3]], 64, 60, 70), 6, 0.45); }   // a soft background tone
        else if (feel === "ballad") line(bar, "piano", 67, 88, false, seed).forEach(([e, m, l]) => add("piano", e, m, l, 0.9));
        else line(bar, half ? "sax" : "tpt", half ? 62 : 66, half ? 82 : 84, false, seed).forEach(([e, m, l]) => add(half ? "sax" : "tpt", e, m, l, 0.95));
      }
      // --- the drums ---
      if (mode === "pepper") {
        const P = [[["kick", 0], ["snare", 2], ["snare", 3], ["kick", 4], ["snare", 6], ["snare", 7]],
          [["kick", 0], ["snare", 1], ["snare", 2], ["snareA", 4], ["tomH", 5], ["tomH", 6], ["tomL", 7]],
          [["kick", 0], ["ride", 0], ["snare", 1], ["ride", 2], ["snare", 3], ["kick", 4], ["ride", 4], ["snare", 5], ["snareA", 6], ["snare", 7]],
          [["snareA", 0], ["snare", 1], ["snare", 2], ["snare", 3], ["tomH", 4], ["tomH", 5], ["tomL", 6], ["tomL", 7]]][soloBar % 4];
        P.forEach(([k, e]) => add(k, e, 0, 0, 1));
      } else if (feel === "swing") {
        const q = mode === "lion" || mode === "leelee" ? 0.6 : 1;
        [0, 2, 3, 4, 6, 7].forEach((e) => { if (e === 3 || e === 7 || dice(seed + e) < 0.92) add("ride", e, 0, 0, (e === 2 || e === 6 ? 1.15 : e % 2 ? 0.7 : 1) * q); });
        add("hat", 2, 0, 0, q); add("hat", 6, 0, 0, q);
        if (mode !== "lion") [0, 2, 4, 6].forEach((e) => add("kick", e, 0, 0, 0.5 * q));
        if (bi % 4 === 3 && mode === null) add("snare", 7, 0, 0, 0.45);   // a little kick-up into the next phrase
      } else if (feel === "ballad") {
        [0, 2, 4, 6].forEach((e) => add("brush", e, 0, 0, mode === "lion" ? 0.7 : 1)); add("tap", 2, 0, 0, 1); add("tap", 6, 0, 0, 1); add("tap", 7, 0, 0, 0.6);
      } else {   // the bossa: a rim-click on the clave, the shaker on every eighth, a soft kick with the bass
        (bar % 2 ? [2, 5] : [0, 3, 6]).forEach((e) => add("rim", e, 0, 0, 1));
        for (let e = 0; e < 8; e++) add("shk", e, 0, 0, e % 2 ? 1 : 0.65);
        [[0, 1], [3, 0.5], [4, 1], [7, 0.5]].forEach(([e, v]) => add("kick", e, 0, 0, v * (mode === "lion" ? 0.6 : 1)));
      }
      return ev;
    }
    function sound(x, t, B) {
      const E = B / 2, len = x.len * E, v = x.v;
      switch (x.k) {
        case "bass": bassNote(x.m, t, len * 0.95, 0.22 * v); break;
        case "sax": horn("sax", x.m, t, len * 0.93, 0.07 * v); break;
        case "tpt": horn("tpt", x.m, t, len * 0.9, 0.055 * v); break;
        case "piano": pianoNote(x.m, t, len, 0.07 * v); break;
        case "chord": voicing(x.m).forEach((m, i) => tune().feel === "bossa" ? guitarNote(m, t + i * 0.018, len, 0.035 * v) : pianoNote(m, t + i * (tune().feel === "ballad" ? 0.03 : 0.007), len * 0.9, 0.032 * v)); break;
        case "ride": ride(t, 0.016 * v); break;
        case "hat": hat(t, 0.03 * v); break;
        case "kick": kick(t, 0.08 * v); break;
        case "snare": snare(t, 0.06 * v); break;
        case "snareA": snare(t, 0.09 * v); break;
        case "tomH": tom(t, 0.12 * v, 170); break;
        case "tomL": tom(t, 0.13 * v, 115); break;
        case "brush": brush(t, 0.03 * v, B * 0.9, false); break;
        case "tap": brush(t, 0.04 * v, 0.06, true); break;
        case "rim": rim(t, 0.05 * v); break;
        case "shk": shaker(t, 0.016 * v); break;
      }
    }
    // play one beat starting at t; returns how long the beat is
    function play(t) {
      if (want !== ti) { ti = want; n = 0; cache = null; solo = null; }
      const B = 60 / tune().bpm, bar = Math.floor(n / 4), b = n % 4, barT = t - b * B, sw = swing();
      const mode = solo && abs >= solo.from && abs < solo.to ? solo.who : null;
      if (was === "pepper" && mode !== "pepper") { crash(t, 0.06); kick(t, 0.09); }   // the break lands with a crash
      was = mode;
      const soloBar = mode ? Math.floor((abs - solo.from) / 4) : 0, key = `${bar}:${mode}:${soloBar}`;
      if (!cache || cache.key !== key) cache = { key, ev: build(bar, mode, soloBar) };
      cache.ev.forEach((x) => { if (x.e >= b * 2 && x.e < b * 2 + 2) sound(x, barT + Math.floor(x.e / 2) * B + (x.e % 2 ? B * sw : 0), B); });
      n = (n + 1) % (NBAR() * 16); abs++;
      if (solo && abs >= solo.to) solo = null;
      return B;
    }
    return {
      play,
      reset() { n = 0; cache = null; solo = null; was = null; },
      rest() { n -= n % 4; cache = null; solo = null; },
      setTune(i) { want = ((i % TUNES.length) + TUNES.length) % TUNES.length; },
      tune: () => want,
      beatLen: () => 60 / TUNES[want].bpm,
      // a solo from the next beat for a few bars (3 in the slow ballad); returns how many beats
      solo(who) { const B = 60 / TUNES[want].bpm, beats = (B * 4 > 2.5 ? 3 : 4) * 4; solo = { who, from: abs, to: abs + beats }; cache = null; return beats; },
    };
  }

  // the house output chain: a gentle compressor, then a safety limiter (the style guide's outChain)
  function chain(ctx) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    const g = ctx.createGain(); g.gain.value = 0;
    g.connect(comp).connect(lim).connect(ctx.destination);
    return g;
  }

  // ---------- live playback ----------
  let ac = null, band = null, lounge = null, gain = null, timer = null, n = 0, next = 0, roomId = "hall", wanted = false;
  let req = null, reqOut = null, onChange = null;   // the Jazz Jam song playing on request (Requests, below)
  const LEVEL_LOUNGE = 0.05;   // the lounge is the band's own room: fuller and a little louder (still under the house music level)
  const level = () => roomId === "lounge" ? LEVEL_LOUNGE : LEVEL;
  const isOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };
  function ctx() {
    if (!ac || ac.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ac = new AC(); } catch (e) { return null; }
      ac.__born = performance.now(); band = null; gain = null; if (timer) { clearInterval(timer); timer = null; }   // a closed context's band (and its timer) went with it
    }
    return ac;
  }
  function tick() {
    if (!ac || !band) return;
    const now = ac.currentTime;
    if (next < now) next = now + 0.05;   // after a stall, carry on from now rather than rush to catch up
    if (req && roomId === "lounge") { reqTick(now); return; }   // a request is playing: the house band rests
    while (next < now + 0.35) {
      if (roomId === "lounge") next += lounge.play(next);
      else { band.beat(n, next); next += BEAT; n = (n + 1) % CYCLE; }
    }
  }
  // the band only starts once the audio is really running (a context still waiting for a tap has its clock stopped,
  // so a fade begun then would be used up, or stretched, by the time it could be heard)
  // inside a real tap (force) the band is set going at once even while the phone is still waking its speaker: the
  // clock is stopped until then, so the first chord and the fade wait with it and sound the moment audio runs
  function start(force) {
    if (timer || !ac || (ac.state !== "running" && !(force && ac.state === "suspended")) || !isOn() || document.hidden) return;
    if (!band) { gain = chain(ac); band = Band(ac, gain, roomId); lounge = Lounge(ac, gain); }
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(level(), t + 0.25);
    next = t + 0.03; tick(); timer = setInterval(tick, 80);
    reqGo();
  }
  function play(tap) {
    if (!isOn() || document.hidden) return;
    const c = ctx(); if (!c) return;
    if (!c.onstatechange) c.onstatechange = () => { if (c.state === "running" && wanted) start(); };
    if (c.state !== "running") {
      try { const p = c.resume(); if (p && p.then) p.then(() => { if (wanted) start(); }, () => {}); } catch (e) { /* the next tap tries again */ }
    }
    start(tap);
  }
  function hush() {
    if (!timer) return;
    clearInterval(timer); timer = null;
    if (ac && gain) { const t = ac.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(0, t + 0.3); }
    // the band rests where it is, and picks up from the start of that bar next time
    n = n - (n % 4); if (lounge) lounge.rest();
    reqPause();   // a request rests too, and picks up a moment before where it was
  }
  // the first tap or key starts it where the browser needs one; later taps wake it after a phone has put the audio
  // to sleep. Older iPhones also want a sound begun inside the tap itself, so a silent one is.
  let unlocked = false;
  // a context "running" with its clock stopped is silent: between two taps half a second or more apart, its clock
  // should have moved on with the wall clock (the games' house kit marks this as __houseStuck; the arcade has no kit)
  function frozen(c) {
    const now = performance.now(), s = c.__seen; c.__seen = [now, c.currentTime, c.state];
    return !!s && s[2] === "running" && c.state === "running" && now - s[0] > 500 && c.currentTime - s[1] < (now - s[0]) / 4000;
  }
  // Phones can leave audio asleep after the page was away, or "running" but silent, and a resume may never bring it
  // back: then a real tap (not a press) swaps in a fresh context and the music starts again on it. A context made in
  // the last second is only resumed, so one tap's touchend + click don't build two. (2026-12-27)
  let stale = false;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) stale = true; });
  addEventListener("pageshow", (e) => { if (e.persisted) stale = true; });   // back from the browser's page cache
  function renew(e) {
    if (!ac || ac.state === "closed" || (e && e.type === "pointerdown")) return false;
    // (not running after a tap has already tried to wake it; the first tap only resumes one made as the page opened)
    const stuck = frozen(ac) || stale || ac.__houseStuck || (ac.state !== "running" && ac.__tapped);
    if (e && e.isTrusted) ac.__tapped = true;
    if (!stuck || performance.now() - (ac.__born || 0) < 1000) return false;
    const old = ac;
    if (timer) { clearInterval(timer); timer = null; }
    reqPause();
    ac = null; band = null; gain = null; lounge = null; unlocked = false; reqOut = null;
    stale = false;
    try { old.onstatechange = null; old.close().catch(() => {}); } catch (x) { /* ignore */ }
    return true;
  }
  const wake = (e) => {
    if (!isOn()) return; wanted = true; renew(e); play(true);
    if (!unlocked && ac) { try { const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0); unlocked = ac.state === "running"; } catch (e) { /* no matter */ } }
  };
  // (a touch only counts as a real tap for audio when the finger lifts, so the lift and the click wake it too)
  ["pointerdown", "pointerup", "touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wake, true));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hush(); return; }
    if (wanted && isOn()) play();   // if the phone wants a tap first, the next tap brings it back
  });

  // back by the Back button (the browser's page cache): a fresh context at once, and the band with it (2026-12-27)
  addEventListener("pageshow", (e) => { if (e.persisted && isOn()) { stale = true; renew(e); wanted = true; play(); } });

  // ---------- Requests: the Jazz Jam songs, in the Jazz Lounge (2026-12-29) ----------
  // Every Jazz Jam song you have played at least once (its save, jazz-jam-v1: played { songId: true }, best { songId:
  // { easy, hard } } stars, perfect { songId: { easy, hard } } gold records; read, never written) can be picked after
  // the Lounge's own four tunes. The band plays the game's real arrangement: JJ_SONGS.build(song) and JJ_MUSIC (loaded
  // by museum.html from ../jazz-jam/js/), lent this page's audio context (JJ_MUSIC.host) and played into the Lounge's
  // own level, at the full groove like the curtain call, with no count-in. New songs in Jazz Jam show up here by
  // themselves. Songs with a `genre` are grouped by it (in the order genres first appear), the rest keep the game's order.
  // At a song's end the band goes back to its own tune, from the top. Leaving the Lounge ends the request; the sound
  // switch, a hidden page or a new audio context pause it, and it picks up a moment before where it was.
  const REQ_LEVEL = 1.3;   // Jazz Jam's band into the Lounge's level: measured (loudest 100 ms, at the full groove), the songs land between -34 and -30, the Lounge's own tunes at about -32 (2026-12-29)
  const JJ = () => (window.JJ_SONGS && window.JJ_MUSIC && !(window.ARCADE_HIDDEN || []).includes("jazz-jam") ? { S: window.JJ_SONGS, M: window.JJ_MUSIC } : null);
  if (window.JJ_MUSIC && window.JJ_MUSIC.host) window.JJ_MUSIC.host(null);   // this page is Jazz Jam's guest: it makes no audio of its own
  function jjSave() { try { const d = JSON.parse(localStorage.getItem("jazz-jam-v1") || "null"); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; } catch (e) { return {}; } }
  const field = (d, k, id) => { const o = d[k] && typeof d[k] === "object" ? d[k][id] : null; return o && typeof o === "object" ? o : {}; };
  // the songs you can request: [{ id, name, stars (0-3, the best of Easy and Hard), gold, genre }]
  function requests() {
    const J = JJ(); if (!J || !Array.isArray(J.S.SONGS)) return [];
    const d = jjSave(), played = d.played && typeof d.played === "object" ? d.played : {};
    const list = J.S.SONGS.filter((s) => s && s.id && played[s.id]).map((s) => {
      const b = field(d, "best", s.id), p = field(d, "perfect", s.id);
      return { id: s.id, name: String(s.name || s.id), stars: Math.max(0, Math.min(3, Math.max(b.easy | 0, b.hard | 0))), gold: !!(p.easy || p.hard), genre: s.genre ? String(s.genre) : "" };
    });
    if (!list.some((r) => r.genre)) return list;
    const order = []; list.forEach((r) => { if (order.indexOf(r.genre) < 0) order.push(r.genre); });
    return list.map((r, i) => [r, i]).sort((a, b) => order.indexOf(a[0].genre) - order.indexOf(b[0].genre) || a[1] - b[1]).map((x) => x[0]);
  }
  function request(id) {
    const J = JJ(); if (!J) return false;
    const song = J.S.SONGS.find((s) => s.id === id); if (!song) return false;
    let plan; try { plan = J.S.build(song); } catch (e) { return false; }
    reqEnd(true);
    // no count-in: the clicks are left out, and the song starts a breath before its first bar
    const listen = Object.assign({}, plan, { events: plan.events.filter((e) => e.k !== "click") });
    req = { id, name: String(song.name || id), plan: listen, from: Math.max(0, plan.count * plan.beat - 0.15), live: false, tries: 0 };
    reqGo();
    return true;
  }
  // start (or carry on) the request on the band's context, once the band is playing in the Lounge
  function reqGo() {
    const J = JJ(), me = req;
    if (!J || !me || me.live || !ac || !gain || !timer || roomId !== "lounge") return;
    if (!reqOut || reqOut.context !== ac) { reqOut = ac.createGain(); reqOut.gain.value = REQ_LEVEL; reqOut.connect(gain); }
    J.M.host(ac, reqOut); J.M.groove(4);
    me.live = true; me.waiting = true;
    J.M.prepare(function go() {
      if (req !== me || !me.live || !timer || roomId !== "lounge") return;
      if (!J.M.start(me.plan, { chart: me.plan.bass, from: me.from, lead: 0.12 })) { if (++me.tries < 4) J.M.prepare(go); else reqEnd(); return; }
      me.waiting = false;
    });
  }
  function reqTick(now) {
    next = Math.max(next, now + 0.05);
    const J = JJ(), me = req; if (!J || !me.live || me.waiting) return;
    const h = J.M.heard(); if (h == null) return;
    me.from = Math.max(me.from, h);
    if (h > me.plan.total) { reqEnd(); next = now + 0.6; }   // a breath, then the band's own tune from the top
  }
  function reqPause() {
    const J = JJ(); if (!req || !req.live) return;
    if (!req.waiting && J) { const h = J.M.heard(); if (h != null) req.from = Math.max(req.from, h); }
    req.from = Math.max(0, req.from - 0.6); req.live = false; req.waiting = false;
    if (J) J.M.stop();
  }
  // the request is over (or replaced): the band goes back to its own tune, from the top
  function reqEnd(quiet) {
    if (!req) return;
    const J = JJ(); req = null; if (J) J.M.stop();
    if (lounge) lounge.reset();
    if (!quiet && onChange) { try { onChange(); } catch (e) { /* the page redraws next time */ } }
  }

  // ---------- the Dinosaur Hall's dance clacks (2026-12-27) ----------
  // A finished skeleton's dance (js/museum.js) snaps its jaw with the very clack of the Hoodoo Digs win (its Sound Lab
  // recipe, as the room's clack layer above: a hollow wooden tock gliding down, low and high in turn, with a dusty
  // tick), but at the museum's own effect loudness, on top of the music (its tap is about -39). Played straight to
  // the speakers, not through the band, so it sounds with the music off too.
  const FX_CLACK = 0.075;
  let tickBuf = null;
  function fxClacks(list) {   // list: [[seconds from now, high?]]; returns stop(), which fades out any still to come
    const c = ctx(); if (!c || c.state !== "running") return () => {};
    const out = c.createGain(); out.gain.value = 1; out.connect(c.destination);
    if (!tickBuf) { const n = Math.round(c.sampleRate * 0.05); tickBuf = c.createBuffer(1, n, c.sampleRate); const d = tickBuf.getChannelData(0); let s = 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
    const now = c.currentTime;
    list.forEach(([at, hi]) => {
      const t = now + Math.max(0, at), f = hi ? 980 : 820, to = hi ? 760 : 640, dur = 0.045;
      const o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
      o.type = "triangle"; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
      lp.type = "lowpass"; lp.frequency.value = 2600; lp.Q.value = 0.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(FX_CLACK, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
      const src = c.createBufferSource(), bp = c.createBiquadFilter(), ng = c.createGain(); src.buffer = tickBuf;
      bp.type = "bandpass"; bp.frequency.value = 2200; bp.Q.value = 1;
      ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(FX_CLACK / 3, t + 0.003); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
      src.connect(bp).connect(ng).connect(out); src.start(t); src.stop(t + 0.05);
    });
    return () => { try { const t = c.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0, t + 0.05); setTimeout(() => out.disconnect(), 200); } catch (e) { /* gone */ } };
  }

  window.MUSEUM_MUSIC = {
    KEY, isOn, ctx,
    setOn(v) {
      try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { /* private mode: just for now */ }
      if (v) { wanted = true; play(); } else hush();
    },
    room(id) {
      const was = roomId; roomId = ROOM[id] || id === "lounge" ? id : "hall";
      if (roomId === "lounge" && was !== "lounge" && lounge) lounge.reset();   // walking in, the band starts the tune from the top
      if (roomId !== "lounge" && req) reqEnd(true);   // walking out ends a request
      if (band && ac && roomId !== "lounge") band.setRoom(roomId, ac.currentTime);
      if (gain && ac && timer && was !== roomId) gain.gain.setTargetAtTime(level(), ac.currentTime, 0.3);
    },
    // the lounge's song picker and solos
    tunes: TUNES.map((t) => t.name),
    tune: () => lounge ? lounge.tune() : savedTune(),
    setTune(i) {
      reqEnd(true);
      const k = ((i % TUNES.length) + TUNES.length) % TUNES.length;
      try { localStorage.setItem(TKEY, String(k)); } catch (e) { /* private mode: just for now */ }
      if (lounge) lounge.setTune(k);
      return k;
    },
    beatLen: () => req ? req.plan.beat : lounge ? lounge.beatLen() : 60 / TUNES[savedTune()].bpm,
    // the Jazz Jam songs you can request (Requests, above); request(id) plays one (false if it can't); requested() is
    // the one playing ({ id, name, bpm } or null); onChange(f): f() when a request ends by itself
    requests, request: (id) => request(id), requested: () => req ? { id: req.id, name: req.name, bpm: 60 / req.plan.beat } : null,
    onChange(f) { onChange = f; },
    // a solo for `who` (lion, luigi, snowpig, leelee, pepper): null if the band is not playing, else how long until it
    // starts and how long it lasts, in seconds
    solo(who) {
      if (!lounge || !timer || roomId !== "lounge" || !ac || req) return null;   // (during a request a solo is only seen)
      const beats = lounge.solo(who), B = lounge.beatLen();
      return { wait: Math.max(0, next - ac.currentTime), dur: beats * B };
    },
    playing: () => !!timer,
    // the Dinosaur Hall's dance: beat() says when the band's next beat lands (seconds from now) and how long a beat is,
    // or null when the band is not playing in the hall; rest(from, len) rests the room's clack layer meanwhile;
    // clacks([[seconds from now, high?]]) plays the dance's clacks and returns stop()
    dance: {
      beat() { if (!ac || !band || !timer || roomId !== "dinohall" || ac.state !== "running") return null; const now = ac.currentTime + 0.03; let t = next; while (t - BEAT >= now) t -= BEAT; return { wait: Math.max(0, t - ac.currentTime), beat: BEAT }; },
      rest(from, len) { if (ac && band && timer) band.duck(ac.currentTime + Math.max(0, from), len); },
      clacks: fxClacks,
    },
    // for the sample: renders `secs` of the band into an OfflineAudioContext, through the same house chain
    render(offline, secs, id, from = 0) {
      const g = chain(offline); g.gain.value = LEVEL; const b = Band(offline, g, id || "hall");
      for (let k = from, t = 0.05; t < secs; k++, t += BEAT) b.beat(k % CYCLE, t);
      return offline.startRendering();
    },
    // for the sample: `secs` of the lounge band through the house chain; plan: [[time, "tune", i] or [time, "solo", who]]
    renderLounge(offline, secs, tuneIx, plan = []) {
      const g = chain(offline); g.gain.value = LEVEL_LOUNGE; const L = Lounge(offline, g); L.setTune(tuneIx || 0);
      const todo = plan.slice().sort((a, b) => a[0] - b[0]);
      for (let t = 0.05; t < secs;) { while (todo.length && todo[0][0] <= t) { const [, what, arg] = todo.shift(); if (what === "tune") L.setTune(arg); else L.solo(arg); } t += L.play(t); }
      return offline.startRendering();
    },
    BEAT, CYCLE,
  };

  // and straight away, as the museum opens: where sound may start by itself (the app) the band plays at once.
  // Last of all (2026-12-28): with audio already running, play() reaches the Requests code, whose consts must exist
  // by then, or the whole file stopped here and the museum had no music and no MUSEUM_MUSIC.
  if (isOn()) { wanted = true; play(); }
})();
