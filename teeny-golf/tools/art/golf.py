# Teeny Golf art, batch 1: the shared course kit, the Clock world (woody Cuckoo Workshop), Capy and Mabel, UI and how-to.
# Run: python golf.py   (writes every SVG, manifest.json and the sheet pages). House style: flat fills, #7a4e32 outline.
# Course pieces are drawn in course units (the course box is 360 x 600), with a 2-unit outline.
# Cast drawings come from the closet kit (_capy.svg and _mabel.svg are drawFriend() output) and keep its 200-unit body.
import json, math, os, re, time
from kit import *

HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
S, T = 2, 1.4                      # piece outline and fine detail, in course units
WALNUT, WALNUT2, WALL, OAK, OAK2 = '#9a6846', '#b98560', '#8a5a3c', '#ecc88e', '#d9ad6e'
BRASS, BRASS2, BRASS3, CREAM, RED = '#f5c84c', '#dba330', '#ffe9a3', '#fff8e8', '#ee5a4c'
ITEMS = []


def item(group, iid, name, w, h, anchor=None, note=''):
    def deco(fn):
        ITEMS.append(dict(group=group, id=iid, name=name, w=w, h=h, anchor=anchor or [w / 2, h / 2], note=note, fn=fn))
        return fn
    return deco


def rope(d, w, fill, ol=S):
    return (f'<path d="{d}" fill="none" stroke="{OL}" stroke-width="{f(w + 2 * ol)}"/>'
            f'<path d="{d}" fill="none" stroke="{fill}" stroke-width="{f(w)}"/>')


def leafpair(x, y, rot, s=1.0, col=OL, sw=T):
    d = 'M0 0Q5 -7 12 -5Q9 2 0 0ZM0 0Q-5 -7 -12 -5Q-9 2 0 0ZM0 0V7'
    return G(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}"/>', f'translate({x} {y}) rotate({rot}) scale({s})')


def carved(x, y, rot=0, s=1.0, col='#7a5036'):
    return G(f'<path d="M-8 0Q0 -5.5 8 0Q0 5.5 -8 0ZM-8 0H5" fill="none" stroke="{col}" stroke-width="1.3"/>', f'translate({x} {y}) rotate({rot}) scale({s})')


def gear(cx, cy, r, n, tooth=0.24):
    pts = []
    for i in range(n):
        a0 = 2 * math.pi * i / n
        for da, rr in ((-0.30, r * (1 - tooth)), (-0.16, r), (0.16, r), (0.30, r * (1 - tooth))):
            a = a0 + da * 2 * math.pi / n * 1.6
            pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return 'M' + 'L'.join(f'{f(x)} {f(y)}' for x, y in pts) + 'Z'


# ------------------------------------------------------------------ shared course kit
@item('kit', 'ball', 'Ball', 24, 24, note='radius 8')
def _(i):
    return (C(12, 12, 8, '#fffaf2', 0) + P('M5 15A8 8 0 0 0 19 15A10 10 0 0 1 5 15Z', '#e6ddd0', 0) + C(12, 12, 8, 'none', S)
            + ''.join(C(x, y, 0.9, '#d9cfc0', 0) for x, y in ((10, 9), (14, 10), (11, 13))))


@item('kit', 'ball-squash', 'Ball, squashed (on a hit)', 24, 24, note='one frame, then back to the ball')
def _(i):
    return E(12, 13, 9.6, 6.6, '#fffaf2', S) + ''.join(C(x, y, 0.9, '#d9cfc0', 0) for x, y in ((9.5, 11), (14.5, 11.5), (11.5, 14)))


@item('kit', 'ball-sink', 'Ball, dropping into the cup', 24, 24, note='wobble: show at 80%, 60%, then this')
def _(i):
    return C(12, 13, 5.2, '#e6ddd0', S) + C(11, 12, 1.2, '#fffaf2', 0)


@item('kit', 'cup', 'Cup', 40, 40, note='hole radius 15 (1.9 x the ball)')
def _(i):
    return C(20, 20, 15, '#5a3d2b', S) + P('M7 16A14 14 0 0 1 33 16A16 12 0 0 0 7 16Z', '#3f2a1e', 0)


@item('kit', 'flag', 'Flag', 44, 62, [8, 58], 'the cloth has class flag-cloth so each world can recolour it')
def _(i):
    return (rope('M8 58V8', 2, CREAM) + f'<path class="flag-cloth" d="M9.5 7L36 15L9.5 24Z" fill="{RED}" stroke="{OL}" stroke-width="{S}"/>'
            + C(8, 6, 2.6, BRASS, T))


@item('kit', 'tee-mat', 'Tee mat', 52, 30, note='the ball starts in the middle')
def _(i):
    return R(3, 3, 46, 24, 9, '#fff1d6', S) + R(8, 8, 36, 14, 5, 'none', T, 0, OAK2) + C(14, 15, 1.8, BRASS2, 0) + C(38, 15, 1.8, BRASS2, 0)


@item('kit', 'aim-dots', 'Aim line', 16, 76, [8, 72], 'a short dotted line: dots of radius 2.4, 11 apart, green then yellow')
def _(i):
    return ''.join(C(8, 66 - 11 * k, 2.4 - k * 0.1, '#7cc46a' if k < 3 else '#ffc94a', T) for k in range(6))


def ring(col):
    return lambda i: Ln('M9 30A14 14 0 1 1 31 30', 6) + Ln('M9 30A14 14 0 1 1 31 30', 3, col)


for nm, col in (('green', '#7cc46a'), ('yellow', '#ffc94a'), ('orange', '#f2903d')):
    ITEMS.append(dict(group='kit', id=f'power-ring-{nm}', name=f'Power ring, {nm}', w=40, h=40, anchor=[20, 20],
                      note='sits round the ball; grows from green to orange with the pull', fn=ring(col)))


@item('kit', 'slope-chevrons', 'Slope chevrons', 48, 30, note='tile it along a slope and let it drift slowly downhill')
def _(i):
    return ''.join(Ln(f'M{8 + 12 * k} 8L{16 + 12 * k} 15L{8 + 12 * k} 22', 3, OAK2) for k in range(3))


