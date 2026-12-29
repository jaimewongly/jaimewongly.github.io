# Teeny Golf art, worlds 17 and 18: the Lantern Night Market and the Music Room (briefs: ../world17-brief.md, ../world18-brief.md).
# Run: python world17_18.py            writes the art and merges it into manifest.json (repeatable; it only replaces its own entries)
#      python world17_18.py render     also renders contact-sheet-market.png and contact-sheet-music.png (its own little server, port 9147)
# It uses batch4.py's helpers and writes ONLY its own files: market/*, music/*, ui/sign-market.svg, ui/sign-music.svg, the two
# mock holes and the two sheet pages. It never touches ui/world-map.svg, mapPositions or worldOrder (Mr. Picky 3 owns those).
#
# Drawings reused from the other arcade games (Jaime: the town should feel connected). They are the same drawings, ported
# from the games' JavaScript, resized, with the outline kept at the golf weight:
#   lantern-festival/js/art.js   lantern() sleepy / awake / joyful, skyLantern(), sparkle(), the roof-tile cap of wall(), lightString()
#   arcade/js/town-art.js        lanternPavilion(), B_lantern (the stall lamps), B_gramophone, the notes of B_crank
#   fins-and-frosting/js/stickers.js   the Koi
#   circus-tents/js/art.js       the drum
#   Teeny Golf's own carousel music note
import math, os, random, re, sys
import golf
import batch4 as b4
from batch4 import *

N0 = len(b4.MINE)
add, bumper, BY, K = b4.add, b4.bumper, b4.BY, b4.K
W17 = dict(name='Lantern Night Market', caddie='jingles', caddiePrefix='jingles-market', flagCloth='#ff7f66', floor='market-floor', wall='market-wall',
           prop='paper fan', outfit='lantern-red scarf')
W18 = dict(name='Music Room', caddie='lion', caddiePrefix='lion-music', flagCloth='#d9534f', floor='music-floor', wall='music-wall',
           prop="conductor's baton", outfit='red velvet bow tie')
b4.WORLDS['market'] = W17
b4.WORLDS['music'] = W18


def n(v):
    return ('%.4f' % v).rstrip('0').rstrip('.')


def restroke(body, k):
    return re.sub(r'(stroke-width=")([0-9.]+)', lambda m: m.group(1) + n(float(m.group(2)) * k), body)


# ================================================================== ported drawings
# ---- Lantern Festival (cell units: a lantern sits in a 1 x 1 cell with its centre at 0,0)
LF = dict(paper='#f3e6cf', paperRib='#d6c09f', lit='#ff7f66', litRib='#e2604e', cap='#c99560', cheek='#ffb0c0', cheekOnRed='#ffc9c0',
          tassel='#ffd36e', string='#fbe7c0', roof='#9a4f45', roofEdge='#b9675a', wood='#5e4036')


def lf_lantern(state='lit', sw=0.06, face=True, string=True):
    sm = sw * 0.75
    body = LF['paper'] if state == 'sleep' else LF['lit']
    rib = LF['paperRib'] if state == 'sleep' else LF['litRib']
    cheek = LF['cheek'] if state == 'sleep' else LF['cheekOnRed']
    s = ''
    if string:
        s += f'<path d="M0 -0.5V-0.36" fill="none" stroke="{LF["string"]}" stroke-width="{n(sm)}"/>'
    s += f'<rect x="-0.17" y="-0.37" width="0.34" height="0.1" rx="0.03" fill="{LF["cap"]}" stroke="{OL}" stroke-width="{n(sm)}"/>'
    s += f'<path d="M0 0.33V0.46" fill="none" stroke="{LF["tassel"]}" stroke-width="{n(sw * 1.3)}"/>'
    s += f'<rect x="-0.14" y="0.24" width="0.28" height="0.1" rx="0.03" fill="{LF["cap"]}" stroke="{OL}" stroke-width="{n(sm)}"/>'
    s += f'<ellipse cx="0" cy="0" rx="0.37" ry="0.3" fill="{body}" stroke="{OL}" stroke-width="{n(sw)}"/>'
    s += f'<path d="M-0.2 -0.25Q-0.3 0 -0.2 0.25M0.2 -0.25Q0.3 0 0.2 0.25" fill="none" stroke="{rib}" stroke-width="{n(sm)}"/>'
    if face:
        ey, ex = -0.02, 0.11
        s += f'<ellipse cx="-0.2" cy="0.08" rx="0.065" ry="0.04" fill="{cheek}"/><ellipse cx="0.2" cy="0.08" rx="0.065" ry="0.04" fill="{cheek}"/>'
        if state == 'sleep':
            s += f'<path d="M{n(-ex - 0.045)} {ey}q0.045 0.04 0.09 0M{n(ex - 0.045)} {ey}q0.045 0.04 0.09 0" fill="none" stroke="{OL}" stroke-width="{n(sm)}"/>'
            s += f'<path d="M-0.025 0.1q0.025 0.02 0.05 0" fill="none" stroke="{OL}" stroke-width="{n(sm * 0.85)}"/>'
        elif state == 'joy':
            s += f'<path d="M{n(-ex - 0.045)} {n(ey + 0.015)}q0.045 -0.055 0.09 0M{n(ex - 0.045)} {n(ey + 0.015)}q0.045 -0.055 0.09 0" fill="none" stroke="{OL}" stroke-width="{n(sm)}"/>'
            s += f'<path d="M-0.06 0.06q0.06 0.085 0.12 0Z" fill="{OL}" stroke="{OL}" stroke-width="{n(sm * 0.6)}"/>'
        else:
            s += f'<circle cx="{-ex}" cy="{ey}" r="0.038" fill="{OL}"/><circle cx="{ex}" cy="{ey}" r="0.038" fill="{OL}"/>'
            s += f'<path d="M-0.05 0.075q0.025 0.035 0.05 0q0.025 0.035 0.05 0" fill="none" stroke="{OL}" stroke-width="{n(sm * 0.85)}"/>'
    return s


def lant(state, cx, cy, u, ow=2.0, face=True, string=True):
    """A Lantern Festival lantern with its centre at (cx, cy), u units to the cell, outline ow units."""
    return G(lf_lantern(state, ow / u, face, string), f'translate({n(cx)} {n(cy)}) scale({n(u)})')


def lf_sky_lantern(x, y, s, ow=2.0, face=True):
    k = ow / (2 * s)
    o = (f'<path d="M-9 -12Q0 -16 9 -12L12 9Q0 13 -12 9Z" fill="#ffc65c" stroke="{OL}" stroke-width="2"/>'
         f'<path d="M-4 -13L-5 10M4 -13L5 10" fill="none" stroke="#e89a3a" stroke-width="1.3"/>'
         f'<ellipse cx="0" cy="13" rx="4" ry="3" fill="#ff8f5a" stroke="{OL}" stroke-width="1.4"/>')
    if face:
        o += (f'<path d="M-5.5 -1q1.5 -2 3 0M2.5 -1q1.5 -2 3 0" fill="none" stroke="{OL}" stroke-width="1.4"/>'
              f'<ellipse cx="-6.5" cy="3" rx="2" ry="1.3" fill="#ffb0c0"/><ellipse cx="6.5" cy="3" rx="2" ry="1.3" fill="#ffb0c0"/>'
              f'<path d="M-1.6 2.2q1.6 1.8 3.2 0" fill="none" stroke="{OL}" stroke-width="1.2"/>')
    return G(restroke(o, k), f'translate({n(x)} {n(y)}) scale({n(s)})')


def lf_sparkle(x, y, r, col='#fff6d8'):
    return f'<path d="M{n(x)} {n(y - r)}Q{n(x)} {n(y)} {n(x + r)} {n(y)}Q{n(x)} {n(y)} {n(x)} {n(y + r)}Q{n(x)} {n(y)} {n(x - r)} {n(y)}Q{n(x)} {n(y)} {n(x)} {n(y - r)}Z" fill="{col}"/>'


