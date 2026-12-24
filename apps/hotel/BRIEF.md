# Aath Pehar — design brief (hotel, cinematic)

**Idea.** "Aath pehar" = the eight watches of a day. The home page IS one day at the resort: a single
north-facing valley view (Kumaon ridgelines falling away to the snow line) stays fixed while scroll turns
the clock from 5:30 am to 4:30 am. The first screen is a poster that moves: the name AATH PEHAR stands
enormous in the dawn sky, BEHIND the snow range, so the peaks bite into the letters.

**Picture source.** Two kinds. The view is ours: the valley is rendered by our own fragment-shader renderer
(`tools/valley.frag` + `tools/render-valley.mjs`, headless Chrome on the GPU, 2x supersampled): sky gradient
and sun/moon glow per hour, cirrus, a ridged snow range lit from the sun's side, six ridge layers with
atmospheric perspective and valley mist, village lights, a conifer stand and a terrace lantern. One camera,
eight hours, two compositions (landscape and portrait). Each still is exported three ways: the full picture,
the sky alone, and the land cut out with alpha. Sky → type → land is what puts the lettering inside the view.
Blender was queued by ~20 builders at build time; the shader route gives pixel-identical cameras for all
eight hours. Everything a guest pays for is photographed: each room, its second picture, the table and the hills are
free-licence Pexels photographs (ASSETS.md), chosen for timber, stone, lamplight and fire, and graded by our own script to
the hour each room is shown at. The site says plainly that the hotel is fictional and the pictures are illustrative.

**Colour.** The page takes the colour of the hour. Scene ink is sampled per still (dark by day, pale by
night). After the day: a full field of dawn peach `#F3B79A`; each room on the colour of its hour (dusk indigo
`#33365F`, morning blue `#1E4E76`, dawn rose `#74394C`, evening `#111B36`); kitchen-garden green `#11382B`; last-light
ochre `#E2A04F` for the walks; night `#0E1726`. Sun `#F2B24A` is the one accent (prices, the road, buttons). The booking
form alone stays on mist `#E9EEF0` so a long form reads easily. No cream, no glass, no gradient panels.

**Type.** Marcellus 400 for everything large: the title at min(14.1vw, 34svh) on a desk and two lines at
27.4vw on a phone; hour numerals up to 60vw; section titles to 190px. Figtree 400/500/600 for text
(16–18px) and for prices, which are set as big tabular numerals (to 200px). No uppercase micro-labels,
no numbered labels.

**First screen, 390 px.** Portrait dawn, edge to edge. AATH over PEHAR, 91vw wide, baseline just above
the snow line so the taller peaks cut into PEHAR. Above it: one line, "One valley, eight watches of the
day.", and Book a stay. Bottom: the clock (5:30 am), eight stops, the lantern on the terrace wall.
**1440 px.** Landscape dawn; AATH PEHAR on one line across 86% of the width, behind the range; the line and
the two links top-left in the sky; clock bottom-left, the eight stops bottom-right.

**Motion.** In the first second: the valley breaks from pre-dawn into dawn, the name rises from behind the
range, mist drifts, grain runs, the sun glow breathes; the pointer shifts sky, type and land at three depths.
Scroll (pinned, Lenis on pointer devices) is the timeline: the name sinks behind the ridge, then each
pehar's hour stands in the sky as a numeral (6, 9, 12, 3 …) while its name and the one thing the resort does
then arrive; stills hold and cross-fade; the clock scrubs. Below: each room's light changes to its hour as the
picture crosses the screen (two grades of one frame) and its name slides across the edge of the picture; dish names run
past behind a turning thali; OUT OF THE GATE stands behind the pines; the road to Sitla draws itself as a climb.
All DOM and CSS, no WebGL at runtime. Reduced motion: the still poster, then the eight watches as a list.
One easing: cubic-bezier(.2,.8,.2,1).

**Rooms.** Four spreads, each laid out its own way, and four pages at `/rooms/<id>/`: the room edge to edge, the facts, a
second picture, tariffs by season, the next room. The room's picture follows the guest into the booking summary.

**Working feature.** `/book/`: four room types, accessible date-range grid (arrow keys, sold-out nights),
guests, meal plan, weekday/weekend/season rates per night, GST line with assumption, total, demo
confirmation. Query string carries room/dates/guests. The band above the form shows the valley at the hour
it is in Sitla right now. **Assistant** (lazy, on-device): tariffs, reach, food, walks, weather by month,
pets/children, cancellation; reads dates and guests and starts a booking with them carried over.

**Different from neighbours.** travel = real-time terrain flight, orange/glacier; realestate = dusk tower
with drawing lens. This one is a still, slow landscape that changes hour, with the lettering inside it;
nothing turns or flies; the palette is whatever the sky is.
