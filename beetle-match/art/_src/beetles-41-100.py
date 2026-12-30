# Beetle Match art, batch 4: forty more beetles (2026-12-30), for 100 in all. Run: python more3.py
# Borrows the helpers from the first batches (beetles.py, more2.py) without re-running them, writes ONLY the new SVGs
# into the game's img/beetles/, and appends its entries to img/beetles.json (replacing only its own ids).
import json, math, os, random, sys, types

SRC = r'C:/Users/justi/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/side-session-notes/local_a9783307-bfba-4d99-bfd4-01ed7acd2702/beetles/art/_src'
sys.path.insert(0, SRC)
sys.modules.setdefault('more', types.ModuleType('more'))
import beetles as bt
import more2 as m2
from kit import *

reg, build, mirror, rope, prof, spark, clip, INK, B, D = bt.reg, bt.build, bt.mirror, bt.rope, bt.prof, bt.spark, bt.clip, bt.INK, bt.B, bt.D
HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.environ.get('BEETLE_ART') or os.path.join(HERE, '..', 'beetles-100-wt', 'beetle-match', 'img')
NEW = []
CREAM = '#fff6e6'
ribs, longhorn, line2, shell = m2.ribs, m2.longhorn, m2.line2, m2.shell

# a few shared outlines
LONG = lambda: prof(100, 78, [(86, 30), (106, 35), (132, 33), (158, 23), (178, 11)], 189)          # the jewel beetles
CHAFER = lambda: prof(100, 96, [(101, 42), (118, 49), (150, 47), (172, 36), (184, 16)], 189)       # the flower chafers
SWIM = lambda: prof(100, 88, [(96, 34), (116, 44), (142, 45), (166, 34), (182, 15)], 190)         # the water beetles
SLIM = lambda: prof(100, 86, [(94, 28), (112, 32), (142, 32), (166, 26), (182, 13)], 190)         # slim, parallel-sided


def bez(p, t):
    u = 1 - t
    return tuple(u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k] for k in (0, 1))


def rhomb(x, y, r, col):
    return P(f'M{f(x)} {f(y - r)}L{f(x + r * .7)} {f(y)}L{f(x)} {f(y + r)}L{f(x - r * .7)} {f(y)}Z', col, 0)


def elbow(y0, s, col=OL):
    """A weevil's elbowed feeler from the snout (y0) out to a little club."""
    return Ln(f'M100 {y0}L{100 + s * 18} {y0 - 6}L{100 + s * 26} {y0 + 5}', 4.5, col) + C(100 + s * 26, y0 + 5, 4.4, col, 0)


# ------------------------------------------------------------------ jewel beetles
@reg(NEW, 'tamamushi', 'Tamamushi jewel beetle', line='Its wing cases decorated a shrine in Japan 1,300 years ago.', silhouette='long')
def _(fid):
    st, st2 = '#a8489a', '#d27fc4'
    stripe = lambda s: f'M{100 + s * 17} 82C{100 + s * 22} 118 {100 + s * 21} 150 {100 + s * 9} 184'
    pat = mirror(lambda s: Ln(stripe(s), 10, st) + Ln(stripe(s), 3, st2)) + spark(78, 106, 8) + spark(124, 152, 5)
    ppat = mirror(lambda s: Ln(f'M{100 + s * 13} 56V86', 8, st))
    return build(fid, dict(head=(46, 24, 18), pro=(70, 31, 15), ely=(134, 34, 55), etop=78, ebot=189, epath=LONG(), legbody=(126, 32, 44),
                           leg='#2f8f5a', ecol='#3fb070', eshade='#2f9a5c', pattern=pat, pcol='#3fb070', ppattern=ppat, hcol='#3fb070', fs=0.72))


@reg(NEW, 'hairy-jewel', 'Hairy jewel beetle', line='Wears tufts of fluffy wax, like it rolled through a snowdrift.', silhouette='fuzzy')
def _(fid):
    ep = prof(100, 92, [(98, 34), (116, 43), (144, 43), (166, 33), (182, 15)], 190)
    def tuft(x, y, r, sd):
        return E(x + 1, y + 2.5, r, r * 0.8, '#5a6a32', 0) + P(scallop(x, y, r, r * 0.9, 9, 0.6, sd), '#f6ead0', B) + P(scallop(x - r * .15, y - r * .2, r * .45, r * .4, 7, 0.4, sd + 3), '#fffaf2', 0)
    pat = ''.join(tuft(100 + s * x, y, r, i) for s in (1, -1) for i, (x, y, r) in enumerate(((16, 110, 8.5), (33, 128, 8.5), (14, 146, 8), (30, 164, 8), (14, 180, 6.5))))
    ppat = tuft(84, 90, 7, 1) + tuft(116, 90, 7, 2)
    return build(fid, dict(head=(64, 24, 18), pro=(88, 36, 17), ely=(141, 43, 49), etop=92, ebot=190, epath=ep, legbody=(136, 40, 40), leg=INK,
                           ecol='#7a8a48', eshade='#68783c', pattern=pat, pcol='#7a8a48', ppattern=ppat, hcol='#7a8a48', fs=0.8))


@reg(NEW, 'golden-jewel', 'Golden jewel beetle', line='Once crawled out of an old wooden staircase after 51 years inside.', silhouette='long')
def _(fid):
    ep = prof(100, 80, [(88, 31), (108, 36), (134, 35), (160, 26), (180, 12)], 190)
    inner = prof(100, 88, [(94, 21), (108, 26), (134, 25), (158, 17), (172, 5)], 180)
    pat = P(inner, '#9fbf3a', 0) + ribs('#7f9e2a', (10, 19), 98, 174) + spark(84, 110, 7)
    ppat = mirror(lambda s: E(100 + s * 26, 71, 8, 16, '#d9893a', 0))
    return build(fid, dict(head=(48, 23, 17), pro=(71, 30, 14), ely=(135, 35, 55), etop=80, ebot=190, epath=ep, legbody=(126, 32, 44), leg='#7f6a2a',
                           ecol='#d9893a', pattern=pat, pcol='#9fbf3a', ppattern=ppat, hcol='#9fbf3a', fs=0.72))


# ------------------------------------------------------------------ tortoise beetles in new colours
@reg(NEW, 'tortoise-green', 'Green tortoise beetle', line='Sits flat on a mint leaf and simply vanishes.', silhouette='flat')
def _(fid):
    fl = E(100, 124, 78, 58, '#7cc664', B)
    fl += ''.join(Ln(f'M{f(100 + 50 * math.cos(a))} {f(128 + 36 * math.sin(a))}L{f(100 + 70 * math.cos(a))} {f(124 + 51 * math.sin(a))}', D, '#5aa84c')
                  for a in [math.pi * k / 7 + 0.1 for k in range(-1, 9)])
    fl += E(100, 124, 70, 51, 'none', 3, 0, '#9fd888')
    pat = dots(12, in_rect(68, 104, 64, 56), ['#5aa84c'], 2.3, 7, 11) + spark(82, 116, 8)
    return build(fid, dict(head=(78, 24, 17), pro=(98, 38, 15), ely=(132, 42, 38), legs=False, leg=INK, seam=False, ecol='#6fbf5e', eshade='#5aa84c',
                           pattern=pat, under=fl, pcol='#7cc664', phi='#b6e6a0', hcol='#7cc664'))


