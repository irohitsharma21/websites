# BRIEF — industrial · Varpal Valves

(Second version, after docs/RAISE.md: the catalogue stayed, the staging changed.)

**Idea.** The valve is the star. The first screen is a poster on graphite: VARPAL in signal yellow across the full
width, and in front of it a flanged cast steel gate valve in real-time 3D, slowly turning, handwheel spinning,
standing between the R and the P so it overlaps both. Scroll and the valve comes apart on its stem axis, part by
part, each part named with its material. Below that the site is the company's printed catalogue, working: white
ruled datasheets on the graphite desk, every product an ink sectional drawing.

**Colours.** Graphite `#14171A` ground · signal yellow `#FFA800` (the one hot colour: the word, the handwheel,
primary buttons, state) · light ink `#F1F3F4` / `#C2C9CF` on graphite · white sheets `#FFFFFF` with dark ink
`#14202B` · drawing/dimension blue `#00587F` only inside sheets · marker `#FFE08A` for differences in compare.

**Type.** Barlow Condensed 500/600/700 (the word, headings, model numbers, table heads), Barlow 400/500/600 (text,
tabular figures). The word: 64vw stacked VAR / PAL on portrait, one line split round the valve on landscape.

**First screen, 390 px.** Header (mark, VARPAL VALVES, RFQ list; Products · Compare · Export). Poster: VAR / PAL
stacked in yellow from the top, the valve in front filling the height (handwheel and yoke over VAR, bonnet where the
A of PAL would be), then "Industrial valves, DN 15 to DN 600." and one yellow button.
**First screen, 1440 px.** VAR [valve] PAL on one line; headline bottom left, button and scroll cue bottom right.

**Motion.** Poster: the word rises out of a mask, the valve arrives; it then turns for ever and leans to the
pointer. Pinned scene (560svh): scroll position drives everything and reverses exactly — handwheel, yoke bush,
gland and packing, bonnet, stem, wedge, seat rings slide out in that order, the camera pulls back with the
handwheel, leader-line labels fade in as each part clears, then it all goes back together. Sections below:
drawings plot themselves left to right as their sheet enters (scroll-driven clip), the test gauge needle swings
with a little overshoot. Reduced motion / weak device / no WebGL: the still poster and a one-screen stage.

**Signature.** The procedural valve (`lib/valveScene.ts`): three.js, lathe and box primitives from the DN 150
dimensions, cast / machined / bronze / painted PBR materials, a code-built photo studio for reflections, transparent
canvas. A still of the same scene is the poster and the share image.

**Working feature and pages.**
- `/` poster, take-apart scene, finder, range matrix, test-bay gauge (pick a rating), standards, export band (CRATED: the valve in its plywood case, the lid swings up with scroll).
- `/products/` catalogue: six filters with live counts, state in the URL, sortable table / phone cards, compare
  ticks (max four), add to RFQ carrying the chosen size.
- `/products/<model>/` datasheet (22): drawing with balloons, materials keyed to them, specification, test
  pressures, dimensions by size, add-to-list form, print style.
- `/compare/` up to four side by side, differing rows marked, differences-only switch.
- `/quote/` the RFQ list (kept on the device) + company details form: a labelled demo, sends nothing.
- `/export/` EXPORT poster with the case, Incoterms, packing, inspection, documents, lead times. Custom 404. `/og/`.

**Pictures.** The 3D valve and its still are made in code. All drawings are generated SVG
(`components/ValveDrawing.tsx`). The export case is a Blender render (`blender/crate.py`). No photographs, no downloaded models, textures or HDRIs.

**Different from its neighbours.** The only graphite-and-yellow site, the only one whose subject is a machine part
that comes apart, and the only one whose inner pages are engineering datasheets.
