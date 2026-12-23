/* The closet's tab row (Friends / Photo wall / Town), always at the top of all three pages.
 * Town shows the arcade town's building swaps. While the town is a preview in the arcade, the Town tab shows only
 * to visitors who have opened it there (arcade.townseen, the same rule as the arcade's List/Town toggle).
 * "New!" sits on the Town tab until it is opened once, or for two weeks after it was first shown (cozy.town.seen:
 * { first: time it was first shown, opened: true once opened }). */
(function () {
  "use strict";
  const nav = document.getElementById("ctabs"); if (!nav) return;
  const ls = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const get = (k) => { try { return ls ? ls.getItem(k) : null; } catch (e) { return null; } };
  const set = (k, v) => { try { ls && ls.setItem(k, v); } catch (e) { /* private mode */ } };
  const town = nav.querySelector('[data-tab="town"]');
  const here = nav.dataset.here;
  const show = here === "town" || !!get("arcade.townseen") || /[?&]town\b/.test(location.search);
  if (!town || !show) return;
  town.hidden = false;
  let seen = {};
  try { const v = JSON.parse(get("cozy.town.seen") || "{}"); if (v && typeof v === "object") seen = v; } catch (e) { /* start fresh */ }
  const now = Date.now(), TWO_WEEKS = 14 * 864e5;
  if (here === "town") seen.opened = true;
  if (!(seen.first > 0)) seen.first = now;
  set("cozy.town.seen", JSON.stringify(seen));
  if (!seen.opened && now - seen.first < TWO_WEEKS) {
    const b = document.createElement("span"); b.className = "new"; b.textContent = "New!";
    town.appendChild(b); town.setAttribute("aria-label", "Town, new");
  }
})();
