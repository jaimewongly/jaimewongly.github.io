/* Makes puzzles off the main thread so the page never freezes. */
importScripts('glass.js?v=20261229speed');   // bump with index.html's glass.js version
postMessage({ ready: true });   // the page waits for this: no word means the worker can't run here
onmessage = (e) => {
  const { id, size, diff, seed } = e.data;
  let puzzle = null;
  try { puzzle = self.Glass.generate(size, diff, seed); } catch (err) { puzzle = null; }
  postMessage({ id, puzzle });
};
