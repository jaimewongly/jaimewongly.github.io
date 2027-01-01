// Makes puzzles off the main thread so the page never freezes while it looks for a tricky one.
importScripts("gen.js?v=20270101engine");
onmessage = (e) => { const { id, size, diff, seed } = e.data; const p = self.CHAIN.make(size, diff, seed); postMessage({ id, puz: self.CHAIN.pack(p), stats: p.stats }); };
