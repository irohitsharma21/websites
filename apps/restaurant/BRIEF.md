# Saleeqa — design brief (as built, after the "raise the bar" pass)

North Indian fine dining, Sunder Nagar Market, New Delhi. Crafted tier. Fictional business.
"Saleeqa" (सलीक़ा): doing a thing with grace and good order. "Saleeqe se parosna" is to serve a meal properly.

## The idea

The screen is the table, seen from directly above, the way a guest looks down at their place. The first screen is a
poster: a dark peacock-green cloth in candle light, SALEEQA in monumental letters lying across it, and the place
setting on top of the letters: the diya sits on the S, the tumbler on the last A, the covered thali cuts into the
two Es, the spoon crosses the Q. Everything on the table is a cut-out with its own shadow, so the shadows fall on
the letters. On a phone the whole table is turned a quarter: the name runs down the right edge and the plate
bleeds off the left.

Scroll and the table is served. The cover lifts towards you, the name sinks into the cloth, and six courses arrive
one after another: each setting turns a few degrees and settles while a dark menu card lying on the table gives the
dish, one line and the price in large type. Then the full menu, where the table beside the list is re-laid for
whichever of the 28 dishes you are on.

## Colours

| Role | Hex |
|---|---|
| Cloth (page) | `#0F4C45` peacock green |
| Deep cloth (bands) | `#0A3833` |
| Shadow (poster vignette, cards, booking panel, footer) | `#06211F` |
| Ivory (type) | `#F4EDE0` at 100 / 82 / 70 % |
| Brass (accent, state, prices) | `#E3C272`, highlight `#F3DC9A`, lines at 34 % |
| Candle | `rgba(255,176,92)` glow, screen-blended, flickering |
| Veg / non-veg marks | `#2F9E4F` / `#A4472A` on an ivory tile (the standard Indian marks) |
| Ember (errors, heat marks) | `#FF9A70` |
| Booking slip | ivory card with peacock ink, the one light surface |

Deep colour across whole screens. No cream page, no terracotta, no gradients as decoration, no glass.

## Type

- **Rozha One 400** (Latin + Devanagari): the name at 17.4vw across the cloth (14.6svh, vertical, on phones), dish
  names on the menu card `clamp(38px, 4.3vw, 72px)`, section titles `clamp(34px, 4.6vw, 72px)`, the Hindi line
  of the interlude up to 190 px. Course titles carry their Hindi form in brass.
- **Mukta 400 / 600**: descriptions 16.5–17 px/1.5, small print 14.5 px, prices 600 with tabular figures.
- No uppercase micro-labels, no italic accent word, no numbered labels.

## First screen

- **1440 px**: full-bleed table. SALEEQA spans the width at the top third; diya, tumbler, covered thali and cutlery
  overlap it. Bottom left: one line of what it is and where, with tonight's opening time. Bottom right: "Book a
  table" and the scroll cue. The header is clear over the poster and turns solid after it.
- **390 px**: the same table turned 90°. The covered thali fills four fifths of the width and bleeds off the left
  edge, the name runs top to bottom down the right, the candle is in the top corner. Line, opening time and the
  button sit on the dark lower edge.
- Moving from the first second: letters rise one by one out of a blur, the setting eases into place, the candle
  glow flickers for as long as the poster is on screen; on a mouse the layers shift by depth.

## Scroll, section by section (each has its own idea)

1. **Poster → service** (pinned, about five screens): cover lifts and fades; name dims to a watermark; six settings
   arrive in turn (rotate from −11° and settle, the one before turns away), steam drifts over the dish, the menu
   card swaps dish, line and price; six brass ticks keep count.
2. **Menu**: sticky table picture cross-fades between 28 registered frames as the reading line (or the mouse, or
   ↑ ↓) moves through the list; the cover drops and lifts between courses; every row has its own round picture.
   Filters: diet, heat, leave-out; count; designed empty state (the covered plate returns).
3. **Interlude**: the biryani opens through a round window that grows as you scroll, turning as it grows, with
   "सलीक़े से परोसना" in brass.
4. **Below the menu, five sections with five different makes**: *Dastarkhwan*, nine dishes on a green runner that is drawn
   sideways past you as you scroll; *Hours*, the week drawn as a chart whose bars pour down, today and the present minute
   marked; *Find us*, the front door at dusk with its brass lamp lit, walking closer; *The Baithak*, one table for fourteen
   from above, down the side of a phone and across a desk; *How to book*, an ivory house card slid on to the cloth.
5. **/book/**: the reservation on a near-black green panel with candle warmth in one corner; the ivory slip fills in
   as you choose.

## Motion

One curve: `cubic-bezier(.2, .8, .2, 1)`. Scroll scenes are scrubbed by hand (requestAnimationFrame, no library).
Reduced motion: the still poster only (no pinned scene, no flicker, no steam), frames swap with a 160 ms fade.

## Working features and pages

- `/` — poster, course scene, menu with real filters, interlude, practical bands.
- `/book/` — table booking demo: 30 days, Mondays closed, lunch Sat–Sun, slots that respect opening hours and
  India time (45-minute lead today), party size (7–8 only at the edges of service, 9–14 in the Baithak), occasion,
  seating, name, mobile, note. Validation, closed / sold-out / gone-for-today states, error state, success slip to
  share (WhatsApp, copy, calendar file). Clearly a demo; sends nothing.
- `/menu/` — the full menu on one printable page (adds drinks and the long menu).
- `/og/` (share image source, noindex), custom 404 (the cover lifted on an empty plate).

Left out on purpose: a map (the location is in words), people, reviews, awards, ratings.

## Pictures

All from `blender/table.py` (Cycles): procedural linen, lathe-turned brass, copper and kansa, a diya flame as the
key light, food built from simple generators. 30 registered frames for the menu; 9 cut-outs (transparent film,
cloth as shadow catcher) and the cover sprite for the first screen. Poly Haven studio HDRI for reflections only.
No photographs, no film, no people, no logos.

## Different from its neighbours

The only site that is a table seen from above; the only one in dark green and brass; Rozha One appears nowhere
else. Nothing moves but light, steam and the things on the table.
