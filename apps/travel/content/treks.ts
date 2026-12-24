// Plain facts about the treks Us Paar runs. Altitudes are published figures, rounded; distances and hours are
// what a steady group takes. `altM` is where you sleep that night; `highM` is the day's high point when it is
// higher than the camp (a pass or a summit). Titles use "A → B" so the last segment is always the night's stop.
export type Grade = 'Easy' | 'Moderate' | 'Difficult'
export interface TrekDay { title: string; km: number; hours: number; altM: number; note: string; highM?: number }
export interface Trek {
  slug: string
  name: string
  region: string
  state: 'Himachal' | 'Ladakh' | 'Uttarakhand'
  days: number
  minDays: number
  maxDays: number
  maxAltM: number
  grade: Grade
  season: string
  months: number[] /* 1-12 */
  pricePP: number /* ₹ per person at group of 6, base days */
  blurb: string
  itinerary: TrekDay[]
  /** Altitude of the town where the trip starts (for the profile). */
  startAltM?: number
  /** Town where the trip starts and ends. */
  startTown?: string
}

export const treks: Trek[] = [
  {
    slug: 'hampta-pass',
    name: 'Hampta Pass',
    region: 'Kullu to Lahaul',
    state: 'Himachal',
    days: 5,
    minDays: 4,
    maxDays: 7,
    maxAltM: 4270,
    grade: 'Moderate',
    season: 'Mid-June to early October',
    months: [6, 7, 8, 9, 10],
    pricePP: 11500,
    startAltM: 2050,
    startTown: 'Manali',
    blurb:
      'Up the green Hamta valley, over a 4,270 m pass, and down into the bare brown of Lahaul. Two different worlds in three walking days.',
    itinerary: [
      { title: 'Manali → Jobra → Chika', km: 3, hours: 2, altM: 3100, note: 'An hour’s drive up the hairpins from Prini to Jobra, then an easy walk through maple and birch to the meadow at Chika. Short on purpose: your first night above 3,000 m.' },
      { title: 'Chika → Balu ka Ghera', km: 8, hours: 5, altM: 3780, note: 'Along the Hamta nala all day, boulder-hopping in places, with one cold stream to wade at Jwara. Camp is on the sandy flat below the pass.' },
      { title: 'Balu ka Ghera → Hampta Pass → Shea Goru', km: 7, hours: 9, altM: 3900, highM: 4270, note: 'The big day. We leave by 6 am, reach the pass before the wind picks up, and come down the steep Lahaul side to Shea Goru. Snow on the climb till mid-July.' },
      { title: 'Shea Goru → Chhatru', km: 6, hours: 4, altM: 3360, note: 'A barefoot river crossing first thing, then a dry, stony walk down to the Chandra river. If the road is open we drive up to Chandratal for the evening.' },
      { title: 'Chhatru → Manali by road', km: 0, hours: 4, altM: 2050, note: 'Back by jeep through the Atal Tunnel. You are in Manali for a late lunch and a hot shower.' },
    ],
  },
  {
    slug: 'bhrigu-lake',
    name: 'Bhrigu Lake',
    region: 'Above Gulaba, Kullu',
    state: 'Himachal',
    days: 3,
    minDays: 3,
    maxDays: 4,
    maxAltM: 4300,
    grade: 'Moderate',
    season: 'Mid-May to October',
    months: [5, 6, 7, 8, 9, 10],
    pricePP: 7200,
    startAltM: 2050,
    startTown: 'Manali',
    blurb: 'The quickest way to stand at 4,300 m from Manali: wide alpine meadows, then a small lake that stays half frozen into June.',
    itinerary: [
      { title: 'Manali → Gulaba → Rola Kholi', km: 6, hours: 4, altM: 3810, note: 'Drive to the 14th bend above Gulaba, then a steady climb through oak forest onto open meadow. Camp by the stream at Rola Kholi.' },
      { title: 'Rola Kholi → Bhrigu Lake → Rola Kholi', km: 10, hours: 7, altM: 3810, highM: 4300, note: 'A pre-dawn start for the lake. The last hour is on boulders, and on snow before July. Back at camp for a late lunch.' },
      { title: 'Rola Kholi → Gulaba → Manali', km: 6, hours: 3, altM: 2050, note: 'Downhill the way we came, with Hanuman Tibba and the Seven Sisters in front of you the whole way.' },
    ],
  },
  {
    slug: 'beas-kund',
    name: 'Beas Kund',
    region: 'Solang valley, Kullu',
    state: 'Himachal',
    days: 3,
    minDays: 3,
    maxDays: 4,
    maxAltM: 3700,
    grade: 'Easy',
    season: 'Mid-May to October',
    months: [5, 6, 7, 8, 9, 10],
    pricePP: 6800,
    startAltM: 2050,
    startTown: 'Manali',
    blurb: 'A gentle walk to the glacial pool where the Beas begins, under Hanuman Tibba and Friendship Peak. The one we suggest for a first trek.',
    itinerary: [
      { title: 'Manali → Dhundi → Bakarthach', km: 5, hours: 3, altM: 3300, note: 'Drive past Solang to Dhundi, then follow the young Beas up to the shepherds’ meadow at Bakarthach.' },
      { title: 'Bakarthach → Beas Kund → Bakarthach', km: 6, hours: 5, altM: 3300, highM: 3700, note: 'Over the moraine to the lake and back. Loose rock underfoot for an hour, nothing steep.' },
      { title: 'Bakarthach → Dhundi → Manali', km: 5, hours: 3, altM: 2050, note: 'An easy walk out and a short drive. Back in Manali by early afternoon.' },
    ],
  },
  {
    slug: 'pin-bhaba-pass',
    name: 'Pin Bhaba Pass',
    region: 'Kinnaur to Spiti',
    state: 'Himachal',
    days: 8,
    minDays: 7,
    maxDays: 9,
    maxAltM: 4915,
    grade: 'Difficult',
    season: 'Mid-June to September',
    months: [6, 7, 8, 9],
    pricePP: 21500,
    startAltM: 2200,
    startTown: 'Shimla',
    blurb: 'Forest and grassland in Kinnaur on one side, the purple and rust mountains of Pin valley on the other. A serious pass with a long crossing day.',
    itinerary: [
      { title: 'Shimla → Kafnu by road', km: 0, hours: 7, altM: 2400, note: 'A long drive along the Sutlej to the roadhead at Kafnu. Night in a homestay.' },
      { title: 'Kafnu → Mulling', km: 11, hours: 7, altM: 3250, note: 'Through thick pine and birch beside the Bhaba river, coming out onto the Mulling meadows by evening.' },
      { title: 'Mulling → Kara', km: 6, hours: 4, altM: 3550, note: 'A short, open day across grazing grounds. Afternoon free to rest and gain height slowly.' },
      { title: 'Kara → Phustirang', km: 5, hours: 4, altM: 4100, note: 'Two stream crossings and a steady climb to the base camp below the pass.' },
      { title: 'Rest day → Phustirang', km: 0, hours: 0, altM: 4100, note: 'A full day at base camp to acclimatise, with a short walk up the ridge after breakfast. Not optional at this height.' },
      { title: 'Phustirang → Pin Bhaba Pass → Mangrungse', km: 12, hours: 10, altM: 4170, highM: 4915, note: 'Out of camp by 4 am. Snow and scree to the pass, then a long descent and a wide river crossing into Pin valley.' },
      { title: 'Mangrungse → Mudh → Kaza', km: 16, hours: 6, altM: 3650, note: 'A flat, dusty walk beside the Pin river to Mudh village, then a drive to Kaza.' },
      { title: 'Kaza → Manali by road', km: 0, hours: 9, altM: 2050, note: 'Over Kunzum La and through the Atal Tunnel. The trip ends in Manali, not Shimla.' },
    ],
  },
  {
    slug: 'markha-valley',
    name: 'Markha Valley',
    region: 'Hemis, near Leh',
    state: 'Ladakh',
    days: 7,
    minDays: 7,
    maxDays: 9,
    maxAltM: 5260,
    grade: 'Moderate',
    season: 'Mid-June to September',
    months: [6, 7, 8, 9],
    pricePP: 23500,
    startAltM: 3500,
    startTown: 'Leh',
    blurb: 'Village to village along the Markha river, sleeping in homestays, and out over Kongmaru La at 5,260 m. The walking is moderate; the altitude is not.',
    itinerary: [
      { title: 'Arrive → Leh', km: 0, hours: 0, altM: 3500, note: 'Land in Leh and do nothing. Water, rest, an early night. This is the most important day of the trip.' },
      { title: 'Leh town walk → Leh', km: 4, hours: 2, altM: 3500, note: 'A slow walk up to Shanti Stupa and through the old town to see how you are taking the height.' },
      { title: 'Leh → Chilling → Skiu', km: 7, hours: 3, altM: 3400, note: 'Drive to Chilling, cross the Zanskar, and walk up to the first homestay at Skiu.' },
      { title: 'Skiu → Markha', km: 20, hours: 7, altM: 3750, note: 'The longest day by distance but nearly flat, along the river through willow and barley fields.' },
      { title: 'Markha → Thachungtse', km: 14, hours: 6, altM: 4250, note: 'Past Hankar village and its ruined fort, with Kang Yatse coming into view. Tents tonight.' },
      { title: 'Thachungtse → Nimaling', km: 8, hours: 4, altM: 4800, note: 'A short climb to the high pasture of Nimaling. Cold as soon as the sun goes.' },
      { title: 'Nimaling → Kongmaru La → Chokdo → Leh', km: 16, hours: 8, altM: 3500, highM: 5260, note: 'Two hours up to the pass and its prayer flags, then a long gorge descent to Chokdo and a drive back to Leh.' },
    ],
  },
  {
    slug: 'kedarkantha',
    name: 'Kedarkantha',
    region: 'Govind National Park, Uttarkashi',
    state: 'Uttarakhand',
    days: 5,
    minDays: 4,
    maxDays: 6,
    maxAltM: 3800,
    grade: 'Easy',
    season: 'December to April',
    months: [12, 1, 2, 3, 4],
    pricePP: 8900,
    startAltM: 650,
    startTown: 'Dehradun',
    blurb: 'The classic winter summit: snow from the second camp, pine forest clearings, and a sunrise from the top that is worth the 3 am start.',
    itinerary: [
      { title: 'Dehradun → Sankri by road', km: 0, hours: 8, altM: 1950, note: 'A full day’s drive through Mussoorie and Purola to Sankri village.' },
      { title: 'Sankri → Juda ka Talab', km: 4, hours: 4, altM: 2700, note: 'A steady climb through pine and maple to the frozen pond at Juda ka Talab.' },
      { title: 'Juda ka Talab → Kedarkantha base', km: 4, hours: 3, altM: 3400, note: 'Short and steeper, usually on snow, to the open base camp under the summit.' },
      { title: 'Base → Kedarkantha summit → Hargaon', km: 9, hours: 7, altM: 2700, highM: 3800, note: 'Leave at 3 am with head torches, reach the top for sunrise, and come all the way down to Hargaon by afternoon.' },
      { title: 'Hargaon → Sankri → Dehradun', km: 6, hours: 3, altM: 650, note: 'A forest walk down to Sankri, then the drive back. You reach Dehradun late in the evening.' },
    ],
  },
  {
    slug: 'valley-of-flowers',
    name: 'Valley of Flowers and Hemkund Sahib',
    region: 'Chamoli',
    state: 'Uttarakhand',
    days: 6,
    minDays: 5,
    maxDays: 7,
    maxAltM: 4329,
    grade: 'Moderate',
    season: 'July to mid-September',
    months: [7, 8, 9],
    pricePP: 12500,
    startAltM: 340,
    startTown: 'Rishikesh',
    blurb: 'A monsoon trek on purpose: the valley flowers only when it rains. Paved mule paths, lodge stays in Ghangaria, and one steep day to the lake at Hemkund.',
    itinerary: [
      { title: 'Rishikesh → Joshimath by road', km: 0, hours: 9, altM: 1875, note: 'Up the Ganga and then the Alaknanda, past four of the five prayags. Landslides can add hours in the monsoon, so we start by 6 am.' },
      { title: 'Joshimath → Pulna → Ghangaria', km: 10, hours: 5, altM: 3050, note: 'A short drive to Pulna, then a stone-paved climb beside the Lakshman Ganga to the lodges at Ghangaria.' },
      { title: 'Ghangaria → Valley of Flowers → Ghangaria', km: 8, hours: 6, altM: 3050, highM: 3500, note: 'The park gate opens at 7 am. We walk as far as the Pushpawati river bed and must be out by 5 pm.' },
      { title: 'Ghangaria → Hemkund Sahib → Ghangaria', km: 12, hours: 8, altM: 3050, highM: 4329, note: 'A steep 1,300 m climb on steps to the gurudwara and the lake. Brahma kamal grows by the path near the top.' },
      { title: 'Ghangaria → Pulna → Joshimath', km: 10, hours: 4, altM: 1875, note: 'Down the same path and back to Joshimath. Badrinath is an hour away if the group wants it.' },
      { title: 'Joshimath → Rishikesh by road', km: 0, hours: 9, altM: 340, note: 'The long drive out. The trip ends in Rishikesh by evening.' },
    ],
  },
]

export const addOns: { id: string; name: string; unit: string; pricePP: number; note: string }[] = [
  { id: 'volvo', name: 'Delhi–Manali Volvo, both ways', unit: 'return seat', pricePP: 3400, note: 'Overnight AC semi-sleeper from Majnu ka Tilla. We book the seats and meet you at the Manali bus stand.' },
  { id: 'mule', name: 'Mule or porter for your rucksack', unit: 'per walking day', pricePP: 400, note: 'One bag up to 9 kg, carried camp to camp. You walk with a day pack.' },
  { id: 'gear', name: 'Gear rental', unit: 'per trek', pricePP: 1800, note: 'Trekking boots, a padded jacket, a sleeping bag liner and a pair of poles. Tried on in Vashisht the evening before.' },
  { id: 'acclim', name: 'Extra acclimatisation day', unit: 'one more day', pricePP: 1900, note: 'A rest day at the last camp before the high point, with a short walk up and back. Adds one day to the trip.' },
]
