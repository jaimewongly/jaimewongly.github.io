"""Shared bits for the read-only drift checks (check_house.py, check_versions.py, check_launch.py, check_wins.py).

Every check prints one line per game, PASS / WARN / FAIL plus the reasons, then a count. None of them changes a file.
See docs/playbooks/DRIFT.md for what each item means and the agreed fix.
"""
import os, re, subprocess

TOOLS = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(TOOLS)
# snail-mail is only a redirect page to /turtle-tilt/ now (the game was renamed 2027-01-01); add a folder here when it is left as a redirect
NOT_GAMES = {"arcade", "house", "tools", "docs", "sound-lab", "snail-mail"}


def read(path):
    try:
        with open(path, encoding="utf-8", newline="") as f:
            return f.read()
    except (OSError, UnicodeDecodeError):
        return ""


def game_folders():
    """Every game folder at the repo root: has index.html and sw.js, and isn't the arcade, house or a tool folder."""
    return sorted(d for d in os.listdir(REPO) if d not in NOT_GAMES and not d.startswith(".")
                  and os.path.isfile(os.path.join(REPO, d, "index.html")) and os.path.isfile(os.path.join(REPO, d, "sw.js")))


def games_js():
    return read(os.path.join(REPO, "arcade", "js", "games.js"))


def folder_ids():
    """folder -> game id, from the url: lines of ARCADE_GAMES (ids can differ from folders: sunny-slice, picross)."""
    src = games_js()
    body = src[src.find("ARCADE_GAMES"):]
    out = {}
    for m in re.finditer(r'\bid:\s*"([^"]+)",\s*name:\s*"[^"]+",\s*url:\s*"/([^"/]+)/"', body):
        out.setdefault(m.group(2), m.group(1))
    return out


def hidden_ids():
    src = games_js()
    m = re.search(r"ARCADE_HIDDEN\s*=\s*\[([^\]]*)\]", src)
    ids = set(re.findall(r'"([^"]+)"', m.group(1))) if m else set()
    ids |= set(re.findall(r'ARCADE_HIDDEN\.push\("([^"]+)"\)', src))
    return ids


def game_files(folder, exts=(".js", ".html", ".css"), skip_dirs=("tools", "docs", "node_modules", "test", "tests")):
    """The files a game serves: its root pages and its css/ and js/ (not tools/ or docs/)."""
    root = os.path.join(REPO, folder)
    out = []
    for dp, dns, fns in os.walk(root):
        rel = os.path.relpath(dp, root)
        if rel != "." and rel.split(os.sep)[0] in skip_dirs:
            dns[:] = []
            continue
        dns[:] = [d for d in dns if not d.startswith(".")]
        out += [os.path.join(dp, f) for f in fns if f.endswith(exts) and f != "sw.js"]
    return sorted(out)


def pages(folder):
    root = os.path.join(REPO, folder)
    return sorted(os.path.join(root, f) for f in os.listdir(root) if f.endswith(".html"))


TAG = re.compile(r'<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*"([^"]+)"[^>]*>', re.I)


def local_tags(html):
    """(path, version or None) for every local script and stylesheet tag in a page."""
    out = []
    for m in TAG.finditer(html):
        tag, url = m.group(0), m.group(1)
        if tag.lower().startswith("<link") and not re.search(r'rel\s*=\s*"(?:stylesheet|modulepreload)"', tag, re.I):
            continue
        if re.match(r"(?:https?:|data:|//|#|mailto:)", url):
            continue
        path, _, q = url.partition("?")
        v = re.search(r"(?:^|&)v=([^&#]+)", q)
        out.append((path, v.group(1) if v else None))
    return out


def git(*a):
    r = subprocess.run(["git", "-C", REPO, *a], capture_output=True, text=True, encoding="utf-8", errors="replace")
    return r.stdout if r.returncode == 0 else None


def report(name, rows, quiet=False):
    """rows: [(folder, [fails], [warns])]. Prints the per-game lines and a count; returns the count dict."""
    n = {"PASS": 0, "WARN": 0, "FAIL": 0}
    for folder, fails, warns in rows:
        level = "FAIL" if fails else "WARN" if warns else "PASS"
        n[level] += 1
        if not quiet:
            why = "; ".join(fails + warns)
            print(f"{level:4}  {folder}" + (f"  {why}" if why else ""))
    print(f"{name}: {n['PASS']} pass, {n['WARN']} warn, {n['FAIL']} fail")
    return n
