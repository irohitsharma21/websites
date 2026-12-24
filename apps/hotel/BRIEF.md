# Aath Pehar — design brief (hotel, cinematic)

**Idea.** "Aath pehar" = the eight watches of a day. The home page IS one day at the resort: a single
north-facing valley view (Kumaon ridgelines falling away to the snow line) stays fixed while scroll moves the
clock from 6 am to 3 am. Eight stills from one camera, blended by scroll; a clock scrubs in tabular figures;
at each pehar one short note says what a guest is doing. After the night the page "wakes up" into plain,
fast sections (rooms, food, getting here) and the booking.

**Picture source.** No photographs. The valley is rendered by our own fragment-shader renderer
(`tools/valley.frag` + `tools/render-valley.mjs`, headless Chrome on the GPU, 2x supersampled): sky gradient
and sun/moon glow per hour, cirrus, ridged snow range lit from the sun's side, six ridge layers with
atmospheric perspective and valley mist, village lights, deodar and terrace wall in a soft-focus foreground,
a lantern. Blender was queued by ~20 builders at build time; the shader route gives pixel-identical cameras
for all eight hours and a portrait AND a landscape composition. Eight stills × two aspects, WebP.
Room cards use crops of the same view ("what this room looks at"), never fake interior photos.

**Colour.** Scene ink/accent are sampled per still and interpolate with the hour (dark ink by day, pale ink
by night). Solid sections: mist `#E9EEF0`, mist-2 `#DCE4E7`, ink `#14232B`, ember `#B8431A` (state/links on
light), sun `#F2B24A` (on dark), night `#0E1726`. No cream, no glass, no gradients-on-dark panels.

**Type.** Marcellus 400 (display: clamp(34px, 6.2vw, 88px), tracking −0.01em, lh 1.02) and Figtree
400/500/600 (text 16–18px, lh 1.55; figures tabular). No uppercase micro-labels, no numbered labels.

**First screen, 390 px.** Portrait dawn still full-bleed. Sky takes the top half: wordmark + "Book" top row,
then the line "One valley, eight watches of the day." and two sentences. Snow line at ~52% height, ridges
below, deodar/terrace foot. Bottom edge: the scrubbing clock ("6:00 am"), pehar name, eight ticks.
**1440 px.** Landscape still; text column 520 px on the left in the sky, 16vh from top; pehar rail down the
right edge (eight rows: time + name, current one marked, click travels there); clock bottom-left.

**Motion.** Scroll is the timeline (Lenis on pointer devices; native on touch). WebGL blends neighbouring
stills (linear-light mix), adds drifting valley mist, star twinkle and film grain, with a slow 4% push-in.
Captions hand over by position (rise 14 px + fade, hidden at 0). CSS cross-fade stack for no-WebGL, low
quality and reduced motion. One easing: cubic-bezier(.2,.8,.2,1).

**Working feature.** `/book/`: four room types, accessible date-range grid (arrow keys, sold-out nights),
guests, meal plan, weekday/weekend/season rates per night, GST line with assumption, total, demo
confirmation. Query string carries room/dates/guests. **Assistant** (lazy, on-device): tariffs, reach,
food, walks, weather by month, pets/children, cancellation; starts a booking with dates carried over.

**Different from neighbours.** travel = real-time terrain flight, orange/glacier; realestate = dusk tower
with drawing lens. This one is a still, slow, time-lapse landscape with serif titling and a clock; nothing
turns or flies; the palette is whatever the sky is.