# ------------------------------------------------------------------ Clock world: the woody Cuckoo Workshop
@item('clock', 'floor-planks', 'Honey-oak plank floor (tile)', 120, 96, [0, 0], 'tiles both ways; joins run across only')
def _(i):
    o = R(0, 0, 120, 96, 0, OAK, 0)
    o += ''.join(Ln(f'M0 {y}H120', 1.5, OAK2) for y in (0, 24, 48, 72, 96))
    o += Ln('M14 12h22M70 10h16M40 36h30M92 38h14M10 60h18M58 62h26M26 84h20M84 86h22', 1.2, '#e2ba7c')
    return o + E(100, 14, 4, 2.2, 'none', 1.2, 0, '#e2ba7c') + E(22, 62, 4, 2.2, 'none', 1.2, 0, '#e2ba7c')


@item('clock', 'rail-straight', 'Walnut rail, straight', 96, 18, [0, 9], 'butt pieces end to end; studs sit at the joins')
def _(i):
    o = R(1, 2, 94, 14, 5, WALNUT, S) + Ln('M8 5.5H88', T, WALNUT2)
    return o + carved(38, 10) + carved(58, 10, 180) + C(8, 9, 2.6, BRASS, T) + C(88, 9, 2.6, BRASS, T)


@item('clock', 'rail-corner', 'Walnut rail, rounded corner', 44, 44, [0, 0], 'a quarter turn of radius 28 to the rail centre line')
def _(i):
    d = 'M9 43V37A28 28 0 0 1 37 9H43'
    return rope(d, 10, WALNUT) + Ln('M5.5 40V37A31.5 31.5 0 0 1 37 5.5H40', T, WALNUT2) + C(17, 17, 2.6, BRASS, T)


@item('clock', 'rail-end', 'Walnut rail end cap', 22, 22, note='a rounded post where a rail stops')
def _(i):
    return C(11, 11, 8.5, WALNUT, S) + C(11, 11, 3, BRASS, T) + Ln('M5.5 8A6.5 6.5 0 0 1 12 4.5', T, WALNUT2)


@item('clock', 'clock-face', 'Clock face bowl', 320, 320, note='walnut rim, oak ring, cream face (radius 126) with walnut hour marks; hands pivot at the centre')
def _(i):
    o = C(160, 160, 156, WALNUT, S) + Ln('M24 100A148 148 0 0 1 100 24', 2, WALNUT2)
    for k in range(12):
        a = math.pi * k / 6 + math.pi / 12
        o += carved(160 + 148 * math.cos(a), 160 + 148 * math.sin(a), math.degrees(a) + 90, 0.8)
    o += C(160, 160, 140, OAK, S)
    for k in range(16):
        a = math.pi * k / 8
        o += Ln(f'M{f(160 + 127 * math.cos(a))} {f(160 + 127 * math.sin(a))}L{f(160 + 139 * math.cos(a))} {f(160 + 139 * math.sin(a))}', 1.5, OAK2)
    o += C(160, 160, 126, CREAM, S) + C(160, 160, 100, 'none', 2, '#f1e2c4')
    for k in range(12):
        a = math.pi * k / 6
        x, y = 160 + 112 * math.sin(a), 160 - 112 * math.cos(a)
        o += RC(x, y, 6, 17, 2.5, OL, 0, math.degrees(a)) if k % 3 == 0 else C(x, y, 3, OL, 0)
    return o


def hand(length, w):
    """A brass hand pointing up from its pivot, with a spade tip, a ring part-way and a short tail."""
    def fn(i):
        px, py = 20, length + 12
        tip = py - length
        o = P(f'M{px - w / 2} {py + 16}Q{px} {py + 20} {px + w / 2} {py + 16}L{px + w / 2 - 0.8} {tip + 26}L{px - w / 2 + 0.8} {tip + 26}Z', BRASS, S)
        o += P(f'M{px} {tip}C{px + 13} {tip + 12} {px + 12} {tip + 24} {px + 3} {tip + 22}L{px + 5} {tip + 30}H{px - 5}L{px - 3} {tip + 22}'
               f'C{px - 12} {tip + 24} {px - 13} {tip + 12} {px} {tip}Z', BRASS, S)
        o += C(px, tip + 44, w * 0.85, BRASS, S) + C(px, tip + 44, w * 0.32, BRASS2, 0)
        return o + C(px, py, w * 1.3, BRASS, S) + C(px, py, w * 0.5, BRASS2, 0)
    return fn


ITEMS.append(dict(group='clock', id='hand-long', name='Brass hand, long', w=40, h=160, anchor=[20, 132], note='points up; turn it about the anchor', fn=hand(120, 6)))
ITEMS.append(dict(group='clock', id='hand-short', name='Brass hand, short', w=40, h=120, anchor=[20, 92], note='points up; turn it about the anchor', fn=hand(80, 7)))


def cog(r, n, squash=False):
    def fn(i):
        c = r + 4
        o = P(gear(c, c, r, n), BRASS, S) + C(c, c, r * 0.6, 'none', T, BRASS2) + C(c, c, r * 0.3, CREAM, S)
        o += Ln(f'M{f(c - r * 0.52)} {f(c - r * 0.2)}A{f(r * 0.56)} {f(r * 0.56)} 0 0 1 {f(c - r * 0.2)} {f(c - r * 0.52)}', T, BRASS3)
        return G(o, f'translate({c} {c}) scale(1.14 0.88) translate({-c} {-c})') if squash else o
    return fn


for nm, r, n in (('large', 30, 12), ('medium', 22, 10), ('small', 15, 8)):
    ITEMS.append(dict(group='clock', id=f'cog-{nm}', name=f'Brass cog, {nm}', w=2 * r + 8, h=2 * r + 8, anchor=[r + 4, r + 4],
                      note=f'bumper radius {r}; may spin slowly as decor', fn=cog(r, n)))
ITEMS.append(dict(group='clock', id='cog-medium-squash', name='Brass cog, squashed (on a hit)', w=62, h=62, anchor=[26, 26],
                  note='one frame; the same squash (1.14 x 0.88) works for every bumper', fn=lambda i: G(cog(22, 10, True)(i), 'translate(5 5)')))


