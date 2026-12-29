/* Raindrop Run: makes puzzles off the main thread, so the page never stalls on a big Hard garden. */
importScripts("rain.js?v=1");
self.onmessage = (ev) => {
  const { id, size, diff, seed } = ev.data;
  let p = null;
  try { p = Rain.generate(size, diff, seed); } catch (e) { p = null; }
  self.postMessage({ id, p });
};
