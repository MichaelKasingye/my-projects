#!/usr/bin/env python3
"""Validate data/products.json and data/industries.json against the shape in data/types.js (spec 5.1-5.4).

Checks shape, counts, uniqueness, folders, distinctiveness (primary colours by CIE76 delta E >= 6), WCAG contrast,
per-industry (shell, composition) and typeStyle uniqueness, story/tour completeness, and reference-name leaks in
every served file.
Usage: python3 scripts/check_registry.py
"""
import re
import unicodedata
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, Report, products, industries, walk, rel  # noqa: E402

AI = {'ai-first', 'ai-enhanced', 'traditional'}
STATUS = {'planned', 'in-progress', 'complete'}
SHELLS = {'sidebar', 'topnav', 'icon-rail', 'split-map', 'console-dark', 'mobile-frame', 'workspace-tabs', 'consumer-web'}
COMPS = {'editorial', 'split-hero', 'product-shot', 'metrics-led', 'map-led', 'story', 'enterprise', 'consumer-app'}
TYPES = {'standard', 'compact', 'display-heavy', 'uppercase-labels', 'tabular-data', 'large-numerals', 'tight-headlines'}
MODULES = {'custom', 'records-workspace', 'scheduler', 'pipeline', 'map-ops', 'telemetry', 'orbit-view', 'assistant', 'catalogue',
           'feed', 'inbox', 'ledger', 'inspection', 'analytics', 'builder'}
INDUSTRY_SLUGS = ['healthcare', 'mental-health-wellness', 'insurance', 'agriculture', 'construction', 'real-estate', 'retail-ecommerce',
                  'restaurants-food', 'logistics-supply-chain', 'transportation-mobility', 'automotive', 'oil-gas', 'mining',
                  'space-technology', 'aviation', 'maritime', 'beauty-personal-care', 'fitness-sports', 'hr-recruitment', 'government',
                  'cybersecurity', 'telecommunications', 'nonprofits', 'home-services', 'veterinary', 'environmental-technology']
PLANNED = {'home-services', 'veterinary', 'environmental-technology'}
HEX = re.compile(r'^#[0-9A-Fa-f]{6}$')
SLUG = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
MIN_DELTA_E = 6.0