def pinecone(i):
    o = C(20, 6, 3.4, 'none', 4.6) + C(20, 6, 3.4, 'none', 2, BRASS) + P('M20 9C33 12 37 28 33 40C30 49 24 54 20 54C16 54 10 49 7 40C3 28 7 12 20 9Z', '#b9744c', S)
    o += P('M8 40C12 50 28 50 32 40C30 49 24 54 20 54C16 54 10 49 8 40Z', '#96553a', 0)
    for y, hw in ((19, 9), (27, 12), (35, 12), (43, 9)):
        o += Ln(f'M{20 - hw} {y}q{hw / 2} 6 {hw} 0q{hw / 2} 6 {hw} 0', T, '#7a4e32')
    return o + Ln('M11 18Q13 13 18 12', T, '#d99a6e')


ITEMS.append(dict(group='clock', id='pinecone', name='Pine-cone weight', w=40, h=58, anchor=[20, 32], note='bumper: an oval about 26 x 44', fn=pinecone))
ITEMS.append(dict(group='clock', id='pinecone-squash', name='Pine-cone weight, squashed', w=46, h=58, anchor=[23, 32], note='one frame',
                  fn=lambda i: G(pinecone(i), 'translate(23 32) scale(1.14 0.88) translate(-20 -32)')))


@item('clock', 'pendulum', 'Pendulum gate', 48, 150, [24, 12], 'swings about the anchor; the brass bob (radius 17) is the part that blocks')
def _(i):
    return (rope('M24 12V112', 3.5, '#96553a') + C(24, 12, 6, BRASS, S) + C(24, 12, 2, BRASS2, 0) + C(24, 126, 17, BRASS, S)
            + P('M11 133A17 17 0 0 0 37 133A20 20 0 0 1 11 133Z', BRASS2, 0) + C(24, 126, 17, 'none', S)
            + leafpair(24, 127, 0, 0.8, OL, 1.6) + Ln('M13 119A12 12 0 0 1 21 112', T, BRASS3))


@item('clock', 'gable', 'Cuckoo-clock gable', 360, 110, [180, 110], 'the roofline that sits behind the top of the clock bowl')
def _(i):
    o = P('M14 108L180 14L346 108Z', '#7a5036', S)
    o += P('M6 110L180 4L354 110L340 110L180 22L20 110Z', WALNUT, S)
    o += ''.join(C(x, y, 2.6, BRASS, T) for x, y in ((60, 80), (120, 46), (240, 46), (300, 80)))
    return o + C(180, 66, 15, '#5a3d2b', S) + C(180, 66, 15, 'none', 5, WALNUT) + C(180, 66, 17.5, 'none', S) + leafpair(180, 96, 0, 1.0)


@item('clock', 'cuckoo', 'Cuckoo (for the win)', 72, 64, [10, 40], 'pops out on its little arm from the gable window')
def _(i):
    o = rope('M4 40H30', 4, WALNUT) + P('M52 40L66 50L50 50Z', '#8fb8d9', S)
    o += E(40, 36, 19, 17, '#a9cfe6', S) + P('M24 42C28 52 52 52 56 42C54 50 48 53 40 53C32 53 26 50 24 42Z', '#8fb8d9', 0)
    o += E(45, 40, 9, 6.5, '#8fb8d9', T, 20) + P('M22 31L11 34.5L22 38Z', '#f2903d', S)
    o += E(30, 31, 1.9, 3, OL, 0) + E(34, 37, 3, 2, '#ffb0c0', 0) + P('M38 19q3 -7 8 -4q-4 2 -3 6Z', '#a9cfe6', T)
    return o


@item('clock', 'wall', 'Carved walnut wall (background)', 360, 780, [0, 0], 'fills the screen behind the course; stretch or repeat the middle')
def _(i):
    o = R(0, 0, 360, 780, 0, WALL, 0) + R(0, 150, 360, 5, 0, '#7a5036', 0) + R(0, 700, 360, 5, 0, '#7a5036', 0)
    for k, (x, y, r) in enumerate(((30, 230, -30), (330, 250, 30), (26, 420, 20), (336, 470, -20), (40, 600, -15), (324, 620, 25),
                                   (60, 40, 10), (300, 60, -10), (70, 740, -20), (290, 744, 20))):
        o += leafpair(x, y, r, 1.3, '#7a5036', 2)
    return o


@item('clock', 'header-cuckoo-house', 'Header ornament: tiny cuckoo house', 44, 44, [22, 40], 'sits on the top right corner of the title plate')
def _(i):
    return (R(10, 18, 24, 22, 3, WALNUT, S) + P('M4 22L22 5L40 22L34 22L22 11L10 22Z', '#7a5036', S) + C(22, 28, 6, '#5a3d2b', S)
            + C(22, 29, 3, '#a9cfe6', 0) + P('M22 28.5l-4 1.5l4 1.5Z', '#f2903d', 0) + C(22, 8, 2, BRASS, T))


# ------------------------------------------------------------------ the cast (from the closet kit, posed)
ARM_L = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z'
ARM_R = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z'
UP_L = 'M84,160 C64,158 40,160 22,150 C14,146 6,150 6,158 C6,167 16,172 26,172 C40,174 52,178 62,190 Z'
UP_R = 'M116,160 C136,158 160,160 178,150 C186,146 194,150 194,158 C194,167 184,172 174,172 C160,174 148,178 138,190 Z'
CAST_VB = (-50, -50, 300, 300)
HAND_R, REACH_HAND_R = '<ellipse cx="160" cy="203" rx="13" ry="11"/>', '<ellipse cx="180" cy="209" rx="12" ry="10.5"/>'
REACH_L = 'M84,159 C66,157 44,170 28,190 C22,198 10,200 10,209 C10,219 22,222 30,218 C42,212 52,202 62,190 Z'


