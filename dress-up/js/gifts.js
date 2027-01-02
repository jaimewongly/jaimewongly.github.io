// Letter gifts: now and then a friend's letter (arcade/js/letters*.js) brings a new closet accessory, one per friend
// (two friends send a second one: the charm bracelet in gold and in silver). Until it arrives a gift stays hidden in
// the closet; once it has, it shows in its slot for EVERY friend, with a little gift tag on its tile.
// The drawings are in js/closet.js (look for GIFT_ART); this file is only the list and what has arrived, so any page
// can load it (the arcade's letters too) without the closet. js/visit.js carries a copy (tools/build_visit.py).
//
// Saved in localStorage "cozy.gifts.v1" = { "got": { "gift-book": 1767139200000, ... } }   (id: when it arrived)
//
// window.LETTER_GIFTS   [{ id, from, slot, label, wrap? }]   from: the sender's closet id; slot: Head, Glasses, Neck, Wrist, In paw, Feet
//   wrap: 1 = a second gift (2026-12-30): it comes in a box wrapped in the sender's own envelope paper (arcade/js/letters-art.js
//   giftBox(friend)), not the ivory one, and only once every gift listed before it from that friend has arrived (arcade/js/letters.js).
//   A Feet gift is a boot colourway in js/shoes.js (its colour carries gift: the id).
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
    { id: "gift-bow", from: "leelee", slot: "Head", label: "Ribbon bow" },
    { id: "gift-balloon", from: "jingles", slot: "In paw", label: "Circus balloon" },
    { id: "gift-monocle", from: "lion", slot: "Glasses", label: "Monocle" },
    { id: "gift-sunflower", from: "cheese", slot: "Head", label: "Sunflower" },
    { id: "gift-goggles", from: "pepper", slot: "Glasses", label: "Aviator goggles" },
    { id: "gift-scarf", from: "tumble", slot: "Neck", label: "Odd-sock scarf" },
    { id: "gift-bouquet", from: "skunky", slot: "In paw", label: "Little bouquet" },
    { id: "gift-daisychain", from: "daisy", slot: "Wrist", label: "Daisy-chain bracelet" },
    { id: "gift-sailor", from: "pip", slot: "Head", label: "Sailor hat" },
    { id: "gift-knitting", from: "luigi", slot: "In paw", label: "Knitting" },
    { id: "gift-fan", from: "lenteja", slot: "In paw", label: "Folding fan" },
    { id: "gift-beanie", from: "snowball", slot: "Head", label: "Bobble hat" },
    { id: "gift-globe", from: "snowpig", slot: "In paw", label: "Snow globe" },
    { id: "gift-buckethat", from: "gator", slot: "Head", label: "Bucket hat" },
    { id: "gift-parcel", from: "camel", slot: "In paw", label: "Little parcel" },
    { id: "gift-raindrop", from: "typhoon", slot: "Neck", label: "Raindrop pendant" },
    // Jaime's idea (2026-12-30): an Italian charm bracelet, flat links each with a tiny enamel charm, in the Wrist slot
    { id: "gift-charms-gold", from: "lenteja", slot: "Wrist", label: "Charm bracelet, gold" },
    { id: "gift-charms-silver", from: "daisy", slot: "Wrist", label: "Charm bracelet, silver" },
    // the second gifts (Jaime, 2026-12-30: more presents, in themed boxes), one more from every friend, in ORDER
    { id: "gift-moonclip", from: "baba", slot: "Head", label: "Crescent moon clip", wrap: 1 },
    { id: "gift-lilybrella", from: "capy", slot: "In paw", label: "Lily-pad umbrella", wrap: 1 },
    { id: "gift-tophat", from: "jingles", slot: "Head", label: "Ringmaster's top hat", wrap: 1 },
    { id: "gift-jade", from: "leelee", slot: "Wrist", label: "Jade bangle", wrap: 1 },
    { id: "gift-cateye", from: "rosie", slot: "Glasses", label: "Cat-eye glasses", wrap: 1 },
    { id: "gift-buttons", from: "tumble", slot: "Wrist", label: "Button bracelet", wrap: 1 },
    { id: "gift-wings", from: "pepper", slot: "Neck", label: "Pilot's wings pin", wrap: 1 },
    { id: "gift-oakboots", from: "hazel", slot: "Feet", label: "Oak leaf boots", wrap: 1 },
    { id: "gift-gear", from: "cheese", slot: "Neck", label: "Gear pendant", wrap: 1 },
    { id: "gift-beetleboots", from: "mabel", slot: "Feet", label: "Beetle boots", wrap: 1 },
    { id: "gift-medal", from: "lion", slot: "Neck", label: "Royal medal", wrap: 1 },
    { id: "gift-lasso", from: "blueberry", slot: "In paw", label: "Lasso", wrap: 1 },
    { id: "gift-spyglass", from: "pip", slot: "In paw", label: "Spyglass", wrap: 1 },
    { id: "gift-cocoa", from: "snowball", slot: "In paw", label: "Mug of cocoa", wrap: 1 },
    { id: "gift-compass", from: "snowpig", slot: "In paw", label: "Brass compass", wrap: 1 },
    { id: "gift-cameo", from: "lenteja", slot: "Neck", label: "Cameo choker", wrap: 1 },
    { id: "gift-pincushion", from: "luigi", slot: "Wrist", label: "Pincushion bracelet", wrap: 1 },
    { id: "gift-wateringcan", from: "daisy", slot: "In paw", label: "Watering can", wrap: 1 },
    { id: "gift-whisk", from: "skunky", slot: "In paw", label: "Whisk", wrap: 1 },
    { id: "gift-magnifier", from: "gator", slot: "In paw", label: "Magnifying glass", wrap: 1 },
    { id: "gift-stamp", from: "camel", slot: "Neck", label: "Stamp pin", wrap: 1 },
    { id: "gift-starjar", from: "typhoon", slot: "In paw", label: "Star jar", wrap: 1 },
  ];
  var IDS = {};
  LIST.forEach(function (g) { IDS[g.id] = g; });
  var copy = function (g) { var c = { id: g.id, from: g.from, slot: g.slot, label: g.label }; if (g.wrap) c.wrap = 1; return c; };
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
