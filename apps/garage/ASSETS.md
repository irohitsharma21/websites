# Assets — garage

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `blender/corner.py` | The whole wheel-corner scene, written as Python: tyre, alloy, ventilated disc, hub and bearing, coilover strut, bolts, pads, pins and pipe; camera move and export of screen positions | Made for this site | Rohit Sharma (concept build) | Own work |
| `blender/cast.py` | The cast and forged parts as distance fields: four-piston caliper body, knuckle, lower arm, with worn-paint and iron materials | Made for this site | Rohit Sharma (concept build) | Own work |
| `blender/day.py` | The two objects of "One day, five moments": the box of old parts and the key with the garage's tag | Made for this site | Rohit Sharma (concept build) | Own work |
| `assets-src/seq/f_000.png` … `f_031.png` | 32 Cycles renders (1000 × 1000, transparent film, shadow catcher) of the scene above, one camera | Rendered from `blender/corner.py` with `scripts/blender.mjs` | Own render | Own work |
| `public/seq/l/f_000.webp` … `f_031.webp` | The same frames as WebP with alpha, 1000 px (tablet and desktop) | `blender/frames.mjs` from the PNGs | Own render | Own work |
| `public/seq/s/f_000.webp` … `f_031.webp` | The same frames as WebP with alpha, 640 px (phones) | `blender/frames.mjs` from the PNGs | Own render | Own work |
| `assets-src/parts/*.png` → `public/parts/*.webp` | The eight parts rendered alone as clean cut-outs without a floor shadow (640 px), the caliper again for the estimate page (`caliper-l`, 1000 px), the wheel square-on (`face`, 880 px), the box of old parts and the key (`box`, `key`, 1000 px), transparent | Rendered from `blender/corner.py` (`--mode parts,detail`, `--mode face`, `--mode key,box`), converted by `blender/frames.mjs` | Own render | Own work |
| `assets-src/still/detail-after.png` → `public/img/detail/after-*.webp`, `before-*.webp` | One close render of the wheel. "After" is the render on a grey studio gradient; "before" is the same picture dulled and browned in `blender/frames.mjs` to stand for brake dust | Rendered from `blender/corner.py` (`--mode detail`) | Own render, own retouch | Own work |
| `content/corner.json` | Each part's label point and bounding box on screen for every frame | Exported by `blender/corner.py` from the same camera | Own data | Own work |
| `assets-src/hdri/studio.hdr` | Studio lighting used only to light the render (never shipped) | https://polyhaven.com/a/studio_small_09 | Sergej Majboroda (Poly Haven) | CC0 |
| `app/icon.svg` | Favicon: a yellow cog on Girari red | Drawn for this site | Own work | Own work |
| `components/icons.tsx` | Plus, check, arrows and the cog mark, inline SVG | Drawn for this site | Own work | Own work |
| `public/og.jpg` | Share image, a screenshot of the `/og/` route | `scripts/og.mjs` | Own work | Own work |
| Saira Extra Condensed, Saira | Typefaces, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Saira | Omnibus-Type | SIL Open Font Licence 1.1 |

No photographs, no third-party 3D models, no brand marks. The lettering on the caliper, box and tag was set in macOS's DIN Condensed inside Blender and exists only as pixels in the renders; the font is not shipped.
