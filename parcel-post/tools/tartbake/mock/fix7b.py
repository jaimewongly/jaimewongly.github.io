p = "sheet7.py"; s = open(p, encoding="utf-8").read()
def R(a, b):
    global s
    assert a in s, a; s = s.replace(a, b)
# mango + peach keep their own identity: a piped cream bead ring instead of raspberries
R('''        s += accent_ring(kind, 130, 30, 1.05, rng)
    elif kind == "peach":''', '''        s += cream_ring(130, 34, 1.5, rng)
    elif kind == "peach":''')
R('''        s += accent_ring(kind, 130, 30, 1.05, rng)
    s += corners2''', '''        s += cream_ring(130, 34, 1.5, rng)
    s += corners2''')
R("def corners2(kind, rng, k=2.0):", '''def cream_ring(r, n, k, rng):
    s = ""
    for i in range(n):
        a = i * 2 * math.pi / n
        s += f'<g transform="translate({f1(CX + r*math.cos(a))} {f1(CY + r*math.sin(a))}) rotate({f1(math.degrees(a)+90)}) scale({k})"><path d="M-4.6 0C-4.6 -3.4 -1.6 -4.4 .6 -4C4 -3.4 6 -1 7.4 .2C6 1.2 4 3.4 .6 4C-1.6 4.4 -4.6 3.4 -4.6 0Z" fill="#3a1208" opacity=".2" transform="translate(1 1.6)"/><path d="M-4.6 0C-4.6 -3.4 -1.6 -4.4 .6 -4C4 -3.4 6 -1 7.4 .2C6 1.2 4 3.4 .6 4C-1.6 4.4 -4.6 3.4 -4.6 0Z" fill="{CREAM}" {ol(1.1)}/><path d="M-2.4 -1.6Q1 -2.6 4 -.6" fill="none" stroke="{CREAM_L}" stroke-width="1.2" stroke-linecap="round"/></g>'
    return s
def corners2(kind, rng, k=2.0):''')
# mango/peach/kiwi corners: rosettes, no stray second-fruit clumps
R("tuse(\"t_rosb\", x, y, qx * 40, k) if qx == qy else", "tuse(\"t_rosb\", x, y, qx * 40, k) if (qx == qy or kind in (\"kiwi\", \"mango\", \"peach\")) else")
# gold leaf A (the keeper) on the centrepieces
R("scale(1.7)\">{gold(1)}", "scale(1.7)\">{gold(0)}")
R("scale(2.2)\">{gold(1)}", "scale(2.2)\">{gold(0)}")
# drop the star tip from the cream row
R('("star tip", star_tip(), "blackberry"),', "")
open(p, "w", encoding="utf-8").write(s)