def friend(who, pid, up_l=False, up_r=False, hat='', reach=False):
    t = open(os.path.join(HERE, f'_{who}.svg'), encoding='utf-8').read()
    t = t[t.index('>') + 1:t.rindex('</svg>')]
    t = re.sub(r'\bv\d+_', pid + '_', t)                      # every id unique to this drawing
    if up_l:
        t = t.replace(ARM_L, UP_L).replace('<ellipse cx="40" cy="203" rx="13" ry="11"/>', '<ellipse cx="15" cy="160" rx="10" ry="9"/>')
    if reach:   # the longer arm: move its hand patch out to the arm's new end so it stays joined (2026-12-29)
        t = t.replace(ARM_L, REACH_L).replace('<ellipse cx="40" cy="203" rx="13" ry="11"/>', '<ellipse cx="20" cy="209" rx="12" ry="10.5"/>')
    if up_r:
        t = t.replace(ARM_R, UP_R).replace('<ellipse cx="160" cy="203" rx="13" ry="11"/>', '<ellipse cx="185" cy="160" rx="10" ry="9"/>')
    if hat:
        a = t.index('<g transform="translate(110 50) rotate(10) scale(1.05)">')
        b = t.index('</g>', a) + 4
        t = t[:a] + hat + t[b:]
    return t


def golf_hat():
    o = ('<g transform="translate(104 46)"><circle r="17" fill="#fffaf2"/>'
         '<path d="M-15.6 6.6A17 17 0 0 0 15.6 6.6A21 21 0 0 1 -15.6 6.6Z" fill="#e6ddd0"/>'
         '<circle r="17" fill="none" stroke="#7a4e32" stroke-width="3.6"/>')
    o += ''.join(f'<circle cx="{x}" cy="{y}" r="1.7" fill="#d9cfc0"/>' for x, y in ((-6, -6), (2, -9), (8, -3), (-2, -1), (5, 4), (-8, 2)))
    return o + '</g>'


def putter(x0, y0, x1, y1, flip=1):
    """Grip end at (x0, y0), head on the ground at (x1, y1); the blade points to the side given by flip."""
    gx, gy = x0 + (x1 - x0) * 0.26, y0 + (y1 - y0) * 0.26
    o = (f'<path d="M{x0} {y0}L{x1} {y1}" fill="none" stroke="#7a4e32" stroke-width="9" stroke-linecap="round"/>'
         f'<path d="M{x0} {y0}L{x1} {y1}" fill="none" stroke="#d6dae2" stroke-width="3.6" stroke-linecap="round"/>'
         f'<path d="M{x0} {y0}L{f(gx)} {f(gy)}" fill="none" stroke="#7a4e32" stroke-width="11" stroke-linecap="round"/>'
         f'<path d="M{x0} {y0}L{f(gx)} {f(gy)}" fill="none" stroke="#ee5a4c" stroke-width="5.6" stroke-linecap="round"/>')
    return o + (f'<path d="M{x1 - 3 * flip} {y1 - 7}H{x1 + 24 * flip}Q{x1 + 30 * flip} {y1 - 7} {x1 + 30 * flip} {y1 - 1}V{y1 + 4}H{x1 - 3 * flip}Z" '
                f'fill="#f5c84c" stroke="#7a4e32" stroke-width="3.6" stroke-linejoin="round"/>')


def hand_flag(x, y0, y1, side=-1):
    o = (f'<path d="M{x} {y1}V{y0}" fill="none" stroke="#7a4e32" stroke-width="9.5" stroke-linecap="round"/>'
         f'<path d="M{x} {y1}V{y0}" fill="none" stroke="#fff8e8" stroke-width="4.4" stroke-linecap="round"/>')
    o += (f'<path class="flag-cloth" d="M{x + 3 * side} {y0 + 2}L{x + 52 * side} {y0 + 18}L{x + 3 * side} {y0 + 36}Z" fill="#ee5a4c" stroke="#7a4e32" '
          f'stroke-width="4" stroke-linejoin="round"/>')
    return o + f'<circle cx="{x}" cy="{y0 - 2}" r="5.5" fill="#f5c84c" stroke="#7a4e32" stroke-width="3"/>'


def paw(x, y, col, rx=12, ry=10):
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{col}" stroke="#7a4e32" stroke-width="3.6"/>'


def big_ball(x, y, r=12):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffaf2" stroke="#7a4e32" stroke-width="3.6"/>'
            + ''.join(f'<circle cx="{x + dx}" cy="{y + dy}" r="1.5" fill="#d9cfc0"/>' for dx, dy in ((-3, -3), (3, -1), (-1, 3))))


def cheer_marks(x, y, flip=1):
    return ''.join(f'<path d="M{x} {y}l{dx * flip} {dy}" fill="none" stroke="#f5c84c" stroke-width="4.5" stroke-linecap="round"/>'
                   for x, y, dx, dy in ((x, y, 10, -12), (x + 14 * flip, y + 8, 14, -6), (x - 12 * flip, y - 4, 2, -15)))


def cast(iid, name, note):
    def deco(fn):
        ITEMS.append(dict(group='cast', id=iid, name=name, w=CAST_VB[2], h=CAST_VB[3], vb=CAST_VB, anchor=[100, 236],
                          note=note + ' The body is house size: 200 units wide kit, feet at the anchor.', fn=fn))
        return fn
    return deco


@cast('capy-idle', 'Capy, host: idle', 'Golf ball on the head, putter in the right paw.')
def _(i):
    return friend('capy', i, hat=golf_hat()) + putter(160, 172, 166, 232) + paw(160, 201, '#9c6b45')


@cast('capy-cheer', 'Capy, host: cheer', 'Both arms up, putter raised. Use for a sink and the ta-da.')
def _(i):
    return putter(184, 164, 214, 62, -1) + friend('capy', i, True, True, golf_hat()) + cheer_marks(206, 30) + cheer_marks(-6, 30, -1)


@cast('capy-putt', 'Capy, host: putting', 'Leaning in, putter on the ground beside a ball.')
def _(i):
    return (G(friend('capy', i, hat=golf_hat()), 'rotate(5 100 236)') + putter(152, 176, 180, 232) + paw(155, 200, '#9c6b45')
            + big_ball(226, 227, 11))


@cast('mabel-flag', 'Mabel, Clock caddie: holding the flag', 'Stands by the cup with the flag out of the way.')
def _(i):
    return hand_flag(34, -34, 234) + friend('mabel', i) + paw(36, 202, '#efe3d6', 11, 9)