def lf_roof(l, r, top, rh, k, fill, sw=S, drop=None):
    """The scalloped roof-tile cap of the Lantern Festival wall posts, from x l to r."""
    wseg, c = (r - l) / k, min(4.0, rh * 0.6)
    drop = rh * 0.5 if drop is None else drop
    d = f'M{n(l)} {n(top + c)}Q{n(l)} {n(top)} {n(l + c)} {n(top)}H{n(r - c)}Q{n(r)} {n(top)} {n(r)} {n(top + c)}V{n(top + rh)}'
    for i in range(k - 1, -1, -1):
        d += f'Q{n(l + (i + 0.5) * wseg)} {n(top + rh + drop)} {n(l + i * wseg)} {n(top + rh)}'
    return P(d + 'Z', fill, sw)


# ---- the arcade town (town-art.js)
T_CORAL, T_YEL, T_STONE, T_WALL, T_ROOFG, T_WOODL = '#f08a7a', '#ffe08a', '#efe6d8', '#fff1dc', '#74c3a0', '#f9dfb0'


def town_lantern(x, y, s=1.0, ow=1.5):
    """B_lantern: the little coral lamp of the town's stations and piers, hanging from (x, y)."""
    w = ow / s
    o = (Ln('M0 0v4', w) + E(0, 10, 4.5, 6, T_CORAL, w) + Ln('M-2.5 4h5M-2.5 16h5', 2 * w / 1.5, T_YEL))
    return G(o, f'translate({n(x)} {n(y)}) scale({n(s)})')


def town_pavilion(x, y, s=1.0):
    """lanternPavilion: the Lantern Festival's building in the arcade town; base centre at (x, y)."""
    k = 1 / s
    S2, S15 = 2 * k, 1.5 * k

    def roof(yy, hw, fill):
        return P(f'M{-hw - 10} {yy + 2}Q{-hw} {yy - 2} {-hw + 6} {yy - 16}H{hw - 6}Q{hw} {yy - 2} {hw + 10} {yy + 2}L{hw + 4} {yy + 6}H{-hw - 4}Z', fill, S2)

    def lamp(xx):
        return Ln(f'M{xx} -34v4', S15) + E(xx, -24.5, 4.2, 5.6, T_CORAL, S15) + Ln(f'M{xx - 2.4} -30h4.8M{xx - 2.4} -19h4.8', 2 * k, T_YEL)
    o = R(-26, -5, 52, 5, 2, T_STONE, S2) + Ln('M-17 -15H17M-9 -15V-5M9 -15V-5', S15)
    o += R(-21, -38, 5, 33, 0, T_CORAL, S15) + R(16, -38, 5, 33, 0, T_CORAL, S15)
    o += Ln('M0 -38V-33', S15) + E(0, -24, 8, 9.5, T_YEL, S2) + Ln('M-4.5 -33.5h9M-4.5 -14.5h9', 2.6 * k, T_CORAL) + Ln('M0 -31V-17', 1.2 * k, '#e9c25e')
    o += R(-8, -66, 16, 12, 0, T_WALL, S15) + roof(-38, 22, T_ROOFG) + roof(-62, 9, T_ROOFG)
    o += Ln('M0 -78V-81', S2) + C(0, -83, 3.2, T_YEL, S15) + lamp(-28) + lamp(28)
    return G(o, f'translate({n(x + 4 * s)} {n(y)}) scale({n(s)})')


def town_gramophone(x, y, s=1.0, ow=2.0):
    """B_gramophone, from the town's music-box carousel; base centre at (x, y)."""
    w = ow / s
    o = (P('M2 -12Q0 -24 -14 -34L8 -41Q5 -25 8 -12Z', T_YEL, w) + Ln('M-14 -34Q-4 -33 8 -41', w * 0.75)
         + R(-11, -13, 22, 13, 2, T_WOODL, w) + C(0, -6.5, 3, T_CORAL, w * 0.75))
    return G(o, f'translate({n(x)} {n(y)}) scale({n(s)})')


def town_notes(x, y, s=1.0, ow=1.5):
    """The pair of notes that float over the town's music-box crank (drawn about their middle)."""
    w = ow / s
    o = (Ln('M2 -34v-11l7 -2v10', w) + E(-0.3, -34, 2.8, 2.2, OL, 0) + E(6.7, -37, 2.8, 2.2, OL, 0)
         + Ln('M-2 -52v-9', w) + E(-4.3, -52, 2.6, 2, OL, 0) + Ln('M-2 -61q4 1 4 5', w))
    return G(o, f'translate({n(x)} {n(y)}) scale({n(s)}) translate(-2.5 46.5)')


# ---- Two by Two (fins-and-frosting): the Koi, facing right, in its 100 x 100 sticker box
def ff_koi(pid, cx, cy, s, ow=1.7):
    w = ow / s
    body = 'M20 52C24 40 40 34 56 34C72 34 82 42 86 52C82 62 72 70 56 70C40 70 24 64 20 52Z'
    tail = 'M24 50C16 40 10 34 4 34C6 42 6 47 9 52C6 57 6 62 4 70C10 70 16 64 24 54Z'
    dors = 'M54 36C52 29 45 25 34 25C36 30 35 35 30 40Z'

    def pec(x, y, q):
        return (f'M{n(x)} {n(y)}C{n(x - q * 0.2)} {n(y + q * 0.8)} {n(x - q * 0.9)} {n(y + q * 1.1)} {n(x - q * 1.1)} {n(y + q * 0.7)}'
                f'C{n(x - q * 0.8)} {n(y + q * 0.3)} {n(x - q * 0.4)} {n(y + q * 0.1)} {n(x)} {n(y)}Z')
    fin, ray, red = '#fff6ef', '#f6d9cf', '#f2604a'
    o = P(tail, fin, w) + Ln('M22 51L6 38M22 52L5 52M22 53L6 66', w * 0.6, ray) + P(tail, 'none', w)
    o += P(dors, fin, w) + P(pec(60, 66, 11), fin, w)
    o += f'<clipPath id="{pid}-koi"><path d="{body}"/></clipPath>' + P(body, '#fffaf3', 0)
    o += (f'<g clip-path="url(#{pid}-koi)">' + P('M58 30L84 30C84 38 81 42 76 42.5C72 43 69 41 66 42C62 43 59 41 58 38Z', red, 0)
          + P('M30 30L54 30C56 36 55 42 51 46C47 50 46 55 41 58C37 60 33 58 31 54C29 50 31 46 30 42Z', red, 0)
          + P('M21 47C23 44 27 44 28 47C29 51 26 55 22 55Z', red, 0) + '</g>')
    o += P(body, 'none', w) + P(pec(66, 63, 10), fin, w)
    o += C(73, 48, 2.6, OL, 0) + E(69, 55, 3.6, 2.2, '#ffb0c0', 0) + Ln('M84.5 50q3 -1.5 5 -4M84.5 54q3 1.5 5 4', w * 0.6)
    return G(o, f'translate({n(cx)} {n(cy)}) scale({n(s)}) translate(-45 -47.5)')


# ---- Circus Tents: the drum with its two sticks (a 40 x 40 box)
def ct_drum(x, y, s, ow=2.0):
    w = ow / s
    red, yel, cream, wood = '#ff7b6e', '#ffd45e', '#fff6e0', '#c99560'
    limb = lambda d: Ln(d, 1.6 * w + 1.0) + Ln(d, 1.0, wood)
    o = P('M8.6 16L8.6 32Q20 37 31.4 32L31.4 16Z', red, w) + Ln('M8.6 18.6L14.3 30L20 19.4L25.7 30L31.4 18.6', w * 0.9, yel)
    o += P('M8.6 16L8.6 32Q20 37 31.4 32L31.4 16Z', 'none', w) + E(20, 16, 11.4, 4.2, cream, w)
    o += limb('M12 5L21 14.6') + limb('M28 5L19 14.6') + C(11.6, 4.6, 2.2, cream, w * 0.7) + C(28.4, 4.6, 2.2, cream, w * 0.7)
    return G(o, f'translate({n(x)} {n(y)}) scale({n(s)})')


# ================================================================== WORLD 17: LANTERN NIGHT MARKET
NIGHT, NIGHT0, NIGHT2, NIGHT3 = '#2f3d6c', '#293561', '#384a7e', '#43568e'
PAVE, PAVE2, PAVE3 = '#d9b88f', '#e6c9a2', '#c9a47a'
MWOOD, MWOOD2, MWOOD3, MWOODL = '#c68b56', '#dea874', '#a9703f', '#ecc999'
CORAL, CORAL2, CORAL3, AMBER, AMBER2 = '#ff7f66', '#ffa894', '#e2604e', '#ffd36e', '#ffe9a8'
POND, POND2, POND3, LILY, LILY2 = '#3a8a8e', '#58a6a6', '#2c7379', '#7fc48a', '#a5d9a2'
PAPER, STRAW, STRAW2, STRAW3 = '#f3e6cf', '#e9c987', '#d6ad62', '#f6dfa8'
STONE, STONE2, STONE3 = '#d8d0c2', '#ece6da', '#bdb3a2'
G17 = 'market'


