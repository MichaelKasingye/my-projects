#!/usr/bin/env python3
"""Capture each complete product's main app view at 1280x800 into assets/img/product-previews/<slug>.webp.

Playwright for Python takes a PNG; the browser's own canvas encoder converts it to WebP (no image libraries needed).
Sets preview.image in data/products.json and regenerates the portfolio pages so cards use the real screenshot.
Usage: python3 scripts/previews.py [slug ...]
"""
import base64
import json
import sys
import threading
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from serve import make_server  # noqa: E402
from test_browser import free_port  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'img' / 'product-previews'
TO_WEBP = '''async (b64) => {
  const img = new Image();
  img.src = 'data:image/png;base64,' + b64;
  await img.decode();
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  c.getContext('2d').drawImage(img, 0, 0);
  return c.toDataURL('image/webp', 0.82).split(',')[1];
}'''


def main(slugs):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print('previews: Playwright not installed; SKIPPED')
        return 2
    path = ROOT / 'data' / 'products.json'
    products = json.loads(path.read_text())
    todo = [p for p in products if p['buildStatus'] == 'complete' and (not slugs or p['slug'] in slugs)]
    OUT.mkdir(parents=True, exist_ok=True)
    port = free_port()
    srv = make_server(ROOT, port)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{port}'
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            ctx = browser.new_context(viewport={'width': 1280, 'height': 800})
            page = ctx.new_page()
            for p in todo:
                page.goto(f'{base}/demos/{p["slug"]}/login.html')
                page.evaluate(f"""() => {{ sessionStorage.clear(); sessionStorage.setItem('demo:{p['slug']}:session', '1');
                  sessionStorage.setItem('demo:{p['slug']}:tour', JSON.stringify({{done: [], dismissed: true}})); }}""")
                # the signature screen: preview.view if set, else the first custom view, else the first view
                views = p['app']['views']
                view = p['preview'].get('view') or next((v['key'] for v in views if v['module'] == 'custom'), views[0]['key'])
                page.goto(f'{base}/demos/{p["slug"]}/app.html#/{view}')
                page.wait_for_function('document.body.dataset.ready === "true"', timeout=15000)
                page.wait_for_timeout(400)
                page.evaluate('document.activeElement && document.activeElement.blur()')
                png = page.screenshot(type='png')
                webp = page.evaluate(TO_WEBP, base64.b64encode(png).decode())
                (OUT / f'{p["slug"]}.webp').write_bytes(base64.b64decode(webp))
                p['preview']['image'] = f'assets/img/product-previews/{p["slug"]}.webp'
            browser.close()
    finally:
        srv.shutdown()
    path.write_text(json.dumps(products, indent=2, ensure_ascii=False) + '\n')
    from build_portfolio import main as portfolio  # regenerate cards with the new images
    portfolio()
    print(f'previews: {len(todo)} captured')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
