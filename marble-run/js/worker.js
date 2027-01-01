/* Marble Machine: makes machines off the main thread so the page never freezes (one is made ahead). */
importScripts("gen.js?v=20261231showwagonb");   // bump with index.html's gen.js version
postMessage({ ready: true });   // the page waits for this: no word means the worker can't run here
onmessage = (e) => {
  const { id, diff, seed } = e.data;
  postMessage({ id, machine: self.MR_GEN.make(diff, seed) });
};
