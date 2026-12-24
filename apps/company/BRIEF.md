# BRIEF — company · Uttarpath Group (professional tier)

**Idea.** Uttarapatha is the old northern road. The site is laid out like a route chart: a strict twelve-column
grid whose column lines are actually visible on the white ground, and one precise drawing, the network map,
plotted from real latitude and longitude. The map is also a tool: pick two cities and it traces the lane,
adds up the road distance and gives the typical transit time. No photographs at all: a logistics group that
shows a stock lorry looks like every other one; a chart that answers "how long to Kanpur?" does not.

**Colours.** Paper `#FFFFFF` · ink `#0C1C18` · secondary text `#3D4B47`, `#5F6C68` · deep green `#00594C`
(lanes, hubs, primary button, closing band) · dark green `#003F36` (hover) · tint `#F1F5F3` · cold-chain blue
`#0A6CAD` (only for cold-chain marks) · amber `#F5A800` (only the selected destination and the moving
consignment dot) · column rules ink at 9 %, dividers ink at 16 % and 100 %.

**Type.** Red Hat Display (variable, 500–800) for headings: h1 `clamp(36px, 1.42rem + 3.4vw, 68px)`, weight 700,
tracking −0.03em, line-height 1.02; h2 `clamp(26px, 1.2rem + 1.6vw, 40px)`. Red Hat Text (variable, 400–600)
for body at 16–18 px, line-height 1.55. Tabular figures for km, hours and dates. No uppercase eyebrow labels.

**First screen, 390 px.** Wordmark and four text links (no hamburger). H1 left aligned: "Amritsar to Varanasi on
one consignment note." One sentence. The square map (hub labels only at this size), then From / To selects and
the lane read-out (km, hours, typical transit), then one button.

**First screen, 1440 px.** Columns 1–6: H1, sentence, From / To planner with read-out. Columns 7–12: the map in
a ruled sheet with graticule ticks, scale bar and legend, and under it one button and one text link. Column
rules run the full height of the page behind everything.

**Motion.** Calm. 150–300 ms colour and border transitions on one curve `cubic-bezier(.2,.7,.2,1)`; the selected
lane thickens and a single amber dot travels along it (SVG animateMotion, removed for reduced motion). No scroll
effects, no reveal animations, no loader.

**Signature.** The network map: 24 real cities, 5 hubs, 27 lanes, trunk (NH-44 / NH-19) drawn heavier than
branches, no state or national boundaries. Click or tap a city (nearest-point hit testing, so it is forgiving on
phones), use the selects, or focus the map and use the arrow keys. Layer filter (warehousing, cold chain, last
mile) and a table view of the same data with distance and transit from the chosen origin.

**Working feature and pages.** `/` home · `/services/` four services: what is included, who it is for, how it
is charged · `/network/` full map tool, table view, locations by state · `/careers/` openings with function,
city and experience filters (URL-synced, empty state) · `/careers/<slug>/` role page with demo application
form · `/contact/` demo freight enquiry · `/og/` share image · custom 404.

**Pictures.** None downloaded. Everything is drawn in SVG from `content/network.ts` (coordinates listed in
ASSETS.md).

**Different from the neighbours.** The only sample with a visible column grid and a data-drawn map as its hero;
white and one green, no photography, no cards. Clinic is navy/coral with large friendly type, lawfirm is a
printed book, accountants are ledger green with calculators, industrial is steel blue and condensed.
