export type FnId = 'haldi' | 'mehndi' | 'sangeet' | 'reception'

export interface Fn {
  id: FnId
  code: string
  name: string
  when: string
  change: string
  ground: string
  /** width of the name in vw units of font-size, so it spans the screen */
  fs: number
  /** on a phone the name is set in two lines: where it breaks, and its size in vw */
  split: number
  fsm: number
  swatch: [string, string, string, string]
  headline: string
  lede: string
  putUpTitle: string
  putUp: string[]
  hoursTitle: string
  hours: [string, string][]
}

export const FUNCTIONS: Fn[] = [
  {
    id: 'haldi',
    code: 'h',
    name: 'Haldi',
    fs: 39,
    split: 3,
    fsm: 40,
    when: 'Morning',
    change: 'Marigolds are hung',
    ground: '#FFC72C',
    swatch: ['#FFC72C', '#F28A0C', '#B5124E', '#3B1206'],
    headline: 'Haldi in a courtyard strung with genda phool.',
    lede: 'Marigold ladis overhead, brass parats of ubtan, a low chowki for the two of you and a dhol by eleven. We keep the morning yellow, loud and done by lunch.',
    putUpTitle: 'What goes up for the haldi',
    putUp: [
      'Genda phool ladis across the courtyard, strung the same morning so they stay fresh',
      'A low chowki and bolsters under a canopy of mango leaves',
      'Brass parats and urlis for ubtan, rose water and petals',
      'Yellow dhurries, floor seating and a shaded corner for the elders',
      'A plain cotton backdrop for photographs once everyone is yellow',
    ],
    hoursTitle: 'How the morning runs',
    hours: [
      ['7:30 am', 'Flowers arrive from the mandi and stringing starts'],
      ['10:00 am', 'Family seated, ubtan mixed, dhol standing by'],
      ['10:30 am', 'Haldi, and then the inevitable Holi'],
      ['12:30 pm', 'Brunch counters open while we clear the courtyard'],
    ],
  },
  {
    id: 'mehndi',
    code: 'm',
    name: 'Mehndi',
    fs: 27,
    split: 3,
    fsm: 27.8,
    when: 'Afternoon',
    change: 'Henna is drawn',
    ground: '#D3E29A',
    swatch: ['#D3E29A', '#8C3410', '#1E3813', '#F2B9C8'],
    headline: 'Mehndi that takes the whole afternoon, as it should.',
    lede: 'Floor seating under a green canopy, artists who do fine Rajasthani and Arabic work, and chaat that comes to you while your hands dry. Nobody is hurried.',
    putUpTitle: 'What goes up for the mehndi',
    putUp: [
      'A canopy of green and pink drapes over low seating and bolsters',
      'Stations for six to twelve mehndi artists, with footrests and good light',
      'A swing or daybed for the bride, set where the photographer wants it',
      'Chaat, kulfi and nimbu soda counters that come round to the guests',
      'Dholak and folk singers in a corner, not on a stage',
    ],
    hoursTitle: 'How the afternoon runs',
    hours: [
      ['1:00 pm', 'Artists start with the bride; she needs three to four hours'],
      ['2:30 pm', 'Guests arrive; both hands take about twenty minutes each'],
      ['4:00 pm', 'Singing, chaat and the first tired dancers'],
      ['6:30 pm', 'Last hands done; lemon and sugar goes round'],
    ],
  },
  {
    id: 'sangeet',
    code: 's',
    name: 'Sangeet',
    fs: 26.4,
    split: 3,
    fsm: 27.6,
    when: 'Evening',
    change: 'Lights come on',
    ground: '#5A0A31',
    swatch: ['#5A0A31', '#FFC95C', '#E9E6F2', '#FF5C9A'],
    headline: 'Sangeet, from the minute the lights come on.',
    lede: 'A stage your cousins can actually dance on, mirror-work that throws the light around, sound that reaches the last table and a run of show that keeps the speeches short.',
    putUpTitle: 'What goes up for the sangeet',
    putUp: [
      'A dance stage with side wings, sized to your largest performance',
      'Mirror-work and fabric backdrop under strings of warm festoon bulbs',
      'Sound, an LED wall and two technicians who stay through rehearsals',
      'Lounge seating in front, round tables behind, a dance floor between',
      'A show caller with a printed run of show and every track on one laptop',
    ],
    hoursTitle: 'How the evening runs',
    hours: [
      ['4:00 pm', 'Sound check and a last rehearsal on the real stage'],
      ['7:00 pm', 'Lights on, guests in, starters moving'],
      ['8:00 pm', 'Performances; we cap the show at 75 minutes'],
      ['9:30 pm', 'Dinner opens and the DJ plays until the venue’s cut-off'],
    ],
  },
  {
    id: 'reception',
    code: 'r',
    name: 'Reception',
    fs: 20.5,
    split: 5,
    fsm: 21.2,
    when: 'Night',
    change: 'Candles are lit',
    ground: '#0B3A2E',
    swatch: ['#0B3A2E', '#F0C35A', '#FFF6EA', '#C2185B'],
    headline: 'A reception lit mostly by candles.',
    lede: 'Tuberose and blush roses overhead, long tables, hundreds of tealights, a receiving line that actually moves and dinner served before the elders get tired.',
    putUpTitle: 'What goes up for the reception',
    putUp: [
      'A floral ceiling of tuberose, roses and foliage above the stage',
      'Hanging tealights and pillar candles in hurricane glass, lit at dusk',
      'Stage and sofa with a shaded approach for the receiving line',
      'Long tables or rounds with linen, name cards and low centrepieces',
      'A live trio of sitar, flute and tabla, kept under conversation',
    ],
    hoursTitle: 'How the night runs',
    hours: [
      ['5:30 pm', 'Candles placed; flowers misted and checked'],
      ['7:30 pm', 'Couple on stage; the receiving line moves in batches'],
      ['8:30 pm', 'Dinner service opens in two sittings'],
      ['10:30 pm', 'Mithai, the car lined up, and strike after the last guest'],
    ],
  },
]

export const FN_BY_ID = Object.fromEntries(FUNCTIONS.map((f) => [f.id, f])) as Record<FnId, Fn>

export const STEPS: { when: string; what: string }[] = [
  {
    when: 'Eight to twelve months before',
    what: 'We meet at the studio in Civil Lines or on a video call. You tell us the dates, the city and roughly how many people. Within a week you have two or three venues and a first budget for each function.',
  },
  {
    when: 'Four to six months before',
    what: 'One design board per function: colours, flowers, seating, lighting. You approve fabric and print samples before anything is ordered. Caterers are tasted, not chosen from a menu card.',
  },
  {
    when: 'Six weeks before',
    what: 'Vendors are locked and paid on a schedule you can see. Each function gets a run sheet timed to the quarter hour, shared with both families.',
  },
  {
    when: 'The week of',
    what: 'One coordinator per function, on site from the first truck to the last chair. You get a single phone number, and it is answered.',
  },
]

export const STUDIO = {
  name: 'Chaar Rasmein',
  descriptor: 'Weddings & events',
  address: 'Civil Lines, Jaipur, Rajasthan 302006',
  phone: '+91 141 555 0114',
  email: 'hello@chaarrasmein.example',
  hours: 'Monday to Saturday, 11 am – 7 pm. Sundays by appointment.',
}
