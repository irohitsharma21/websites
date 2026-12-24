# Us Paar — design brief (travel, cinematic) — raised version

**Idea.** "Us paar" means the other side. The first screen is a poster that moves: the real mountains between
Kullu and Lahaul fill the screen edge to edge (a WebGL terrain built from open elevation tiles, lit by a low
afternoon sun, haze in the valleys, cloud shadow drifting), and US PAAR stands in the sky in tent orange,
enormous, BEHIND the ridge, so the snow peaks cut across the letters. Scroll and the camera leaves the poster,
drops into the Hamta valley and flies the actual route camp to camp; the altitude is a huge counting numeral.
At every camp a photograph opens out of the terrain through a growing circle and pushes in slowly.

**Colours.** Sky blue `#0F5FA8 → #86BDE3`, haze `#D3E4EE`, tent orange `#FF5A1F` (wordmark, route, buttons, the
whole dates section), night blue `#0A2A3A` (bars, dates and day sections), snow `#F3F6F7`, ink `#0F2029`.

**Type.** Bricolage Grotesque only (variable: wght, wdth, opsz). Wordmark 800 at 24.4vw (37vw on phones, two
lines). Altitudes and dates 800 condensed (wdth 75) up to 330 px. Headings 800, −0.045em. Body 16.5–20 px.

**First screen, 390 px.** Sky, US / PAAR in two lines of orange, the snow ridge rising over PAAR's feet, the
green valley falling away below; over the dark foot of the picture the line "Walk up one valley. Come down in
another.", the trek in one bold line, one orange button, a scroll cue. Clear bar on top.

**First screen, 1440 px.** Same picture wider: US PAAR on one line across the full width, the peaks
overlapping it; the line and button bottom-left on the shaded foreground.

**Motion.** Letters rise from behind the ridge on load (staggered, 1.25 s); the terrain is alive from the
first frame (cloud shadow, slow camera sway, pointer parallax on desktop). Scroll is the timeline: poster →
dive to Jobra → five legs, eased to rest at each camp, altitude counting; photo opens (circle mask) and
pushes in at each camp; the profile strip at the foot is the scrubber and camp-to-camp navigation. Below:
"Hampta Pass 2027" stands over a dawn view of Indrasan and Deo Tibba drawn from elevation data, the far range
rising behind the near ridge as you scroll; departures are orange blocks on night blue below it; the map draws
its own route; a photo wipes open; the other treks are six posters edge to edge, each with its own sky and its
own real ground, the altitude climbing from behind the ridge. One curve: `cubic-bezier(.2,.8,.2,1)`.

**Fallbacks.** First paint and no-WebGL / low quality: the same views as transparent-sky stills captured from
the scene (so the wordmark is still behind the peaks), cross-fading camp to camp with the photos. Reduced
motion: the still poster only, no pinned scene; everything else is in the sections below.

**Working feature.** `/plan/` trip builder: trek, days, group size, fitness, month, add-ons → day-by-day
itinerary, cost per person, share link, enquiry (demo). Departure blocks and trek posters open it pre-filled.

**Pictures.** Terrain, texture, relief map, poster and stills are all computed from Mapzen/AWS Terrarium
elevation tiles in `scripts/`; five free-licence Unsplash photographs open at the camps (see ASSETS.md).

**Different from neighbours.** No other sample is a landscape you fly through; the palette is cold daylight
blue with one orange, and the navigation is an elevation profile.
