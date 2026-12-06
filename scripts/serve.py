#!/usr/bin/env python3
"""Local static server (standard library) with correct MIME types, plus Tailwind in --watch mode.

Usage: python3 scripts/serve.py [--port 8080] [--dir dist] [--no-watch]
"""
import argparse
import functools
import http.server
import socketserver
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

MIME = {
    '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml',
    '.webp': 'image/webp', '.css': 'text/css', '.html': 'text/html', '.xml': 'application/xml', '.txt': 'text/plain',
}


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, **MIME}

    def log_message(self, fmt, *args):  # quieter logs
        if '404' in (args[1] if len(args) > 1 else ''):
            super().log_message(fmt, *args)

    def send_error(self, code, message=None, explain=None):
        if code == 404:
            page = Path(self.directory) / '404.html'
            if page.exists():
                body = page.read_bytes()
                self.send_response(404)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(body)))
                self.end_headers()
                if self.command != 'HEAD':
                    self.wfile.write(body)
                return
        super().send_error(code, message, explain)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def make_server(directory: Path, port: int):
    handler = functools.partial(Handler, directory=str(directory))
    return Server(('127.0.0.1', port), handler)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument('--port', type=int, default=8080)
    ap.add_argument('--dir', default='.')
    ap.add_argument('--no-watch', action='store_true')
    a = ap.parse_args()
    directory = (ROOT / a.dir).resolve()
    watcher = None
    if not a.no_watch and directory == ROOT:
        sys.path.insert(0, str(ROOT / 'scripts'))
        from build_css import cmd  # noqa: E402
        try:
            watcher = subprocess.Popen(cmd(watch=True), cwd=ROOT, stderr=subprocess.DEVNULL)
        except FileNotFoundError:
            print('Tailwind CLI not found: run python3 scripts/get_tailwind.py (serving committed CSS).')
    srv = make_server(directory, a.port)
    print(f'Serving {directory} at http://localhost:{a.port}/  (Ctrl+C to stop)')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        srv.server_close()
        if watcher:
            watcher.terminate()


if __name__ == '__main__':
    main()
