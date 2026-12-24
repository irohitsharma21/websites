# Tasalli Clinic — design brief (professional tier)

**Idea.** The first screen is the doctor's first question: "What is the trouble today?" / "आज क्या तकलीफ़ है?"
answered with ten big everyday-word buttons (fever, sugar, knee pain, child's vaccine…). No hero picture, no
slogan. One tap leads to the right doctor, the fee and the next free time. The site is built for a
65-year-old on a phone: 18 px root type (20 / 22 px with the text-size control), plain words, 56 px+ targets,
nothing that moves by itself. Every sentence exists in English and in natural Hindi; the choice and the text
size are remembered and applied before first paint.

**Colours.** Cool white `#F4F7FA` page, white `#FFFFFF` surfaces, navy `#12355B` (headings, structure),
deep navy `#0B2440` (utility strip, text on coral), body ink `#10294A`, secondary `#3D5673`,
lines `#D5DEE8` / `#A9B8C9`, coral `#FF8669` (the one action colour: primary buttons, selected state),
coral text `#B5371F`, coral tint `#FFEDE7`, sky tint `#E6EEF6`, confirm green `#1B6E48`.

**Type.** Figtree (variable; 450 body, 650–700 controls, 700 headings) for Latin, Noto Sans Devanagari for Hindi
(lazy, not preloaded). Root 112.5% (18 px). H1 `clamp(2rem, 1.35rem + 2.9vw, 3.5rem)`, tracking −0.02em;
H2 `clamp(1.5rem, 1.2rem + 1.2vw, 2.1rem)`; body 1.0625rem / 1.6 (Hindi 1.75). Tabular figures for fees
and times. Measure capped at 34rem.

**First screen, 390 px.** Navy strip (text size A A A · English | हिंदी), white header (mark + name),
H1 in two lines, one helper sentence, then the ten problem buttons in two columns; a fixed bottom bar with
four labelled destinations (Book · Doctors · Visit · Ask). **1440 px.** Two columns on one baseline grid:
left 5/12 = H1, helper, opening hours, front-desk number, the no-emergency note; right 7/12 = the problem
buttons in two columns. Left-aligned throughout; no centred hero.

**Motion.** Almost none, on purpose: 160–220 ms eased colour/border changes on controls, a 1 px press,
the booking step cross-fades in 200 ms. No scroll effects, no loader, nothing on first paint. Reduced motion
removes even these.

**What makes it excellent.** The whole booking is five calm screens with one decision each
(problem → doctor → day and time → your details → confirmation), a running summary with "Change" beside each
choice, real OPD sessions per doctor, slots generated from the visitor's clock, bilingual validation, and a
clearly labelled demo confirmation. The language switch re-labels everything instantly, including times
("शाम 5:20 बजे") and dates ("शनि, 26 दिसंबर").

**Pages.** `/` (problem picker, departments and fees, the Tasalli promise, tests and reports, timings,
emergency note) · `/book/` (the flow; accepts `?p=`, `?dept=`, `?doc=`) · `/doctors/` (doctors by department,
OPD timetable) · `/visit/` (timings, reaching, parking, tests, home collection, payment, emergency) ·
custom 404 · `/og/`.

**Assistant.** "Ask a question" opens a native `<dialog>`; its code and knowledge base load only on first
open. It says it is automated, answers only from the site's content files (same data the pages render),
works in English, Hindi and Hinglish, can start a booking with the problem pre-selected, refuses medical
advice and says so, and admits when it does not know.

**Pictures.** No photographs at all (no stock people as doctors). Doctors are initials in a monogram.
Ten small problem icons and the mark (a coral dot held in a navy cup: reassurance) are drawn by hand as
inline SVG. The share image is the route `/og/`.

**Different from neighbours.** lawfirm is a printed-book serif page; company is a green grid with a network
map; accountants is ledger green with calculators; school is sky and red; saas has a product demo hero;
industrial is condensed steel tables. This one is the only site whose first screen is a question with
answer buttons, the only bilingual one, and the only one with a text-size control and an app-like bottom bar.
