// Plays each event in its own 4-second slot, renders once, then measures every slot:
// peak (dBFS, sample peak) and loudness = loudest 100 ms window, K-weighted (BS.1770 filters at 48 kHz).
(async function () {
  const SLOT = 4, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const spec = EVENTS[gid];
  const out = document.getElementById('out');
  const errors = [];
  window.addEventListener('error', (e) => errors.push(e.message));
  try {
    if (spec.setup) spec.setup();
    let slot = 0; const evs = [];
    for (const [name, tag, fn, n] of spec.events) {
      window.__vt = slot * SLOT + 0.05;
      try { await fn(); } catch (e) { errors.push(name + ': ' + e.message); }
      await sleep(500);
      evs.push({ name, tag, start: slot * SLOT, len: (n || 1) * SLOT }); slot += n || 1;
    }
    const bufs = await Promise.all(window.__acs.map((c) => c.startRendering()));
    const SR = 48000, L = SR * 260;
    const ch = [new Float32Array(L), new Float32Array(L)];
    for (const b of bufs) for (let c = 0; c < 2; c++) { const d = b.getChannelData(Math.min(c, b.numberOfChannels - 1)); for (let i = 0; i < L; i++) ch[c][i] += d[i]; }
    const kw = (x) => { // BS.1770 K-weighting at 48 kHz
      const y = new Float32Array(x.length);
      let a1 = -1.69065929318241, a2 = 0.73248077421585, b0 = 1.53512485958697, b1 = -2.69169618940638, b2 = 1.19839281085285;
      let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
      for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
      a1 = -1.99004745483398; a2 = 0.99007225036621; x1 = x2 = y1 = y2 = 0;
      for (let i = 0; i < y.length; i++) { const xi = y[i]; const v = xi - 2 * x1 + x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = xi; y2 = y1; y1 = v; y[i] = v; }
      return y;
    };
    const res = [];
    for (const e of evs) {
      const s = Math.floor(e.start * SR), n = Math.floor(e.len * SR);
      let peak = 0; const k = [];
      for (let c = 0; c < 2; c++) { const seg = ch[c].subarray(s, s + n); for (let i = 0; i < seg.length; i++) { const a = Math.abs(seg[i]); if (a > peak) peak = a; } k.push(kw(seg)); }
      const W = Math.floor(0.1 * SR), H = Math.floor(0.01 * SR); let best = 0;
      // running sum of squares over a 100 ms window, both channels summed (BS.1770 style)
      let acc = 0; const sq = (i) => k[0][i] * k[0][i] + k[1][i] * k[1][i];
      for (let i = 0; i < W && i < n; i++) acc += sq(i);
      for (let i = W; i < n; i++) { if (acc > best) best = acc; acc += sq(i) - sq(i - W); }
      const loud = best > 0 ? -0.691 + 10 * Math.log10(best / W) : -120;
      res.push({ name: e.name, tag: e.tag, peak: +(20 * Math.log10(peak || 1e-9)).toFixed(1), loud: +loud.toFixed(1) });
    }
    window.__result = { gid, res, errors };
  } catch (e) { window.__result = { gid, fatal: e.message, errors }; }
  out.textContent = JSON.stringify(window.__result, null, 1);
})();