@reg(NEW, 'tortoise-spotted', 'Spotted tortoise beetle', line='Clamps its clear little brim to a leaf when it wants some peace.', silhouette='flat')
def _(fid):
    pat = ''.join(C(x, y, r, INK, 0) for x, y, r in ((80, 118, 9), (120, 118, 9), (100, 142, 10), (80, 164, 8.5), (120, 164, 8.5)))
    ppat = C(100, 94, 6, INK, 0)
    return build(fid, dict(head=(72, 26, 19), pro=(94, 36, 16), ely=(132, 40, 42), legs=False, leg=INK, seam=False, ecol='#f08a2e', eshade='#d9741e',
                           pattern=pat + spark(126, 140, 5), under=shell('#fdf0d2', '#efd7a4', '#fffaf0'), pcol='#f4a040', phi='#fbd29a', hcol='#f4a040'))


@reg(NEW, 'tortoise-palmetto', 'Palmetto tortoise beetle', line='Holds on with about 60,000 tiny sticky foot hairs.', silhouette='flat')
def _(fid):
    fl = E(100, 122, 74, 64, '#3a4670', B)
    fl += ''.join(Ln(f'M{f(100 + 50 * math.cos(a))} {f(126 + 43 * math.sin(a))}L{f(100 + 68 * math.cos(a))} {f(122 + 58 * math.sin(a))}', D, '#55639a')
                  for a in [2 * math.pi * (k + .5) / 18 for k in range(18)])
    pat = P('M70 108Q82 98 98 100Q84 106 76 124Z', '#7f8fc4', 0) + spark(120, 150, 6)
    return build(fid, dict(head=(84, 22, 15), pro=(100, 34, 14), ely=(134, 44, 42), legs=False, leg=INK, seam=False, ecol='#2a3350', eshade='#222a44',
                           pattern=pat, under=fl, pcol='#2a3350', phi='#7f8fc4', hcol='#2a3350', dark=True, fs=0.72))


# ------------------------------------------------------------------ longhorns
@reg(NEW, 'titan', 'Titan beetle', line='One of the biggest beetles in the world, about as long as a banana.', silhouette='big')
def _(fid):
    jc = '#2e1a14'
    jaws = mirror(lambda s: P(f'M{100 + s * 8} 46C{100 + s * 22} 46 {100 + s * 24} 38 {100 + s * 10} 34C{100 + s * 14} 38 {100 + s * 12} 41 {100 + s * 4} 42Z', jc, B))
    ant = mirror(lambda s: Ln(f'M{100 + s * 16} 52C{100 + s * 46} 46 {100 + s * 70} 80 {100 + s * 78} 128', 5))
    spines = mirror(lambda s: ''.join(P(f'M{100 + s * 36} {y - 4}L{100 + s * 47} {y + 1}L{100 + s * 36} {y + 5}Z', '#4a2c22', D) for y in (72, 82, 92, 102)))
    ep = prof(100, 106, [(110, 37), (130, 39), (164, 38), (184, 28), (194, 12)], 196)
    pat = ribs('#3a2018', (12, 25), 114, 190) + spark(80, 128, 7)
    return build(fid, dict(head=(56, 22, 15), pro=(88, 36, 18), ely=(151, 39, 45), etop=106, ebot=196, epath=ep, feel='', legbody=(148, 36, 42), leg=INK,
                           under=jaws + ant + spines, ecol='#4a2c22', eshade='#3e241c', hi='#7a5040', pattern=pat, pcol='#3a2018', phi='#6a4434', hcol='#3a2018', dark=True, fs=0.7))


@reg(NEW, 'wallace', "Wallace's longhorn", line='Its feelers stretch more than twice as long as its body.', silhouette='long')
def _(fid):
    ep = prof(100, 80, [(88, 30), (110, 33), (140, 31), (166, 24), (182, 13)], 189)
    ant = ''
    for s in (1, -1):
        p = [(100 + s * 14, 40), (100 + s * 64, -14), (100 + s * 100, 40), (100 + s * 92, 190)]
        ant += Ln(f'M{p[0][0]} {p[0][1]}C{p[1][0]} {p[1][1]} {p[2][0]} {p[2][1]} {p[3][0]} {p[3][1]}', 5)
        for t in (0.12, 0.26, 0.4, 0.54, 0.68, 0.82, 0.95):
            x, y = bez(p, t)
            ant += C(x, y, 4, '#efe6d2', 3)
    rnd = random.Random(21)
    pat = ''.join(P(wob(100 + s * x, y, r, r * 0.85, 6, 0.25, rnd.randint(1, 99)), '#f3ead8', 0)
                  for s in (1, -1) for x, y, r in ((16, 98, 5), (24, 120, 6), (12, 138, 4.5), (22, 156, 5.5), (12, 174, 4)))
    ppat = mirror(lambda s: E(100 + s * 12, 72, 5, 8, '#f08a3c', 0))
    return build(fid, dict(head=(50, 24, 18), pro=(72, 30, 14), ely=(134, 33, 55), etop=80, ebot=189, epath=ep, feel='', legbody=(128, 30, 44), leg=INK,
                           ecol='#9c8a72', eshade='#857358', hi='#c4b49a', pattern=pat, under=ant, pcol='#8a7860', ppattern=ppat, hcol='#8a7860', dark=True, fs=0.72))


@reg(NEW, 'musk', 'Musk beetle', line='Smells sweetly of roses, which is unusual for a beetle.', silhouette='long')
def _(fid):
    spines = mirror(lambda s: P(f'M{100 + s * 26} 66L{100 + s * 38} 72L{100 + s * 26} 80Z', '#4a9a5e', D))
    pat = ribs('#3a8250', (11, 22), 92, 178) + spark(82, 106, 7) + spark(118, 150, 4)
    return longhorn(fid, '#4a9a5e', '#3e8650', '#a6dcae', pat, '', '#4a9a5e', False, under=spines)


@reg(NEW, 'elderberry', 'Elderberry borer', line='Lives on elderberry bushes and nowhere else at all.', silhouette='long')
def _(fid):
    g = '#f2b23e'
    pat = mirror(lambda s: P(wob(100 + s * 17, 102, 15, 22, 8, 0.12, 3 + (s > 0)), g, 0)) + spark(82, 150, 6)
    return longhorn(fid, '#3a4a86', '#2f3c72', '#7f8fd0', pat, '', '#3a4a86', True)


