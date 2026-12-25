# Girari Garage — design brief (cinematic, second pass: a poster that moves)

**Idea.** A garage that shows its prices the way a mechanic shows a fault: by taking the thing apart in front
of you. The first screen is a poster: a workshop-red wall, GIRARI across the full width, and one wheel corner
standing in front of the letters. Scroll and it comes apart along the axle; every part lands with its name and
its price in big numerals while a running total counts up. Line: "Every part has a price."

**Colours.** Workshop red `#D9231A` (the wall: hero, the day, 404, page tops), ink `#15181A` (the floor: price
list, detailing, estimate and booking panels, header), workshop yellow `#FFD21F` (the one hot accent: caliper
and spring in the render, prices, selected state, the torque interlude and the address screen), white for type,
paper `#F6F7F6` for cards that carry small text. No greys as backgrounds. Hazard stripe (yellow/ink) only on
the edge of the things that carry the estimate.

**Type.** Saira Extra Condensed 800 for everything large, upper-case, line-height .8–.86. GIRARI is fitted to
the full width of the screen by script (about 44vw tall letters on a phone). Section heads
`clamp(4.4rem, 19vw, 13rem)`, prices on parts `clamp(1.9rem, 7vw, 3.4rem)`, running total
`clamp(2.6rem, 11vw, 6.5rem)`. Saira 400–600 for the little text there is. Tabular figures.

**First screen, 390 px.** Ink header. GIRARI / GARAGE in two full-width white lines at the top. The wheel
corner is drawn at 150% of the screen width, standing on the bottom of the screen, its strut and tyre in front
of the letters, with a soft floor shadow. "Every part has a price." in yellow hard left, a scroll cue, and a
full-width ink bar at the bottom: Build an estimate. **1440 px.** GIRARI alone runs the full width behind; the
corner fills the right 57% at full height and covers the last letters; claim, one line of copy and the button
sit bottom left. Nothing is centred.

**It moves at once.** Letters rise out of a mask one by one, the corner arrives, then breathes: while the page
rests the first six frames of the exploded view play out and back, so the tyre eases a few centimetres off the
hub and closes again. The corner leans a little towards the pointer.

**Signature moment.** Blender/Cycles render of a wheel corner modelled for this site (treaded tyre, twin-spoke
alloy with no badge, ventilated disc, yellow caliper, hub, knuckle, coilover strut with a yellow spring, lower
arm), one camera, 32 frames, transparent film + shadow catcher. Pinned for 780vh: the scroll scrubs the frames
(canvas, cross-blended), the camera pulls back as parts leave, and each part's screen position per frame comes
from `content/corner.json`, so the dots, names and prices ride on the parts. The page then walks the eight
parts: the active one shows name and price beside it, finished ones turn yellow, "This corner, so far" counts
up. The panel holds the jobs for the chosen car size; a tap adds one to the estimate. Last beat: the corner closes, and only when
the tyre is home does the title say BACK TOGETHER. On the phone and tablet layout that close is also a push-in: the
last part's card fades with the labels, the corner is drawn larger over the last nine frames with the rail riding
down under it, and BACK TOGETHER arrives sitting on the estimate bar (on a short landscape screen the corner is drawn
smaller instead, so the words clear the bar). The desktop layout keeps its side-by-side last screen. A phone held sideways
(under 1000 wide and 500 high) uses the side-by-side layout too: words left, corner right.

**Then one idea per section.** Price list: eight block-colour cards on ink, each with its part cut out and
tilted, name and price huge (a rail you swipe on a phone, a grid on desktop). Torque: a yellow screen, TORQUED
BY HAND running behind, the wheel rolls in square-on with its turn tied to the distance it travels, stops, and
the five nuts light in star order while the count goes 0/5 to 5/5. Detailing: one render, dusty and clean,
with a wipe you drag (it makes one pass by itself the first time). The day: a pinned red wall where the time
fills the screen in yellow and the thing that happens then stands in front of it: the wheel arrives, it comes
apart, a slip is ticked line by line, a carton of rusty old parts is set down, the key swings on its ring.
Five stops along the bottom do the same by tap or keyboard. Sector 63: yellow, the name at 23vw, a tyre rolling in, the facts, two weighty buttons.

**Working feature.** Estimate builder (`/estimate/`): car size, jobs grouped by part, itemised parts + labour
+ 18% GST, bay time, pick-up and drop. Slot booking (`/book/`): 10 days, hourly slots with bays free, drive-in
or pick-up, validated demo form, success and error states. Both are ink panels under a red title band with a
part beside the title. The estimate lives in localStorage and is shared by the scene, the price list, the
header, the estimate page and the booking page.

**Pages.** `/`, `/estimate/`, `/book/`, 404, `/og/`.

**Pictures.** All from one Blender scene (`blender/corner.py`) lit with the Poly Haven "Studio Small 09" HDRI
(CC0): the 32-frame sequence, the eight parts alone, the wheel square-on, and one close still used twice for
the wipe (the "before" is the same render dulled and browned in `blender/frames.mjs`), and the box and key of the day. No photographs, no
brand marks.

**Reduced motion.** No entrances, no breathing, no pointer lean; the scene snaps between two stills (assembled
/ apart): the first screen holds whole, then cuts straight to the corner apart with the first part's panel, and the
eight parts share the scroll evenly; on the phone and tablet layout the last screen ("Back together") keeps its panel
only as tall as its words and draws the assembled corner larger in the room above it; the wheel in the interlude stands still with all five nuts marked; the wipe does not move by itself; the five moments of the day stand one under the other.

**Different from its neighbours.** The only site that is a red wall with black rubber and one yellow. Type is
extra-condensed and enormous. The interaction is a scrubbed exploded view with prices riding on the parts.
