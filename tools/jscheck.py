"""JS syntax check without node: compiles each file in one headless browser (Chrome, else Edge).

  python tools/jscheck.py file1.js file2.js
  python tools/jscheck.py --changed        (.js/.mjs files changed vs origin/main, incl. uncommitted)
Files with import/export are compiled as modules (dynamic import of a blob URL is avoided: syntax only, never run).
Exit 1 if any SyntaxError, printing file:line.
"""
import json, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "smoke"))
import cdp

CHROME = [r"C:\Program Files\Google\Chrome\Application\chrome.exe",
          r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"]

# Runs in the page. Classic scripts: new Function(src). Modules: import a blob URL whose first line is "throw 0;":
# parsing happens before running, so a SyntaxError wins and a good module just throws 0 (never executes the body).
JS = r"""
(async (src, isModule) => {
  if (!isModule) {
    try { new Function(src); return null; }
    catch (e) { if (!(e instanceof SyntaxError)) return null; return {msg: e.message}; }
  }
  const url = URL.createObjectURL(new Blob(["throw 0;\n" + src], {type: "text/javascript"}));
  try { await import(url); return null; }
  catch (e) {
    if (e instanceof SyntaxError) return {msg: e.message};
    return null;
  } finally { URL.revokeObjectURL(url); }
})
"""


def changed_files():
    def git(*a):
        return subprocess.run(["git", *a], capture_output=True, text=True, cwd=os.path.join(HERE, "..")).stdout.split("\n")
    names = set(git("diff", "--name-only", "--diff-filter=d", "origin/main...HEAD")) | set(git("diff", "--name-only", "--diff-filter=d", "HEAD"))
    return sorted(n for n in names if n.endswith((".js", ".mjs")) and not n.endswith(".min.js"))


def main():
    args = sys.argv[1:]
    if not args:
        print(__doc__); return 2
    if args == ["--changed"]:
        root = os.path.abspath(os.path.join(HERE, ".."))
        files = [os.path.join(root, f) for f in changed_files()]
        files = [f for f in files if os.path.exists(f)]
        if not files:
            print("jscheck: no changed .js files"); return 0
    else:
        files = args
    exe = cdp.find_browser(next((p for p in CHROME if os.path.exists(p)), None))
    b = cdp.Browser(exe, port=cdp_port())
    bad = 0
    try:
        b.cmd("Page.navigate", url="about:blank")
        b.js("window.__chk = " + JS)
        for f in files:
            try:
                src = open(f, "rb").read().decode("utf-8-sig")
            except Exception as e:
                print(f"{f}: cannot read ({e})"); bad += 1; continue
            is_mod = f.endswith(".mjs") or any(l.lstrip().startswith(("import ", "import{", "export ")) for l in src.split("\n"))
            r = b.js(f"window.__chk({json.dumps(src)}, {json.dumps(is_mod)})")
            if r:
                line = locate(b, src, is_mod)
                print(f"{f}:{line or '?'}: SyntaxError: {r['msg']}"); bad += 1
    finally:
        b.close()
    print(f"jscheck: {len(files)} file(s), {bad} with syntax errors")
    return 1 if bad else 0


def cdp_port():
    import socket
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0)); return s.getsockname()[1]


def locate(b, src, is_mod):
    """Find the first line where the script stops parsing, using Runtime.compileScript (gives lineNumber)."""
    if is_mod:
        return None
    try:
        r = b.cmd("Runtime.compileScript", expression=src, sourceURL="x.js", persistScript=False)
        d = r.get("exceptionDetails")
        if d:
            return d.get("lineNumber", 0) + 1
    except Exception:
        pass
    return None


if __name__ == "__main__":
    sys.exit(main())
