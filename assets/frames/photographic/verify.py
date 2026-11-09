#!/usr/bin/env python3
"""Validate Turin's four processed photographic frames without a browser."""

from __future__ import annotations

import io
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops

BASE = Path(__file__).resolve().parent
OUT = BASE / "processed"
THEMES = ("phosphor", "amber", "ice", "paper")


def render(svg_path: Path, width: int, height: int) -> Image.Image:
    result = subprocess.run(
        ["rsvg-convert", "-w", str(width), "-h", str(height)],
        input=svg_path.read_bytes(),
        capture_output=True,
        check=True,
    )
    return Image.open(io.BytesIO(result.stdout)).convert("RGBA").getchannel("A")


def main() -> None:
    configs = json.loads((OUT / "geometry.json").read_text(encoding="utf-8"))
    assert set(configs) == set(THEMES)

    for theme in THEMES:
        config = configs[theme]
        source = BASE / "originals" / config["source"]
        assert source.is_file()
        with Image.open(source) as original:
            original.verify()
        with Image.open(OUT / config["frame"]) as image:
            assert image.mode == "RGBA"
            assert image.size == (config["width"], config["height"])
            a = image.getchannel("A")
            w, h = image.size

        assert a.getpixel((0, 0)) == 0, f"{theme}: outer alpha"
        assert a.getpixel((w - 1, h - 1)) == 0, f"{theme}: outer alpha"
        assert max(a.getextrema()) == 255, f"{theme}: photo silhouette missing"

        bounds = config["screenBounds"]
        assert all(0 <= bounds[k] < 1 for k in ("left", "top", "width", "height"))
        assert bounds["left"] + bounds["width"] <= 1.00001
        assert bounds["top"] + bounds["height"] <= 1.00001

        cx = round((bounds["left"] + bounds["width"] / 2) * w)
        cy = round((bounds["top"] + bounds["height"] / 2) * h)
        assert a.getpixel((cx, cy)) == 0, f"{theme}: screen not transparent"

        screen_mask = render(OUT / config["screenMask"], w, h)
        bezel_mask = render(OUT / config["bezelMask"], w, h)
        assert screen_mask.getpixel((cx, cy)) == 255
        assert bezel_mask.getpixel((cx, cy)) == 0

        # Different rasterization of an SVG even-odd path versus the two
        # constituent paths yields tiny antialias rounding at boundaries.
        delta = ImageChops.difference(a, bezel_mask)
        peak = delta.getextrema()[1]
        deviation = sum(i * count for i, count in enumerate(delta.histogram()))
        mean = deviation / (w * h)
        assert peak <= 16 and mean <= 0.03, (
            f"{theme}: bezel alpha mismatch peak={peak}, mean={mean:.3f}"
        )

        print(
            f"PASS {theme:9s} {w:4d}x{h:<4d} "
            f"screen alpha=0 outer alpha=0 "
            f"bezel delta <= {peak}, mean={mean:.4f}"
        )

    print("PASS: all four frames and masks validated.")


if __name__ == "__main__":
    main()
