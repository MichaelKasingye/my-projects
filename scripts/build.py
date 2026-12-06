#!/usr/bin/env python3
"""Produce dist/: only the files to serve, with ?v=<hash> on CSS/JS URLs in HTML, and a small .htaccess.

The internal `reference` field is removed from dist/data/products.json. No tests, scripts or src/ are copied.
Usage: python3 scripts/build.py
"""
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / 'dist'
TOP_FILES = ['index.html', 'prototypes.html', 'industries.html', 'interest.html', 'about.html', 'contact.html', 'privacy.html',
             'terms.html', '404.html', 'sitemap.xml', 'robots.txt']
DIRS = ['assets', 'demos', 'data']
SKIP_SUFFIX = {'.md', '.py', '.pyc'}
SKIP_NAMES = {'e2e.spec.js', 'types.js', '.DS_Store'}

HTACCESS = '''# Apache / cPanel. Other hosts ignore this file.
ErrorDocument 404 /404.html
Options -Indexes
DirectoryIndex index.html

<IfModule mod_mime.c>
  AddType text/javascript .js .mjs
  AddType application/json .json
  AddType image/svg+xml .svg
  AddType image/webp .webp
  AddType text/css .css
  AddCharset utf-8 .html .css .js .json .svg .xml .txt
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType application/json "access plus 1 hour"
  ExpiresByType text/css "access plus 30 days"
  ExpiresByType text/javascript "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
  ExpiresByType image/webp "access plus 30 days"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/json image/svg+xml application/xml text/plain
</IfModule>
'''


def short_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


def version_urls(html_path: Path):
    text = html_path.read_text()

    def rep(m):
        attr, url = m.group(1), m.group(2)
        if url.startswith(('http', '//', 'data:')) or '?' in url:
            return m.group(0)
        target = (html_path.parent / url) if not url.startswith('/') else DIST / url.lstrip('/')
        if '<base href="/">' in text and not url.startswith('/'):
            target = DIST / url
        if not target.exists():
            return m.group(0)
        return f'{attr}="{url}?v={short_hash(target)}"'
    text = re.sub(r'(href|src)="([^"#?]+\.(?:css|js))"', rep, text)
    html_path.write_text(text)


def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    for f in TOP_FILES:
        shutil.copy2(ROOT / f, DIST / f)
    for d in DIRS:
        for src in (ROOT / d).rglob('*'):
            if src.is_dir() or src.suffix in SKIP_SUFFIX or src.name in SKIP_NAMES:
                continue
            dst = DIST / src.relative_to(ROOT)
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
    products = json.loads((ROOT / 'data' / 'products.json').read_text())
    for p in products:
        p.pop('reference', None)
    (DIST / 'data' / 'products.json').write_text(json.dumps(products, ensure_ascii=False, separators=(',', ':')))
    (DIST / '.htaccess').write_text(HTACCESS)
    for h in DIST.rglob('*.html'):
        version_urls(h)
    files = [f for f in DIST.rglob('*') if f.is_file()]
    size = sum(f.stat().st_size for f in files)
    print(f'build: dist/ with {len(files)} files, {size / 1024 / 1024:.1f} MiB')
    return 0


if __name__ == '__main__':
    sys.exit(main())
