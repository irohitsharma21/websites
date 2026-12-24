# Assets — accountants

No photographs or third-party pictures are used on this site. Two objects are rendered; everything else visible is type and CSS/SVG drawn for it.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| IBM Plex Sans (variable with width axis, latin + latin-ext) | Typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/IBM+Plex+Sans | IBM Corp. (Bold Monday, Mike Abbink) | SIL Open Font License 1.1 |
| `assets-src/img/stamp-red.png`, `stamp-green.png` → `public/img/stamp-*.avif/webp` | The two partners' rubber stamps, cut out, in the home section “Two partners” | Modelled and rendered in Blender, `blender/stamp.py` (`--which red`, `--which green`) | Site builder | Original |
| `app/icon.svg` | Favicon: ledger rules with a red margin line | Drawn for this site | Site builder | Original |
| `public/og.jpg` | Share image, screenshot of this site's own `/og/` route | `node scripts/og.mjs accountants` | Site builder | Original |
| Inline SVG and CSS drawings (ledger sheets, pen, stamp, month dial, charts, arrow, link, print and calendar icons) | Made in `components/` | Drawn for this site | Site builder | Original |

Content notes: due dates in `lib/calendar.ts` and GST slabs in `components/calc/GstCalc.tsx` are the usual statutory positions as understood on 25 Dec 2026 and are labelled as such on the pages. The firm, its partners, fees and phone number are fictional.
