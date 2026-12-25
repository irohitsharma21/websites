# Assets — interiors (Studio Kamra)

Every picture on the site comes from two Blender files (Cycles): `blender/room.py`, the room the visitor changes, and
`blender/rooms.py`, the three finished rooms. `blender/view.py` makes the garden outside every window.
`tools/compose.mjs` turns the renders into what the page loads. No photographs, no third-party requests at runtime.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/room/{morning,noon,evening}-{1600,1280,1000}.webp` | Lit layers per hour (2 × 2 atlas: fixed objects, walls, floor, sofa) | Rendered here from `blender/room.py` | Rohit Sharma (this project) | Own work |
| `public/room/floor-{oak,stone,walnut}-*.webp` | Flat floor pictures from the same camera | Rendered here; textures below | Rohit Sharma (this project) | Own work |
| `public/room/mask-*.webp` | Masks: sofa fabric (red), wall lettering (green) | Rendered here; lettering drawn in `tools/letters.mjs` | Rohit Sharma (this project) | Own work |
| `public/img/room/{default,before,after}-*.{avif,webp}` | Baked stills (poster, before and after) | `tools/compose.mjs` from the layers above | Rohit Sharma (this project) | Own work |
| `public/img/rooms/{dining,bedroom,drawing,seat}-*.{avif,webp}` | The three finished rooms, and the window seat beside the fees | Rendered here from `blender/rooms.py`; models below | Rohit Sharma (this project) | Own work |
| `public/img/mat/{oak,stone,walnut}-*.{avif,webp}` | Material samples on the process board | Crops of the Poly Haven floor textures below (walnut darkened) | Poly Haven; cropped here | CC0 |
| `public/og.jpg` | Share image | `app/og/page.tsx` via `scripts/og.mjs` | Rohit Sharma (this project) | Own work |
| `assets-src/models/Sofa_01` | Camelback sofa model | https://polyhaven.com/a/Sofa_01 | Poly Haven | CC0 |
| `assets-src/models/potted_plant_02` | Potted plant model | https://polyhaven.com/a/potted_plant_02 | Poly Haven | CC0 |
| `assets-src/models/coffee_table_round_01` | Round coffee table model | https://polyhaven.com/a/coffee_table_round_01 | Poly Haven | CC0 |
| `assets-src/models/side_table_01` | Side table model | https://polyhaven.com/a/side_table_01 | Poly Haven | CC0 |
| `assets-src/models/modern_wooden_cabinet` | Slatted cabinet model | https://polyhaven.com/a/modern_wooden_cabinet | Poly Haven | CC0 |
| `assets-src/models/ceramic_vase_03` | Ceramic vase model | https://polyhaven.com/a/ceramic_vase_03 | Poly Haven | CC0 |
| `assets-src/models/ClassicNightstand_01` | Bedside table model | https://polyhaven.com/a/ClassicNightstand_01 | Poly Haven | CC0 |
| `assets-src/models/GreenChair_01` | Carved armchair (re-coloured moss) model | https://polyhaven.com/a/GreenChair_01 | Poly Haven | CC0 |
| `assets-src/models/ArmChair_01` | Tub armchair (re-coloured moss) model | https://polyhaven.com/a/ArmChair_01 | Poly Haven | CC0 |
| `assets-src/models/antique_ceramic_vase_01` | Blue and white vase model | https://polyhaven.com/a/antique_ceramic_vase_01 | Poly Haven | CC0 |
| `assets-src/models/brass_vase_02` | Brass ewer model | https://polyhaven.com/a/brass_vase_02 | Poly Haven | CC0 |
| `assets-src/models/brass_vase_04` | Brass jug model | https://polyhaven.com/a/brass_vase_04 | Poly Haven | CC0 |
| `assets-src/models/brass_pot_01` | Brass pot model | https://polyhaven.com/a/brass_pot_01 | Poly Haven | CC0 |
| `assets-src/models/ceramic_vase_02` | White vase model | https://polyhaven.com/a/ceramic_vase_02 | Poly Haven | CC0 |
| `assets-src/models/tea_set_01` | Tea set model | https://polyhaven.com/a/tea_set_01 | Poly Haven | CC0 |
| `assets-src/models/wooden_bowl_01` | Wooden bowl model | https://polyhaven.com/a/wooden_bowl_01 | Poly Haven | CC0 |
| `assets-src/models/lemon` | Lemon model | https://polyhaven.com/a/lemon | Poly Haven | CC0 |
| `assets-src/models/potted_plant_01` | Fig in a terracotta pot model | https://polyhaven.com/a/potted_plant_01 | Poly Haven | CC0 |
| `assets-src/hdri/studio_garden.jpg` | Walled garden, 8k panorama: the view outside every window, relit for 8 am, 1 pm and 8 pm | https://polyhaven.com/a/studio_garden | Poly Haven | CC0 |
| `assets-src/tex/herringbone_parquet` | Oak herringbone floor texture | https://polyhaven.com/a/herringbone_parquet | Poly Haven | CC0 |
| `assets-src/tex/marble_01` | Cream marble floor texture | https://polyhaven.com/a/marble_01 | Poly Haven | CC0 |
| `assets-src/tex/wood_floor` | Plank floor texture (darkened to walnut) | https://polyhaven.com/a/wood_floor | Poly Haven | CC0 |
| Familjen Grotesk | Typeface, self-hosted by `next/font` | https://fonts.google.com/specimen/Familjen+Grotesk | Familjen STHLM AB | SIL OFL 1.1 |

Window, curtain, lamp, books and the room shell are modelled in `blender/room.py`; beds, tables, dining chairs, shelves, books, crockery, cane lamps, rugs,
cushions and curtains of the finished rooms in `blender/rooms.py`. The KAMRA wall lettering is
drawn by hand as vector strokes in `tools/letters.mjs` (own work); it is not a font file.

**404 room.** `public/img/room/lost-day-*`, `lost-night-*`: baked by `tools/lost.mjs` from the same light layers as the home room, with "404" painted on the wall. No new source files.
