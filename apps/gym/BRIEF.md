# Bhaar — design brief (gym, crafted)

**Idea.** "Bhaar" means load, so the word itself is the lifter. The five letters stand on the floor under a
barbell. Add plates and the letters take the load: they compress, get blacker and wider (Anybody's weight and
width axes, solved per letter so each one always fills its slot), the bar bends at the ends, and the whole
thing rings and settles like a loaded bar. No photographs, no 3D: type, a yellow bar and chalk plates.

**Colours.** Cobalt `#1F3BFF` (hero, bands, links) · chalk `#F3F1EA` (page, type on cobalt) · ink `#0B1030`
(text, footer) · signal yellow `#FFD23F` (the bar, and "now" state only).

**Type.** Anybody only (variable, wdth 50–150, wght 100–900), self-hosted. Display: wdth 62–70 / wght 850,
uppercase, `clamp(44px, 9vw, 128px)`, line-height .9. Text: wdth 100 / wght 420, 17px / 1.55, measure ≤ 62ch.
Figures: tabular. Corners square (2px), rules 3px ink: heavy and exact.

**First screen, 390 px.** Cobalt. Bar: wordmark + three links (no hamburger). "Bhaar means load." and one
sentence saying what Bhaar is. Then the stage, edge to edge: BHAAR about 90 px tall under a yellow bar with chalk
plates, a dashed line marking where the empty bar sits. Below it the load read-out ("140 kg"), four plate buttons
(+25 +20 +10 +5) and Strip in one row, then one rectangular "Book a free trial" button.
**1440 px.** The stage takes the left two thirds (about 920 px wide, the floor line running off the left edge);
a 380 px column on the right carries the sentence, the read-out, the plate buttons and the trial button, top to
bottom. Left-aligned, never a centred hero with two buttons.

**Signature moment.** A spring system in three modes: squat depth (letters' height), bar droop (ends) and
see-saw tilt. Mass grows with the load, so a heavy bar rings slower and longer than an empty one. Plates slide
on, left then right 80 ms later, each landing is a step in force plus an impulse: the word dips past its new
height, rebounds and settles. Weight/width axes move only for ~300 ms after a landing (critically damped);
the ringing is transform-only (scaleY per letter, one SVG path, plate transforms). Press and hold anywhere on
the bar (mouse, finger, or Space on the focused stage) to push it down and let go; a mouse crossing the bar
plucks it; scrolling gives the bar inertia. On arrival the bar is set down and a third pair of plates slides on. Reduced motion: the settled state, plates appear in place.

**Motion elsewhere.** Section headings drop and squash once as they enter (WAAPI, compositor). Kit numbers
stretch in width. Buttons compress when pressed. Nothing else moves.

**Working feature.** `/timetable/` week grid (desktop) and day view (phone), filters for class, level and
coach, now/next from the real clock. `/plans/` plan finder: goal, experience, days, budget → plan, price,
first month, which classes. `/trial/` trial booking (demo, validated, sends nothing).

**Pictures.** None. Everything is type and drawn shapes (bar, plates, favicon, share image).

**Different from neighbours.** The only single-typeface site, the only one whose hero is a physics toy made of
letters, the only cobalt one; no photography at all, square and heavy where salon/cafe/weddings are soft.
