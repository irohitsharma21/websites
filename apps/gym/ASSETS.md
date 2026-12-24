# Assets — gym

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| (font) Anybody variable, wdth + wght | The only typeface; self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Anybody | Tyler Finck (Etcetera Type Co) | SIL Open Font Licence 1.1 |
| `public/env/studio.hdr` (original in `assets-src/hdri/studio_small_08_1k.hdr`) | Studio HDRI used for the reflections on the 3D barbell, downsized to 384×192 with OpenCV | https://polyhaven.com/a/studio_small_08 | Sergej Majboroda (Poly Haven) | CC0 |
| `lib/barbell3d.ts` | The barbell, bumper plates, knurl texture, plate lettering and chalk dust: all generated in code (three.js) | made here | Rohit Sharma | own work |
| `public/img/kit/*` (scene `blender/kit.py`, clean-up `blender/finish.mjs`) | Kettlebells, bumper plate, power rack, deadlift platform, bench, barbells, stacked plates, chalk bowl, taped phone, safety arm, bell on a phone, stopwatch, belt, finger tape, bands and wall timer: modelled in code and rendered in Blender (Cycles), lit by the HDRI above | made here | Rohit Sharma | own work |
| `assets-src/fonts/anybody-900.ttf` (not served) | One weight of Anybody, cut from the variable font with fontTools for the lettering on the rendered plates | the font above | Tyler Finck (Etcetera Type Co) | OFL 1.1 |
| `public/floor-bar.webp` | Close-up of this site's own real-time barbell | made here | Rohit Sharma | own work |
| `lib/load.ts` advance-width table | Glyph advances of B, H, A, R measured from the Anybody font file with fontTools, used to fit each letter to its slot | measured from the font above | — | OFL (derived metrics) |
| `app/icon.svg`, `public/og.jpg` | Favicon (drawn) and share image (a screenshot of this site's own first screen) | made here | Rohit Sharma | own work |

No photographs, video or third-party 3D models are used on this site.
