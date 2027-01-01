"""Test static server that cannot be orphaned.

  python tools/serve.py [--root DIR] [--port 0] [--ttl 1800]     prints the URL, serves DIR (default: the repo)
  python tools/serve.py --kill-stale                              kills leftover servers listed in tools/smoke/out/servers.txt
In scripts:  from serve import serve;  with serve(root) as url: ...
It exits when its parent process exits, or after --ttl seconds. Its PID is recorded in tools/smoke/out/servers.txt.
"""
import argparse, functools, http.server, os, subprocess, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
PIDFILE = os.path.join(HERE, "smoke", "out", "servers.txt")


class _Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


class _Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False
    daemon_threads = True
    request_queue_size = 128


def make_server(root, port=0):
    return _Server(("127.0.0.1", port), functools.partial(_Handler, directory=root))


class serve:
    """Context manager: in-process server on a free port, stopped on exit. Yields the base URL."""
    def __init__(self, root=REPO, port=0):
        self.srv = make_server(os.path.abspath(root), port)

    def __enter__(self):
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        return f"http://127.0.0.1:{self.srv.server_address[1]}/"

    def __exit__(self, *a):
        self.srv.shutdown(); self.srv.server_close()


def _alive(pid):
    if pid <= 0:
        return False
    if os.name == "nt":
        import ctypes
        k = ctypes.windll.kernel32
        k.OpenProcess.restype = ctypes.c_void_p
        h = k.OpenProcess(0x100000, False, pid)   # SYNCHRONIZE
        if not h:
            return False
        r = k.WaitForSingleObject(ctypes.c_void_p(h), 0)
        k.CloseHandle(ctypes.c_void_p(h))
        return r == 0x102   # WAIT_TIMEOUT = still running
    try:
        os.kill(pid, 0); return True
    except OSError:
        return False


def _cmdline(pid):
    """Command line of a process, or '' if unknown."""
    try:
        if os.name == "nt":
            out = subprocess.run(["powershell", "-NoProfile", "-Command",
                                  f"(Get-CimInstance Win32_Process -Filter 'ProcessId={pid}').CommandLine"],
                                 capture_output=True, text=True, timeout=20).stdout
            return out.strip()
        with open(f"/proc/{pid}/cmdline", "rb") as f:
            return f.read().replace(b"\0", b" ").decode("utf-8", "replace")
    except Exception:
        return ""


def _read_pids():
    try:
        return [int(l.split()[0]) for l in open(PIDFILE) if l.strip()]
    except (OSError, ValueError):
        return []


def kill_stale():
    keep, killed = [], 0
    for pid in _read_pids():
        if not _alive(pid):
            continue
        cmd = _cmdline(pid).lower()
        if "python" in cmd and "serve.py" in cmd:
            if os.name == "nt":
                subprocess.run(["taskkill", "/F", "/PID", str(pid)], capture_output=True)
            else:
                os.kill(pid, 9)
            killed += 1; print(f"killed stale server pid {pid}")
        else:
            print(f"pid {pid} is not a serve.py process; left alone")
    os.makedirs(os.path.dirname(PIDFILE), exist_ok=True)
    open(PIDFILE, "w").write("".join(f"{p}\n" for p in keep))
    print(f"kill-stale: {killed} killed")


def _record(pid):
    os.makedirs(os.path.dirname(PIDFILE), exist_ok=True)
    live = [p for p in _read_pids() if _alive(p)]
    open(PIDFILE, "w").write("".join(f"{p}\n" for p in live + [pid]))


def _unrecord(pid):
    try:
        open(PIDFILE, "w").write("".join(f"{p}\n" for p in _read_pids() if p != pid))
    except OSError:
        pass


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", default=REPO); ap.add_argument("--port", type=int, default=0)
    ap.add_argument("--ttl", type=float, default=1800); ap.add_argument("--kill-stale", action="store_true")
    a = ap.parse_args()
    if a.kill_stale:
        kill_stale(); return 0
    parent = os.getppid()
    srv = make_server(os.path.abspath(a.root), a.port)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    _record(os.getpid())
    print(f"http://127.0.0.1:{srv.server_address[1]}/  (pid {os.getpid()}, ttl {a.ttl:g}s, root {a.root})", flush=True)
    end = time.time() + a.ttl
    try:
        while time.time() < end and _alive(parent):
            time.sleep(1)
    except KeyboardInterrupt:
        pass
    finally:
        _unrecord(os.getpid()); srv.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
