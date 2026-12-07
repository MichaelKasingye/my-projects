#!/usr/bin/env python3
"""Run every check in order and print a pass/fail summary (spec section 13).

Usage: python3 scripts/verify.py [--fast]   (--fast skips axe and previews)
"""
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PY = sys.executable


def steps(fast):
    s = [
        ('build CSS', ['scripts/build_css.py']),
        ('portfolio pages', ['scripts/build_portfolio.py']),
        ('module gallery', ['scripts/build_gallery.py']),
        ('sitemap', ['scripts/sitemap.py']),
        ('lint', ['scripts/lint.py']),
        ('registry', ['scripts/check_registry.py']),
        ('pages', ['scripts/check_pages.py']),
        ('browser tests', ['scripts/test_browser.py', '--shards', '6'] + (['--no-axe'] if fast else [])),
    ]
    # previews first: a newly completed product's landing already points at its screenshot
    if not fast:
        s.append(('previews', ['scripts/previews.py']))
    s.append(('links', ['scripts/check_links.py']))
    return s


def main():
    fast = '--fast' in sys.argv
    results = []
    for name, args in steps(fast):
        t = time.time()
        print(f'\n== {name}')
        code = subprocess.call([PY, *args], cwd=ROOT)
        results.append((name, code, time.time() - t))
    print('\n== summary')
    for name, code, secs in results:
        status = 'pass' if code == 0 else ('SKIP' if code == 2 else 'FAIL')
        print(f'  {status:4}  {name:22} {secs:5.0f} s')
    failed = [n for n, c, _ in results if c not in (0, 2)]
    print('verify: ' + ('PASSED' if not failed else f'FAILED ({", ".join(failed)})'))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
