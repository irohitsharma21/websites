# Ratti & Tola — design brief

**Idea.** A jeweller's counter, not a catalogue. One solitaire ring sits on oxblood velvet-dark and the visitor
turns it by hand. Everything else on the site is the honest paperwork of the trade: weights, rates, a price
slip where every line is visible. "Stones and gold, weighed honestly" is the name and the whole pitch.

**Colours.** Oxblood `#2A0A10` (page), deeper `#1B0509` (alternate bands), ivory `#F4E9E1` (text, at 100 / 72 /
50 %), metal `#D8B36C` (state only: links, selected option, focus ring), slip paper `#F3ECE4` with oxblood ink
for the estimate slip. Dividers are ivory at 14 % and 28 %.

**Type.** Bodoni Moda (variable, 400–600) for headlines, numerals and the wordmark; Jost 400/500 for reading
text and controls. Headline `clamp(40px, 7.2vw, 112px)`, tracking −0.02em, line-height 0.95. Body 16–18 px.
Prices and weights in Bodoni with tabular lining figures. No uppercase eyebrow labels, no italic accent word.

**First screen (after docs/RAISE.md: a poster that moves).** The whole screen is one deep oxblood. RATTI & TOLA
is set in monumental Bodoni capitals fitted to the full width (two lines at 1440 px, three at 390 px, the
ampersand in gold) and the ring, very large, turns slowly IN FRONT of the letters on a fixed transparent
canvas, so the band crosses the type. One short line and one text link sit at the bottom. Nothing else.

**Scroll (one pinned poster, 11 screens long).** Camera, stone, metal and the colour of the whole screen are
pure functions of scroll position, so it plays backwards too:
1. the name parts sideways and the camera drops to the gallery: CLAWS behind the setting, Rs 2,800;
2. a reel of stones: DIAMOND, RUBY, EMERALD, SAPPHIRE roll behind the ring, the cut changes to oval, the
   screen goes midnight, blood red, deep green, royal blue, and the price of one carat sits in big numerals;
3. a reel of metals: YELLOW, ROSE, PLATINUM with the rate per gram;
4. macro interlude: FIRE (difference-blended over the stone) as the camera pushes through the table and
   stops inside the diamond;
5. the camera pulls back, the ring moves aside (left at 1440 px, top of the screen at 390 px) and the
   configurator arrives with the ring still on stage.
Visitors with reduced motion, no WebGL or a weak device get the same poster as stills, stacked, no pinning.

**Motion.** One curve, `cubic-bezier(.2,.8,.2,1)`. The ring has mass: drag sets angular velocity, a spring
follows, release coasts and settles; vertical scroll is never taken from a phone (`touch-action: pan-y`).
The light rig sweeps slowly so the metal and the facets flash without input. Lenis smooths the wheel.

**Signature moment.** A real-time ring in three.js: comfort-fit band (lathe of a true D profile), six-claw
basket, and a round brilliant generated from its 73 facet planes. The gem shader ray-traces inside that
convex plane set (refraction in, total internal reflection across several bounces, per-channel dispersion on
exit, Beer–Lambert colour for ruby, emerald and sapphire), lit by a Poly Haven studio HDRI. Engraving is
drawn into the inside of the band. The canvas is transparent and fixed above the page; rendering runs in a Web Worker
(OffscreenCanvas). Poster frame first; pre-rendered stills replace the canvas for low-quality, no-WebGL and
reduced-motion visitors.

**Working feature.** The last scene of the home page and `/make/`: metal (22k, 18k yellow, 18k rose, 18k white, platinum 950), stone (diamond,
ruby, emerald, blue sapphire), cut (round, oval), carat, Indian ring size with a find-my-size helper,
engraving. The slip recalculates: metal weight × indicative rate, stone, making, setting, GST 3 %, total.
Save designs (local), copy a share link, send an enquiry (demo). `/visit/` has the atelier facts and the stones on the tray, seen as the window shutters open.

**Pictures.** No photographs. The tray on `/visit/` is a Blender render (`blender/tray.py`); every other image is captured from the site's own 3D scene by `capture.mjs`
(poster, turntable, share image). HDRI: Poly Haven, CC0.

**Different from neighbours.** The only real-time 3D object in the set; the only dark red site; Didone type
nobody else uses; a paper price slip instead of cards. Hotel/realestate are pre-rendered scenes; this one is
an object in the hand.
