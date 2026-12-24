# Assets — jewellery (Ratti & Tola)

No photographs are used. Every picture on the site is captured from the site's own three.js scene.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/env/studio-384.hdr` | Studio lighting environment, downsampled from the 1k HDR to 384×192 with `tools/hdr.mjs` | https://polyhaven.com/a/studio_small_03 | Sergej Majboroda (Poly Haven) | CC0 |
| `assets-src/hdri/studio_small_03.hdr`, `studio_small_09.hdr` | Originals (09 was tried and not used) | https://polyhaven.com/a/studio_small_03 , https://polyhaven.com/a/studio_small_09 | Sergej Majboroda (Poly Haven) | CC0 |
| `assets-src/img/ring/hero.png` → `public/img/ring/hero-*.avif/webp` | Cut-out (transparent) poster of the ring for the first screen: shown before the 3D arrives and for visitors who get stills |
| `assets-src/img/ring/poster.png` → `public/img/ring/poster-*.avif/webp` | Cut-out poster frame of the ring for the configurator stage on `/make/` (first paint, fallback) | Captured from `/capture/` by `tools/capture.mjs` (real Chrome, Metal GPU) | Own work | Own work |
| `public/seq/ring-00…35.webp` | 36-frame turntable for low-quality, no-WebGL and reduced-motion visitors | Same capture script | Own work | Own work |
| `public/seq/pose-stone.webp`, `pose-claws.webp`, `pose-inside.webp` | Stills of the three story poses for the same visitors | Same capture script | Own work | Own work |
| `public/seq/s-gallery.webp`, `s-diamond/ruby/emerald/sapphire.webp`, `s-y22/r18/pt.webp` | Cut-out stills of the home scenes (setting, four stones, three metals) for the stills version of the home page | Same capture script | Own work | Own work |
| `public/seq/og.webp`, `public/og.jpg` | Ring for the share image; share image from `/og/` via `scripts/og.mjs` | Same capture script | Own work | Own work |
| `app/icon.svg` | Favicon: ring and stone | Drawn by hand | Own work | Own work |
| Ring geometry and gem shader | Band, claws and the 73-plane round brilliant are generated in `lib/ring/gem.ts` and `lib/ring/scene.ts` | Code | Own work | Own work |
| Fonts: Bodoni Moda, Jost | Self-hosted at build time by `next/font/google` | Google Fonts | Indestructible Type (Bodoni Moda); Owen Earl / Indestructible Type (Jost) | SIL Open Font Licence 1.1 |
