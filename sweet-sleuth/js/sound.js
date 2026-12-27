// Sweet Sleuth sounds: tiny Web Audio synth, no sound files. Soft and low for long sessions.
// A chocolate "plop" into a paper doily, a little puff to take one out, a bell tick per clue star,
// and a music-box shop jingle for the win (through WinFX, the Sound Lab voice).
window.Sound = (function () {
  "use strict";
  let ctx = null, master = null;
  let on = localStorage.getItem("sweet-sleuth.sound") !== "off";
  const VOLUME = 0.06649;   // the shared loudness target (hub: volume-standard.md)
  let win = null;

  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      ctx.__born = performance.now();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3600;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
    }
    if (ctx.state === "suspended" && on) ctx.resume().catch(() => {});
    return ctx;
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "interrupted" or "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown and swipes
  // don't count), so once the page has been hidden or reshown, the next real tap builds a fresh audio context
  // (with its master volume and the rest) and plays a silent blip to unlock it. A context made in the last
  // second is only resumed, so touchend + click don't build two. (The house pattern, as in cookie-box.)
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), src = c.createBufferSource();
    src.buffer = b; src.connect(c.destination); src.start(0);
  }
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; win = null;
    const c = ac(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  function tone(f, { at = 0, dur = 0.18, vol = 0.3, type = "sine", to = null, attack = 0.005 } = {}) {
    const c = ac(); if (!c || !on) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  const jit = () => 1 + (Math.random() - 0.5) * 0.06;
  // short sounds drawn with the WinFX voice (the Sound Lab instruments), into the same master volume
  function voice(fn) { const c = ac(); if (!c || !on || !window.WinFX) return; WinFX.play(c, master, (v) => fn(v, WinFX.N, WinFX.INST), 1); }

  const sfx = {
    place() { const j = jit(); tone(520 * j, { to: 300 * j, dur: 0.12, vol: 0.32 }); tone(1040 * j, { dur: 0.05, vol: 0.06, type: "triangle" }); },
    // a soft "pick up": a little lift, two quiet notes going up
    remove() { const j = jit(); tone(520 * j, { to: 700 * j, dur: 0.07, vol: 0.184, type: "sine" }); tone(780 * j, { dur: 0.09, vol: 0.123, type: "sine", at: 0.05 }); },
    tap() { tone(880 * jit(), { dur: 0.04, vol: 0.194, type: "triangle" }); },
    nope() { tone(300, { to: 250, dur: 0.14, vol: 0.423, type: "triangle" }); },
    // Jaime's picks (2026-12-22): "Box lid tap-tap" for serving, "Music box steps" for the clue stars
    serve() { voice((v, N, I) => { v.bell({ f: N.C4, vol: 0.2, parts: I.marimba }); v.bell({ at: 0.09, f: N.G4, vol: 0.2, parts: I.marimba }); }); },
    // gold stars climb a music-box scale; chocolate stars are soft low notes. Starts after the lid taps.
    clues(e, n) {
      voice((v, N, I) => {
        const up = [N.C6, N.E6, N.G6, N.C7, N.E7], low = [N.G4, N.E4, N.C4, N.G3, N.E3];
        for (let i = 0; i < e + n; i++) v.bell({ at: 0.22 + i * 0.12, f: i < e ? up[i] : low[i - e], vol: i < e ? 0.117 : 0.103, parts: I.musicBox, wet: 0.25 });
      });
    },
    reveal() { [659, 587, 523, 494].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.4, vol: 0.262, type: "triangle" })); },
    win() {
      // the shop jingle's strong beats: the solve (40 ms after Serve's tap), phrase 2, the high note, the last note
      [["medium", 0.04], ["light", 0.6], ["light", 1.2], ["medium", 1.52]].forEach(([k, at]) => buzz(k, at));
      const c = ac(); if (!c || !on || !window.WinFX) return;
      stopWin();
      const N = WinFX.N;
      // the music-box shop jingle and its little bass, nothing after it
      // Jaime's pick: "Tune only", no chimes or plinks at the end
      win = WinFX.play(c, master, (v) => {
        const I = WinFX.INST;
        const mel = [N.C5, N.E5, N.G5, N.C6, N.G5, N.A5, N.B5, N.C6, N.E6, N.D6, N.C6];
        const tm = [0, 0.13, 0.26, 0.39, 0.6, 0.73, 0.86, 0.99, 1.2, 1.36, 1.52];
        mel.forEach((f, i) => v.bell({ at: tm[i], f, vol: 0.18, parts: I.musicBox, wet: 0.3, len: i === mel.length - 1 ? 1.6 : 0.7 }));
        [N.C4, N.G4, N.E4, N.C4].forEach((f, i) => v.tone({ at: i * 0.39, f, type: "triangle", dur: 0.36, vol: 0.12, lp: 1400 }));
        v.tone({ at: 1.52, f: N.C4, type: "triangle", dur: 1.2, vol: 0.12, lp: 1400 });
      }, 1);
    },
  };
  function stopWin() { if (win) { try { win.stop(); } catch (e) { /* gone */ } win = null; } }
  function setOn(v) {
    on = v; localStorage.setItem("sweet-sleuth.sound", v ? "on" : "off");
    if (!v) { stopWin(); if (ctx) ctx.suspend().catch(() => {}); }
    else { const c = ac(); if (c) c.resume().catch(() => {}); }
  }
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {   // at = seconds from now, the same as the note's start (these sounds start right away)
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  return { sfx, isOn: () => on, setOn, stopWin, buzz };
})();
