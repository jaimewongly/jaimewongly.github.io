"""Make sure no game's cover is ever forgotten or made differently (the house rule, Jaime 2026-12-29).

Reads arcade/js/games.js (every game on the shelf, every theme variant such as Two by Two's cupcakes, and the hidden
ones, which are listed but not required) and fails loudly if a shown game lacks any of:
  - a recipe in arcade/tools/covers/covers.html (its id used there outside the theme table),
  - a theme entry in covers.html's CTHEME table (its wall colour and wallpaper),
  - a card colour (color: in games.js),
  - its cover, arcade/img/<id>.jpg,
  - its square card picture, arcade/img/sq/<id>.jpg (480 x 480), and that card's friend, square/fr/<id>.png,
  - its share picture (the file its index.html names in og:image; variants share their game's).

  python arcade/tools/covers/check_covers.py                 the check (no browser needed; exit 1 on a problem)
  python arcade/tools/covers/check_covers.py --stamp ID|all  record that ID's board picture matches its game's current
                                                             look (css + art js); until then a changed look WARNs
  python arcade/tools/covers/check_covers.py --sheet OUT.png a labelled contact sheet of every shown cover, in
                                                             shelf order, straight from games.js (needs Pillow)
"""
import glob, hashlib, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
ARCADE = os.path.join(REPO, "arcade")


def _field(body, k):
    m = re.search(r"\b" + k + r':\s*"([^"]*)"', body)
    return m[1] if m else None


def games():
    """Every game in games.js, in shelf order: dicts of id, name, url, img, color, of (a variant's game), hidden."""
    s = open(os.path.join(ARCADE, "js", "games.js"), encoding="utf-8").read()
    o = s[s.index("window.ARCADE_ORDER"):]
    order = re.findall(r'^\s*"([^"]+)"', o[:o.index("];")], re.M)
    h = re.search(r"ARCADE_HIDDEN\s*=\s*\[(.*?)\]", s, re.S)
    hidden = set(re.findall(r'"([^"]+)"', h[1])) if h else set()
    hidden |= set(re.findall(r'ARCADE_HIDDEN\.push\(\s*"([^"]+)"', s))   # games hidden until launch, one line each
    starts = list(re.finditer(r"\{\s*(?:of:\s*\"[^\"]+\",\s*)?id:\s*\"", s))
    out = {}
    for n, m in enumerate(starts):
        body = s[m.start(): starts[n + 1].start() if n + 1 < len(starts) else len(s)]
        g = {k: _field(body, k) for k in ("id", "name", "url", "img", "color", "of")}
        if g["id"] in out: continue
        out[g["id"]] = g
    for g in out.values():
        if g["of"] and g["of"] in out:   # a theme variant: shown with its game, named after it
            base = out[g["of"]]
            g["name"] = g["name"] or f'{base["name"]} ({_field(s[s.index(chr(34) + g["id"] + chr(34)):], "theme") or g["id"]})'
            g["url"] = base["url"]
        g["hidden"] = g["id"] in hidden or (g["of"] in hidden if g["of"] else False)
    ranked = sorted(out.values(), key=lambda g: (order.index(g["of"] or g["id"]) + (0.5 if g["of"] else 0)
                                                 if (g["of"] or g["id"]) in order else 1e9))
    return ranked


def og_path(g):
    """The share picture a game's page names (og:image), as a repo path, or None."""
    if not g["url"]: return None
    folder = g["url"].strip("/").split("/")[0]
    page = os.path.join(REPO, folder, "index.html")
    if not os.path.exists(page): return None
    m = re.search(r'og:image"\s+content="([^"?]+)', open(page, encoding="utf-8", errors="ignore").read())
    if not m: return None
    u = m[1]
    if re.match(r"https?://", u): return os.path.join(REPO, *re.sub(r"^https?://[^/]+/", "", u).split("/"))
    return os.path.join(REPO, folder, *u.split("/"))   # a page-relative picture (Sparkle Swap)


STAMPS = os.path.join(HERE, "board-stamps.json")


def look_files(g):
    """A game's LOOK files (css + art/draw/theme/skin js), as repo-relative paths; logic/haptic js never counts."""
    if not g["url"]: return []
    folder = g["url"].strip("/").split("/")[0]
    d = os.path.join(REPO, folder)
    fs = glob.glob(os.path.join(d, "css", "*.css"))
    fs += [f for f in glob.glob(os.path.join(d, "js", "*.js"))
           if re.search(r"art|draw|theme|skin", os.path.basename(f), re.I)]
    return sorted(os.path.relpath(f, REPO).replace("\\", "/") for f in fs)


def look_hashes(g):
    """{file: hash} of a game's look files (line endings ignored)."""
    out = {}
    for f in look_files(g):
        b = open(os.path.join(REPO, f), "rb").read().replace(b"\r\n", b"\n")
        out[f] = hashlib.sha1(b).hexdigest()[:12]
    return out


def load_stamps():
    try: return json.load(open(STAMPS, encoding="utf-8"))
    except Exception: return {}


