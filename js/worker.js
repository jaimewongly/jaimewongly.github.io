/* Builds puzzles off the main thread so the page never freezes. */
importScripts('hashi.js');
onmessage = (e) => {
  const { id, size, difficulty, seed } = e.data;
  const r = self.Hashi.generate(size, difficulty, seed);
  postMessage({ id, result: r });
};
