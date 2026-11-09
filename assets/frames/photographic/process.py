#!/usr/bin/env python3
"""Make real-photo CRT bezels with transparent backgrounds and screen apertures.

Does not invent hardware pixels. Keeps the original JPGs untouched and
creates an alpha-cutout PNG plus vector aperture/matte SVG for each theme.
"""

from __future__ import annotations

import io
import json
import subprocess
from pathlib import Path
from xml.sax.saxutils import escape

from PIL import Image, ImageChops

HERE = Path(__file__).resolve().parent
ORIGINALS = HERE / "originals"
PROCESSED = HERE / "processed"

# SVG paths are hand-traced against the real photographs. Coordinates are
# measured in the reference canvas, independent from each JPG's resolution.
# No recoloring, synthetic redraw, or arbitrary aspect-ratio distortion.
MODELS = {
    "phosphor": {
        "name": "IBM 5151",
        "file": "phosphor-ibm-5151-lineup.jpg",
        "reference": (1600, 900),
        "outer": (
            "M 81 303 C 195 282 438 287 513 295 "
            "C 540 298 555 309 558 331 "
            "L 545 612 C 544 633 536 643 511 645 "
            "C 390 651 164 647 78 637 "
            "C 55 635 51 625 47 604 "
            "L 29 355 C 27 330 43 313 81 303 Z"
        ),
        "screen": (
            "M 116 371 C 107 370 103 376 103 388 "
            "L 104 563 C 105 581 110 588 126 590 "
            "C 202 596 348 595 410 591 "
            "C 420 590 424 585 424 574 "
            "L 425 389 C 425 378 419 374 409 373 "
            "C 302 370 194 369 116 371 Z"
        ),
    },
    "amber": {
        "name": "Wyse 120 terminal",
        "file": "amber-wyse120.jpg",
        "reference": (640, 559),
        "outer": (
            "M 166 69 C 245 68 406 70 489 73 "
            "C 498 73 501 79 501 91 "
            "L 501 338 C 501 352 496 357 488 357 "
            "L 158 357 C 152 357 150 352 149 342 "
            "L 149 85 C 149 75 154 69 166 69 Z"
        ),
        "screen": (
            "M 200 121 C 194 121 192 125 192 133 "
            "L 192 307 C 192 317 195 319 202 319 "
            "L 447 320 C 455 320 456 316 456 307 "
            "L 456 132 C 456 125 454 123 447 123 "
            "C 376 121 271 120 200 121 Z"
        ),
    },
    "ice": {
        "name": "Apple iMac G3 Blueberry",
        "file": "ice-imac-g3.jpg",
        "reference": (786, 786),
        "outer": (
            "M 131 49 C 265 38 556 38 657 49 "
            "C 702 54 718 68 727 111 "
            "L 733 545 C 735 586 737 627 723 665 "
            "C 714 692 692 699 651 701 "
            "L 142 710 C 91 711 68 702 57 675 "
            "C 44 642 43 567 47 486 "
            "L 55 125 C 57 81 79 58 131 49 Z"
        ),
        "screen": (
            "M 140 126 C 258 124 532 125 648 127 "
            "C 659 127 662 132 662 144 "
            "L 662 509 C 661 521 659 526 647 526 "
            "L 135 524 C 126 524 125 519 125 510 "
            "L 126 143 C 127 133 129 128 140 126 Z"
        ),
    },
    "paper": {
        "name": "Atari SM124",
        "file": "paper-atari-sm124.jpg",
        "reference": (1600, 826),
        "outer": (
            "M 538 55 C 609 53 931 53 993 55 "
            "C 1006 57 1013 64 1013 80 "
            "L 1013 416 C 1013 430 1006 438 992 446 "
            "C 857 445 652 438 531 436 "
            "C 515 433 513 430 513 415 "
            "L 510 78 C 510 65 521 57 538 55 Z"
        ),
        "screen": (
            "M 581 119 C 689 117 836 118 933 120 "
            "C 941 120 945 125 945 135 "
            "L 943 382 C 942 393 937 395 931 395 "
            "L 584 388 C 577 388 575 382 575 373 "
            "L 571 135 C 571 124 573 120 581 119 Z"
        ),
    },
}


def make_svg(
    width: int,
    height: int,
    viewbox: tuple[float, float, float, float],
    path: str,
    title: str,
) -> str:
    x, y, w, h = viewbox
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="{x:.6f} {y:.6f} {w:.6f} {h:.6f}">'
        f'<title>{escape(title)}</title>'
        f'<path d="{path}" fill="white" fill-rule="evenodd"/>'
        "</svg>"
    )


