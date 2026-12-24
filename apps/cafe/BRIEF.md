# Pehli Khep — design brief (cafe, crafted)

**Idea.** The site is the bakery's oven board. It reads the clock in India (whatever the visitor's timezone) and
says, in very large type, what came out of the oven and how long ago, and what comes out next. Under it is the
day as a tape: drag it and the whole page moves to that hour — the headline, the photograph, the bake sheet, the
counter. At 6:00 am, when the first batch (the "pehli khep") comes out, the page turns from cocoa to butter.

**Colours.** Butter `#FFD65C` (day page) · cocoa `#3A1D12` (ink by day, surface by night) · night page `#2A130B`
· milk `#FFF3CF` (cards) · oven glow `#FF7A1A` (state only: lamp, oven bar, progress). No cream, no terracotta.

**Type.** Bagel Fat One 400 for the statement and numerals (phone `13.2vw`, desktop up to ~7.4vw, line-height .92).
Hanken Grotesk 400/500/700 for everything else (16–18 px text, tabular figures for times and prices).

**First screen, 390 px.** Wordmark + Pre-order button · live line (oven lamp, clock ticking in IST) · three-line
statement ("Veg puffs / came out / 12 min ago.") · next-out line with oven progress · the bake's photograph in a
tray frame with a status tag and steam when warm · the day tape pinned to the bottom of the screen.
**1440 px.** Statement left (7 columns), tilted tray photograph right, day tape across the full width below.

**Night (what reviewers will see).** Cocoa page, butter type: "Oven's off. Dough's rising." with a live countdown to
6:00 am, the first batch's photograph tagged "First out 6:00 am", a button that glides the day to the 4 pm rush,
and pre-order for tomorrow. The closed state is a designed state, not an apology.

**Motion.** One curve, `cubic-bezier(.2,.9,.25,1)`. Statement lines rise in when the bake changes (not every
minute); the tray photo cross-fades; page colours ease over 700 ms at first batch and at closing; the tape has
momentum on release; steam drifts over a warm tray. Reduced motion: no rise, no steam drift, instant jumps.

**Signature moment.** The real clock. `lib/time.ts` converts to IST; `content/bakes.ts` is the bake schedule; every
state (asleep, oven lit, first batch before shutter, open, last batch, closed) has its own copy. The tape is a
slider: drag, click a point, arrow keys, "Back to now".

**Working feature.** `/pre-order/`: pickup day and half-hour slot; items can only be added for a pickup after their
batch is out (with a one-tap "move pickup to 9:30 am"); per-batch quantity limits; whole cakes need a day's notice;
summary, validation, demo ticket. Nothing is sent.

**Pictures.** Eleven Unsplash free-licence photographs chosen as a warm, close, low-angle set and graded together
with sharp (normalise, warm recomb, +5% saturation). The menu was written around what could be photographed well:
pav, milk bread, butter buns, veg puffs, paneer patties, fruit cake, nankhatai, rusk, plum cake, chai.

**Different from its neighbours.** Restaurant is peacock green with a serif and a table setting; store is plum with
lamps; gym is cobalt with bending type. This is the only butter-yellow site, the only one with a fat rounded display
face, and the only one whose first screen is written by the time of day.
