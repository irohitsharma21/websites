# Pheri — design brief (saas, professional tier)

**Idea.** A "pheri" is the round a delivery boy does every day. The site does not describe the product, it hands it
over: the first screen is the planner itself, working on an invented neighbourhood drawn as a figure-ground plan.
Everything else (a morning timeline, who it suits, what it does not do, pricing, docs) is short and plain.

**Colours.** Page `#F3F5F8` · paper `#FFFFFF` · ink `#0D1117` (text tones are ink at 100 / 74 / 64 %) · rules ink at
12 % and 24 % · map blocks `#E9EDF2`, plots `#DFE4EB`, park `#DDE9D2`, water `#D5E3F0` · lime `#B6F000` only for
state (the solved round's stops, the "saved" figure, the active toggle, focus halo) · rider 2 `#2B59FF` ·
rider 3 `#D63E17`. No gradients, no shadows beyond one hairline lift on the dragged stop.

**Type.** Onest (variable, one file). H1 600, clamp(30px → 54px), −0.035em, line-height 1.02. Section heads 600,
clamp(24 → 36px). Body 16/1.55, 400. Figures 600 with tabular numerals. No uppercase micro-labels, no mono labels
(system mono only for the CSV sample in docs). Corners 8 px, buttons are rectangles, not pills.

**First screen, 390 px.** Wordmark + Pricing / Docs / Start. Two-line H1, one sentence, then the map (full width,
14:15), a one-line hint that becomes the selected stop's details, riders 1/2/3 and "as written / Pheri's order"
switches, three figures with what was saved, then the rider's WhatsApp list.
**First screen, 1440 px.** Three columns on one baseline grid: copy + switches + figures (left, 380), the map
(centre, 600×643), the rider's list as a chat message (right, 316). Nothing is centred; no hero buttons.

**Motion.** Almost none, on purpose: the round re-solves on every drag step with no animation (instant is the
feature). 160–240 ms colour/transform transitions on controls, one curve `cubic-bezier(.2,.8,.2,1)`.
Reduced motion: transitions off; nothing else changes.

**Signature moment.** Drag a stop across the map and the numbered round rewrites itself under your finger along
the streets, while distance, time and fuel update and the WhatsApp list re-orders. 1/2/3 riders splits the round
by colour (ink + lime, blue, vermilion). Stops are real buttons: arrows move them, Delete removes them.

**Working feature and pages.** `/` planner (add, remove, drag, riders, before/after, WhatsApp list with a real
wa.me share link and copy) · `/pricing/` monthly/yearly toggle, rider stepper bill, plain feature table, FAQ ·
`/docs/` real documentation with in-page search, highlighted matches, anchors · `/start/` demo sign-up form ·
`/og/` share image · custom 404.

**Pictures.** No photographs, no renders. The only picture is the map, drawn in code (SVG) from one street grid;
the same drawing makes the share image, the favicon mark and the 404.

**Different from its neighbours.** company = green corporate grid with a network map; accountants = ledger green
calculators; industrial = steel-blue dense tables. Pheri is the only one whose hero is a tool you operate, the
only one using lime, and the only one with a map you can change.
