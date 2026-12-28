/* Makes puzzles off the main thread so the page never freezes. */
importScripts('glass.js');
onmessage = (e) => {
  const { id, size, diff, seed } = e.data;
  let puzzle = null;
  try { puzzle = self.Glass.generate(size, diff, seed); } catch (err) { puzzle = null; }
  postMessage({ id, puzzle });
};
