# BRIEF — accountants · Kathuria Bisht & Co., Chartered Accountants (Sector 34, Chandigarh)

Second direction (RAISE.md): **figures as spectacle**. The first version was a tidy pale-green ledger page; the
owner called it basic. The calculators, due-date logic and fee data stay; the staging is new.

**Idea.** A poster that moves: what you owe, as one enormous rolling figure, and by when, counted from today.
The firm's ledger (real sheets of ruled paper in CSS 3D) lies across the numerals; a pen rules off the total and a
red FILED stamp lands.

**Colours.** Bottle green `#0D3B2E` (fields, header), deep green `#072A20` (services desk, footer), cream paper
`#F2EAD7` / sheet `#FBF7EC` / ledger paper `#F6EFDD`, ink `#10241B`, red ink `#C22B19` used as whole areas
(lower half of the poster, the month scene, the next-due block, buttons). No gradients on type, no glass.

**Type.** IBM Plex Sans variable with the width axis, self-hosted. Giant figures: weight 600 at 75% width,
tabular, line-height .8, sized to fill the screen width (`(100vw − gutters) / glyph units`). Body 17px/1.55 at
normal width. Headings on paper sections 500 weight, −0.03em.

**First screen, 390 px.** Green field: headline (two lines), one line of controls ("GST on sales of ₹ … at 5/18/40%"),
then the figure `₹18,000` edge to edge as an odometer. Two tilted paper sheets (Due next, live; the GST working with
pen line and FILED stamp) cross the bottom of the numerals and straddle the red field below, which carries
"26 days left" in giant condensed type, the pay-by date, the firm line and the button.
**1440 px.** Headline left and controls right on one line; the figure fills the width (≈370 px digits); the red field
takes the lower third with the days-left count; the ledger stack sits right, in perspective, overlapping both the
numerals and the green/red boundary, tilting with the pointer.

**Motion.** Digits roll up from zero on load (pure CSS, no script needed) and roll to each new value as you type;
sheets fly in, the pen draws the total rule, the stamp thuds; the stack floats and follows the pointer.
Scroll: (1) the month is a pinned cream dial on a red field that turns from the 5th to the 25th, holding on each
filing while its day rolls in and a stamp lands; (2) services are seven paper sheets that start as a fanned pile,
spread, then run past horizontally; (3) the three calculators draw their answers (bar growing, interest ring
sweeping, SIP curve drawing). Reduced motion: no pinned scenes, static dial list, a scrollable card row.

**Working feature and pages.**
- `/` poster with live GST figure and due dates, month dial, services run with fee bands, calculator show, firm,
  demo enquiry form.
- `/calculators/` index · `/calculators/gst/` · `/calculators/emi/` · `/calculators/sip/`: the answer is a rolling
  odometer with a bar that re-divides itself; exact ledgers, assumptions, print, share-by-link below.
- `/calendar/` next due date as a red block with a rolling day count; 25 obligations for 12 months from today,
  filters, .ics download made in the browser.
- custom 404, `/og/` share-image route.

**Pictures.** No photographs. The subject is made: CSS-3D paper, SVG pen, dial and charts, all drawn for this site.
Two Blender renders: the partners' rubber stamps, which come down and leave their mark in “Two partners” (`components/Partners.tsx`).

**Different from neighbours.** lawfirm is a white printed book in a serif; clinic navy/coral; company white/green
with a map; saas grey/lime. This is the only one built on giant rolling numerals, green/red/cream ink-and-paper,
and a ledger in perspective.
