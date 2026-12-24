# Makes the closet's wallpaper tiles (flat repeating SVGs) and appends their CSS to css/style.css.
# Run once from the repo folder: python tools/wallpapers.py   (it replaces its own block if run again)
from urllib.parse import quote
import math, re
def uri(svg): return 'url("data:image/svg+xml,' + quote(svg, safe=" =:/,.'()-") + '")'
def rosette(cx, cy, r, petal, mid, dot, n=8):
    s = ''.join(f"<circle cx='{cx + r * math.cos(2 * math.pi * i / n):.2f}' cy='{cy + r * math.sin(2 * math.pi * i / n):.2f}' r='{r * 0.74:.2f}' fill='{petal}'/>" for i in range(n))
    return s + f"<circle cx='{cx}' cy='{cy}' r='{r * 0.68:.2f}' fill='{mid}'/><circle cx='{cx}' cy='{cy}' r='{r * 0.26:.2f}' fill='{dot}'/>"
def flower4(cx, cy, r, col, mid):
    return ''.join(f"<circle cx='{cx + r * math.cos(math.pi / 2 * i):.2f}' cy='{cy + r * math.sin(math.pi / 2 * i):.2f}' r='{r * 0.8:.2f}' fill='{col}'/>" for i in range(4)) + f"<circle cx='{cx}' cy='{cy}' r='{r * 0.6:.2f}' fill='{mid}'/>"
def tile(w, h, inner, base): return f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}'><rect width='{w}' height='{h}' fill='{base}'/>{inner}</svg>"
def sprig(x, y, rot, col):
    return f"<g transform='translate({x} {y}) rotate({rot})'><path d='M0 8 V-8' stroke='{col}' stroke-width='1.8' stroke-linecap='round'/><path d='M0 -2 C-6 -4 -7 -10 -6 -12 C-1 -10 0 -6 0 -2 Z M0 2 C6 0 7 -6 6 -8 C1 -6 0 -2 0 2 Z' fill='{col}'/></g>"
W = {}
# rosette: apricot rosettes with little sage four-petal flowers between
for k, (base, p, m, d, leaf, lm) in {'page': ('#fdf1e4', '#f7d3b4', '#f0b48f', '#fdf1e4', '#d6e6cd', '#f7e3c6'), 'stage': ('#fff8ee', '#fadfc6', '#f4c3a3', '#fff8ee', '#e1eed9', '#fbecd6')}.items():
    W[('rosette', k)] = tile(64, 64, rosette(32, 32, 6.4, p, m, d) + ''.join(flower4(x, y, 3.2, leaf, lm) for x, y in [(0, 0), (64, 0), (0, 64), (64, 64)]), base)
# trellis: a soft diamond lattice, with dots where the lines cross
for k, (base, line, dot) in {'page': ('#fff3dc', '#f1dcb0', '#e8c18a'), 'stage': ('#fffaf0', '#f5e6c6', '#efd2a6')}.items():
    W[('trellis', k)] = tile(48, 48, f"<path d='M0 0 L48 48 M48 0 L0 48' stroke='{line}' stroke-width='2.2'/>" + ''.join(f"<circle cx='{x}' cy='{y}' r='2.8' fill='{dot}'/>" for x, y in [(0, 0), (48, 0), (0, 48), (48, 48), (24, 24)]), base)
# sprig: mint paper with little leaf sprigs and apricot dots
for k, (base, leaf, dot) in {'page': ('#eef7f0', '#bfdcc5', '#f5d6b6'), 'stage': ('#f6fbf6', '#d3e8d6', '#f8e2cb')}.items():
    W[('sprig', k)] = tile(64, 64, sprig(18, 20, -18, leaf) + sprig(50, 50, 22, leaf) + f"<circle cx='50' cy='16' r='2.6' fill='{dot}'/><circle cx='14' cy='50' r='2.6' fill='{dot}'/>", base)
css = "/* ==== wallpapers (made by tools/wallpapers.py) ==== */\n/* Jaime, 2026-12-22: something cozier than the house stripes, rosette first. Flat repeating tiles, no outlines;\n   the stage wall uses a paler copy of the same paper. */\n"
for name in ['rosette', 'trellis', 'sprig']:
    css += f"body.wp-{name} {{ background-color: transparent; background-image: {uri(W[(name, 'page')])}; background-size: auto; }}\n"
    css += f"body.wp-{name} .stage {{ background-image: {uri(W[(name, 'stage')])}; }}\n"
css += """.papers { position: absolute; right: 10px; top: 44px; display: flex; flex-direction: column; gap: 7px; z-index: 2; }
.paper { width: 30px; height: 30px; border-radius: 50%; border: 2.5px solid var(--ink); padding: 0; cursor: pointer; box-shadow: 0 2px 0 var(--ink); }
.paper.on { box-shadow: 0 0 0 2.5px var(--paper), 0 0 0 5px var(--ink); }
.paper:focus-visible { outline: 3px solid var(--berry); outline-offset: 3px; }
"""
for name in ['rosette', 'trellis', 'sprig']:
    css += f".paper[data-w=\"{name}\"] {{ background-image: {uri(W[(name, 'page')])}; background-position: center; }}\n"
css += '.paper[data-w="stripes"] { background-image: repeating-linear-gradient(90deg, #fdf3e7 0 7px, #f2dcc2 7px 14px); }\n/* ==== end wallpapers ==== */\n'
p = 'css/style.css'; s = open(p, encoding='utf-8').read()
s = re.sub(r'/\* ==== wallpapers.*?/\* ==== end wallpapers ==== \*/\n', '', s, flags=re.S)
open(p, 'w', encoding='utf-8').write(s.rstrip('\n') + '\n\n' + css)
