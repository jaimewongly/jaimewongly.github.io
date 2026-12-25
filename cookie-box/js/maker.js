// Makes puzzles in the background, so the next order is ready before it's needed.
importScripts("engine.js?v=20261224star");
onmessage = (e) => {
  const { diff, key } = e.data;
  postMessage({ key, puz: CookieEngine.generate(diff, CookieEngine.hash(key)) });
};
