# Ira Dhanoa — brief (raised 25 Dec, after docs/RAISE.md)

**Idea.** A darkroom: black everywhere, so the only colour on the site is in the pictures. The first screen is a
poster. One photograph fills it edge to edge and IRA DHANOA runs the full width *behind the subject of the
picture* (the hands at a lathe, a hill house, cupped hands, a copper pot), because each picture has a cut-out
layer in front of the letters.

**Who it is for.** Someone choosing a photographer for a wedding, a portrait or an assignment: they need to see
the eye in two seconds, look at pictures large, and ask about a date.

**Colours.** Ground `#0a0a0a`. Type `#f4f2ec` (16.9:1). Film `#1c1c1b`. Wax `#ffffff` for the grease-pencil
boxes round her selects, the focus ring and the pointer disc. No accent colour: the pictures are the colour.

**Type.** Schibsted Grotesk, one family. Names and section titles are set at 800, uppercase, tracked -0.06em and
fitted to the width of the screen by measuring them (the name is 16vw on a desktop, 22vw in two lines on a phone).
Body 17 px / 500.

**First screen.** Poster 1 is there with the first paint (AVIF, no loader). The letters rise in over 1 s and the
picture eases back from 1.1 scale. Every 5 s, or on a click or tap, the next poster opens like a lens aperture
from the pointer. On a mouse the name and the picture drift apart with the pointer, so the cut-out reads as
depth. Arrows and a counter for keyboards; once you steer, it stops changing by itself. Reduced motion: the
still poster.

**Scroll.** Four pinned runs, one per series. Five big pictures travel left as you scroll; the series title is
fitted to the screen and stands whole above them for the entire run, and its last word crosses the spare width as
the run plays. Then "The whole sheet": the 32 frames as film strips with a filter; on a mouse, frames near the
pointer keep their colour and come forward while the rest go to black and white. Then "Book her": four picture
doors edge to edge, one per kind of work, with fees; the one under the pointer or the focus opens wide, and each
leads to the enquiry form with that kind of work chosen. Last, a two-line giant link to the enquiry form whose
lines close on each other.

**Signature.** Any picture (a run tile, a frame on the sheet, the poster) opens to full screen as one move: the
same picture travels and grows from where it was, no cut, and goes back there on close. Arrow keys, swipe,
pull down to close, Esc, Back. Deep links `/?f=hands-03`.

**Pointer.** Over anything that opens, the cursor grows a white disc that says Open.

**Inner pages.** About, Enquire and Credits each open on one picture edge to edge with the page's name in giant
type across its lower edge.

**Honesty.** Ira Dhanoa does not exist. Every picture is licensed stock, credited to its photographer in the
full-screen caption, under each banner and on the Credits page. The form is a labelled demo. "Concept by Rohit
Sharma" is in every footer.

**Not doing.** No loader, no video, no 3D, no accent colour, no cards with icons, no fade-up on every section.
The custom FLIP uses the Web Animations API rather than the View Transitions API, so there is one code path in
every browser.