def m_floor(i):
    o = R(-1, -1, 122, 98, 0, PAVE3, 0)
    rnd = random.Random(17)
    for r in range(4):
        off = -20 if r % 2 else 0
        for c in range(4):
            x = off + c * 40
            col = PAVE2 if rnd.random() < 0.22 else PAVE
            o += R(x + 1.2, r * 24 + 1.2, 37.6, 21.6, 6, col, 0)
    # the odd rows' fourth paver (x 100 to 140) is the same stone as the first (x -20 to 20): the same colour both sides
    o += R(-18.8, 25.2, 37.6, 21.6, 6, PAVE, 0) + R(101.2, 25.2, 37.6, 21.6, 6, PAVE, 0)
    o += R(-18.8, 73.2, 37.6, 21.6, 6, PAVE, 0) + R(101.2, 73.2, 37.6, 21.6, 6, PAVE, 0)
    return o + ''.join(C(x, y, 1.1, PAVE3, 0) for x, y in ((14, 9), (70, 15), (52, 38), (96, 58), (28, 62), (84, 86), (46, 84)))


def m_cup(i):
    o = C(30, 30, 27, STRAW, S) + C(30, 30, 22.5, 'none', T, STRAW2) + C(30, 30, 17.5, 'none', T, STRAW2)
    for k in range(16):
        a = 2 * math.pi * k / 16
        r0, r1 = (17.5, 22.5) if k % 2 else (22.5, 26)
        o += Ln(f'M{n(30 + r0 * math.cos(a))} {n(30 + r0 * math.sin(a))}L{n(30 + r1 * math.cos(a))} {n(30 + r1 * math.sin(a))}', 1.2, STRAW2)
    o += Ln('M11 21A21 21 0 0 1 22 10.6', 1.8, STRAW3)
    return o + C(30, 30, 15.2, CORAL, T) + C(30, 30, 13, PAVE, S)


def m_lantern(state):
    def fn(i):
        o = E(20, 43.6, 9, 2.6, MWOOD3, T)                              # a little wooden foot, so it stands on the paving
        return o + lant(state, 20, 24, 40.5, 2.0, True, False)
    return fn


def m_pond(i):
    o = R(-1, 3, 98, 58, 0, POND, 0)
    o += Ln('M10 16q6 -4 12 0M54 12q7 -4 14 0M30 50q6 -4 12 0M74 54q5 -3.4 10 0M40 30q5 -3.4 10 0', 1.5, POND2)
    o += P('M74 24A8 8 0 1 1 68.6 17.4L67 25Z', LILY, T, '#4f9a6a') + Ln('M62 27q3 2 6 1', 1.1, LILY2)
    o += P('M22 40A5.4 5.4 0 1 1 18.6 35.4L17.4 40.6Z', LILY, 1.2, '#4f9a6a')
    o += R(-1, -1, 98, 6, 0, STONE, 0) + R(-1, 59, 98, 6, 0, STONE, 0)
    o += Ln('M12 0V5M36 0V5M60 0V5M84 0V5M0 59V64M24 59V64M48 59V64M72 59V64M96 59V64', 1.3, STONE3, BUTT)
    return o + Ln('M0 5H96M0 59H96', S, OL, BUTT)


def m_stone(sunk):
    d = wob(26, 20, 23.5, 17.5, 9, 0.1, 6)

    def fn(i):
        if sunk:
            o = P(wob(26, 20, 25, 19, 9, 0.06, 2), 'none', 1.4, POND2) + P(d, '#4b9797', 1.6, POND3)
            return o + Ln('M13 15Q17 9 25 8', 1.5, POND2) + Ln('M30 27q4 -2.6 8 0', 1.2, POND2)
        o = P(d, STONE, S) + Ln('M11 15Q15 8 24 6.5', 1.8, STONE2)
        o += P('M8 24Q14 36 28 36Q40 36 46 26Q40 31.5 27 31.5Q15 31.5 8 24Z', STONE3, 0) + P(d, 'none', S)
        return o + ''.join(C(x, y, 1.1, STONE3, 0) for x, y in ((30, 14), (35, 19), (19, 22)))
    return fn


def m_stall(i):
    o = R(2, 2, 116, 46, 9, MWOOD, S) + R(8, 8, 104, 34, 5, MWOODL, T)
    o += Ln('M14 14H106', 1.6, '#f8e0bb') + Ln('M14 36H106', 1.4, MWOOD2)
    o += R(8, 19, 104, 12, 0, CORAL, 0) + Ln('M8 19H112M8 31H112', T, OL, BUTT) + Ln('M12 25H108', 1.6, AMBER, 'stroke-dasharray="0.1 8"')
    return o + R(8, 8, 104, 34, 5, 'none', T)


def m_koi(i):
    return ff_koi(i, 20, 10, 0.435, 1.6)


def m_string(i):
    o = Ln('M0 4Q48 14 96 4', 1.5, LF['string'], BUTT)
    for k, t in enumerate((1 / 12, 3 / 12, 5 / 12, 7 / 12, 9 / 12, 11 / 12)):
        x, y = 96 * t, 4 + 20 * t * (1 - t)
        if k % 2 == 0:
            o += lant('lit', x, y + 5.4, 11, 1.2, False, True)
        else:
            o += C(x, y + 2.6, 2.3, AMBER if k % 4 == 1 else PAPER, 1)
    return o


def m_header(i):
    return Ln('M22 2V8', 1.6) + lant('joy', 22, 23, 40, 2.0, True, False)


def stall_front(cx, by, w, roof, lamp=True, goods=0):
    l, r = cx - w / 2, cx + w / 2
    o = R(l + 2, by - 30, w - 4, 22, 0, NIGHT0, 0)
    o += R(l + 3, by - 36, 4, 36, 1, MWOOD, T) + R(r - 7, by - 36, 4, 36, 1, MWOOD, T)
    o += R(l, by - 13, w, 13, 3, MWOODL, S) + Ln(f'M{l + 5} {by - 8}H{r - 5}', 1.3, MWOOD2)
    cols = (AMBER, PAPER, CORAL2, LILY)
    for k in range(3):
        o += E(cx - 12 + 12 * k, by - 15.5, 4.6, 3.4, cols[(k + goods) % 4], T)
    if lamp:
        o += town_lantern(cx, by - 37, 0.72, 1.4)
    return o + lf_roof(l - 4, r + 4, by - 48, 9, 5, roof, S, 4.5)


def m_wall(i):
    rnd = random.Random(1717)
    o = R(0, 0, 360, 780, 0, NIGHT, 0) + R(0, 0, 360, 104, 0, NIGHT0, 0)
    o += P('M40 44A17 17 0 1 0 62 70A14 14 0 1 1 40 44Z', '#fbe8c8', 0)                          # a thin flat moon
    k = 0
    while k < 34:
        x, y = rnd.uniform(8, 352), rnd.uniform(10, 600)
        if 54 < x < 306 and y > 190:
            continue
        if 20 < x < 80 and 30 < y < 90:
            continue
        o += lf_sparkle(x, y, rnd.uniform(3, 5.2), '#fff6d8' if k % 3 else AMBER) if k % 2 else C(x, y, rnd.uniform(1, 1.7), '#c9d3f0', 0)
        k += 1
    # strings of the Lantern Festival's lanterns, far across the sky
    for y0, sag in ((118, 16), (728, 12)):
        for x0 in (0, 180):
            o += Ln(f'M{x0} {y0}Q{x0 + 90} {y0 + sag} {x0 + 180} {y0}', 1.5, LF['string'], BUTT)
            for j in range(1, 6):
                t = j / 6
                x, y = x0 + 180 * t, y0 + 2 * sag * t * (1 - t)
                o += lant('lit', x, y + 7, 14, 1.3, False, True) if j % 2 else C(x, y + 3, 2.6, AMBER, 1.1)
    # the stalls down both sides, and the town's Lantern pavilion
    o += stall_front(29, 332, 46, LF['roof'], goods=0) + stall_front(331, 300, 46, '#3f8f8a', goods=1)
    o += stall_front(331, 462, 46, LF['roof'], goods=2) + stall_front(29, 640, 46, '#3f8f8a', goods=3)
    o += stall_front(331, 624, 46, '#d99a3f', goods=1)
    o += town_pavilion(26, 500, 0.62)
    return o


