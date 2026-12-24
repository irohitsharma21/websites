# Assets — clinic

No photographs, stock pictures, downloaded 3D models, HDRIs or third-party icons are used on this site.
Doctors are shown as initials only. Everything visual is made in code for this site.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `components/Icons.tsx` | Clinic mark (coral dot held in a navy cup), ten problem icons, interface icons | Drawn by hand as inline SVG for this site | Rohit Sharma (concept build) | Own work |
| `public/img/obj/*` (sources in `assets-src/img/obj/`, git-ignored) | Thirteen cut-out pictures: one object for each department, the seven in a row, the clock, the test tubes, the coins and bill, the calendar and token, and the model of the clinic's street. Modelled, lit and rendered in Blender by `blender/objects.py`; nothing downloaded | Made in code for this site | Rohit Sharma (concept build) | Own work |
| `app/icon.svg` | Favicon: the clinic mark | Drawn for this site | Rohit Sharma (concept build) | Own work |
| `public/og.jpg` | Share image, photographed from the site's own `/og/` route by `scripts/og.mjs` | Generated from this site's code | Rohit Sharma (concept build) | Own work |
| Figtree (variable) | Latin typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Figtree | Erik Kennedy | SIL Open Font License 1.1 |
| Noto Sans Devanagari (variable) | Hindi typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/noto/specimen/Noto+Sans+Devanagari | Google (Noto project) | SIL Open Font License 1.1 |
| `components/scene.ts` | The poster's still life (cup of chai, token slip, stethoscope): geometry, materials and canvas textures written for this site; lit with three.js's built-in procedural `RoomEnvironment` (no image file) | Made in code for this site | Rohit Sharma (concept build) | Own work |
| `public/still.avif`, `public/still.webp` | Cut-out still of that same scene, captured from the site's own canvas, shown before the live scene starts | Generated from this site's code | Rohit Sharma (concept build) | Own work |
| `components/RouteWalk.tsx` | Drawing of the way from the metro to the clinic (not to scale) | Drawn by hand as inline SVG for this site | Rohit Sharma (concept build) | Own work |
| three.js 0.188 | 3D library | https://threejs.org | three.js authors | MIT |
