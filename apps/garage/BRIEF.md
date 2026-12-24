# Girari Garage — design brief (cinematic)

**Idea.** A garage that shows its prices the way a mechanic shows a fault: by taking the thing apart on the
floor in front of you. The whole home page is one wheel corner standing on a bright concrete floor. Scroll and
it comes apart along the axle; every part is a job with a price for your size of car. Headline: "Every part
has a price."

**Colours.** Concrete `#C9CCCB` (page = workshop floor), pale slab `#E4E6E5`, paper `#F6F7F6`, ink `#15181A`,
grey text `#454B4E`, Girari red `#E1251B` (state, price, one button), deep red `#B5170F` for small text on
concrete. Hazard stripe (red/ink 45°) is kept as a thin edge on the things that carry the estimate (its bar, its summary), one rule above the
address and the 404. Never as a background.

**Type.** Saira Extra Condensed 800/600 for display, upper-case, line-height .84: h1 `clamp(4.6rem, 19.5vw,
15rem)`, part names `clamp(3.4rem, 9vw, 8.5rem)`, section heads `clamp(2.8rem, 7vw, 6rem)`. Saira 400/500/600
for text (16–18 px, 1.5), tabular figures for every price. No small caps labels above headings.

**First screen, 390 px.** Header 56 px (wordmark with a cog, "Estimate" button). Headline in two lines hard
left, two lines of copy, then the assembled wheel (the render, alpha, real shadow on the page floor) filling
the width and sitting on the bottom half; one red block button and a "scroll: take it apart" cue.
**1440 px.** Headline spans the left seven columns at ~15 rem, the wheel is a 100vh-tall square on the right
and overlaps the last letters; copy and button under the headline, left. Nothing is centred.

**Signature moment.** Blender/Cycles render of a wheel corner modelled for this site (treaded tyre, twin-spoke
alloy with no badge, ventilated disc, red caliper, hub and bearing, knuckle, coilover strut, lower arm), one
camera, 32 frames, transparent film + shadow catcher so the shadows fall on the page itself. The scroll scrubs
the frames exactly (canvas, cross-blended between frames). The camera pulls back as the parts leave. Each
part's screen position per frame is exported to `content/corner.json`, so the hotspots ride on the parts.
Scroll on and the page walks the eight parts: name, what goes wrong, the jobs and their prices for the chosen
car size, add to estimate. Tapping a hotspot or the tick rail jumps to that part. Last beat: it goes back
together ("torqued, test-driven, washed") and hands over to detailing.

**Motion.** Scroll is the timeline in the scene; the panel swaps with a short clip-wipe (not a fade-up);
price digits tick when the car size changes; rows press in on add. Lenis on desktop only. Reduced motion:
two stills (assembled / apart) cross-fade, panel changes instantly.

**Working feature.** Estimate builder (`/estimate/`): car size, jobs grouped by part, itemised parts + labour
+ 18% GST, bay time, pick-up and drop. Slot booking (`/book/`): 10 days, hourly slots with bays free, drive-in
or pick-up, validated demo form, success and error states. The estimate lives in localStorage and is shared
by the scene, the header, the estimate page and the booking page.

**Pages.** `/`, `/estimate/`, `/book/`, 404, `/og/`.

**Pictures.** All from one Blender scene (`blender/corner.py`) lit with the Poly Haven "Studio Small 09" HDRI
(CC0): the 32-frame sequence, and one close still of the wheel back together for the detailing section. The
floor shadow in every frame is cleaned in `blender/frames.mjs` so the picture has no visible rectangle on the
page. No photographs, no brand marks.

**Different from its neighbours.** The only light industrial site: grey floor, black rubber, one red. Type is
extra-condensed and enormous where realestate is wide, jewellery is a didone, travel is a soft grotesque. The
interaction is a scrubbed exploded view with tracked hotspots, not a lens, a turntable or a day-to-night fade.
