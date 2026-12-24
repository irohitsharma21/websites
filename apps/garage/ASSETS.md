# Assets — garage

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `blender/corner.py` | The whole wheel-corner scene, written as Python: tyre, alloy, ventilated disc, caliper, hub and bearing, knuckle, coilover strut, lower arm; camera move and export of screen positions | Made for this site | Rohit Sharma (concept build) | Own work |
| `assets-src/seq/f_000.png` … `f_031.png` | 32 Cycles renders (1000 × 1000, transparent film, shadow catcher) of the scene above, one camera | Rendered from `blender/corner.py` with `scripts/blender.mjs` | Own render | Own work |
| `public/seq/l/f_000.webp` … `f_031.webp` | The same frames as WebP with alpha, 1000 px (tablet and desktop) | `blender/frames.mjs` from the PNGs | Own render | Own work |
| `public/seq/s/f_000.webp` … `f_031.webp` | The same frames as WebP with alpha, 640 px (phones) | `blender/frames.mjs` from the PNGs | Own render | Own work |
| `content/corner.json` | Each part's label point and bounding box on screen for every frame | Exported by `blender/corner.py` from the same camera | Own data | Own work |
| `assets-src/hdri/studio.hdr` | Studio lighting used only to light the render (never shipped) | https://polyhaven.com/a/studio_small_09 | Sergej Majboroda (Poly Haven) | CC0 |
| `app/icon.svg` | Favicon: a white cog on Girari red | Drawn for this site | Own work | Own work |
| `components/icons.tsx` | Plus, check, arrows and the cog mark, inline SVG | Drawn for this site | Own work | Own work |
| `public/og.jpg` | Share image, a screenshot of the `/og/` route | `scripts/og.mjs` | Own work | Own work |
| Saira Extra Condensed, Saira | Typefaces, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Saira | Omnibus-Type | SIL Open Font Licence 1.1 |

No photographs, no third-party 3D models, no brand marks. The concrete grain on the page is an SVG noise filter in `app/globals.css`.
