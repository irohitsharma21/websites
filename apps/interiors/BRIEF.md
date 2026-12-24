# Studio Kamra — design brief (interiors, cinematic)

**Idea.** "Kamra" is the Hindi/Urdu word for room, so the site is one room. A drawing room in Gomti Nagar, seen
from one fixed 24 mm camera. The visitor changes the wall finish, the floor, the sofa fabric and the hour, and
the picture changes the way the real room would: sun moves across the wall, lamps come on, the walnut floor
goes dark under the window. The page is set like a designer's finish schedule: the picture on one side, the
schedule of finishes on the other, each line with its rate.

**Colours.** Plaster sage `#D5D8CF` (ground) · lime white `#EEF0E9` (panels) · ink `#1B211D` (text, 4 tones by
opacity) · rule `#1B211D` at 14 % and 28 % · neel indigo `#27356F` (state only: selected, focus, links).
No cream, no terracotta, no gradients in the interface.

**Type.** Familjen Grotesk only, 400/500/600/700. Display 500 at `clamp(28px, 3.35vw, 60px)` (closing line up to 96 px), tracking −0.036em,
line-height 0.98. Text 16–18 px / 1.55. Schedule figures in tabular numerals. Labels are sentence case, not
uppercase micro-labels.

**First screen, 390 px.** Wordmark and "Enquire" in one 60 px row. Headline in two lines. The room as a 5:6 crop
of the centre of the frame (sofa, wall, floor all in view), edge to edge. Directly under it the schedule: one row
per surface with square swatches (46 px), then the rough cost and "Save this look".

**First screen, 1440 px.** The room at 4:3 fills the left two thirds, bleeding off the left edge. The right third
is the schedule sheet: headline, four schedule lines (Wall, Floor, Sofa, Hour), the rough cost of the look, and
Save / Share / Send. Nothing overlaps the picture.

**Signature moment.** Blender (Cycles) scene with Poly Haven CC0 furniture. For each of three hours (8 am,
1 pm, 8 pm with lamps) four layers are rendered from the same camera with the other three as holdouts:
everything fixed, the walls, the floor, the sofa. Walls, floor and sofa fabric are rendered in a neutral
reference colour, so each layer is pure light and shadow. The page adds them in a WebGL shader in linear light:
`fixed + walls × colour + floor × floor picture + sofa × fabric`. 12 lit layers + 3 flat floor pictures + 1 mask
give 4 × 3 × 4 × 3 = 144 rooms, and the joins are exact because every layer is premultiplied by its own
coverage. Transitions follow the surface: paint goes on in roller strokes, boards are laid from the back wall
towards you along the perspective, fabric is drawn across the sofa, and light arrives from the window side.

**Motion.** One curve, `cubic-bezier(.22,1,.36,1)`. Surface wipes 0.7–1.1 s. Interface 160–320 ms. Reduced
motion: the same changes as 200 ms cross-fades. No scroll hijack; the room is still, the visitor moves it.

**Working feature.** Save a look (named, kept on the device, with a thumbnail), compare two looks with a split
you can drag, share a look by link (`/?look=sage.oak.rust.morning`), and send it with an enquiry at `/enquiry/`
(room type, city, size, budget band, timeline; a labelled demo that sends nothing).

**Pictures.** All from the one Blender scene (`blender/room.py`), composited by `tools/compose.mjs`. No photos.

**Different from the neighbours.** Realestate is a dusk exterior with a drawing lens; hotel is a scrolling
valley; jewellery is a real-time ring. This one does not scroll or spin: it is a still, sage, daylight sheet
where one picture answers to a schedule. Only site in sage, only one in Familjen Grotesk, only split compare.
