# Gesu Salon & Spa — design brief (salon, crafted)

**Idea.** "Gesu" means tresses. The booking is the page, and one ribbon of fine hair-like strands runs through
it: out of every service you add, gathered into the stylist you choose, poured into the time you pick. The
ribbon's thickness is the length of the appointment (one strand ≈ a few minutes), so the picture is the sum.

**Colour.** Lilac grey `#CFC7D9` page · raised tiles `#E2DCE9` · paper `#F3F0F6` (dialog) · aubergine ink
`#1B1124` (text, selected stylist, summary bar) · secondary ink `#3F3449`, `#54495E` · tomato `#E8432E`
(ribbon, selected service node, chosen slot, primary button — state only) · tomato tint `#F0B5AA` (minutes the
appointment covers). Text on tomato is ink, never white (4.6:1).

**Type.** Syne 700/800 for the wordmark, headline and the three questions (tight tracking, −0.035em, line-height
.95; `clamp(2.3rem, 6vw, 5.2rem)` headline). Manrope 400–700 for everything read or counted (tabular figures,
16 px base, 13–14 px meta). No uppercase micro-labels, no numbered steps.

**First screen, 390 px.** Wordmark + "Price list" link; two-line headline "Everything done in one sitting.";
one sentence; then straight into "What would you like?" — service rows (name, minutes, ₹, round node at the
right edge). Two services are pre-added so the ribbon is already running down the node column like a thread
through beads. Fixed ink bar at the bottom: running time, running price, next step.

**First screen, 1440 px.** Headline on one line, sentence to its right. Below it the whole board in three
columns — What / Who / When — with wide empty gaps between them; the ribbon crosses the gaps left to right.
Same fixed summary bar.

**Signature moment.** Canvas 2D, 40–110 strands by device tier. Every strand is four cubic segments
(service → gather → through the stylist tile → slot). Targets are re-measured from the DOM on every change;
each strand follows through a two-stage critically-damped filter with its own time constant, so one side of
the ribbon leads and the rest trails like combed hair — no spring, no overshoot. New services pour strands
out of their node; removed ones draw back into it. Undecided ends hang loose and fan, swaying slowly. Tiles
are opaque, so strands thread behind them and show in the gaps. Reduced motion: the ribbon is drawn settled,
no sway. Low tier: fewer strands, DPR 1, no idle sway.

**Working feature.** Multi-service booking: 14 services in four groups, running minutes and ₹; five stylists
(first names, drawn monograms) filtered to those who do everything chosen, with a plain reason when someone
cannot and a suggestion when nobody can; six days (closed Tuesdays), half-hour starts 10 am–7:30 pm, slots
hatched when that stylist is taken and faded when the total would run past 8 pm; covered minutes tinted;
review dialog with name + mobile validation and a labelled demo confirmation. Pages: `/` (booking, care,
hours), `/prices/` (full price list), `/og/`, 404.

**Motion.** One curve `cubic-bezier(.3,.7,.1,1)`; 200–350 ms for colour and fills, 450 ms number roll,
ribbon settles in about a second. Nothing else moves on scroll.

**Pictures.** None bought or borrowed: the ribbon, the five monograms, the favicon and the share image are
drawn in code for this site.

**Different from its neighbours.** No photography, no cards, no hero image; the only site whose main visual
is a live line drawing wired to the form state. Lilac/tomato/aubergine with Syne is unlike the café's butter,
the gym's cobalt or the weddings' marigold.
