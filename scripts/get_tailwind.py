#!/usr/bin/env python3
"""Download the pinned Tailwind CSS v4 standalone CLI into tools/ (no Node, no npm)."""
import os
import platform
import stat
import sys
import urllib.request
from pathlib import Path

VERSION = 'v4.3.5'
ROOT = Path(__file__).resolve().parent.parent
TOOLS = ROOT / 'tools'


def asset_name() -> str:
    system = platform.system().lower()
    machine = platform.machine().lower()
    arch = 'arm64' if machine in ('arm64', 'aarch64') else 'x64'
    if system == 'linux':
        return f'tailwindcss-linux-{arch}'
    if system == 'darwin':
        return f'tailwindcss-macos-{arch}'
    if system == 'windows':
        return 'tailwindcss-windows-x64.exe'
    sys.exit(f'Unsupported platform: {system} {machine}')


def binary_path() -> Path:
    name = 'tailwindcss.exe' if platform.system().lower() == 'windows' else 'tailwindcss'
    return TOOLS / name


def main() -> None:
    TOOLS.mkdir(exist_ok=True)
    target = binary_path()
    marker = TOOLS / '.tailwind-version'
    if target.exists() and marker.exists() and marker.read_text().strip() == VERSION:
        print(f'Tailwind {VERSION} already present at {target}')
        return
    url = f'https://github.com/tailwindlabs/tailwindcss/releases/download/{VERSION}/{asset_name()}'
    print(f'Downloading {url}')
    with urllib.request.urlopen(url, timeout=120) as resp:
        data = resp.read()
    target.write_bytes(data)
    target.chmod(target.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)
    marker.write_text(VERSION)
    print(f'Saved {len(data) // 1024} KiB to {target}')


if __name__ == '__main__':
    main()
