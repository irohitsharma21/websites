# Bhaar — design brief (gym, crafted) · second version, after RAISE.md

**Idea.** "Bhaar" means load, so the word itself is the lifter. BHAAR fills the whole first screen, painted on a
cobalt wall, standing on a black platform. A real barbell (three.js: knurled steel bar, rubber bumper plates,
a studio HDRI, a soft shadow on the wall) is dropped onto the letters and they take it: they compress, get
blacker and wider (Anybody's weight and width axes, solved per letter so each one always fills its slot), the
bar bends, chalk puffs up, and it all rings and settles like a loaded bar. Add plates and it sags further.

**Colours.** Cobalt `#1F3BFF` across whole screens (hero wall, prices, final call) · black `#0A0A0B` (platform,
most sections, footer) · chalk `#F3F1EA` (type, one section) · signal yellow `#FFD23F` (the load read-out, "now").

**Type.** Anybody only (variable, wdth 50–150, wght 100–900), self-hosted. Display: wdth 56–66 / wght 860–900,
uppercase, up to 300 px for prices. Text: wdth 100 / wght 420, 17px / 1.55. Figures: tabular. Corners square.

**First screen, 390 px.** The whole screen is the poster; the header floats on it. Top: the load as a 120 px
yellow numeral ("140 kg"). Middle: the barbell, its plates scaled up for a tall screen, lying across the heads of
five letters about 330 px tall that run edge to edge. Bottom: the black platform with "Bhaar means load.",
four plate buttons and Strip.
**1440 px.** The same poster: letters about 470 px tall across the full width, plates 300 px across in front of
the B and the R. The platform is one row: line, read-out, plate buttons, "Book a free trial".

**Signature moment.** Arrival: the letters stand up from the platform, the bar falls from above the screen and
lands on them (dip, rebound, chalk), then a third pair of plates slides on. Three springs: squat depth of the
letters, droop of the bar ends, see-saw tilt; mass grows with the load, so a heavy bar rings slower and longer.
Plates land left then right 80 ms apart. Weight/width axes move for ~300 ms after a landing (critically
damped); the ringing is transforms only. Press and hold on the bar (mouse, finger, Space) to push it down;
a mouse crossing the bar plucks it. The screen is pinned for one more screen of scroll: the bar is lifted off
the word and out of the top, and the letters spring back tall and light; scroll back and it lands again.
No WebGL / `?q=low`: the same physics with a flat bar and plates. Reduced motion: one still render of the
settled state, no pin, and buttons that change the load without animation.

**Below.** Made objects carry the content, one idea of movement each. A two-row marquee of the lifts · the gym's
LED wall timer hangs in on chains with the visitor's own time, over today's classes as heavy blocks · prices are
painted on five kettlebells on a black platform (the dearer the plan, the bigger the bell); they are dropped one
after another and throw chalk · the kit as painted panels with the rack, platform, bench, bars and plates rising
into them · house rules on chalk, each with its object: the bowl tips level, a plate rolls in along the line, a taped
phone stands up, a loaded bar slides onto the safety arm, a kettlebell comes down on a phone · coaches on signal
yellow: no faces, only what each one hangs on the steel rail, swinging as you scroll or brush past · the last bell
says ₹0 and floats.

**Working feature.** `/timetable/` week grid (desktop) and day view (phone), filters for class, level and
coach, now/next from the real clock. `/plans/` plan finder: goal, experience, days, budget → plan, price,
first month, which classes. `/trial/` trial booking (demo, validated, sends nothing).

**Pictures.** The hero barbell is modelled in code and drawn live in a worker, so the page's own thread stays free.
Everything below it is one Blender scene file (`blender/kit.py`), same light, same plates. No photographs, no people.

**Different from neighbours.** The only site whose hero is a physics toy made of its own name; the only
single-typeface site; cobalt + black, square and heavy where salon, cafe and weddings are soft.
