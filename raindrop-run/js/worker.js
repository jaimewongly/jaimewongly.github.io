/* Raindrop Run: makes puzzles off the main thread, so the page never stalls on a big Hard garden. */
importScripts("rain.js?v=17");
self.onmessage = (ev) => {
  const { id, size, diff, seed, lesson } = ev.data;
  let p = null;
  try { p = Rain.generate(size, diff, seed, lesson == null ? undefined : lesson); } catch (e) { p = null; }
  self.postMessage({ id, p });
};