def svg_to_alpha(svg: str, width: int, height: int) -> Image.Image:
    result = subprocess.run(
        ["rsvg-convert", "-w", str(width), "-h", str(height)],
        input=svg.encode("utf-8"),
        capture_output=True,
        check=True,
    )
    return Image.open(io.BytesIO(result.stdout)).convert("RGBA").getchannel("A")


def crop_with_padding(
    bbox: tuple[int, int, int, int], full: tuple[int, int], padding: int
) -> tuple[int, int, int, int]:
    x0, y0, x1, y1 = bbox
    return (
        max(0, x0 - padding),
        max(0, y0 - padding),
        min(full[0], x1 + padding),
        min(full[1], y1 + padding),
    )


def generate() -> None:
    PROCESSED.mkdir(exist_ok=True)
    geometry: dict[str, dict] = {}

    for theme, spec in MODELS.items():
        photo = Image.open(ORIGINALS / spec["file"]).convert("RGBA")
        sw, sh = photo.size
        rw, rh = spec["reference"]
        scale_x, scale_y = sw / rw, sh / rh
        refbox = (0.0, 0.0, float(rw), float(rh))

        # First trace the photographic case and the actual screen separately.
        outer_svg = make_svg(sw, sh, refbox, spec["outer"], "Monitor silhouette")
        hole_svg = make_svg(sw, sh, refbox, spec["screen"], "Screen aperture")
        outline = svg_to_alpha(outer_svg, sw, sh)
        hole = svg_to_alpha(hole_svg, sw, sh)

        # Removing the hole's alpha opens the screen completely; the case is
        # preserved pixel-for-pixel from the photograph.
        frame_alpha = ImageChops.subtract(outline, hole)
        assert outline.getbbox() and hole.getbbox()
        # A well-formed transparent screen is always wholly within the case.
        assert ImageChops.subtract(hole, outline).getbbox() is None, (
            f"Screen path extends outside {theme}'s monitor outline"
        )

        cropped = crop_with_padding(
            outline.getbbox(), (sw, sh), max(10, round(10 * scale_x))
        )
        left, top, right, bottom = cropped
        case = photo.crop(cropped)
        case.putalpha(frame_alpha.crop(cropped))
        image_file = f"{theme}-frame.png"
        case.save(PROCESSED / image_file, optimize=True)

        # SVG geometry in original-reference coordinates, fitted precisely to
        # the cropped PNG. These vector mattes can be rasterized at any size.
        newbox = (
            left / scale_x,
            top / scale_y,
            (right - left) / scale_x,
            (bottom - top) / scale_y,
        )
        cropped_w = right - left
        cropped_h = bottom - top

        bezel_file = f"{theme}-bezel-mask.svg"
        screen_file = f"{theme}-screen-mask.svg"
        (PROCESSED / bezel_file).write_text(
            make_svg(
                cropped_w,
                cropped_h,
                newbox,
                spec["outer"] + " " + spec["screen"],
                f"{spec['name']} case mask minus screen",
            ),
            encoding="utf-8",
        )
        (PROCESSED / screen_file).write_text(
            make_svg(
                cropped_w,
                cropped_h,
                newbox,
                spec["screen"],
                f"{spec['name']} screen aperture",
            ),
            encoding="utf-8",
        )

        hb = hole.getbbox()
        hleft = (hb[0] - left) / cropped_w
        htop = (hb[1] - top) / cropped_h
        hwidth = (hb[2] - hb[0]) / cropped_w
        hheight = (hb[3] - hb[1]) / cropped_h
        assert hleft >= 0 and htop >= 0 and hwidth > 0 and hheight > 0

        geometry[theme] = {
            "hardware": spec["name"],
            "frame": image_file,
            "bezelMask": bezel_file,
            "screenMask": screen_file,
            "width": cropped_w,
            "height": cropped_h,
            "screenBounds": {
                "left": round(hleft, 5),
                "top": round(htop, 5),
                "width": round(hwidth, 5),
                "height": round(hheight, 5),
            },
            "source": spec["file"],
            "cropFromOriginalPixels": list(cropped),
            "note": "Screen mask is a vector shape; screenBounds is its bounding rectangle, not an exact clip.",
        }
        print(
            f"{theme}: {cropped_w}x{cropped_h} alpha cutout, "
            f"screen bbox {geometry[theme]['screenBounds']}"
        )

    (PROCESSED / "geometry.json").write_text(
        json.dumps(geometry, indent=2, ensure_ascii=True) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    generate()
