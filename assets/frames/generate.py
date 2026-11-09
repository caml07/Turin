#!/usr/bin/env python3
"""Generate the four self-contained, color-matched Turin CRT bezel SVG assets.

All material colors are derived from each theme's background + ink, so the
casing remains visually bicromatic. No UI, SVG code, or original artwork from
the CC0 references is copied into these frames.
"""

from pathlib import Path

OUTPUT = Path(__file__).resolve().parent
THEMES = {
    "phosphor": ("#07120D", "#A7F0B0"),
    "amber": ("#191208", "#FFD28B"),
    "ice": ("#0A1320", "#B4DAF5"),
    "paper": ("#F5F0DA", "#2D3A2E"),
}

# Coordinates for a 1600 x 1000 decorative shell. The live application belongs
# beneath the SVG, inside the transparent aperture (x=102, y=102, 1396x688).
SCREEN = (102, 102, 1396, 688, 38)


def blend(background: str, foreground: str, amount: float) -> str:
    bg = [int(background[i : i + 2], 16) for i in (1, 3, 5)]
    fg = [int(foreground[i : i + 2], 16) for i in (1, 3, 5)]
    channels = [round(a + (b - a) * amount) for a, b in zip(bg, fg)]
    return "#" + "".join(f"{c:02X}" for c in channels)


def rounded_path(x: int, y: int, w: int, h: int, r: int) -> str:
    return (
        f"M {x+r} {y} H {x+w-r} "
        f"Q {x+w} {y} {x+w} {y+r} "
        f"V {y+h-r} Q {x+w} {y+h} {x+w-r} {y+h} "
        f"H {x+r} Q {x} {y+h} {x} {y+h-r} "
        f"V {y+r} Q {x} {y} {x+r} {y} Z"
    )


def make_svg(theme: str, bg: str, ink: str) -> str:
    shell_light = blend(bg, ink, 0.33)
    shell_dark = blend(bg, ink, 0.19)
    shell_base = blend(bg, ink, 0.25)
    edge = blend(bg, ink, 0.69)
    edge_soft = blend(bg, ink, 0.48)
    recess = blend(bg, ink, 0.075)
    groove = blend(bg, ink, 0.14)
    label = blend(bg, ink, 0.80)
    led = blend(bg, ink, 0.95)
    bezel = rounded_path(18, 16, 1564, 966, 98)
    aperture = rounded_path(*SCREEN)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"
     viewBox="0 0 1600 1000" role="img"
     aria-label="Turin {theme} CRT monitor frame with a transparent display opening">
  <title>Turin CRT monitor frame — {theme}</title>
  <desc>Decorative wide CRT monitor casing. Transparent center for the live web workbench.</desc>
  <defs>
    <linearGradient id="casing" x1="0" y1="0" x2="0.95" y2="1">
      <stop offset="0%" stop-color="{shell_light}"/>
      <stop offset="51%" stop-color="{shell_base}"/>
      <stop offset="100%" stop-color="{shell_dark}"/>
    </linearGradient>
  </defs>
  <!-- Hollow casing: fill-rule evenodd leaves the display fully transparent. -->
  <path d="{bezel} {aperture}" fill="url(#casing)" fill-rule="evenodd"/>
  <!-- Rounded double-rim material, inspired by CRT hardware but custom drawn. -->
  <rect x="35" y="33" width="1530" height="932" rx="85" fill="none"
        stroke="{edge}" stroke-width="4" opacity="0.78"/>
  <path d="M 95 66 H 1505 Q 1535 66 1535 96" fill="none"
        stroke="{edge_soft}" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
  <rect x="80" y="80" width="1440" height="731" rx="56" fill="none"
        stroke="{recess}" stroke-width="23"/>
  <rect x="96" y="95" width="1408" height="702" rx="44" fill="none"
        stroke="{edge_soft}" stroke-width="5" opacity="0.78"/>
  <rect x="104" y="104" width="1392" height="684" rx="36" fill="none"
        stroke="{groove}" stroke-width="5"/>
  <!-- Hardware chin below the interactive display, not part of the UI. -->
  <path d="M 96 841 H 1504" fill="none" stroke="{groove}"
        stroke-width="3" stroke-linecap="round"/>
  <path d="M 113 854 H 445" fill="none" stroke="{edge_soft}"
        stroke-width="6" stroke-linecap="round" opacity="0.5"/>
  <text x="116" y="914" fill="{label}" opacity="0.9"
        font-family="monospace" font-size="25" font-weight="700"
        letter-spacing="2.4">TURIN / TM-01</text>
  <text x="118" y="941" fill="{edge_soft}"
        font-family="monospace" font-size="13" letter-spacing="1.8">
    INTERACTIVE TURING MACHINE
  </text>
  <g fill="none" stroke="{edge_soft}" stroke-width="4">
    <circle cx="1330" cy="904" r="18"/>
    <circle cx="1403" cy="904" r="18"/>
  </g>
  <g fill="{groove}">
    <circle cx="1330" cy="904" r="11"/>
    <circle cx="1403" cy="904" r="11"/>
  </g>
  <circle cx="1494" cy="904" r="12" fill="{led}"/>
  <circle cx="1494" cy="904" r="19" fill="none"
          stroke="{edge_soft}" stroke-width="2" opacity="0.8"/>
</svg>
"""


def main() -> None:
    for name, (background, ink) in THEMES.items():
        path = OUTPUT / f"turin-crt-{name}.svg"
        path.write_text(make_svg(name, background, ink), encoding="utf-8")
        print(f"Generated {path.relative_to(OUTPUT.parent.parent)}")


if __name__ == "__main__":
    main()
