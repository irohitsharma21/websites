// The menu. One source for the home page, the printable menu and the filters.
export type Allergen = 'dairy' | 'nuts' | 'gluten' | 'fish' | 'mustard'
export type Spice = 1 | 2 | 3

export interface Dish {
  id: string
  name: string
  desc: string
  price: number
  veg: boolean
  /** true: made without onion, garlic or root vegetables. 'ask': the kitchen can make it so. */
  jain?: true | 'ask'
  spice: Spice
  allergens: Allergen[]
  note?: string
  /** Key of the table picture (content/images.json → table/<frame>). */
  frame: string
  /** What is on the table for this dish, in a few words. */
  laid: string
}

export interface Course {
  id: string
  title: string
  hindi: string
  line: string
  dishes: Dish[]
}

export const ALLERGENS: { id: Allergen; label: string }[] = [
  { id: 'dairy', label: 'Dairy' },
  { id: 'nuts', label: 'Nuts' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'fish', label: 'Fish' },
  { id: 'mustard', label: 'Mustard' },
]

export const SPICE_WORD: Record<Spice, string> = { 1: 'Mild', 2: 'Medium', 3: 'Hot' }

export const courses: Course[] = [
  {
    id: 'sigri',
    title: 'From the sigri',
    hindi: 'सिगड़ी से',
    line: 'Kebabs cooked over charcoal. The sigri comes to the table with them.',
    dishes: [
      { id: 'galouti', name: 'Galouti kebab', desc: 'Lamb pounded till it will not hold a fork, smoked with clove and ghee, seared on a mahi tawa. Served on saffron ulte tawe ka paratha.', price: 1145, veg: false, spice: 2, allergens: ['dairy', 'gluten'], frame: 'galouti', laid: 'Tinned copper platter, mint chutney, the sigri at your elbow' },
      { id: 'kakori', name: 'Kakori seekh', desc: 'Twice-minced lamb with khoya and raw papaya, rolled thin on the skewer and turned over sigri coals.', price: 1195, veg: false, spice: 2, allergens: ['dairy', 'nuts'], frame: 'kakori', laid: 'Three seekh off the skewer, ginger, onion rings, lime' },
      { id: 'malai', name: 'Murgh malai tikka', desc: 'Chicken thigh in hung curd, cream and white pepper. Green cardamom, barely any chilli.', price: 945, veg: false, spice: 1, allergens: ['dairy'], frame: 'malai', laid: 'Tinned copper platter, mint chutney, coals still lit' },
      { id: 'macchi', name: 'Ajwaini macchi tikka', desc: 'Boneless singhara in mustard oil, carom seed and turmeric, charred at the edges.', price: 1295, veg: false, spice: 2, allergens: ['fish', 'mustard', 'dairy'], frame: 'macchi', laid: 'Fish from the sigri, lime to squeeze, mint chutney' },
      { id: 'paneer', name: 'Achari paneer tikka', desc: 'Paneer made in-house each morning, pickling spices, capsicum and onion from the same skewer.', price: 845, veg: true, spice: 2, allergens: ['dairy', 'mustard'], frame: 'paneer', laid: 'Two skewers laid across the platter, chutney alongside' },
      { id: 'dahi', name: 'Dahi ke kebab', desc: 'Hung curd and roasted gram set overnight, fried crisp outside. Soft enough to need a spoon.', price: 795, veg: true, jain: 'ask', spice: 1, allergens: ['dairy', 'gluten'], frame: 'dahi', laid: 'Four kebabs, mint chutney, a spoon rather than a fork' },
    ],
  },
  {
    id: 'handi',
    title: 'From the handi',
    hindi: 'हांडी से',
    line: 'Slow curries in tin-lined copper, brought on a brass underplate and served at the table.',
    dishes: [
      { id: 'nihari', name: 'Nalli nihari', desc: 'Lamb shank simmered overnight on a slow fire, marrow left in the bone. Ginger, lime and green chilli come on the side.', price: 1595, veg: false, spice: 3, allergens: ['gluten'], frame: 'nihari', laid: 'Copper handi, brass serving spoon, onion, lime and green chilli' },
      { id: 'korma', name: 'Purani Dilli korma', desc: 'Mutton on the bone in browned onion, curd and kewra. The old city’s wedding korma, without shortcuts.', price: 1395, veg: false, spice: 2, allergens: ['dairy', 'nuts'], frame: 'korma', laid: 'Copper handi on its underplate, fried onion on top' },
      { id: 'makhani', name: 'Murgh makhani', desc: 'Tandoor-roasted chicken in tomato and white butter, finished with kasuri methi. Not sweet.', price: 1145, veg: false, spice: 1, allergens: ['dairy', 'nuts'], frame: 'makhani', laid: 'Copper handi, a turn of cream, serving spoon to the left' },
      { id: 'makhana', name: 'Khoya matar makhana', desc: 'Fox nuts and winter peas in reduced milk, cardamom and white pepper. Made without onion or garlic.', price: 945, veg: true, jain: true, spice: 1, allergens: ['dairy', 'nuts'], frame: 'makhana', laid: 'Copper handi, pale gravy, peas shelled this morning' },
      { id: 'dumaloo', name: 'Dum aloo Kashmiri', desc: 'Baby potatoes pricked, fried and braised in curd, fennel and dry ginger. Red from Kashmiri chilli, not from heat.', price: 845, veg: true, spice: 2, allergens: ['dairy'], frame: 'dumaloo', laid: 'Copper handi, whole potatoes, a serving spoon' },
      { id: 'saag', name: 'Sarson ka saag', desc: 'Mustard greens, bathua and spinach cooked down for six hours, with white butter.', price: 895, veg: true, spice: 2, allergens: ['dairy', 'mustard'], note: 'December to February only', frame: 'saag', laid: 'Copper handi, white butter melting into a pool of ghee' },
    ],
  },
  {
    id: 'dal',
    title: 'Dal',
    hindi: 'दाल',
    line: 'Two dals, two tempers. Both come in a small brass pot.',
    dishes: [
      { id: 'daldum', name: 'Dal Saleeqa', desc: 'Whole black urad left on the tandoor’s dying coals from night to noon. Tomato, butter, a little cream, nothing else.', price: 795, veg: true, spice: 1, allergens: ['dairy'], frame: 'daldum', laid: 'Hammered brass pot, cream and a knob of butter' },
      { id: 'pilidal', name: 'Pili dal, hing-jeera tadka', desc: 'Arhar and moong, tempered at the table in ghee with asafoetida, cumin and whole red chilli. No onion, no garlic.', price: 645, veg: true, jain: true, spice: 2, allergens: ['dairy'], frame: 'pilidal', laid: 'Brass pot, the iron tadka ladle beside it, mango pickle' },
    ],
  },
  {
    id: 'tandoor',
    title: 'From the tandoor',
    hindi: 'तंदूर से',
    line: 'Breads come in a striped cloth, three at a time, so they stay warm.',
    dishes: [
      { id: 'khameeri', name: 'Khameeri roti', desc: 'Old Delhi’s leavened roti, fermented overnight and slapped on the tandoor wall.', price: 165, veg: true, jain: true, spice: 1, allergens: ['gluten'], frame: 'khameeri', laid: 'Striped bread cloth, white butter, mango pickle' },
      { id: 'naan', name: 'Butter naan', desc: 'Maida, curd and a little milk. White butter brushed on as it leaves the tandoor.', price: 175, veg: true, spice: 1, allergens: ['gluten', 'dairy'], frame: 'naan', laid: 'Striped bread cloth, nigella on the naan, white butter' },
      { id: 'laccha', name: 'Laccha paratha', desc: 'Whole wheat folded with ghee into forty-odd layers, then crushed open by hand.', price: 195, veg: true, spice: 1, allergens: ['gluten', 'dairy'], frame: 'laccha', laid: 'Striped bread cloth, layers showing, white butter' },
      { id: 'missi', name: 'Missi roti', desc: 'Gram flour and wheat with onion, green chilli and ajwain.', price: 165, veg: true, spice: 2, allergens: ['gluten'], frame: 'missi', laid: 'Striped bread cloth, pickle to go with it' },
      { id: 'sheermal', name: 'Sheermal', desc: 'Saffron-milk bread, faintly sweet. The right bread for nihari and korma.', price: 225, veg: true, spice: 1, allergens: ['gluten', 'dairy'], frame: 'sheermal', laid: 'Striped bread cloth, saffron glaze still wet' },
    ],
  },
  {
    id: 'dum',
    title: 'Dum',
    hindi: 'दम',
    line: 'Rice sealed with dough and finished on a low fire. The seal is cut at your table.',
    dishes: [
      { id: 'biryani', name: 'Gosht dum biryani', desc: 'Aged basmati and mutton layered raw, sealed and cooked on dum. Fried onion, mint, saffron milk.', price: 1645, veg: false, spice: 2, allergens: ['dairy', 'gluten'], note: 'Allow 25 minutes', frame: 'biryani', laid: 'Copper lagan with its dough seal cut open, burani raita' },
      { id: 'tehri', name: 'Subz tehri', desc: 'Short-grain rice with cauliflower, peas, carrot and potato in mustard oil and turmeric, the way it is made at home in winter.', price: 945, veg: true, spice: 1, allergens: ['mustard'], frame: 'tehri', laid: 'Copper lagan, serving spoon, raita' },
      { id: 'zeera', name: 'Zeera chawal', desc: 'Steamed basmati with ghee and cumin.', price: 395, veg: true, jain: true, spice: 1, allergens: ['dairy'], frame: 'zeera', laid: 'Copper lagan, plain and hot, raita alongside' },
      { id: 'raita', name: 'Burani raita', desc: 'Thick curd with fried garlic and roasted cumin.', price: 245, veg: true, spice: 1, allergens: ['dairy'], frame: 'raita', laid: 'Kansa bowl, fried garlic, a sprig of mint' },
    ],
  },
  {
    id: 'meetha',
    title: 'Meetha',
    hindi: 'मीठा',
    line: 'The lights come down a little for sweets.',
    dishes: [
      { id: 'jalebi', name: 'Jalebi with rabri', desc: 'Fried to order in ghee, thin and sharp-edged, with cold rabri.', price: 545, veg: true, spice: 1, allergens: ['dairy', 'gluten'], frame: 'jalebis', laid: 'Kansa plate, a bowl of rabri, rose petals' },
      { id: 'phirni', name: 'Kesar phirni', desc: 'Ground rice and milk set in a clay shikora, with saffron and pistachio. Served cold.', price: 445, veg: true, jain: true, spice: 1, allergens: ['dairy', 'nuts'], frame: 'phirni', laid: 'Two clay shikoras, silver leaf, a small spoon' },
      { id: 'halwa', name: 'Gajar ka halwa', desc: 'Red Delhi carrots, milk and khoya stirred for four hours.', price: 495, veg: true, spice: 1, allergens: ['dairy', 'nuts'], note: 'Winter only', frame: 'halwa', laid: 'Kansa bowl, cashew and pistachio, served warm' },
      { id: 'kulfi', name: 'Kesar-pista kulfi', desc: 'Milk reduced to a third, frozen in the mould and cut in rounds.', price: 475, veg: true, jain: true, spice: 1, allergens: ['dairy', 'nuts'], frame: 'kulfi', laid: 'Kansa plate, five rounds, saffron on top' },
      { id: 'jamun', name: 'Gulab jamun', desc: 'Two, warm, made with khoya from our own milk. Rose and cardamom syrup.', price: 425, veg: true, spice: 1, allergens: ['dairy', 'gluten'], frame: 'jamun', laid: 'Kansa bowl, warm syrup, a small spoon' },
    ],
  },
]

