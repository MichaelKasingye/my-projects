"""Shared helpers for the check scripts (standard library only)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {'.git', 'tools', '.venv', 'dist', '__pycache__', 'node_modules', 'vendor'}


def load(name):
    return json.loads((ROOT / 'data' / name).read_text())


def products():
    return sorted(load('products.json'), key=lambda p: p['id'])


def industries():
    return load('industries.json')


def walk(*suffixes, base=None):
    base = base or ROOT
    for p in sorted(base.rglob('*')):
        if any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            continue
        if p.is_file() and (not suffixes or p.suffix in suffixes):
            yield p


def rel(p):
    return str(Path(p).relative_to(ROOT))


class Report:
    def __init__(self, name):
        self.name = name
        self.errors = []
        self.warnings = []

    def error(self, where, msg):
        self.errors.append(f'{where}: {msg}')

    def warn(self, where, msg):
        self.warnings.append(f'{where}: {msg}')

    def finish(self, limit=60):
        for w in self.warnings[:limit]:
            print(f'  warn  {w}')
        for e in self.errors[:limit]:
            print(f'  FAIL  {e}')
        if len(self.errors) > limit:
            print(f'  ... and {len(self.errors) - limit} more')
        status = 'FAILED' if self.errors else 'passed'
        print(f'{self.name}: {status} ({len(self.errors)} errors, {len(self.warnings)} warnings)')
        return 1 if self.errors else 0
