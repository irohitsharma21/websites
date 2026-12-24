# Assets — travel (Us Paar)

The terrain (mesh, colour texture, relief map, poster and stills) is computed from open elevation data by the
scripts in `scripts/`. Five free-licence Unsplash photographs open at the camps; they are mountain scenes of
the same kind of country, not pictures of this company, and nobody in them is presented as staff or a customer.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `assets-src/tiles/12-{2926..2929}-{1658..1660}.png` (12 tiles, not shipped) | Elevation tiles, Terrarium encoding, zoom 12, covering 77.17–77.52°E, 32.18–32.40°N (Manali – Hampta Pass – Chhatru) | `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png` — "Terrain Tiles" on the AWS Open Data registry (https://registry.opendata.aws/terrain-tiles/) | Mapzen / Tilezen (Linux Foundation); underlying data for this area: NASA SRTM (public domain) | Free to use with attribution. Required attribution carried in the footer: "Terrain: Mapzen / AWS open elevation tiles (SRTM and others)". Full source list: https://github.com/tilezen/joerd/blob/master/docs/attribution.md |
| `assets-src/dem.f32`, `dem.json` (not shipped) | The 12 tiles stitched into one 1024×768 height grid | made by `scripts/fetch-dem.mjs` | Rohit Sharma (derived) | as above |
| `public/terrain/height.bin` | 321×289 16-bit height grid of the 20.7 × 18.6 km area used by the 3D mesh | made by `scripts/terrain.mjs` from the DEM | derived | as above |
| `public/terrain/color-4096.avif/.webp`, `color-2048.avif/.webp` | Terrain colour texture: meadow / forest / dry earth / scree / rock / snow chosen by altitude, slope and aspect; low afternoon sun (azimuth 255°, elevation 25°) with ray-marched cast shadows and sky occlusion, all computed in Node from the DEM. No labels, no boundaries. | made by `scripts/terrain.mjs` | Rohit Sharma | original work on open data |
| `assets-src/img/relief.png` → `public/img/relief-*.avif/.webp` | Top-down crop of the same texture, used as the route map in "Five days" | made by `scripts/terrain.mjs`, sized by `scripts/img.mjs` | Rohit Sharma | original work on open data |
| `content/route.json` | Route line, camp positions, distances, bounds | computed by `scripts/terrain.mjs`: least-walking-time path on the DEM from the Hamta nala at Jobra to the Chandra river at Chhatru. Its high point comes out at 4,269 m (published height of Hampta Pass: 4,270 m). Camps are placed on the line at their published altitudes (Chika 3,100 m, Balu ka Ghera 3,780 m, Shea Goru 3,900 m). Coordinates: Jobra 32.2668 N 77.2469 E · Chika 32.2805 N 77.2597 E · Balu ka Ghera 32.2745 N 77.3167 E · Hampta Pass 32.2697 N 77.3477 E · Shea Goru 32.2902 N 77.3609 E · Chhatru 32.3121 N 77.3726 E | derived | — |
| `assets-src/img/stills/hero-wide.png`, `hero-tall.png`, `stop-0…5.png` → `public/img/stills/*` | Poster and camp views with a transparent sky, captured from the site's own WebGL scene (`CAPTURE=1 node scripts/shots.mjs travel --widths 1440 --script apps/travel/shots.script.mjs`) | own render of the terrain above | Rohit Sharma | original work on open data |
| `assets-src/img/views/pass-far.png`, `pass-near.png` → `public/img/views/*` | The view behind "Hampta Pass 2027": looking south-south-east (150°) from 4,870 m, 2 km north-west of the pass. The two named summits are placed by projecting their coordinates into the picture (`content/views.json`); the heights printed are the published ones, Indrasan 6,221 m and Deo Tibba 6,001 m. Dawn light and the snow line are chosen, not measured | made by `scripts/views.mjs` (ray-marched height field) from zoom 12 tiles of the same source as above | Rohit Sharma | original work on open data |
| `assets-src/img/views/{bhrigu-lake,beas-kund,pin-bhaba-pass,markha-valley,kedarkantha,valley-of-flowers}.png` → `public/img/views/*` | The ground of each other trek, sky transparent: Bhrigu Lake; looking south-west over Beas Kund; Pin Bhaba Pass; looking south-west over Kongmaru La; Kedarkantha summit in winter; the lake at Hemkund. Camera positions are in the script | made by `scripts/views.mjs` | Rohit Sharma | original work on open data |
| `assets-src/img/photos/valley.jpg` | Trekkers (seen from behind) walking up a green valley by a stream; opens at Chika | https://unsplash.com/photos/vg1QbNrFkU8 (image id photo-1688804470994-271ad19db477) | Unsplash contributor, see source page | Unsplash Licence (free) |
| `assets-src/img/photos/night.jpg` | Lit tent under the Milky Way; opens at Balu ka Ghera and in "How we run a trek" | https://images.unsplash.com/photo-1651319481112-b7027eeb4e8f | Unsplash contributor, see source | Unsplash Licence (free) |
| `assets-src/img/photos/pass.jpg` | Small figures crossing a snowfield under a rock tower; opens at Hampta Pass | https://unsplash.com/photos/l_KPRh8Zscs (image id photo-1656833111546-07d98abab448) | Unsplash contributor, see source page | Unsplash Licence (free) |
| `assets-src/img/photos/cold.jpg` | Yellow tent in fresh snow; opens at Shea Goru | https://images.unsplash.com/photo-1702881958646-ea3402508b95 | Unsplash contributor, see source | Unsplash Licence (free) |
| `assets-src/img/photos/river.jpg` | River between bare brown mountains (Himachal cold desert); opens at Chhatru and behind the closing line | https://images.unsplash.com/photo-1583912489026-898cdc54cbe0 | Unsplash contributor, see source | Unsplash Licence (free) |
| `app/icon.svg`, logo mark, arrows | Drawn by hand as inline SVG | — | Rohit Sharma | original |
| Bricolage Grotesque (variable) | Typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Bricolage+Grotesque | Mathieu Triay | SIL Open Font Licence 1.1 |
| `public/og.jpg` | Share image, screenshot of `/og/` | `scripts/og.mjs` | Rohit Sharma | original |

`river.jpg` was regraded on 25 Dec: its violet blue sky was pulled to the site's sky blue.

Notes: no political or administrative boundary is drawn on any map. Day distances and hours in the copy are
the usual published trail figures; the live altitude on the profile is read from the elevation model.

Photographs were found on unsplash.com with the free-licence filter (no Unsplash+), resized to 1920 px and given one
shared grade (contrast +6 %, saturation +6 %) with sharp. Author names could not be read by script (the search API is
blocked); they are on the source pages and should be copied here before any commercial use.
