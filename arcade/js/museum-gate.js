/* Cozy Arcade Museum: who may see it.
 *
 * The museum is a surprise for the App Store app (Jaime, 2026-12-24): it must never show on the website. It is on
 * only inside the app, where the app build's app-bridge.js has put class "app" on <html> before this runs.
 * For private testing there is one more way in: ?museum=1, and only on localhost or 127.0.0.1.
 * The same rule is written out in town-art.js (museumOn), which the Dress-Up Closet loads on its own: keep them in step.
 *
 * Sets window.COZY_MUSEUM = { on, q } (q is "?museum=1" when the test switch is what let you in, to carry it along).
 * On museum.html itself, anyone not allowed in is sent to the town before anything is drawn. */
(function () {
  "use strict";
  var app = document.documentElement.classList.contains("app");
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]museum=1(&|$)/.test(location.search);
  var on = app || local;
  window.COZY_MUSEUM = { on: on, q: !app && local ? "?museum=1" : "" };
  if (!on && /\/museum\.html$/.test(location.pathname)) {
    document.documentElement.style.visibility = "hidden";
    location.replace("town.html");
  }
})();
