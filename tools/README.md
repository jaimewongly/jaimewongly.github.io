# tools/

Helper tools (Python stdlib only; there is no node on this PC).

## patch.py - CRLF-safe find/replace
`python tools/patch.py FILE --old-file a.txt --new-file b.txt [--count N] [--dry]`
(or `--old "text" --new "text"`, or `--edits edits.json`, a JSON list of `{old, new}` applied in order, all or nothing).
Matches using the file's own line endings, keeps encoding and BOM, writes bytes. Needs exactly N matches (default 1);
on a miss it prints the 3 closest line windows with line numbers and exits 1. Use it instead of `sed -i`.

## jscheck.py - JS syntax check (replaces `node --check`)
`python tools/jscheck.py file1.js file2.js` or `python tools/jscheck.py --changed` (.js files changed vs origin/main).
One headless Chrome (Edge fallback) via smoke/cdp.py; files with import/export are checked as modules.
Prints `file:line: SyntaxError: ...` (module errors show `?` for the line); exit 1 on any error.

## serve.py - static test server that cannot be orphaned
`python tools/serve.py [--root DIR] [--port 0] [--ttl 1800]` prints the URL and serves DIR (default: the repo).
It exits when its parent exits or after `--ttl` seconds, and records its PID in `tools/smoke/out/servers.txt`.
`python tools/serve.py --kill-stale` kills only listed PIDs that are still python serve.py processes.
In scripts: `from serve import serve` then `with serve(root) as url: ...`.
