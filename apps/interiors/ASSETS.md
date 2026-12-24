# Assets — interiors (Studio Kamra)

Every picture on the site comes from one Blender scene, `blender/room.py` (Cycles), composited by
`tools/compose.mjs`. No photographs, no third-party requests at runtime.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/room/{morning,noon,evening}-{1600,1280,1000}.webp` | Lit layers per hour (2 × 2 atlas: fixed objects, walls, floor, sofa) | Rendered here from `blender/room.py` | Rohit Sharma (this project) | Own work |
| `public/room/floor-{oak,stone,walnut}-*.webp` | Flat floor pictures from the same camera | Rendered here; textures below | Rohit Sharma (this project) | Own work |
| `public/room/mask-*.webp` | Masks: sofa fabric (red), wall lettering (green) | Rendered here; lettering drawn in `tools/letters.mjs` | Rohit Sharma (this project) | Own work |
| `public/img/room/{default,aminabad,qaiserbagh,gomti,before,after}-*.{avif,webp}` | Baked stills (poster, studio looks, before and after) | `tools/compose.mjs` from the layers above | Rohit Sharma (this project) | Own work |
| `public/img/mat/{oak,stone,walnut}-*.{avif,webp}` | Material samples on the process board | Crops of the Poly Haven floor textures below (walnut darkened) | Poly Haven; cropped here | CC0 |
| `public/og.jpg` | Share image | `app/og/page.tsx` via `scripts/og.mjs` | Rohit Sharma (this project) | Own work |
| `assets-src/models/Sofa_01` | Camelback sofa model | https://polyhaven.com/a/Sofa_01 | Poly Haven | CC0 |
| `assets-src/models/potted_plant_02` | Potted plant model | https://polyhaven.com/a/potted_plant_02 | Poly Haven | CC0 |
| `assets-src/models/coffee_table_round_01` | Round coffee table model | https://polyhaven.com/a/coffee_table_round_01 | Poly Haven | CC0 |
| `assets-src/models/side_table_01` | Side table model | https://polyhaven.com/a/side_table_01 | Poly Haven | CC0 |
| `assets-src/models/modern_wooden_cabinet` | Slatted cabinet model | https://polyhaven.com/a/modern_wooden_cabinet | Poly Haven | CC0 |
| `assets-src/models/ceramic_vase_03` | Ceramic vase model | https://polyhaven.com/a/ceramic_vase_03 | Poly Haven | CC0 |
| `assets-src/tex/herringbone_parquet` | Oak herringbone floor texture | https://polyhaven.com/a/herringbone_parquet | Poly Haven | CC0 |
| `assets-src/tex/marble_01` | Cream marble floor texture | https://polyhaven.com/a/marble_01 | Poly Haven | CC0 |
| `assets-src/tex/wood_floor` | Plank floor texture (darkened to walnut) | https://polyhaven.com/a/wood_floor | Poly Haven | CC0 |
| Familjen Grotesk | Typeface, self-hosted by `next/font` | https://fonts.google.com/specimen/Familjen+Grotesk | Familjen STHLM AB | SIL OFL 1.1 |

Window, curtain, lamp, books and the room shell are modelled in `blender/room.py`. The KAMRA wall lettering is
drawn by hand as vector strokes in `tools/letters.mjs` (own work); it is not a font file.
