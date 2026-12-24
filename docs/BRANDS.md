# Brand names for the 20 sample businesses

Status: **20 of 20 checked** (complete).

Every business below is fictional. Each name was invented for this showcase and searched on the web (name + field, and name + field + India/city) to confirm that no real business in the same field uses it. A web search can only show that nothing was found, not prove that nothing exists, so every sample must still carry the "Concept by Rohit Sharma" link and be described as a concept.

Machine-readable copy: `docs/brands.json` (same data, keyed by slug).

## Corrections to earlier versions of this file

Two names that were published here first were withdrawn after a second, plainer search found a real business. If anything was already built with the old name, replace it everywhere (text, page titles, file names, share images, alt text).

| Slug | Old name (do not use) | Use instead | Why |
|---|---|---|---|
| `restaurant` | Sarposh | **Saleeqa** | A real restaurant called Sarposh (Kashmiri food, Indiranagar, Bengaluru) exists. |
| `realestate` | Mehrab Estates (developer) | **Dehleez Estates** | A real developer called Mehrab Group (Mehrab Villas, Lahore) exists. The tower name **Surmai** is unchanged. |

## How the check was done

- Each name was searched at least twice: the name with its trade, and the name with its trade plus India or North Indian cities. After a first pass missed a real restaurant, every name was searched again with a plain exact-name query.
- A name was dropped if any real business in the same or a neighbouring trade used it, or used a name one letter away. The dropped names are listed under each sample.
- Phone numbers and addresses were not checked against real subscribers or buildings; they are written to be obviously fictional and locality-level only.

## Rules for builders

- Use the name exactly as spelled here, including the `&` and capitals.
- Addresses are locality-level on purpose. Do not add a real plot, shop or building number. The address line given is fictional.
- Phone numbers are placeholders in an obviously fictional `555 01xx` pattern (`5550 01xx` for Delhi). They were not checked against real subscribers, so show them with a visible "demo number" label and do not make them `tel:` links that dial.
- Do not invent founders' photos, awards, ratings or reviews for these names (see "Honesty rules" in `PROMPT.md`).

## The names

