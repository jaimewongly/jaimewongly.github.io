"""check_props.py: does every page load the house prop files it draws from, and only those? Read only.

    python tools/check_props.py                  every page in the repo that loads a house prop file
    python tools/check_props.py galaxies,arcade  just pages in these folders
    python tools/check_props.py --all            also tool pages (art sheets, cover boards: never served to players)
    python tools/check_props.py --list           also print which props each page draws

The house props are split into group files so a game only downloads drawings it uses (2026-12-31):
house/js/props.js (the core, plus the first props) and house/js/props-*.js (more props, each loaded after props.js).
For each page that loads one of them (house/props.html, the gallery that loads them all, is skipped):
FAIL  the page draws a prop from a group file it doesn't load (it would silently draw nothing);
FAIL  it loads a props-*.js group file but not house/js/props.js, or loads it before props.js;
WARN  it loads a group file but never draws any prop from it (players download drawings they don't use).
      For props.js itself, only when the page draws nothing at all (props.js also holds the machinery).

How a "use" is found (no JS engine here): in the page and every script it loads (not the prop files) that mention
HOUSE_PROPS, the quoted names in HOUSE_PROPS.svg/svgDoc/image/info/ready(...) and names().includes(...) calls, and
in calls to small wrappers such as `const prop = (name, ...) => HOUSE_PROPS.svg(name, ...)`. If a file passes a
name held in a variable (rain-garden's placement list, raindrop-run's), every prop name in that file
 listed in an array (["tulips", 0]) or as a name:/prop:/kind:/id: value counts. P = window.HOUSE_PROPS aliases count too.
Add a group file: name it house/js/props-<group>.js and register with HOUSE_PROPS.add("name", ...); this finds it.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from drift_lib import REPO, read  # noqa: E402

CORE = "house/js/props.js"
GROUP = re.compile(r"^house/js/props(-[a-z0-9-]+)?\.js$")
SKIP_DIRS = {".git", "node_modules", "__pycache__"}
GALLERY = "house/props.html"
SCRIPT = re.compile(r"<script\b[^>]*\bsrc\s*=\s*[\"']([^\"']+)[\"']", re.I)
INLINE = re.compile(r"<script\b(?![^>]*\bsrc\s*=)[^>]*>(.*?)</script>", re.I | re.S)
CALL = r"\(\s*([\"'`])([a-z0-9-]+)\1"
DIRECT = re.compile(r"HOUSE_PROPS\s*\.\s*(?:svg|svgDoc|image|info)" + CALL)
INCLUDES = re.compile(r"HOUSE_PROPS\s*\.\s*names\(\)\s*\.\s*includes" + CALL)
READY = re.compile(r"HOUSE_PROPS\s*\.\s*ready\(\s*\[([^\]]*)\]")
DYNAMIC = re.compile(r"HOUSE_PROPS\s*\.\s*(?:svg|svgDoc|image)\(\s*(?![\"'`\s])")
WRAP_ARROW = re.compile(r"\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\(?\s*([A-Za-z_$][\w$]*)[^)=\n]*\)?\s*=>")
WRAP_FN = re.compile(r"\bfunction\s+([A-Za-z_$][\w$]*)\s*\(\s*([A-Za-z_$][\w$]*)[^)]*\)\s*\{")
ALIAS = re.compile(r"\b([A-Za-z_$][\w$]*)\s*=\s*(?:window\s*\.\s*)?HOUSE_PROPS\b(?!\s*\.)")
GETTER = re.compile(r"\b([A-Za-z_$][\w$]*)\s*=\s*\(\s*\)\s*=>\s*\(?\s*(?:window\s*\.\s*)?HOUSE_PROPS\b(?!\s*\.)")
LISTED = re.compile(r"(?:[\[,]|\b(?:name|prop|kind|id)\s*:)\s*[\"'`]([a-z0-9-]+)[\"'`]")
QUOTED = re.compile(r"[\"'`]([a-z0-9-]+)[\"'`]")


def rel(p):
    return os.path.relpath(p, REPO).replace("\\", "/")


def prop_files():
    """{repo path: set of prop names it registers}, props.js first."""
    d = os.path.join(REPO, "house", "js")
    out = {}
    for f in sorted(os.listdir(d), key=lambda n: (n != "props.js", n)):
        p = "house/js/" + f
        if GROUP.match(p):
            t = read(os.path.join(REPO, p))
            # its props, plus any helper it hangs on HOUSE_PROPS (H.snowmanArms = ...), as "fn:snowmanArms"
            out[p] = set(re.findall(r"\badd\(\s*[\"']([a-z0-9-]+)[\"']", t)) | {"fn:" + h for h in re.findall(r"^\s*H\.([A-Za-z_$][\w$]*)\s*=", t, re.M)}
    return out


def pages(include_tools):
    for root, dirs, files in os.walk(REPO):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith(".") and (include_tools or x != "tools")]
        for f in files:
            if f.endswith(".html"):
                yield rel(os.path.join(root, f))


def resolve(page, src):
    src = src.split("?")[0].split("#")[0]
    if re.match(r"^[a-z]+:", src) or src.startswith("//"):
        return None
    base = "" if src.startswith("/") else os.path.dirname(page)
    return os.path.normpath(os.path.join(base, src.lstrip("/"))).replace("\\", "/")


def uses_in(text, known):
    """The prop names a piece of code draws (see the module notes)."""
    if "HOUSE_PROPS" not in text:
        return set()
    for g in set(GETTER.findall(text)):   # const P = () => window.HOUSE_PROPS; P().svg("x") counts too
        text = re.sub(r"(?<![\w$.])" + re.escape(g) + r"\(\s*\)\s*\.", "HOUSE_PROPS.", text)
    for al in set(ALIAS.findall(text)):   # const P = window.HOUSE_PROPS; P.svg("x") counts as HOUSE_PROPS.svg("x")
        text = re.sub(r"(?<![\w$.])" + re.escape(al) + r"\s*\.\s*(svg|svgDoc|image|info|ready|names)\b", r"HOUSE_PROPS.\1", text)
    names = {m.group(2) for m in DIRECT.finditer(text)} | {m.group(2) for m in INCLUDES.finditer(text)}
    names |= {"fn:" + h for h in re.findall(r"HOUSE_PROPS\s*\.\s*([A-Za-z_$][\w$]*)", text)}
    for m in READY.finditer(text):
        names |= set(QUOTED.findall(m.group(1)))
    # wrappers: a function whose first parameter is passed on as the prop name
    wrappers, defs = set(), text
    for rx in (WRAP_ARROW, WRAP_FN):
        for m in rx.finditer(text):
            body = "\n".join(text[m.end():].split("\n", 8)[:8])   # its first lines
            pass_on = r"HOUSE_PROPS\s*\.\s*(?:svg|svgDoc|image)\(\s*" + re.escape(m.group(2)) + r"\b"
            if re.search(pass_on, body):
                wrappers.add(m.group(1))
                defs = defs.replace(body, re.sub(pass_on, "", body), 1)   # its own HOUSE_PROPS.svg(name) is not a loose use
    loose = bool(DYNAMIC.search(defs))
    for w in wrappers:
        for m in re.finditer(r"(?<![\w$.])(?<!function )" + re.escape(w) + r"\(\s*(([\"'`])([a-z0-9-]+)\2)?", defs):
            if m.group(3):
                names.add(m.group(3))
            else:
                loose = True
    if loose:   # a name held in a variable: count prop names listed in arrays or as name:/kind: values in this file
        names |= {n for n in LISTED.findall(text) if n in known}
    return names


def check_page(page, files, known, owner):
    html = read(os.path.join(REPO, page))
    srcs = [resolve(page, s) for s in SCRIPT.findall(html)]
    srcs = [s for s in srcs if s]
    loaded = [s for s in srcs if GROUP.match(s)]
    if not loaded:
        return None
    code = [m for m in INLINE.findall(html)] + [read(os.path.join(REPO, s)) for s in srcs if not GROUP.match(s)]
    used = set()
    for t in code:
        used |= uses_in(t, known)
    used &= known
    fails, warns = [], []
    groups = [s for s in loaded if s != CORE]
    if groups and CORE not in loaded:
        fails.append(f"loads {', '.join(groups)} without {CORE}")
    elif groups and loaded.index(CORE) > min(loaded.index(g) for g in groups):
        fails.append(f"loads a props-*.js group file before {CORE}")
    missing = sorted(n for n in used if owner[n] not in loaded)
    if missing:
        fails.append("draws " + ", ".join(f"{n} (in {owner[n]})" for n in missing) + " without loading it")
    for f in loaded:
        if f not in files:
            fails.append(f"loads {f}, which doesn't exist")
            continue
        mine = used & files[f]
        if f == CORE:
            if not used:
                warns.append(f"loads {CORE} but draws no house prop")
        elif not mine:
            warns.append(f"loads {f} but draws none of its props")
    return fails, warns, used


def run(only=None, include_tools=False, list_all=False):
    files = prop_files()
    owner = {n: f for f, ns in files.items() for n in ns}
    known = set(owner)
    n = {"PASS": 0, "WARN": 0, "FAIL": 0}
    only = {x for x in (only or ()) if x}
    for page in sorted(pages(include_tools)):
        if page == GALLERY or (only and page.split("/")[0] not in only):
            continue
        r = check_page(page, files, known, owner)
        if r is None:
            continue
        fails, warns, used = r
        level = "FAIL" if fails else "WARN" if warns else "PASS"
        n[level] += 1
        why = "; ".join(fails + warns)
        print(f"{level:4}  {page}" + (f"  {why}" if why else "") + (f"  [draws: {', '.join(sorted(used)) or '-'}]" if list_all else ""))
    print(f"check_props: {n['PASS']} pass, {n['WARN']} warn, {n['FAIL']} fail  ("
          + ", ".join(f"{f} {len([x for x in ns if not x.startswith('fn:')])} props" for f, ns in files.items()) + ")")
    return n


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sys.exit(1 if run(set(args[0].split(",")) if args else None, "--all" in sys.argv, "--list" in sys.argv)["FAIL"] else 0)
