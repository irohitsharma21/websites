# Pheri — design brief (saas), raised version (docs/RAISE.md)

**Idea.** A "pheri" is the round a delivery boy does every day. The first screen is a poster that is also the
product: a lime field, the name set the full width of the screen, and a little 3D town standing on the letters.
Scooters ride the solved round through its streets. The town is the working planner: tap a crossing to drop a
stop, drag stops, send out one, two or three riders.

**Colour.** Lime `#B6F000` as a whole wall (first screen, price section) and as the only accent on the deep
ground `#0D1117` everywhere else. Town: asphalt `#1A212B`, pavements `#C5CCD6`, buildings white / pale grey with
a few lime and ink ones, park `#8FC46A`, talab `#5BB5F0`. Riders: lime, blue `#2B59FF`, vermilion `#D63E17`
(lighter tints of the last two on the dark streets).

**Type.** Onest, one variable file. The name at 31–45vw, weight 800, −0.075em. Section heads 800 at up to 72 px,
struck-through words at up to 118 px, the price at up to 460 px. Body 16–17/1.5. Rectangular buttons, 8–10 px corners.

**First screen, 390 px.** Name across the top, the town tilted under it (buildings overlap the letters), one
line of copy, the hint/selection strip, and a dark dock: riders 1/2/3, as written / Pheri's order, distance,
time, fuel, add and reset. **1440 px.** Name top-left across two thirds, isometric town right of centre over the
letters, the line bottom-left, the dock along the bottom.

**Motion.** Entrance: the flat plan that is in the HTML tilts into the isometric town while the buildings grow
outwards from the shop (1.9 s). Always: scooters ride the round and draw it behind them; stops land with a
bounce. Scroll (pinned, 300vh): the camera orbits and comes down through three scenes — 7:30 the stops appear
as they were written, 7:32 the round draws itself while the kilometres count down, 7:33 the camera goes
overhead and the rider's WhatsApp list types itself on a phone. The town is fitted to the free space
beside or above the words, so every pin stays on screen; long lists (up to 14 stops) are shortened, then set smaller.
Below: a pinned blue scene where one 3D scooter rides an endless road past a giant trade name and its load is swapped
for each of six trades; four rendered objects (pin, traffic light, khata, lamp) that topple as their word is struck;
a lime price wall. One easing curve. Reduced motion or no WebGL: the flat plan stays and is the planner;
the three scenes are plain blocks.

**Working feature and pages.** `/` planner (add, remove, drag, keyboard, riders, before/after, WhatsApp list with
a real wa.me link and copy) · `/pricing/` monthly/yearly toggle, rider stepper, table, FAQ · `/docs/` docs with
in-page search and anchors · `/start/` demo sign-up · `/og/` share image · custom 404.

**Pictures.** No photographs. The town, the scooter and the four toppling objects are built in three.js from the same street grid as the flat SVG plan
(`components/MapArt.tsx` → `components/town.ts`); no models, textures or HDRIs are downloaded.

**Different from its neighbours.** The only lime site, the only one whose hero is a town you can re-plan, and
the only one where the product's own output (a WhatsApp list) is the last scene of the scroll.