@cast('mabel-cheer', 'Mabel, Clock caddie: cheer', 'Both arms up, flag waving.')
def _(i):
    return G(hand_flag(0, -98, 6), 'translate(14 162) rotate(-6)') + friend('mabel', i, True, True) + cheer_marks(204, 40)


@cast('mabel-roll', 'Mabel, Clock caddie: rolling the ball back', 'Leaning forward, the ball rolling away to the player.')
def _(i):
    marks = '<path d="M-6 218h10M-4 229h9M-8 240h10" fill="none" stroke="#d9ad6e" stroke-width="4" stroke-linecap="round"/>'
    return G(friend('mabel', i, reach=True), 'rotate(-6 100 236)') + marks + big_ball(-26, 228, 12)


def face_circle(who, hat):
    def fn(i):
        body = G(friend(who, i, hat=hat), 'translate(10.4 30.4)')
        return (f'<clipPath id="{i}-clip"><circle cx="110.4" cy="110.4" r="104"/></clipPath><circle cx="110.4" cy="110.4" r="104" fill="#fff1d6"/>'
                f'<g clip-path="url(#{i}-clip)">{body}</g><circle cx="110.4" cy="110.4" r="104" fill="none" stroke="#7a4e32" stroke-width="8"/>')
    return fn


ITEMS.append(dict(group='cast', id='capy-face', name='Capy, host: face circle', w=220.8, h=220.8, anchor=[110.4, 110.4],
                  note='the corner of every hole; framed like COZY_VISIT.portrait', fn=face_circle('capy', golf_hat())))
ITEMS.append(dict(group='cast', id='mabel-face', name='Mabel: face circle', w=220.8, h=220.8, anchor=[110.4, 110.4],
                  note='for her tip bubble', fn=face_circle('mabel', '')))
ITEMS.append(dict(group='props', id='golf-ball-hat', name="Capy's golf-ball head-piece", w=44, h=44, anchor=[22, 22],
                  note='goes where the yuzu sits: translate(104 46) inside the face group', fn=lambda i: G(golf_hat(), 'translate(-82 -24)')))
ITEMS.append(dict(group='props', id='putter', name='Putter', w=60, h=120, anchor=[14, 10], note='grip at the anchor; cast units',
                  fn=lambda i: putter(14, 10, 22, 108)))
ITEMS.append(dict(group='props', id='caddie-flag', name='Flag for a caddie to hold', w=70, h=230, anchor=[60, 222], note='cast units; cloth has class flag-cloth',
                  fn=lambda i: hand_flag(60, 12, 222)))


# ------------------------------------------------------------------ UI
def card(w, h, r=22):
    return (R(4, 8, w - 8, h - 12, r, '#7a4e32', 0, 0).replace('fill="#7a4e32"', 'fill="#7a4e32" opacity="0.25"')
            + R(4, 4, w - 8, h - 12, r, '#fffaf3', 3))


def pill(x, y, w, h, fill='#fffaf3'):
    return R(x, y, w, h, h / 2, fill, 2.5)


@item('ui', 'hole-card', 'Hole card', 300, 196, note='text goes in by code: the cheer, strokes and par in the two pills, and the Next hole button')
def _(i):
    o = card(300, 196) + G(ITEMS_BY['header-cuckoo-house']['fn']('x'), 'translate(244 -2) scale(1.1)')
    o += Ln('M40 70H260', 2, '#f1e2c4') + pill(46, 84, 96, 34) + pill(158, 84, 96, 34)
    return o + R(70, 132, 160, 42, 21, BRASS, 3) + Ln('M86 140H214', 2.5, BRASS3)


@item('ui', 'skip-button', 'Skip hole button', 156, 44, note='small and quiet; shown from par + 3')
def _(i):
    return pill(3, 3, 150, 36) + Ln('M122 14l8 7l-8 7M132 14l8 7l-8 7', 3)


