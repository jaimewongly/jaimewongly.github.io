/* Just a Splash: makes orders off the main thread, so the page never stalls on a big four-jug Hard puzzle. */
importScripts("splash.js?v=1");   // bump with index.html's splash.js version
postMessage({ ready: true });   // the page waits for this: no word means the worker can't run here
onmessage = (ev) => {
  const { id, diff, seed, friends } = ev.data;
  let p = null;
  try { p = self.Splash.generate(diff, seed, friends); } catch (e) { p = null; }
  postMessage({ id, p });
};
