# Surmai by Dehleez Estates — design brief

Luxury residential tower, Sector 65, Golf Course Extension Road, Gurugram. Cinematic tier. Fictional.

## The idea

"Surmai" is the kohl-blue of the sky just after sunset. The site is one photograph of the tower at that hour,
and the architect's drawing that lies exactly underneath it. You look at the photograph; wherever your cursor
or finger goes, a lens shows how the building is made. Scroll, and the same building comes apart along its
core into bands of floors; pick a floor and its plan opens. Everything after that (plans, finder, map) is drawn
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

- 390 px: the portrait render fills the screen (100svh). Sky takes the top third: "Surmai" and one sentence
  ("Eighty-nine homes, three to a floor, on Golf Course Extension Road") sit there, left-aligned. The tower
  stands in the lower two-thirds. The lens drifts slowly over it by itself until the visitor touches it.
  One line of instruction and a "Whole drawing" switch at the bottom-left; "Book a visit" in the top bar.
- 1440 px: the landscape render. Tower right of centre, name and sentence on the calm sky at the left,
  price-and-possession facts in a single line beneath. Lens follows the cursor from the first move.
No centred hero, no pair of pill buttons, no text over the building.

## Signature moment

1. **Lens.** Photograph and drawing are made from one Blender scene and one camera, so they align to the pixel.
   The photograph is a Cycles render (Poly Haven dusk HDRI, lit flats, real glass reflections, haze). The
   drawing is projected from the same geometry with the same camera matrix: every structural edge is
   ray-cast against the model to sort visible from hidden lines, then drawn as white and pale linework on
   Prussian blue with grid bubbles, level markers and dimension strings. A WebGL shader reveals the drawing
   inside a soft-edged lens with a fine rim; without WebGL or on weak devices a CSS mask does the same.
   Touch: a horizontal drag or a tap moves the lens; vertical swipes scroll the page (`touch-action: pan-y`).
   "Whole drawing" opens the lens to the full sheet (keyboard and screen-reader route to the same content).
2. **Floors separate.** The first screen is pinned. As you scroll, a pre-rendered sequence from the same
   camera is scrubbed on a canvas: the top band lifts first, then each band below, sliding along the
   concrete core. Band names and price ranges appear beside the tower as each one frees itself.
3. **Pick a floor.** At the end the frame sharpens to a still. Per-floor outlines exported from Blender
   (screen-space polygons) make each floor hoverable, tappable and focusable (arrow keys walk the floors).
   Selecting one opens its plan: the floor plate with its three homes, what is available, and prices.
Reduced motion: no pinning, no drift, no scrubbing; the assembled and separated stills are shown one after the
other with the same floor picker. Low quality: CSS lens, shorter and smaller sequence.

## Motion

One curve everywhere: `cubic-bezier(.2, .8, .2, 1)`. 180–320 ms for colour and border, 450–700 ms for
movement. Lens position is damped (critically, ~120 ms), radius eases. Scroll scenes are tied to position and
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

- Tower photograph, drawing, separation sequence: Blender (`blender/`), geometry shared with the site through
  `content/geometry.json`. Sky and light: Poly Haven `qwantani_dusk_2_puresky` (CC0).
- Plans, floor plate, building section, location drawing, icons: SVG drawn in code from the same geometry.
- No photographs of people, no stock pictures.

## Different from its neighbours

Garage explodes an object too, but in bright daylight on concrete with condensed red type; here it is dusk,
Prussian blue and a wide grotesque, and the idea is seeing through, not taking apart. Hotel also uses a sky,
but as time passing; here the sky is one fixed minute. No other sample uses a drawing layer, a lens, or
blueprint linework as its interface language.

## Facts (single source: `content/`)

89 homes on 31 floors (levels 2–32), three to a floor: two 3 BHK (2,320 sq ft carpet, north-east and
south-east) and one 4 BHK (3,460 sq ft, west, three sides open); two full-floor sky residences (7,900 sq ft)
on levels 31–32. Floor-to-floor 3.3 m, plate 40 × 25 m, height 120.8 m. Prices about ₹7.9 Cr to ₹36 Cr.
Possession December 2029. RERA: "RERA no. shown here on a real project".
