# Assets — industrial

No photographs, downloaded 3D models, textures or HDRIs are used on this site. Everything pictured is made in code or modelled for the site.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `lib/valveScene.ts` | Real-time 3D model of the VG-150-CS gate valve: lathe/box primitives, PBR materials, a procedural noise bump for the cast surface, and a studio environment (dark room with soft boxes) built in code and baked with three.js PMREM, in place of an HDRI file | Made for this site | Rohit Sharma (concept build) | Own work |
| `public/valve-poster.webp` | Still of the same scene with a transparent background (900×1800), rendered by `tools/poster.mjs` from the live canvas | Made for this site | Rohit Sharma (concept build) | Own work |
| `assets-src/img/crate-case.png`, `crate-lid.png`, `crate-close.png` → `public/img/crate-*.avif/webp` | The valve in its plywood export case, the stencilled lid as its own layer, and a closer view. Same dimensions as the 3D valve; wood, metal and paint are procedural | Modelled and rendered in Blender, `blender/crate.py` | Rohit Sharma (concept build) | Own work |
| `components/ValveDrawing.tsx` | Seven sectional/outline valve drawings (gate, globe, swing check, lift check, ball, butterfly, Y-strainer) with end-connection variants, dimension letters and part balloons, as inline SVG | Made for this site | Rohit Sharma (concept build) | Own work |
| `components/TestGauge.tsx` | Pressure gauge dial, inline SVG | Made for this site | Rohit Sharma (concept build) | Own work |
| `components/Header.tsx` (`Mark`), `app/icon.svg` | Wordmark symbol: the gate-valve symbol from piping diagrams | Made for this site | Rohit Sharma (concept build) | Own work |
| `public/og.jpg` | Share image, screenshot of the site's own `/og/` route | Made for this site | Rohit Sharma (concept build) | Own work |
| three.js (runtime library) | WebGL renderer | https://threejs.org | three.js authors | MIT |
| Barlow, Barlow Condensed | Typefaces, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Barlow | Jeremy Tribby | SIL Open Font License 1.1 |

Product data (model numbers, dimensions, weights, lead times) is invented for a fictional company. Standards are
named only as "made to" / "tested to"; no certification marks, licence numbers, customers or export figures appear.