def m_noodles(i):
    o = C(17, 16, 13.5, CORAL, S) + C(17, 16, 10.2, '#f6e3b4', T)
    o += Ln(spiral(17, 16, 1.5, 7.6, 2.2, 0.4, 40), 1.6, '#e3b95e') + C(21.5, 12.5, 2.2, '#fff6e0', 0.9) + C(21.5, 12.5, 0.8, AMBER, 0)
    o += E(12.4, 19.6, 2.6, 1.6, LILY, 0, -30) + E(15.6, 21.6, 2.2, 1.4, LILY, 0, 20)
    return o + rope('M23 20L34 7', 1.5, MWOODL, 1.3) + rope('M25.4 22.4L35 12', 1.5, MWOODL, 1.3)


def m_fan(i):
    o = ''
    d = 'M20 28L3.6 12.4A22.6 22.6 0 0 1 36.4 12.4Z'
    o += P(d, CORAL, S)
    for a in (-30, -15, 0, 15, 30):
        sa, ca = math.sin(math.radians(a)), math.cos(math.radians(a))
        o += Ln(f'M{n(20 + 7 * sa)} {n(28 - 7 * ca)}L{n(20 + 21 * sa)} {n(28 - 21 * ca)}', 1.1, CORAL3)
    o += Ln('M9.4 13A15 15 0 0 1 30.6 13', 2.2, AMBER) + P(d, 'none', S)
    return o + C(20, 26.6, 2.6, AMBER, T)


def m_sign(i):
    o = R(22.5, 22, 5, 16, 1.5, MWOOD3, S) + R(3, 3, 44, 22, 5, MWOODL, S) + Ln('M9 8H41', 1.4, '#f8e0bb') + Ln('M10 20H40', 1.2, MWOOD2)
    return o + C(8, 14, 1.3, MWOOD3, 0) + C(42, 14, 1.3, MWOOD3, 0) + lf_roof(1, 49, 0.8, 4.4, 6, LF['roof'], T, 2.6)


def m_big(state):
    return lambda i: lant(state, 30, 42, 74, 2.4, True, True)


def m_sky(i):
    return lf_sky_lantern(20, 26.6, 1.58, 2.0, True)


def m_spark(i):
    return lf_sparkle(8, 8, 7) + C(8, 8, 1.5, AMBER, 0)


add(G17, 'market-floor', 'Warm-lit paving stones (tile)', 120, 96, m_floor, [0, 0], 'tiles both ways')
b4.rails(G17, MWOOD, MWOOD2, AMBER, Ln('M22 12.5H74', 1.3, MWOOD3), 'Wooden stall rail')
add(G17, 'market-cup', 'Woven mat (under the hole)', 60, 60, m_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G17, 'market-lantern', 'Standing paper lantern, sleepy', 40, 48, m_lantern('sleep'),
    note="bumper radius 15. Reused: Lantern Festival's sleepy lantern (lantern-festival/js/art.js), the same drawing on a little wooden foot")
add(G17, 'market-lantern-lit', 'Standing paper lantern, awake', 40, 48, m_lantern('lit'),
    note="swap to this when the ball touches it: a flat colour change, no glow. Reused: Lantern Festival's awake lantern")
add(G17, 'market-pond', 'Koi pond (tile)', 96, 64, m_pond, [0, 32], 'tiles along its length; stone kerbs on the two long edges, no end outlines')
add(G17, 'market-stone', 'Stepping stone, up', 52, 40, m_stone(False), note='safe to roll over', bg=POND)
add(G17, 'market-stone-sunk', 'Stepping stone, sunk', 52, 40, m_stone(True), note='under the water (not safe): the same shape in water colours, no brown outline', bg=POND)
add(G17, 'market-stall', 'Stall counter (wall)', 120, 50, m_stall, note='a solid block; stretch it along its length')
add(G17, 'market-koi', 'Koi (decor)', 40, 20, m_koi, [20, 10], 'faces right; flip it to swim left. Reused: the Koi of Two by Two (fins-and-frosting/js/stickers.js)', bg=POND)
add(G17, 'market-string', 'String of tiny lanterns (tile)', 96, 20, m_string, [0, 4],
    "tiles along its length; the cord meets at the anchor height on both ends. Reused: Lantern Festival's lantern and its string of lights", bg=NIGHT)
add(G17, 'market-header', 'Header ornament: lit paper lantern', 44, 44, m_header, [22, 40], "Reused: Lantern Festival's beaming lantern", bg='none')
add(G17, 'market-wall', 'Night market (background)', 360, 780, m_wall, [0, 0],
    "fills the screen behind the course; flat stars, nothing glows. Reused: Lantern Festival's lanterns, sparkles and roof-tile caps; "
    "the arcade town's Lantern pavilion and stall lamps (arcade/js/town-art.js)")
add(G17, 'market-noodles', 'Bowl of noodles (decor)', 36, 30, m_noodles)
add(G17, 'market-fan', 'Paper fan (decor)', 40, 30, m_fan)
add(G17, 'market-sign', 'Wooden stall sign, blank (decor)', 50, 40, m_sign, [25, 38], "the roof-tile cap is Lantern Festival's")
add(G17, 'market-lantern-big', 'Big hanging lantern, sleepy (the win)', 60, 80, m_big('sleep'), [30, 4],
    "front view; hangs from the anchor. Reused: Lantern Festival's sleepy lantern. Show the score under the tassel (below y 76) so the face stays clear", bg=NIGHT)
add(G17, 'market-lantern-big-lit', 'Big hanging lantern, awake (the win)', 60, 80, m_big('joy'), [30, 4],
    "a flat colour change and a beaming face, no glow. Reused: Lantern Festival's joyful lantern", bg=NIGHT)
add(G17, 'market-sky-lantern', 'Sky lantern (the win)', 40, 56, m_sky, [20, 54], "floats up. Reused: Lantern Festival's sky lantern, without its glow", bg=NIGHT)
add(G17, 'market-spark', 'Soft spark', 16, 16, m_spark, note="fade it in and out slowly. Reused: Lantern Festival's sparkle", bg=NIGHT)

EMB17 = lant('lit', 36, 37, 44, 2.5, True, False)
add('ui', 'sign-market', 'World sign: Lantern Night Market', 72, 88, golf.sign(EMB17, '#44568f'), [36, 84],
    "no locks, no stars; every world is open. The emblem is Lantern Festival's lantern", bg='none')


# ---- Jingles in his night-market look: a lantern-red scarf in every frame, a round paper fan to cheer with
SCARF = (f'<path d="M110,170 L126,200 L112,204 L102,176 Z" fill="#ff7f66" {K}/><path d="M118.5,199.5 L113.5,201" fill="none" stroke="#ffd36e" stroke-width="3.4" stroke-linecap="round"/>'
         f'<path d="M69,158 Q100,172 131,158 L133,170 Q100,187 67,170 Z" fill="#ff7f66" {K}/>'
         '<path d="M76,167 Q100,178 124,167" fill="none" stroke="#ffd36e" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 9"/>')


def held_fan(x, y, side):
    o = f'<rect x="-5" y="-30" width="10" height="42" rx="4.5" fill="#ecc999" {K}/>'
    o += f'<circle cx="0" cy="-56" r="29" fill="#ff7f66" {K}/><circle cx="0" cy="-56" r="21.5" fill="none" stroke="#ffd36e" stroke-width="3.4"/>'
    o += ''.join(f'<path d="M0 -29L{n(25 * math.sin(math.radians(a)))} {n(-56 - 25 * math.cos(math.radians(a)))}" fill="none" stroke="#e2604e" stroke-width="2.2" stroke-linecap="round"/>'
                 for a in (-50, -25, 0, 25, 50))
    o += f'<circle cx="0" cy="-56" r="29" fill="none" {K}/><rect x="-7.5" y="-33" width="15" height="8" rx="3" fill="#ffd36e" {K}/>'
    return G(o, f'translate({x} {y}) rotate({14 * side})')


