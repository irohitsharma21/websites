# Assets — lawfirm

No photographs, stock illustrations, downloaded 3D models, HDRI files or third-party icons are used on this site.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `app/fonts/Newsreader-Roman-opsz.woff2` | Newsreader roman, weight 400, optical-size axis 6–72, Latin + ₹ subset (59 KB) | https://github.com/google/fonts/tree/main/ofl/newsreader (`Newsreader[opsz,wght].ttf`), subset with `tools/subset-fonts.sh` | The Newsreader Project Authors (Production Type) | SIL Open Font License 1.1 (`app/fonts/OFL.txt`) |
| `app/fonts/Newsreader-Italic-opsz.woff2` | Newsreader italic, weight 400, optical-size axis 6–72, same subset (65 KB) | as above (`Newsreader-Italic[opsz,wght].ttf`) | The Newsreader Project Authors (Production Type) | SIL Open Font License 1.1 |
| `components/deskScene.ts` | The poster's still life (case files, red tape, wax seal, brass seal, pen, sheet), modelled and lit in three.js; reflections from three's procedural `RoomEnvironment` | Made for this site | Rohit Sharma (three.js is MIT) | Own work |
| `public/img/desk-wide.webp`, `public/img/desk-tall.webp` | Stills of that scene (4:3 and 1:1, transparent, 25 KB and 20 KB), shown before the scene starts and under reduced motion | Photographed from the scene by `shots.script.mjs`, encoded with ffmpeg (libwebp) | Rohit Sharma | Own work |
| `public/img/still/*` (sources in `assets-src/img/still/`, git-ignored) | Thirteen pictures: seven briefs each with the thing its matter turns on, the seven together, the shelf, the clerk's diary and bell, the appointment diary, the notice, and the chamber door. Modelled, lit and rendered in Blender by `blender/desk.py`; lettering in the site's own Newsreader; nothing downloaded | Made for this site | Rohit Sharma | Own work |
| `app/icon.svg` | Favicon: an italic ampersand on burgundy | Made for this site (system serif, no font embedded) | Rohit Sharma | Own work |
| `public/og.jpg` | Share image, 1200 × 630: the name on oxblood with the still | Screenshot of `/og/` by `scripts/og.mjs` | Rohit Sharma | Own work |

Notes

- The fonts are loaded with `next/font/local` rather than `next/font/google` so that one file carries the rupee sign
  and the whole optical-size axis at a single weight. Originals are kept in `assets-src/fonts/` (git-ignored).
- Newsreader, as published, has no drawn small capitals and no old-style figures. The small capitals on this site are
  capitals from the six-point optical master set at about three-quarter size and letterspaced; figures are lining.
