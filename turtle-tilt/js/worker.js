/* Turtle Tilt: makes gardens off the main thread, so the page never stalls on a big Hard garden. */
importScripts("garden.js?v=6");
self.onmessage = (ev) => {
  const { id, size, diff, seed } = ev.data;
  let p = null;
  try { p = Garden.generate(size, diff, seed); } catch (e) { p = null; }
  self.postMessage({ id, p });
};
