#!/usr/bin/env python3
"""Run tests/runner.html headless with Playwright for Python and fail if any test fails.

Starts the stdlib server on a free port, opens the runner in parallel shards, also records console errors from every
frame (including load-time errors the in-page harness cannot see).
Usage: python3 scripts/test_browser.py [--dir dist] [--group unit,portfolio] [--only slug] [--shards 4] [--no-axe]
"""
import argparse
import socket
import sys
import threading
import time
from pathlib import Path
from urllib.parse import urlencode

sys.path.insert(0, str(Path(__file__).resolve().parent))
from serve import make_server  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
IGNORE = ('favicon', 'ResizeObserver loop', 'Failed to load resource: the server responded with a status of 404 (Not Found)')


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


SYNTAX_JS = '''async (files) => {
  const bad = [];
  for (const f of files) {
    const msg = await new Promise((resolve) => {
      const w = new Worker(f, { type: 'module' });
      const done = (m) => { w.terminate(); resolve(m); };
      // a plain Event (not an ErrorEvent) means the module graph failed to parse or load
      w.addEventListener('error', (e) => done(e instanceof ErrorEvent ? '' : 'SyntaxError or missing import in this module graph'));
      setTimeout(() => done(''), 400);
    });
    if (msg) bad.push(f + ': ' + msg);
  }
  return bad;
}'''


def syntax_check(browser, port, root):
    """Parse every JS module (and its imports) in a module worker; report only syntax errors."""
    files = ['/' + str(f.relative_to(root)) for f in sorted(root.rglob('*.js'))
             if not any(s in f.parts for s in ('vendor', '.venv', 'tools', 'node_modules', 'scripts'))]
    page = browser.new_page()
    page.goto(f'http://127.0.0.1:{port}/robots.txt')
    bad = []
    for i in range(0, len(files), 40):
        bad += page.evaluate(SYNTAX_JS, files[i:i + 40])
    page.close()
    print(f'test_browser: syntax-checked {len(files)} JS files')
    return bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default='.')
    ap.add_argument('--group', default='')
    ap.add_argument('--only', default='')
    ap.add_argument('--shards', type=int, default=4)
    ap.add_argument('--no-axe', action='store_true')
    ap.add_argument('--timeout', type=int, default=1800)
    a = ap.parse_args()
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        print('test_browser: Playwright for Python is not installed. pip install -r requirements-dev.txt && python3 -m playwright install chromium')
        print('test_browser: SKIPPED (open /tests/runner.html in a browser instead)')
        return 2

    port = free_port()
    srv = make_server((ROOT / a.dir).resolve(), port)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    console = []
    failed = []
    passed = total = 0
    started = time.time()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            syntax = syntax_check(browser, port, (ROOT / a.dir).resolve())
            for f in syntax:
                failed.append({'name': 'JS syntax', 'error': f})
            pages = []
            for i in range(1, a.shards + 1):
                q = {'shard': f'{i}/{a.shards}'}
                if a.group:
                    q['group'] = a.group
                if a.only:
                    q['only'] = a.only
                if a.no_axe:
                    q['axe'] = '0'
                ctx = browser.new_context(viewport={'width': 1600, 'height': 1000})
                page = ctx.new_page()
                page.on('console', lambda m: console.append(f'{m.type}: {m.text} @ {m.location.get("url", "")}')
                        if m.type in ('error', 'warning') and not any(s in m.text for s in IGNORE) else None)
                page.on('pageerror', lambda e: console.append(f'pageerror: {e}'))
                page.goto(f'http://127.0.0.1:{port}/tests/runner.html?{urlencode(q)}')
                pages.append(page)
            deadline = time.time() + a.timeout
            pending = list(pages)
            while pending and time.time() < deadline:
                pending = [pg for pg in pending if not pg.evaluate('!!(window.__TEST_RESULTS__ && window.__TEST_RESULTS__.done)')]
                if pending:
                    pending[0].wait_for_timeout(1000)
            for page in pages:
                res = page.evaluate('window.__TEST_RESULTS__')
                if not res or not res.get('done'):
                    failed.append({'name': 'runner shard', 'error': 'did not finish before the timeout'})
                    continue
                total += len(res['results'])
                passed += res['passed']
                failed.extend(r for r in res['results'] if not r['ok'])
            browser.close()
    finally:
        srv.shutdown()
    for f in failed:
        print(f'  FAIL  {f["name"]}\n        {f.get("error", "").strip()[:600]}')
    real_console = [c for c in console if 'test timed out' not in c]
    for c in real_console[:40]:
        print(f'  console  {c}')
    ok = not failed and not real_console
    print(f'test_browser: {"passed" if ok else "FAILED"} ({passed}/{total} tests passed, {len(real_console)} console errors, '
          f'{time.time() - started:.0f} s)')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
