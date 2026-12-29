/* Makes puzzles off the main thread so the page never freezes. */
importScripts('glass.js?v=20261228fixd');   // bump with index.html's glass.js version
onmessage = (e) => {
  const { id, size, diff, seed } = e.data;
  let puzzle = null;
  try { puzzle = self.Glass.generate(size, diff, seed); } catch (err) { puzzle = null; }
  postMessage({ id, puzzle });
};
