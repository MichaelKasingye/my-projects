#!/usr/bin/env python3
"""Regenerate sitemap.xml and robots.txt from the registry. URLs use siteUrl from data/site.json.

Logins, app screens, dev pages and tests are excluded (they carry noindex).
Usage: python3 scripts/sitemap.py
"""
import sys
from pathlib import Path
from xml.sax.saxutils import escape

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, products, industries, load  # noqa: E402

LASTMOD = '2026-12-06'


def main():
    site = load('site.json')['siteUrl'].rstrip('/')
    urls = [('/', '1.0'), ('/prototypes.html', '0.9'), ('/industries.html', '0.8'), ('/interest.html', '0.6'),
            ('/about.html', '0.5'), ('/contact.html', '0.5'), ('/privacy.html', '0.2'), ('/terms.html', '0.2')]
    urls += [(f'/industries.html?i={i["slug"]}', '0.6') for i in industries()]
    urls += [(f'/demos/{p["slug"]}/', '0.8' if p['buildStatus'] == 'complete' else '0.5') for p in products()]
    body = ''.join(f'  <url><loc>{escape(site + u)}</loc><lastmod>{LASTMOD}</lastmod><priority>{pr}</priority></url>\n' for u, pr in urls)
    (ROOT / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n'
                                      f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n')
    (ROOT / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nDisallow: /tests/\nDisallow: /dev/\n\nSitemap: {site}/sitemap.xml\n')
    print(f'sitemap: {len(urls)} URLs')
    return 0


if __name__ == '__main__':
    sys.exit(main())
