/* Snail Mail became Turtle Tilt (2027-01-01). This stand-in replaces the old offline helper: it clears its caches and
 * removes itself, so a phone that had the old game saved moves on to /turtle-tilt/ (which keeps its own offline copy). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith("snail-mail-v")) await caches.delete(k);
    await self.registration.unregister();
    for (const c of await self.clients.matchAll({ type: "window" })) c.navigate(c.url);
  })());
});
