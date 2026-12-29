# Batch 4's sheet server: serves the art folder on port 9132.
import os, sys
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
ART = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Srv(ThreadingHTTPServer):
    request_queue_size = 256
class H(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
print(os.getpid(), flush=True)
Srv(('127.0.0.1', 9132), partial(H, directory=ART)).serve_forever()
