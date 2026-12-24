# Assets — cafe

All photographs are from Unsplash under the Unsplash free licence (https://unsplash.com/license), none from Unsplash+.
The film clip is from Pexels under the Pexels free licence (https://www.pexels.com/license/).

## Cut-outs (what the site shows)

Each bake was lifted off its background with the macOS Vision subject mask, the matte pulled in by a pixel, and
graded as a set with sharp (warm recomb, +6% saturation, +3% brightness). Sources live in `assets-src/img/cut/`;
`node scripts/img.mjs cafe --widths 480,768,1240 --only cut` writes `public/img/cut/`.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| cut/pav | Basket of ladi pav on a checked cloth | https://unsplash.com/photos/brown-bread-on-brown-woven-basket-OLdmSwK94Sw | @cesarguel | Unsplash |
| cut/milk-bread | Sliced white loaf | https://unsplash.com/photos/sliced-white-bread-on-wooden-board-w2ZFjDnUL3w | @color0911 | Unsplash |
| cut/bun | Glazed pull-apart buns | https://unsplash.com/photos/golden-brown-dinner-rolls-baking-nrrsSrwKg8M | Margaret V. | Unsplash |
| cut/puff | Two puffs | https://unsplash.com/photos/two-pieces-of-bread-sitting-on-top-of-a-wooden-plate-OJp2Z_Yhqyw | Gennady Zakharin | Unsplash |
| cut/patties | Three seeded patties; the two outer ones were cut off by the edge of the photograph and are rounded off by hand | https://unsplash.com/photos/three-pastries-in-a-pink-box-with-black-sprinkles-MwzeGFdaQYw | @ninjason | Unsplash |
| cut/fruit-cake | Fruit cake slices | https://unsplash.com/photos/sliced-cakes-on-plate-75chao-zJa4 | Prince Abid | Unsplash |
| cut/nankhatai | Nankhatai on a plate | https://unsplash.com/photos/a-white-plate-topped-with-three-cookies-on-top-of-a-table-pSIyX4rNwxc | VD Photography | Unsplash |
| cut/rusk | Rusk | https://unsplash.com/photos/a-plate-of-food-that-includes-bread-and-a-drink-7-PQGUrIGOc | Ananthan Chithiraikani | Unsplash |
| cut/plum-cake | Plum cakes in paper moulds | https://unsplash.com/photos/brown-cookies-on-white-and-brown-polka-dot-ceramic-plate-xgkyGRwdMQI | Ricardo Díaz | Unsplash |
| cut/chai | Tray of chai glasses | https://unsplash.com/photos/a-metal-tray-filled-with-glasses-filled-with-liquid-TlFf1kJm_zU | Dilpreet Singh | Unsplash |

## Film

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| public/film/dough.mp4, dough.webm, dough-poster.jpg/.avif | Hands kneading dough (hands only, no face) | https://www.pexels.com/video/person-kneading-a-cookie-dough-6092038/ | Roman Odintsov (@roman-odintsov) | Pexels |

Cut to 7 s, scaled to 1280 px, 24 fps, sound removed, warmed to match the cut-outs, with
`node_modules/ffmpeg-static/ffmpeg` (H.264 crf 29 → 0.3 MB, VP9 crf 40 → 0.6 MB). The video loads only when the
section is near the screen; the poster is shown first and is all that reduced-motion visitors get.

## Uncut photographs (first version; still in `public/img/bakes/`, not shown whole; single pavs are lifted from `bakes/pav`)

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| bakes/pav | Tray of ladi pav | https://unsplash.com/photos/golden-brown-dinner-rolls-on-tray-HcYCvuNYM7E | Sean Mitchell | Unsplash |
| bakes/milk-bread | Sliced milk bread loaf | https://unsplash.com/photos/brown-bread-on-white-ceramic-plate-e83dQJ-BMog | Charles Chen | Unsplash |
| bakes/patties | Patties on a baking sheet | https://unsplash.com/photos/baked-pastries-on-baking-sheet-ejVg2SNffGU | Peter Muniz | Unsplash |
| bakes/oven | Tray coming out of the oven | https://unsplash.com/photos/baked-bread-in-oven-do6ouuCdsto | Toa Heftiba | Unsplash |
| bakes/bun, puff, fruit-cake, nankhatai, rusk, plum-cake, chai | Same photographs as the cut-outs above, uncut | as above | as above | Unsplash |

## Made for this site

| File | What | Author |
|---|---|---|
| public/img/shop/* | The shopfront by day and night, in three layers (shop, shutter, awning). Modelled and rendered in Blender, `blender/shop.py`; the breads on its shelves are the cut-outs below and above. Cropped by `blender/layers.mjs` | Rohit Sharma |
| public/img/tray-* | Aluminium baking tray with parchment, `blender/tray.py` | Rohit Sharma |
| public/img/piece/* | Single breads lifted out of `cut/*` and `bakes/pav` (same photographs and licences as listed on this page) with hand-drawn outlines, plus a pale dough version of each, `blender/pieces.mjs` | from the photographs credited here |
| app/icon.svg, app/apple-icon.png | Favicon and touch icon | Rohit Sharma |
| public/og.jpg | Share image, drawn by `/og/` and captured with `node scripts/og.mjs cafe` | Rohit Sharma |

Fonts: Bagel Fat One and Hanken Grotesk (Google Fonts, SIL Open Font Licence), self-hosted by `next/font`.
