/* Makes word-grid puzzles off the page, so the game never stalls (Sliding Vines, Word Square Garden).
 * Message in: { id, kind: "vines" | "square", diff, seed }. Out: { id, p } (p null if it failed). */
importScripts("wordgrid-words.js?v=1", "wordgrid.js?v=1");
self.postMessage({ ready: true });
self.onmessage = (e) => {
  const { id, kind, diff, seed } = e.data || {};
  let p = null;
  try { p = kind === "square" ? WordGrid.square.generate(diff, seed) : WordGrid.vines.generate(diff, seed); } catch (err) { p = null; }
  self.postMessage({ id, p });
};
