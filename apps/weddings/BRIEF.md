# Chaar Rasmein — design brief (weddings, crafted, raised)

**Idea.** A poster that moves. The first screen is a decorated stage in one saturated colour, with the ceremony's
name set as large as the screen allows and the decor hanging in front of it. Choosing Haldi, Mehndi, Sangeet or
Reception strikes the set and dresses the same stage again. Nothing is a photograph: every ornament is drawn in SVG,
layered, lit and given weight.

**Colours (one committed ground per ceremony).**
- Haldi: turmeric `#FFC72C` with thrown-turmeric splashes `#FFB000` / `#FFDB52`, name in rani `#B5124E`, ink `#3B1206`.
- Mehndi: pista `#D3E29A`, name in leaf ink `#1E3813`, henna line `#8C3410`.
- Sangeet: night rani `#5A0A31`, name lights up from `#8A2458` to `#FFE9D6`, bulb gold `#FFC95C`, mirror `#EDE8F5`.
- Reception: emerald hall `#0B3A2E`, name lights up from `#1F5A49` to gold `#F0C35A`, ivory `#FBF1DC`.

**Type.** Gloock 400. The name is sized per word so it spans the screen: one line on desktop
(`min(fs·1vw, fs·1.42svh)`, 39 for Haldi down to 20.5 for Reception, about 500 px tall letters at 1440), two lines
on a phone (Hal/di, Meh/ndi, San/geet, Recep/tion, 30–55vw). Instrument Sans for the few lines of text. Tabular
figures on every amount.

**First screen, 390 px.** Bar with the wordmark. Marigold strings drop from the top edge in a V (long at the
edges), over the two-line name, which rises letter by letter. Turmeric splashes land behind it. One line of copy,
one button, three diyas lighting in turn, and the four ceremony tabs across the foot of the stage.

**First screen, 1440 px.** The name fills the width behind a full valance of 30 strings (12 flowers at the edges,
3 in the middle). Seven diyas light one by one at the lower right; the line and the button sit lower left; the
four tabs, each with a strip of its own palette, close the stage.

**Signature moment: the change-over.** A tab strikes the old set (lifts and fades), a scalloped cloth in the new
colour falls across the whole screen (0.86 s) and the palette, name and ornaments swap behind it. Then the new set
arrives its own way: haldi strings drop and swing, turmeric splats; mehndi mandalas and a paisley vine draw
themselves stroke by stroke; a mirror ball drops in at the sangeet, festoon bulbs come on along the wire and the
ball throws a slow wheel of light; at the reception a chandelier is lowered and its six candles are lit in turn,
the name warming from dark to gold.

**Weight.** Everything that hangs is a damped pendulum driven by a small physics loop: longer strings swing slower,
the lower half of a garland is a second joint that lags, the air moves them a little, and the pointer, a finger or
a scroll pushes them. Reduced motion: no loop, no cloth, the finished set as a still.

**Scroll.** Four full-screen scenes, one per ceremony in its own colours, each sliding over the one before
(sticky stack) with its own entrance for the name: dropped, drawn left to right, lit, bloomed. Each carries its
ornaments, what goes up, the hours and a typical figure. The first scene does not repeat the first screen: it is the
haldi morning, a brass parat seen from above whose three rings turn and open with the scroll. Then an empty haveli
courtyard, seen through a cusped arch, is dressed in four steps (how we work: the call, the frame, the flowers, the
last chair), then the cost block: a rupee range in numerals up to 210 px that counts as guests and city change, on three blocks with
hard shadows that press. The page ends with a wedding card drawn out of its envelope by the scroll, which holds the
contact details. The planner page uses the same blocks, and its total counts too.

**Feature.** `/plan/`: functions, guests, city, style; eight lines each with −/+ and an Include switch; the plan
lives in the URL, so Copy link, Share and WhatsApp send the exact plan; a demo enquiry that says it sent nothing.

**Avoided.** No glass cards, no gradients on dark, no numbered sections, no uppercase micro-labels, no pill
buttons, no stock photos of couples, no invented reviews or counts.