@item('ui', 'world-card', 'World card', 320, 420, note='nine hole chips (strokes go in by code), the total pill, then three buttons')
def _(i):
    o = card(320, 420) + Ln('M40 78H280', 2, '#f1e2c4')
    for k in range(9):
        x, y = 62 + (k % 3) * 98, 122 + (k // 3) * 60
        o += R(x - 38, y - 22, 76, 44, 12, '#fff1d6', 2.5) + C(x - 22, y, 8, CREAM, 2)
    o += pill(80, 284, 160, 38, '#fff1d6')
    o += R(26, 344, 82, 40, 20, '#fffaf3', 2.5) + R(119, 344, 82, 40, 20, '#fffaf3', 2.5) + R(212, 344, 82, 40, 20, BRASS, 3)
    return o


def sign(emblem, col):
    def fn(i):
        o = rope('M36 62V84', 6, WALNUT, 2.5) + C(36, 36, 30, col, 3) + C(36, 36, 24.5, 'none', 2, '#fffaf3')
        return o + emblem
    return fn


L3 = 2.5
EMB = {
    'clock': ('Clock world', '#f5c84c', C(36, 36, 17, CREAM, L3) + Ln('M36 36V25M36 36L44 40', 3) + C(36, 36, 2.4, OL, 0)),
    'train': ('Train station', '#ee8a6a', R(22, 26, 28, 20, 5, '#e8554a', L3) + R(26, 18, 10, 9, 2, '#e8554a', L3) + R(40, 14, 6, 13, 2, '#5a4a52', L3)
              + C(28, 48, 5, CREAM, L3) + C(44, 48, 5, CREAM, L3) + R(26, 30, 9, 8, 2, '#d9f2fb', 2)),
    'chocolate': ('Chocolate box', '#e9a3b0', R(20, 22, 32, 28, 6, '#b5483f', L3) + R(24, 26, 24, 20, 3, CREAM, 2)
                  + ''.join(C(x, y, 4.2, c, 1.8) for x, y, c in ((30.5, 31.5, '#8e5a3c'), (41.5, 31.5, '#f3d9b0'), (30.5, 41, '#c98a5a'), (41.5, 41, '#8e5a3c')))),
    'castle': ('Castle', '#b9c2d6', P('M24 52V28H28V32H33V28H39V32H44V28H48V52Z', '#e3e6ee', L3) + P('M32 52V44A4 4 0 0 1 40 44V52Z', '#8a5a3c', 2)
               + Ln('M36 28V15', 2.5) + P('M36.5 15L46 18.5L36.5 22Z', RED, 2)),
    'treetop': ('Treetop', '#bfe0a0', R(33, 40, 6, 14, 2, '#b9814f', L3) + P(scallop(36, 31, 17, 15, 8, 0.3), '#7cc46a', L3) + C(31, 30, 2, '#5aa648', 0) + C(41, 34, 2, '#5aa648', 0)),
    'space': ('Space and the moon', '#6f76b8', E(36, 37, 22, 6.5, 'none', 3.5, -18, '#ffe9a3') + C(36, 36, 12, '#f2a03d', L3)
              + P('M26.5 43.5A22 6.5 -18 0 0 57 30.5', 'none', 0) + C(22, 22, 1.8, CREAM, 0) + C(52, 50, 1.6, CREAM, 0)),
    'tea': ('Tea party', '#f6c8a8', E(36, 50, 17, 4.5, CREAM, L3) + Ln('M49 34q9 0 6 8q-2 4 -8 3', 3) + P('M22 30H50C50 44 44 48 36 48C28 48 22 44 22 30Z', CREAM, L3)
            + E(36, 30, 14, 3.5, '#d98f4a', 2)),
    'harbour': ('Harbour', '#9fd0e8', P('M30 52L33 24H39L42 52Z', CREAM, L3) + R(31, 17, 10, 8, 2, '#ffe57a', L3) + P('M29 17L36 10L43 17Z', RED, L3)
                + R(31.5, 32, 9, 5, 0, RED, 0) + Ln('M20 54q4 -4 8 0t8 0t8 0t8 0', 2.5, '#fffaf3')),
    'carousel': ('Carousel', '#f3b7c6', Ln('M26 34V48M36 34V48M46 34V48', 2.5) + P('M18 34L36 18L54 34Q49.5 39 45 34Q40.5 39 36 34Q31.5 39 27 34Q22.5 39 18 34Z', CREAM, L3)
                 + C(36, 15.5, 2.8, BRASS, 2) + R(21, 47, 30, 7, 3, BRASS, L3)),
}
for k, (nm, col, emb) in EMB.items():
    ITEMS.append(dict(group='ui', id=f'sign-{k}', name=f'World sign: {nm}', w=72, h=88, anchor=[36, 84], note='no locks, no stars; every world is open', fn=sign(emb, col)))
MAP_POS = [(92, 96), (214, 150), (116, 232), (250, 290), (104, 356), (236, 428), (96, 494), (226, 560), (130, 632)]


@item('ui', 'world-map', 'World map (the path only)', 360, 720, [0, 0], 'place the nine signs with their anchors on the MAP_POS points in the manifest')
def _(i):
    o = R(0, 0, 360, 720, 0, '#fbf0dc', 0)
    for k, (x, y) in enumerate(((40, 60), (320, 190), (36, 300), (326, 420), (40, 560), (316, 680), (180, 20), (190, 700))):
        o += E(x, y, 46 + 6 * (k % 3), 20, '#f5e6c8', 0)
    d = 'M' + ' '.join(f'{"" if k == 0 else "L"}{x} {y}' for k, (x, y) in enumerate(MAP_POS))
    d = smooth(MAP_POS + MAP_POS[-2:0:-1])
    o += f'<path d="M{MAP_POS[0][0]} {MAP_POS[0][1]}' + ''.join(f'Q{(a[0] + b[0]) / 2 + (30 if k % 2 else -30)} {(a[1] + b[1]) / 2 - 26} {b[0]} {b[1]}'
                                                             for k, (a, b) in enumerate(zip(MAP_POS, MAP_POS[1:]))) + \
         '" fill="none" stroke="#d9ad6e" stroke-width="5" stroke-dasharray="1 12"/>'
    for x, y in MAP_POS:
        o += E(x, y + 2, 24, 7, '#ead3a8', 0)
    return o


# ------------------------------------------------------------------ how to play
def touch(x, y):
    return C(x, y, 15, 'none', 2.5, '#d9ad6e') + C(x, y, 9, '#fff1d6', 2.5)


def frame(inner):
    return lambda i: R(4, 4, 192, 192, 24, OAK, 3) + ''.join(Ln(f'M6 {y}H194', 1.5, OAK2) for y in (52, 100, 148)) + inner + R(4, 4, 192, 192, 24, 'none', 3)


BALL2 = lambda x, y: G(ITEMS_BY['ball']['fn']('b'), f'translate({x - 18} {y - 18}) scale(1.5)')
ITEMS_BY = {}
HOWTO = [
    ('howto-1-pull', 'How to play 1: pull back', 'Drag back from anywhere',
     lambda: BALL2(100, 78) + Ln('M100 96L100 150', 3, OL, 'stroke-dasharray="2 9"') + touch(100, 162) + Ln('M126 112V150M116 140L126 151L136 140', 4.5)
     + ''.join(C(100, 62 - 12 * k, 3, '#7cc46a' if k < 2 else '#ffc94a', T) for k in range(4))),
    ('howto-2-release', 'How to play 2: let go', 'Let go to putt',
     lambda: G(ITEMS_BY['cup']['fn']('c'), 'translate(80 46)') + G(ITEMS_BY['flag']['fn']('f'), 'translate(92.8 13.8) scale(0.9)') + BALL2(100, 116)
     + Ln('M90 138V154M100 142V162M110 138V154', 3.5, OAK2) + touch(150, 168) + Ln('M139 150l-7 -9M161 150l7 -9M150 146v-11', 3, BRASS2)),
    ('howto-3-cancel', 'How to play 3: tap to cancel', 'Changed your mind? Drag back to the start',
     lambda: BALL2(100, 78) + Ln('M100 150V108M91 118L100 107L109 118', 4.5) + touch(100, 162) + C(100, 78, 24, 'none', 2.5, '#d9ad6e').replace('/>', ' stroke-dasharray="5 6"/>')
     + Ln('M136 70l14 14M150 70l-14 14', 5, RED)),
]
for hid, nm, cap, fn in HOWTO:
    ITEMS.append(dict(group='howto', id=hid, name=nm, w=200, h=200, anchor=[100, 100], note=f'caption: "{cap}"', caption=cap, fn=frame(None) if False else (lambda fn: (lambda i: frame(fn())(i)))(fn)))


# ------------------------------------------------------------------ an assembled hole, to see the pieces together
def scene():
    g = lambda iid, x, y, rot=0, s=1: G(ITEMS_BY[iid]['fn'](iid + '-m'), f'translate({x} {y}) rotate({rot}) scale({s}) translate({-ITEMS_BY[iid]["anchor"][0]} {-ITEMS_BY[iid]["anchor"][1]})')
    o = ITEMS_BY['wall']['fn']('w') + g('gable', 180, 236)
    lane = 'M126 440H234V690Q234 700 224 700H136Q126 700 126 690Z'
    floor = ''.join(G(ITEMS_BY['floor-planks']['fn']('p'), f'translate({x} {y})') for x in (120, 240) for y in (432, 528, 624))
    o += f'<clipPath id="scene-lane"><path d="{lane}"/></clipPath><g clip-path="url(#scene-lane)">{floor}</g>'
    o += g('clock-face', 180, 330)
    o += ('<clipPath id="scene-throat"><path clip-rule="evenodd" d="M0 0H360V780H0ZM180 203A127 127 0 1 0 180 457A127 127 0 1 0 180 203Z"/></clipPath>'
          '<clipPath id="scene-throat-box"><rect x="127" y="436" width="106" height="64"/></clipPath>'
          f'<g clip-path="url(#scene-throat-box)"><g clip-path="url(#scene-throat)">{floor}</g></g>')
    o += C(180, 330, 126, 'none', S) + rope('M120 453V690Q120 706 136 706H224Q240 706 240 690V453', 10, WALNUT) + ''.join(C(x, y, 2.6, BRASS, T) for x, y in ((120, 492), (240, 492), (120, 580), (240, 580), (120, 660), (240, 660)))
    o += g('hand-long', 180, 330, 160, 0.82) + g('hand-short', 180, 330, -100, 0.82)
    o += g('pinecone', 138, 262, -20) + g('pinecone', 142, 404, 15) + g('cog-medium', 250, 330) + g('cup', 208, 250) + g('flag', 208, 250)
    o += g('pendulum', 196, 500, 38, 0.9) + g('tee-mat', 180, 660) + g('aim-dots', 180, 644, -6) + g('ball', 180, 660)
    return o


def main():
    for it in ITEMS:
        ITEMS_BY[it['id']] = it
    man = []
    ids = set()
    for it in ITEMS:
        os.makedirs(os.path.join(ART, it['group']), exist_ok=True)
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        inner = it['fn'](it['id'])
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]}" height="{vb[3]}">'
               f'<g stroke-linejoin="round" stroke-linecap="round">{inner}</g></svg>')
        assert 'Gradient' not in svg and '<text' not in svg and 'filter' not in svg, it['id']
        for m in re.findall(r'\bid="([^"]+)"', svg):
            assert m not in ids, ('duplicate id', m, it['id'])
            ids.add(m)
        open(os.path.join(ART, it['group'], it['id'] + '.svg'), 'w', encoding='utf-8', newline='\n').write(svg)
        e = dict(id=it['id'], group=it['group'], name=it['name'], svg=f'{it["group"]}/{it["id"]}.svg', viewBox=list(vb), anchor=it['anchor'], note=it['note'])
        if it.get('caption'):
            e['caption'] = it['caption']
        man.append(e)
    sc = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 110 360 640" width="360" height="640"><g stroke-linejoin="round" stroke-linecap="round">{scene()}</g></svg>')
    open(os.path.join(ART, 'mock-clock-hole.svg'), 'w', encoding='utf-8', newline='\n').write(sc)
    json.dump(dict(about='Teeny Golf art, batch 1. Course pieces are in course units (course box 360 x 600, 2-unit outline). anchor is the point to place or '
                         'turn a piece by, in its own viewBox. Cast drawings use the closet kit body (200 units wide) in a wider viewBox.',
                   mapPositions=MAP_POS, worldOrder=list(EMB), items=man),
              open(os.path.join(ART, 'manifest.json'), 'w', encoding='utf-8', newline='\n'), indent=1)

    css = '''@font-face{font-family:Fredoka;src:url(fredoka-latin-1.woff2) format("woff2");font-weight:300 700}
*{box-sizing:border-box}html,body{margin:0}
body{width:390px;font-family:Fredoka,"Segoe UI",sans-serif;color:#5a4636;padding:14px 12px 18px;background:#f3e6d0}
.plate{background:#fffaf3;border:3px solid #7a4e32;border-radius:18px;box-shadow:0 4px 0 rgba(122,78,50,.25);text-align:center;padding:7px 10px 8px;margin:0 auto 12px;width:300px}
.plate h1{font-size:24px;font-weight:600;margin:0;color:#7a4e32;line-height:1.15}.plate p{margin:1px 0 0;font-size:12.5px;color:#8a6a55}
h2{font-size:15px;font-weight:600;color:#7a4e32;margin:14px 2px 6px}.note{font-size:11.5px;color:#8a6a55;margin:-3px 2px 7px}
.grid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:flex-end}
.card{background:#fffaf3;border:2px solid #7a4e32;border-radius:12px;padding:8px 8px 6px;display:flex;flex-direction:column;align-items:center;max-width:366px}
.card b{font-weight:500;font-size:11px;line-height:1.15;margin-top:5px;text-align:center;max-width:150px}
.card img{display:block}'''

    def pg(title, body):
        body = body.replace('.svg"', f'.svg?v={int(time.time())}"')
        return f'<!doctype html><meta charset="utf-8"><title>{title}</title><style>{css}</style>{body}'

    def show(iid, k, bg=''):
        it = ITEMS_BY[iid]
        vb = it.get('vb', (0, 0, it['w'], it['h']))
        return (f'<div class="card" style="{bg}"><img src="../{it["group"]}/{iid}.svg" style="width:{f(vb[2] * k)}px;height:{f(vb[3] * k)}px">'
                f'<b>{it["name"]}</b></div>')

    oak = 'background:#ecc88e'
    body = '<div class="plate"><h1>Teeny Golf: course art</h1><p>shared kit and the Cuckoo Workshop</p></div>'
    body += ('<h2>All together</h2><div class="note">The pieces below, put together as one Clock hole (to check the look, not a real hole).</div>'
             '<img src="../mock-clock-hole.svg" style="width:330px;display:block;margin:0 auto;border:3px solid #7a4e32;border-radius:22px">')
    body += '<h2>Shared course kit</h2><div class="note">Shown three times game size, on the plank floor.</div><div class="grid">'
    body += ''.join(show(i, 3, oak) for i in ('ball', 'ball-squash', 'ball-sink', 'cup', 'flag', 'tee-mat', 'aim-dots', 'power-ring-green',
                                             'power-ring-yellow', 'power-ring-orange', 'slope-chevrons'))
    body += '</div><h2>Clock world</h2><div class="note">Bumpers and moving parts at twice game size.</div><div class="grid">'
    body += ''.join(show(i, 2, oak) for i in ('cog-large', 'cog-medium', 'cog-small', 'cog-medium-squash', 'pinecone', 'pinecone-squash', 'pendulum',
                                             'hand-long', 'hand-short', 'rail-straight', 'rail-corner', 'rail-end', 'floor-planks'))
    body += show('cuckoo', 2.4) + show('header-cuckoo-house', 2.4) + show('clock-face', 1) + show('gable', 0.95) + show('wall', 0.4) + '</div>'
    open(os.path.join(HERE, 'sheet-course.html'), 'w', encoding='utf-8').write(pg('Course art', body))

    body = '<div class="plate"><h1>Teeny Golf: cast</h1><p>Capy the host and Mabel the Clock caddie</p></div><h2>Capy, the host</h2><div class="grid">'
    body += ''.join(show(i, 0.58) for i in ('capy-idle', 'capy-cheer', 'capy-putt')) + show('capy-face', 0.5)
    body += '</div><h2>Mabel, the Clock caddie</h2><div class="grid">' + ''.join(show(i, 0.58) for i in ('mabel-flag', 'mabel-cheer', 'mabel-roll')) + show('mabel-face', 0.5)
    body += '</div><h2>New props</h2><div class="grid">' + show('golf-ball-hat', 2) + show('putter', 1) + show('caddie-flag', 0.6) + '</div>'
    open(os.path.join(HERE, 'sheet-cast.html'), 'w', encoding='utf-8').write(pg('Cast', body))

    body = '<div class="plate"><h1>Teeny Golf: screens</h1><p>cards, the world map and how to play</p></div>'
    lab = 'position:absolute;left:0;right:0;text-align:center;color:#7a4e32;font-weight:600'
    body += ('<h2>Hole card</h2><div class="note">The words are put in by the game; shown here as an example.</div>'
             '<div style="position:relative;width:300px;height:196px;margin:0 auto"><img src="../ui/hole-card.svg" style="width:300px">'
             f'<div style="{lab};top:26px;font-size:24px">Hole in one!</div><div style="{lab};top:91px;font-size:14px;left:46px;right:158px">Strokes 1</div>'
             f'<div style="{lab};top:91px;font-size:14px;left:158px;right:46px">Par 3</div><div style="{lab};top:141px;font-size:17px">Next hole</div></div>'
             '<div style="position:relative;width:156px;height:44px;margin:8px auto 0"><img src="../ui/skip-button.svg" style="width:156px">'
             f'<div style="{lab};top:10px;font-size:14px;right:36px">Skip hole</div></div>')
    body += '<h2>World card</h2><div style="position:relative;width:320px;height:420px;margin:0 auto"><img src="../ui/world-card.svg" style="width:320px">'
    body += f'<div style="{lab};top:30px;font-size:24px">Cuckoo Workshop</div>'
    for k, sv in enumerate((2, 3, 1, 4, 3, 2, 3, 5, 3)):
        x, y = 62 + (k % 3) * 98, 122 + (k // 3) * 60
        body += f'<div style="position:absolute;left:{x - 12}px;top:{y - 11}px;font-size:16px;font-weight:600;color:#7a4e32;width:40px;text-align:center">{sv}</div>'
        body += f'<div style="position:absolute;left:{x - 30}px;top:{y - 8}px;font-size:10px;font-weight:600;color:#8a6a55;width:16px;text-align:center">{k + 1}</div>'
    body += (f'<div style="{lab};top:293px;font-size:15px">26 strokes, par 26</div><div style="{lab};top:356px;font-size:12px;left:26px;right:212px">Admire it</div>'
             f'<div style="{lab};top:356px;font-size:12px;left:119px;right:119px">Play again</div><div style="{lab};top:356px;font-size:12px;left:212px;right:26px">Next world</div></div>')
    body += '<h2>World map</h2><div class="note">Nine open worlds on one page: no locks and no stars.</div>'
    body += '<div style="position:relative;width:360px;height:720px;margin:0 auto;border:3px solid #7a4e32;border-radius:22px;overflow:hidden"><img src="../ui/world-map.svg" style="width:360px;display:block">'
    for (k, (nm, col, emb)), (x, y) in zip(EMB.items(), MAP_POS):
        body += f'<img src="../ui/sign-{k}.svg" style="position:absolute;left:{x - 36}px;top:{y - 84}px;width:72px">'
        body += f'<div style="position:absolute;left:{x - 70}px;top:{y + 4}px;width:140px;text-align:center;font-size:12px;font-weight:600;color:#7a4e32"><span style="background:#fbf0dc;border-radius:8px;padding:0 5px">{nm}</span></div>'
    body += '<img src="../cast/capy-face.svg" style="position:absolute;left:284px;top:640px;width:64px"></div>'
    body += '<h2>How to play</h2><div class="grid">'
    for hid, nm, cap, fn in HOWTO:
        body += f'<div class="card"><img src="../howto/{hid}.svg" style="width:106px"><b style="max-width:106px">{cap}</b></div>'
    body += '</div>'
    open(os.path.join(HERE, 'sheet-screens.html'), 'w', encoding='utf-8').write(pg('Screens', body))
    print(len(ITEMS), 'items', sorted({i['group'] for i in ITEMS}))


if __name__ == '__main__':
    main()
