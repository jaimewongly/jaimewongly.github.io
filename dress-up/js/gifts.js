// Letter gifts: now and then a friend's letter (arcade/js/letters*.js) brings a new closet accessory, one per friend
// (two friends send a second one: the charm bracelet in gold and in silver). Until it arrives a gift stays hidden in
// the closet; once it has, it shows in its slot for EVERY friend, with a little gift tag on its tile.
// The drawings are in js/closet.js (look for GIFT_ART); this file is only the list and what has arrived, so any page
// can load it (the arcade's letters too) without the closet. js/visit.js carries a copy (tools/build_visit.py).
//
// Saved in localStorage "cozy.gifts.v1" = { "got": { "gift-book": 1767139200000, ... } }   (id: when it arrived)
//
// window.LETTER_GIFTS   [{ id, from, slot, label }]   from: the sender's closet id; slot: Head, Glasses, Neck, Wrist, In paw
// window.COZY_GIFTS
//   list()        a copy of LETTER_GIFTS
//   byFriend(id)  the gifts that friend sends ([] if none)
//   has(id)       true once that gift has arrived (always true on a page opened with ?gifts=all, a preview only)
//   give(id)      the gift arrives now: true if it is new, false if it had already come (or the id is unknown)
//   got()         { id: when } for every gift that has arrived
//   KEY           "cozy.gifts.v1"
(function (window) {
  "use strict";
  var KEY = "cozy.gifts.v1";
  var LIST = [
    { id: "gift-book", from: "baba", slot: "In paw", label: "Storybook" },
    { id: "gift-towel", from: "capy", slot: "Head", label: "Bath towel" },
    { id: "gift-berryclip", from: "rosie", slot: "Head", label: "Strawberry hair clip" },
    { id: "gift-acorn", from: "hazel", slot: "Head", label: "Acorn beret" },
    { id: "gift-cowboy", from: "blueberry", slot: "Head", label: "Cowboy hat" },
    { id: "gift-beetle", from: "mabel", slot: "Neck", label: "Beetle brooch" },
    { id: "gift-steamer", from: "leelee", slot: "Head", label: "Bamboo steamer hat" },
    { id: "gift-balloon", from: "jingles", slot: "In paw", label: "Circus balloon" },
    { id: "gift-monocle", from: "lion", slot: "Glasses", label: "Monocle" },
    { id: "gift-sunflower", from: "cheese", slot: "Head", label: "Sunflower" },
    { id: "gift-goggles", from: "pepper", slot: "Glasses", label: "Aviator goggles" },
    { id: "gift-scarf", from: "tumble", slot: "Neck", label: "Odd-sock scarf" },
    { id: "gift-rollingpin", from: "skunky", slot: "In paw", label: "Rolling pin" },
    { id: "gift-daisychain", from: "daisy", slot: "Neck", label: "Daisy chain" },
    { id: "gift-sailor", from: "pip", slot: "Head", label: "Sailor hat" },
    { id: "gift-knitting", from: "luigi", slot: "In paw", label: "Knitting" },
    { id: "gift-fan", from: "lenteja", slot: "In paw", label: "Folding fan" },
    { id: "gift-beanie", from: "snowball", slot: "Head", label: "Bobble hat" },
    { id: "gift-globe", from: "snowpig", slot: "In paw", label: "Snow globe" },
    { id: "gift-buckethat", from: "gator", slot: "Head", label: "Bucket hat" },
    { id: "gift-parcel", from: "camel", slot: "In paw", label: "Little parcel" },
    // Jaime's idea (2026-12-30): an Italian charm bracelet, flat links each with a tiny enamel charm, in the Wrist slot
    { id: "gift-charms-gold", from: "lenteja", slot: "Wrist", label: "Charm bracelet, gold" },
    { id: "gift-charms-silver", from: "daisy", slot: "Wrist", label: "Charm bracelet, silver" },
  ];
  var IDS = {};
  LIST.forEach(function (g) { IDS[g.id] = g; });
  var copy = function (g) { return { id: g.id, from: g.from, slot: g.slot, label: g.label }; };
  var preview = false;
  try { preview = /(?:^|[?&])gifts=all(?:&|$)/.test(window.location.search); } catch (e) { /* no page address (js/visit.js) */ }
  var ls = null;
  try { ls = window.localStorage; } catch (e) { /* private mode */ }
  var read = function () {
    try { var v = JSON.parse(ls.getItem(KEY)); if (v && typeof v === "object" && v.got && typeof v.got === "object") return v; } catch (e) { /* none yet */ }
    return { got: {} };
  };
  window.LETTER_GIFTS = LIST;
  window.COZY_GIFTS = {
    KEY: KEY,
    preview: preview,
    list: function () { return LIST.map(copy); },
    byFriend: function (id) { return LIST.filter(function (g) { return g.from === id; }).map(copy); },
    has: function (id) { return !!IDS[id] && (preview || Object.prototype.hasOwnProperty.call(read().got, id)); },
    got: function () { var g = read().got, out = {}; for (var k in g) if (IDS[k]) out[k] = g[k]; return out; },
    give: function (id) {
      if (!IDS[id]) return false;
      var v = read();
      if (Object.prototype.hasOwnProperty.call(v.got, id)) return false;
      v.got[id] = Date.now();
      try { ls.setItem(KEY, JSON.stringify(v)); } catch (e) { /* just this visit */ }
      return true;
    },
  };
})(window);
