# Chaar Rasmein — design brief (weddings, crafted)

**Idea.** A planner who thinks function by function. The site is one page of fabric and thread: a fixed bar of four
functions sits at the bottom of the screen, and choosing one re-dresses everything above it. Nothing is a photograph;
every ornament is drawn in SVG and each function has its own way of arriving: haldi is *hung*, mehndi is *drawn*,
sangeet is *lit*, reception *blooms and is lit by candle*.

**Colours (one full palette per function, flat, no gradients on the ground).**
- Haldi: turmeric `#FFC72C`, band `#FFB300`, ink `#3B1206`, rani `#A00F45`, marigold `#F28A0C` / `#E4600E`.
- Mehndi: pista `#D3E29A`, band `#BFD27A`, leaf ink `#1E3813`, henna `#8C3410`.
- Sangeet: deep rani `#5A0A31`, band `#470726`, ink `#FFE9D6`, bulb gold `#FFC95C`, mirror `#E9E6F2`, pink `#FF5C9A`.
- Reception: blush `#F2C6BF`, band `#E9B1A9`, wine ink `#40101E`, rani `#9E1045`, ivory `#FFF6EA`, leaf `#4F6F52`.

**Type.** Gloock 400 for headings, figures and the wordmark (h1 `clamp(40px, 8.4vw, 92px)`, line-height .98,
tracking −0.02em; h2 `clamp(30px, 4.6vw, 58px)`). Instrument Sans 400/500/600 for text (16–18 px, 1.55).
Tabular figures on every amount. No uppercase micro-labels, no numbered sections.

**First screen, 390 px.** Solid bar with the wordmark and "Budget planner". Under its trim the canopy hangs in the
top-right corner (marigold strings, longest at the edge). Headline left, 44 px, four lines, kept narrow so it clears
the strings; three lines of copy; one button and one text link. Fixed at the bottom: the four function tabs, each
with a drawn glyph, its name and a strip of its own palette.

**First screen, 1440 px.** Same bar. Canopy spans the top: a short fringe on the left growing into a long curtain
on the right. Headline 92 px on the left (max 16ch), copy and action below it, right 40% left to the ornaments.
Function tabs fixed across the bottom, each with name, time of day and what happens ("Marigolds are hung").

**Signature moment: the change-over.** Choosing a function (1) strikes the old canopy (lifts and fades, 300 ms),
(2) drops a cloth in the new ground colour, scalloped and edged with gota, down across the whole viewport (1 s,
ease-in-out); the palette, pattern, copy, list bullets and trims swap while it covers the page, (3) as its tail
passes, the new canopy arrives in its own idiom: marigold strings are lowered one by one from the right and sway;
a henna mandala and paisley vine are drawn stroke by stroke outward from the corner, then turn very slowly;
festoon bulbs come on one after another, a warm wash rises and mirror-work latkans catch the light and twinkle;
flowers bloom from the corner and hanging tealights are lit in turn and flicker. Reduced motion: no cloth, colours
cross-fade in 200 ms, ornaments appear in their finished state. Works by tap, click, arrow keys.

**Working feature.** `/plan/` budget planner: functions, guests (50–1,000), city (Delhi NCR, Jaipur, Udaipur,
Chandigarh, Lucknow, the hills), style (Simple, Classic, Grand) → eight itemised lines in ₹ lakh ranges, each
adjustable (±10% steps) or switched off, with a running total and per-guest figure, clearly marked as estimates.
The plan lives in the URL, so "Copy link" / Share / WhatsApp send exactly what is on screen and a shared link
reopens it. Enquiry form (demo, labelled, sends nothing). A mini estimator on the home page hands over to it.

**Pages.** `/` · `/plan/` · 404 · `/og/` (share image).

**Pictures.** None. All ornament is SVG generated in `lib/tiles.ts` and `lib/henna.ts`.

**Different from its neighbours.** No photography, no 3D, no dark tech palette. The only site whose whole identity
(four palettes, four ornament systems, four motions) is swapped by the visitor; restaurant changes a table setting
behind a menu, store lights a page with lamps; here the page itself is the mandap being dressed.
