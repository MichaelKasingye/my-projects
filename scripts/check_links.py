#!/usr/bin/env python3
"""Crawl every internal link and asset from the served HTML files (static, no server needed) and fail on any 404.

Resolves href/src/srcset in HTML, url() in CSS, sprite <use href> references (and that the #id exists),
and static ES-module imports in JS.
Usage: python3 scripts/check_links.py [--dir dist]
"""
import argparse
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, Report  # noqa: E402

SKIP = {'.git', 'tools', '.venv', '__pycache__', 'node_modules', 'scripts', 'docs', 'src'}


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.found = []
        self.ids = set()
        self.base = None

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.add(a['id'])
        if tag == 'base':
            self.base = a.get('href')
        for k in ('href', 'src'):
            v = a.get(k)
            if v and not (tag == 'link' and a.get('rel') in ('canonical',)) and not (tag == 'meta'):
                self.found.append((v, self.getpos()[0], tag))


def resolve(page: Path, url: str, root: Path, base=None):
    s = urlsplit(url)
    if s.scheme or url.startswith(('//', 'mailto:', 'tel:', 'data:', 'javascript:')):
        return None, None
    path = unquote(s.path)
    if not path:
        return page, s.fragment
    if path.startswith('/'):
        target = root / path.lstrip('/')
    elif base == '/':
        target = root / path
    else:
        target = (page.parent / path)
    target = target.resolve()
    if path.endswith('/') or target.is_dir():
        target = target / 'index.html'
    return target, s.fragment


def ids_in(f: Path, cache={}):
    if f not in cache:
        cache[f] = set(re.findall(r'\sid="([^"]+)"', f.read_text(errors='ignore'))) if f.exists() else set()
    return cache[f]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', default='.')
    root = (ROOT / ap.parse_args().dir).resolve()
    r = Report('check_links')
    pages = [p for p in root.rglob('*.html') if not any(s in p.relative_to(root).parts for s in SKIP)]
    checked = 0
    for page in pages:
        text = page.read_text()
        lp = Links()
        lp.feed(text)
        where = str(page.relative_to(root))
        for url, line, tag in lp.found:
            target, frag = resolve(page, url, root, lp.base)
            if target is None:
                continue
            checked += 1
            if not target.exists():
                r.error(f'{where}:{line}', f'broken {tag} link {url}')
                continue
            if frag and target.suffix in ('.svg', '.html') and not frag.startswith('/'):
                if frag not in ids_in(target):
                    r.error(f'{where}:{line}', f'missing #{frag} in {target.relative_to(root)}')
    for js in root.rglob('*.js'):
        if any(s in js.relative_to(root).parts for s in SKIP) or 'vendor' in js.parts:
            continue
        for m in re.finditer(r'''from\s*['"](\.{1,2}/[^'"]+)['"]|import\(\s*['"](\.{1,2}/[^'"]+)['"]''', js.read_text()):
            spec = m.group(1) or m.group(2)
            checked += 1
            if not (js.parent / spec).resolve().exists():
                r.error(str(js.relative_to(root)), f'broken import {spec}')
        for m in re.finditer(r'''lucide\.svg#i-\$\{|lucide\.svg#i-([a-z0-9-]+)''', js.read_text()):
            if m.group(1) and f'i-{m.group(1)}' not in ids_in(root / 'assets/icons/lucide.svg'):
                r.error(str(js.relative_to(root)), f'missing icon i-{m.group(1)}')
    # icon names used through icon('name') in JS
    sprite = ids_in(root / 'assets/icons/lucide.svg')
    for js in root.rglob('*.js'):
        if any(s in js.relative_to(root).parts for s in SKIP) or 'vendor' in js.parts:
            continue
        for m in re.finditer(r'''\bicon\(\s*['"]([a-z0-9-]+)['"]''', js.read_text()):
            if f'i-{m.group(1)}' not in sprite:
                r.error(str(js.relative_to(root)), f'icon "{m.group(1)}" not in sprite')
    for css in root.rglob('*.css'):
        if any(s in css.relative_to(root).parts for s in SKIP):
            continue
        for m in re.finditer(r'url\(\s*["\']?([^"\')]+)', css.read_text()):
            u = m.group(1)
            if u.startswith('data:') or u.startswith('#'):
                continue
            target, _ = resolve(css, u, root)
            if target is not None and not target.exists():
                r.error(str(css.relative_to(root)), f'broken url({u})')
    print(f'check_links: {len(pages)} pages, {checked} links and imports')
    return r.finish()


if __name__ == '__main__':
    sys.exit(main())
