#!/usr/bin/env python3
"""Static checks: repo rules, HTML validity and accessibility basics, design bans, JS safety.

Usage: python3 scripts/lint.py
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import ROOT, Report, walk, rel  # noqa: E402

VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}
SVG_SELF = {'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use', 'stop'}
EMOJI = re.compile('[\U0001F000-\U0001FAFF☀-⛿✀-➿⭐⭕️‍\U0001F1E6-\U0001F1FF]')
FILLER = re.compile(r'\b(seamless(ly)?|revolutioni[sz]e[sd]?|unleash(es|ed)?|supercharge[sd]?|next-generation|elevates?|'
                    r'lorem ipsum|cutting-edge|game-chang(er|ing))\b', re.I)
BANNED_CLASSES = re.compile(r'(?<![\w-])(bg-linear-\S*|bg-gradient-\S*|bg-radial-\S*|bg-conic-\S*|from-\S+|via-\S+|to-(?!do)\S+|'
                            r'backdrop-blur\S*|rounded-2xl|rounded-3xl|shadow-xl|shadow-2xl|blur-\S+|'
                            r'(?:bg|text|border)-(?:indigo|violet|purple)-\d+)(?![\w-])')
CSS_BANS = [
    (re.compile(r'(linear|radial|conic)-gradient\s*\('), 'gradient'),
    (re.compile(r'backdrop-filter'), 'backdrop-filter (glass)'),
    (re.compile(r'filter\s*:\s*blur'), 'blur filter'),
    (re.compile(r'text-shadow'), 'text-shadow (glow)'),
    (re.compile(r'@font-face'), '@font-face'),
    (re.compile(r'fonts\.(googleapis|gstatic)|use\.typekit|fonts\.bunny'), 'external font'),
    (re.compile(r'@keyframes\s+\w*(float|parallax|count)', re.I), 'decorative animation'),
]
FONT_FAMILY = re.compile(r'font-family\s*:\s*([^;}]+)')
ALLOWED_FONTS = {'arial', '"helvetica neue"', 'helvetica', '"liberation sans"', 'sans-serif', 'inherit', 'var(--font-sans)'}
REFERENCES = sorted({p['reference'] for p in __import__('json').loads((ROOT / 'data' / 'products.json').read_text()) if p.get('reference')})
FRAMEWORKS = re.compile(r'''(?:from|import)\s*\(?\s*['"](react|react-dom|vue|@angular/[\w-]+|svelte|jquery|alpinejs|lit|preact|htmx\.org|solid-js)['"/]''')


class Checker(HTMLParser):
    def __init__(self, report, where):
        super().__init__(convert_charrefs=True)
        self.r, self.where = report, where
        self.stack = []
        self.ids = {}
        self.labels_for = set()
        self.controls = []
        self.has_lang = self.has_title = False
        self.in_title = False
        self.skip_text = 0  # inside script/style
        self.text = []

    def loc(self):
        return f'{self.where}:{self.getpos()[0]}'

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html' and a.get('lang'):
            self.has_lang = True
        if tag == 'title':
            self.in_title = True
        if tag in ('script', 'style'):
            self.skip_text += 1
        if 'id' in a:
            if a['id'] in self.ids:
                self.r.error(self.loc(), f'duplicate id "{a["id"]}"')
            self.ids[a['id']] = True
        for k, v in attrs:
            if k.startswith('on'):
                self.r.error(self.loc(), f'inline event handler {k}=')
            if k in ('alt', 'title', 'aria-label', 'placeholder', 'content') and v and EMOJI.search(v):
                self.r.error(self.loc(), f'emoji in {k}')
        if tag == 'a' and a.get('href') in ('#', '', 'javascript:void(0)', 'javascript:;'):
            self.r.error(self.loc(), f'dead link href="{a.get("href")}"')
        if tag == 'img':
            for need in ('alt', 'width', 'height'):
                if need not in a:
                    self.r.error(self.loc(), f'<img> without {need}')
        if tag == 'script':
            src = a.get('src', '')
            if 'tailwindcss' in src or src.startswith(('http:', 'https:', '//')):
                self.r.error(self.loc(), f'external script {src}')
        if tag == 'link' and a.get('rel') == 'stylesheet':
            href = a.get('href', '')
            if href.startswith(('http:', 'https:', '//')):
                self.r.error(self.loc(), f'external stylesheet {href}')
        if tag == 'label' and a.get('for'):
            self.labels_for.add(a['for'])
        if tag in ('input', 'select', 'textarea') and a.get('type') not in ('hidden', 'submit', 'button', 'reset'):
            labelled = 'aria-label' in a or 'aria-labelledby' in a or 'label' in self.stack
            self.controls.append((self.loc(), a.get('id'), labelled))
        cls = a.get('class') or ''
        m = BANNED_CLASSES.search(cls)
        if m:
            self.r.error(self.loc(), f'banned class "{m.group(0)}"')
        style = a.get('style') or ''
        for rx, what in CSS_BANS:
            if rx.search(style):
                self.r.error(self.loc(), f'banned style: {what}')
        ff = FONT_FAMILY.search(style)
        if ff:
            self.check_font(ff.group(1), self.loc())
        if tag not in VOID:
            self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        if tag in SVG_SELF or tag in VOID:
            self.handle_starttag(tag, attrs)
            if tag not in VOID:
                self.stack.pop()
        else:
            self.handle_starttag(tag, attrs)
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        if tag == 'title':
            self.in_title = False
        if tag in ('script', 'style'):
            self.skip_text -= 1
        if not self.stack:
            self.r.error(self.loc(), f'stray </{tag}>')
            return
        if self.stack[-1] == tag:
            self.stack.pop()
            return
        if tag in self.stack:
            open_ = self.stack[self.stack.index(tag) + 1:]
            self.r.error(self.loc(), f'</{tag}> closes while <{",".join(open_)}> still open')
            del self.stack[self.stack.index(tag):]
        else:
            self.r.error(self.loc(), f'stray </{tag}>')

    def handle_data(self, data):
        if self.in_title and data.strip():
            self.has_title = True
        if self.skip_text:
            return
        if EMOJI.search(data):
            self.r.error(self.loc(), f'emoji in text: {data.strip()[:40]!r}')
        m = FILLER.search(data)
        if m:
            self.r.error(self.loc(), f'filler word "{m.group(0)}"')
        self.text.append(data)

    def check_font(self, value, where):
        fams = [f.strip().lower() for f in value.split(',')]
        bad = [f for f in fams if f not in ALLOWED_FONTS]
        if bad:
            self.r.error(where, f'font other than Arial: {", ".join(bad)}')

    def finish(self, full_document):
        if self.stack:
            self.r.error(self.where, f'unclosed tags at end: {self.stack}')
        if full_document:
            if not self.has_lang:
                self.r.error(self.where, 'missing <html lang>')
            if not self.has_title:
                self.r.error(self.where, 'missing <title>')
        for where, cid, labelled in self.controls:
            if not labelled and (not cid or cid not in self.labels_for):
                self.r.error(where, f'form control without label (id={cid})')


def lint_repo(r):
    for bad in ('package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 'Dockerfile', 'node_modules', 'server'):
        if (ROOT / bad).exists():
            r.error(bad, 'not allowed in this repository (static, no npm, no server)')
    for p in walk('.php', '.sql', '.jsx', '.tsx', '.vue', '.svelte'):
        r.error(rel(p), 'file type not allowed')
    for p in ROOT.rglob('package.json'):
        if not any(s in p.parts for s in ('.venv', 'tools')):
            r.error(rel(p), 'package.json not allowed')


def lint_html(r):
    n = 0
    for p in walk('.html'):
        text = p.read_text()
        c = Checker(r, rel(p))
        c.feed(text)
        c.close()
        c.finish(full_document='<html' in text)
        n += 1
    return n


def lint_css(r):
    files = list(walk('.css', base=ROOT / 'src')) + list((ROOT / 'demos').glob('*/theme.css'))
    for p in files:
        text = re.sub(r'/\*.*?\*/', '', p.read_text(), flags=re.S)
        for rx, what in CSS_BANS:
            for m in rx.finditer(text):
                line = text[:m.start()].count('\n') + 1
                r.error(f'{rel(p)}:{line}', f'banned CSS: {what}')
        for m in FONT_FAMILY.finditer(text):
            fams = [f.strip().lower() for f in m.group(1).split(',')]
            bad = [f for f in fams if f not in ALLOWED_FONTS and not f.startswith('var(--font-sans')]
            if bad:
                r.error(f'{rel(p)}:{text[:m.start()].count(chr(10)) + 1}', f'font other than Arial: {bad}')
        for m in re.finditer(r'--font-(serif|mono)\s*:\s*([^;]+)', text):
            if m.group(2).strip() != 'initial':
                r.error(rel(p), f'--font-{m.group(1)} must stay reset')
    return len(files)


SENSITIVE = re.compile(r'national id|id number|passport number|card number|\bcvv\b|cvc|bank account|account number|iban|routing number|sort code|social security|\bssn\b', re.I)


def lint_js(r):
    n = 0
    for p in walk('.js'):
        if 'tests' in p.relative_to(ROOT).parts[:1] and p.name in ('axe.min.js',):
            continue
        n += 1
        where = rel(p)
        src = p.read_text()
        code = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), src, flags=re.S)
        code = re.sub(r'(?m)^\s*//.*$', '', code)
        for i, line in enumerate(code.splitlines(), 1):
            if re.search(r'\.(innerHTML|outerHTML)\s*[+]?=|insertAdjacentHTML|document\.write', line) and where != 'assets/js/core/utils.js':
                r.error(f'{where}:{i}', 'raw HTML insertion outside utils.js (use html`` + setHTML)')
            if re.search(r'\beval\s*\(|new\s+Function\s*\(', line):
                r.error(f'{where}:{i}', 'eval / new Function')
            if re.search(r'''\bon[a-z]+\s*=\s*\\?["']''', line) and 'html`' in code:
                if re.search(r'''<[^>]*\son[a-z]+=''', line):
                    r.error(f'{where}:{i}', 'inline event handler in template')
            if re.search(r'''href=["']#["']''', line):
                r.error(f'{where}:{i}', 'dead link href="#"')
            m = FILLER.search(line)
            if m and ("'" in line or '`' in line or '"' in line):
                r.error(f'{where}:{i}', f'filler word "{m.group(0)}"')
            if EMOJI.search(line):
                r.error(f'{where}:{i}', 'emoji in JS')
            # the shell owns main[data-view]; a product attribute of the same name collides with it (Batch 3 review)
            if where.startswith('demos/') and re.search(r'''data-view(?:=|\]|["'\s>])''', line):
                r.error(f'{where}:{i}', 'data-view is reserved for the app shell; name the product attribute something else')
        for m in re.finditer(r'''(?:^|\s)(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]''', code, re.M):
            spec = m.group(1) or m.group(2)
            if not spec.startswith(('./', '../')):
                r.error(where, f'import from outside the repo: {spec}')
                continue
            target = (p.parent / spec).resolve()
            try:
                target.relative_to(ROOT)
            except ValueError:
                r.error(where, f'import escapes the repo: {spec}')
                continue
            parts = p.relative_to(ROOT).parts
            tparts = target.relative_to(ROOT).parts
            if parts[0] == 'demos' and tparts[0] == 'demos' and parts[1] != tparts[1]:
                r.error(where, f'cross-product import: {spec}')
            if not target.exists():
                r.error(where, f'import target missing: {spec}')
        if FRAMEWORKS.search(code):
            r.error(where, 'framework import')
        # registry reference names (any product's) must never appear in a demo's text (Batch 4: "Lemonade" as a drink)
        if where.startswith('demos/'):
            for ref in REFERENCES:
                if re.search(r'(?<![A-Za-z0-9])' + re.escape(ref) + r'(?![A-Za-z0-9])', code):
                    r.error(where, f'registry reference name "{ref}" in demo source; rename it')
        # content rule: no national ID, card or bank inputs anywhere (Batch 2 review)
        for m in re.finditer(r'<label[^>]*>([^<]*)', code):
            if SENSITIVE.search(m.group(1)):
                r.error(where, f'sensitive input label "{m.group(1).strip()}" (no national ID, card or bank numbers)')
        for m in re.finditer(r"label:\s*'([^']*)'", code):
            if SENSITIVE.search(m.group(1)):
                r.error(where, f'sensitive field label "{m.group(1)}" (no national ID, card or bank numbers)')
        # ARIA widget roles need their keyboard pattern (Batch 2 review)
        if 'role="radio"' in code and 'radioKeys' not in code:
            r.error(where, 'role="radio" without radioKeys (core/radios.js); use aria-pressed buttons or the radio pattern')
        if 'role="tab"' in code and 'aria-controls' not in code and not where.startswith('tests/'):
            r.error(where, 'role="tab" without aria-controls and a tabpanel; use aria-pressed buttons instead')
    return n


def lint_data(r):
    for p in (ROOT / 'data').glob('*.json'):
        text = p.read_text()
        m = FILLER.search(text)
        if m:
            r.error(rel(p), f'filler word "{m.group(0)}"')
        if EMOJI.search(text):
            r.error(rel(p), 'emoji in data')


def main():
    r = Report('lint')
    lint_repo(r)
    h = lint_html(r)
    c = lint_css(r)
    j = lint_js(r)
    lint_data(r)
    print(f'lint: {h} HTML, {c} CSS, {j} JS files checked')
    return r.finish()


if __name__ == '__main__':
    sys.exit(main())
