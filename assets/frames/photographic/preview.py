#!/usr/bin/env python3
"""Render checkerboard and fake-UI previews of processed photographic bezels.

The preview content is static demonstration artwork, not a Turin simulator.
"""

import io
import json
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
OUTPUT = HERE.parents[2] / "docs" / "previews"
SOURCE = HERE / "processed"
ORIGINALS = HERE / "originals"

THEMES = {
    "phosphor": ("#07120D", "#A7F0B0"),
    "amber": ("#191208", "#FFD28B"),
    "ice": ("#0A1320", "#B4DAF5"),
    "paper": ("#F5F0DA", "#2D3A2E"),
}


def font(size: int):
    for path in (
        "/usr/share/fonts/TTF/DejaVuSansMono.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def checkerboard() -> Image.Image:
    img = Image.new("RGBA", (704, 470), "#D4D7D5")
    draw = ImageDraw.Draw(img)
    tile = 18
    for y in range(0, 470, tile):
        for x in range(0, 704, tile):
            if (x // tile + y // tile) % 2 == 0:
                draw.rectangle((x, y, x + tile - 1, y + tile - 1), fill="#F0F0F0")
    return img


def content_preview(
    width: int, height: int, mask_svg: Path, bounds: dict, background: str, ink: str
) -> Image.Image:
    result = subprocess.run(
        ["rsvg-convert", "-w", str(width), "-h", str(height)],
        input=mask_svg.read_bytes(),
        capture_output=True,
        check=True,
    )
    aperture = Image.open(io.BytesIO(result.stdout)).convert("RGBA").getchannel("A")
    image = Image.new("RGBA", (width, height))
    draw = ImageDraw.Draw(image)
    sx = round(bounds["left"] * width)
    sy = round(bounds["top"] * height)
    sw = round(bounds["width"] * width)
    sh = round(bounds["height"] * height)
    font_main = font(12)
    font_small = font(10)
    draw.rectangle((sx, sy, sx + sw, sy + sh), fill=background)
    draw.text((sx + 10, sy + 9), "TURIN  [RUN]  EDIT", fill=ink, font=font_main)
    draw.line((sx + 8, sy + 28, sx + sw - 8, sy + 28), fill=ink, width=1)
    left_panel = max(50, round(sw * 0.23))
    right_panel = max(55, round(sw * 0.25))
    top = sy + 40
    bottom = sy + round(sh * 0.64)
    draw.rectangle((sx + 8, top, sx + left_panel, bottom), outline=ink, width=1)
    draw.rectangle(
        (sx + sw - right_panel, top, sx + sw - 8, bottom), outline=ink, width=1
    )
    draw.text((sx + 14, top + 8), "MODE", fill=ink, font=font_small)
    draw.text((sx + 14, top + 26), "RUN", fill=ink, font=font_small)
    draw.text((sx + 14, top + 45), "EDIT", fill=ink, font=font_small)
    draw.text((sx + sw - right_panel + 6, top + 8), "STATE", fill=ink, font=font_small)
    draw.text((sx + sw - right_panel + 6, top + 28), "q1", fill=ink, font=font_main)
    mx = sx + (left_panel + sw - right_panel) // 2
    my = top + (bottom - top) // 2
    radius = 13
    for x, label in ((mx - 27, "q0"), (mx + 27, "q1")):
        draw.ellipse((x - radius, my - radius, x + radius, my + radius), outline=ink, width=2)
        draw.text((x - 8, my - 5), label, fill=ink, font=font_small)
    draw.line((mx - 14, my, mx + 14, my), fill=ink, width=2)
    draw.text((sx + 10, bottom + 9), "INPUT > 1011_", fill=ink, font=font_small)
    draw.line((sx + 8, bottom + 31, sx + sw - 8, bottom + 31), fill=ink, width=1)
    draw.text((sx + 10, bottom + 38), "[PLAY] [STEP] [RESET]", fill=ink, font=font_small)
    draw.text((sx + 10, bottom + 62), "STEP 004  q0 -> q1", fill=ink, font=font_small)
    image.putalpha(aperture)
    return image


def make_board(details: dict, demo: bool) -> Image.Image:
    board = Image.new("RGBA", (1500, 1110), "#131917")
    draw = ImageDraw.Draw(board)
    for index, (theme, colors) in enumerate(THEMES.items()):
        info = details[theme]
        x = 32 + index % 2 * 750
        y = 25 + index // 2 * 554
        draw.text(
            (x, y),
            f"{theme.upper()} / {info['hardware']}",
            fill="#E9F5E9",
            font=font(21),
        )
        frame = Image.open(SOURCE / info["frame"]).convert("RGBA")
        ratio = min(690 / frame.width, 450 / frame.height)
        width, height = round(frame.width * ratio), round(frame.height * ratio)
        frame = frame.resize((width, height), Image.Resampling.LANCZOS)
        panel = checkerboard()
        pos = ((704 - width) // 2, (470 - height) // 2)
        if demo:
            screen = content_preview(
                width, height, SOURCE / info["screenMask"], info["screenBounds"], *colors
            )
            panel.alpha_composite(screen, pos)
        panel.alpha_composite(frame, pos)
        board.alpha_composite(panel, (x, y + 42))
    return board.convert("RGB")


def make_source_board(details: dict) -> Image.Image:
    """Show the untouched source photo pixels around each chosen CRT."""
    board = Image.new("RGB", (1500, 1110), "#131917")
    draw = ImageDraw.Draw(board)
    for index, theme in enumerate(THEMES):
        info = details[theme]
        x = 32 + index % 2 * 750
        y = 25 + index // 2 * 554
        draw.text(
            (x, y),
            f"{theme.upper()} / {info['hardware']}",
            fill="#E9F5E9",
            font=font(21),
        )
        with Image.open(ORIGINALS / info["source"]) as original:
            original = original.convert("RGB")
            left, top, right, bottom = info["cropFromOriginalPixels"]
            # Show a little context, but do not falsely imply a different
            # photo was used to produce this particular frame.
            pad = round(min(right - left, bottom - top) * 0.05)
            cropped = original.crop(
                (
                    max(0, left - pad),
                    max(0, top - pad),
                    min(original.width, right + pad),
                    min(original.height, bottom + pad),
                )
            )
        ratio = min(690 / cropped.width, 450 / cropped.height)
        w, h = round(cropped.width * ratio), round(cropped.height * ratio)
        cropped = cropped.resize((w, h), Image.Resampling.LANCZOS)
        board.paste(cropped, (x + (704 - w) // 2, y + 42 + (470 - h) // 2))
    return board


def main() -> None:
    OUTPUT.mkdir(parents=True, exist_ok=True)
    details = json.loads((SOURCE / "geometry.json").read_text(encoding="utf-8"))
    make_source_board(details).save(
        OUTPUT / "turin-real-monitors-contact-sheet.png", optimize=True
    )
    for demo, filename in (
        (False, "turin-real-frames-processed-v1.png"),
        (True, "turin-real-frames-with-content-v1.png"),
    ):
        make_board(details, demo).save(OUTPUT / filename, optimize=True)
        print("Generated", OUTPUT / filename)


if __name__ == "__main__":
    main()
