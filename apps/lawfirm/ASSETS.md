# Assets — lawfirm

No photographs, illustrations or third-party icons are used on this site. It is typography only.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `app/fonts/Newsreader-Roman-opsz.woff2` | Newsreader roman, weight 400, optical-size axis 6–72, Latin + ₹ subset (59 KB) | https://github.com/google/fonts/tree/main/ofl/newsreader (`Newsreader[opsz,wght].ttf`), subset with `tools/subset-fonts.sh` | The Newsreader Project Authors (Production Type) | SIL Open Font License 1.1 (`app/fonts/OFL.txt`) |
| `app/fonts/Newsreader-Italic-opsz.woff2` | Newsreader italic, weight 400, optical-size axis 6–72, same subset (65 KB) | as above (`Newsreader-Italic[opsz,wght].ttf`) | The Newsreader Project Authors (Production Type) | SIL Open Font License 1.1 |
| `app/icon.svg` | Favicon: an italic ampersand on burgundy | Made for this site (system serif, no font embedded) | Rohit Sharma | Own work |
| `public/og.jpg` | Share image, 1200 × 630, typographic | Screenshot of `/og/` by `scripts/og.mjs` | Rohit Sharma | Own work |

Notes

- The fonts are loaded with `next/font/local` rather than `next/font/google` so that one file carries the rupee sign
  and the whole optical-size axis at a single weight. Originals are kept in `assets-src/fonts/` (git-ignored).
- Newsreader, as published, has no drawn small capitals and no old-style figures. The small capitals on this site are
  capitals from the six-point optical master set at about three-quarter size and letterspaced; figures are lining.