| Slug | Name | City / locality | What it is | Name check: queries run and result |
|---|---|---|---|---|
| `realestate` | **Surmai** | Sector 65, Golf Course Extension Road, Gurugram | A single luxury residential tower by the fictional developer Dehleez Estates | `"Surmai Residences" OR "Surmai Tower" OR "Surmai Heights" apartments Gurgaon OR Noida OR India` → no project of that name; `"Surmai" residential project apartments builder RERA Gurugram OR Delhi OR Noida OR Mumbai` → only unrelated HRERA listings (Godrej, M3M, BPTP, Emaar); `"Surmai" tower OR residences OR apartments real estate project` → nothing called Surmai; closest are Surian Residences (Malaysia) and Suraj Vitalis (Mumbai), different names; `"Dehleez Estates" OR "Dehleez Developers" OR "Dehleez Realty" OR "Dehleez Homes" real estate` → no such company; `"Dehleez" builders OR developers OR "real estate" OR housing project Lahore OR Karachi OR Delhi OR Gurgaon OR Lucknow` → nothing called Dehleez in India or Pakistan; `"Dehleez Estates"` → nothing found **No real business in this field found with this name.** |
| `restaurant` | **Saleeqa** | Sunder Nagar, New Delhi | North Indian fine-dining restaurant | `"Saleeqa" restaurant` → no restaurant of that name; only Deeqa, Zaiqa, Salateen (different names); `"Saleeqa" restaurant OR "fine dining" OR cafe OR catering Delhi OR Lucknow OR Karachi OR Lahore OR Dubai` → nothing called Saleeqa; closest is Saleem's Restaurant, Delhi (different name); `Saleeqa restaurant menu reviews Zomato` → no listing; closest is Saiqa Restaurant, Kolkata (different name); `"Saleeqa" restaurant Bengaluru OR Mumbai OR Hyderabad OR Kolkata OR Jaipur OR Chandigarh` → nothing found **No restaurant found with this name after four searches.** |
| `lawfirm` | **Raizada Kidwai & Bhalla** | Nizamuddin East, New Delhi | Law firm (advocates and solicitors): disputes, property, family and corporate advisory | `"Raizada Kidwai" law firm OR advocates` → no firm or advocate of that name; `"Raizada & Kidwai" OR "Raizada Kidwai & Bhalla" OR "Raizada, Kidwai" advocates solicitors Delhi` → nothing found; only generic Delhi firm listings **No law firm found with this name on the web. Bar Council rolls were not searched.** |
| `garage` | **Girari Garage** | Sector 63, Noida | Car garage and detailing studio: servicing, repairs, paint protection and detailing | `"Girari Garage" OR "Girari Motor Works" OR "Girari Motors" car workshop` → no business of that name; `"Girari" car garage OR "car service" OR detailing Delhi OR Noida OR Gurgaon OR India` → nothing called Girari; only unrelated detailing chains (The Detailing Mafia, Detailing Devils, Spinny); `"Girari Garage"` → nothing found **No real business in this field found with this name.** |
| `hotel` | **Aath Pehar** | Sitla, Mukteshwar | Hill resort in Kumaon with a valley and snow-line view | `"Aath Pehar" resort OR hotel OR retreat OR homestay` → no property of that name; only unrelated Himalayan homestays; `"Aath Pehar" OR "Aathon Pehar" resort Himachal OR Uttarakhand OR Shimla OR Manali OR Mussoorie` → nothing found; `"Aath Pehar"` → only pages explaining the phrase; no hotel or resort; `"Aath Pehar" resort` → nothing found **No real business in this field found with this name.** |
| `jewellery` | **Ratti & Tola** | C-Scheme, Jaipur | Fine jewellery house: made-to-order rings and bridal pieces in gold, platinum and certified stones | `"Ratti & Tola" OR "Ratti and Tola" OR "Tola & Ratti" jewellery OR jewellers` → no jeweller of that name; `"Ratti Tola" OR "Ratti & Tola" jewellers Jaipur OR Delhi OR India fine jewellery brand` → nothing found; only other Indian jewellers; `"Ratti & Tola"` → only Ratti SpA, an Italian textile company (unrelated); `"Ratti & Tola" jewellers` → nothing found; only Rattan Lal and other Ratna-named jewellers (different names) **No real business in this field found with this name.** |
| `travel` | **Us Paar** | Vashisht, Manali | Small-group Himalayan treks and trips in Himachal, Ladakh and Uttarakhand | `"Us Paar" OR "Uspaar" treks OR expeditions OR trekking company Himalaya` → no company of that name; only other operators (Himalaya Shelter, Himalayan High, Himalayan Hikers); `"Us Paar Expeditions" OR "Uspaar Adventures" OR "Us Paar Himalaya" OR "Uspaar Treks" travel India` → nothing found; `"Us Paar" trekking company` → nothing found **No real business in this field found with this name.** |
| `interiors` | **Studio Kamra** | Gomti Nagar, Lucknow | Interior design studio for homes, one room at a time or the whole house | `"Studio Kamra" OR "Kamra Studio" OR "Kamra Design" interior design` → no firm of that name; only Studio Nishita Kamdar and KKD Studio (different names); `"Kamra" interior designers studio Delhi OR Gurgaon OR Chandigarh OR Jaipur "Kamra Interiors" OR "Studio Kamra"` → no firm called Kamra; closest is KaMa Design Studio, Chandigarh (different name); `"Studio Kamra"` → nothing found; closest is Studiokamp, a Berlin sound studio (unrelated); `"Kamra" interior design studio India` → no studio called Kamra; closest are KaMa Design Studio (Chandigarh) and Kamal Kavita Interiors (Jaipur) **No interior firm found with this name; one loosely similar name (KaMa Design Studio, Chandigarh) noted.** |
| `portfolio` | **Ira Dhanoa** | Landour, Mussoorie | Personal portfolio of a fictional documentary and portrait photographer | `"Ira Dhanoa" photographer` → no photographer of that name; closest is Ira Giorgetti, London (different person and surname); `"Ira Dhanoa" photography OR photographs OR portfolio India` → nothing found **No photographer found with this name. A private person with the same name cannot be ruled out by a web search.** |
| `store` | **Peeli Batti** | Delhi Road, Moradabad | Online lamp shop: table, floor, wall and pendant lamps in brass, glass and cane | `"Peeli Batti" lamps OR lighting OR "lamp shop" OR decor store` → no store or brand of that name; `"Peeli Batti" brand India home decor lamps shop Instagram` → nothing found; `"Peeli Batti"` → no business; only films and songs with "batti" in the title; `"Peeli Batti" lamps` → nothing found **No real business in this field found with this name.** |
| `gym` | **Bhaar** | Phase 7, Mohali | Strength gym: barbell training, powerlifting and coached classes | `"Bhaar" gym OR "strength club" OR "barbell club" OR fitness India "Bhaar Strength" OR "Bhaar Barbell" OR "Bhaar Gym"` → no gym of that name; only Akhara Strength Co., Bharat Fitness Den, Bhaskar Fitness (different names); `"Bhaar" strength gym Chandigarh OR Mohali OR Delhi OR Ludhiana OR Punjab powerlifting gym` → nothing called Bhaar; `"Bhaar" gym` → no gym called Bhaar; closest is Bhaari Wellness Club (USA, different name) **No real business in this field found with this name.** |
| `cafe` | **Pehli Khep** | Rajpur Road, Dehradun | Bakery and café: bread, puffs, rusks and cakes baked in batches through the day | `"Pehli Khep" bakery OR cafe OR bakehouse` → no bakery of that name; closest is Pehli Rasoi, a Delhi cloud kitchen (different name and trade); `"Pehli Khep" India bakery Dehradun OR Delhi OR Lucknow OR Chandigarh` → nothing found; only the old Dehradun bakeries (Ellora's, Sunrise, Grand); `"Pehli Khep"` → nothing found; `"Pehli Khep" bakery` → nothing found **No real business in this field found with this name.** |
| `salon` | **Gesu** | Sarabha Nagar, Ludhiana | Salon and spa: hair, skin, nails and spa therapies | `"Lachha Salon" OR "Lachha Hair" OR "Lachha Spa" OR "Gesu Salon" OR "Gesu Hair" salon spa India` → no salon of either name; `"Gesu" salon and spa India "Gesu Salon" OR "Gesu Unisex Salon" OR "Gesu Hair & Spa" Ludhiana OR Chandigarh OR Delhi OR Lucknow` → nothing called Gesu; closest is Gees Heaven Beauty Salon, Bengaluru (different name); `"Gesu Salon"` → nothing found; only churches named Gesù **No real business in this field found with this name.** |
| `weddings` | **Chaar Rasmein** | Civil Lines, Jaipur | Wedding and event planner: design, decor and coordination for every function | `"Chaar Rasmein" OR "Char Rasmein" OR "Nyota Weddings" wedding planner India` → no planner called Chaar Rasmein; `"Chaar Rasmein" wedding` → no business; only articles on wedding customs; `"Chaar Rasmein" OR "Char Rasmein" events OR planners OR decor Jaipur OR Delhi OR Punjab wedding company` → nothing found; only other Jaipur and Delhi planners **No real business in this field found with this name.** |
| `company` | **Uttarpath** | Mathura Road (NH-19), Faridabad | Logistics group: road freight, warehousing, cold chain and last-mile delivery across North India | `"Uttarpath Logistics" OR "Uttarpath Group" OR "Uttarapath Logistics" OR "Uttarpath Carriers" logistics transport` → no company of that name; `"Uttarpath" transport OR logistics OR freight OR warehousing company India Delhi OR Faridabad OR Ludhiana` → nothing called Uttarpath; only Uttarakhand/Uttarkashi route listings; `"Uttarpath" logistics` → nothing found **No real business in this field found with this name.** |
| `clinic` | **Tasalli Clinic** | Indirapuram, Ghaziabad | Multi-speciality clinic: general medicine, child care, women's health, bones and joints, skin, dental and physiotherapy | `"Tasalli Clinic" OR "Tasalli Hospital" OR "Tasalli Multispeciality" OR "Tasalli Healthcare" clinic India` → no clinic or hospital of that name; `"Tasalli" clinic doctors Ghaziabad OR Lucknow OR Delhi OR Noida multi-speciality "Tasalli Clinic"` → nothing found in India; only unrelated clinics abroad (Tala, Tasneem, Tahir); `"Tasalli Clinic"` → nothing found; closest is Tashafi Clinic, Dubai (different name); `"Tasalli" hospital OR clinic India` → nothing found **No real business in this field found with this name.** |
| `accountants` | **Kathuria Bisht & Co.** | Sector 34, Chandigarh | Chartered accountants: GST, income tax, audit, bookkeeping and company compliance | `"Kathuria Bisht" "chartered accountants" OR "& Co" OR "CA firm"` → no firm of that name; only other Delhi CA firms; `"Kathuria Bisht" chartered accountants Chandigarh OR Delhi OR Dehradun OR India firm` → nothing found **No CA firm found with this name on the web. The ICAI firm directory was not searched.** |
| `school` | **Sheesham Grove School** | Shastri Nagar, Meerut | Day school (Nursery to Class 10) with an evening coaching centre for Classes 6 to 10 | `"Sheesham Grove School" OR "Sheesham Grove Academy" OR "Sheesham Grove Public School"` → no school of that name; `"Sheesham Grove" OR "Shisham Grove" school India Meerut OR "Uttar Pradesh" OR Haryana OR Punjab coaching` → nothing found; `"Sheesham Grove"` → only pages about the sheesham tree; `"Sheesham Grove School"` → nothing found; closest is Silver Grove School, Varanasi (different name) **No real business in this field found with this name.** |
| `saas` | **Pheri** | Sector 44, Gurugram | Software start-up: route planning for businesses that deliver locally | `"Pheri" app route planner OR "delivery software" OR "route optimization" OR SaaS startup` → no product or company called Pheri; only other route planners (MyWay, enRoute, inRoute); `"Pheri" software company OR app OR startup "Pheri Technologies" OR "Pheri app" OR "getpheri" OR "pheri.in" OR "pheri.app"` → nothing found; `"Pheri" delivery app OR logistics app Nepal OR India startup` → nothing called Pheri; only other delivery apps (Upaya, NepGo, Porter); `Pheri route planning software for delivery businesses` → no product called Pheri; only other vendors (Routific, Onfleet, Circuit) **No real business in this field found with this name.** |
| `industrial` | **Varpal Valves** | Focal Point Industrial Area, Jalandhar | Manufacturer and exporter of industrial valves | `"Varpal Valves" OR "Harike Valves" OR "Varpal Engineering" OR "Harike Valve" industrial valves manufacturer Jalandhar OR Punjab` → no company of either name; only real Jalandhar makers (Atam, Paras, Kartar, Leader), none similar; `"Varpal" valves OR "flow controls" OR fittings manufacturer exporter India "Varpal Industries" OR "Varpal Valves"` → nothing called Varpal; closest are Varuney Manufacturing and Varad Engineers (different names); `"Varpal Valves"` → nothing found **No real business in this field found with this name.** |

## Details per sample

### `realestate`: Surmai

- Developer: **Dehleez Estates**. Tower / project: **Surmai**.
- Name change: Developer was first published here as "Mehrab Estates". Withdrawn: use "Dehleez Estates".
- Why this name: "Surmai" is the Hindi/Urdu word for the kohl-grey blue of the sky just after sunset (as in "surmai shaam"), which is the hour the hero render shows. "Dehleez" is the threshold of a home, the step you cross to come in. Write it as "Surmai by Dehleez Estates"; the tower alone is "Surmai".
- Fictional address: Site and sales gallery, Sector 65, Golf Course Extension Road, Gurugram, Haryana 122102
- Demo phone: `+91 124 555 0101` (label it as a demo number)
- Notes: Use "Surmai" as the tower/project name and "Dehleez Estates" as the developer. THE DEVELOPER NAME CHANGED: an earlier version of this file said "Mehrab Estates"; a later search found a real developer called Mehrab Group (Mehrab Villas, Lahore), so replace it everywhere. Do not show a RERA number that looks real; if one is needed for layout, write "RERA no. shown here on a real project". Spare tower names that also searched clean: Lajward, Ufaq.
- Rejected during checking: "Shafaq" (a real residential building called Shafaq Tower is listed in Nagpada, Mumbai). "Mehrab Estates" as developer (real Mehrab Group / Mehrab Villas in Lahore, and Meerab Estates Brokerage in Dubai). "Sahul Estates" (one letter from the real Sahil Developers, Pune). "Bargad Estates" (one letter from Bagad Properties, Nashik). "Dalaan Estates" (close to Dalands, a Dubai developer). "Deorhi Estates" and "Chaukhat Estates" searched clean and are spares.

### `restaurant`: Saleeqa

- Name change: First published here as "Sarposh". Withdrawn: use "Saleeqa".
- Why this name: "Saleeqa" (सलीक़ा) is the Hindi/Urdu word for doing a thing with grace and good order. "Saleeqe se parosna" means to serve a meal properly, which is the whole promise of a fine-dining room, and it suits a site where the table setting changes with every dish.
- Fictional address: Sunder Nagar Market, New Delhi 110003
- Demo phone: `+91 11 5550 0102` (label it as a demo number)
- Notes: THE NAME CHANGED: an earlier version of this file said "Sarposh". A later search found a real restaurant called Sarposh (Kashmiri food, Indiranagar, Bengaluru), so replace it everywhere, including file names, page titles and share images. One word, no "The". Pronounced sa-lee-ka. Do not add a real shop number in Sunder Nagar Market.
- Rejected during checking: "Sarposh" (real Kashmiri restaurant in Bengaluru, sarposhfoods.com). "Rikabdar" / "Rakabdar" (real Rakabdar Cafe, Bareilly). "Dhungar" (Dhungari Kitchen, Udaipur; Dungar, New Delhi). "Morpankhi" and "Khasdaan" searched clean and are spares.

### `lawfirm`: Raizada Kidwai & Bhalla

- Why this name: Three founding-partner surnames in the usual Delhi style: a Kayastha, an Awadhi Muslim and a Punjabi surname, which is a believable Delhi partnership and a combination no real firm was found using.
- Fictional address: Nizamuddin East, New Delhi 110013
- Demo phone: `+91 11 5550 0103` (label it as a demo number)
- Notes: Full style: "Raizada Kidwai & Bhalla, Advocates & Solicitors". Short form in running text: "RKB" or "the firm". Do not invent named partners with photographs; if people are needed, use initials or roles only, with no stock portraits.

### `garage`: Girari Garage

- Why this name: "Girari" is the everyday workshop Hindi for a gear wheel or cog. It alliterates with "Garage" and sounds like a name a mechanic-owner would pick.
- Fictional address: Sector 63, Noida, Uttar Pradesh 201301
- Demo phone: `+91 120 555 0104` (label it as a demo number)
- Notes: Write "Girari Garage"; the short form is "Girari". No car-maker logos or badges anywhere (see PROMPT.md).
- Rejected during checking: "Kamani Garage" (clean in search, but Kamani is also a well-known surname and a Delhi auditorium, so it reads as a family name).

### `hotel`: Aath Pehar

- Why this name: North India traditionally divides the day and night into eight pehars (watches of about three hours). "Aath pehar" means "all eight watches", that is, round the clock. It fits the dawn-to-night scroll exactly: each stop on the scroll can be one pehar.
- Fictional address: Sitla, near Mukteshwar, Nainital district, Uttarakhand 263138
- Demo phone: `+91 5942 555 0105` (label it as a demo number)
- Notes: Write "Aath Pehar" (two words). The line under the name can be "A hill resort near Mukteshwar". Do not use a photograph of a recognisable real resort building.

### `jewellery`: Ratti & Tola

- Why this name: Ratti and tola are the two traditional measures of the Indian jewellery trade: the ratti for gemstones (about 0.91 carat) and the tola for gold (11.66 g). The name says "stones and gold, weighed honestly".
- Fictional address: C-Scheme, Jaipur, Rajasthan 302001
- Demo phone: `+91 141 555 0106` (label it as a demo number)
- Notes: Always with the ampersand: "Ratti & Tola". Do not show a real BIS hallmark licence number or a real lab's certificate; say "hallmarked gold" and "lab-certified stones" in general terms.

### `travel`: Us Paar

- Why this name: "Us paar" is Hindi for "the other side", which is what every pass crossing is about: you walk up one valley and come down in another.
- Fictional address: Vashisht, Manali, Kullu district, Himachal Pradesh 175103
- Demo phone: `+91 1902 555 0107` (label it as a demo number)
- Notes: Write "Us Paar" as two words in text; a logo or handle may run it together as "uspaar". A descriptor line such as "Himalayan trips" should sit next to the name so English readers do not read "Us" as the English word.

### `interiors`: Studio Kamra

- Why this name: "Kamra" is Hindi/Urdu for "room". The site's hero is one room seen from one fixed camera, so the name is the idea.
- Fictional address: Gomti Nagar, Lucknow, Uttar Pradesh 226010
- Demo phone: `+91 522 555 0108` (label it as a demo number)
- Notes: Nearest real name found: KaMa Design Studio in Chandigarh (a different word, built from initials). To stay well clear of it, this sample is placed in Lucknow, not Chandigarh, and should always be written "Studio Kamra" with the full word "Kamra".

### `portfolio`: Ira Dhanoa

- Full name of the fictional person: **Ira Dhanoa**.
- Why this name: A short, modern first name with a Punjabi surname that is real but uncommon. No photographer of this name was found.
- Fictional address: Landour, Mussoorie, Uttarakhand 248179 (works across North India)
- Demo phone: `+91 135 555 0109` (label it as a demo number)
- Notes: Ira Dhanoa is an invented person. Do not show a portrait of a real person as "Ira"; use no portrait, or hands and camera only. The pictures on the site are by real Unsplash/Pexels photographers: credit each one in ASSETS.md and say on the site that the photographer is a concept and the images are licensed stock, so no one is misled about who took them.
- Rejected during checking: "Zoravar Sekhri" (also clean; kept as a spare).

### `store`: Peeli Batti

- Why this name: "Peeli batti" is plain Hindi for "the yellow light", the warm bulb people ask for at the electrical shop. It matches the idea that switching the lamps on warms the page. Moradabad is North India's brass and lighting-export town, so a lamp maker selling online from there is believable.
- Fictional address: Delhi Road, Moradabad, Uttar Pradesh 244001
- Demo phone: `+91 591 555 0110` (label it as a demo number)
- Notes: Two words: "Peeli Batti". It sells online across India; the Moradabad address is its workshop. The checkout is a demo: say so on the page, never ask for card details.
- Rejected during checking: "Sanjhbati" / "Saanjh Baati" (a real Kolkata design business called Sanjhbati sells lights and decor). "Timtim" and "Chiraghdaan" searched clean and are spares.

### `gym`: Bhaar

- Why this name: "Bhaar" is Hindi/Punjabi for "weight" or "load". One syllable, so it can be set huge and made to bend like a loaded bar.
- Fictional address: Phase 7, Sahibzada Ajit Singh Nagar (Mohali), Punjab 160061
- Demo phone: `+91 172 555 0111` (label it as a demo number)
- Notes: Full name where a longer form is needed: "Bhaar Strength Club". Wordmark: "BHAAR".

### `cafe`: Pehli Khep

- Why this name: "Pehli khep" is Hindi for "the first batch". The site follows the clock and shows what has just come out of the oven, so the name is the promise. Dehradun is a bakery town, which makes the setting natural.
- Fictional address: Rajpur Road, Dehradun, Uttarakhand 248001
- Demo phone: `+91 135 555 0112` (label it as a demo number)
- Notes: Two words: "Pehli Khep". Pre-order is a demo and must say so.

### `salon`: Gesu

- Why this name: "Gesu" is the Urdu word for long hair or tresses, familiar from ghazals. Four letters, soft sound, easy to say.
- Fictional address: Sarabha Nagar, Ludhiana, Punjab 141001
- Demo phone: `+91 161 555 0113` (label it as a demo number)
- Notes: Full name: "Gesu Salon & Spa". Pronounced gay-soo. No stock photo of a person presented as a named stylist; stylists can be first names with illustrated or cropped (hands-at-work) images.
- Rejected during checking: "Lachha" (clean, but it reads as paratha or onion rings to most people).

### `weddings`: Chaar Rasmein

- Why this name: "Chaar rasmein" is Hindi for "four ceremonies": haldi, mehndi, sangeet and reception, the four functions the site lets you pick, each with its own look. It reads like a planner who thinks function by function.
- Fictional address: Civil Lines, Jaipur, Rajasthan 302006
- Demo phone: `+91 141 555 0114` (label it as a demo number)
- Notes: Two words: "Chaar Rasmein". Descriptor line: "Weddings & events". The budget planner's figures are estimates and must say so; no invented couples, testimonials or "weddings done" counts.
- Rejected during checking: "Nyota" (real wedding-invitation business Nyota by Classique, Delhi). "Genda & Gota" (real Genda Phool Weddings and The Genda Story). "Bandhanwar" (too close to the many real "Bandhan" planners). "Rasm & Rang" (real Rasm Events, Rang Rasm Studios). "Peeli Chitthi" searched clean but was not used because the lamp shop is already "Peeli Batti".

### `company`: Uttarpath

- Why this name: Uttarapatha, "the northern road", is the ancient trade route across North India that later became the Grand Trunk Road. A good name for a group whose network map follows that same corridor.
- Fictional address: Mathura Road (NH-19), Faridabad, Haryana 121003
- Demo phone: `+91 129 555 0115` (label it as a demo number)
- Notes: Group name: "Uttarpath Group"; operating company in running text: "Uttarpath Logistics". Do not add "Ltd" or a CIN number. Network-map cities should be real, but depot addresses must stay at city level.
- Rejected during checking: "Kosminar" (also clean; kept as a spare).

### `clinic`: Tasalli Clinic

- Why this name: "Tasalli" means reassurance. "Doctor ne tasalli se dekha" (the doctor examined me properly, without hurry) is exactly what patients say about a good clinic. Hindi form for the language switch: तसल्ली क्लिनिक.
- Fictional address: Indirapuram, Ghaziabad, Uttar Pradesh 201014
- Demo phone: `+91 120 555 0116` (label it as a demo number)
- Notes: Doctors on the site are fictional: no stock photograph of a person presented as a named doctor (use initials, illustrations or no image), and no registration numbers that look real. Booking is a demo and must say so.

### `accountants`: Kathuria Bisht & Co.

- Why this name: Two partner surnames in the standard CA-firm style, one Punjabi and one Pahari, which suits Chandigarh. No firm with this pairing was found.
- Fictional address: Sector 34, Chandigarh 160022
- Demo phone: `+91 172 555 0117` (label it as a demo number)
- Notes: Full style: "Kathuria Bisht & Co., Chartered Accountants". Do not show an ICAI firm registration number or membership numbers that look real. Calculators must state the rates and the date they assume.

### `school`: Sheesham Grove School

- Why this name: Sheesham (Indian rosewood) is the shade tree of North Indian school yards and roadsides. The "Grove School" pattern is familiar from the old hill schools, so the name sounds established without copying any of them.
- Fictional address: Shastri Nagar, Meerut, Uttar Pradesh 250004
- Demo phone: `+91 121 555 0118` (label it as a demo number)
- Notes: Coaching wing: "Sheesham Grove Coaching Centre". Do not show a real board affiliation number or claim results/toppers. No stock photo of a person presented as a named principal or teacher.

### `saas`: Pheri

- Product: Pheri plans the day's delivery round for shops and distributors that deliver in their own town (dairy, water cans, gas cylinders, kirana, pharmacy, laundry). You add the day's stops; it puts them in the shortest order, splits them between riders, and gives each rider a list that opens in WhatsApp. Hero mini-version: a small schematic map of an invented neighbourhood with 8 to 12 stops. Add, remove or drag a stop and the route re-solves in the browser (nearest-neighbour start plus 2-opt improvement, no API), with total distance, time and fuel cost shown before and after, and a 1/2/3-rider switch that splits the round by colour.
- Why this name: A "pheri" is a round: "pheri lagana" is what a hawker or delivery boy does every day. Five letters, and the product does exactly what the word says.
- Fictional address: Sector 44, Gurugram, Haryana 122003
- Demo phone: `+91 124 555 0119` (label it as a demo number)
- Notes: Product and company share the name "Pheri". Pricing on the site is invented and should be plausible (per rider per month, in ₹). The demo map must be an invented street grid, not real map tiles, so no map licence or API is needed.

### `industrial`: Varpal Valves

- Product line: Industrial valves in bronze/gunmetal, cast iron, ductile iron, cast steel and forged steel: gate, globe, check (swing and lift), ball and butterfly valves, plus Y-strainers. Sizes DN 15 to DN 600 (1/2 inch to 24 inch). Pressure ratings PN 10/16/25/40 and ASME Class 150/300/600/800. Ends: screwed (BSP/NPT), flanged, socket-weld, butt-weld. Services: water, steam, oil, gas, fire-fighting. Standards to use in the spec tables: IS 778 (bronze gate/globe/check), IS 14846 (sluice valves), BS 5154, BS EN 1171 (cast iron gate), API 600 (steel gate), API 602 (forged steel), API 6D (pipeline ball), API 609 (butterfly), API 594 (check), testing to API 598.
- Why this name: A short coined brand in the style of Jalandhar's valve makers, with the V-V alliteration. Jalandhar is the real centre of the Indian valves-and-cocks trade, so the setting is right.
- Fictional address: Focal Point Industrial Area, Jalandhar, Punjab 144004
- Demo phone: `+91 181 555 0120` (label it as a demo number)
- Notes: Say valves are "made to" or "tested to" a standard; do not show ISO, CE or API-monogram logos or licence numbers, and do not list real customers or export figures. Model numbers should be an invented scheme (for example VG-150-CS).
- Rejected during checking: "Harike Valves" (clean, but Harike is a real town, which would imply a location).