b4.caddie('market', 'jingles', 'jingles-market', -1, held_fan, label='Night Market caddie', over=SCARF)
b4.face_box('market', 'jingles', 'jingles-market', (-17, -17, 234), over=SCARF,
            note='Night Market only: Jingles in his lantern-red scarf, for the tip bubble; framed like COZY_VISIT.portrait')


# ================================================================== WORLD 18: MUSIC ROOM
FLOORW, FLOORW2, FLOORW3 = '#e4ba86', '#d6a770', '#eecb9c'
WAL, WAL2, WAL3 = '#a8683f', '#c98a5c', '#8a5433'
BRS, BRS2, BRS3 = '#f5c84c', '#dba330', '#ffe9a3'
IVORY, IVORY2, CHAR, CHAR2, CHAR3 = '#fff8e8', '#eadfc8', '#58505e', '#756c7c', '#463f4c'
VEL, VEL2, VEL3 = '#d9534f', '#eb7c74', '#b9403f'
RUG, RUG2 = '#fff3dc', '#f3dfbc'
TEALW, TEALW2, TEALW3 = '#86b8aa', '#98c6b9', '#6fa596'
XY = dict(a=('#f2695c', '#f9988c', '#cf4e44'), b=('#ffc94a', '#ffe29a', '#dba330'), c=('#4fb5a8', '#8ad6cb', '#36968a'), d=('#5f9fe0', '#9cc4f0', '#447fc0'))
G18 = 'music'


def mu_floor(i):
    o = R(-1, -1, 122, 98, 0, FLOORW, 0)
    o += Ln('M0 24H120M0 48H120M0 72H120M0 96H120', 1.5, FLOORW2, BUTT) + Ln('M0 0H120', 1.5, FLOORW2, BUTT)
    o += Ln('M44 0V24M100 24V48M24 48V72M76 72V96', 1.5, FLOORW2, BUTT)
    o += Ln('M10 12h18M64 10h26M16 36h30M60 60h22M92 84h18M12 82h24', 1.3, FLOORW3)
    return o


def mu_rug(i):
    o = P(scallop(36, 36, 34, 34, 18, 0.14), RUG, S) + C(36, 36, 25, 'none', 2.2, '#e9c48a') + C(36, 36, 20.5, 'none', 1.2, '#e9c48a')
    return o + P(star(36, 36, 9, 8, 0.6), '#f3dfbc', 0) + C(36, 36, 3.4, '#e9c48a', 0)


def mu_cup(i):
    o = C(30, 30, 27, CHAR, S) + C(30, 30, 23.6, 'none', 1, CHAR2) + Ln('M10 22A21.6 21.6 0 0 1 21 10.4', 1.6, CHAR2)
    o += Ln('M50 38A21.6 21.6 0 0 1 39 49.6', 1.4, CHAR2) + C(30, 30, 20, VEL, T) + C(30, 30, 16.6, 'none', 1.1, BRS3)
    return o + C(30, 30, 13, FLOORW, S)


def mu_keys(lit):
    def fn(i):
        o = R(-1, 1, 122, 58, 0, '#ffe7a0' if lit else IVORY, 0)
        if lit:
            o += R(-1, 1, 122, 6, 0, '#f6d27a', 0)
        else:
            o += R(-1, 53, 122, 6, 0, IVORY2, 0)
        o += Ln('M0 1H120M0 59H120', S, OL, BUTT) + Ln('M0 1V59M20 1V59M40 1V59M60 1V59M80 1V59M100 1V59M120 1V59', S, OL, BUTT)
        for x in (20, 40, 80, 100):
            o += R(x - 6.5, 1, 13, 35, 3, CHAR, S) + Ln(f'M{x - 3} 6V28', 1.4, CHAR2) + R(x - 6.5, 0, 13, 3, 0, CHAR, 0) + Ln(f'M{x - 6.5} 1H{x + 6.5}', S, OL, BUTT)
        return o
    return fn


def mu_xylo(kind):
    col, hi, dk = XY[kind]

    def fn(i):
        o = R(1, 1, 78, 20, 7, col, S) + Ln('M10 5.6H70', T, hi) + Ln('M12 17H68', 1.3, dk)
        o += C(9, 11, 2.2, BRS, 1.1) + C(71, 11, 2.2, BRS, 1.1)
        return o + P('M40 5.4L46.4 14.6H33.6Z', IVORY, T)
    return fn


def mu_record(i):
    o = C(100, 100, 94, CHAR, S)
    for r in (86, 78, 70, 62, 54, 46):
        o += C(100, 100, r, 'none', 1.2, CHAR2)
    o += Ln('M22 68A84 84 0 0 1 66 23', 3, CHAR2) + Ln('M32 74A74 74 0 0 1 72 33', 2.2, CHAR2)
    o += Ln('M178 132A84 84 0 0 1 134 177', 3, CHAR3) + Ln('M168 126A74 74 0 0 1 128 167', 2.2, CHAR3)
    o += C(100, 100, 36, VEL, S) + C(100, 100, 30, 'none', 1.5, BRS3) + Ln('M82 86A23 23 0 0 1 96 77.4', 2, VEL2)
    o += G(b4.music_note('n'), 'translate(119 99) scale(0.86) translate(-12 -13)').replace(b4.CRED, IVORY)
    o += Ln('M76 112h16M79 118h10', 1.6, VEL3)
    return o + C(100, 100, 5.5, BRS, S) + C(98.6, 98.6, 1.5, BRS3, 0)


def mu_arm(i):
    o = C(20, 14, 12, WAL2, S) + rope('M20 12L24 82', 4.4, IVORY2)
    o += G(R(-8, -3, 16, 25, 4, IVORY, S) + R(-5, 13, 10, 6, 2, CHAR, T) + Ln('M-4 3H4', 1.3, IVORY2), 'translate(24.6 86) rotate(-4)')
    return o + C(20, 10, 7.5, BRS, S) + C(20, 10, 2.6, BRS2, 0) + C(18, 8, 1.5, BRS3, 0)


def mu_drum(i):
    o = C(22, 22, 19.5, '#ff7b6e', S) + C(22, 22, 14.6, '#fff6e0', T) + Ln('M11.6 17A11.6 11.6 0 0 1 18.6 10.8', 1.6, '#ffffff')
    for k in range(8):
        a = 2 * math.pi * (k + 0.5) / 8
        o += C(22 + 17.1 * math.cos(a), 22 + 17.1 * math.sin(a), 1.7, '#ffd45e', 0.9)
    limb = lambda d: Ln(d, 4.6) + Ln(d, 1.9, '#c99560')
    o += limb('M10 31L27 18') + C(28.4, 17, 2.7, '#e9bd86', 1.3) + limb('M34 31L19 17') + C(17.6, 15.8, 2.7, '#e9bd86', 1.3)
    return o


def mu_metronome(i):
    o = rope('M20 110V10', 3.4, BRS, 1.8) + C(20, 8, 4.6, BRS, S)
    o += P('M11 34H29L26 54H14Z', VEL, S) + Ln('M15 39H25', 1.6, VEL2) + C(20, 47, 2, BRS3, 0)
    return o + C(20, 110, 8, WAL2, S) + C(20, 110, 3, BRS, T)


def note_pair(col, sw=S):
    """A beamed pair of notes in a 30 x 30 box."""
    return (P('M10.4 7.6L24.4 4V9L10.4 12.6Z', OL, sw) + Ln('M10.4 9V22.4M24.4 6V19', sw + 0.4)
            + E(7.4, 23, 4.8, 3.7, col, sw, -18) + E(21.4, 19.6, 4.8, 3.7, col, sw, -18))


def mu_header(i):
    return G(note_pair(VEL, 1.5), 'translate(22 22) scale(1.34) translate(-15.4 -14)')


def mu_notes(i):
    return note_pair(VEL)


def mu_note_big(i):
    o = Ln('M18.6 32V6', 3) + P('M18.6 5C22 12 31 12 31.6 22C29 17.4 24 17 18.6 16.4Z', VEL, S)
    return o + E(12.6, 33.4, 8.4, 6.4, VEL, S, -18) + Ln('M8 31.4Q10.4 28.6 14 28.4', 1.6, VEL2)


