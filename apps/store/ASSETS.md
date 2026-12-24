# Assets — store (Peeli Batti)

No photographs and no third-party pictures are used on this site. Every lamp picture is an original render.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `assets-src/img/lamps/<name>-off.png`, `<name>-on.png` (12 lamps × 2) → `public/img/lamps/*.avif, *.webp` | Twelve invented lamps (chatai, kansa, moti, surahi, ghanti, tokri, taak, seedha, jharokha, chhatri, chaand, teen), each rendered off and on from one fixed camera, 900 × 900, pixel-aligned | `blender/lamps.py` (Blender 5.3, Cycles, 40 samples + denoise), run with `node scripts/blender.mjs apps/store/blender/lamps.py -- --lamps <names>` | Made for this project | Original work |
| `assets-src/img/hero/<name>-off.png`, `<name>-on.png` (chatai, ghanti, teen, jharokha) → `public/img/hero/*` | The four pendants as transparent cut-outs on their cords, off and on, 800 × 800, for the first screen and the shop header | `blender/lamps.py -- --mode hero --size 800` | Made for this project | Original work |
| `assets-src/img/room/room-off.png`, `room-on.png` → `public/img/room/*` | All twelve lamps in one room, off and on, 1600 × 900 | `blender/lamps.py -- --mode group --size 1600 --gain 0.32` | Made for this project | Original work |
| `assets-src/room-original/room-on.png` | The lit room as rendered; `assets-src/img/room/room-on.png` is this picture with the site's contrast and warmth baked in, so the browser does no filtering while scrolling | as above | Made for this project | Original work |
| `public/img/og-poster.jpg` | Screenshot of this site's own first screen, used on `/og/` | made here | Made for this project | Original work |
| `assets-src/hdri/studio.hdr` | Studio HDRI used only for reflections and dim ambient light in the renders (tinted plum, strength 0.13) | https://polyhaven.com/a/studio_small_08 (1k) | Sergej Majboroda, Poly Haven | CC0 |
| `public/og.jpg` | Share image, a screenshot of the `/og/` route (the lit first screen plus type) | `node scripts/og.mjs store` | Made for this project | Original work |
| `app/icon.svg` | Favicon: a yellow bulb on dusk plum | Hand-written SVG | Made for this project | Original work |
| Outfit (font) | Site typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Outfit | Rodrigo Fuenzalida, Smartsheet Inc | SIL Open Font Licence 1.1 |

Icons (arrow, basket, search, close, tick, bulb) are inline SVG drawn for this site.
