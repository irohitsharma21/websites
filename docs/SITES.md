# Site notes for builders (the 17 after the standard-setters)

Each section adds direction to your row in `PROMPT.md`. Names, cities and name notes come from
`docs/brands.json` (always re-read it; never type a business name from memory). These notes are a starting
point: improve on them if you have a better idea, but keep the site clearly different from the other 19 —
different first-screen layout, palette, typeface and signature interaction. Never draw national or state
boundaries on any map (legally sensitive in India and not needed): plot places from real coordinates on a
plain ground and draw routes.

Blender is shared and runs one job at a time, so plan few, short renders.

---

## garage — cinematic

Row: one wheel corner (alloy, disc, caliper, suspension) comes apart as you scroll; each part opens its
service and price. Working feature: service estimate builder and slot booking. Bright workshop, concrete
`#C9CCCB`, red `#E1251B`; Saira Extra Condensed.

- Model the wheel corner in Blender (tyre with tread and sidewall detail, multi-spoke alloy with no badge,
  ventilated disc, caliper, hub and bearing, knuckle, coilover strut, lower arm). Bright daylight-studio
  workshop lighting on a concrete floor, crisp contact shadows. Pre-render the exploded-view move from ONE
  camera as a scroll-scrubbed sequence (lighter set for phones), export each part's screen position per
  frame to JSON so labels and hotspots track the parts exactly.
