// Summarises a run: per game, the anchor (main sound) loudness, the loudest event, the music, the max peak.
window.ANCHORS = {
  'double-bubble': ['fish merge lv2', 'fish merge lv6', 'cupcake merge lv2', 'cupcake merge lv6'],
  'fish-tanks': ['fill', 'drain'], 'big-top-meadow': ['pop'], 'lantern-festival': ['pomf'], 'little-lagoons': ['sea', 'dot'],
  'little-constellations': ['line', 'double'], 'noon-and-moon': ['sun', 'moon'], 'carrot-patch': ['dig', 'sign'], 'patchwork-sums': ['place'],
  'sunny-stacks': ['tok', 'found 4'], 'sunny-stacks-before': ['tok', 'found 4'], 'snack-snake': ['munch'], 'cookie-rush': ['pick', 'drop', 'nope', 'pack'],
  'pixel-pals-picross': ['fill'], 'fours-company': ['tap', 'untap'], 'moss-and-pip': ['step', 'click', 'swap'],
  'sunny-slice': ['click', 'plop', 'squish', 'sprinkle', 'swish'], 'cozy-kitchen': ['tap', 'click', 'chop', 'plop', 'spoon'],
};
window.summarise = (all) => Object.entries(all).map(([id, r]) => {
  if (!r.res) return id + ' ' + JSON.stringify(r);
  const a = r.res.filter((x) => ANCHORS[id].includes(x.name)).map((x) => x.loud);
  const anchor = a.reduce((p, q) => p + q, 0) / a.length;
  const sfx = r.res.filter((x) => x.tag !== 'music');
  const top = sfx.reduce((p, q) => (q.loud > p.loud ? q : p));
  const mus = r.res.find((x) => x.tag === 'music');
  return `${id}: main ${anchor.toFixed(1)} | loudest ${top.name} ${top.loud} (+${(top.loud - anchor).toFixed(1)}) | music ${mus ? mus.loud : '-'} | peak ${Math.max(...r.res.map((x) => x.peak))} | errs ${r.errors.length}`;
}).join('\n');