@reg(NEW, 'sabertooth', 'Sabertooth longhorn', line='Carries a pair of jaws like garden shears.', silhouette='horned')
def _(fid):
    jc = '#5a3a2a'
    jaws = mirror(lambda s: rope(f'M{100 + s * 12} 50C{100 + s * 34} 40 {100 + s * 36} 16 {100 + s * 13} 6', 8, jc))
    ant = mirror(lambda s: Ln(f'M{100 + s * 16} 54Q{100 + s * 50} 44 {100 + s * 62} 74', 4.5))
    ep = prof(100, 92, [(100, 35), (118, 39), (146, 37), (170, 28), (184, 13)], 190)
    rnd = random.Random(31)
    pat = ''.join(P(wob(x, y, r, r * 0.6, 7, 0.35, rnd.randint(1, 99), rnd.randint(-30, 30)), '#6e4a32', 0)
                  for x, y, r in ((80, 110, 9), (122, 114, 10), (100, 136, 8), (72, 150, 8), (128, 152, 9), (92, 170, 8), (114, 178, 6)))
    pat += ''.join(P(wob(x, y, r, r * 0.6, 6, 0.3, rnd.randint(1, 99)), '#ecd5a6', 0) for x, y, r in ((98, 112, 5), (112, 156, 5), (76, 130, 4), (84, 186, 4)))
    return build(fid, dict(head=(56, 22, 16), pro=(80, 37, 16), ppath=scallop(100, 80, 38, 17, 12, 0.16), ely=(141, 37, 49), etop=92, ebot=190, epath=ep, feel='',
                           legbody=(136, 34, 42), leg=INK, under=jaws + ant, ecol='#c9a06a', eshade='#b38a56', pattern=pat,
                           pcol='#8a6040', phi='#b08360', hcol='#6e4a32', dark=True, fs=0.72))


# ------------------------------------------------------------------ horns and jaws
@reg(NEW, 'golden-stag', 'Golden stag beetle', line='A little stag beetle that glints gold and green in the Australian sun.', silhouette='horned')
def _(fid):
    jc = '#a8902a'
    jaws = mirror(lambda s: rope(f'M{100 + s * 10} 60C{100 + s * 18} 54 {100 + s * 22} 48 {100 + s * 18} 42', 6.5, jc) + rope(f'M{100 + s * 18} 42l{-s * 4} -3', 4.5, jc))
    pat = spark(80, 124, 10) + spark(120, 158, 6) + P('M64 120Q70 104 84 100Q74 112 72 130Z', '#e6d46a', 0)
    return build(fid, dict(head=(74, 26, 19), pro=(100, 40, 18), ely=(144, 42, 42), leg='#8a7428', feel='side', ecol='#c9b23a', eshade='#b09a2a', hi='#e6d46a',
                           pattern=pat, under=jaws, pcol='#c9b23a', phi='#e6d46a', hcol='#6fb34a', fs=0.82))


@reg(NEW, 'eastern-hercules', 'Eastern Hercules beetle', line='Turns darker when the air is damp, like a little weather report.', silhouette='horned')
def _(fid):
    hc = '#4a3a2e'
    horn = rope('M102 98C122 76 122 44 102 24', 6, hc) + P('M114 66L124 62L115 76Z', hc, D) + P('M112 50L122 46L113 58Z', hc, D)
    head = rope('M98 72C86 64 86 52 93 42', 5, hc)
    rnd = random.Random(14)
    pat = ''.join(P(wob(x, y, r, r * 0.75, 7, 0.35, rnd.randint(1, 99), rnd.randint(0, 90)), '#7a5a40', 0) for x, y, r in ((80, 128, 7), (120, 124, 8), (68, 152, 6), (108, 150, 9), (88, 172, 7), (130, 168, 6)))
    ppat = P(wob(84, 112, 6, 4, 6, 0.3, 3), '#7a5a40', 0) + P(wob(120, 114, 5, 4, 6, 0.3, 4), '#7a5a40', 0)
    return build(fid, dict(head=(88, 24, 17), pro=(110, 40, 17), ely=(150, 43, 37), leg=INK, feel='side', ecol='#c9cf9e', eshade='#b2b886', hi='#e8ecc8',
                           pattern=pat, horns=horn + head, pcol='#c9cf9e', ppattern=ppat, hcol='#6a5444', dark=True, fs=0.74))


@reg(NEW, 'minotaur', 'Minotaur beetle', line='Digs a burrow over a metre deep, then fills it with snacks.', silhouette='horned')
def _(fid):
    hc = '#3a3a48'
    horns = mirror(lambda s: P(f'M{100 + s * 24} 108C{100 + s * 28} 92 {100 + s * 26} 78 {100 + s * 16} 62C{100 + s * 36} 74 {100 + s * 40} 92 {100 + s * 38} 108Z', hc, B))
    mid = ''
    pat = ribs('#45465a', (13, 27)) + spark(80, 126, 8)
    return build(fid, dict(head=(90, 18, 13), pro=(114, 46, 18), ely=(152, 48, 38), leg=INK, feel='side', ecol='#2f2f3a', eshade='#26262f', hi='#6f7896',
                           pattern=pat, horns=horns, ppattern=P('M92 122Q100 100 108 122Z', '#4a4a5a', D), pcol='#2f2f3a', phi='#6f7896', hcol='#3a3a48', dark=True, fs=0.66))


@reg(NEW, 'manticora', 'Giant tiger beetle', line='Named after a beast of legend, and mostly jaws.', silhouette='horned')
def _(fid):
    jc = '#4a3a36'
    jaws = rope('M112 46C134 42 138 22 124 12', 8, jc) + rope('M88 46C70 44 62 30 70 18', 8, jc)
    ant = mirror(lambda s: Ln(f'M{100 + s * 18} 50Q{100 + s * 46} 34 {100 + s * 66} 52', 4))
    pat = mirror(lambda s: ''.join(Ln(f'M{100 + s * x} {100 + i * 6}Q{100 + s * (x + 6)} 140 {100 + s * max(4, x - 5)} {182 - i * 8}', 2.6, '#5f5054') for i, x in enumerate((12, 24, 35)))) + spark(80, 116, 7)
    return build(fid, dict(head=(56, 26, 19), pro=(82, 27, 14), ppath=prof(100, 69, [(74, 24), (82, 27), (92, 22)], 96), ely=(140, 44, 48), leg=INK, legout=1.2, feel='',
                           seam=False, under=jaws + ant, ecol='#3a3034', eshade='#2f272a', hi='#6f6268', pattern=pat, pcol='#3a3034', phi='#6f6268', hcol='#4f4246', dark=True, fs=0.8))


