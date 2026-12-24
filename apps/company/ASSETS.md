# Assets — company

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `lib/nightmap.ts`, `components/NightHero.tsx`, `components/JourneyScene.tsx` (canvas) | The network of light: 24 cities, 27 lanes, moving consignments | Drawn in code from `content/network.ts`. City coordinates are the public latitude and longitude of each city centre; road distances are rounded highway distances. No boundary lines. | Rohit Sharma (concept build) | Own work |
| `components/NetworkMap.tsx` (SVG) | Lane planner map on `/network/` | Same data | Rohit Sharma | Own work |
| `public/media/road.mp4` `.webm` `.jpg` `.avif` | Road freight panel: traffic on a wide road at night, 7 s loop | https://www.pexels.com/video/cars-on-the-highway-at-night-7628845/ (a distant lit sign was removed) | ArtHouse Studio | Pexels Licence (free to use) |
| `public/media/warehouse.mp4` `.webm` `.jpg` `.avif` | Warehousing panel: aisle between tall pallet racking, 7 s loop | https://www.pexels.com/video/inside-view-of-the-warehouse-20591257/ | SHUBHAM MALAV | Pexels Licence (free to use) |
| `public/media/cold.mp4` `.webm` `.jpg` `.avif` | Cold chain panel: cold vapour on black, 7 s loop | https://www.pexels.com/video/white-soft-liquid-nitrogen-steam-9694233/ | cottonbro studio | Pexels Licence (free to use) |
| `public/media/lastmile.mp4` `.webm` `.jpg` `.avif` | Last mile panel: open delivery van loaded with parcels, 6 s loop | https://www.pexels.com/video/delivery-truck-full-of-boxes-6169121/ | Tima Miroshnichenko | Pexels Licence (free to use) |
| `public/truck/*` | The truck in the closing section, side view, and one wheel centre that turns | Modelled and rendered in Blender: `blender/truck.py`, then `blender/pieces.mjs` | Rohit Sharma (concept build) | Own work |
| `app/icon.svg`, `app/apple-icon.png`, `components/Mark.tsx` | Uttarpath mark: a lane through three points | Drawn for this site | Rohit Sharma | Own work |
| `public/og.jpg` | Share image, 1200x630 | Screenshot of this site's own `/og/` route (`scripts/og.mjs`) | Rohit Sharma | Own work |
| Red Hat Display, Red Hat Text | Typefaces, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Red+Hat+Display · https://fonts.google.com/specimen/Red+Hat+Text | Red Hat, MCKL | SIL Open Font License 1.1 |

All four clips were scaled to 1280x720, cut to one steady segment, darkened and given the same slight green
grade with ffmpeg, and stripped of audio. Originals are in `assets-src/video/` (not published).

The clips are painted onto a canvas from a video element that is never in the page (`LoopVideo` in
`components/Bits.tsx`): a visible 24 fps video made Chrome drop the whole page to 30 frames a second.
