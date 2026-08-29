#!/usr/bin/env python3
"""Static file server for local development.

python3 -m http.server is fine until you are iterating on CSS, at which point
the browser's cache starts lying to you. This is the same thing with caching
turned off.

    python3 tools/devserver.py [port]
"""
import http.server, sys, functools, pathlib

class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()

    def log_message(self, fmt, *args):
        if "404" in (fmt % args):
            super().log_message(fmt, *args)

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
root = pathlib.Path(__file__).resolve().parent.parent
handler = functools.partial(Handler, directory=str(root))
print(f"serving {root} on http://localhost:{port}")
http.server.ThreadingHTTPServer(("127.0.0.1", port), handler).serve_forever()
