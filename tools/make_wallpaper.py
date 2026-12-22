"""Draws img/footprints.svg: the sandy-dirt wallpaper tile (and the two phone layers) with four monster trails
(bird, claw, webbed, blobby), each one foot type walking left, right, left, right."""
import math, pathlib
BG, INK = "#f0e2cb", "#dcc29c"
FEET = {
  "bird": lambda k, bg: f'<path d="M0 5.5V-.5M0-.5-3.2-4.9M0-.5V-5.6M0-.5 3.2-4.9" fill="none" stroke="{k}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3.9-4.5-4.4-6.7-2.6-5.4ZM-.65-5.4 0-7.6.65-5.4ZM3.9-4.5 4.4-6.7 2.6-5.4Z" fill="{k}" stroke="{k}" stroke-width=".3" stroke-linejoin="round"/>',
  "claw": lambda k, bg: f'<g fill="{k}"><ellipse cx="0" cy="2" rx="3" ry="3.4"/><ellipse cx="-3.1" cy="-2.4" rx="1.2" ry="1.7" transform="rotate(-20 -3.1 -2.4)"/><ellipse cx="0" cy="-3.6" rx="1.2" ry="1.8"/><ellipse cx="3.1" cy="-2.4" rx="1.2" ry="1.7" transform="rotate(20 3.1 -2.4)"/><path d="M-4.4-3.6-4.9-5.9-3.3-4.2ZM-.7-5.2 0-7.6.7-5.2ZM4.4-3.6 4.9-5.9 3.3-4.2Z"/></g>',
  "web": lambda k, bg: f'<path d="M0 6C-.8 3-3 0-5.1-3.6L-3.4-3.2-2.7-5.2-1.3-3.5 0-5.8 1.3-3.5 2.7-5.2 3.4-3.2 5.1-3.6C3 0 .8 3 0 6Z" fill="{k}"/><path d="M0 4.4V-4.2M-.3 4-2.4-3.6M.3 4 2.4-3.6" fill="none" stroke="{bg}" stroke-width=".55" stroke-linecap="round"/>',
  "blob": lambda k, bg: f'<path d="M-4.6 2C-5.2-1.6-4.4-4.4-2.8-5.3-2.5-7.3-.1-7.5.5-5.9 1.3-7.2 3.7-6.8 3.7-4.8 5.3-3.6 5.4-.6 4.6 2 3.8 5.6-3.8 5.6-4.6 2Z" fill="{k}"/>',
}
T = 360  # tile size in CSS px
# foot, start x, start y, heading (deg, 0 = up), steps, size
TRAILS = [("bird", 40, 330, 20, 6, 1.7), ("claw", 330, 40, 200, 5, 1.8),
          ("web", 120, 70, 100, 5, 1.7), ("blob", 300, 300, 290, 4, 2.0)]
IMG = pathlib.Path(__file__).resolve().parent.parent / "img"

def draw(trails, k_scale=1.0):
    out = []
    for k, x, y, ang, steps, sc in trails:
        sc *= k_scale
        r = math.radians(ang); fx, fy, sx, sy = math.sin(r), -math.cos(r), math.cos(r), math.sin(r)
        stride, side = 15 * sc, 3.6 * sc
        for i in range(steps):
            left = i % 2 == 0; o = -side if left else side
            px, py = x + fx * stride * i + sx * o, y + fy * stride * i + sy * o
            out.append(f'<g transform="translate({px:.1f} {py:.1f}) rotate({ang}) scale({round(sc if left else -sc, 2)} {round(sc, 2)})">{FEET[k](INK, BG)}</g>')
    return "".join(out)

def write(name, w, h, body):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{body}</svg>\n'
    (IMG / name).write_text(svg, encoding="utf-8"); print(name, len(svg), "bytes")

# the repeating tile (shown at 1.4x in css: 504px)
write("footprints.svg", T, T, draw(TRAILS))

# phones: the board covers most of the screen, so the trails walk through the open gaps instead.
# Drawn 1:1 in CSS px at the tile's 1.4x size, for a 390px-wide phone (css centres them).
P = 1.4
PHONE_TOP = [  # 390 x 330, pinned to the top: header, pickers, the strip above the board
  ("claw", 380, 84, 270, 6, 1.8),     # walks left between the header and the mode cards
  ("bird", 378, 236, 300, 5, 1.7),    # climbs up-left through the gap right of the size/difficulty tabs
  ("web", 14, 304, 90, 9, 1.7),       # crosses the strip between the pills and the board
]
PHONE_BOTTOM = [  # 390 x 160, pinned to the bottom: the strip under the board
  ("blob", 372, 40, 272, 8, 2.0),     # walks left between the board and the bottom buttons
]
write("footprints-phone-top.svg", 390, 330, draw(PHONE_TOP, P))
write("footprints-phone-bottom.svg", 390, 160, draw(PHONE_BOTTOM, P))
