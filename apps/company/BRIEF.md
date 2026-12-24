# BRIEF — company · Uttarpath Group (raised version, 25 Dec)

**Idea.** North India at night, seen as a map of light. Uttarapatha is the old northern road; the first screen
is that road and its branches glowing on deep green-black, with consignments travelling along it as points of
amber light. The name UTTARPATH runs the full width behind the network so the lanes cross the letters. The map
is also the working tool: pick two cities and a bright consignment is sent down the route while the distance and
driving time count up.

**Colour pair.** Night green-black `#04130F` (panels `#0A211A`) with amber `#FFB020` for anything that is "your
consignment": the selected lane, the destination, primary buttons, the figures band. Lanes and hubs are mint
light `#4FE3BC` / `#B6FFE7`. Text `#EAF2EE`, `#B9C9C2`, `#8FA39B`. The wordmark behind the map is `#1D7560`.

**Type.** Red Hat Display 700–900 for display (wordmark fitted to the full width with SVG textLength; panel and
place names up to 11 rem, tracking −0.055em), Red Hat Text for reading. Tabular figures everywhere numbers move.

**First screen, 390 px.** H1 and one line; then UTTAR / PATH stacked edge to edge with the network of light
drawn over it (hubs named); From / To selects and the read-out directly below.

**First screen, 1440 px.** H1 top left; UTTARPATH across the whole width; the network fills the right two
thirds and crosses the letters; planner and read-out bottom left; one amber button.

**Motion.** The network comes on from the north-west in about two seconds (lanes, then towns), the first
consignment leaves when it is lit, hubs pulse, towns twinkle, ambient consignments run every lane. Read-out
numbers count. Buttons lift with an amber glow. One curve: `cubic-bezier(.2,.7,.2,1)`. Reduced motion: one still
frame of the lit network, no pinned scene, no ticker, film posters only.

**Scroll, section by section.** (1) Amber field with four figures that count up. (2) Pinned scene, 430 svh: the
camera rides with one part load from Ludhiana to Kanpur, scrubbed exactly by scroll; day and time, place and a
kilometre counter change beside it. (3) Four services as full-screen filmed panels one after another
(highway at night, warehouse aisle, cold vapour, loaded delivery van), each with its name set huge.
(4) The trunk cities run past as an outlined ticker above the story of the name. (5) Openings. (6) "Tell us the
lane.": an amber wall where the company's own truck drives in with the scroll, lettered with the lane the visitor
picks; change a city and it leaves and returns with the new name. The enquiry form opens with that lane filled in.
The header folds to a compact bar after the first screen and stays, with Contact in amber.

**Working feature and pages.** `/` · `/services/` · `/network/` (SVG lane planner with layer filter, table view,
locations) · `/careers/` (function, city, experience filters, URL-synced) · `/careers/<slug>/` (demo application)
· `/contact/` (demo freight enquiry) · `/og/` · custom 404. All in the same night palette.

**Pictures.** The network is drawn on a 2D canvas from `content/network.ts` (real coordinates, no boundary
lines). Four free-licence Pexels clips, graded as one set, re-encoded to 7-second silent 720p loops; credits in
ASSETS.md.

**Different from the neighbours.** The only sample whose subject is a living map; night green and amber are used
by no other sample; type sits behind a data drawing rather than a product render or a photograph.
