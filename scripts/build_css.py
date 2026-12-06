#!/usr/bin/env python3
"""Compile and minify all CSS with the Tailwind standalone CLI (no Node, no npm)."""
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from get_tailwind import binary_path, main as fetch  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src' / 'styles' / 'tailwind.css'
OUT = ROOT / 'assets' / 'css' / 'site.css'


def cmd(watch=False):
    c = [str(binary_path()), '-i', str(SRC), '-o', str(OUT)]
    c.append('--watch' if watch else '--minify')
    return c


def main() -> int:
    if not binary_path().exists():
        fetch()
    res = subprocess.run(cmd(), cwd=ROOT, capture_output=True, text=True)
    sys.stderr.write(res.stderr)
    if res.returncode != 0 or 'Error' in res.stderr:
        print('CSS build FAILED')
        return 1
    print(f'CSS built: {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KiB)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
