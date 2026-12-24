# Sheesham Grove School — design brief

**Idea.** A school notice board that answers before it greets. The first screen is the five things a parent in
Meerut asks at the gate — is admission open, what are the fees, what are the timings, is there a bus, how do we
apply — each with the real answer and a link to the tool behind it. Warmth comes from a sky-blue field, a drawn
sheesham sprig hanging over the notice sheet, and plain, kind language. No photographs at all.

**Colours.** Sky `#BFE3FF` (hero field), soft sky `#EAF5FF` (bands), paper `#FFFFFF`, school navy `#14235A`
(text, coaching band), red `#D7263D` (the one action colour and "closes on" dates; `#B81D32` when it is text on a
tint), leaf greens `#3C9A6B` / `#1F6B4A` and a sun yellow `#FFC83D` used only inside drawings.

**Type.** Parkinsans only (variable, 400–700). H1 `clamp(30px, 5vw, 66px)`/1.03, −0.025em, 700. H2
`clamp(24px, 3vw, 40px)`, 650. Body 17px/1.55, 400. Figures tabular everywhere money or time is set.

**First screen, 390 px.** Two-row header (name + Enquire button; four section links in a row, no hamburger).
Sky field: status line with the form deadline, the sprig floated top-right, H1 "Admissions are open for April
2027, Nursery to Class 9." Then the white answer sheet: question in small navy, answer in larger text, one link
each. Three answers are visible before scrolling.

**First screen, 1440 px.** 12-column grid. Left five columns: status line, H1, two sentences, one red button and
one text link. Right seven: the answer sheet as five ruled rows, with the sprig hanging from the top-right corner
over its edge.

**Motion.** Almost none, on purpose: 180–260 ms colour/underline/press transitions on one curve
`cubic-bezier(.2,.8,.2,1)`; estimator totals cross-fade when they change. No scroll effects, no loader. Reduced
motion removes the transitions.

**What makes it excellent.** The answers are the hero; every number on the first screen is the same number the
estimator, the timetable and the admissions page use (one content file).

**Working features and pages.**
- `/admissions/` — six dated steps, seats by class, age rule, a documents checklist that adapts to the class and
  remembers ticks, and the visit/enquiry form (demo).
- `/fees/` — estimator: class, new/continuing, transport zone, sibling concession, coaching add-on → term 1,
  later terms, year total, monthly equivalent, line-by-line breakdown, what is and is not included; copy button.
- `/timetable/` — timetable by class and day (week grid on desktop, one day on phones, today preselected,
  optional evening coaching rows for Classes 6–10) and the 2027–28 calendar with filters.
- `/coaching/` — Sheesham Grove Coaching Centre: who, when, batches, fees, how an evening runs.
- `/` home, custom 404, `/og/` share image.

**Pictures.** All drawn by hand as inline SVG in this repo: the sheesham sprig (compound leaf, alternate
leaflets with drip tips, one leaflet turned yellow), six "school day" icons, the leaf mark. The same branch
comes in from the right on every inner page head, and after sunset on the coaching page (navy leaves in front
of a yellow moon). No photos, no stock children, no staff.

**Different from neighbours.** Clinic is cool white + navy + coral in Figtree with a doctor finder; accountants
is ledger green with calculators; this one is a sky-blue notice board in Parkinsans with botanical drawing, a
question-and-answer hero and dates as the organising device (no numbered labels, no icon cards).
