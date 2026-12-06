#!/usr/bin/env python3
"""Screenshots for review documents, saved as WebP.

Usage: python3 scripts/screens.py OUT_DIR PATH[@WIDTH][!full] ...
  e.g. python3 scripts/screens.py docs/reviews/stage-1 index.html@1440 index.html@375!full demos/perigee/app.html#/passes@1440
App pages get a demo session (and the tour hidden) automatically.
"""
import base64
import re
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from serve import make_server  # noqa: E402
from test_browser import free_port  # noqa: E402
from previews import TO_WEBP  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent


def name_for(path, width, full):
    stem = re.sub(r'[^a-z0-9]+', '-', path.lower()).strip('-') or 'home'
    return f'{stem}-{width}{"-full" if full else ""}.webp'


def main(out_dir, specs):
    from playwright.sync_api import sync_playwright
    out = ROOT / out_dir
    out.mkdir(parents=True, exist_ok=True)
    port = free_port()
    srv = make_server(ROOT, port)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}/'
    written = []
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for spec in specs:
                full = spec.endswith('!full')
                spec = spec.removesuffix('!full')
                path, _, width = spec.partition('@')
                width = int(width or 1440)
                page = browser.new_page(viewport={'width': width, 'height': 900 if width > 600 else 780})
                m = re.match(r'demos/([^/]+)/app\.html', path)
                if m:
                    slug = m.group(1)
                    page.goto(f'{base}demos/{slug}/login.html')
                    page.evaluate(f"""() => {{ sessionStorage.setItem('demo:{slug}:session', '1');
                      sessionStorage.setItem('demo:{slug}:tour', JSON.stringify({{done: [], dismissed: true}})); }}""")
                page.goto(base + path)
                try:
                    page.wait_for_function('document.body.dataset.ready === "true"', timeout=8000)
                except Exception:
                    pass
                page.wait_for_timeout(500)
                png = page.screenshot(type='png', full_page=full)
                webp = page.evaluate(TO_WEBP, base64.b64encode(png).decode())
                f = out / name_for(path, width, full)
                f.write_bytes(base64.b64decode(webp))
                written.append(f)
                page.close()
            browser.close()
    finally:
        srv.shutdown()
    for f in written:
        print(f.relative_to(ROOT))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1], sys.argv[2:]))
