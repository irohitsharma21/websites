# Assets — travel (Us Paar)

No photographs and no third-party pictures are used. Every picture on the site is computed from open
elevation data by the scripts in `scripts/`.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `assets-src/tiles/12-{2926..2929}-{1658..1660}.png` (12 tiles, not shipped) | Elevation tiles, Terrarium encoding, zoom 12, covering 77.17–77.52°E, 32.18–32.40°N (Manali – Hampta Pass – Chhatru) | `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/{x}/{y}.png` — "Terrain Tiles" on the AWS Open Data registry (https://registry.opendata.aws/terrain-tiles/) | Mapzen / Tilezen (Linux Foundation); underlying data for this area: NASA SRTM (public domain) | Free to use with attribution. Required attribution carried in the footer: "Terrain: Mapzen / AWS open elevation tiles (SRTM and others)". Full source list: https://github.com/tilezen/joerd/blob/master/docs/attribution.md |
| `assets-src/dem.f32`, `dem.json` (not shipped) | The 12 tiles stitched into one 1024×768 height grid | made by `scripts/fetch-dem.mjs` | Rohit Sharma (derived) | as above |
| `public/terrain/height.bin` | 321×257 16-bit height grid of the 20.7 × 16.5 km area used by the 3D mesh | made by `scripts/terrain.mjs` from the DEM | derived | as above |
| `public/terrain/color-2048.avif/.webp`, `color-1280.avif/.webp` | Terrain colour texture: meadow / forest / dry earth / scree / rock / snow chosen by altitude, slope and aspect; sun shading with cast shadows and sky occlusion, all computed in Node from the DEM. No labels, no boundaries. | made by `scripts/terrain.mjs` | Rohit Sharma | original work on open data |
| `assets-src/img/relief.png` → `public/img/relief-*.avif/.webp` | Top-down crop of the same texture, used as the map, the poster and the no-WebGL version | made by `scripts/terrain.mjs`, sized by `scripts/img.mjs` | Rohit Sharma | original work on open data |
| `content/route.json` | Route line, camp positions, distances, bounds | computed by `scripts/terrain.mjs`: least-walking-time path on the DEM from the Hamta nala at Jobra to the Chandra river at Chhatru. Its high point comes out at 4,269 m (published height of Hampta Pass: 4,270 m). Camps are placed on the line at their published altitudes (Chika 3,100 m, Balu ka Ghera 3,780 m, Shea Goru 3,900 m). Coordinates: Jobra 32.2668 N 77.2469 E · Chika 32.2805 N 77.2597 E · Balu ka Ghera 32.2745 N 77.3167 E · Hampta Pass 32.2697 N 77.3477 E · Shea Goru 32.2902 N 77.3609 E · Chhatru 32.3121 N 77.3726 E | derived | — |
| `app/icon.svg`, logo mark, arrows | Drawn by hand as inline SVG | — | Rohit Sharma | original |
| Bricolage Grotesque (variable) | Typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Bricolage+Grotesque | Mathieu Triay | SIL Open Font Licence 1.1 |
| `public/og.jpg` | Share image, screenshot of `/og/` | `scripts/og.mjs` | Rohit Sharma | original |

Notes: no political or administrative boundary is drawn on any map. Day distances and hours in the copy are
the usual published trail figures; the live altitude on the profile is read from the elevation model.
