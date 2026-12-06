#!/usr/bin/env python3
"""Download the single vendored test file, axe-core, into tests/vendor/ (pinned, checksum recorded)."""
import hashlib
import urllib.request
from pathlib import Path

VERSION = '4.10.3'
URL = f'https://cdn.jsdelivr.net/npm/axe-core@{VERSION}/axe.min.js'
ROOT = Path(__file__).resolve().parent.parent
TARGET = ROOT / 'tests' / 'vendor' / 'axe.min.js'
SUMFILE = ROOT / 'tests' / 'vendor' / 'axe.min.js.sha256'


def main() -> None:
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    if TARGET.exists() and SUMFILE.exists():
        digest = hashlib.sha256(TARGET.read_bytes()).hexdigest()
        if digest == SUMFILE.read_text().split()[0]:
            print(f'axe-core {VERSION} present, checksum ok')
            return
        print('Checksum mismatch, downloading again')
    with urllib.request.urlopen(URL, timeout=120) as resp:
        data = resp.read()
    TARGET.write_bytes(data)
    digest = hashlib.sha256(data).hexdigest()
    SUMFILE.write_text(f'{digest}  axe.min.js  axe-core@{VERSION}\n')
    print(f'Saved axe-core {VERSION} ({len(data) // 1024} KiB) sha256={digest}')


if __name__ == '__main__':
    main()
