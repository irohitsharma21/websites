# Assets — hotel

No photographs, no third-party images, fonts self-hosted by `next/font`.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/valley/l-{0..7}-{640,1280,1920}.webp` | The valley at each of the eight pehars, landscape 16:10, one camera | Rendered by `tools/render-valley.mjs` from `tools/valley.frag` (our own fragment shader; headless Chrome on the GPU, 2x supersampled) | Built for this site | Original work |
| `public/valley/p-{0..7}-{720,1080}.webp` | The same eight views composed for portrait 9:16 | Same renderer, portrait parameters | Built for this site | Original work |
| `public/valley/s{l,p}-{0..7}-*.webp`, `g{l,p}-{0..7}-*.webp` | The same sixteen views split in two: the sky alone, and the land cut out with alpha, so type can stand between them | Same renderer, `--layers` | Built for this site | Original work |
| `assets-src/valley/*.png` | Lossless masters of the sixteen stills (git-ignored) | Same renderer | Built for this site | Original work |
| `public/og.jpg` | Share image, 1200×630 | Screenshot of `/og/` (dawn sky, the name, the land in front) | Built for this site | Original work |
| `app/icon.svg` | Favicon: a dial of eight watches, one lit | Drawn by hand as SVG | Built for this site | Original work |
| Marcellus, Figtree | Typefaces | Google Fonts via `next/font/google` (self-hosted at build) | Astigmatic; Erik Kennedy | SIL Open Font Licence 1.1 |
