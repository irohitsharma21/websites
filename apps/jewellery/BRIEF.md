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

**First screen, 390 px.** Wordmark and menu (56 px). Square stage, full width, the ring already painted as a
poster and then live. Under it, left aligned: the headline, two short lines and one text link to the
configurator; a small "drag to turn" hint sits on the stage edge.
**First screen, 1440 px.** Asymmetric: headline set low on the left over 5 columns, the ring stage takes the
right 7 columns edge to edge and stays pinned while the story scrolls.

**Motion.** One curve, `cubic-bezier(.2,.8,.2,1)`. The ring has mass: drag sets angular velocity, a spring
follows, release coasts and settles. Scrolling the home story moves the camera between four poses (whole ring,
stone from above, claws from the side, inside of the band) tied exactly to scroll position. Text simply
scrolls; no fade-up repeated per section. The slip total rolls its digits when a choice changes.

**Signature moment.** A real-time ring in three.js: comfort-fit band (lathe of a true D profile), six-claw
basket, and a round brilliant generated from its 73 facet planes. The gem shader ray-traces inside that
convex plane set (refraction in, total internal reflection across several bounces, per-channel dispersion on
exit, Beer–Lambert colour for ruby, emerald and sapphire), lit by a Poly Haven studio HDRI. Engraving is
drawn into the inside of the band. Poster frame first; a 36-frame pre-rendered turntable replaces the canvas
for low-quality, no-WebGL and reduced-motion visitors.

**Working feature.** `/make/`: metal (22k, 18k yellow, 18k rose, 18k white, platinum 950), stone (diamond,
ruby, emerald, blue sapphire), cut (round, oval), carat, Indian ring size with a find-my-size helper,
engraving. The slip recalculates: metal weight × indicative rate, stone, making, setting, GST 3 %, total.
Save designs (local), copy a share link, send an enquiry (demo). `/visit/` has the atelier facts.

**Pictures.** No photographs. Every image is captured from the site's own 3D scene by `capture.mjs`
(poster, turntable, share image). HDRI: Poly Haven, CC0.

**Different from neighbours.** The only real-time 3D object in the set; the only dark red site; Didone type
nobody else uses; a paper price slip instead of cards. Hotel/realestate are pre-rendered scenes; this one is
an object in the hand.