def sheet(x, y, w, h, rot=0, seed=1):
    rnd = random.Random(seed)
    o = R(-w / 2, -h / 2, w, h, 2, IVORY, S)
    rows = int((h - 8) // 7)
    for r in range(rows):
        yy = -h / 2 + 7 + r * 7
        o += Ln(f'M{-w / 2 + 4} {yy}H{w / 2 - 4}', 0.8, '#d9cdb4')
        for c in range(int((w - 8) // 6)):
            if rnd.random() < 0.6:
                o += E(-w / 2 + 6 + c * 6, yy + rnd.choice((-1.6, 0, 1.6)), 1.5, 1.1, CHAR, 0, -18)
    return G(o, f'translate({x} {y}) rotate({rot})')


def toy_piano(col=VEL, col2=VEL3):
    """A tiny upright piano, front view, in a 60 x 60 box with its feet on y 58."""
    o = R(11, 46, 5, 12, 1.5, WAL3, S) + R(44, 46, 5, 12, 1.5, WAL3, S)
    o += R(8, 12, 44, 26, 4, col, S) + Ln('M14 17H40', 1.6, VEL2) + R(20, 20, 20, 11, 2, IVORY, T) + Ln('M24 24h12M24 27.4h8', 1, '#d9cdb4')
    o += R(5, 34, 50, 14, 3, col2, S) + R(8.4, 36.6, 43.2, 9, 1, IVORY, T)
    o += Ln('M15.6 36.6V45.6M22.8 36.6V45.6M30 36.6V45.6M37.2 36.6V45.6M44.4 36.6V45.6', 1, OL, BUTT)
    return o + ''.join(R(x - 1.9, 36.6, 3.8, 5.2, 0.8, CHAR, 0) for x in (15.6, 22.8, 37.2, 44.4))


def ukulele():
    o = R(27, 9, 6, 24, 1.5, WAL, S) + R(25.4, 2.4, 9.2, 9.6, 3, WAL2, S)
    o += ''.join(C(x, y, 1.6, IVORY, 1) for x, y in ((23.6, 5), (36.4, 5), (23.6, 9.4), (36.4, 9.4)))
    o += P('M30 28C21 28 18.4 35 22 40.4C14.6 44 13.6 57.6 30 57.6C46.4 57.6 45.4 44 38 40.4C41.6 35 39 28 30 28Z', '#eeb872', S)
    o += Ln('M20.4 49Q20.4 44.6 24 42.6', 1.6, '#f8d49c') + C(30, 39.4, 3.8, WAL3, T) + R(24.4, 49, 11.2, 3.4, 1.4, WAL, T)
    return o + Ln('M28.4 11V50M31.6 11V50', 0.8, IVORY)


def trumpet():
    o = rope('M15 31V39Q15 44 20 44H30Q35 44 35 39V31', 3.4, BRS, 1.6)
    for x in (19, 25, 31):
        o += R(x - 2.1, 20, 4.2, 14, 1.4, BRS3, 1.3) + C(x, 19, 2.4, IVORY, 1.2)
    o += rope('M6 31H42', 4.2, BRS, 1.8) + R(1.6, 28.4, 5.4, 5.2, 2, BRS2, T)
    o += P('M40 27Q49 26.6 55 17V45Q49 35.4 40 35Z', BRS, S) + Ln('M44 30Q50 28 53 22.6', 1.6, BRS3)
    return G(o, 'translate(1 7.5) rotate(-17 30 34)')


def xylophone():
    o = rope('M7 50L53 44', 3, WAL2, 1.6) + rope('M9 30L51 26', 3, WAL2, 1.6)
    cols = ('#f2695c', '#ffc94a', '#7fc48a', '#4fb5a8', '#5f9fe0')
    for k in range(5):
        x = 9 + k * 9.4
        top, bot = 20 + k * 1.9, 56 - k * 1.9
        o += R(x, top, 7.4, bot - top, 3, cols[k], S) + C(x + 3.7, top + 6, 1, IVORY, 0) + C(x + 3.7, bot - 6, 1, IVORY, 0)
    o += rope('M40 15L52 5', 1.8, WAL2, 1.4) + C(39.4, 15.6, 3.6, VEL, T) + rope('M21 14L10 4', 1.8, WAL2, 1.4) + C(21.8, 14.6, 3.6, VEL, T)
    return o


def triangle():
    o = Ln('M30 10V3', 1.6) + P('M26 3h8v4.6h-8Z', VEL, T)
    d = 'M39 54H12L30 13L48 52.6'
    o += Ln(d, 8) + Ln(d, 4, '#cfd5dd') + Ln('M17.6 49L28.4 24', 1.3, '#f3f6f9')
    return o + rope('M38 18L54 36', 1.8, '#cfd5dd', 1.5) + C(54.6, 36.8, 2.6, WAL2, T)


def tambourine():
    o = C(30, 35, 22.4, WAL2, S) + C(30, 35, 16.4, IVORY, T) + Ln('M19 30A12.4 12.4 0 0 1 27 23.4', 1.6, '#ffffff')
    for k in range(6):
        a = math.radians(60 * k + 30)
        x, y = 30 + 19.4 * math.cos(a), 35 + 19.4 * math.sin(a)
        o += G(E(-2.2, 0, 2.6, 4, BRS, 1.2) + E(2.2, 0, 2.6, 4, BRS3, 1.2), f'translate({n(x)} {n(y)}) rotate({60 * k + 120})')
    return o + P('M26 11Q30 5 34 11L32.6 14.4H27.4Z', VEL, T)


def accordion():
    o = R(21, 20, 18, 34, 0, IVORY, 0)
    o += Ln('M21 20L24 37L21 54M27 20L30 37L27 54M33 20L36 37L33 54M39 20L36 37', 1.3, '#d9cdb4') + Ln('M21 20H39M21 54H39', S, OL, BUTT)
    o += R(5, 16, 17, 42, 4, VEL, S) + R(38, 16, 17, 42, 4, VEL, S)
    o += R(8.4, 21, 7, 32, 1.5, IVORY, T) + Ln('M8.4 27.4h7M8.4 33.8h7M8.4 40.2h7M8.4 46.6h7', 1, OL, BUTT)
    o += ''.join(R(8.4, y, 4, 3, 0.6, CHAR, 0) for y in (25.6, 32, 44.8))
    o += ''.join(C(x, y, 1.5, BRS3, 0.8) for x in (44, 49.6) for y in (24, 31, 38, 45, 52))
    return o + Ln('M11 16Q30 4 49 16', 2.2, WAL3)


def handbells():
    def bell(x, y, rot):
        b = R(-2.6, -33, 5.2, 16, 2.4, VEL, S) + C(0, -34, 3.4, VEL, S)
        b += P('M-3.6 -19H3.6Q5.4 -7 10.6 -2Q12 0.4 9.6 1.4H-9.6Q-12 0.4 -10.6 -2Q-5.4 -7 -3.6 -19Z', BRS, S)
        b += Ln('M-5.6 -3.6Q-2.6 -8 -2 -15', 1.6, BRS3) + C(0, 3.6, 2.6, BRS2, T)
        return G(b, f'translate({x} {y}) rotate({rot})')
    return bell(17.5, 52, -7) + bell(42.5, 47, 9)


INST = [('a', 'drum', lambda: ct_drum(2, 7.4, 1.4, 2.0)), ('b', 'ukulele', ukulele), ('c', 'trumpet', trumpet), ('d', 'xylophone', xylophone),
        ('e', 'tiny piano', toy_piano), ('f', 'triangle', triangle), ('g', 'tambourine', tambourine), ('h', 'accordion', accordion), ('i', 'handbells', handbells)]


def mu_stage(i):
    o = R(10, 12, 280, 44, 4, VEL, S)
    o += ''.join(P(f'M{x} 12q23.3 22 46.6 0Z', VEL3, T) for x in (10 + 46.67 * k for k in range(6)))
    o += ''.join(C(10 + 46.67 * k, 15, 3, BRS, T) for k in range(1, 6))
    o += P(star(150, 40, 8.5, 5, 0.5), BRS, T) + ''.join(C(x, 40, 1.8, BRS3, 0) for x in (60, 90, 120, 180, 210, 240))
    return o + R(2, 2, 296, 12, 5, FLOORW3, S) + Ln('M10 6H290', 1.6, IVORY) + R(4, 50, 292, 8, 3, WAL, S)


def mu_stand(i):
    o = Ln('M20 46L9 48M20 46L31 48', 4.6) + Ln('M20 46L9 48M20 46L31 48', 1.8, CHAR2) + rope('M20 46V20', 2, CHAR2, 1.5)
    o += G(R(-15, -11, 30, 22, 2, IVORY, S) + Ln('M-10 -5h20M-10 0h20M-10 5h14', 1, '#d9cdb4') + E(-4, -5, 1.6, 1.2, CHAR, 0, -18) + E(5, 0, 1.6, 1.2, CHAR, 0, -18)
           + E(-7, 5, 1.6, 1.2, CHAR, 0, -18) + R(-17, 9, 34, 4, 1.6, CHAR2, T), 'translate(20 15)')
    return o


def mu_gramophone(i):
    return town_gramophone(33, 56, 1.3, 2.0)


def mu_wall(i):
    rnd = random.Random(1818)
    o = R(0, 0, 360, 780, 0, TEALW, 0)
    for r in range(13):
        for c in range(7):
            x, y = c * 60 + (30 if r % 2 else 0), r * 64 + 20
            if (r + c) % 2:
                o += P(star(x, y, 5, 4, 0.42), TEALW2, 0)
            else:
                o += E(x - 1.6, y + 3, 3.6, 2.8, TEALW2, 0, -18) + Ln(f'M{x + 1.6} {y + 2.4}V{y - 7}', 1.6, TEALW2)
    # a window with red velvet curtains (top left)
    o += R(14, 116, 62, 62, 8, '#cfe9f2', S) + Ln('M45 116V178M14 147H76', T) + P('M20 170Q30 160 40 168Q52 158 70 170V176H20Z', '#bfe0c8', 0) + R(14, 116, 62, 62, 8, 'none', S)
    o += P('M10 112H34Q32 140 12 156Z', VEL, S) + P('M80 112H56Q58 140 78 156Z', VEL, S) + R(6, 108, 78, 7, 3, BRS, S)
    # sheet music pinned up, the gramophone on a shelf, a ukulele and the toy piano
    o += sheet(140, 146, 34, 44, -5, 3) + sheet(196, 150, 34, 44, 4, 5)
    o += R(286, 172, 66, 6, 2.5, WAL2, S) + town_gramophone(322, 172, 1.3, 2.0) + G(note_pair(IVORY, 1.6), 'translate(264 122) scale(0.9)')
    o += sheet(30, 300, 34, 44, 6, 8) + G(ukulele(), 'translate(303 262) rotate(14 30 30) scale(0.95)')
    o += G(toy_piano(), 'translate(1 398) scale(0.95)') + sheet(330, 430, 34, 44, -6, 11)
    o += G(trumpet(), 'translate(294 548) scale(0.9)') + G(note_pair(IVORY, 1.6), 'translate(14 560) scale(0.9)')
    o += G(tambourine(), 'translate(2 636) scale(0.9)') + sheet(330, 690, 34, 44, 5, 14)
    return o


add(G18, 'music-floor', 'Music-room floorboards (tile)', 120, 96, mu_floor, [0, 0], 'tiles both ways; plain boards, so the rug can go where it suits a hole (music-rug)')
add(G18, 'music-rug', 'Round cream rug (decor, on the floor)', 72, 72, mu_rug, note='an extra piece, not in the brief: lay it on the floor in places, under the other pieces (a rug in every floor tile read as polka dots)')
b4.rails(G18, WAL, WAL2, BRS, Ln('M22 12.5H74', 1.3, WAL3), 'Brass-capped wooden rail')
add(G18, 'music-cup', 'Record label (under the hole)', 60, 60, mu_cup, note='the kit cup sits in the middle; the hole is 26 across')
add(G18, 'music-keys', 'Piano keys (tile)', 120, 60, mu_keys(False), note='six white keys, each 20 wide; tiles across (the end lines sit on the tile edges)')
add(G18, 'music-keys-lit', 'Piano keys, pressed (tile)', 120, 60, mu_keys(True), note='the same keys in a flat warm tint: clip it to the one key that is pressed')
for kk, nm in (('a', 'coral'), ('b', 'yellow'), ('c', 'teal'), ('d', 'blue')):
    add(G18, f'music-xylo-{kk}', f'Xylophone bar, {nm} (boost pad)', 80, 22, mu_xylo(kk), note='the arrow points up: turn the bar to the way it sends the ball')
add(G18, 'music-record', 'Record turntable', 200, 200, mu_record, note='deck radius 94; turn it about its centre (the label and the two light arcs show the turning). '
    "The note on the label is Teeny Golf's own carousel music note")
add(G18, 'music-arm', 'Tonearm (decor)', 40, 110, mu_arm, [20, 10], 'anchored at its pivot; the needle end is at about (25, 96)')
bumper(G18, 'music-drum', 'Drum', 44, 44, mu_drum, "seen from above: a very bouncy bumper of radius 17. Reused: the colours and the two sticks of the Circus Tents drum", w2=50)
add(G18, 'music-metronome', 'Metronome arm', 40, 120, mu_metronome, [20, 110], 'anchored at its pivot (the bottom); it swings like the pendulums')
add(G18, 'music-header', 'Header ornament: a pair of notes', 44, 44, mu_header, [22, 40], bg='none')
add(G18, 'music-wall', 'Music room (background)', 360, 780, mu_wall, [0, 0],
    "fills the screen behind the course. Reused: the gramophone of the arcade town's Music-box carousel (arcade/js/town-art.js)")
add(G18, 'music-stand', 'Music stand (decor)', 40, 50, mu_stand, [20, 48])
add(G18, 'music-notes', 'Pair of notes (decor and the win)', 30, 30, mu_notes)
add(G18, 'music-gramophone', 'Gramophone (decor)', 60, 60, mu_gramophone, note="Reused: the gramophone of the arcade town's Music-box carousel (arcade/js/town-art.js), the same drawing, bigger")
WIN18 = '#f6e2c0'
add(G18, 'music-stage', 'Little stage front (the win)', 300, 60, mu_stage, [150, 58], 'front view; the instruments stand with their anchors on y 6 of the stage (its floor)', bg=WIN18)
for kk, nm, fn in INST:
    add(G18, f'music-inst-{kk}', f'Instrument {kk.upper()}: {nm} (the win)', 60, 60, (lambda fn: lambda i: fn())(fn), [30, 58],
        'front view. Reused: the Circus Tents drum (circus-tents/js/art.js), the same drawing' if kk == 'a' else 'front view', bg=WIN18)
add(G18, 'music-note-big', 'Big music note (the win)', 40, 44, mu_note_big, note='a few float up in the finale', bg=WIN18)

EMB18 = G(note_pair(VEL, 1.9), 'translate(36 36) scale(1.5) translate(-15.4 -14)')
add('ui', 'sign-music', 'World sign: Music Room', 72, 88, golf.sign(EMB18, '#f6dfa8'), [36, 84], 'no locks, no stars; every world is open', bg='none')

# ---- Lion the conductor: a red velvet bow tie in every frame, a baton to cheer with
BOW = (f'<path d="M100,171 L80,160 Q76,171 80,182 Z" fill="#d9534f" {K}/><path d="M100,171 L120,160 Q124,171 120,182 Z" fill="#d9534f" {K}/>'
       f'<circle cx="100" cy="171" r="6" fill="#eb7c74" {K}/>')


def held_baton(x, y, side):
    o = '<path d="M0 0V-84" fill="none" stroke="#7a4e32" stroke-width="8.6" stroke-linecap="round"/><path d="M0 0V-84" fill="none" stroke="#fff8e8" stroke-width="3.6" stroke-linecap="round"/>'
    o += f'<ellipse cx="0" cy="2" rx="7.5" ry="11" fill="#dcae78" {K}/>'
    o = G(o, f'translate({x} {y}) rotate({24 * side})')
    o += G(note_pair('#d9534f', 2.4), f'translate({x + (4 if side > 0 else -40)} {y - 126}) scale(1.2)')
    return o


b4.caddie('music', 'lion', 'lion-music', -1, held_baton, label='Music Room caddie', over=BOW)
b4.face_box('music', 'lion', 'lion-music', (-17, -17, 234), over=BOW,
            note='Music Room only: Lion in his red velvet bow tie, for the tip bubble; framed like COZY_VISIT.portrait')
ITEMS = b4.MINE[N0:]


# ================================================================== one phone-size hole per world
def scene_market():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['market-wall']['fn']('w')
    o += g('market-string', 36, 158) + g('market-string', 132, 158) + g('market-string', 228, 158)
    o += g('market-sign', 30, 246) + g('market-noodles', 30, 420) + g('market-fan', 332, 372, 14) + g('market-noodles', 332, 540, 30, 0.9)
    o += tiles('market-floor', 'sc-mkt', d)
    o += '<clipPath id="sc-pond"><rect x="60" y="392" width="240" height="72"/></clipPath><g clip-path="url(#sc-pond)">' + ''.join(g('market-pond', x, 428) for x in (60, 156, 252)) + '</g>'
    o += g('market-koi', 146, 412) + g('market-stone', 112, 430) + g('market-stone-sunk', 182, 436) + g('market-stone', 250, 428)
    o += G(g('market-koi', 0, 0), 'translate(222 450) scale(-1 1)')
    o += rope(d, 10, MWOOD) + ''.join(C(x, y, 8.5, MWOOD, S) + C(x, y, 3, AMBER, T) for x, y in ((60, 320), (300, 320), (60, 560), (300, 560)))
    o += g('market-stall', 150, 318, 0, 0.8) + g('market-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=W17['flagCloth'])
    o += g('market-lantern-lit', 100, 244) + g('market-lantern', 256, 336) + g('market-lantern', 96, 530) + g('market-lantern-lit', 262, 560) + g('market-lantern', 190, 596)
    return o + g('tee-mat', 180, 676) + g('aim-dots', 180, 660, -3) + g('ball', 180, 676)


def scene_music():
    d = 'M60 212Q60 192 80 192H280Q300 192 300 212V690Q300 710 280 710H80Q60 710 60 690Z'
    o = BY['music-wall']['fn']('w')
    o += tiles('music-floor', 'sc-mus', d) + g('music-rug', 236, 668, 0, 0.86)
    o += '<clipPath id="sc-keys"><rect x="60" y="570" width="240" height="64"/></clipPath><g clip-path="url(#sc-keys)">' + ''.join(g('music-keys', x, 602) for x in (120, 240)) + '</g>'
    o += '<clipPath id="sc-key1"><rect x="140" y="572" width="20" height="60"/></clipPath><g clip-path="url(#sc-key1)">' + g('music-keys-lit', 120, 602) + '</g>'
    o += rope(d, 10, WAL) + ''.join(C(x, y, 8.5, WAL, S) + C(x, y, 3, BRS, T) for x, y in ((60, 330), (300, 330), (60, 520), (300, 520)))
    o += g('music-record', 164, 440, 20, 0.74) + g('music-arm', 262, 380, 28, 0.9)
    o += g('music-xylo-a', 112, 322, 0, 0.9) + g('music-xylo-b', 112, 296, 0, 0.9) + g('music-xylo-c', 112, 270, 0, 0.9) + g('music-xylo-d', 112, 244, 0, 0.9)
    o += g('music-cup', 246, 246) + g('cup', 246, 246) + g('flag', 246, 246, col=W18['flagCloth'])
    o += g('music-drum', 256, 322) + g('music-drum', 92, 540) + g('music-drum', 268, 530)
    o += g('music-metronome', 180, 700, 16, 0.8)
    return o + g('tee-mat', 110, 672) + g('aim-dots', 110, 656, 4) + g('ball', 110, 672)


def extra_market(show):
    o = '<h2>The win: nine lanterns light up, then sky lanterns float off</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:330px;height:300px;margin:0 auto;background:{NIGHT};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    o += '<svg viewBox="0 0 330 300" style="position:absolute;left:0;top:0;width:330px"><path d="M0 40Q165 78 330 40" fill="none" stroke="#fbe7c0" stroke-width="2"/></svg>'
    for k in range(9):
        t = (k + 0.5) / 9
        x, y = 330 * t, 40 + 2 * 38 * t * (1 - t)
        nm = 'market-lantern-big-lit' if k < 6 else 'market-lantern-big'
        o += f'<img src="../market/{nm}.svg" style="position:absolute;left:{x - 17:.1f}px;top:{y - 2.3:.1f}px;width:34px">'
    for x, y, w in ((40, 190, 40), (120, 150, 34), (200, 200, 40), (270, 140, 30)):
        o += f'<img src="../market/market-sky-lantern.svg" style="position:absolute;left:{x}px;top:{y}px;width:{w}px">'
    for x, y in ((90, 130), (170, 250), (250, 230), (300, 120), (30, 150)):
        o += f'<img src="../market/market-spark.svg" style="position:absolute;left:{x}px;top:{y}px;width:14px">'
    o += '</div><h2>The map</h2><div class="note">The new sign (Mr. Picky 3 places it on the 18-spot map).</div><div class="grid">' + show('sign-market', 1.6) + '</div>'
    return o


def extra_music(show):
    o = '<h2>The win: a tiny concert</h2><div class="note">Front-on pieces, put together to check the sizes.</div>'
    o += f'<div style="position:relative;width:330px;height:200px;margin:0 auto;background:{WIN18};border:3px solid #7a4e32;border-radius:22px;overflow:hidden">'
    o += '<img src="../music/music-stage.svg" style="position:absolute;left:15px;top:128px;width:300px">'
    for k, (kk, nm, fn) in enumerate(INST):
        o += f'<img src="../music/music-inst-{kk}.svg" style="position:absolute;left:{22 + k * 32.4:.1f}px;top:{134 - 36 * 58 / 60:.1f}px;width:36px">'
    for x, y, w, nm in ((50, 30, 30, 'note-big'), (130, 14, 24, 'notes'), (200, 36, 30, 'note-big'), (262, 18, 24, 'notes')):
        o += f'<img src="../music/music-{nm}.svg" style="position:absolute;left:{x}px;top:{y}px;width:{w}px">'
    o += '</div><div class="note" style="margin-top:8px">The nine instruments, bigger.</div><div class="grid">'
    o += '</div><h2>The map</h2><div class="note">The new sign (Mr. Picky 3 places it on the 18-spot map).</div><div class="grid">' + show('sign-music', 1.6) + '</div>'
    return o


def render(worlds):
    """Renders the sheet pages to PNG with headless Edge, from its own server thread (nothing is left running)."""
    import subprocess, tempfile, threading
    from functools import partial
    from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
    from PIL import Image

    class H(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = ThreadingHTTPServer(('127.0.0.1', 9147), partial(H, directory=golf.ART))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
    prof = os.path.join(tempfile.gettempdir(), 'golf-edge-prof-p6')
    try:
        for w in worlds:
            tmp = os.path.join(tempfile.gettempdir(), f'_picky6_{w}.png')
            out = os.path.join(golf.ART, f'contact-sheet-{w}.png')
            subprocess.run([edge, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={prof}', '--virtual-time-budget=20000',
                            '--force-device-scale-factor=2', '--window-size=390,7600', f'--screenshot={tmp}', f'http://127.0.0.1:9147/_src/sheet-{w}.html'],
                           check=True, capture_output=True, timeout=180)
            im = Image.open(tmp).convert('RGB')
            bg = im.getpixel((2, im.height - 2)); px = im.load(); y = im.height - 1
            while y > 0 and all(px[x, y] == bg for x in range(0, im.width, 3)):
                y -= 1
            im.crop((0, 0, im.width, min(im.height, y + 30))).save(out, optimize=True)
            os.remove(tmp)
            print(out, im.width, y + 30)
    finally:
        srv.shutdown()


def main():
    b4.build(ITEMS, {'market': W17, 'music': W18}, {'market': scene_market, 'music': scene_music}, {'market': PAVE, 'music': FLOORW},
             ' Worlds 17 and 18 add the groups market (Lantern Night Market, caddie Jingles, ids jingles-market-*) and music (Music Room, caddie Lion, '
             'ids lion-music-*), with ui/sign-market and ui/sign-music, made by _src/world17_18.py; their notes say which drawings come from the other arcade games.',
             extra={'market': extra_market, 'music': extra_music})
    if 'render' in sys.argv[1:]:
        render([a for a in sys.argv[1:] if a in ('market', 'music')] or ['market', 'music'])


if __name__ == '__main__':
    main()
