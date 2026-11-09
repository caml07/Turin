# Turin — photographic CRT monitor assets

**Approved direction (2026-11-09): real photographs of four different
historical monitors, one per theme, with an approximately 4:3 live screen.**

The team prefers real hardware, not vector illustrations of monitors.
The former 1600 x 1000 illustrated SVG frames in the parent directory
are **superseded visual explorations**, retained for comparison only.

## Approved hardware and original photos

| Theme | Real monitor | Local source file | Author | Photo license |
| --- | --- | --- | --- | --- |
| Phosphor | IBM 5151, cropped from three-monitor photo | [phosphor-ibm-5151-lineup.jpg](originals/phosphor-ibm-5151-lineup.jpg) | phreakindee (LGR) | CC0 1.0 |
| Amber | Wyse 120 terminal | [amber-wyse120.jpg](originals/amber-wyse120.jpg) | ClickRick | CC BY-SA 3.0 |
| Ice | Apple iMac G3 Blueberry | [ice-imac-g3.jpg](originals/ice-imac-g3.jpg) | Thomas Kaiser | CC BY-SA 3.0 |
| Paper | Atari SM124 | [paper-atari-sm124.jpg](originals/paper-atari-sm124.jpg) | Felix Winkelnkemper | CC BY-SA 4.0 |

Selected photos downloaded unchanged from Wikimedia Commons. The Commons pages
provide the licensing details and original contributors:

- Phosphor: https://commons.wikimedia.org/wiki/File:IBM_5151,_5153,_5154_monitors.jpg
- Amber: https://commons.wikimedia.org/wiki/File:Terminal-wyse120.jpg
- Ice: https://commons.wikimedia.org/wiki/File:IMac_G3_blueberry_front.jpg
- Paper: https://commons.wikimedia.org/wiki/File:Atari_520_ST_%2B_with_monochrome_monitor_SM_124.jpg

### Other genuine photos kept for comparison

These are **not** the currently processed frame sources; they are saved so
the team can compare or revert without downloading again.

| Filename | Source, author | License | Reason not selected |
| --- | --- | --- | --- |
| [phosphor-ibm-5151.jpg](originals/phosphor-ibm-5151.jpg) | [5151 photograph](https://commons.wikimedia.org/wiki/File:5151_monochrome_monitor.jpg), steverenouk | CC BY-SA 2.0 | Lower-resolution, less frontal |
| [amber-ibm-3486.jpg](originals/amber-ibm-3486.jpg) | [IBM 3486](https://commons.wikimedia.org/wiki/File:IBM_3486_terminal.jpg), ClickRick | CC BY-SA 3.0 | Three-quarter angle |
| [paper-atari-sm124-front.jpg](originals/paper-atari-sm124-front.jpg) | [Atari 1040 STF + SM124](https://commons.wikimedia.org/wiki/File:Atari_1040_STF_%2B_SM_124.JPG), Gerbil | CC BY 3.0 | More overhead angle; screen looks foreshortened |

The previous Paper photograph was retained as the active source because
its *screen itself* is more frontal than the newer overhead photograph,
which better preserves the approx. 4:3 display. The new photo is still
downloaded and available locally as an alternative.

**Original-photo attribution:** link the author, the original file page and
the relevant [Creative Commons BY-SA license](https://creativecommons.org/licenses/).
When distributing edited/processed derivatives, indicate changes and comply
with the relevant share-alike license. These licenses apply to each photograph
and its derivative, **not automatically to all of Turin's own source code**.
Do not remove metadata or attribution from this document.

## State of the assets

- The four **original JPGs are downloaded and verified**; they contain
  complete real monitors (some with keyboards/backgrounds).
- [Photograph contact sheet](../../../docs/previews/turin-real-monitors-contact-sheet.png)
  lets the team compare the four selections.
- **Four processed photographic frames are now available** in
  [processed/](processed/), with a transparent outer background and
  a transparent hole where the CRT screen is visible. The keyboard and
  extra accessories in the Amber/Paper source photos are excluded.
- **The cropped and masked photos are a manually traced version**.
  Before shipping, inspect the alpha edges and perspective alignment at
  the actual display scale; the Wyse photograph has only 640x559 pixels
  and may require a higher-resolution source if rendered very large.
- The future default presentation will keep **each physical monitor's
  original proportions** and put a responsive app viewport in the screen
  aperture. Do not stretch the photo to fit an arbitrary 16:9 shell.

## Processed files

For each theme (`phosphor`, `amber`, `ice`, `paper`):

- `processed/<theme>-frame.png`: **real photographic cutout**, RGBA
  with a transparent screen and outside background.
- `processed/<theme>-screen-mask.svg`: a **vectorized screen opening**,
  in the same cropped coordinate system as the PNG.
- `processed/<theme>-bezel-mask.svg`: a vectorized exterior silhouette
  with its screen cut out, suitable for alpha verification.
- `processed/geometry.json`: dimensions and normalized screen
  bounds to align the live HTML viewport behind the PNG.

The production-facing image is intentionally a **PNG**, not a
fully-vectorized photograph: vectorizing the entire image would remove the
real material texture, buttons and photographic reflections. The **shape
and screen mattes have been converted to SVG vectors** for scaling.

Use the [transparency preview](../../../docs/previews/turin-real-frames-processed-v1.png)
to inspect each cutout and the
[static content test](../../../docs/previews/turin-real-frames-with-content-v1.png)
to see content behind the transparent screens. These are previews only,
**not the implemented simulator**.

### Regenerate

```sh
python3 assets/frames/photographic/process.py
python3 assets/frames/photographic/preview.py
python3 assets/frames/photographic/verify.py
```

Requires Python 3 with Pillow and the `rsvg-convert` command. The
original JPGs are never overwritten. All output is deterministic.
The verification script checks that the outer background and the
screen are transparent, that each SVG mask agrees with the PNG alpha,
and that the four geometries match their output images.

The editable screen/exterior vector paths and crop logic are in
`process.py`. The same paths are used for the PNG and the SVG masks;
if a pixel-edge adjustment is needed, change these paths and regenerate.

### Using the photo and masks in the future web app

1. Create a frame container whose `aspect-ratio` matches
   `geometry.json.width / geometry.json.height`.
2. Place the real app content in its screen bounds (fractions in
   `geometry.json.screenBounds`).
3. Apply the theme's `screen-mask.svg` as a CSS `mask-image` to
   **the full screen-content layer**, using `mask-size: 100% 100%`,
   to account for curved bezels and photographed perspective.
4. Put `<theme>-frame.png` above that layer as an absolutely positioned
   image with `pointer-events: none`.
5. Change both the frame asset and the app palette when the theme changes.
   Recompute bounds using the matching theme's JSON rather than reusing
   the previous screen coordinates.

The **approximately 4:3 inner display** is a product direction, not a
requirement to distort photos or force all four models into one rectangle.
Some photos have perspective. Final masks must be verified visually.

## Turin UI inside the photographed screen

The app must still include MODE, MACHINE, state graph, INPUT, tape, run
controls, inspector and Event Terminal. On a 4:3 viewport, compact/collapsible
sidebars and local scrolling can be used to avoid microscopic text;
do not hide grading requirements or shrink the whole app to fit.

The original photo is not interactive. The live screen is an HTML layer
aligned behind the screen opening. The bezel overlay must not intercept
pointer or keyboard input. The CLI requirement remains independent.
