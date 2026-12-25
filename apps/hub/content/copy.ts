import type { SampleCopy } from './types'

/** Copy for every sample, keyed by slug. Business NAMES are not written here: they come from docs/brands.json. */
export const copy: Record<string, SampleCopy> = {
  realestate: {
    businessType: 'Real estate',
    typeNoun: 'real estate project',
    sector: 'property-home',
    alsoFor: ['builder', 'developer', 'property dealer', 'plotted colony', 'villa project', 'commercial tower', 'co-working space'],
    place: 'Sector 65, Golf Course Extension Road, Gurugram',
    pitch: 'A lit tower at dusk comes apart floor by floor, and every lit window is a home you can open.',
    moment: 'Scroll until the floors come apart, then choose a level and open one of its homes.',
    does: [
      'Buyers can study the building on their own before the site visit, so the first call is already a serious one.',
      'Floor, size, facing and price are answered on the page instead of over repeated phone calls.',
      'Availability is shown flat by flat, which makes the project look open and trustworthy.',
      'Each enquiry can arrive naming the exact flat the buyer was looking at.',
    ],
    features: [
      'A 3D tower whose windows light up for the homes still on sale',
      'Scrolling separates the floors; a slider opens the plan of any level',
      'Flat finder by floor, size, facing and price, with availability',
      'A site assistant that answers from the site’s own content and can start an enquiry',
      'Demo enquiry form with validation; nothing is sent',
      'A still version for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Site-visit booking on WhatsApp',
        detail: 'A buyer picks a day and time, and your sales team gets the lead on WhatsApp with the flat they were viewing.',
      },
      {
        title: 'Voice agent for missed calls',
        detail: 'It answers when the sales office is closed, shares price and availability, and books the site visit.',
      },
      {
        title: 'Chatbot trained on your project',
        detail: 'It answers from your own brochure, price list and payment plan, in English and Hindi, and hands over to a person when asked.',
      },
      {
        title: 'Lead sheet and CRM sync',
        detail: 'Every enquiry lands in a Google Sheet or your CRM with budget and flat number, so nothing depends on someone noting it down.',
      },
    ],
    kind: '3D building, flat finder',
  },

  garage: {
    businessType: 'Car garage & detailing',
    typeNoun: 'car garage',
    sector: 'shops',
    alsoFor: ['car service centre', 'bike workshop', 'car wash', 'detailing studio', 'tyre shop', 'denting and painting', 'car accessories shop'],
    place: 'Sector 63, Noida',
    pitch: 'A giant wheel on red comes apart as you scroll, and each part shows its job and price.',
    moment: 'Scroll slowly and watch the wheel corner separate, from the tyre down to the lower arm.',
    does: [
      'Customers see what a service includes and what it costs before they call, so there is less haggling at the counter.',
      'The customer builds the estimate, which saves your staff from quoting the same jobs on the phone all day.',
      'Slots are chosen online, which helps cars arrive spread through the day instead of all at once.',
      'An open price list makes a workshop look organised and honest.',
    ],
    features: [
      'A wheel corner that comes apart as you scroll: alloy, disc, caliper and suspension',
      'Each part opens its service and price',
      'Estimate builder by car size, with parts, labour and GST listed separately',
      'Slot booking as a demo, with validation and a clear confirmation',
      'Works by touch on phones, with a simpler version for slower devices',
    ],
    addOns: [
      {
        title: 'WhatsApp job updates',
        detail: 'The customer gets the estimate, a “car is ready” message and the bill on WhatsApp, without anyone at the garage typing it.',
      },
      {
        title: 'Voice agent for the workshop phone',
        detail: 'It picks up when everyone is under a car, notes the problem and the car model, and books a slot.',
      },
      {
        title: 'Service reminders',
        detail: 'A reminder goes out when the next service is due, with a link to book.',
      },
      {
        title: 'Pickup booking with advance payment',
        detail: 'Customers book a pickup and drop, and pay the advance by UPI from the same page.',
      },
    ],
    kind: '3D wheel, estimate builder',
  },

  hotel: {
    businessType: 'Hotel & resort',
    typeNoun: 'hotel',
    sector: 'food-stay',
    alsoFor: ['resort', 'homestay', 'guest house', 'boutique hotel', 'camp site', 'farm stay', 'hostel'],
    place: 'Sitla, near Mukteshwar',
    pitch: 'One Kumaon valley passes from dawn to midnight as you scroll, with a guest’s day beside it.',
    moment: 'Scroll from dawn and watch the same valley go through the day.',
    does: [
      'Guests can picture a full day at the property, which sells the stay better than a list of amenities.',
      'Rooms, dates and prices are on the page, so fewer people call only to ask the tariff.',
      'Bookings can come to you directly, not only through travel portals.',
      'Common questions about food, the road and the weather are answered at any hour by the site assistant.',
    ],
    features: [
      'A valley view that moves through eight watches of the day as you scroll',
      'What a guest does at each hour, told alongside the view',
      'Room and date booking with prices, as a demo',
      'A site assistant that answers from the site’s own content and can start a booking',
      'Forms with validation and clear demo notices; nothing is sent',
      'A lighter version for slower phones and for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Booking with advance payment',
        detail: 'Guests confirm the room by paying an advance through UPI or card, and both of you get the receipt.',
      },
      {
        title: 'Voice agent for reservations',
        detail: 'It answers the reservation line at night and in the season rush, checks dates, quotes the tariff and holds the room.',
      },
      {
        title: 'WhatsApp confirmations and directions',
        detail: 'The guest gets the booking, the route and the check-in time on WhatsApp, and your manager gets an alert.',
      },
      {
        title: 'Hindi version',
        detail: 'The whole site in Hindi at one tap, for families who are more comfortable reading it.',
      },
    ],
    kind: 'Dawn-to-night scroll, room booking',
  },

  jewellery: {
    businessType: 'Jewellery',
    typeNoun: 'jewellery shop',
    sector: 'shops',
    alsoFor: ['jeweller', 'gold and diamond showroom', 'bridal jewellery', 'silver shop', 'gemstone dealer', 'watch showroom', 'imitation jewellery'],
    place: 'C-Scheme, Jaipur',
    pitch: 'A gold ring stands through the shop’s name. Turn it, change metal and stone, see the price.',
    moment: 'Drag the ring to turn it, then change the metal and the stone.',
    does: [
      'A customer can design the piece at home and walk in knowing what they want.',
      'The price moves with every choice, which builds trust before any bargaining starts.',
      'Close, careful presentation makes the shop look as fine as the work.',
      'Enquiries can arrive with metal, stone, size and engraving already decided.',
    ],
    features: [
      'A ring drawn in real time that you turn by hand, with believable light in the stone',
      'Choose metal, stone, size and engraving',
      'The price updates with each choice',
      'Demo enquiry with validation; nothing is sent',
      'A still-image version for phones that cannot draw the ring in 3D',
    ],
    addOns: [
      {
        title: 'WhatsApp enquiry with the design',
        detail: 'A customer sends the piece they built straight to your WhatsApp, with a picture and the options chosen.',
      },
      {
        title: 'Rates you update yourself',
        detail: 'Enter the day’s gold rate once in the morning and every price on the site follows it.',
      },
      {
        title: 'Appointment booking',
        detail: 'Bridal customers book a private viewing slot and get a reminder the day before.',
      },
      {
        title: 'Chatbot for common questions',
        detail: 'It answers on hallmarking, certificates, exchange and making charges from your own policy, and passes serious buyers to you.',
      },
    ],
    kind: '3D ring, live price',
  },

  travel: {
    businessType: 'Travel & treks',
    typeNoun: 'travel company',
    sector: 'food-stay',
    alsoFor: ['trek operator', 'tour operator', 'travel agent', 'adventure camp', 'taxi and tour service', 'pilgrimage tours', 'bike trip organiser'],
    place: 'Vashisht, Manali',
    pitch: 'The company’s name rises behind a snow ridge, and scrolling flies you over the Hampta Pass route.',
    moment: 'Scroll to fly the route, from the road at Jobra over the pass to Chhatru.',
    does: [
      'Trekkers see the actual route and camps, so they trust the trip before they pay.',
      'The cost for their days and group size is worked out on the page, which cuts the back-and-forth on WhatsApp.',
      'Difficulty is explained honestly, so the people who book are the people who can do the trek.',
      'Enquiries can arrive with the trip, days and group size already chosen.',
    ],
    features: [
      'A flight over real mountain terrain along the route, stopping at each camp',
      'Trip builder: pick a trek, your days and who is coming, and get a day-by-day plan',
      'A price per person that updates as the trip changes',
      'Departure dates for 2027, each with the season to expect',
      'Demo enquiry with validation; nothing is sent',
      'A lighter version for slower phones and for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Batch dates and seats',
        detail: 'You set departure dates and seats in a simple panel, and the site shows what is open and what is full.',
      },
      {
        title: 'Advance payment by UPI',
        detail: 'A trekker blocks a seat by paying the advance, and gets the packing list on WhatsApp.',
      },
      {
        title: 'Chatbot for trip questions',
        detail: 'It answers on fitness, gear, weather and pickup from your own trip notes, at the hours you are on the trail.',
      },
      {
        title: 'Voice agent for enquiry calls',
        detail: 'It takes calls when you have no network in the mountains, explains the trips and notes who to call back.',
      },
    ],
    kind: '3D route flight, trip builder',
  },

  interiors: {
    businessType: 'Interior design',
    typeNoun: 'interior design studio',
    sector: 'property-home',
    alsoFor: ['interior designer', 'architect', 'modular kitchen', 'furniture showroom', 'home decor store', 'tiles and sanitaryware', 'paint contractor'],
    place: 'Gomti Nagar, Lucknow',
    pitch: 'A drawing room fills the screen. Change its wall, floor, sofa and hour, and see the cost.',
    moment: 'Change the wall and the sofa, then switch the hour from 8 am to 8 pm.',
    does: [
      'Clients try a room themselves and arrive at the first meeting with a taste you can see.',
      'It shows your eye for material and light better than a gallery of finished homes.',
      'A saved look comes in as the enquiry, so you start from a picture and not a vague phone call.',
      'It helps a small studio look established and careful.',
    ],
    features: [
      'One room from one fixed camera, lit again for each hour',
      'Change wall, floor, sofa and time of day',
      'A cost range for the finishes you choose, line by line',
      'Save a look, or share it as a link',
      'Send the saved look as a demo enquiry; nothing is sent',
      'Works by touch on phones',
    ],
    addOns: [
      {
        title: 'Your own finishes and projects',
        detail: 'The room can use your real materials and furniture, and a panel lets you add finished projects yourself.',
      },
      {
        title: 'Consultation booking',
        detail: 'A client books a site visit or a video call from the saved look, with a reminder to both of you.',
      },
      {
        title: 'WhatsApp enquiry with the picture',
        detail: 'The saved look reaches your WhatsApp as an image, with the choices listed under it.',
      },
      {
        title: 'Chatbot for first questions',
        detail: 'It answers on how you work, what is included and which areas you cover, from your own notes.',
      },
    ],
    kind: 'Room configurator, saved looks',
  },

  portfolio: {
    businessType: 'Personal portfolio',
    typeNoun: 'personal portfolio',
    sector: 'personal-events',
    alsoFor: ['photographer', 'wedding photographer', 'artist', 'designer', 'videographer', 'model', 'architect'],
    place: 'Landour, Mussoorie',
    pitch: 'The photographer’s name stands inside full-screen photographs, above 32 frames in four series.',
    moment: 'Open any picture full screen and move through the series with the arrow keys.',
    does: [
      'The pictures get all the attention, which is what a client is hiring you for.',
      'Work is sorted by series, so a wedding client and a magazine editor each find their kind quickly.',
      'One link shows the full body of work, in place of sending files on WhatsApp.',
      'Enquiries can arrive with the kind of shoot and the date already mentioned.',
    ],
    features: [
      'Full-screen photographs with the photographer’s name set into the picture',
      'Images open from a contact sheet to full screen without a cut',
      '32 photographs in four series, with a filter',
      'A gallery you can move through from the keyboard',
      'Demo enquiry with validation; nothing is sent',
    ],
    addOns: [
      {
        title: 'Upload panel',
        detail: 'Add a new series from your phone or laptop, and the site resizes and places the pictures.',
      },
      {
        title: 'Shoot booking with advance',
        detail: 'A client picks a date and pays the booking amount by UPI.',
      },
      {
        title: 'WhatsApp enquiry',
        detail: 'Enquiries reach your WhatsApp with the date, the place and the kind of shoot.',
      },
    ],
    kind: 'Contact sheet, full-screen gallery',
  },

  restaurant: {
    businessType: 'Restaurant',
    typeNoun: 'restaurant',
    sector: 'food-stay',
    alsoFor: ['dhaba', 'cloud kitchen', 'banquet hall', 'sweet shop', 'family restaurant', 'bar and lounge', 'caterer'],
    place: 'Sunder Nagar, New Delhi',
    pitch: 'A brass thali on peacock green. Each dish you pick lays the table again beside the menu.',
    moment: 'Move through the menu and watch the table change for each dish.',
    does: [
      'Guests see the food first, which is what decides where a family eats tonight.',
      'Veg, spice and allergen filters answer the questions your staff get on every call.',
      'Tables are booked on the page, so the phone rings less during service.',
      'A well-set menu makes the place look worth its prices before anyone walks in.',
    ],
    features: [
      'Moving through the dishes changes the table setting beside them',
      '28 dishes with filters for veg, Jain, spice level and allergens',
      'Table booking as a demo, with validation and a clear confirmation',
      'Works by touch on phones, with a still version for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Voice agent for reservations',
        detail: 'It answers the phone during the dinner rush, takes the booking and reads it back, in Hindi or English.',
      },
      {
        title: 'WhatsApp booking alerts',
        detail: 'Every table booking reaches the manager on WhatsApp, and the guest gets a confirmation with the location.',
      },
      {
        title: 'Online ordering with payment',
        detail: 'Takeaway orders are placed and paid by UPI on your own site.',
      },
      {
        title: 'A menu you edit yourself',
        detail: 'Change a price or mark a dish as unavailable from your phone, and the site updates at once.',
      },
    ],
    kind: 'Menu-led, table booking',
  },

  store: {
    businessType: 'Online store',
    typeNoun: 'online store',
    sector: 'shops',
    alsoFor: ['boutique', 'handicraft shop', 'furniture shop', 'gift shop', 'electronics shop', 'home decor', 'saree shop', 'kirana shop', 'medical store'],
    place: 'Delhi Road, Moradabad',
    pitch: 'Lamps hang over the shop’s name, each with a switch. Turn them on and the page is lit by them.',
    moment: 'Switch on a few lamps and watch the page around them get warmer.',
    does: [
      'Customers remember the shop, because the product does something on the page instead of sitting in a grid.',
      'Search, filters and variants help a buyer reach the right piece without messaging you for options.',
      'The cart and checkout are on your own site, so the customer deals with you directly.',
      'Questions on size, bulb and delivery are answered by the site assistant at any hour.',
    ],
    features: [
      'Each lamp has a working switch, and lit lamps light the page',
      'Search and filters across the catalogue',
      'Product variants and a cart',
      'Demo checkout that asks for no card details and sends nothing',
      'A site assistant that answers from the site’s own content and can start an enquiry',
    ],
    addOns: [
      {
        title: 'Real payments',
        detail: 'UPI, cards and cash on delivery through a payment gateway such as Razorpay, with an order email and invoice.',
      },
      {
        title: 'WhatsApp order updates',
        detail: 'Order placed, packed and shipped messages go to the buyer, and new orders reach you on WhatsApp.',
      },
      {
        title: 'Stock and order panel',
        detail: 'Add products, change prices and mark items out of stock yourself, from a phone.',
      },
      {
        title: 'Hindi version',
        detail: 'The shop in Hindi at one tap, for buyers who prefer to read it.',
      },
    ],
    kind: 'Full shop, demo checkout',
  },

  gym: {
    businessType: 'Gym & fitness',
    typeNoun: 'gym',
    sector: 'health-beauty',
    alsoFor: ['fitness studio', 'yoga studio', 'crossfit box', 'dance studio', 'martial arts academy', 'sports academy', 'zumba classes'],
    place: 'Phase 7, Mohali',
    pitch: 'A loaded barbell bends over the name Bhaar. Add plates and watch the letters take the weight.',
    moment: 'Add a pair of 25 kg plates and watch the bar and the letters react.',
    does: [
      'The site feels like the gym, which matters when a member is choosing between gyms nearby.',
      'The timetable and plans are clear, so fewer people call to ask timings and fees.',
      'The plan finder points a beginner to the right membership instead of leaving them to guess.',
      'Trial bookings can arrive with the day and class already chosen.',
    ],
    features: [
      'A barbell you load by hand, over letters that take the weight',
      'Class timetable',
      'Plan finder that suggests a membership after four questions',
      'Trial booking as a demo, with validation; nothing is sent',
      'Works by touch on phones, with a calm version for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Membership payments and renewals',
        detail: 'Members pay by UPI on the site and get a reminder before the plan ends.',
      },
      {
        title: 'WhatsApp trial follow-up',
        detail: 'Someone who books a trial gets the timing and location on WhatsApp, and the front desk gets their number.',
      },
      {
        title: 'Voice agent for the front desk',
        detail: 'It answers calls during peak hours, shares timings and fees, and books the trial.',
      },
      {
        title: 'Class booking with limits',
        detail: 'Members reserve a spot in a class, and a full class shows as full.',
      },
    ],
    kind: 'Heavy type, trial booking',
  },

  'gym-app': {
    businessType: 'Gym members’ app',
    typeNoun: 'gym',
    sector: 'health-beauty',
    alsoFor: ['yoga studio', 'dance studio', 'coaching institute', 'clinic', 'salon', 'sports academy', 'swimming pool'],
    place: 'Phase 7, Mohali',
    pitch: 'Every class is a barbell that gets hotter as it fills. Book a place and your plate goes on white-hot.',
    moment: 'Book a class on the phone, watch your name land at the front desk, then mark yourself here.',
    does: [
      'Members book for themselves, so the front desk is not answering “is there space at 6?” all evening.',
      'A full class shows as full, and a freed place goes to the waiting list without a phone call.',
      'The desk sees who is coming and who has arrived, on one screen.',
      'It installs from the website, so there is no app store to wait for and nothing to update by hand.',
    ],
    features: [
      'Class booking with places left, a waiting list and a weekly limit by plan',
      'A front-desk screen that updates the moment someone books',
      'Check-in, drop-outs, and a calendar file for each class',
      'A plate calculator and a record of sets',
      'Installs on the phone and opens without a signal',
      'A demo: bookings stay on your own device and the members’ names are made up',
    ],
    addOns: [
      {
        title: 'Real accounts and a shared database',
        detail: 'Members sign in with their phone number, and every booking reaches every screen at the gym.',
      },
      {
        title: 'Fees and renewals by UPI',
        detail: 'Members pay in the app and get a reminder before the plan ends.',
      },
      {
        title: 'WhatsApp reminders',
        detail: 'A message before the class, and one when a place comes free.',
      },
      {
        title: 'Play Store and App Store versions',
        detail: 'The same app, packaged for both stores, when your customers expect to find you there.',
      },
    ],
    kind: 'Booking app, front desk',
  },

  cafe: {
    businessType: 'Bakery & café',
    typeNoun: 'bakery and café',
    sector: 'food-stay',
    alsoFor: ['bakery', 'coffee shop', 'cake shop', 'tea shop', 'ice cream parlour', 'tiffin service', 'juice bar'],
    place: 'Rajpur Road, Dehradun',
    pitch: 'A giant clock with the latest bake in front: the page follows the real time and says what is hot.',
    moment: 'Drag the day along the bottom to see what comes out of the oven at each hour.',
    does: [
      'Regulars can check what is fresh before they leave home, so they come at the right time.',
      'Pre-orders with a pickup time help you bake to demand and keep the counter moving.',
      'A page that changes through the day gives people a reason to open it again.',
      'Cake and bulk orders can arrive in writing, with the pickup time already fixed.',
    ],
    features: [
      '“Out of the oven”: the page follows the real clock and shows what is fresh now',
      'Pre-order with a pickup time, as a demo',
      'Validation, error and success states on the order form; nothing is sent',
      'Works well on phones, where most orders would come from',
    ],
    addOns: [
      {
        title: 'Pre-orders on WhatsApp',
        detail: 'Each order reaches the counter on WhatsApp with the items and pickup time, and the customer gets a confirmation.',
      },
      {
        title: 'Pay while ordering',
        detail: 'Customers pay by UPI with the pre-order, so the pickup is only a handover.',
      },
      {
        title: 'A bake schedule you set from your phone',
        detail: 'Change today’s batches or mark something sold out, and the page follows.',
      },
      {
        title: 'Voice agent for cake orders',
        detail: 'It takes custom cake orders on the phone, notes flavour, weight, message and pickup time, and sends you a summary.',
      },
    ],
    kind: 'Live bake clock, pre-order',
  },

  salon: {
    businessType: 'Salon & spa',
    typeNoun: 'salon',
    sector: 'health-beauty',
    alsoFor: ['beauty parlour', 'spa', 'barber shop', 'nail studio', 'makeup artist', 'bridal makeup', 'skin and laser clinic'],
    place: 'Sarabha Nagar, Ludhiana',
    pitch: 'Strands of copper hair sweep across the name, then one ribbon books service, person and time.',
    moment: 'Run your cursor or finger through the hair, then build a sitting of two services.',
    does: [
      'Clients book several services together and see the total time and price before they confirm.',
      'Fewer calls to the reception asking who is free and how long it will take.',
      'Each booking shows the stylist and the hour, which helps you plan the day’s chairs.',
      'A polished booking flow makes the salon look premium before the client walks in.',
    ],
    features: [
      'A ribbon motion that links service, stylist and time in one flow',
      'Multi-service booking, as a demo',
      'Total time and price update as services are added',
      'Shows who can do everything on the list, and when they are free',
      'Validation and a clear confirmation; nothing is sent',
      'Works by touch on phones, with a calm version for visitors who prefer less motion',
    ],
    addOns: [
      {
        title: 'Real booking with reminders',
        detail: 'Appointments go into a calendar, and the client gets a WhatsApp reminder a few hours before.',
      },
      {
        title: 'Voice agent for appointment calls',
        detail: 'It answers when the reception is busy, offers the free slots and books the client in.',
      },
      {
        title: 'Packages with advance payment',
        detail: 'Bridal and festival packages can be booked with an advance paid by UPI.',
      },
      {
        title: 'Hindi version',
        detail: 'The service menu and booking in Hindi at one tap.',
      },
    ],
    kind: 'Multi-service booking',
  },

  weddings: {
    businessType: 'Weddings & events',
    typeNoun: 'wedding planner',
    sector: 'personal-events',
    alsoFor: ['event planner', 'tent house', 'decorator', 'banquet hall', 'caterer', 'wedding photographer', 'mehndi artist'],
    place: 'Civil Lines, Jaipur',
    pitch: 'Marigold strings hang over a huge “Haldi”. Pick another function and the whole page redecorates.',
    moment: 'Tap mehndi, sangeet and reception, and watch the page change for each.',
    does: [
      'Families see your style for each function, not one mixed gallery.',
      'The budget planner gives an estimate by guests and city, so the first conversation starts from a realistic figure.',
      'A plan can be shared within the family, and it comes back to you as a clear enquiry.',
      'It shows that you plan function by function, which is what clients worry about.',
    ],
    features: [
      'Choose a function (haldi, mehndi, sangeet, reception) and the page redecorates for it',
      'Budget planner by guest count and city, marked as an estimate',
      'A plan you can share',
      'Demo enquiry with validation; nothing is sent',
      'Works by touch on phones',
    ],
    addOns: [
      {
        title: 'WhatsApp enquiry with the plan',
        detail: 'The family’s plan reaches you on WhatsApp with functions, guest count, city and budget range.',
      },
      {
        title: 'Chatbot for first questions',
        detail: 'It answers on what you handle, which cities you work in and how booking works, from your own notes.',
      },
      {
        title: 'Dates and albums panel',
        detail: 'Mark the dates you are booked and add new decor albums yourself.',
      },
      {
        title: 'Booking amount by UPI',
        detail: 'A date is held once the family pays the booking amount online.',
      },
    ],
    kind: 'Function themes, budget planner',
  },

  company: {
    businessType: 'Corporate / logistics',
    typeNoun: 'logistics company',
    sector: 'business',
    alsoFor: ['transport company', 'packers and movers', 'courier service', 'construction company', 'trading company', 'group of companies', 'warehouse'],
    place: 'Mathura Road (NH-19), Faridabad',
    pitch: 'Pick two cities on a glowing map of North India and see the route, distance and transit time.',
    moment: 'Choose a from and a to city, and watch the road light up.',
    does: [
      'A buyer or a bank officer understands what the group does and where it operates in one visit.',
      'The network map answers “do you serve my city” without a phone call.',
      'Job openings with filters bring applicants who have read the role.',
      'A clear, exact site helps a growing company look as organised as it is.',
    ],
    features: [
      'A network map of 24 cities, with distance and transit time between any two',
      'A page for the four services, with what each one includes',
      'Careers page with 14 openings, filtered by function, city and experience',
      'Demo forms with validation; nothing is sent',
    ],
    addOns: [
      {
        title: 'Quote requests to WhatsApp and email',
        detail: 'A shipper fills in origin, destination and load, and your sales desk gets it at once.',
      },
      {
        title: 'Voice agent for the booking line',
        detail: 'It answers rate and pickup calls after office hours and logs each one for the morning.',
      },
      {
        title: 'Shipment status page',
        detail: 'Customers enter a docket number and see the status, read from your own system or sheet.',
      },
      {
        title: 'Hindi version',
        detail: 'The site in Hindi for transporters and drivers who prefer it.',
      },
    ],
    kind: 'Network map, careers',
  },

  clinic: {
    businessType: 'Clinic & healthcare',
    typeNoun: 'clinic',
    sector: 'health-beauty',
    alsoFor: ['dentist', 'physiotherapy centre', 'diagnostic lab', 'eye clinic', 'nursing home', 'skin clinic', 'child specialist'],
    place: 'Indirapuram, Ghaziabad',
    pitch: 'Ask “What is troubling you today?”, tap the problem, and get the right doctor and a time.',
    moment: 'Tap knee, back or joint pain and see which doctor to meet and when. Then switch to Hindi.',
    does: [
      'Patients reach the right doctor by describing the problem, without knowing the name of the speciality.',
      'Slots are booked on the page, so the reception phone is free for people who need to talk.',
      'Large text and a Hindi switch make it easy for older patients and their families.',
      'Timings and common questions are answered at any hour by the site assistant.',
    ],
    features: [
      'Find a doctor by problem, typed in plain words or tapped',
      'Who is sitting today, and the next free time of each doctor',
      'Slot booking as a demo, with validation and a clear confirmation',
      'English and Hindi, switched in one tap',
      'A site assistant that answers from the site’s own content and can start a booking',
      'Large text that can be made larger, easy for older patients',
    ],
    addOns: [
      {
        title: 'Voice agent for appointment calls',
        detail: 'It answers when the reception is busy, books the slot and sends the patient a WhatsApp confirmation.',
      },
      {
        title: 'Real booking with reminders',
        detail: 'Appointments go into the doctor’s calendar, and patients get a reminder the evening before.',
      },
      {
        title: 'WhatsApp alerts for the front desk',
        detail: 'New bookings and cancellations reach the reception on WhatsApp as they happen.',
      },
      {
        title: 'Consultation fee by UPI',
        detail: 'Patients can pay the fee while booking, so the visit starts without a queue at the counter.',
      },
    ],
    kind: 'Doctor finder, slot booking',
  },

  lawfirm: {
    businessType: 'Law firm',
    typeNoun: 'law firm',
    sector: 'professional',
    alsoFor: ['advocate', 'legal consultant', 'notary', 'company secretary', 'property lawyer', 'tax lawyer', 'arbitration chamber'],
    place: 'Nizamuddin East, New Delhi',
    pitch: 'Files tied in red tape on burgundy. Describe the trouble in plain words to find the practice area.',
    moment: 'Type what happened, in English or Hinglish, and see which practice area fits.',
    does: [
      'A client in trouble finds the right practice area in plain words, without legal terms.',
      'A dark, exact page signals seriousness, which is what people look for in a lawyer.',
      'Consultation requests can arrive with the kind of matter already stated, so the first call is shorter.',
      'Each practice area lists the first steps, the time limits and the papers to bring.',
    ],
    features: [
      'Practice finder that reads plain English or Hinglish',
      'For each matter: the first steps, the time limits and the papers to bring',
      'Seven practice areas explained in everyday words',
      'The Bar Council notice, shown to every reader first',
      'Consultation request as a demo, with validation; nothing is sent',
    ],
    addOns: [
      {
        title: 'Consultation booking with calendar',
        detail: 'Clients pick from the slots you open, and the meeting lands in your calendar with a reminder.',
      },
      {
        title: 'Intake chatbot',
        detail: 'It asks the first questions about the matter, in English or Hindi, and sends you a tidy summary. It gives no legal advice.',
      },
      {
        title: 'Voice agent for the chamber phone',
        detail: 'It answers during court hours, notes the caller and the matter, and tells them when to expect a call back.',
      },
      {
        title: 'Articles panel',
        detail: 'Publish a note on a new judgment or rule yourself, without touching code.',
      },
    ],
    kind: 'Matter finder, consultation',
  },

  accountants: {
    businessType: 'Chartered accountants',
    typeNoun: 'CA firm',
    sector: 'professional',
    alsoFor: ['tax consultant', 'gst practitioner', 'company secretary', 'bookkeeping service', 'insurance advisor', 'loan consultant', 'financial planner'],
    place: 'Sector 34, Chandigarh',
    pitch: 'Type your sales and the GST you owe rolls up in giant figures, with the days left to pay.',
    moment: 'Change the sales figure or the rate and watch the amount roll.',
    does: [
      'Useful calculators give people a reason to come back, and your name stays in front of them.',
      'The compliance calendar answers “when is it due” before the client calls.',
      'Services are explained in plain language, so a shop owner understands what they are paying for.',
      'Figures set neatly make the firm look exact, which is the whole job.',
    ],
    features: [
      'GST calculator',
      'EMI and SIP calculators',
      'Each calculator states the rates and the date it assumes',
      'Compliance calendar of due dates',
      'Services explained in plain language',
    ],
    addOns: [
      {
        title: 'Due-date reminders on WhatsApp',
        detail: 'Clients get a message before each due date that applies to them.',
      },
      {
        title: 'Enquiries logged to a sheet',
        detail: 'Every enquiry is saved in a Google Sheet with the service asked for, so follow-up does not depend on memory.',
      },
      {
        title: 'Chatbot for routine questions',
        detail: 'It answers on due dates and documents needed from your own notes, and passes real queries to you.',
      },
      {
        title: 'Hindi version',
        detail: 'The site and the calculators in Hindi, for clients who prefer it.',
      },
    ],
    kind: 'Calculators, due-date calendar',
  },

  school: {
    businessType: 'School & coaching',
    typeNoun: 'school',
    sector: 'education',
    alsoFor: ['coaching centre', 'play school', 'tuition classes', 'computer institute', 'college', 'music academy', 'spoken english classes'],
    place: 'Shastri Nagar, Meerut',
    pitch: 'A 3D school under a blue sky, with its bus at the gate. Scroll one day and get a parent’s five answers.',
    moment: 'Scroll from the first bell to the evening lamps.',
    does: [
      'Parents get admission steps, fees and timings without visiting the office or calling twice.',
      'The office answers fewer repeat questions in admission season.',
      'A warm, orderly site tells a parent the school is run the same way.',
      'Enquiries can arrive with the child’s class already mentioned.',
    ],
    features: [
      'Six admission steps, each with its date',
      'Fee estimate by class, with the school bus, sibling concession and coaching',
      'Timetable for every class, day by day',
      'A page for the evening coaching centre',
      'Demo forms with validation; nothing is sent',
    ],
    addOns: [
      {
        title: 'Admission enquiries on WhatsApp',
        detail: 'Each enquiry reaches the office on WhatsApp with the class and the parent’s number.',
      },
      {
        title: 'Voice agent for the office phone',
        detail: 'It answers admission calls after school hours, in Hindi or English, and notes who to call back.',
      },
      {
        title: 'Hindi version',
        detail: 'The whole site in Hindi at one tap, for parents and grandparents.',
      },
      {
        title: 'A notice board you update yourself',
        detail: 'The office posts a circular or a holiday notice from a phone, in a minute.',
      },
    ],
    kind: 'Admissions, fee estimate',
  },

  saas: {
    businessType: 'Software start-up',
    typeNoun: 'software start-up',
    sector: 'business',
    alsoFor: ['app', 'saas product', 'software company', 'it company', 'digital agency', 'fintech', 'edtech'],
    place: 'Sector 44, Gurugram',
    pitch: 'A small town on lime green is the real route planner. Drop a stop and the round rewrites itself.',
    moment: 'Tap a crossing to add a stop, then drag it and see the round change.',
    does: [
      'Visitors use the product before they read a word, which explains it faster than any headline.',
      'Pricing is on the page and can be switched, so fewer leads are lost to “contact us for price”.',
      'The docs page shows the product is real and supported.',
      'It helps a small team look like a product company from the first screen.',
    ],
    features: [
      'The first screen is a small working version of the product',
      'Add a stop, drag it, or send out more riders, and the round is worked out again',
      'Pricing by month or year, worked out for the number of riders',
      'Docs page you can search',
    ],
    addOns: [
      {
        title: 'Product chatbot trained on your docs',
        detail: 'It answers how-to questions from your own documentation and says so when it does not know.',
      },
      {
        title: 'Sign-up and trial flow',
        detail: 'Email or phone sign-up, with new accounts logged to your CRM or a sheet.',
      },
      {
        title: 'Subscription payments',
        detail: 'Plans billed by UPI or card through a payment gateway such as Razorpay.',
      },
      {
        title: 'Voice agent for demo requests',
        detail: 'It calls back a lead who asked for a demo, answers basic questions and books a slot with your team.',
      },
    ],
    kind: 'Working demo, pricing, docs',
  },

  industrial: {
    businessType: 'Manufacturer & exporter',
    typeNoun: 'manufacturer',
    sector: 'business',
    alsoFor: ['exporter', 'factory', 'wholesaler', 'machinery dealer', 'hardware and tools', 'pipe and fittings', 'auto parts maker'],
    place: 'Focal Point Industrial Area, Jalandhar',
    pitch: 'A steel gate valve splits the name and comes apart in eight parts, above a catalogue you can filter.',
    moment: 'Scroll to take the valve apart, then compare two models side by side.',
    does: [
      'A purchase manager finds the exact size, rating and material without waiting for a catalogue PDF.',
      'Side-by-side comparison answers the technical questions that usually take several emails.',
      'Quote requests can arrive as a list of specific items, ready to price.',
      'A tidy, technical site helps overseas buyers take the company seriously.',
    ],
    features: [
      '22 series filtered by type, material, size, pressure and use',
      'Up to four series compared side by side, with the differences marked',
      'A quote request list you add products to',
      'Demo quote request with validation; nothing is sent',
    ],
    addOns: [
      {
        title: 'Quote requests to email and WhatsApp',
        detail: 'The item list reaches your sales desk at once, and the buyer gets an acknowledgement.',
      },
      {
        title: 'Catalogue panel',
        detail: 'Add a product or change a specification yourself, and the filters update.',
      },
      {
        title: 'Chatbot for technical queries',
        detail: 'It answers on sizes, ratings and standards from your own catalogue, and passes the enquiry to sales.',
      },
      {
        title: 'Voice agent for trade enquiries',
        detail: 'It answers dealer calls after hours, in Hindi or English, and notes the requirement.',
      },
    ],
    kind: 'Spec compare, quote list',
  },
}
