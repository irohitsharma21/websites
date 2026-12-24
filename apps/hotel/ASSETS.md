# Assets — hotel

Fonts self-hosted by `next/font`. The valley on the first screen, the booking band and the last screen is our own render.
The room, table and landscape photographs are free-licence pictures from Pexels (no Unsplash+ or paid pictures). They are
**illustrative**: the hotel is fictional, none of them shows it, and the site says so beside the rooms, on every room page,
in the booking form and in the footer. Each picture was looked at before use: no brand, sign or face is visible. Pictures
whose page named a real inn were left out.

Originals are in `assets-src/photos/` (git-ignored). `tools/grade-photos.mjs` grades them to the site's hours (white
balance, contrast, shadow and highlight tint, grain); each room is graded twice from the same frame, the light before its hour
(`-before`) and its hour. `tools/cut-photos.mjs` makes the two cut-outs. `node scripts/img.mjs hotel --widths
480,768,1080,1440,1920 --avif 50` writes `public/img/**` and `content/images.json`.

| File in `public/img/` | What | Source | Author | Licence |
|---|---|---|---|---|
| `room/oak`, `room/oak-before` | Low wooden bed between two lamps | https://www.pexels.com/photo/cozy-bedroom-interior-with-warm-lighting-40080688/ | Ariel Marcon | Pexels Licence |
| `side/oak` | Old door open on a sunlit garden | https://www.pexels.com/photo/rustic-wooden-doorway-leading-to-sunlit-garden-37813645/ | Alexander Mass | Pexels Licence |
| `room/deodar`, `room/deodar-before` | Timber bedroom with a curtained window | https://www.pexels.com/photo/cozy-wooden-cabin-bedroom-with-scenic-view-30070551/ | Amar Preciado | Pexels Licence |
| `side/deodar` | Covered wooden balcony with two stools (cropped) | https://www.pexels.com/photo/cozy-mountain-chalet-with-scenic-view-30070557/ | Amar Preciado | Pexels Licence |
| `room/himdarshan`, `room/himdarshan-before` | Timber room with a wall of glass and a telescope | https://www.pexels.com/photo/view-from-window-of-a-wooden-cabin-5271922/ | Stoichita Mihai Alexandru | Pexels Licence |
| `side/himdarshan` | Bathtub in a corner of timber and glass | https://www.pexels.com/photo/modern-bathroom-with-forest-view-design-38782162/ | Vladimir Lila | Pexels Licence |
| `side/bukhari` | Flames in a black iron stove (cropped) | https://www.pexels.com/photo/wood-burning-stove-on-corner-side-of-a-house-8096682/ | Taryn Elliott | Pexels Licence |
| `room/bagicha`, `room/bagicha-before` | Timber sitting room with a fireplace at night | https://www.pexels.com/photo/a-home-interior-of-wooden-house-9890739/ | Erik Mclean | Pexels Licence |
| `side/bagicha` | Stone courtyard with a fire at night | https://www.pexels.com/photo/fireplace-on-courtyard-10155620/ | Ushindi Namegabe | Pexels Licence |
| `table/thali` | Steel thali from above, cut out of its table | https://www.pexels.com/photo/traditional-indian-thali-with-roti-and-sabzi-36478888/ | Raghav Thakur | Pexels Licence |
| `table/hand` | Hand tearing roti over a thali | https://www.pexels.com/photo/traditional-indian-thali-with-roti-and-lentils-39323513/ | NEOSiAM 18+ | Pexels Licence |
| `land/ridge`, `land/ridge-front` | Pines and blue ridges, Almora district; the pines again as a cut-out | https://www.pexels.com/photo/picturesque-view-of-himalayas-in-uttarakhand-36908074/ | miheer tewari | Pexels Licence |
| `land/village` | Hill village in the last sun, Almora district | https://www.pexels.com/photo/charming-village-in-uttarakhand-during-golden-hour-36908072/ | miheer tewari | Pexels Licence |
| `land/forest` | Forest under the snow line, Himalaya (cropped) | https://www.pexels.com/photo/scenic-himalayan-landscape-with-forest-and-mountains-35151745/ | SUMAN MANDAL | Pexels Licence |

Pexels Licence: https://www.pexels.com/license/ (free to use and edit, attribution not required).

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/valley/l-{0..7}-{640,1280,1920}.webp` | The valley at each of the eight pehars, landscape 16:10, one camera | Rendered by `tools/render-valley.mjs` from `tools/valley.frag` (our own fragment shader; headless Chrome on the GPU, 2x supersampled) | Built for this site | Original work |
| `public/valley/p-{0..7}-{720,1080}.webp` | The same eight views composed for portrait 9:16 | Same renderer, portrait parameters | Built for this site | Original work |
| `public/valley/s{l,p}-{0..7}-*.webp`, `g{l,p}-{0..7}-*.webp` | The same sixteen views split in two: the sky alone, and the land cut out with alpha, so type can stand between them | Same renderer, `--layers` | Built for this site | Original work |
| `assets-src/valley/*.png` | Lossless masters of the sixteen stills (git-ignored) | Same renderer | Built for this site | Original work |
| `public/og.jpg` | Share image, 1200×630 | Screenshot of `/og/` (dawn sky, the name, the land in front) | Built for this site | Original work |
| `app/icon.svg` | Favicon: a dial of eight watches, one lit | Drawn by hand as SVG | Built for this site | Original work |
| Marcellus, Figtree | Typefaces | Google Fonts via `next/font/google` (self-hosted at build) | Astigmatic; Erik Kennedy | SIL Open Font Licence 1.1 |
