# Pehli Khep — design brief (cafe, crafted)

**Idea.** The first screen is a poster that the clock writes. The time in India stands across the screen in
numerals as tall as the bake; the bake that is out of the oven right now sits in front of them as a cut-out, so
the crust overlaps the type; steam rises off it. Under it is the day as a tape: drag it and the bake turns out
and the next one turns in, the statement rewrites itself, and the colour of the whole page moves from night
blue through oven orange to butter and back.

**Colour is the hour.** `lib/palette.ts` blends the page colour from the minute of the day: night `#101A44`
(9 pm to 5 am) · first batch, oven orange `#FF8A2A` (6 am) · butter `#FFD65C` (8 am to 4 pm) · late gold
`#FFB02E` (6 pm) · dusk `#F2642B` (7:30 pm). Ink flips between cocoa `#3A1D12` and pale butter `#FFE9A6` by
the luminance of the page. Oven glow `#FF7A1A` marks state only. Cards on the counter keep fixed orange, cocoa
and milk so they read on every hour. No cream-and-terracotta, no gradient-on-dark.

**Type.** Bagel Fat One 400 for numerals and statements (numerals 35vw on a phone, up to 31vw on a desktop and never taller than the room above the statement; section
lines up to 15vw). Hanken Grotesk 400/500/700 for everything else, tabular figures for times and prices.

**First screen, 390 px.** Wordmark + Pre-order · numerals `2:13 am` edge to edge · the bake cut-out, wider than
the screen, overlapping the lower half of the numerals · live line with ticking seconds · three-line statement ·
tag and next-out (a seconds countdown at night) · the day tape with its needle.
**1440 px.** Numerals and bake in the centre, statement bottom left, facts and buttons bottom right, tape full
width at the bottom. The bake leans toward the cursor and the numerals lean away.

**Night (what reviewers see first).** Deep blue page, the oven glowing orange behind tomorrow's basket of pav,
soft steam, "Oven's low. Dough's rising.", a countdown to 6:00 am that ticks every second, "See the 4 pm rush"
(glides the day to 4:06 pm: page turns butter, puffs turn in), and "Book tomorrow's first batch".

**Scroll, one idea per section.** (1) Small batches: six cut-outs drift past a four-line statement at different
speeds, some in front of the letters, some behind. (2) On the counter: a sideways run of cards, each bake
breaking out of the top of its card and leaning with its distance from the middle. (3) Today's bake sheet: a
rack of eleven trays. A batch that has not gone in is a tray of pale dough, slowly proving; while it is in the oven its
breads colour one after another in the heat; out of the oven the tray is golden and steams while it is warm. "Bake the
whole day" plays 5:39 am to 5:36 pm in thirteen seconds; every tray is a button that moves the page to its hour. (4) Film: hands shaping dough, "It starts at
4:30 am." (5) Café: the chai tray breaking out of a milk band, price list. (6) Whole cakes need a day: orange
band, plum cakes. (7) Find us: the
shopfront, a render cut out so the page's hour is its sky. Shutter, lamps and street light follow the clock (down at
night, lifted a hand's width while the oven is stoked, up from 7:00 am to 9:00 pm), and every opening hour is a button.

**Motion.** One curve, `cubic-bezier(.2,.9,.25,1)`. Bake swap is a turn (rotate, scale, slide), not a fade; the
bake floats; steam rises from the first second; statement lines rise when the bake changes; the tape has
momentum. Reduced motion: still poster, no drift, no float, no video (poster only), instant jumps.

**Signature moment.** The real clock. `lib/time.ts` converts to IST; `content/bakes.ts` is the bake schedule;
every state (asleep, oven lit, first batch before shutter, open, last batch, closed) has its own copy, bake and
colour. The tape is a slider: drag, click a point, arrow keys, "Back to now".

**Working feature.** `/pre-order/`: pickup day and half-hour slot; a bake can only go on the tray for a pickup
after its batch is out (with a one-tap "move pickup to 9:30 am"); per-order limits; whole cakes need a day's
notice; each thing you add drops onto a drawn tray in the summary; validation; demo ticket. Nothing is sent.

**Pictures.** Ten Unsplash free-licence photographs, cut out with the macOS Vision subject mask and graded as
one set; one Pexels clip (hands only) re-encoded to a silent 7 s loop. The menu was written around what could
be photographed well.

**Different from its neighbours.** The only site whose colour is the time of day, the only one with a fat
rounded display face, and the only one whose first screen is written by the clock.
