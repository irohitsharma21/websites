# Saleeqa — design brief

North Indian fine dining, Sunder Nagar Market, New Delhi. Crafted tier. Fictional business.
"Saleeqa" (सलीक़ा): doing a thing with grace and good order. "Saleeqe se parosna" is to serve a meal properly.

## The idea

The page is the tablecloth. The whole site sits on one flat peacock-green cloth; the menu is printed on the
calm part of it, and beside it a pool of light falls on the table itself, seen from directly above, the way a
guest looks down at their place. Move through the menu and the table is re-laid for the dish you are on:
beaten-copper platter and a charcoal sigri for kebabs, a tin-lined handi for nihari, a cloth-lined basket for
bread, a clay shikora for phirni. Because every picture is the same table, same camera, same evening, only the
things that differ change, so it looks as if a waiter you cannot see is doing the work.

The first picture is the table before service: a hammered brass cover over the centre dish. The cover lifts
towards you a moment after the page loads, and comes down and lifts again each time a new course arrives. When
the filters leave nothing to serve, the covered plate comes back.

## Colours

| Role | Hex |
|---|---|
| Cloth (page) | `#0F4C45` peacock green |
| Deep cloth (bars, panels, footer) | `#0A3833` |
| Shadow (deepest) | `#06211F` |
| Ivory (text) | `#F4EDE0` at 100 / 82 / 70 % |
| Brass (accent, state, prices) | `#E3C272` text, `#C9A24B` lines, `#F3DC9A` highlight |
| Veg mark / non-veg mark | `#2F9E4F` / `#A4472A` on an ivory tile (the standard Indian marks) |
| Ember (errors, heat marks) | `#FF9A70` |
| Booking slip | ivory card `#F4EDE0` with peacock ink, the one light surface on the site |

No cream page, no terracotta, no gradients, no glass.

## Type

- **Rozha One 400** (Latin + Devanagari): wordmark, headline `clamp(46px, 4.7vw, 84px)`/0.98 on desktop and
  `clamp(29px, 8.3vw, 46px)` on phones, course titles `clamp(27px, 3.3vw, 44px)`, dish names
  `clamp(20px, 1.75vw, 26px)`. Course titles carry their Hindi form (सिगड़ी, हांडी, दाल, तंदूर, दम, मीठा) in brass.
- **Mukta 400 / 600**: descriptions 16.5–17 px/1.5, small print 14.5 px, prices 600 with tabular figures.
- No uppercase micro-labels, no italic accent word.

## First screen

- **390 px**: slim bar (wordmark, Menu, Find us, "Book" button). The headline in two lines and one line saying
  when the kitchen next opens. Under it the table picture, full width (about 37 % of the screen), sticky. Then
  the course tabs and the Filter button (sticky under the picture) and the first dishes with prices. Scrolling
  the list moves a reading line through the dishes; the table follows. Tap also selects.
- **1440 px**: two columns on the cloth. Left 46 %: headline, one sentence, opening line, course tabs and
  Filter, then the menu (course by course, long). Right 54 %: the table, sticky for the whole menu, not a
  framed photo but a lit area whose edges melt into the page, with a caption of what has been laid. Hover,
  focus or arrow keys move through dishes; with the mouse elsewhere the reading line does it while you scroll.

Not a centred hero, no two buttons, no text on the picture.

## Motion

One curve everywhere: `cubic-bezier(.2, .8, .2, 1)`. Table cross-fade 460 ms between pixel-registered frames.
Cover lift 950 ms (scale up towards the camera, drift, fade) with its shadow spreading and fading; the drop
before a new course takes 380 ms. Active dish: a brass hairline draws down its left edge in 450 ms and its
name turns brass. Course tab underline slides in 550 ms. Reduced motion: frames swap with a 160 ms fade, no
cover lift, no smooth scrolling. No scroll library: native scrolling only.

## Signature moment

The changing table (above). 30 frames rendered from one Blender scene (1 covered, 1 empty, 28 dishes) and the
cover alone as a transparent sprite.
Hover on desktop, scroll focus-line / tap on phone, ↑ ↓ on keyboard (roving focus inside the menu).

## Working features and pages

- `/` — menu with filters that really filter: diet (all / vegetarian / Jain / non-veg), spice (any / mild /
  up to medium), leave out (dairy, nuts, gluten, fish, mustard). Count of matches, designed empty state
  (the covered plate returns). Then hours, where it is in words, private dining, how to book.
- `/book/` — table booking demo: date (30 days, Mondays closed), lunch only Sat–Sun, time slots that respect
  opening hours and the clock (45-minute lead today), party size, occasion, seating, name, mobile, notes.
  Validation, closed/sold-out empty states, error state, success slip that can be shared (WhatsApp, copy,
  calendar file). Clearly a demo; sends nothing.
- `/menu/` — the full menu on one printable page (adds drinks and the tasting menu).
- `/og/` (share image source, noindex), custom 404 (the cover lifted on an empty plate).

Left out on purpose: a map (the location is given in words: landmarks, Metro, parking), photographs of people,
reviews, awards, ratings.

## Pictures

All from `blender/table.py` (Cycles): procedural linen, lathe-turned brass, copper and kansa, a diya flame as
the key light, food built from simple generators (sauces, grains, patties, breads) seen from above in low warm
light. Poly Haven studio HDRI for reflections only. No photographs, no people, no logos. `blender/grade.mjs`
then nudges each frame's border to the exact page colour so the picture has no visible edge.

## Different from its neighbours

Only site that is dark green and brass; only one with a top-down fixed-camera table; Rozha One appears nowhere
else. `cafe` is butter-yellow and clock-driven, `hotel` is a scroll-through sky, `store` lights the page with
lamps, `weddings` redecorates by function. Here nothing moves but the things on the table.
