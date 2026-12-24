# Brief: main site (hub), second version, 25 Dec (after docs/RAISE.md)

**Idea.** A street at dusk, as a poster you can walk. Every shopfront is one sample business; the owner's line stands in the sky *behind the rooftops*; the road is wet and mirrors the lit windows. Scrolling walks you along the street, shops light as you reach them, a tap opens that sample. A busy client never has to play with it: Street | List, a business-type picker and WhatsApp / Call / Email are on the first screen.

**Why it is his studio and not a sample.** No sample is a place made of all the others. It is unlike his own site (black, sci-fi, 3D): this is warm, night-blue and lamp-yellow, a model street, plain words.

**Colour (committed, whole screens).** Night `#0a1220` · dusk `#0E1A2F`, `#213657` · ember horizon `#f08a4b` · lamp `#FFB52E` (the one light: anything active is lit) · cream type `#fff3da` · ink `#121722`. Services use solid fields (navy, lamp, ember, green-night); "How I work" is a full lamp-yellow field. No glass, no gradients except the sky itself.

**Type.** Funnel Display 700 for lines (the hero line is about 6.5vw on wide screens, 14.6vw in four lines on a phone), Funnel Sans for text. Square-shouldered 6 px buttons.

**First screen, 390 px.** Top: name, call, email, WhatsApp. Four giant lines "Every shop / on this street / is a website / I built." rise from behind the rooftops. The lit street fills the lower 56% with its reflection on the wet road; a scooter's headlight passes; on the road: Street | List and "Your business type".

**First screen, 1440 px.** Same poster, the line in two rows across the full width with the tallest roofs in front of its baseline; five shops lit one after the other in the first second; lamp posts and a parked cycle in front with parallax; a console on the road (who he is, Street | List, picker, previous / next).

**Motion, one idea per section.**
- Street: pinned, scroll = walk (drag, swipe, arrow keys, previous / next); shops ignite three different ways; hover or press lifts and lights a shop and shows what it is; haze drifts, stars twinkle, a scooter passes.
- Samples: a wall of moving previews (clips play in view or on hover), filters, cards grow into the sample page.
- Services: a deck of four coloured panels that slide over each other, each with a working miniature (site frames, an assistant that really answers from this site's words, a call with a waveform, a booking flow).
- How I work: a lamp-yellow road; each step's street lamp switches on as you reach it; on wide screens the road runs sideways with the scroll.
- About: his own shop on the street, lit. Contact: horizon, one huge line, three big actions.
- No JavaScript / reduced motion / weak device: the still poster, every shop lit, street swiped by hand, no pinned scenes.

**Pages.** `/` · `/websites/` (the wall) · `/websites/<slug>/` (clip in a desktop frame + phone frame, what it does, what can be added, View website, WhatsApp) · 404.

**Pictures.** All made here: the street is modelled and rendered in Blender (`blender/street.py`, lights off and lights on, same camera), cut into per-shop tiles with a mirrored wet road by `blender/tiles.mjs`; previews are recordings of the samples. No stock, no photographs of people. See ASSETS.md.

**Honesty.** Samples are concepts for fictional businesses and are labelled so; his own portfolio is the one entry marked real work. No clients, testimonials, awards, ratings, numbers or reply-time promises. Employer not named.

**Avoid-list, checked.** Cream + serif + terracotta: no (night blue, lamp yellow, sans). Purple/blue gradient on dark: the only gradient is the dusk sky, navy to ember. Glass cards: none, panels are solid. "01 / 02 / 03": none. Tiny uppercase label over headings: none. One italic accent word: none. Pill buttons: none (6 px). Three equal icon cards: none (four large panels with working miniatures). Emoji icons: none. Same fade-up everywhere: each section has its own move. Body text on a busy picture: captions sit on the sky, controls on solid night panels. Centred hero with two buttons: no, the line is part of the picture and the controls are on the road. Vague copy: each line says what a client gets.