def stamp(ids):
    gs = {g["id"]: g for g in games() if not g["of"]}
    st = load_stamps()
    for x in (list(gs) if ids == ["all"] else ids):
        if x not in gs: print(f"stamp: unknown game id {x}"); return 1
        st[x] = look_hashes(gs[x])
    open(STAMPS, "w", encoding="utf-8", newline="\n").write(json.dumps(st, indent=1, sort_keys=True) + "\n")
    print("stamped: " + ", ".join(ids))
    return 0


def stale():
    """Shown games whose look files changed since their board picture was stamped (or were never stamped)."""
    st, out = load_stamps(), []
    for g in games():
        if g["hidden"] or g["of"]: continue
        now = look_hashes(g)
        if g["id"] not in st: out.append((g["id"], None)); continue
        was = st[g["id"]]
        out.append((g["id"], sorted(f for f in set(now) | set(was) if now.get(f) != was.get(f)))) if now != was else None
    return out


def jpg_size(p):
    """(width, height) from a jpeg's own header, so the check needs no picture library."""
    b = open(p, "rb").read(); i = 2
    while i + 9 < len(b) and b[i] == 0xFF:
        if b[i + 1] in (0xC0, 0xC1, 0xC2): return (b[i + 7] << 8 | b[i + 8], b[i + 5] << 8 | b[i + 6])
        i += 2 + (b[i + 2] << 8 | b[i + 3])
    return None


def check():
    html = open(os.path.join(HERE, "covers.html"), encoding="utf-8").read()
    t = re.search(r"// THEME-TABLE-BEGIN[^\n]*\n([\s\S]*?)// THEME-TABLE-END", html)
    themes = set(re.findall(r'^\s*"([^"]+)":\s*\{', t[1], re.M)) if t else set()
    rest = html.replace(t[0], "") if t else html
    problems, shown, hid = [], 0, []
    for g in games():
        if g["hidden"]: hid.append(g["id"]); continue
        shown += 1
        miss = []
        if f'"{g["id"]}"' not in rest: miss.append("a covers.html recipe")
        if g["id"] not in themes: miss.append("a CTHEME entry")
        if not g["color"]: miss.append("a color:")
        if not os.path.exists(os.path.join(ARCADE, "img", g["id"] + ".jpg")): miss.append(f'arcade/img/{g["id"]}.jpg')
        sq = os.path.join(ARCADE, "img", "sq", os.path.basename(g["img"] or g["id"] + ".jpg"))
        if not os.path.exists(sq): miss.append(os.path.relpath(sq, REPO).replace("\\", "/") + " (square/make_squares.py)")
        elif jpg_size(sq) != (480, 480): miss.append(f"a 480 x 480 square card (it is {jpg_size(sq)})")
        if not os.path.exists(os.path.join(HERE, "square", "fr", g["id"] + ".png")): miss.append("its square card's friend (square/grab_friends.py)")
        if not g["of"]:
            p = og_path(g)
            if not p: miss.append("an og:image in its index.html")
            elif not os.path.exists(p): miss.append(os.path.relpath(p, REPO).replace("\\", "/"))
        if miss: problems.append(f'  {g["id"]} ({g["name"]}): missing ' + ", ".join(miss))
    for id, fs in stale():
        print(f"WARN stale cover? {id}: look files changed since its board picture ({', '.join(fs) if fs else 'no stamp yet'}); "
              f"recapture the board + re-render, then run check_covers.py --stamp {id}")
    print(f"covers: {shown} shown games and variants checked; hidden (not required): {', '.join(hid) or 'none'}")
    if problems:
        print("COVER CHECK FAILED:\n" + "\n".join(problems))
        return 1
    n = len(stale())
    print("cover check passed" + (f" ({n} cover(s) may be stale, see WARN above)" if n else ""))
    return 0


def sheet(out, cols=8, S=220):
    from PIL import Image, ImageDraw, ImageFont
    gs = [g for g in games() if not g["hidden"]]
    try: F = ImageFont.truetype("arialbd.ttf", 15)
    except Exception: F = ImageFont.load_default()
    H = 24; rows = (len(gs) + cols - 1) // cols
    im = Image.new("RGB", (cols * (S + 8) + 8, rows * (S + H + 10) + 8), "#fbf5ec"); dr = ImageDraw.Draw(im)
    for k, g in enumerate(gs):
        x, y = 8 + (k % cols) * (S + 8), 8 + (k // cols) * (S + H + 10)
        p = os.path.join(ARCADE, "img", g["id"] + ".jpg")
        if os.path.exists(p): im.paste(Image.open(p).convert("RGB").resize((S, S), Image.LANCZOS), (x, y + H))
        else: dr.rectangle([x, y + H, x + S, y + H + S], outline="#d0342c", width=4); dr.text((x + 10, y + H + 10), "NO COVER", fill="#d0342c", font=F)
        dr.text((x + 1, y + 3), f'{k + 1}. {g["name"]}', fill="#7a4e32", font=F)
    im.save(out)
    print(f"sheet: {len(gs)} covers -> {out}")


if __name__ == "__main__":
    if "--stamp" in sys.argv:
        sys.exit(stamp(sys.argv[sys.argv.index("--stamp") + 1:] or ["all"]))
    if "--sheet" in sys.argv:
        sheet(sys.argv[sys.argv.index("--sheet") + 1])
    sys.exit(check())
