# Gesu Salon & Spa — design brief (salon, crafted) · second version, after docs/RAISE.md

**Idea.** "Gesu" means tresses, so the first screen is a poster made of hair. Thousands of fine copper-red
strands flow across the whole screen and through a giant GESU: one sheet passes behind the letters, one lock
passes in front, so the name is woven in. Light slides along the strands; a cursor or a finger combs them and
they fall back. One line, one action: "Build your sitting". The booking below keeps the same hair: a thick
glossy ribbon gathers every service you press into one stylist and one time, and the sum lands as huge
numerals on a wall of tomato.

**Colour (whole screens, no pastel).** Aubergine night `#170A1D` (hero, booking) · raised keys `#2F1B3A` ·
tomato `#F04A32` (hair, pressed keys, the "Your sitting" wall) with ink `#1B1124` text on it · lilac-white
`#F1E9F6` (type, the chosen stylist, the running-total slip) · UV black `#0D0613` with lamp violet `#CDBCFF`
(hygiene) · oxblood `#4A0E1A` (visit).

**Type.** Syne 800 for GESU (21vw on wide screens; stacked GE/SU at 43vw on phones, the two syllables), the
section lines and the giant numerals; Syne 700 on the service keys. Manrope 500–800 for everything read or
counted, tabular figures.

**First screen, 390 px.** Full-height night field; graded macro photograph of copper hair as the still
backdrop (it paints first); two live hair layers falling top to bottom in an S through GE / SU; at the
bottom, on clear dark, the line "Cut, colour, facial, champi. One sitting, one bill.", the tomato button and
"Run a finger through it".

**First screen, 1440 px.** GESU edge to edge at 45% height; the big sheet sweeps from lower left to upper
right behind the letters, the bright lock crosses in front of E and S; line and button bottom right.

**Signature moment.** `lib/hair.ts`: raw WebGL, GL lines, all motion in the vertex shader (flow, twist,
pointer drag with decay, Kajiya–Kay-style highlight whose light direction drifts), two canvases with the
`<h1>` between them. 4,500 strands on desktop, 2,250 on phones, 1,080 on weak devices; pauses off-screen;
reduced motion gets one settled frame over the photograph; no WebGL gets the photograph alone.

**Working feature.** The board starts empty; "Show me an example" fills in one labelled sitting. A paper slip
under the diary lists the sitting in order with clock times. Services are 14 pressable keys (they travel 4 px and sit on
a hard shadow); pressed keys turn tomato. The canvas ribbon (`lib/ribbon.ts`, up to 260 strands, dark edges
and a bright middle so it reads as a glossy lock) runs behind the keys from each pressed one to the chosen
stylist to the chosen start time, re-routing through a two-stage damped filter. Stylists filtered to those
who do everything; a plain reason when one cannot; six days, closed Tuesdays; half-hour starts hatched when
taken, faded when the total would run past 8 pm, the covered minutes tinted. Running total on a lilac slip
fixed to the bottom while you are in the booking; "Your sitting" wall with the total in giant numerals;
review sheet with validation and a labelled demo confirmation. Pages: `/`, `/prices/`, `/og/`, 404.

**Scroll: each section its own move.** Hero: scrolling shifts the wave phase, so the hair moves with the
page. Booking: the ribbon. Hygiene: a UV lamp crosses a photograph of scissors and clips, tied exactly to
scroll, and the six facts light up one by one as it passes. Visit: seven locks hang from a rail, one per day, and
swing with the scroll; Tuesday, when the salon is shut, is cut short.

**Motion.** One curve `cubic-bezier(.3,.7,.1,1)`; keys 160 ms; fills 300 ms; ribbon settles in about a
second; name scales in over 1.3 s while the hair grows across in 1.9 s.

**Pictures.** Two free-licence photographs, graded as one dark set (hair macro, tools); everything else is drawn in code. Sources in ASSETS.md.

**Different from its neighbours.** The only site whose subject is generated hair you can comb, with the
name woven into it; night aubergine and tomato with Syne is unlike the café's butter, the gym's cobalt, the
weddings' marigold or the jewellery house's oxblood-and-metal.
