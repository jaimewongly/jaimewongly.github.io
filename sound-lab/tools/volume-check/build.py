# Copies each game's sound code into games/<id>/ so the harness can load it on its own.
import os, sys, shutil
CODE = r"C:\Users\justi\code"
G = {
 'double-bubble': dict(repo='fins-and-frosting', files=['js/sounds.js'], snip=('js/game.js', '// ---------- sound (made', '// ---------- input'), pre='var settings={sound:true,theme:"fish"};', post='window.__api={sound,settings};'),
 'fish-tanks': dict(repo='aquarium-puzzle', files=['js/sound.js']),
 'big-top-meadow': dict(repo='circus-tents', files=['js/sound.js']),
 'lantern-festival': dict(repo='lantern-festival', files=['js/sound.js']),
 'little-lagoons': dict(repo='little-lagoons', snip=('js/game.js', '// ---------- sounds', '// ---------- how to play'), pre='const EMPTY=0,SEA=1,DOT=2;', post='window.__api={sound};'),
 'little-constellations': dict(repo='little-constellations', files=['js/sound.js']),
 'noon-and-moon': dict(repo='noon-and-moon', files=['js/sound.js']),
 'carrot-patch': dict(repo='carrot-patch', snip=('js/game.js', '// ---------- sound ----------', '// ---------- state ----------'), pre='var save={muted:false};', post='window.__api={sfx};'),
 'patchwork-sums': dict(repo='bento-sums', files=['js/sound.js']),
 'sunny-stacks': dict(repo='word-grid', files=['js/sound.js']),
 'snack-snake': dict(repo='snake-game', snip=('js/game.js', '// ---------- sound (made', '// ---------- effects'), pre='var soundOn=true, score=5;', post='window.__api={sfx};'),
 'cookie-rush': dict(repo='cookie-bakery', files=['js/audio.js']),
 'pixel-pals-picross': dict(repo='pixel-pals-picross', files=['js/sound.js']),
 'fours-company': dict(repo='fours-company', snip=('game.js', '/* ---------------- Sound', 'function drawSoundBtn'), pre='var soundOn=true;', post='window.__api={sfx};'),
 'moss-and-pip': dict(repo='moss-and-pip', files=['js/sound.js']),
 'sunny-slice': dict(repo='sunny-slice-pizzeria', files=['js/core.js']),
 'cozy-kitchen': dict(repo='cozy-kitchen', files=['js/audio.js']),
 'hoodoo-digs': dict(repo=r'cozy-arcade-home\hoodoo-digs', files=['js/sound.js']),   # the one repo (2026-12-27)
 'hive-five': dict(repo=r'cozy-arcade-home\hive-five', files=['../house/js/winfx.js', 'js/winsound.js', 'js/sound.js', 'js/music.js']),   # Hive Five (2026-12-27)
}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'games')
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
for gid, c in G.items():
    parts = []
    for f in c.get('files', []):
        parts.append(open(os.path.join(CODE, c['repo'], f), encoding='utf-8').read())
    if 'snip' in c:
        f, a, b = c['snip']
        s = open(os.path.join(CODE, c['repo'], f), encoding='utf-8').read()
        i = s.index(a); j = s.index(b, i)
        parts.append('(function(){\n' + c.get('pre', '') + '\n' + s[i:j] + '\n' + c.get('post', '') + '\n})();')
    open(os.path.join(out, gid + '.js'), 'w', encoding='utf-8').write('\n;\n'.join(parts))
print('built', len(G))
