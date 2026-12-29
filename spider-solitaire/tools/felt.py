"""Builds the felt print and the centre crest for the card table (glow-up 1, 2026-12-29).
Flat tone-on-tone felt colours only: no opacity, no gradients. Run: python spider-solitaire/tools/felt.py"""
import math, os
HERE = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(HERE, "..", "img")
HEART = "M0,0.42 C-0.12,0.32 -0.5,0.08 -0.5,-0.14 C-0.5,-0.34 -0.33,-0.45 -0.18,-0.43 C-0.08,-0.42 -0.02,-0.36 0,-0.29 C0.02,-0.36 0.08,-0.42 0.18,-0.43 C0.33,-0.45 0.5,-0.34 0.5,-0.14 C0.5,0.08 0.12,0.32 0,0.42 Z"
SPADE = "M0,-0.47 C0.12,-0.33 0.48,-0.13 0.48,0.07 C0.48,0.26 0.31,0.34 0.18,0.32 C0.11,0.31 0.06,0.27 0.04,0.23 Q0.06,0.36 0.17,0.45 H-0.17 Q-0.06,0.36 -0.04,0.23 C-0.06,0.27 -0.11,0.31 -0.18,0.32 C-0.31,0.34 -0.48,0.26 -0.48,0.07 C-0.48,-0.13 -0.12,-0.33 0,-0.47 Z"
DIAMOND = "M0,-0.49 C0.1,-0.33 0.24,-0.15 0.39,0 C0.24,0.15 0.1,0.33 0,0.49 C-0.1,0.33 -0.24,0.15 -0.39,0 C-0.24,-0.15 -0.1,-0.33 0,-0.49 Z"
STEM = "M-0.055,0.1 Q-0.04,0.33 -0.17,0.45 H0.17 Q0.04,0.33 0.055,0.1 Z"
CLUB = f'<circle cx="0" cy="-0.22" r="0.2"/><circle cx="-0.22" cy="0.1" r="0.2"/><circle cx="0.22" cy="0.1" r="0.2"/><circle cx="0" cy="0.02" r="0.12"/><path d="{STEM}"/>'

def pip(kind, x, y, k, fill, rot=0):
    body = {"heart": f'<path d="{HEART}"/>', "spade": f'<path d="{SPADE}"/>', "diamond": f'<path d="{DIAMOND}"/>', "club": CLUB}[kind]
    return f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot}) scale({k:.2f})" fill="{fill}">{body}</g>'

FELT, PRINT = "#c2dbae", "#b1ce9b"          # the meadow felt (Jaime's round 7 pick) and its woven-in print
DEEP, LIGHT, STITCH, STITCH2 = "#aecb97", "#cbe2b8", "#e2eed8", "#a3c28d"

# the felt print: small suit pips, half-drop repeat, one tone darker than the felt
tile = (f'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
        + pip("spade", 16, 16, 7.5, PRINT) + pip("heart", 48, 16, 7.5, PRINT, 0)
        + pip("diamond", 48, 48, 7.5, PRINT) + pip("club", 16, 48, 7.5, PRINT) + '</svg>')

# the crest: a scalloped medallion with two stitched rings and the four suits round a star
n, R0, amp = 18, 92, 6
pts = []
for i in range(360):
    a = math.radians(i)
    r = R0 + amp * math.cos(n * a)
    pts.append(f"{100 + r * math.sin(a):.1f},{100 - r * math.cos(a):.1f}")
scallop = "M" + " ".join(pts) + "Z"
def ring(r, colour, w, dash):
    return f'<circle cx="100" cy="100" r="{r}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="{dash}"/>'
star = []
for i in range(10):
    a = math.radians(i * 36); r = 15 if i % 2 == 0 else 6.6
    star.append(f"{100 + r * math.sin(a):.1f},{100 - r * math.cos(a):.1f}")
crest = (f'<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">'
         f'<path d="{scallop}" fill="{DEEP}"/>' + ring(80, STITCH, 2.6, "0.1 7")
         + f'<circle cx="100" cy="100" r="70" fill="{LIGHT}"/>' + ring(63, STITCH2, 2.2, "6 5")
         + pip("spade", 100, 61, 26, DEEP) + pip("heart", 139, 100, 26, DEEP) + pip("diamond", 100, 139, 26, DEEP) + pip("club", 61, 100, 26, DEEP)
         + f'<path d="M{" L".join(star)}Z" fill="{STITCH2}" stroke="{STITCH2}" stroke-width="3" stroke-linejoin="round"/>'
         + '</svg>')
for name, s in (("felt.svg", tile), ("crest.svg", crest)):
    with open(os.path.join(IMG, name), "w", newline="\n", encoding="utf-8") as f:
        f.write(f"<!-- Spider Solitaire card table: {name[:-4]} (built by tools/felt.py) -->\n" + s + "\n")
print("ok")
