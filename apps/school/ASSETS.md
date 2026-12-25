# Assets — school

No photographs and no third-party artwork are used on this site. Every picture is our own: a model of the school built in
code (Python for Blender, in `blender/`) and rendered in layers from fixed cameras. The children are small clay-like figures
and are not based on anybody.

| File | What | Source | Author | Licence |
|---|---|---|---|---|
| `public/img/hero/*` | Home poster on a school morning, in layers: houses and trees behind, the school with its lawn and road, the bus, the trees and children in front, marigolds near the lens. `l-` is the wide framing, `p-` the tall one | `blender/campus.py`, joined and graded by `blender/finish.mjs` | Rohit Sharma (concept build) | Own work |
| `public/img/yard/*` | The school from its lawn in four lights (morning, noon, late afternoon, night) for the scrolling school day | `blender/campus.py`, `blender/finish.mjs` | Rohit Sharma | Own work |
| `public/img/night/*` | The poster's view at night, windows dark and windows lit | `blender/campus.py`, `blender/finish.mjs` | Rohit Sharma | Own work |
| `public/img/head/*` | The campus by day and by night, cut close, for page heads and the 404 page | `blender/campus.py`, `blender/finish.mjs` | Rohit Sharma | Own work |
| `public/img/cards/*` | Brass bell, coins for three terms, admission form, model of the bus zones, desk lamp | `blender/props.py`, `blender/finish.mjs` | Rohit Sharma | Own work |
| `public/img/bits/*` | Clouds, paper kite, three loose sheesham leaflets | `blender/props.py`, `blender/finish.mjs` | Rohit Sharma | Own work |
| `components/Sprig.tsx` (`Leaflet`, `Mark`), `app/icon.svg` | Single leaflet and the school mark (leaflet on a navy tile) | Drawn for this site in code | Rohit Sharma | Own work |
| `components/CoinStacks.tsx`, `components/PeriodCards.tsx` | Coins of the fee estimator and period cards of the timetable (CSS shapes) | Made for this site in code | Rohit Sharma | Own work |
| `public/og.jpg` | Share image, a screenshot of this site's own `/og/` route (`node scripts/og.mjs school`) | Generated from this site | Rohit Sharma | Own work |
| Parkinsans (variable, latin); `blender/Parkinsans-ExtraBold.ttf` is its 800 weight, used for the lettering in the renders | Typeface, self-hosted at build time by `next/font/google` | https://fonts.google.com/specimen/Parkinsans | Red Stone | SIL Open Font Licence 1.1 |

Facts on the site (fees, dates, timings, seats, bus zones) are invented for a fictional school. Locality names in the
bus zones are real areas of Meerut used only as geography.

## Making the pictures again

```bash
node scripts/blender.mjs apps/school/blender/campus.py -- --jobs hero-l:morning:mid,hero-l:morning:trees   # camera:light:layer
node scripts/blender.mjs apps/school/blender/props.py -- --jobs bell,coins,form,zones,lamp,cloud:1,cloud:2,kite,leaf:0,leaf:1,leaf:2
node apps/school/blender/finish.mjs
node scripts/img.mjs school --widths 480,768,900,1080,1440,1920,2400 --avif 52
```
Cameras: `hero-l`, `hero-p`, `yard-l`, `yard-p`. Lights: `morning`, `noon`, `gold`, `night`, `nightoff`. Layers: `back`, `mid`, `bus`,
`trees`, `near`, `all`.