# ------------------------------------------------------------------ weevils
@reg(NEW, 'diamond-weevil', 'Diamond weevil', line='Sparkles with tiny scales that work like real crystals.', silhouette='snouted')
def _(fid):
    ep = prof(100, 100, [(106, 30), (124, 44), (146, 48), (166, 40), (181, 20)], 188)
    snout = elbow(30, 1) + elbow(30, -1) + rope('M100 52V18', 9, '#3a3230')
    pat = ''.join(rhomb(100 + s * x, y, 3.6 if (x + y) % 3 else 4.4, '#4fe0a8' if (x + y) % 2 else '#9ff0c8')
                  for s in (1, -1) for x in (10, 22, 34) for y in range(108 + (x // 12) * 4, 186, 12) if (x / 48) ** 2 + ((y - 144) / 44) ** 2 < 0.92)
    ppat = ''.join(rhomb(100 + s * x, y, 3.2, '#4fe0a8') for s in (1, -1) for x, y in ((10, 90), (24, 94), (14, 104)))
    return build(fid, dict(head=(70, 26, 20), pro=(96, 34, 16), ely=(144, 48, 44), etop=100, ebot=188, epath=ep, feel='', leg=INK, under=snout,
                           ecol='#3a3230', pattern=pat, pcol='#3a3230', ppattern=ppat, hcol='#3a3230', dark=True, fs=0.78))


@reg(NEW, 'easter-egg-weevil', 'Easter egg weevil', line='So hard-shelled that birds and lizards give up on it.', silhouette='snouted')
def _(fid):
    snout = elbow(42, 1) + elbow(42, -1) + rope('M100 64V40', 14, '#3a3550')
    t, c = '#5fd6c8', '#f4877a'
    pat = mirror(lambda s: C(100 + s * 18, 116, 8, t, 0) + C(100 + s * 18, 116, 3.6, '#3a3550', 0) + C(100 + s * 34, 140, 7, t, 0) + C(100 + s * 34, 140, 3.2, '#3a3550', 0)
                 + C(100 + s * 15, 166, 7.5, t, 0) + C(100 + s * 15, 166, 3.4, '#3a3550', 0))
    pat += Ln('M50 142Q62 132 74 142T98 142T122 142T146 142T158 140', 6, c) + Ln('M58 184Q70 176 82 184T106 184T130 184T146 182', 5, c) + spark(76, 126, 6)
    ppat = C(100, 98, 6, t, 0) + C(100, 98, 2.6, '#3a3550', 0)
    return build(fid, dict(head=(74, 22, 16), pro=(98, 28, 15), ely=(146, 48, 46), leg=INK, feel='', under=snout, ecol='#3a3550', pattern=pat,
                           pcol='#3a3550', ppattern=ppat, hcol='#3a3550', dark=True, fs=0.72))


@reg(NEW, 'bearded-weevil', 'Bearded weevil', line='Wears a fluffy ginger beard on the end of its long nose.', silhouette='snouted')
def _(fid):
    ep = prof(100, 94, [(100, 25), (118, 31), (148, 31), (170, 23), (184, 10)], 192)
    beard = P(scallop(100, 36, 30, 22, 18, 0.42), '#e08a3a', B) + mirror(lambda s: P(scallop(100 + s * 14, 34, 9, 10, 8, 0.3, 1), '#f2b064', 0))
    snout = beard + rope('M100 62V20', 6, '#3f3638') + elbow(56, 1) + elbow(56, -1)
    pat = P('M60 126H140V142H60Z', '#a8503a', 0) + ribs('#5a3a32', (10, 20), 104, 182) + spark(84, 116, 6)
    return build(fid, dict(head=(70, 19, 14), pro=(84, 26, 14), ely=(143, 31, 49), etop=94, ebot=192, epath=ep, feel='', legbody=(138, 28, 42), leg=INK,
                           under=snout, ecol='#3f3638', eshade='#332b2d', pattern=pat, pcol='#3f3638', phi='#6f6266', hcol='#5a4a4a', dark=True, fs=0.6, fdy=1))


# ------------------------------------------------------------------ chafers and scarabs
@reg(NEW, 'flower-gralli', 'Gralli flower beetle', line='Wears a little forked horn, like a tuning fork.', silhouette='horned')
def _(fid):
    g = '#3fae6a'
    horn = rope('M100 54V30', 6, g) + rope('M100 33L90 20', 5, g) + rope('M100 33L110 20', 5, g)
    pat = Ln(CHAFER(), 12, g) + mirror(lambda s: C(100 + s * 38, 132, 3.2, CREAM, 0) + C(100 + s * 36, 152, 3, CREAM, 0) + C(100 + s * 28, 170, 3, CREAM, 0)) + spark(82, 120, 7)
    ppat = Ln('M100 66V100', 4.5, CREAM) + mirror(lambda s: Ln(f'M{100 + s * 16} 70Q{100 + s * 19} 86 {100 + s * 14} 100', 4.5, CREAM))
    return build(fid, dict(head=(60, 24, 18), pro=(84, 42, 18), ely=(142, 49, 46), etop=96, ebot=189, epath=CHAFER(), legbody=(136, 44, 40), leg='#2f8f5a', feel='side',
                           ecol='#f4b84a', eshade='#e2a034', pattern=pat, underhead=horn, pcol=g, ppattern=ppat, hcol=g, fs=0.78))


@reg(NEW, 'hermit', 'Hermit beetle', line='Lives in hollow old trees and smells of ripe apricots.', silhouette='broad')
def _(fid):
    ep = prof(100, 104, [(108, 44), (124, 47), (152, 46), (172, 36), (186, 16)], 192)
    pat = ribs('#4a3450', (16, 32), 110, 184) + P('M64 116Q70 108 80 108Q72 140 74 172Q64 150 64 116Z', '#8a6a8e', 0) + spark(122, 150, 4)
    ppat = mirror(lambda s: E(100 + s * 12, 92, 9, 12, '#4a3450', 0)) + Ln('M100 80V104', 3, '#3a2840')
    return build(fid, dict(head=(64, 25, 18), pro=(92, 42, 19), ely=(148, 47, 44), etop=104, ebot=192, epath=ep, legbody=(144, 44, 40), leg=INK, feel='side', ecol='#5a4060', eshade='#4a3450',
                           pattern=pat, pcol='#5a4060', ppattern=ppat, phi='#8a6a8e', hcol='#5a4060', dark=True, fs=0.84))


@reg(NEW, 'rose-chafer', 'Rose chafer', line='Flies with its wing cases shut, and naps in the roses.', silhouette='broad')
def _(fid):
    fl = ''.join(Ln(f'M{x - w} {y}q{w / 2} {d} {w} 0t{w} 0', 3.6, CREAM) for x, y, w, d in ((80, 150, 6, -3), (118, 146, 6, 3), (100, 168, 5, -3), (72, 172, 4, 3), (130, 170, 4, -3), (88, 128, 4, 2), (124, 126, 4, -2)))
    pat = mirror(lambda s: Ln(f'M{100 + s * 18} 104Q{100 + s * 26} 130 {100 + s * 22} 150', D, '#2fa866')) + fl + spark(80, 116, 8)
    return build(fid, dict(head=(60, 24, 18), pro=(84, 42, 18), ely=(142, 49, 46), etop=96, ebot=189, epath=CHAFER(), legbody=(136, 44, 40), leg='#2f8f5a', feel='side',
                           ecol='#3fbf7a', eshade='#2fa866', hi='#a6ecc4', pattern=pat, pcol='#3fbf7a', phi='#a6ecc4', hcol='#3fbf7a', fs=0.78))


@reg(NEW, 'figeater', 'Figeater beetle', line='Loves ripe figs so much they named it after them.', silhouette='broad')
def _(fid):
    tan = '#d9a54a'
    pat = Ln(CHAFER(), 18, tan) + dots(26, in_rect(62, 104, 76, 78), ['#628a3e'], 1.8, 5, 8)
    ppat = mirror(lambda s: E(100 + s * 40, 86, 9, 20, tan, 0))
    horn = P('M90 46L100 34L110 46Z', '#6f9a48', D)
    return build(fid, dict(head=(58, 24, 17), pro=(84, 42, 18), ely=(142, 49, 46), etop=96, ebot=189, epath=CHAFER(), legbody=(136, 44, 40), leg=INK, feel='side',
                           ecol='#6f9a48', eshade='#628a3e', pattern=pat, underhead=horn, pcol='#6f9a48', ppattern=ppat, hcol='#6f9a48', fs=0.78))


@reg(NEW, 'june-ten-lined', 'Ten-lined June beetle', line='Hisses softly when held, like a tiny kettle.', silhouette='fan-feelered')
def _(fid):
    fans = ''
    for s in (1, -1):
        bx, by = 100 + s * 32, 42
        fans += Ln(f'M{100 + s * 14} 56Q{100 + s * 22} 44 {bx} {by}', 4.5)
        for k in range(4):
            a = math.radians(-90 + s * (-6 + 30 * k))
            d = f'M{bx} {by}L{f(bx + 19 * math.cos(a))} {f(by + 19 * math.sin(a))}'
            fans += Ln(d, 8, OL) + Ln(d, 3.6, '#c98a5a')
    w = '#f6ecda'
    ep = prof(100, 94, [(102, 34), (122, 43), (150, 42), (170, 30), (183, 12)], 191)
    pat = mirror(lambda s: ''.join(Ln(f'M{100 + s * x} {102 + i * 3}Q{100 + s * (x + 5)} 142 {100 + s * max(5, x - 5)} {184 - i * 7}', 4.6, w) for i, x in enumerate((8, 19, 30, 40))))
    ppat = Ln('M100 72V98', 4.4, w) + mirror(lambda s: Ln(f'M{100 + s * 20} 72Q{100 + s * 24} 86 {100 + s * 20} 100', 4.4, w))
    return build(fid, dict(head=(60, 25, 18), pro=(84, 38, 17), ely=(142, 43, 48), etop=94, ebot=191, epath=ep, feel='', legbody=(134, 38, 40), leg=INK,
                           under=fans, ecol='#9a6a44', eshade='#845836', pattern=pat, pcol='#9a6a44', ppattern=ppat, hcol='#9a6a44', dark=True, fs=0.8))


# ------------------------------------------------------------------ leaf beetles
@reg(NEW, 'rosemary', 'Rosemary beetle', line='Striped purple and green, and lives in the herb garden.', silhouette='round')
def _(fid):
    pu = '#8f5fc8'
    pat = mirror(lambda s: ''.join(Ln(f'M{100 + s * x} {102 + i * 3}Q{100 + s * (x + 6)} 142 {100 + s * max(4, x - 5)} {182 - i * 6}', 4.6, pu) for i, x in enumerate((8, 18, 28, 38, 46))))
    pat += spark(78, 116, 8)
    ppat = E(100, 90, 30, 13, pu, 0) + E(100, 88, 14, 6, '#4fae6e', 0)
    return build(fid, dict(head=(64, 26, 19), pro=(90, 42, 19), ely=(138, 47, 47), leg=INK, ecol='#4fae6e', eshade='#3f9a5c', pattern=pat,
                           pcol='#4fae6e', ppattern=ppat, hcol='#8f5fc8', dark=True, fs=0.82))


@reg(NEW, 'asparagus', 'Asparagus beetle', line='Cream squares, an orange edge, and a great love of asparagus.', silhouette='slim')
def _(fid):
    ep = prof(100, 88, [(96, 31), (114, 35), (146, 35), (170, 29), (184, 15)], 190)
    inner = prof(100, 94, [(100, 24), (114, 28), (146, 28), (168, 22), (178, 8)], 184)
    pat = P(inner, '#33406e', 0) + mirror(lambda s: ''.join(R(100 + s * 17 - 6, y - 6, 12, 12, 2.5, '#fff1cf', 0) for y in (106, 134, 162)))
    return build(fid, dict(head=(52, 20, 15), pro=(73, 25, 15), ely=(139, 35, 51), etop=88, ebot=190, epath=ep, legbody=(132, 32, 42), leg=INK, ecol='#f08a3c', pattern=pat,
                           pcol='#e8604a', phi='#f7a08a', hcol=INK, dark=True, fs=0.7))


@reg(NEW, 'calligrapher', 'Calligrapher beetle', line='Looks as if someone doodled on it with a fine pen.', silhouette='oval')
def _(fid):
    ink = '#6b4636'
    pat = mirror(lambda s: Ln(f'M{100 + s * 8} 104C{100 + s * 30} 98 {100 + s * 38} 120 {100 + s * 22} 128C{100 + s * 10} 132 {100 + s * 14} 146 {100 + s * 32} 144', 5.5, ink)
                 + Ln(f'M{100 + s * 42} 156C{100 + s * 28} 150 {100 + s * 14} 160 {100 + s * 22} 172C{100 + s * 28} 180 {100 + s * 18} 188 {100 + s * 8} 182', 5.5, ink)
                 + C(100 + s * 38, 112, 4, ink, 0) + C(100 + s * 10, 158, 3.6, ink, 0))
    ppat = P('M90 80L110 80L100 100Z', ink, 0) + mirror(lambda s: C(100 + s * 22, 90, 3.4, ink, 0))
    return build(fid, dict(head=(64, 25, 18), pro=(88, 38, 18), ely=(138, 44, 48), leg=INK, ecol='#f6e6c2', eshade='#e8d2a4', pattern=pat,
                           pcol='#f6e6c2', ppattern=ppat, hcol='#c4935e', fs=0.82))


@reg(NEW, 'lily', 'Lily beetle', line='Squeaks when you pick it up, so please be gentle.', silhouette='slim')
def _(fid):
    ep = prof(100, 90, [(94, 38), (110, 40), (146, 39), (168, 31), (182, 15)], 190)
    pat = mirror(lambda s: ''.join(C(100 + s * x, y, 1.6, '#a82818', 0) for x in (12, 24, 35) for y in range(102, 184, 9) if (x / 40) ** 2 + ((y - 140) / 50) ** 2 < 0.95)) + spark(80, 112, 9) + spark(120, 150, 5)
    return build(fid, dict(head=(52, 21, 16), pro=(74, 25, 15), ely=(140, 40, 50), etop=90, ebot=190, epath=ep, legbody=(134, 36, 42), leg=INK, ecol='#c4321f', eshade='#a82818',
                           hi='#e8705e', pattern=pat, pcol='#c4321f', phi='#e8705e', hcol=INK, dark=True, fs=0.72))


@reg(NEW, 'dogbane', 'Dogbane beetle', line='Shimmers green, gold and copper as it turns about.', silhouette='round')
def _(fid):
    pat = Ln(bt.ell(100, 138, 46, 46), 7, '#d9783a') + mirror(lambda s: P(wob(100 + s * 24, 112, 13, 10, 7, 0.15, 2), '#e8b84a', 0)) + spark(78, 128, 8) + spark(122, 160, 5)
    ppat = mirror(lambda s: E(100 + s * 30, 92, 9, 12, '#d9783a', 0))
    return build(fid, dict(head=(64, 26, 19), pro=(90, 40, 19), ely=(138, 46, 46), leg='#2a7a52', ecol='#3fa86e', eshade='#33925e', pattern=pat,
                           pcol='#3fa86e', ppattern=ppat, hcol='#3fa86e', fs=0.84))


@reg(NEW, 'malachite', 'Scarlet malachite beetle', line='Puffs out little red balloons when it is worried.', silhouette='slim')
def _(fid):
    ep = prof(100, 90, [(96, 26), (116, 32), (146, 40), (166, 38), (182, 22)], 190)
    pat = Ln(ep, 11, '#e8543e') + spark(84, 128, 7) + spark(116, 160, 4)
    blob = P(wob(150, 118, 11, 9, 7, 0.12, 5), '#f06a54', B) + C(147, 115, 3, '#fbb8a8', 0)
    return build(fid, dict(head=(54, 21, 16), pro=(74, 28, 14), ely=(140, 40, 50), etop=90, ebot=190, epath=ep, legbody=(134, 34, 42), leg=INK, ecol='#3fa86e', eshade='#33925e',
                           pattern=pat, under=blob, pcol='#3fa86e', ppattern=mirror(lambda s: E(100 + s * 26, 74, 5, 9, '#e8543e', 0)), hcol='#3fa86e', fs=0.72))


# ------------------------------------------------------------------ runners and diggers
@reg(NEW, 'splendid-tiger', 'Splendid tiger beetle', line='Runs so fast its eyes blur, so it stops now and then to look.', silhouette='slim')
def _(fid):
    ep = prof(100, 88, [(96, 22), (116, 27), (142, 27), (166, 19), (181, 8)], 188)
    jaws = mirror(lambda s: rope(f'M{100 + s * 9} 38Q{100 + s * 18} 30 {100 + s * 6} 22', 4, '#6a3424'))
    eyes = mirror(lambda s: C(100 + s * 21, 52, 7.5, '#3a3034', D) + C(100 + s * 19, 50, 2.2, '#c9c2c6', 0))
    pat = Ln(ep, 5, '#3fae9a') + mirror(lambda s: P(f'M{100 + s * 20} 120q{s * 6} 6 0 14q{s * 2} -7 0 -14Z', CREAM, 0) + P(f'M{100 + s * 16} 160q{s * 6} 5 0 12q{s * 2} -6 0 -12Z', CREAM, 0)) + spark(88, 112, 6)
    return build(fid, dict(head=(56, 22, 18), pro=(80, 20, 12), ely=(138, 27, 50), etop=88, ebot=188, epath=ep, legbody=(132, 24, 44), legout=1.35, leg='#6a3424',
                           under=jaws, post=eyes, ecol='#c8583e', eshade='#b0452e', pattern=pat, pcol='#b0452e', phi='#e08a70', hcol='#b0452e', fs=0.8))


@reg(NEW, 'ground-golden', 'Golden ground beetle', line='In German it is called the goldsmith.', silhouette='slim')
def _(fid):
    ep = prof(100, 94, [(102, 26), (120, 37), (146, 40), (168, 30), (184, 13)], 191)
    pat = mirror(lambda s: ''.join(Ln(f'M{100 + s * x} {104 + i * 3}Q{100 + s * (x + 6)} 144 {100 + s * max(4, x - 6)} {182 - i * 7}', 2, '#4f6a1a') for i, x in enumerate((7, 14, 21, 28, 35))))
    pat += spark(82, 120, 8) + spark(120, 158, 5)
    return build(fid, dict(head=(52, 20, 15), pro=(76, 24, 14), ely=(142, 40, 49), etop=94, ebot=191, epath=ep, legbody=(136, 34, 44), legout=1.2, leg=INK,
                           ecol='#8fbf2a', eshade='#78a81e', hi='#d6ec6a', pattern=pat, pcol='#6fa82a', phi='#c8e46a', hcol='#5a9a2a', dark=True, fs=0.72))


@reg(NEW, 'fog-basking', 'Fog-basking beetle', line='Does a headstand in the morning fog to drink the drips.', silhouette='leggy')
def _(fid):
    pat = mirror(lambda s: ''.join(C(100 + s * x, y, 3, '#332f34', 0) for x, off in ((12, 0), (26, 5)) for y in range(104 + off, 176, 10) if (x / 40) ** 2 + ((y - 132) / 44) ** 2 < 0.9))
    drop = P('M118 110C126 120 128 128 122 132C116 134 112 128 114 120Z', '#d6f1f8', D) + spark(80, 120, 6)
    return build(fid, dict(head=(78, 20, 15), pro=(96, 25, 13), ely=(134, 40, 42), leg=INK, legout=1.25, ecol='#4a3a36', eshade='#3e3337', pattern=pat, post=drop,
                           pcol='#4a3a36', phi='#7a6a6e', hcol='#4f4246', dark=True, fs=0.66))


@reg(NEW, 'oil', 'Violet oil beetle', line='Its wing cases are far too short to cover its tummy.', silhouette='round')
def _(fid):
    v, v2 = '#5b5ab0', '#46459a'
    belly = E(100, 152, 40, 38, v, B) + ''.join(Ln(f'M{100 - w} {y}Q100 {y + 7} {100 + w} {y}', D, v2) for y, w in ((140, 38), (156, 36), (170, 28), (182, 16))) + spark(124, 162, 5)
    ep = prof(100, 96, [(100, 26), (110, 33), (124, 34), (132, 26)], 138)
    return build(fid, dict(head=(62, 22, 16), pro=(82, 24, 13), ely=(114, 34, 20), etop=96, ebot=138, epath=ep, legbody=(134, 38, 32), leg=INK, under=belly,
                           ecol='#6564bc', eshade='#5251a4', hi='#a2a2e2', pcol='#4a4a9a', phi='#8a8ad4', hcol='#4a4a9a', dark=True, fs=0.72))


@reg(NEW, 'bess', 'Bess beetle', line='Lives in a log with its family, and they squeak to chat.', silhouette='long')
def _(fid):
    ep = prof(100, 101, [(108, 33), (126, 37), (156, 37), (176, 29), (190, 13)], 196)
    pat = mirror(lambda s: ''.join(Ln(f'M{100 + s * x} 114V{188 - x}', 3.4, '#6a3a32') for x in (7, 15, 23, 31))) + spark(80, 130, 7)
    horn = rope('M100 50V38Q100 30 108 28', 5.5, '#4a2a24')
    return build(fid, dict(head=(56, 22, 16), pro=(80, 34, 15), ely=(149, 37, 47), etop=101, ebot=196, epath=ep, legbody=(146, 34, 42), leg='#8a4a32', underhead=horn,
                           ecol='#5a3228', eshade='#4e2a22', pattern=pat, pcol='#4e2c24', ppattern=P('M94 66L100 74L106 66Z', '#3a2018', 0) + Ln('M100 74V92', 2.6, '#3a2018'), phi='#8a5a4a', hcol='#4a2a24', dark=True, fs=0.78))


@reg(NEW, 'headlight', 'Headlight beetle', line='Two little green lamps on its shoulders light the way at night.', silhouette='long')
def _(fid):
    ep = prof(100, 104, [(110, 30), (128, 33), (152, 30), (172, 21), (184, 10)], 191)
    pat = dots(22, in_rect(70, 106, 60, 82), ['#a8826a'], 2, 4, 9) + ribs('#7a583e', (12, 24), 110, 184)
    lamps = mirror(lambda s: C(100 + s * 19, 88, 12, '#b2cf5a', 0) + C(100 + s * 19, 88, 9, '#d8f27a', 0) + C(100 + s * 19, 88, 4.8, '#f4ffc8', 0))
    ppath = prof(100, 62, [(68, 26), (84, 34), (100, 33), (108, 26)], 112)
    return build(fid, dict(head=(46, 21, 15), pro=(86, 34, 25), ppath=ppath, ely=(146, 33, 45), etop=104, ebot=191, epath=ep, legbody=(140, 30, 40), leg=INK,
                           ecol='#8f6a4c', eshade='#7a583e', pattern=pat, pcol='#6a4a34', ppattern=lamps, hcol='#7a583e', dark=True, fs=0.66, fdy=1))


@reg(NEW, 'checkered', 'Ornate checkered beetle', line='Dressed in red and navy, and found snoozing in flowers.', silhouette='slim')
def _(fid):
    ep = SLIM()
    nv = '#2a3060'
    band = lambda y, h: P(f'M30 {y}l14 -6l14 6l14 -6l14 6l14 -6l14 6l14 -6l14 6l14 -6l14 6V{y + h}l-14 6l-14 -6l-14 6l-14 -6l-14 6l-14 -6l-14 6l-14 -6l-14 6l-14 -6Z', nv, 0)
    pat = band(104, 12) + band(140, 14) + P('M30 176H170V200H30Z', nv, 0) + spark(84, 126, 5)
    return build(fid, dict(head=(50, 21, 16), pro=(70, 25, 14), ely=(138, 32, 52), etop=86, ebot=190, epath=ep, legbody=(132, 30, 44), leg=INK, ecol='#ef6a3a',
                           pattern=pat, pcol=nv, phi='#6f78b0', hcol=nv, dark=True, fs=0.7))


# ------------------------------------------------------------------ the pond
def oars(col, fringe=True, y=142):
    return mirror(lambda s: rope(f'M{100 + s * 34} {y}C{100 + s * 62} {y - 6} {100 + s * 78} {y + 8} {100 + s * 74} {y + 36}', 8, col)
                  + (''.join(Ln(f'M{100 + s * x} {yy}l{s * 9} {dy}', 3) for x, yy, dy in ((80, y + 10, -2), (82, y + 22, 1), (80, y + 34, 4))) if fringe else ''))


@reg(NEW, 'silver-water', 'Great silver water beetle', line='Carries a silver bubble of air under its tummy.', silhouette='paddling')
def _(fid):
    ep = prof(100, 88, [(96, 31), (114, 38), (136, 39), (156, 30), (170, 14)], 178)
    bub = P(prof(100, 96, [(104, 36), (122, 44), (142, 44), (160, 35), (176, 17)], 182), '#dfe7ee', B) + Ln('M66 166Q100 182 134 166', D, '#f4f8fa')
    oc = '#8a5a3a'
    paddles = mirror(lambda s: rope(f'M{100 + s * 30} 138L{100 + s * 52} 156L{100 + s * 62} 178', 6, oc)
                     + ''.join(Ln(f'M{100 + s * x} {y}l{s * 6} 5', 2.6) for x, y in ((50, 154), (56, 162), (60, 170), (62, 178))))
    pat = ribs('#4a5444', (13, 26), 96, 170) + spark(82, 116, 8)
    return build(fid, dict(head=(54, 23, 17), pro=(76, 33, 14), ely=(132, 39, 44), etop=88, ebot=178, epath=ep, legbody=(116, 32, 28), legout=0.7, leg=INK,
                           under=paddles + bub, ecol='#2f3a2c', eshade='#262f24', hi='#7a8a72', pattern=pat, pcol='#2f3a2c', phi='#7a8a72', hcol='#3f4a3a', dark=True, fs=0.74))


@reg(NEW, 'screech', 'Screech beetle', line='Squeaks loudly when picked up, which is how it got its name.', silhouette='paddling')
def _(fid):
    bl = '#6a3a24'
    pat = P('M50 100H150V112Q100 120 50 112Z', bl, 0) + P(wob(78, 150, 9, 7, 7, 0.3, 4), bl, 0) + P(wob(122, 150, 9, 7, 7, 0.3, 6), bl, 0) + spark(74, 128, 6)
    ppat = P(wob(88, 92, 7, 5, 6, 0.3, 2), bl, 0) + P(wob(112, 92, 7, 5, 6, 0.3, 3), bl, 0)
    paddles = mirror(lambda s: rope(f'M{100 + s * 32} 148C{100 + s * 50} 152 {100 + s * 56} 166 {100 + s * 54} 184', 5, '#b8683a') + ''.join(Ln(f'M{100 + s * 54} {y}l{s * 7} 2', 2.6) for y in (164, 172, 180)))
    return build(fid, dict(head=(64, 25, 18), pro=(90, 38, 18), ely=(140, 46, 46), legbody=(126, 36, 30), legout=0.7, leg=INK, under=paddles,
                           ecol='#c9703e', eshade='#b05e32', hi='#e8a07a', pattern=pat, pcol='#c9703e', ppattern=ppat, hcol='#c9703e', fs=0.82))


@reg(NEW, 'sunburst-diving', 'Sunburst diving beetle', line='Swims in desert streams, wearing little yellow suns.', silhouette='paddling')
def _(fid):
    y = '#f7d24a'
    pat = ''.join(C(x, yy, r, y, 0) for x, yy, r in ((82, 104, 5), (118, 104, 5), (70, 124, 4), (100, 118, 3.5), (130, 124, 4), (84, 142, 6), (116, 142, 6), (66, 156, 3.6),
                                                     (134, 156, 3.6), (96, 160, 4), (108, 172, 3.4), (82, 176, 4.4), (122, 178, 3.6)))
    pat += P('M52 94Q100 84 148 94V100Q100 92 52 100Z', y, 0)
    ppat = E(100, 80, 24, 6, y, 0)
    return build(fid, dict(head=(52, 25, 18), pro=(76, 36, 15), ely=(138, 45, 51), etop=88, ebot=190, epath=SWIM(), legbody=(118, 34, 30), legout=0.7, leg=INK,
                           under=mirror(lambda s: rope(f'M{100 + s * 32} 140C{100 + s * 54} 140 {100 + s * 64} 154 {100 + s * 64} 176', 5, '#5a5470') + ''.join(Ln(f'M{100 + s * 62} {y}l{s * 7} 2', 2.6) for y in (154, 162, 170))), ecol='#3a3550', eshade='#2f2b44', pattern=pat, pcol='#3a3550', ppattern=ppat, hcol='#f2c84a', fs=0.76))


@reg(NEW, 'reed', 'Reed beetle', line='Lives on the water lilies and reeds at the edge of the pond.', silhouette='slim')
def _(fid):
    ep = prof(100, 84, [(90, 26), (108, 30), (140, 29), (164, 22), (180, 10)], 188)
    ant = mirror(lambda s: Ln(f'M{100 + s * 8} 40C{100 + s * 28} 14 {100 + s * 56} 4 {100 + s * 76} 26', 4.5) + C(100 + s * 76, 26, 3.6, OL, 0))
    pat = mirror(lambda s: ''.join(C(100 + s * x, y, 1.6, '#8a6028', 0) for x in (10, 20) for y in range(98, 182, 9))) + P('M72 96Q80 88 92 90Q80 110 78 150Q70 126 72 96Z', '#a6b04a', 0) + spark(84, 108, 7)
    thighs = mirror(lambda s: rope(f'M{100 + s * 24} 150L{100 + s * 46} 162', 8, '#9a6a2e'))
    return build(fid, dict(head=(48, 19, 15), pro=(68, 21, 13), ely=(136, 30, 52), etop=84, ebot=188, epath=ep, feel='', legbody=(130, 28, 44), leg='#8a5e2a',
                           under=ant + thighs, ecol='#b0803a', eshade='#9a6c2e', hi='#d9b46a', pattern=pat, pcol='#a6b04a', phi='#d6dc8a', hcol='#b0803a', fs=0.64))


# ------------------------------------------------------------------ write
SHEET_CSS = bt.CSS.replace("body{width:390px", "body{width:800px")


def write():
    out = os.path.join(ART, 'beetles')
    jp = os.path.join(ART, 'beetles.json')
    old = json.load(open(jp, encoding='utf-8'))
    mine = [b['id'] for b in NEW]
    assert len(set(mine)) == len(mine)
    old = [b for b in old if b['id'] not in mine]
    names = {b['name'] for b in old}
    for b in NEW:
        assert b['name'] not in names and len(b['id']) <= 24 and __import__('re').match(r'^[a-z0-9][a-z0-9-]{0,39}$', b['id']), b['id']
        assert len(b['line']) <= 140, b['id']
        inner = G(b['fn'](b['id']), 'translate(100 101) scale(0.9) translate(-100 -100)')
        svg = bt.HEAD + f'<g stroke-linejoin="round" stroke-linecap="round">{inner}</g></svg>'
        assert 'Gradient' not in svg and '<text' not in svg and 'filter' not in svg and 'nan' not in svg.lower(), b['id']
        assert '#ffffff' not in svg.lower() and '#fff"' not in svg.lower(), b['id']
        open(os.path.join(out, b['id'] + '.svg'), 'w', encoding='utf-8', newline='\n').write(svg)
    allb = old + [dict(id=b['id'], name=b['name'], line=b['line'], silhouette=b['silhouette'], svg=f'beetles/{b["id"]}.svg', face=True) for b in NEW]
    json.dump(allb, open(jp, 'w', encoding='utf-8', newline='\n'), indent=1)
    return allb


def sheet(allb, only=None):
    IMG = '../beetles-100-wt/beetle-match/img/'
    F = IMG + 'tiles/found.svg'
    st = lambda size, *srcs: f'<div class="st" style="width:{size}px;height:{size}px">' + ''.join(f'<img src="{s}">' for s in srcs) + '</div>'
    new = [b for b in NEW if not only or b['id'] in only]
    body = f'<div class="plate"><h1>Beetle Match</h1><p>{len(NEW)} new beetles ({len(allb)} in all)</p></div><h2>The new beetles, big</h2><div class="grid">'
    for i, b in enumerate(new):
        body += f'<div class="card">{st(130, F, IMG + "beetles/" + b["id"] + ".svg")}<b>{i + 1}. {b["name"]}</b><span>{b["line"]}</span></div>'
    body += '</div><h2>At game size (about 72 px)</h2><div class="grid" style="gap:5px">' + ''.join(f'<div style="text-align:center;font-size:10px">{st(72, F, IMG + "beetles/" + b["id"] + ".svg")}{i + 1}</div>' for i, b in enumerate(new)) + '</div>'
    body += '<h2>All 100 at card size</h2><div class="note">The first sixty, then the new forty.</div>'
    body += '<div class="grid" style="gap:3px;background:#fffaf3;border:2px solid #7a4e32;border-radius:12px;padding:6px">' + ''.join(st(44, F, IMG + 'beetles/' + b['id'] + '.svg') for b in allb) + '</div>'
    html = f'<!doctype html><meta charset="utf-8"><title>New beetles</title><style>{SHEET_CSS.replace("url(fredoka-latin-1.woff2)", "url(" + SRC.replace(chr(92), "/") + "/fredoka-latin-1.woff2)")}</style>{body}'
    open(os.path.join(HERE, 'sheet-new.html'), 'w', encoding='utf-8').write(html)


if __name__ == '__main__':
    a = write()
    sheet(a, sys.argv[1:] or None)
    print(len(NEW), 'new;', len(a), 'in all')
