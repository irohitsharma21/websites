# Us Paar — design brief (travel, cinematic)

**Idea.** "Us paar" means the other side. The site is one pass crossing told as a flight: you scroll, and the
camera flies the real Hampta Pass route over real terrain (Mapzen/AWS Terrarium elevation tiles), from the green
Kullu side at Jobra, up the Hamta nala, over the 4,270 m pass and down into dry Lahaul at Chhatru, easing to a
stop at every camp. The elevation profile of the trek is the page's scrubber: a tent-orange marker walks along
it as you scroll, and tapping a camp on it flies there.

**Colours.** Snow `#F3F6F7` (page), paper `#FFFFFF`, ink `#0F2029`, glacier `#1E6F8C`, ice `#CFE6EE`,
deep `#0B3B4F`, tent orange `#FF5A1F` (route line, marker, primary button, nothing else), meadow `#4F7446`.
Text tones are ink at 100 / 78 / 66 %. Dividers ink at 14 % and 28 %.

**Type.** Bricolage Grotesque only (variable: wght 300–800, wdth 75–100, opsz). Display 700 at
`clamp(34px, 7.6vw, 84px)`, tracking −0.035em, line-height .95. Altitudes are set condensed (wdth 75, 800) and
very large with tabular figures. Body 400 at 16–18 px, 1.5. No uppercase micro-labels, no numbered sections.

**First screen, 390 px.** Solid snow bar (logo "Us Paar · Himalayan treks", Plan a trip). Terrain view takes the
top 54 svh: morning light up the Hamta valley from Jobra, orange route line running ahead. Under it, on solid
snow (never over the picture): the headline "Walk up one valley. Come down in another.", one line of what it
is, and the elevation profile strip with the camps. Nothing centred.

**First screen, 1440 px.** Split: a 440 px snow column on the left (headline, lede, the day card that swaps at
each camp), terrain fills the rest edge to edge; the profile scrubber sits in the column foot.

**Motion.** Scroll position is the timeline: camera on a spline over the route, eased to zero speed at each
camp, damped so it glides to rest; renders only while something moves. Day cards swap with a short masked
slide; altitude digits roll. One curve everywhere: `cubic-bezier(.2,.8,.2,1)`. Reduced motion / low quality /
no WebGL: the same six stops as rendered stills that cross-fade, with the same profile and cards.

**Signature moment.** Terrain mesh from a 16-bit height grid; colour texture computed in Node from the DEM
(altitude- and slope-based meadow / rock / scree / snow, sun shading with cast shadows, sky occlusion, noise
break-up), no boundary lines, no labels baked in. Route computed on the DEM along the valley floors, camps at
their real positions; little orange tents at camps; haze to the horizon.

**Working feature.** `/plan/` trip builder: trek, days, group size, fitness, month, add-ons (Delhi–Manali
Volvo, mule/porter, gear rental, acclimatisation day) → day-by-day itinerary and cost per person; shareable
link (state in the URL); enquiry form (demo).

**Pictures.** All generated from open elevation data in `scripts/terrain.mjs`; stills captured from the same
scene. No stock photos.

**Different from neighbours.** hotel = photoreal valley, serif, sky colours; jewellery = oxblood product;
garage = red/concrete exploded part; realestate = dusk + blueprint lens; interiors = sage room. This one is
cold daylight, snow-white and one orange line, a map-maker's site: data-drawn terrain, a profile as navigation.
