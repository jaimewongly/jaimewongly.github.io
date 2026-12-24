// Word lists: loads words/common.txt, words/rare.txt and custom-words.txt.
// The two lists are front-coded: each line starts with one character saying
// how many letters it shares with the word before (0-9, then A-Z), followed
// by the rest of the word. tools/build_dictionary.py writes them.
(function () {
  "use strict";

  const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  function decode(text) {
    const words = [];
    let prev = "";
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      prev = prev.slice(0, DIGITS.indexOf(line[0])) + line.slice(1);
      words.push(prev);
    }
    return words;
  }

  async function fetchText(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url + " " + res.status);
    return res.text();
  }

  const Dictionary = {
    common: new Set(),
    rare: new Set(),
    prefixes: new Set(), // every prefix of a common word, for the solver
    ready: false,

    async load() {
      const [common, rare, custom] = await Promise.all([
        fetchText("words/common.txt"),
        fetchText("words/rare.txt"),
        fetchText("custom-words.txt").catch(() => ""),
      ]);
      this.common = new Set(decode(common));
      this.rare = new Set(decode(rare));
      // Jaime's overrides: +word counts it, -word removes it.
      for (const raw of custom.split(/\r?\n/)) {
        const line = raw.trim().toLowerCase();
        const word = line.slice(1).trim();
        if (!/^[a-z]{3,}$/.test(word)) continue;
        if (line[0] === "+") { this.common.add(word); this.rare.delete(word); }
        if (line[0] === "-") { this.common.delete(word); this.rare.delete(word); }
      }
      for (const w of this.common) {
        for (let i = 1; i < w.length; i++) this.prefixes.add(w.slice(0, i));
      }
      this.ready = true;
    },

    // "common", "rare" or null
    tier(word) {
      if (this.common.has(word)) return "common";
      if (this.rare.has(word)) return "rare";
      return null;
    },
  };

  window.Dictionary = Dictionary;
})();
