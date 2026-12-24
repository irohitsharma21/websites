# Surmai by Dehleez Estates — design brief

Luxury residential tower, Sector 65, Golf Course Extension Road, Gurugram. Cinematic tier. Fictional.

## The idea

"Surmai" is the kohl-blue of the sky just after sunset. The site is one photograph of the tower at that hour,
and the architect's drawing of the same building. Scroll, and the building comes apart along its core into
bands of floors; pick a floor and its plan opens. Everything after that (plans, finder, map) is drawn
in the same drawing language, so the visitor never leaves the building.

Buyers at this price want to know three things fast: what the tower is, which homes are left, what they cost.
The first screen says the first in one sentence; the finder answers the other two with every flat listed.

## Colours

| Token | Hex | Use |
|---|---|---|
| prussian | `#0B2A4A` | drawing ground; ink on paper |
| prussian-deep | `#071D35` | footer, dialogs on blue |
| paper | `#EEF2F5` | light sections (cool drafting film, not cream) |
| paper-shade | `#E0E7ED` | table stripes, plan fills |
| line | `#CFE0EE` | linework and text on blue |
| lamp | `#F7B968` | a lit window: the only accent. Available homes, the primary action |
| dusk | sampled from the render | hero only |

Text tones are one colour at 100 / 72 / 52 % opacity. Two rule strengths: 14 % and 32 %. Availability is shown
as windows: lit (available), half-lit outline (on hold), dark (sold) — always with the word next to it.

## Type

Archivo variable (one file, width + weight axes), self-hosted with `next/font`.
- Display: width 125 (Expanded), weight 700, −0.02 em. "Surmai" on the first screen `clamp(3.5rem, 13vw, 11rem)`.
- Headings: width 112, weight 600, `clamp(1.75rem, 3.6vw, 3.25rem)`, line-height 1.04, balanced.
- Text: width 100, weight 400, 17 px / 1.55, measure ≤ 62 ch.
- Figures and drawing lettering: width 78, weight 500, tabular figures (prices, areas, levels, dimensions).
No italics, no all-caps eyebrow labels above headings. Uppercase only inside drawings, as drafting lettering.

## First screen

The word SURMAI across the whole width, the lit tower standing in front of it, a real dusk sky behind. One
sentence ("Every lit window is a home you can still buy.") and one button. Windows come on in the first two
seconds, only for homes on sale; sold homes and homes on hold stay dark.

## Signature moment

1. **The tower comes apart.** One real-time model (`components/hero/tower.ts`, three.js) built from
   `content/geometry.json`. Glass has a furnished, lit room behind each pane and mirrors the same dusk sky.
   Scroll lifts the bands of floors along the concrete core; each band's name, levels, price range (homes on
   sale only) and count come in beside it.
2. **Pick a floor.** A level slider with minus and plus; the plan of that floor is drawn beside it and each
   home on it is a control that opens its sheet.
Without WebGL, on software rendering or with reduced motion: stills of the same model, unlit fading to lit,
and the bands as a plain list. No three.js is downloaded then.

## Motion

One curve everywhere: `cubic-bezier(.2, .8, .2, 1)`. 180–320 ms for colour and border, 450–700 ms for
movement. Scroll scenes are tied to position and
reverse exactly. Sections below do not share one fade-up: plans draw their lines, the availability stack
lights floor by floor, the map draws its route, tables do not animate at all.

## Working feature and pages

- `/` — tower experience → three kinds of home → the building level by level (amenities as a schedule keyed
  to the section drawing) → location drawing → visit enquiry.
- `/residences/` — the flat finder: every one of the 89 homes. Filter by floor band, type/size, facing and
  budget; the tower "stack" shows availability as lit windows and is itself a control. Selection and filters
  live in the URL (shareable). A flat opens its sheet: plan, areas, price build-up, "Ask about this home".
- `/plans/<type>/` — one page per plan (3 BHK, 4 BHK, sky residence) with room schedule and dimensions.
- `/visit/` — site-visit enquiry (demo), prefilled from `?flat=`. Also embedded at the end of the home page.
- 404, `/og/`.
- Assistant: automated, answers from the content files (homes, prices, possession, location, amenities,
  visits), can open the visit enquiry with the flat carried over, says when it does not know.

## Where every picture comes from

- Rooms, deck, pool, lobby, city: Blender (`blender/pictures.py`), using the real floor height, deck depth and
  glass lines. Tower from below, scale model and the stills: the site's own real-time tower.
- Plans, floor plate, building section, location drawing, icons: SVG drawn in code from the same geometry.
- No photographs of people, no stock pictures. The site says the pictures are computer renders.

## Different from its neighbours

Garage explodes an object too, but in bright daylight on concrete with condensed red type; here it is dusk,
Prussian blue and a wide grotesque, and the parts are floors with prices on them. Hotel also uses a sky,
but as time passing; here the sky is one fixed minute. No other sample uses blueprint linework as its interface language.

## Facts (single source: `content/`)

89 homes on 31 floors (levels 2–32), three to a floor: two 3 BHK (2,320 sq ft carpet, north-east and
south-east) and one 4 BHK (3,460 sq ft, west, three sides open); two full-floor sky residences (7,900 sq ft)
on levels 31–32. Floor-to-floor 3.3 m, plate 40 × 25 m, height 120.8 m. Prices about ₹7.9 Cr to ₹36 Cr.
Possession December 2029. RERA: "RERA no. shown here on a real project".
