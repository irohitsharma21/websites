# Tasalli Clinic — design brief (raised bar, 25 Dec)

**Idea.** The first screen is a poster: a saturated coral field, the word **Tasalli / तसल्ली** as monumental
type across the screen, and in front of the letters a real-time 3D still life: a cup of chai with steam, a
paper token slip numbered 14, and a stethoscope. A waiting-room display counts 11 → 14 and turns green at
"Your turn". Switching language swaps the two scripts: the giant word shrinks into the small one's place and
the other grows to full size. On the poster, big, the doctor's first question: "What is troubling you today?"
with ten everyday-word buttons. One tap leads to the right doctor, the fee and the next free time. Still built
for a 65-year-old on a phone: 18 px root type (20 / 22 px with the text-size control), plain words, large
targets, English and natural Hindi everywhere, both remembered and applied before first paint.

**Colours.** Coral field `#FF6A48`, marigold `#FFC93C`, teal `#0E6B62` / `#128377`, warm paper `#FFF6E9`,
deep navy `#0B2440` for all type on colour, navy `#12355B`. One colour per department: `#FF8E72` general,
`#FFC93C` child, `#FF9FB8` women, `#4FCFC0` bones, `#FFB48A` skin, `#8FD3FF` dental, `#9BE08A` physio.
Cards are flat colour with a hard offset shadow (no blur, no glass, no gradients on cards).

**Type.** Figtree (variable; 900 for the poster word, 800 headings, 650–700 controls, 450 body) for Latin,
Noto Sans Devanagari for Hindi. Poster word 28vw on a phone, 20.5vw on desktop, tracking −0.05em.
Section headings `clamp(1.9rem, 1.2rem + 3.2vw, 3.6rem)`. Body 1.0625rem / 1.6 (Hindi 1.75).

**First screen, 390 px.** Navy strip (text size · English | हिंदी), header, then the poster: small second-script
word, the giant word edge to edge, the still life overlapping its letters, the token display, the question
and the buttons in two columns. **1440 px.** The word fills the left two-thirds, the still life overlaps its
last letters on the right, the question sits under the word and the ten buttons run in one band of five.

**Motion.** Letters rise in one after another; the still life sways, its light drifts, steam rises, and it
turns towards the pointer; the token display ticks. Scroll: the day-line of doctor cards glides in from the
right and is moved by hand or with the arrows; department tiles arrive one by one and open in place; the
drawn route lifts into view while an auto-rickshaw rides the road to the clinic. Buttons have weight (hard
shadow, 3 px press). Reduced motion: a still poster, no scroll scenes, nothing loops.

**Sections.** Poster and problem picker · "Who is in today" day-line (each card shows the doctor's hours on a
bar of the day with a needle at the present time) · seven department tiles that open (what it covers, fee,
doctors, book) · the promise on marigold · the way to the clinic as a drawing on teal · the no-emergency note.

**Pages.** `/` · `/book/` (five-step demo booking; accepts `?p=`, `?dept=`, `?doc=`) · `/doctors/` · `/visit/`
· custom 404 · `/og/`.

**Assistant.** It answers in the language and the script the visitor typed: English, Hindi, or Hindi in Roman letters
(`lib/ask.ts`, `content/hinglish.ts`). Any emergency phrase gets the 112 answer alone. "Ask a question" opens a native `<dialog>`; code and knowledge base load on first open. It says
it is automated, answers only from the site's content, works in English, Hindi and Hinglish, can start a
booking, refuses medical advice and admits when it does not know.

**Pictures.** No photographs of people. The still life is modelled in code (three.js: lathe, tube and
canvas-texture geometry, a procedural studio environment) and drawn live; a cut-out still of the same scene
is shown first. Icons, the route drawing and the mark are hand-written SVG.
Each department has a made object (medicine bottle, stacking rings, hot-water bottle, bone, cream, tooth, exercise
ball), rendered in Blender by `blender/objects.py`. The same object stands on the home tile and on the coloured field of
its department on `/doctors/`; `/visit/`, `/book/` and the not-found page have their own.
