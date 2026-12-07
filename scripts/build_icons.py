#!/usr/bin/env python3
"""Build assets/icons/lucide.svg: a sprite of only the Lucide icons the site uses.

Icon names come from data/products.json (features and views) plus UI_ICONS below.
Downloads each icon once from the pinned lucide-static release; the sprite is committed.
"""
import json
import re
import urllib.request
from pathlib import Path

VERSION = '0.468.0'
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'icons' / 'lucide.svg'
CACHE = ROOT / 'tools' / 'lucide-cache'
ALIASES = {'gantt-chart': 'chart-gantt', 'kanban': 'square-kanban', 'file-badge': 'file-badge-2', 'slice': 'slice',
           'drill': 'drill', 'vault': 'vault', 'cable': 'cable', 'file-signature': 'file-pen-line', 'unlock': 'lock-open', 'steering-wheel': 'car-front'}
UI_ICONS = '''x plus minus check chevron-left chevron-right chevron-down chevron-up arrow-right arrow-left menu log-out
rotate-ccw external-link search filter list layout-grid sliders-horizontal circle-help info triangle-alert circle-check
user users mail send copy eye eye-off bell calendar clock map-pin star heart bookmark trash-2 pencil save refresh-cw
panel-left-close panel-left-open play pause skip-forward square circle-dot message-square phone smartphone house
building-2 layers chart-column chart-line chart-pie activity gauge lock unlock key-round shield-check
ship plane truck car bike satellite satellite-dish globe orbit radar leaf sprout tractor wheat pickaxe gem fuel
flame scissors palette dumbbell timer trophy briefcase landmark scale megaphone hand-heart wifi radio-tower server
network wrench stethoscope pill heart-pulse brain moon sun cloud-rain droplets anchor container hard-hat ruler
shopping-bag store utensils chef-hat ticket receipt banknote wallet factory mountain route compass waves cog
navigation book-open users-round handshake id-card dog paw-print recycle hammer wind sparkle'''.split()


def used_icons() -> set[str]:
    data = json.loads((ROOT / 'data' / 'products.json').read_text())
    names = set(UI_ICONS)
    for p in data:
        names.update(f['icon'] for f in p['features'])
        names.update(v['icon'] for v in p['app']['views'])
    import re
    for js in list((ROOT / 'assets' / 'js').rglob('*.js')) + list((ROOT / 'demos').rglob('*.js')):
        text = js.read_text()
        names.update(re.findall(r'''\bicon\(\s*['"]([a-z0-9-]+)['"]''', text))
        names.update(re.findall(r'''\bicon:\s*['"]([a-z0-9-]+)['"]''', text))  # icons named in seed data
    for page in list(ROOT.glob('*.html')) + list((ROOT / 'demos').rglob('*.html')):
        names.update(re.findall(r'lucide\.svg#i-([a-z0-9-]+)', page.read_text()))
    names.discard('sparkle')  # banned decoration; never shipped
    return names


def fetch(name: str) -> str | None:
    CACHE.mkdir(parents=True, exist_ok=True)
    cached = CACHE / f'{name}.svg'
    if cached.exists():
        return cached.read_text()
    real = ALIASES.get(name, name)
    url = f'https://cdn.jsdelivr.net/npm/lucide-static@{VERSION}/icons/{real}.svg'
    try:
        with urllib.request.urlopen(url, timeout=30) as r:
            text = r.read().decode()
    except Exception:  # noqa: BLE001
        return None
    cached.write_text(text)
    return text


def main() -> None:
    symbols, missing = [], []
    for name in sorted(used_icons()):
        svg = fetch(name)
        if not svg:
            missing.append(name)
            continue
        inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)
        inner = re.sub(r'\s+', ' ', inner).strip()
        symbols.append(f'<symbol id="i-{name}" viewBox="0 0 24 24">{inner}</symbol>')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text('<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n' + '\n'.join(symbols) + '\n</svg>\n')
    (OUT.parent / 'LUCIDE-LICENSE.txt').write_text(
        'Icons from Lucide (https://lucide.dev), ISC License.\n'
        'Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). '
        'All other copyright (c) for Lucide are held by Lucide Contributors 2022.\n'
        'Permission to use, copy, modify, and/or distribute this software for any purpose with or without fee '
        'is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n')
    print(f'{len(symbols)} icons written to {OUT.relative_to(ROOT)}')
    if missing:
        print('Missing:', ', '.join(missing))


if __name__ == '__main__':
    main()
