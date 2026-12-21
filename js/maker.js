// Makes puzzles away from the page, so the bath never freezes while a big one is being checked.
self.window = self;
importScripts("engine.js?v=20261221b");
self.onmessage = (e) => {
  const { id, size, diff, seed } = e.data;
  postMessage({ id, p: ENGINE.make(size, diff, seed) });
};
