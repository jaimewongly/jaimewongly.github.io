/* Tide Pools: makes puzzles off the main thread, so the page never stalls on a big Hard beach. */
importScripts("tide.js?v=1");   // bump with index.html's tide.js version
postMessage({ ready: true });   // the page waits for this: no word means the worker can't run here
onmessage = (ev) => {
  const { id, size, diff, seed } = ev.data;
  let p = null;
  try { p = self.Tide.generate(size, diff, seed); } catch (e) { p = null; }
  postMessage({ id, p });
};
