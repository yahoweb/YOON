#!/usr/bin/env python3
"""
Optimize images under assets/ for web + GitHub (no HTML changes except cannes PNG→JPEG).
Run from repo root: python3 scripts/optimize_assets.py
"""
from __future__ import annotations

import io
import os
from pathlib import Path

from PIL import Image  # type: ignore

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"


def save_jpeg_smaller(path: Path, quality: int) -> bool:
    """Re-encode JPEG; replace file only if smaller. Returns True if written."""
    img = Image.open(path)
    if img.mode != "RGB":
        img = img.convert("RGB")
    buf = io.BytesIO()
    img.save(
        buf,
        format="JPEG",
        quality=quality,
        optimize=True,
        progressive=True,
    )
    new_b = buf.getbuffer().nbytes
    old_b = path.stat().st_size
    if new_b < old_b:
        path.write_bytes(buf.getvalue())
        return True
    return False


def rgba_png_to_jpeg(png_path: Path, jpeg_path: Path, quality: int) -> None:
    im = Image.open(png_path).convert("RGBA")
    bg = Image.new("RGB", im.size, (255, 255, 255))
    bg.paste(im, mask=im.split()[3])
    buf = io.BytesIO()
    bg.save(buf, format="JPEG", quality=quality, optimize=True, progressive=True)
    jpeg_path.write_bytes(buf.getvalue())


def main() -> None:
    # Cannes: large PNGs → JPEG (HTML updated separately)
    for name in ("002.png", "003.png"):
        png = ASSETS / "cannes" / name
        if not png.exists():
            continue
        jpg = png.with_suffix(".jpg")
        old_sz = png.stat().st_size
        rgba_png_to_jpeg(png, jpg, quality=92)
        png.unlink()
        new_sz = jpg.stat().st_size
        print(
            f"Converted {name} → {jpg.name} "
            f"({new_sz // 1024} KB, was {old_sz // 1024} KB)"
        )

    # All JPEGs: lossless-or-smaller re-encode
    for path in ASSETS.rglob("*.jpg"):
        if path.name.startswith("."):
            continue
        try:
            if save_jpeg_smaller(path, quality=85):
                print(f"Compressed {path.relative_to(ROOT)}")
        except OSError as e:
            print(f"Skip {path}: {e}")


if __name__ == "__main__":
    os.chdir(ROOT)
    main()