# ---------------------------------------------------------------- colour maths
def srgb_to_lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mix_hex(a, b, wa):
    """colour-mix(in srgb, a wa, b): straight sRGB mix, as the tint token does."""
    ca = [int(a[i:i + 2], 16) for i in (1, 3, 5)]
    cb = [int(b[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join(f'{round(x * wa + y * (1 - wa)):02X}' for x, y in zip(ca, cb))


def luminance(h):
    r, g, b = (srgb_to_lin(c) for c in rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


def lab(h):
    r, g, b = (srgb_to_lin(c) for c in rgb(h))
    x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
    y = 0.2126 * r + 0.7152 * g + 0.0722 * b
    z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116  # noqa: E731
    fx, fy, fz = f(x), f(y), f(z)
    return 116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)


def delta_e(a, b):
    return sum((x - y) ** 2 for x, y in zip(lab(a), lab(b))) ** 0.5


# ---------------------------------------------------------------- checks
def need(r, where, obj, key, typ, nonempty=True):
    if key not in obj:
        r.error(where, f'missing {key}')
        return False
    v = obj[key]
    if not isinstance(v, typ):
        r.error(where, f'{key} should be {typ}')
        return False
    if nonempty and isinstance(v, (str, list, dict)) and not v:
        r.error(where, f'{key} is empty')
        return False
    return True


def check_product(r, p, inds):
    w = f'product {p.get("id")} {p.get("slug")}'
    for k, t in [('id', int), ('slug', str), ('name', str), ('tagline', str), ('story', dict), ('demoTour', list), ('industry', str),
                 ('description', str), ('longDescription', str), ('keywords', list), ('aiClassification', str), ('aiFeatures', list),
                 ('reference', str), ('theme', dict), ('brandMark', dict), ('preview', dict), ('featured', bool), ('features', list),
                 ('benefits', list), ('targetCustomers', list), ('landing', dict), ('app', dict), ('demo', dict), ('buildStatus', str)]:
        need(r, w, p, k, t, nonempty=k not in ('aiFeatures', 'featured'))
    if not SLUG.match(p.get('slug', '')):
        r.error(w, 'slug is not lowercase-hyphenated')
    if len(p.get('description', '')) > 160:
        r.error(w, f'description is {len(p["description"])} chars (max 160)')
    if p.get('industry') not in inds:
        r.error(w, f'unknown industry {p.get("industry")}')
    if p.get('aiClassification') not in AI:
        r.error(w, 'bad aiClassification')
    if p.get('aiClassification') != 'traditional' and not p.get('aiFeatures'):
        r.error(w, 'AI product without aiFeatures')
    if p.get('buildStatus') not in STATUS:
        r.error(w, 'bad buildStatus')
    st = p.get('story', {})
    if not st.get('problem') or not st.get('solution'):
        r.error(w, 'story needs problem and solution')
    if len(st.get('outcomes', [])) < 2 or any(not (o.get('label') and o.get('value')) for o in st.get('outcomes', [])):
        r.error(w, 'story needs at least 2 complete outcomes')
    app = p.get('app', {})
    views = app.get('views', [])
    keys = [v.get('key') for v in views]
    if app.get('shell') not in SHELLS:
        r.error(w, f'bad shell {app.get("shell")}')
    if not (4 <= len(views) <= 7):
        r.error(w, f'{len(views)} views (need 4-7)')
    if len(set(keys)) != len(keys):
        r.error(w, 'duplicate view keys')
    if not any(v.get('module') == 'custom' for v in views):
        r.error(w, 'no custom view')
    for v in views:
        for k in ('key', 'label', 'icon', 'module', 'description'):
            if not v.get(k):
                r.error(w, f'view missing {k}')
        if v.get('module') not in MODULES:
            r.error(w, f'view {v.get("key")} uses unknown module {v.get("module")}')
    if not app.get('heroWorkflow'):
        r.error(w, 'missing heroWorkflow')
    tour = p.get('demoTour', [])
    if not (3 <= len(tour) <= 6):
        r.error(w, f'demoTour has {len(tour)} steps (need 3-6)')
    for s in tour:
        if s.get('viewKey') not in keys:
            r.error(w, f'tour step points at missing view "{s.get("viewKey")}"')
        if not s.get('step'):
            r.error(w, 'empty tour step')
    land = p.get('landing', {})
    if land.get('composition') not in COMPS:
        r.error(w, 'bad landing composition')
    for sec in ('hero', 'problem', 'solution', 'outcomes', 'features', 'cta'):
        if sec not in land.get('sections', []):
            r.error(w, f'landing missing section {sec}')
    t = p.get('theme', {})
    for k in ('primary', 'secondary', 'background', 'surface', 'border', 'text', 'mutedText', 'onPrimary', 'primaryInk'):
        if not HEX.match(str(t.get(k, ''))):
            r.error(w, f'theme.{k} is not #RRGGBB')
    if t.get('mode') not in ('light', 'dark') or t.get('typeStyle') not in TYPES or t.get('radius') not in ('none', 'sm', 'md') \
            or t.get('density') not in ('compact', 'comfortable'):
        r.error(w, 'bad theme mode/typeStyle/radius/density')
    if all(HEX.match(str(t.get(k, ''))) for k in ('primary', 'background', 'surface', 'text', 'mutedText', 'onPrimary', 'primaryInk')):
        for fg, bg, minimum in [('text', 'background', 4.5), ('text', 'surface', 4.5), ('mutedText', 'background', 4.5),
                                ('mutedText', 'surface', 4.5), ('onPrimary', 'primary', 4.5), ('primaryInk', 'surface', 4.5),
                                ('primaryInk', 'background', 4.5)]:
            c = contrast(t[fg], t[bg])
            if c < minimum:
                r.error(w, f'contrast {fg}/{bg} {c:.2f} < {minimum}')
        # selected nav items and avatars put primaryInk and text on the tint (primary over surface: 12% dark, 8% light)
        tint = mix_hex(t['primary'], t['surface'], 0.12 if t.get('mode') == 'dark' else 0.08)
        for fg in ('primaryInk', 'text'):
            c = contrast(t[fg], tint)
            if c < 4.5:
                r.error(w, f'contrast {fg}/tint {c:.2f} < 4.5')
    bm = p.get('brandMark', {})
    if bm.get('kind') not in ('wordmark', 'monogram', 'symbol+wordmark') or not bm.get('text'):
        r.error(w, 'bad brandMark')
    if not p.get('preview', {}).get('alt'):
        r.error(w, 'preview.alt missing')
    for f in p.get('features', []):
        if not (f.get('title') and f.get('description') and f.get('icon')):
            r.error(w, 'incomplete feature')
    du = p.get('demo', {}).get('demoUser', {})
    if p.get('demo', {}).get('mode') not in ('one-click', 'login') or not all(du.get(k) for k in ('name', 'email', 'role')):
        r.error(w, 'bad demo block')
    if not re.search(r'@[\w.-]*example\.(com|org|net)$', du.get('email', '')):
        r.error(w, f'demo email must use an example.com domain: {du.get("email")}')
    # the local part spells the person's name in ASCII ("hanne.sorensen", not "hanne.s.rensen") (Batch 3 review)
    local = du.get('email', '').split('@')[0]
    ascii_last = unicodedata.normalize('NFKD', (du.get('name') or 'x').split()[-1].lower().translate(str.maketrans({'ø': 'o', 'æ': 'ae', 'ß': 'ss', 'ł': 'l', 'ı': 'i'}))).encode('ascii', 'ignore').decode()
    last = re.sub(r'[^a-z]', '', ascii_last)
    if not re.fullmatch(r'[a-z]+(\.[a-z]+)+', local) or last not in local.replace('.', ''):
        r.error(w, f'demo email does not spell the name: {du.get("email")} for {du.get("name")}')
    ref_words = {x.lower() for x in re.findall(r'[A-Za-z0-9]+', p.get('reference', '')) if len(x) > 2}
    name_words = {x.lower() for x in re.findall(r'[A-Za-z0-9]+', p.get('name', ''))}
    if ref_words & name_words:
        r.error(w, f'name shares a word with its reference: {ref_words & name_words}')
    d = ROOT / 'demos' / p.get('slug', '_')
    for f in ('index.html', 'login.html', 'app.html', 'theme.css'):
        if not (d / f).exists():
            r.error(w, f'missing demos/{p.get("slug")}/{f}')
    if p.get('buildStatus') == 'complete':
        for f in ('app.js', 'seed.js', 'store.js', 'e2e.spec.js'):
            if not (d / f).exists():
                r.error(w, f'complete product missing {f}')
        if not (ROOT / 'docs' / 'products' / f'{p["slug"]}.md').exists():
            r.error(w, 'complete product missing spec card')


def reference_leaks(r, ps):
    refs = [(p['reference'], p['slug']) for p in ps]
    patterns = [(re.compile(r'(?<![\w-])' + re.escape(ref) + r'(?![\w-])'), ref) for ref, _ in refs]
    served = [f for f in walk('.html', '.js', '.css', '.svg', '.xml', '.txt')
              if f.relative_to(ROOT).parts[0] not in ('scripts', 'docs', 'tests')]
    for f in served:
        text = f.read_text(errors='ignore')
        for rx, ref in patterns:
            m = rx.search(text)
            if m:
                line = text[:m.start()].count('\n') + 1
                r.error(f'{rel(f)}:{line}', f'reference name "{ref}" appears in a served file')
    # data files other than products.json (which holds the field itself)
    for f in (ROOT / 'data').glob('*.json'):
        if f.name == 'products.json':
            continue
        text = f.read_text()
        for rx, ref in patterns:
            if rx.search(text):
                r.error(rel(f), f'reference name "{ref}" appears')
    # inside products.json, only the reference field may carry it
    for p in ps:
        blob = {k: v for k, v in p.items() if k != 'reference'}
        text = str(blob)
        for rx, ref in patterns:
            if rx.search(text):
                r.error(f'product {p["id"]}', f'reference "{ref}" appears outside the reference field')


def main():
    r = Report('check_registry')
    ps = products()
    ins = industries()
    if len(ps) != 111:
        r.error('products.json', f'{len(ps)} products (need 111)')
    if [i['slug'] for i in ins] != INDUSTRY_SLUGS:
        r.error('industries.json', 'industries must be the 26 from spec 5.3, in order')
    for i in ins:
        for k in ('slug', 'name', 'description', 'icon', 'accent', 'status'):
            if not i.get(k):
                r.error(f'industry {i.get("slug")}', f'missing {k}')
        want = 'planned' if i['slug'] in PLANNED else 'live'
        if i.get('status') != want:
            r.error(f'industry {i["slug"]}', f'status should be {want}')
        if contrast(i['accent'], '#FFFDF8') < 3:
            r.error(f'industry {i["slug"]}', 'accent too light for the icon on surface (3:1)')
    svg = (ROOT / 'assets' / 'icons' / 'industries.svg').read_text()
    for i in ins:
        if f'id="{i["icon"]}"' not in svg:
            r.error(f'industry {i["slug"]}', f'icon {i["icon"]} missing from industries.svg')
    inds = {i['slug'] for i in ins}
    if sorted(p['id'] for p in ps) != list(range(1, 112)):
        r.error('products.json', 'ids must be 1..111')
    for key in ('slug', 'name'):
        vals = [p[key] for p in ps]
        dups = {v for v in vals if vals.count(v) > 1}
        if dups:
            r.error('products.json', f'duplicate {key}: {dups}')
    for p in ps:
        check_product(r, p, inds)
    used = {p['industry'] for p in ps}
    if used != inds - PLANNED:
        r.error('products.json', f'products must cover exactly the 23 live industries (got {len(used)})')
    by_ind = defaultdict(list)
    for p in ps:
        by_ind[p['industry']].append(p)
    for ind, group in by_ind.items():
        pairs = [(p['app']['shell'], p['landing']['composition']) for p in group]
        if len(set(pairs)) != len(pairs):
            r.error(ind, 'two products share (shell, composition)')
        types = [p['theme']['typeStyle'] for p in group]
        if len(set(types)) != len(types):
            r.error(ind, 'two products share a typeStyle')
    for i, a in enumerate(ps):
        for b in ps[i + 1:]:
            d = delta_e(a['theme']['primary'], b['theme']['primary'])
            if d < MIN_DELTA_E:
                r.error(f'{a["slug"]} / {b["slug"]}', f'primary colours too close (delta E {d:.1f} < {MIN_DELTA_E})')
    folders = sorted(d.name for d in (ROOT / 'demos').iterdir() if d.is_dir())
    if folders != sorted(p['slug'] for p in ps):
        r.error('demos/', f'{len(folders)} folders; must match the 111 registry slugs exactly')
    for d in folders:
        if not (ROOT / 'demos' / d / 'index.html').exists():
            r.error(f'demos/{d}', 'no index.html')
    reference_leaks(r, ps)
    done = sum(p['buildStatus'] == 'complete' for p in ps)
    print(f'check_registry: {len(ps)} products, {len(ins)} industries, {done} complete')
    return r.finish()


if __name__ == '__main__':
    sys.exit(main())
