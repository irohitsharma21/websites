# Peeli Batti — design brief (store, crafted)

**Idea.** "Peeli batti" is the warm yellow bulb people ask for at the electrical shop. The site opens at dusk:
a plum room, unlit lamps hanging in front of the shop's name. Every lamp is a real switch. Flick one and that lamp comes on (a
pixel-aligned second render), warm light spills on the page around it, and as more lamps go on the whole page
moves from dusk plum to lamp light. Three lamps on and the room is properly lit: the page turns to warm paper
with dark text. The shop remembers which lamps you left on.

**Colours.** Dusk plum `#3B2F4A` (level 0) → `#47344B` → `#57394A` → lamp light `#E9BF82` → `#F6DDAE`.
Ink: cream `#F6ECDD` on the dark levels, plum-black `#2B2136` on the light ones (contrast ≥ 7:1 at every
level; the flip happens between two levels, never on a mid-tone). One accent, the yellow light `#FFC64A`,
used only for state (on, selected, cart count). Switch plates are ivory bakelite `#EFE6D6`.

**Type.** Outfit only (variable, 300 to 700). The name is the poster: PEELI BATTI at weight 700, 34.5vw on a
phone (two stacked lines) and 16.6vw on a desk (one line), tracking -0.035em, painted on the wall a shade
lighter than the room. Section headings 300 at `clamp(44px, 8.6vw, 132px)`, line-height 0.9; body 400 at
16 to 17 px; prices 500 with tabular figures. No uppercase micro-labels, no numbered labels.

**First screen, 390 px.** One dim plum room, full height. Four pendants hang from the top edge on their cords
(brass bell top-left, the big cane dome right of centre at 66vw, the three opal globes lower left, the cane
lantern lower right), swaying, in front of PEELI / BATTI stacked edge to edge so the shades cut into the
letters. One line of copy bottom-left, a four-dot meter ("Dusk. Tap a lamp."), one button "Shop the twelve".

**First screen, 1440 px.** The same room. PEELI BATTI runs in one line across the full width; the dome (30vw)
hangs over EEL, the globes over BA, the bell over P and the lantern over the last T, each on a different
cord length. Copy and meter bottom-left, the one button bottom-right.

**Motion.** The pendants lower into frame on their cords in the first second while the letters rise one by
one; after that each pendant is a damped pendulum (requestAnimationFrame, paused off screen) that drifts, takes
a push from a passing pointer and kicks when it is switched. Switching one on: the bulb catches like a filament
(two flickers over 500 ms), a pool of warm light spreads on the wall and the letters inside the pool turn gold,
and the page palette eases one level warmer over 900 ms. Below: a line of huge type travels sideways with
the scroll, the room picture opens from a clipped inset, headings slide and straighten as they enter, the
"where is it going" rows come in from alternate sides, the middle column of the shelf lags behind the others.
All of it is CSS scroll-driven animation where supported, static otherwise. Reduced motion: still poster, no
sway, plain cross-fades.

**Signature moment.** The hanging lamps are the switches. Every lamp picture on the site is a Blender (Cycles)
render made off and on from one camera, so "on" is a second pixel-aligned picture, not a filter. `html[data-lit]`
steps the page palette; three lamps on and the page turns from dusk plum to lamp-light amber with dark ink.
A second picture, all twelve lamps in one rendered room, brightens in step with how many lamps are on anywhere
on the site and has one master switch.

**Working feature.** A whole shop: `/shop/` (search, filters by type, material, room and price, sort),
`/lamp/<slug>/` (finish, shade, cord and bulb variants change price and stock), `/cart/` kept on the device,
`/checkout/` (address + a payment method choice only, PIN-code delivery estimate), `/order/` summary, `/help/`
(delivery, returns, bulb fitting, care). A lazy-loaded automated assistant answers from the same content
files and can open a lamp or add it to the cart.

**Pictures.** `blender/lamps.py` (one parametric script): twelve lamps in their niches, four pendants as
transparent cut-outs for the poster, and all twelve together in one room; each off and on. Poly Haven HDRI
for reflections.
No photographs.

**Different from its neighbours.** The only sample whose page colour is controlled by the visitor; a single
geometric sans, no serif, no photography, product renders on plum, a skeuomorphic switch as the one ornament.
