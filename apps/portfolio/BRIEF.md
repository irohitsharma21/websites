# Ira Dhanoa — design brief (portfolio, crafted tier)

**Idea.** The site is one contact sheet on photographer's 18% grey. Grey paper, black type, black film, white
grease pencil: nothing in the interface has a hue, so the only colour on any page is inside the pictures.
A visitor edits the way a photographer does: scan the strips, pick a frame, bring it up full size, put it back.

**Colours.** Paper `#777777` (everything). Ink `#000000` (all text; 4.69:1 on the grey, so body is 17 px / 500 and
never lighter). Film `#0B0B0B` (strips, buttons). Wax `#FFFFFF` (grease-pencil marks, focus ring, form fields,
small type only where it sits on film). No greys in between, no tints, no shadows.

**Type.** Schibsted Grotesk, variable, self-hosted. Display 800 at `clamp(2.05rem, 6.1vw, 5.6rem)`, tracking
−0.048em, line-height 0.98. Body 17 px / 1.5 / 500. Labels 650–750. Frame numbers 12 px / 650 tabular on film.
Hierarchy comes from size and weight because there is only one text colour.

**First screen, 390 px.** Wordmark left, three text links right. A three-line statement of what she photographs
(34 px). Two lines about who she is and one underlined link to enquire. The series filter (plain words, a white
wax ring around the chosen one). The first two strips of film are already on screen, in colour.

**First screen, 1440 px.** Statement at 88 px on the left two-thirds, the introduction and enquiry link in the right
third on the same baseline. Filter and blurb on one line each, then full-width strips 208 px tall, five to six
frames a row, justified with no cropping (flex-basis = ratio × height, flex-grow = ratio).

**Motion.** One curve, `cubic-bezier(.22,1,.36,1)`. Wax boxes draw themselves round the selects after load
(0.95 s, staggered). The filter ring travels and resizes to the chosen series (0.62 s). Filtering is a FLIP:
frames that leave fade (0.16 s), the rest travel to their new places (0.64 s), new ones print in. Hover underlines
the frame number in wax. No scroll effects, no fade-ups.

**Signature moment.** Open a frame and the picture itself leaves the strip and grows to full screen: one element,
transform only, 0.64 s, the grey paper closing over the sheet behind it. The full-size file starts loading and
decoding on hover, touch or focus, and the travelling box carries the small picture underneath, so nothing pops.
The frame on the sheet stays empty while the picture is out. Close and it shrinks back into that frame; if you
moved to another picture, the sheet has already scrolled so it lands in its own frame. Mouse: click, arrows on
screen, click the grey to close. Keyboard: arrows move across the sheet (roving focus, up and down by row),
Enter opens, ←/→, Home/End, Esc, focus returns to the frame. Touch: swipe sideways for the next frame, pull down
to put it back. Every picture has a link (`/?f=hands-03`); Back closes the viewer. Reduced motion: cross-fades.

**Working feature and pages.** `/` sheet with series filter (`/?series=hands`), keyboard gallery and viewer;
`/about/` how she works and 2027 rates; `/enquire/` enquiry form (validation, error, sending, success, demo
notice; `?about=<series>` pre-fills the message); `/credits/` every picture with its real photographer; custom 404;
`/og/` share image.

**Pictures.** 32 Unsplash-licence photographs by 26 photographers, chosen as four series (misty hill towns,
craft hands, wedding preparations without faces, brass still lifes) and graded per series with sharp: white
balance pulled 40% toward the set mean, one contrast line, saturation 0.72–0.82, lifted blacks, the same grain.
No Blender. Every picture is credited in the viewer and on the credits page; the site says plainly that Ira is a
concept and the pictures are stock.

**Different from its neighbours.** The only sample with no brand colour at all and no hero image; the only one whose
home page is its whole content; restaurant has peacock green and a menu, store has plum and lamps, gym has
cobalt and bending type, weddings has marigold. This one is grey, black, wax and film strips.
