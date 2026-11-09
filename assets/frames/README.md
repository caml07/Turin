# Turin monitor frames — previous SVG exploration

> Superseded design direction: on 2026-11-09, the team selected four
> **photographs of real monitors**, each with an approximately 4:3 display.
> See [photographic assets](photographic/README.md).
> These SVGs are kept for reference and are **not the final chosen frames**.

This folder contains theme-matched, custom-made CRT **bezels**, plus external
illustrations used as visual references. The app is not implemented yet.

## Ready-to-use frames

| Theme | Frame SVG | Screen background | Main ink |
| --- | --- | --- | --- |
| Phosphor (default) | `turin-crt-phosphor.svg` | `#07120D` | `#A7F0B0` |
| Amber | `turin-crt-amber.svg` | `#191208` | `#FFD28B` |
| Ice | `turin-crt-ice.svg` | `#0A1320` | `#B4DAF5` |
| Paper | `turin-crt-paper.svg` | `#F5F0DA` | `#2D3A2E` |

Each SVG is an original Turin asset with the same **1600 x 1000 viewBox**.
The center is genuinely transparent; the SVG contains no fake screenshot.
All casing shades are blends of the two colors of its theme.

Switch the bezel SVG **and** the UI color variables on theme change.
Using only CSS `filter` would damage the approved theme colors.

## Intended use with the future web workbench

The frame is a **decorative overlay**, not the app's layout engine.
Place the fully interactive workbench inside the opening; keep the image
above it but set `pointer-events: none` so it never traps clicks.

A matching starting layout for a desktop prototype:

```css
.crt {
  position: relative;
  aspect-ratio: 8 / 5;
}
.crt__screen {
  position: absolute;
  left: 6.375%;
  top: 10.2%;
  width: 87.25%;
  height: 68.8%;
  border-radius: 2.72% / 5.52%;
  overflow: hidden;
}
.crt__bezel {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
```

The future app should provide its own responsive layout and a mobile
alternative to the thick bezel rather than shrinking controls to fit.
The SVG can be used as an inline asset or a normal `<img alt="">`.
For Vite, import the files as URLs from their source location or put copies
in the web package's `public` directory; there is not yet a Vite project.

## Maintenance and verification

The four production frames are generated from
[`generate.py`](generate.py), using only Python's standard library:

```sh
python3 assets/frames/generate.py
```

The transparent hole is the rounded rectangle
`x=102, y=102, width=1396, height=688, radius=38` in the shared viewBox.
Do not stretch the frame to a different aspect ratio.

Static theme comparison: [four-palette preview](../../docs/previews/turin-crt-themes-v1.png).
This image is a **mockup**, not a running simulator.
Illustration comparison: [three source images](../../docs/previews/turin-monitor-source-board.png)
in the order Monitor-233, Monitor-354, Monitorstary.

## External sources

The files in [`references/`](references/) are third-party monitor
illustrations, **not** the themeable bezels and not modified by Turin.
Some depict complete monitors with solid-color screens, so they cannot
simply wrap live content. See [`ATTRIBUTION.md`](ATTRIBUTION.md)
before distributing or modifying them.

The active Turin frames were drawn independently; they are not a
tracing or derivative of the downloaded illustrations.
