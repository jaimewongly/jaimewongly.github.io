p = "sheet8.py"; s = open(p, encoding="utf-8").read()
def R(a, b):
    global s
    assert a in s, a; s = s.replace(a, b)
R("            best = 9\n", "            best = 1e9\n")
# blueberry: round-lobed flower, not a spiky X; slightly looser rows
R("petal = r < 122 * abs(math.cos(3 * a)) ** .7 and r > 40", "petal = r > 40 and any(math.hypot(x - (CX + 84 * math.cos(j * math.pi / 3)), y - (CY + 84 * math.sin(j * math.pi / 3))) < 33 for j in range(6))")
R("s += hexfield(14.6, fn, rng)", "s += hexfield(15.4, fn, rng)")
# blackberry: bigger berries, wider arms
R("* r < 15 for j in range(3))", "* r < 24 for j in range(3))")
R('use(BK[rng.randrange(6)], "BLACK_SIL", x, y, rng.uniform(0, 360), 1.12)', 'use(BK[rng.randrange(6)], "BLACK_SIL", x, y, rng.uniform(0, 360), 1.42)')
R("s += clip_inset(hexfield(16.2, fn, rng), 22)", "s += clip_inset(hexfield(19.5, fn, rng), 22)")
# peach: overlapping fans like scales, distinct from the mango rose
a = s.index("        rows = []\n        y = GY + 4")
b = s.index('        s += clip_inset("".join(rows), 20)')
s = s[:a] + '''        rows = []
        j, y = 0, GY - 6
        while y < GY + WB + 30:
            x = GX - 10 + (21 if j % 2 else 0)
            while x < GX + WB + 30:
                for i2 in range(5):
                    aa = -44 + i2 * 22 + rng.uniform(-4, 4)
                    rows.append(f'<g transform="translate({f1(x)} {f1(y)}) rotate({f1(aa)}) translate(0 -15)"><g transform="translate(1 1.5)" fill="#3a1208" opacity=".25">{G.PW_SIL}</g><use href="#{"pw8" if (i2 + j) % 3 else "pw7"}"/></g>')
                x += 42
            y += 23; j += 1
''' + s[b:]
open(p, "w", encoding="utf-8").write(s)
