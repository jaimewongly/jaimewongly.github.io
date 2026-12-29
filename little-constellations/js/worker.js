/* Builds puzzles off the main thread so the page never freezes. */
importScripts('hashi.js?v=20261221hint');   // bump with index.html's hashi.js version
postMessage({ ready: true });   // the page waits for this: no word means the worker can't run here
onmessage = (e) => {
  const { id, size, difficulty, seed } = e.data;
  const r = self.Hashi.generate(size, difficulty, seed);
  postMessage({ id, result: r });
};