- Each part = a service with a real price list by car size (hatchback / sedan / SUV / premium): tyres and
  alignment, alloy repair and painting, brake pads and discs, caliper service, bearings, suspension,
  and detailing (wash, interior deep clean, ceramic coating, PPF) which needs its own honest place in the
  story (e.g. the alloy's finish, or a final "put back together and detailed" beat).
- Estimate builder: pick car size and services → itemised parts + labour + GST, time needed, pick-up/drop
  option, then slot booking (bay availability by day/time). Demo. A light, bright site: giant condensed type,
  hazard-stripe restraint, no dark "car site" clichés, no car-maker logos.

## hotel — cinematic (+ website assistant)

Row: one valley view moves from dawn to night as you scroll, and the page shows what a guest does at each
hour. Working feature: room and date booking with prices. Colours taken from the sky at that hour; Marcellus,
Figtree.

- "Aath Pehar" = the eight watches of the day. Eight stops on the scroll, one per pehar. Build the view in
  Blender: layered Kumaon ridgelines falling away to a far snow line, mist in the valleys, deodar and oak
  in the foreground, a corner of the terrace; a physical sky with the sun moving dawn → noon → dusk → night
  (stars, a few village lights, a lit window). Render the SAME camera at each pehar; cross-fade between
  neighbours with scroll (WebGL blend with a CSS cross-fade fallback). The page's ink, surface and accent
  colours are sampled from each render and interpolate with the hour.
- At each pehar: what a guest is doing (first tea on the terrace, the walk to the temple ridge, lunch from
  the kitchen garden, reading by the bukhari, the bonfire, the night sky) — short, specific, true to Kumaon.
- Booking: 3–4 room types with real differences, a proper accessible date-range picker, guests, weekday /
  weekend / season rates, meal plan, taxes line with its assumption stated, total, availability states
  (sold-out dates), enquiry-style confirmation. Demo.
- Assistant: rooms, tariffs, how to reach (nearest railhead, drive time), food, walks, weather by month,
  pets/children, cancellation; can start a booking with dates carried over.

## jewellery — cinematic

Row: a ring in real time with believable gem refraction, turned by hand. Working feature: choose metal,
stone, size and engraving; price updates. Oxblood `#2A0A10`, metal; Bodoni Moda.

- Real-time is right here (the visitor turns and changes the object). three.js: a ring built with care
  (comfort-fit band with real profile, prong or bezel setting, a correctly faceted brilliant/oval cut
  generated in code or modelled in Blender and exported as optimised GLB). Gem: real refraction with
  internal bounces and dispersion (e.g. drei `MeshRefractionMaterial` with a BVH, or your own shader);
  metals lit by a small studio HDRI (Poly Haven, CC0, kept small). Drag/swipe horizontally to turn with
  inertia; vertical swipes still scroll the page; keyboard arrows turn it.
- Poster first: a pre-rendered still (Blender or a captured frame) is the first paint and the fallback for
  low quality / no WebGL / reduced motion (offer a pre-rendered turntable sequence there).
- Configurator: metal (22k/18k yellow, rose, white gold, platinum), stone (type, cut, carat), ring size
  (Indian sizes with a "find my size" helper), engraving (shown on the inside of the band), price built
  from metal weight × stated indicative rate + stone + making charges + GST 3%, each line visible. Save and
  send as an enquiry (demo). No real hallmark/certificate numbers (see brands.json).

## travel — cinematic

Row: a flight over real mountain terrain along the actual route, stopping at each camp. Working feature:
trip builder: days, group size, difficulty, cost. Snow, glacier blue, tent orange `#FF5A1F`; Bricolage
Grotesque.

- "Us Paar" = the other side: build it around one real pass crossing (Hampta Pass from the Kullu side to
  Lahaul is ideal: Jobra → Chika → Balu ka Ghera → the pass → Shea Goru → Chhatru). Use REAL elevation data
  for the area (open terrain tiles in Terrarium format, e.g. the public "elevation-tiles-prod" set, are free
  and need no key — record source and attribution in ASSETS.md) and real coordinates for the camps.
- Either a real-time terrain mesh with a texture and lighting baked in Blender from the heightmap (snow
  above the snow line and on gentle slopes, rock on steep faces, meadow below; morning light) with the
  camera flying the route spline as you scroll and stopping at each camp, or a pre-rendered flight sequence.
  Pick what looks most real AND stays smooth on a mid-range phone. Provide stills + an elevation profile
  for low quality / no WebGL. Each camp stop: altitude, distance and hours walked that day, what the day is
  like. No boundaries on any map.
- Trip builder: choose trek, days, group size, difficulty/fitness, month, add-ons (Delhi–Manali transport,
  porter/mule, gear rental, extra acclimatisation day) → itinerary by day and cost per person; share link;
  enquiry (demo). A few other treks listed as plain facts.

## interiors — cinematic

Row: one room, one fixed camera. Change wall, floor, sofa and time of day, and the room changes
photorealistically. Working feature: save a look and send it as an enquiry. Plaster sage `#D5D8CF`;
Familjen Grotesk.

- Blender room with Poly Haven (CC0) furniture, wood and plaster textures. Do NOT render every combination:
  render per time of day (morning, afternoon, lamp-lit evening) a base plate plus separate layers with alpha
  for each wall finish, each floor and each sofa (object-masked renders that keep their own shadows and
  contact shading), then composite the chosen layers in the page (canvas or stacked images) with a designed
  transition (a wipe that follows the surface, not a plain fade). Check joins at 200% — no halos.
- One composition must work in portrait on phones and landscape on desktop (plan the camera for both).
- Save a look (named, kept on the device), compare two looks, share by link, and send the look with the
  enquiry: room type, city, size, budget band, timeline (demo). Show what the studio does and its process
  in a few true-sounding lines; fees as typical per-sq-ft bands if stated at all.

## portfolio — crafted

Row: the whole site is photographer's 18% grey, so only the pictures have colour. Images open from a contact
sheet to full screen without a cut. Working feature: filter by series, keyboard gallery, enquiry. Grey
`#777777`, black text; Schibsted Grotesk.

- The photographs must look like one person's work: 3–4 series of 8–12 pictures each from Unsplash/Pexels
  (free licence), chosen and graded as sets (e.g. hill towns in the off-season, hands at work in North
  Indian workshops, a wedding before the ceremony, still lifes). Credit every photographer in ASSETS.md and
  on a credits page, and say plainly that Ira Dhanoa is a concept and the pictures are licensed stock.
  No portrait presented as Ira.
- Contact-sheet language: frames, frame numbers, grease-pencil marks. Shared-element transition from the
  sheet to full screen and back with no cut (View Transitions API with a FLIP fallback), image decoded
  before the move so nothing pops. Full keyboard gallery (arrows, Home/End, Esc, focus returns to the
  frame), swipe on touch, series filter that re-lays the sheet smoothly, deep links per picture.
- Contrast on grey needs care: black text on `#777` passes for large text only — check every size with
  Lighthouse and adjust (e.g. true black, heavier weight, larger sizes) without leaving the grey idea.

## store — crafted (+ website assistant)

Row: every lamp has a switch. Turn lamps on and the page itself is lit by them. Working feature: full shop:
search, filters, variants, cart, demo checkout. Dusk plum `#3B2F4A` to warm light; Outfit.

- Render about a dozen invented lamps in Blender (table, floor, wall, pendant; brass, glass, cane, fabric),
  each from one camera twice — off and on — pixel-aligned, on a neutral ground that takes the page colour.
  In the page each lamp has a real switch (toggle, keyboard operable, a satisfying click of motion); lit
  lamps pour warm light onto nearby page surfaces, and the whole page moves from dusk plum toward warm
  light as more are on (text colours must keep contrast at every level). Remember which lamps are on.
- A complete shop: home, category/listing with search, filters (type, material, room, price) and sort,
  product pages with variants (finish, shade, cord, bulb warmth) that change price/stock, cart kept on the
  device, demo checkout (address and a payment METHOD choice only — no card or UPI fields), order summary
  page. Delivery, returns and bulb-fitting information written properly.
- Assistant: products, sizes, bulbs (B22/E27), delivery times, returns, care; can add an item to the cart
  or open a product.

## gym — crafted

Row: huge type that behaves like weight: it loads, bends and settles. Working feature: class timetable, plan
finder, trial booking. Cobalt `#1F3BFF`, chalk; Anybody.

- "Bhaar" means load. Type as the hero: Anybody is a variable font (width + weight) — let words take load:
  plates slide on and the line bends like a bar, compresses, rebounds and settles with real spring physics
  (mass, stiffness, damping), reacting to scroll, pointer/tap and to adding plates. Smooth at 60 fps, no
  layout thrash (animate with transforms / font-variation on a few elements only). A calm, legible settled
  state; reduced motion gets the settled state.
- No stock gym photos needed; if you use any picture it must be excellent. Chalk, knurling and plate
  graphics can be drawn.
- Timetable (week grid on desktop, day view on phone; filter by class type/level/coach; "now/next"
  highlight from the real clock), plan finder (goal, experience, days a week, budget → a plan with price
  and what a first month looks like), trial booking (demo). Membership prices in ₹, honest and specific.

## cafe — crafted

Row: "Out of the oven": the page follows the real clock and shows what is fresh now. Working feature:
pre-order with pickup time. Butter `#FFD65C`, cocoa `#3A1D12`; Bagel Fat One, Hanken Grotesk.

- "Pehli Khep" = the first batch. A bake schedule drives everything (bread and pav at dawn, puffs and
  patties mid-morning and again at 4, rusks and biscuits, cakes by noon…). The first screen states what
  came out of the oven and how many minutes ago, what is next and when, using India time whatever the
  visitor's timezone; it changes as the minute changes; closed and early-morning states are designed too.
  Let the visitor drag the day to see other hours (this is also how the owner demos it).
- Photographs of the bakes must be good and consistent (Unsplash/Pexels, graded as a set); pick the menu
  around pictures you can actually get. Indian bakery truth: puffs, cream rolls, rusks, fruit cake, pav.
- Pre-order: items can only be ordered for a pickup time after their batch is out; quantity limits per
  batch; pickup slot; order summary; demo. Whole-cake orders need a day's notice.

## salon — crafted

Row: hair-smooth ribbon motion that links service, stylist and time in one flow. Working feature:
multi-service booking with total time and price. Lilac grey `#CFC7D9`, tomato `#E8432E`; Syne.

- The booking IS the page. A ribbon made of many fine strands (canvas or SVG, eased like combed hair) runs
  from the chosen services to the stylist to the time, re-routing smoothly as choices change; it should
  feel silky, never springy or gimmicky, and stay smooth on a phone (cap strand count by quality level).
- Multi-service: add several services (cut, colour, keratin, facial, manicure, head massage…), running total
  of time and price, stylists filtered by who does all of them, time slots that fit the total duration,
  summary and confirmation (demo). Stylists are first names with drawn monograms — no stock portraits.
- Price list in ₹ with durations; a short, specific section on products/hygiene; opening hours.

## weddings — crafted

Row: choose functions (haldi, mehndi, sangeet, reception) and the page redecorates for each. Working feature:
budget planner by guests and city, shareable plan. Marigold `#F59E0B`, rani pink `#C2185B`; Gloock.

- "Chaar Rasmein" = four ceremonies. Each function is a complete redecoration of the same page: palette,
  pattern, ornament and motion of its own (haldi: marigold strings and turmeric yellow; mehndi: drawn
  henna line-work that grows; sangeet: evening, mirror-work and light; reception: flowers and candlelight),
  with a designed change-over between them (things are hung, drawn, lit — not a colour swap). Ornaments
  drawn as SVG by you; any photograph must be excellent and never presented as a real client's wedding.
- Budget planner: functions chosen, guests, city (Delhi NCR, Jaipur, Udaipur, Chandigarh, Lucknow, the
  hills), style level → itemised estimate in ₹ lakh ranges (venue, catering per plate, decor, photo/video,
  music, mehndi artists, makeup, planning fee) clearly marked as estimates; adjust lines; share the plan by
  link; send as an enquiry (demo). No invented couples, testimonials or counts.

## company — professional

Row: perfect grid, clear story, a precise network map. Working feature: services, locations, careers with
job filters. White, deep green `#00594C`; Red Hat Display.

- Uttarpath = the old northern road. A corporate site built on a visible, strict grid. The network map is
  the centrepiece: an SVG drawn from real city coordinates along the Grand Trunk Road corridor and its
  branches (Amritsar–Ludhiana–Ambala–Delhi–Kanpur–Lucknow–Varanasi, Jaipur, Dehradun, Chandigarh…), hubs,
  depots and cold-chain points, with lanes and typical transit times; keyboard and touch friendly, with a
  table view of the same data. No state or national boundary lines.
- Services (road freight, warehousing, cold chain, last mile) each explained with what is included and for
  whom; locations list with city-level addresses; careers with real-sounding openings and working filters
  (function, city, experience) and an application form (demo). No invented fleet counts, clients or awards:
  describe capability in words. Professional tier: no scroll effects.

## clinic — professional (+ website assistant)

Row: calm, large text, easy for older patients. Working feature: find a doctor by problem, book a slot,
English/Hindi. Cool white, navy `#12355B`, coral; Figtree.

- Designed for a 65-year-old on a phone: 18–20 px body minimum, big tap targets, plain words, high contrast,
  text-size control, nothing that moves unexpectedly. The whole site in English and Hindi (real, natural
  Hindi in Devanagari with a proper Devanagari font; correct `lang`; the choice is remembered).
- Find a doctor by problem: start from everyday words (fever, sugar, knee pain, child's vaccination, skin
  rash, tooth ache — and their Hindi) → department → doctors (fictional names, initials only, no photos,
  no registration numbers) with OPD days and fees → pick a slot → booking details → confirmation (demo).
  Emergency note: this clinic has no emergency department; what to do in an emergency.
- Assistant: timings, fees, departments, reports, home sample collection, parking, how to reach; can start
  a booking; never gives medical advice and says so.

## accountants — professional

Row: figures set beautifully, plain-language services. Working feature: GST, EMI and SIP calculators,
compliance calendar. Ledger green `#DCEBDD`, ink `#14281D`; IBM Plex Sans.

- Numbers are the design: tabular figures, aligned decimals, Indian digit grouping, ledger rules, totals
  that read like a well-kept book. Services in plain language (what you get, what you must give us, what it
  usually costs as a band).
- Calculators that are correct and state their assumptions: GST (add/remove GST, split CGST/SGST/IGST,
  common rates), EMI (amount, rate, tenure → EMI, total interest, a yearly schedule), SIP (monthly amount,
  expected return, years → invested vs value, with a clear "returns are not guaranteed" line). Results
  update as you type, are printable and shareable by link.
- Compliance calendar: the usual due dates through the year (GST returns, TDS, advance tax, ITR, audit, ROC)
  with who each applies to, "next due" worked out from today's date, filter by taxpayer type, and an
  "add to calendar" file made in the browser. State that dates are the usual statutory dates and can be
  extended by notification. No registration numbers.

## school — professional

Row: warm and organised, answers parents' questions first. Working feature: admission steps, fee estimate,
timetable. Sky `#BFE3FF`, navy, red `#D7263D`; Parkinsans.

- The first screen answers what parents actually ask: is admission open and for which classes, what are
  the fees, timings, transport, how to apply — as real answers, not teasers. Warmth from colour, drawn
  illustration (sheesham leaves, a school day) and language, not from stock photos of children.
- Admission steps with dates and a documents checklist; fee estimator (class, transport zone, sibling
  concession, coaching add-on → term and annual totals with what is included); timetable by class and day;
  school calendar; the evening coaching centre as its own clear section; enquiry/visit form (demo).
  No affiliation numbers, results, toppers or named staff photos.

## saas — professional

Row: the hero is a small, really working version of the product. Working feature: interactive demo, pricing
toggle, docs page. Cool grey `#F3F5F8`, ink, lime `#B6F000`; Onest.

- Pheri plans a shop's daily delivery round (see brands.json for the product). The hero is the product: an
  invented neighbourhood drawn as a clean schematic map with 8–12 stops; add, remove or drag a stop and the
  round re-solves in the browser (nearest neighbour + 2-opt), with distance, time and fuel cost before and
  after, a 1/2/3-rider split by colour, and the rider's stop list as it would arrive on WhatsApp. It must
  be genuinely usable by touch and keyboard, and instant.
- Pricing with monthly/yearly toggle in ₹ per rider, plain feature table, honest FAQ. A real docs page
  (getting started, importing stops, sharing a round, limits) with working in-page search and anchors.
  No invented customer logos or usage numbers. Lime is an accent for state, not a background wash.

## industrial — professional

Row: dense technical information made easy to scan. Working feature: product filter, spec comparison, quote
request list. Steel `#DDE1E4`, blue `#006D9C`; Barlow Condensed.

- Varpal Valves (product line and standards are in brands.json). A catalogue engineers can use fast:
  filter by type, body material, size (DN / inch), pressure class, end connection, service; results as a
  dense, sortable table with a card view on phones; product pages with spec tables, materials of
  construction, dimensions, and a datasheet print style. Product pictures as precise drawings you generate
  (sectional/outline drawings with dimension lines) — in a datasheet language, not a blueprint-on-blue look.
- Compare up to four products side by side with differences highlighted; a quote request list (add items
  with size, class, quantity, notes) kept on the device and sent as an RFQ form with company details
  (demo). Export enquiries: Incoterms, packing, inspection in plain words. No certification logos, licence
  numbers, customer names or export figures.
