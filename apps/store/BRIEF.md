# Peeli Batti — design brief (store, crafted)

**Idea.** "Peeli batti" is the warm yellow bulb people ask for at the electrical shop. The site opens at dusk:
a plum room, twelve unlit lamps. Every lamp has a real wall switch. Flick one and that lamp comes on (a
pixel-aligned second render), warm light spills on the page around it, and as more lamps go on the whole page
moves from dusk plum to lamp light. Three lamps on and the room is properly lit: the page turns to warm paper
with dark text. The shop remembers which lamps you left on.

**Colours.** Dusk plum `#3B2F4A` (level 0) → `#47344B` → `#57394A` → lamp light `#E9BF82` → `#F6DDAE`.
Ink: cream `#F6ECDD` on the dark levels, plum-black `#2B2136` on the light ones (contrast ≥ 7:1 at every
level; the flip happens between two levels, never on a mid-tone). One accent, the yellow light `#FFC64A`,
used only for state (on, selected, cart count). Switch plates are ivory bakelite `#EFE6D6`.

**Type.** Outfit only (variable). Display 300–400 at `clamp(40px, 9vw, 112px)`, tracking −0.035em, line-height
0.95; body 400 at 16–17px/1.55; prices 500 with tabular figures. No uppercase micro-labels, no numbered labels.

**First screen, 390 px.** Bar (wordmark left, shop + cart right). Left-aligned headline "Switch on the yellow
light." over two short lines of copy, then one large square niche with the cane pendant and its switch plate
overlapping the bottom-right corner; a line under it counts lamps on. No buttons other than the switch.

**First screen, 1440 px.** Asymmetric 5/7 grid: headline and copy on the left, sitting low; the pendant niche
on the right at ~600 px with a second small niche (the opal globe lamp) stepping down beside it, each with its
own switch.

**Motion.** One curve `cubic-bezier(.22,1,.36,1)`. The switch rocks in 140 ms with a small overshoot; the lamp
"catches" like a filament (two quick flickers over 420 ms) and the glow blooms outward 700 ms; the page level
eases over 900 ms. Lamps left on from the last visit come back on when the page loads, and the page level is restored before first paint. Reduced motion: plain
200 ms cross-fades. Nothing else scroll-animates.

**Signature moment.** Twelve invented lamps rendered in Blender (Cycles) from one camera each, off and on.
The switch is a real `role="switch"` button. Lit lamps pour a radial warm wash over nearby page surfaces, and
`html[data-lit]` steps the page palette.

**Working feature.** A whole shop: `/shop/` (search, filters by type, material, room and price, sort),
`/lamp/<slug>/` (finish, shade, cord and bulb variants change price and stock), `/cart/` kept on the device,
`/checkout/` (address + a payment method choice only, PIN-code delivery estimate), `/order/` summary, `/help/`
(delivery, returns, bulb fitting, care). A lazy-loaded automated assistant answers from the same content
files and can open a lamp or add it to the cart.

**Pictures.** All twelve lamps: `blender/lamps.py` (one parametric script), Poly Haven HDRI for reflections.
No photographs.

**Different from its neighbours.** The only sample whose page colour is controlled by the visitor; a single
geometric sans, no serif, no photography, product renders on plum, a skeuomorphic switch as the one ornament.