export const allDishes: Dish[] = courses.flatMap((c) => c.dishes)

/** Printed on /menu/ only. */
export const drinks: { name: string; desc: string; price: number }[] = [
  { name: 'Chaas, bhuna jeera', desc: 'Churned buttermilk, roasted cumin, black salt.', price: 245 },
  { name: 'Kesar lassi', desc: 'Thick, lightly sweet, in a brass tumbler.', price: 295 },
  { name: 'Khus sharbat', desc: 'Vetiver root cordial over ice.', price: 265 },
  { name: 'Nimbu shikanji', desc: 'Lime, black salt, a little sugar, soda or water.', price: 225 },
  { name: 'Kashmiri kahwa', desc: 'Green tea with saffron, cardamom and almond slivers.', price: 285 },
  { name: 'Masala chai', desc: 'Assam leaf boiled with milk, ginger and cardamom, in a kulhad.', price: 195 },
]

export const tasting = {
  name: 'Dastarkhwan',
  line: 'Nine dishes chosen by the kitchen, from the sigri to the sweet. For the whole table.',
  price: 4800,
  vegPrice: 3900,
  lastOrder: '9:30 pm',
}

export type Diet = 'all' | 'veg' | 'jain' | 'nonveg'
export interface Filters {
  diet: Diet
  /** 3 = any, 2 = up to medium, 1 = mild only */
  maxSpice: Spice
  without: Allergen[]
}
export const NO_FILTERS: Filters = { diet: 'all', maxSpice: 3, without: [] }

export function matches(d: Dish, f: Filters): boolean {
  if (f.diet === 'veg' && !d.veg) return false
  if (f.diet === 'nonveg' && d.veg) return false
  if (f.diet === 'jain' && !d.jain) return false
  if (d.spice > f.maxSpice) return false
  for (const a of f.without) if (d.allergens.includes(a)) return false
  return true
}
export function activeCount(f: Filters): number {
  return (f.diet !== 'all' ? 1 : 0) + (f.maxSpice !== 3 ? 1 : 0) + f.without.length
}
