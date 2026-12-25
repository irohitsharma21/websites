// The assistant's knowledge base, built from the same data the pages render (content/data.ts).
import { formatINR } from '@rohit/kit/inr'
import { clinic as base, departments, doctorsIn, facts, l, problems, type Doctor, type L } from './data'

import { HG, HG_TEXT, hgDept, hgProblem } from './hinglish'
import { scheduleLines } from '@/lib/slots'

// keep the phone number on one line inside chat bubbles
const clinic = { ...base, phone: base.phone.replace(/ /g, '\u00a0') }

export interface Entry {
  id: string
  label: L
  ask: string[]
  askHi: string[]
  keywords?: string[]
  keywordsHi?: string[]
  answer: L
  /** the answer in Roman-script Hindi, folded into `answer` below */
  hg?: string
  action?: { label: L; href: string }
  next?: string[]
}

const isHi = (w: string) => /[\u0900-\u097f]/.test(w)
const docLine = (d: Doctor, lang: 'en' | 'hi') =>
  `${d.name[lang]} (${d.role[lang]}): ${scheduleLines(d)
    .map((x) => `${x.days[lang]}, ${x.time[lang]}`)
    .join('; ')}`

const hoursEn = clinic.hours.map((h) => `${h.days.en}, ${h.time.en} (${h.note.en.toLowerCase()})`).join('; ')
const hoursHi = clinic.hours.map((h) => `${h.days.hi}, ${h.time.hi} (${h.note.hi})`).join('; ')
const feesEn = departments.map((d) => `${d.name.en} ${formatINR(d.fee)}`).join(', ')
const feesHi = departments.map((d) => `${d.name.hi} ${formatINR(d.fee)}`).join(', ')

const DEPT_WORDS: Record<string, { en: string[]; hi: string[] }> = {
  general: { en: ['physician', 'general medicine', 'general doctor', 'medicine doctor'], hi: ['फ़िज़ीशियन', 'जनरल', 'मेडिसिन'] },
  child: { en: ['paediatrician', 'pediatrician', 'child doctor', 'child specialist', 'bachchon ka doctor'], hi: ['बाल', 'बच्चों'] },
  women: { en: ['gynaecologist', 'gynecologist', 'gynae', 'lady doctor', 'women doctor'], hi: ['स्त्री', 'महिला', 'गायनी'] },
  ortho: { en: ['orthopaedic', 'orthopedic', 'ortho', 'bone doctor', 'haddi ka doctor'], hi: ['हड्डी', 'ऑर्थो'] },
  skin: { en: ['dermatologist', 'skin doctor', 'skin specialist'], hi: ['त्वचा', 'स्किन', 'चर्म'] },
  dental: { en: ['dentist', 'dental doctor', 'daant ka doctor'], hi: ['दाँत', 'दांत', 'डेंटिस्ट'] },
  physio: { en: ['physiotherapist', 'physio', 'physiotherapy'], hi: ['फिज़ियोथेरेपी', 'फिज़ियो', 'फिजियो'] },
}

const bookAction = (href = '/book/', label = l('Start a booking', 'बुकिंग शुरू करें')) => ({ label, href })

const fixed: Entry[] = [
  {
    id: 'timings',
    label: l('Clinic timings', 'क्लिनिक का समय'),
    ask: ['what are the clinic timings', 'when is the clinic open', 'is the clinic open on sunday', 'opening hours', 'clinic kab khulta hai', 'kitne baje tak khula hai', 'open today'],
    askHi: ['क्लिनिक कब खुलता है', 'क्लिनिक का समय क्या है', 'रविवार को खुला है', 'कितने बजे तक खुला रहता है', 'आज खुला है'],
    keywords: ['timings', 'sunday', 'holiday', 'hours'],
    keywordsHi: ['समय', 'रविवार', 'खुला', 'छुट्टी', 'बजे'],
    answer: l(
      `The clinic is open ${hoursEn}. ${clinic.closed.en} Each doctor sits on fixed OPD days.`,
      `क्लिनिक का समय: ${hoursHi}। ${clinic.closed.hi} हर डॉक्टर के ओपीडी के दिन तय हैं।`,
    ),
    action: { label: l('See doctors and OPD days', 'डॉक्टर और ओपीडी के दिन देखें'), href: '/doctors/' },
    next: ['fees', 'reach', 'book'],
  },
  {
    id: 'fees',
    label: l('Consultation fees', 'परामर्श फ़ीस'),
    ask: ['what is the consultation fee', 'how much does the doctor charge', 'doctor ki fees kitni hai', 'fees', 'opd charges'],
    askHi: ['डॉक्टर की फ़ीस कितनी है', 'परामर्श फ़ीस क्या है', 'फीस कितनी है', 'कितने पैसे लगेंगे'],
    keywords: ['fee', 'consultation', 'charges'],
    keywordsHi: ['फ़ीस', 'फीस', 'पैसे', 'शुल्क'],
    answer: l(
      `Consultation fees: ${feesEn}. Physiotherapy is per 45-minute session. ${facts.followUp.en} ${facts.payment.en}`,
      `परामर्श फ़ीस: ${feesHi}। फिज़ियोथेरेपी की फ़ीस 45 मिनट के हर सेशन की है। ${facts.followUp.hi} ${facts.payment.hi}`,
    ),
    next: ['payment', 'book', 'timings'],
  },
  {
    id: 'departments',
    label: l('Departments', 'विभाग'),
    ask: ['which departments do you have', 'what specialities are there', 'which doctors are available', 'kaun kaun se doctor hain', 'list of doctors'],
    askHi: ['कौन कौन से विभाग हैं', 'कौन से डॉक्टर बैठते हैं', 'कौन कौन से डॉक्टर हैं'],
    keywords: ['departments', 'specialities', 'specialists', 'doctors'],
    keywordsHi: ['विभाग', 'डॉक्टर', 'विशेषज्ञ'],
    answer: l(
      `We have seven departments: ${departments.map((d) => d.name.en).join(', ')}. There is no emergency department.`,
      `यहाँ सात विभाग हैं: ${departments.map((d) => d.name.hi).join(', ')}। इमरजेंसी विभाग नहीं है।`,
    ),
    action: { label: l('See all doctors', 'सभी डॉक्टर देखें'), href: '/doctors/' },
    next: ['fees', 'timings', 'book'],
  },
  {
    id: 'book',
    label: l('Book a time', 'समय बुक करें'),
    ask: ['i want to book an appointment', 'how do i book', 'book appointment', 'appointment chahiye', 'doctor ko dikhana hai', 'number lagana hai', 'can i book online'],
    askHi: ['अपॉइंटमेंट बुक करनी है', 'डॉक्टर को दिखाना है', 'समय लेना है', 'नंबर लगाना है', 'बुकिंग कैसे करें'],
    keywords: ['appointment', 'book'],
    keywordsHi: ['अपॉइंटमेंट', 'बुकिंग', 'बुक', 'नंबर'],
    answer: l(
      'You can book in four short steps: choose the problem, the doctor, the day and time, then write the patient’s name and mobile number. No payment is asked online. On this demo website the booking is a sample and nothing is sent.',
      'बुकिंग चार छोटे चरणों में होती है: तकलीफ़ चुनें, डॉक्टर चुनें, दिन और समय चुनें, फिर मरीज़ का नाम और मोबाइल नंबर लिखें। ऑनलाइन कोई भुगतान नहीं माँगा जाता। इस डेमो वेबसाइट पर बुकिंग एक नमूना है और कुछ भेजा नहीं जाता।',
    ),
    action: bookAction(),
    next: ['fees', 'bring', 'change'],
  },
  {
    id: 'reports',
    label: l('Reports', 'रिपोर्ट'),
    ask: ['when will i get my report', 'how do i collect reports', 'report kab milegi', 'can i get reports on whatsapp', 'test results', 'blood test report', 'blood report'],
    askHi: ['रिपोर्ट कब मिलेगी', 'रिपोर्ट कैसे मिलेगी', 'क्या रिपोर्ट व्हाट्सऐप पर मिल सकती है'],
    keywords: ['report', 'reports', 'results'],
    keywordsHi: ['रिपोर्ट'],
    answer: facts.reports,
    next: ['tests', 'home', 'timings'],
  },
  {
    id: 'home',
    label: l('Sample collection at home', 'घर से सैंपल'),
    ask: ['do you collect samples from home', 'home sample collection', 'ghar se sample', 'blood test at home', 'home collection charges'],
    askHi: ['क्या घर से सैंपल लेते हैं', 'घर पर ख़ून की जाँच', 'घर से सैंपल का शुल्क'],
    keywords: ['home', 'collection', 'ghar'],
    keywordsHi: ['घर', 'सैंपल'],
    answer: facts.homeCollection,
    next: ['reports', 'tests'],
  },
  {
    id: 'tests',
    label: l('Tests at the clinic', 'क्लिनिक में जाँच'),
    ask: ['which tests are done here', 'do you do blood tests', 'x-ray available', 'ecg', 'is ultrasound done here', 'mri', 'sample timing', 'fasting test time'],
    askHi: ['कौन सी जाँच होती है', 'क्या ख़ून की जाँच होती है', 'एक्स-रे होता है', 'क्या अल्ट्रासाउंड होता है', 'खाली पेट जाँच का समय'],
    keywords: ['test', 'tests', 'xray', 'x-ray', 'ecg', 'ultrasound', 'mri', 'lab', 'blood', 'fasting'],
    keywordsHi: ['जाँच', 'जांच', 'एक्स-रे', 'एक्सरे', 'ईसीजी', 'अल्ट्रासाउंड', 'ख़ून', 'खून', 'लैब'],
    answer: l(`${facts.tests.en} ${facts.sampleTime.en}`, `${facts.tests.hi} ${facts.sampleTime.hi}`),
    next: ['reports', 'home'],
  },
  {
    id: 'parking',
    label: l('Parking', 'पार्किंग'),
    ask: ['is there parking', 'where can i park my car', 'parking hai kya', 'two wheeler parking'],
    askHi: ['क्या पार्किंग है', 'गाड़ी कहाँ खड़ी करें'],
    keywords: ['parking'],
    keywordsHi: ['पार्किंग', 'गाड़ी'],
    answer: l(`${facts.parking.en} ${facts.access.en}`, `${facts.parking.hi} ${facts.access.hi}`),
    next: ['reach', 'timings'],
  },
  {
    id: 'reach',
    label: l('How to reach', 'कैसे पहुँचें'),
    ask: ['how do i reach the clinic', 'where is the clinic', 'what is the address', 'nearest metro station', 'clinic kahan hai', 'kaise pahunche'],
    askHi: ['क्लिनिक कहाँ है', 'क्लिनिक कैसे पहुँचें', 'पता क्या है', 'सबसे पास का मेट्रो कौन सा है'],
    keywords: ['address', 'metro', 'directions', 'location', 'reach'],
    keywordsHi: ['पता', 'मेट्रो', 'रास्ता', 'कहाँ', 'कहां'],
    answer: l(`We are in ${clinic.address.en}. ${facts.reach.en}`, `क्लिनिक ${clinic.address.hi} में है। ${facts.reach.hi}`),
    action: { label: l('Timings and directions', 'समय और रास्ता'), href: '/visit/' },
    next: ['parking', 'timings'],
  },
  {
    id: 'payment',
    label: l('Payment and insurance', 'भुगतान और बीमा'),
    ask: ['how can i pay', 'do you accept upi', 'card payment', 'is cashless insurance accepted', 'do i have to pay online', 'insurance'],
    askHi: ['भुगतान कैसे करें', 'क्या यूपीआई चलता है', 'क्या कैशलेस बीमा चलता है', 'क्या ऑनलाइन पैसे देने हैं'],
    keywords: ['payment', 'insurance', 'cashless', 'receipt', 'mediclaim'],
    keywordsHi: ['भुगतान', 'यूपीआई', 'कार्ड', 'नक़द', 'नकद', 'बीमा', 'कैशलेस', 'रसीद'],
    answer: facts.payment,
    next: ['fees', 'followup'],
  },
  {
    id: 'followup',
    label: l('Follow-up visit', 'दोबारा दिखाना'),
    ask: ['is follow up free', 'do i pay again for follow up', 'dobara dikhane ki fees', 'second visit fee', 'review visit'],
    askHi: ['दोबारा दिखाने की फ़ीस', 'क्या दोबारा दिखाने पर फ़ीस लगेगी'],
    keywords: ['follow-up', 'followup', 'follow', 'dobara', 'review'],
    keywordsHi: ['दोबारा'],
    answer: facts.followUp,
    next: ['fees', 'book'],
  },
  {
    id: 'bring',
    label: l('What to bring', 'क्या साथ लाएँ'),
    ask: ['what should i bring', 'what documents to carry', 'kya lana hai', 'when should i reach'],
    askHi: ['क्या साथ लाना है', 'कितनी देर पहले पहुँचना है', 'कौन से काग़ज़ लाने हैं'],
    keywords: ['bring', 'carry', 'documents', 'prescription'],
    keywordsHi: ['लाना', 'साथ', 'पर्चा', 'पर्चे', 'काग़ज़'],
    answer: facts.bring,
    next: ['reach', 'parking'],
  },
  {
    id: 'change',
    label: l('Change or cancel', 'समय बदलना या रद्द करना'),
    ask: ['how do i cancel my appointment', 'can i change the time', 'reschedule appointment', 'appointment cancel karna hai', 'time badalna hai'],
    askHi: ['अपॉइंटमेंट रद्द करनी है', 'समय बदलना है', 'अपॉइंटमेंट कैंसिल कैसे करें'],
    keywords: ['cancel', 'reschedule', 'change', 'postpone'],
    keywordsHi: ['रद्द', 'कैंसिल', 'बदलना', 'बदलें'],
    answer: l(
      `${facts.change.en} The front desk number is ${clinic.phone}, ${clinic.deskHours.en}.`,
      `${facts.change.hi} फ़्रंट डेस्क का नंबर ${clinic.phone} है, ${clinic.deskHours.hi}।`,
    ),
    next: ['book', 'timings'],
  },
  {
    id: 'emergency',
    label: l('Emergency', 'इमरजेंसी'),
    ask: ['is there an emergency department', 'what to do in an emergency', 'emergency number', 'ambulance', 'do you admit patients', 'night doctor'],
    askHi: ['क्या इमरजेंसी है', 'इमरजेंसी में क्या करें', 'एम्बुलेंस का नंबर', 'क्या भर्ती करते हैं'],
    keywords: ['emergency', 'ambulance', 'urgent', 'admit', 'icu', 'accident', 'night'],
    keywordsHi: ['इमरजेंसी', 'आपातकाल', 'एम्बुलेंस', 'भर्ती', 'दुर्घटना'],
    answer: facts.emergency,
    next: ['timings', 'reach'],
  },
  {
    id: 'pharmacy',
    label: l('Pharmacy', 'दवा दुकान'),
    ask: ['is there a pharmacy', 'medical store in clinic', 'chemist timings', 'dawai ki dukan hai kya'],
    askHi: ['क्या दवा की दुकान है', 'मेडिकल स्टोर कब तक खुला है'],
    keywords: ['pharmacy', 'chemist', 'medical store', 'dukan'],
    keywordsHi: ['दुकान', 'मेडिकल', 'केमिस्ट', 'फार्मेसी'],
    answer: facts.pharmacy,
    next: ['timings', 'payment'],
  },
  {
    id: 'access',
    label: l('Wheelchair and access', 'व्हीलचेयर'),
    ask: ['is there a wheelchair', 'are there stairs', 'is there a lift', 'can an elderly patient come easily', 'seedhi hai kya'],
    askHi: ['क्या व्हीलचेयर है', 'क्या सीढ़ियाँ हैं', 'बुज़ुर्ग मरीज़ के लिए सुविधा'],
    keywords: ['wheelchair', 'stairs', 'lift', 'ramp', 'elderly', 'seedhi'],
    keywordsHi: ['व्हीलचेयर', 'सीढ़ी', 'सीढ़ियाँ', 'लिफ़्ट', 'बुज़ुर्ग'],
    answer: facts.access,
    next: ['parking', 'reach'],
  },
  {
    id: 'vaccination',
    label: l('Children’s vaccines', 'बच्चों के टीके'),
    ask: ['do you give vaccines for children', 'vaccination days', 'baby vaccination', 'bachche ka tika kab lagta hai'],
    askHi: ['बच्चों के टीके कब लगते हैं', 'क्या टीका लगता है'],
    keywords: ['vaccine', 'vaccination', 'tika', 'teeka', 'immunisation'],
    keywordsHi: ['टीका', 'टीके', 'टीकाकरण'],
    answer: facts.vaccination,
    action: bookAction('/book/?p=child', l('Book with the child specialist', 'बाल रोग विशेषज्ञ का समय लें')),
    next: ['fees', 'timings'],
  },
  {
    id: 'contact',
    label: l('Front desk number', 'फ़्रंट डेस्क का नंबर'),
    ask: ['what is the phone number', 'how can i call the clinic', 'contact number', 'i want to talk to someone', 'phone number kya hai'],
    askHi: ['फ़ोन नंबर क्या है', 'क्लिनिक का नंबर', 'किसी से बात करनी है'],
    keywords: ['phone', 'number', 'contact', 'call', 'helpline', 'reception', 'receptionist', 'desk'],
    keywordsHi: ['फ़ोन', 'फोन', 'नंबर', 'संपर्क'],
    answer: l(
      `The front desk number is ${clinic.phone}. It is answered ${clinic.deskHours.en}, Monday to Saturday, and 9 am – 1 pm on Sunday.`,
      `फ़्रंट डेस्क का नंबर ${clinic.phone} है। सोमवार से शनिवार ${clinic.deskHours.hi} और रविवार को सुबह 9 से दोपहर 1 बजे तक फ़ोन उठाया जाता है।`,
    ),
    next: ['timings', 'book'],
  },
  {
    id: 'website',
    label: l('Website not working', 'वेबसाइट नहीं चल रही'),
    ask: ['website', 'website loading', 'page loading', 'app link'],
    askHi: ['वेबसाइट', 'पेज', 'लिंक', 'ऐप'],
    keywords: ['website', 'site', 'page', 'app', 'link', 'loading', 'internet'],
    keywordsHi: ['वेबसाइट', 'साइट', 'पेज', 'लिंक', 'ऐप', 'एप', 'इंटरनेट'],
    answer: l(
      `Please check your internet connection and load the page again. If it still does not work, the front desk number is ${clinic.phone} (${clinic.deskHours.en}).`,
      `अपना इंटरनेट देखें और पेज दोबारा खोलें। फिर भी न चले तो फ़्रंट डेस्क का नंबर ${clinic.phone} है (${clinic.deskHours.hi})।`,
    ),
    hg: `Apna internet check karein aur page dobara kholein. Phir bhi na chale to front desk ka number ${clinic.phone} hai (${clinic.deskHours.en}).`,
    next: ['contact', 'reports', 'book'],
  },
]

const deptEntries: Entry[] = departments.map((d) => {
  const docs = doctorsIn(d.id)
  const w = DEPT_WORDS[d.id]
  return {
    id: `dept-${d.id}`,
    label: d.name,
    ask: [`who is the ${d.name.en} doctor`, `${d.name.en} doctor timings`, `when does the ${w.en[0]} sit`, `${w.en[0]} fees`, ...w.en],
    askHi: [`${d.name.hi} कब बैठते हैं`, `${d.name.hi} की फ़ीस`, `${w.hi[0]} का डॉक्टर कौन है`],
    keywords: w.en,
    keywordsHi: [...w.hi, ...d.name.hi.split(' ')],
    answer: l(
      `${d.name.en} (${d.covers.en}). ${docs.map((x) => docLine(x, 'en')).join('. ')}. Fee ${formatINR(d.fee)}${d.feeNote ? ` (${d.feeNote.en.replace(/\.$/, '').toLowerCase()})` : ''}.`,
      `${d.name.hi} (${d.covers.hi})। ${docs.map((x) => docLine(x, 'hi')).join('। ')}। फ़ीस ${formatINR(d.fee)}${d.feeNote ? ` (${d.feeNote.hi.replace(/।$/, '')})` : ''}।`,
    ),
    hg: hgDept(d, docs),
    action: bookAction(`/book/?dept=${d.id}`, l('See free times', 'खाली समय देखें')),
    next: ['fees', 'timings', 'bring'],
  }
})

const problemEntries: Entry[] = problems.map((p) => {
  const d = departments.find((x) => x.id === p.dept)!
  const names = (lang: 'en' | 'hi') =>
    doctorsIn(d.id)
      .map((x) => x.name[lang])
      .join(lang === 'en' ? ' or ' : ' या ')
  return {
    id: `problem-${p.id}`,
    label: p.label,
    ask: [`i have ${p.label.en}`, `which doctor for ${p.label.en}`, `${p.label.en} doctor`],
    askHi: [`${p.label.hi} के लिए कौन सा डॉक्टर`, `${p.label.hi} है`],
    keywords: p.words.filter((w) => !isHi(w)),
    keywordsHi: p.words.filter(isHi),
    answer: l(
      `I cannot give medical advice, but I can tell you whom to see. For ${p.label.en.toLowerCase()}, patients see ${d.name.en}: ${names('en')}. The fee is ${formatINR(d.fee)}.`,
      `मैं इलाज की सलाह नहीं दे सकता, पर यह बता सकता हूँ कि किसे दिखाना है। ${p.label.hi} के लिए ${d.name.hi} में दिखाया जाता है: ${names('hi')}। फ़ीस ${formatINR(d.fee)} है।`,
    ),
    hg: hgProblem(p, d, doctorsIn(d.id)),
    action: bookAction(`/book/?p=${p.id}`, l('See doctors and free times', 'डॉक्टर और खाली समय देखें')),
    next: ['fees', 'timings', 'bring'],
  }
})

export const entries: Entry[] = [...fixed, ...deptEntries, ...problemEntries].map((e) => ({ ...e, answer: { ...e.answer, hg: e.hg ?? HG[e.id] } }))
export const STARTERS = ['timings', 'fees', 'book', 'reports', 'reach']

const WORDS = {
  greeting: l(
    'Namaste. I am the automated assistant of Tasalli Clinic, not a person. I can answer from this website about timings, fees, doctors, tests, reports, parking and how to reach, and I can start a booking. I cannot give medical advice.',
    'नमस्ते। मैं तसल्ली क्लिनिक का स्वचालित सहायक हूँ, कोई इंसान नहीं। मैं इस वेबसाइट से समय, फ़ीस, डॉक्टर, जाँच, रिपोर्ट, पार्किंग और रास्ते के बारे में बता सकता हूँ और बुकिंग शुरू कर सकता हूँ। मैं इलाज की सलाह नहीं दे सकता।',
  ),
  identity: l(
    'I am an automated assistant on the Tasalli Clinic website, not a person and not a doctor. I answer only from what is written on this site. For anything else, please call the front desk.',
    'मैं तसल्ली क्लिनिक की वेबसाइट का स्वचालित सहायक हूँ। मैं न इंसान हूँ, न डॉक्टर। मैं सिर्फ़ वही बताता हूँ जो इस साइट पर लिखा है। बाक़ी बातों के लिए फ़्रंट डेस्क पर फ़ोन करें।',
  ),
  thanks: l('Glad that helped. Is there anything else you would like to know?', 'अच्छा लगा कि मदद हुई। कुछ और जानना है?'),
  unknown: l(
    `I do not know that: it is not written on this website. Please call the front desk on ${clinic.phone} (${clinic.deskHours.en}). I can also help you book a time.`,
    `यह मुझे नहीं पता: यह इस वेबसाइट पर लिखा नहीं है। फ़्रंट डेस्क पर ${clinic.phone} पर फ़ोन करें (${clinic.deskHours.hi})। मैं समय बुक करने में भी मदद कर सकता हूँ।`,
  ),
  emergency: l(
    'Call 112 or go to the nearest hospital now. This clinic does not handle emergencies.',
    'अभी 112 पर फ़ोन करें या सबसे नज़दीकी अस्पताल जाएँ। इस क्लिनिक में इमरजेंसी का इलाज नहीं होता।',
  ),
  otherService: l(
    `That is not among the services on this website, so I cannot say the clinic offers it. The departments here are: ${departments.map((d) => d.name.en).join(', ')}. To check, call the front desk on ${clinic.phone} (${clinic.deskHours.en}), or book a time to ask a doctor.`,
    `यह इस वेबसाइट पर लिखी सेवाओं में नहीं है, इसलिए मैं नहीं कह सकता कि यह यहाँ होता है। यहाँ के विभाग हैं: ${departments.map((d) => d.name.hi).join(', ')}। पक्का करने के लिए फ़्रंट डेस्क पर ${clinic.phone} पर फ़ोन करें (${clinic.deskHours.hi}), या डॉक्टर से पूछने के लिए समय बुक करें।`,
  ),
  medical: l(
    'I am sorry, I cannot give medical advice or suggest medicines, doses or treatment. Only a doctor who examines you can do that. I can help you find the right doctor and a free time. If it is an emergency, call 112 or go to the nearest hospital now.',
    'माफ़ कीजिए, मैं इलाज की सलाह नहीं दे सकता और न दवा, ख़ुराक या इलाज बता सकता हूँ। यह सिर्फ़ वही डॉक्टर कर सकते हैं जो आपको देखें। मैं सही डॉक्टर और खाली समय खोजने में मदद कर सकता हूँ। इमरजेंसी हो तो अभी 112 पर फ़ोन करें या सबसे पास के अस्पताल जाएँ।',
  ),
}

export const TEXT = Object.fromEntries(Object.entries(WORDS).map(([k, v]) => [k, { ...v, hg: HG_TEXT[k as keyof typeof WORDS] }])) as Record<keyof typeof WORDS, L>

/**
 * Anything that sounds like an emergency, in English, Hinglish and Hindi. Checked before every other rule.
 * It is wide on purpose: sending somebody to hospital once too often is the safe mistake.
 */
const EMERGENCY_LATIN = [
  '(chest|heart).{0,24}(pain|ache|aching|tight|pressure|heavy|heaviness|hurt|burning|squeez|dard|jakad)',
  '(pain|ache|tightness|pressure|heaviness|dard).{0,24}(chest|heart|seen[ae]|chh?aa?ti)',
  'heart ?attack|cardiac arrest|heart (has )?stopped',
  '(cant|wont|cannot|can not|unable to|not able to|difficulty|difficult|trouble|hard|struggling|problem|not|stopped|isnt|no).{0,14}breath',
  'breath.{0,16}(problem|difficult|trouble|short|less|stopped|heavy)|short(ness)? of breath|breathless|gasping|suffocat|chok(e|ing)',
  '(heavy|heavily|severe|badly|lots? of|too much|profuse|non ?stop|wont stop|not stopping).{0,16}(bleed|blood)',
  '(bleed|blood).{0,24}(heavy|heavily|badly|a lot|too much|wont stop|not stop|doesnt stop|non ?stop|everywhere)',
  '(vomit|cough|throw)\\w*( up)? blood|blood (in|while) (vomit|cough)',
  'faint(ed|ing|s)?\\b|passed out|passing out|blacked out|unconscious|collapsed|lost consciousness|unresponsive',
  '(not|wont|isnt|arent|doesnt|didnt|hasnt|wasnt|cant|stopped|\\bno(?:body| one)?\\b).{0,12}(respon|repond|respnd|respod|waking|wake up|moving)',
  '(respon\\w*|react\\w*)( (hi|bhi|koi))? (nah?i|nhi|nai) (de|di|kar|ho|aa|d)|aa?nkh\\w* (hi |bhi )?(nah?i|nhi|nai) khol|(uth|jaag|jag) (hi |bhi )?(nah?i|nhi|nai) rah',
  '\\b(papa|pita\\w*|mummy|maa|mata\\w*|dada|dadi|nana|nani|pati|patni|bhai|behe?n|uncle|aunty|mareez|mariz|patient|wo|woh|vo|voh|koi)\\b.{0,24}(jawab|respon\\w*|hil|harkat).{0,8}(nah?i|nhi|nai) (de|di|rah|kar)',
  'stroke|paralys|(face|mouth).{0,12}(droop|twist|crooked)|slurr|(one side|arm|face).{0,20}(numb|weak)',
  'poison|overdose|swallow.{0,24}(bleach|acid|phenyl|battery|coin|tablets|pills|kerosene)|snake ?bit|bitten by a snake',
  'seizure|convuls|(having|had|got|getting|has) fits|suicid|kill (my|him|her)self|electric shock|serious accident|severe burn',
  '(seen[ae]|sine|sina|chh?aa?ti|dil).{0,24}(dard|pain|jakd|bhari|jalan|dabav|takleef|taklif)',
  '(saa?ns|saa?s|swas).{0,30}(nah?i|nhi|phool|phul|fool|ful|ruk|dikkat|taklee?f|takleef|problem|mushkil|atak|pareshani)|dam ghut',
  '(khoo?n|blood).{0,30}(ruk|beh|bah rah|band na?h|ulti|bahut nikal|nikal raha)|(bahut|zyada) (khoo?n|blood|bleeding)|bleeding.{0,20}(ruk|bahut|zyada|band)',
  'behosh|hosh (me|mein|mai|nah?i|nhi)|lakwa|laqwa|(muh|munh|mooh|chehra).{0,12}t[ei]dh|dil ka daur|mirgi|daura (pad|aa)',
  'z[ae]h[ae]?r|jah[ae]r|saa?np ne|(bacch?a|bachh?a|bacch?i|bachh?i|bachch?[aei]|baby|beta|beti|shishu).{0,24}(hil|jawab|response|uth|hosh|reply).{0,8}(nah?i|nhi)',
  // added 25 Dec: calls for help, accidents, burns, falls, drowning, allergy, childbirth, self-harm
  '(need|send|call|want|get) (me )?(an? |the )?ambulance|^ambulance$|ambulance (chahiye|chaiye|bula|bhej|now|please|fast|jaldi)',
  '(its|it is|this is) (an? )?(medical |real |big )?emergency|emergency (hai|ho ga|please|help|case hai)|^(help )?emergency( help)?$',
  '(had|met with|in|road|car|bike|scooter|serious|big|bad|major) (an? )?accident|accident (ho|hua|me|mein|happened)',
  'drown|(doob|dub) (gay|rah|ga)|electrocut|(current|karant) lag',
  '(bad|badly|severe|severely|serious|seriously) (burn|scald)|(burn|burnt|burned|scalded).{0,14}(badly|severe|face|whole)|(jal|jhulas) (gay|chuk)|aag lag',
  '(head|skull) injury|(hit|banged|injured|hurt|cracked) (his|her|my|the|their) head|(sir|sar|sirr) (me|mein|mai|par|pe|pr) .{0,10}chot',
  '(tongue|lips?|face).{0,14}(swell|swollen|sooj|suj)|throat.{0,10}(closing|closed|swelling up)|anaphyla|(turning|turned|gone|going) blue|blue lips|neel[ai] (pad|ho)',
  'labou?r pains?|waters? (has |have |just )?(broke|broken)|pregnan.{0,40}(bleed|blood|khoo?n)|(bleed|khoo?n).{0,40}pregnan',
  '(fell|fallen|gir gay\\w*|gir pad\\w*).{0,40}(not |unable|cant|cannot|na?hi|nhi)|chakkar.{0,20}gir|(chh?at|seedh\\w*|stairs|roof|balcony) (se |from )?.{0,8}(gir|fell)|fell .{0,14}(stairs|roof|balcony)',
  'want to die|end (my|his|her) life|(im|am|is|hes|shes) dying|marna cha|jaan de|khudkushi|hurt(ing)? myself|(mar|dam tod) (rah|jay|jaa)',
  '\\bfits\\b.{0,16}(baby|child|son|daughter|bacch)|(baby|child|son|daughter|bacch\\w*|bachch\\w*).{0,20}\\bfits\\b|jhatke aa',
]
// written without nukta and with anusvara only: the question is put in the same form before it is compared
const EMERGENCY_HI = [
  '(सीने|सीना|छाती|दिल|हार्ट|चेस्ट).{0,24}(दर्द|जकड़|जकड|भारी|दबाव|जलन|पेन|तकलीफ)',
  'हार्ट ?अटैक|दिल का दौरा|(दौरा|दौरे) (पड|आ)|मिर्गी',
  '(सांस|सास|श्वास).{0,30}(नही|फूल|रुक|रूक|तकलीफ|दिक्कत|मुश्किल|परेशानी|अटक|उखड)|दम घुट',
  '(खून|रक्त|ब्लड|ब्लीडिंग).{0,30}(बह|रुक|रूक|बंद नही|उल्टी|निकल रहा|ज्यादा)|(बहुत|ज्यादा) (खून|ब्लीडिंग)|रक्तस्राव|खून की उल्टी',
  'बेहोश|होश (मे|नही)|लकवा|फालिज|पक्षाघात|स्ट्रोक|(मुंह|चेहरा).{0,12}टेढ',
  'जहर|पॉइजन|प्वाइजन|ओवरडोज|सांप ने|आत्महत्या|करंट लग',
  '(बच्चा|बच्ची|बच्चे|बेबी|शिशु).{0,30}(हिल|जवाब|होश|उठ|प्रतिक्रिया|रिस्पॉन्स|रेस्पॉन्स).{0,10}नही',
  '^(एम्बुलेंस|एंबुलेंस)$|एम्बुलेंस (चाहिए|बुला|भेज|जल्दी)|एंबुलेंस (चाहिए|बुला|भेज|जल्दी)|(इमरजेंसी|इमर्जेंसी|आपातकाल) (है|हो ग|हो रही)',
  '(एक्सीडेंट|ऐक्सिडेंट|दुर्घटना) (हो|हुआ|हुई|मे)|डूब (ग|रह)|(जल|झुलस) (गय|गई|चुक)|आग लग',
  '(सिर|सर) (मे|पर) .{0,10}चोट|(जीभ|होंठ|चेहर).{0,14}सूज|(नीला|नीली) (पड|हो)|चक्कर.{0,20}गिर|(छत|सीढी|सीढियो) से .{0,8}गिर|गिर (गय|गई|गए|पड).{0,40}नही',
  '(प्रसव|लेबर|डिलीवरी) (का |की )?(दर्द|पीडा|पेन)|(गर्भवती|प्रेगनेंट|प्रेग्नेंट|गर्भ).{0,40}(खून|ब्लीडिंग)|पानी की थैली',
  '(जवाब|रिस्पॉन्स|रेस्पॉन्स|रिस्पॉन्ड|रेस्पॉन्ड|रिएक्ट)( (भी|ही))? नही (दे|कर)|(उठ|हिल|जाग)( (भी|ही))? नही रह|आंख\\S* (भी |ही )?नही खोल',
  'मरना चाह|जान दे|खुदकुशी|मर (रहा|रही|जाए)|झटके आ',
]
const EMERGENCY_RE = new RegExp([...EMERGENCY_LATIN, ...EMERGENCY_HI].join('|'))
const plain = (q: string) =>
  q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u093c'\u2019`]/g, '')
    .replace(/\u0901/g, '\u0902')
    .replace(/नहीं/g, 'नही')
    .replace(/में/g, 'मे')
    .replace(/[^a-z0-9\u0900-\u097f]+/g, ' ')
    .trim()

/**
 * "Not responding" is said of a patient and of a phone. It is taken as a phone, a report or a website only when that thing
 * is named right beside the words and no person is mentioned anywhere in the question. Anything less certain stays an emergency.
 */
const NAHI = '(?:nah?i|nhi|nai)'
const ANSWER = '(?:respon|repond|respnd|respod|reply|replie|answer|pick|mov)[a-z]*'
const NOT = '(?:not|wont|isnt|arent|doesnt|dont|didnt|hasnt|havent|wasnt|cant|cannot|never|stopped|no)'
const PAPER =
  '(?:reports?|results?|website|web ?site|web ?page|site|page|app|application|link|form|portal|internet|wifi|net|chat ?bot|chat|assistant|button|screen|calendar|whats ?app|emails?|mails?|messages?|msg)'
const LINE = '(?:phones?|telephone|mobile|call(?:s|ed)?|numbers?|helpline|landline|front ?desk|desk|reception|receptionist|clinic|counter|staff|lab)'
const BETWEEN =
  '(?: (?:is|are|was|were|has|have|been|still|just|also|again|at|all|now|today|yesterday|since|morning|twice|times|\\d+|many|number|section|page|online|here|your|the|this|there|hai|hain|bhi|abhi|kuch|koi|mein|me|mai|par|pe|pr|se|ka|ki|ke|to|toh))*'
const OWN = '(?:(?:the|your|this|my|our|clinic|front|blood|test|lab|x ray) )*'
const thingRules = (thing: string) =>
  new RegExp(
    [
      `\\b${thing}${BETWEEN} ${NOT}(?: (?:been|even|yet|at|all|properly))* ${ANSWER}`,
      `\\b${thing}${BETWEEN} (?:unresponsive|(?:respon|reply|jawab|uth|khul|hil|chal)[a-z]*(?: (?:hi|bhi|koi))? ${NAHI})`,
      `\\bno (?:response|reply|answer)(?: yet)? (?:from|on|at|by|to|about|for|regarding) ${OWN}${thing}\\b`,
      `\\b(?:nobody|no one|noone)(?: (?:is|was|has))* ${ANSWER}(?: up)?(?: (?:to|on|at|from|any))* ${OWN}${thing}\\b`,
      `\\b(?:nobody|no one|noone) (?:at|on|from) ${OWN}${thing}(?: (?:is|was|has))* ${ANSWER}`,
    ].join('|'),
    'g',
  )
const PAPER_RE = thingRules(PAPER)
const LINE_RE = thingRules(LINE)
const THING_HI =
  /(रिपोर्ट|वेबसाइट|साइट|पेज|ऐप|एप|लिंक|फॉर्म|वॉट्सऐप|व्हाट्सऐप|व्हाट्सएप|फोन|कॉल|नंबर|क्लिनिक|रिसेप्शन|डेस्क|काउंटर)( (पर|से|का|की|के|मे|कोई|भी|अभी|तक|तो|ही))* (जवाब|रिस्पॉन्स|रेस्पॉन्स|रिस्पॉन्ड|रेस्पॉन्ड|उठ|खुल|चल|हिल)( (भी|ही))? नही/g
const PERSON_RE =
  /\b(he|she|him|his|her|hes|shes|they|them|theyre|their|someone|somebody|person|people|patients?|mareez|mariz|marij|rogi|man|woman|lady|boy|girl|guy|uncle|aunty|auntie|chacha|chachi|mama|mami|nana|nani|dada|dadi|fathers?|dads?|daddy|papas?|pita\w*|mothers?|moms?|mums?|mummys?|maa|mata\w*|parents?|husbands?|wife|wifes|pati|patni|sons?|daughters?|beta|beti|bete|child|childs|children|kids?|babys?|babies|infant|newborn|toddler|bacch?\w*|bachh?\w*|bachch\w*|shishu|brothers?|sisters?|bhai\w*|behe?n|behan|didi|friends?|dost|neighbou?rs?|grand\w+|wo|woh|vo|voh|un(ko|ka|ki|ke|hone)|us(ko|ka|ki|ke|ne)|body|eyes?|hands?|legs?|arms?|pulse|haath)\b|(^| )(वह|वो|वे|उन\S*|उस\S*|मरीज|रोगी|आदमी|औरत|पापा|पिता\S*|मम्मी|मां|माता\S*|पति|पत्नी|बेटा|बेटी|बेटे|बच्चा|बच्ची|बच्चे|बेबी|शिशु|भाई|बहन|दादा|दादी|नाना|नानी|चाचा|चाची|दोस्त)(?= |$)/
/** "My father's report", "papa ki report": the person only owns the paper. "Can someone help": nobody is ill. */
const OWNER_RE =
  /\b((my|our) )?(his|her|their|fathers|dads|mothers|moms|mums|mummys|husbands|wifes|sons|daughters|childs|babys|brothers|sisters|patients|uski|unki|(papa|pitaji|mummy|maa|pati|patni|bete|beti|bacche|bachhe|bachche|dadi|dada|nani|nana|bhai|mareez) ki) (?=((blood|lab|test|x ray|xray|sugar|thyroid|urine) )*(reports?|results?)\b)|\b(can|could|will|would|please) (someone|somebody|anyone)\b/g
/** "In the clinic not responding", "after the report not responding": the thing is only where or when it happened. */
const PLACE_RE = new RegExp(
  `\\b(?:in|at|on|inside|outside|near) ${OWN}${LINE}${BETWEEN} (?:${NOT}|unrespon|respon)|\\b(?:after|during) ${OWN}(?:${PAPER}|${LINE})${BETWEEN} (?:${NOT}|unrespon|respon)`,
)

function withoutThings(p: string) {
  const q = p.replace(OWNER_RE, ' ').replace(/ +/g, ' ')
  if (PERSON_RE.test(q)) return p
  const lines = q.replace(PAPER_RE, ' ').replace(THING_HI, ' ')
  return PLACE_RE.test(q) ? p : lines.replace(LINE_RE, ' ')
}

export function isEmergency(q: string) {
  // physiotherapy after a stroke that is over is an ordinary question
  const p = withoutThings(plain(q))
    .replace(/(blood|khoo?n|खून|ब्लड) (ki |ka |की |का )?(test|report|sample|jaa?nch|जांच|टेस्ट|रिपोर्ट)\S*/g, ' ')
    .replace(/(exercise|physio\w*|therapy|rehab\w*|recovery) (for |after |from |post )?(a |an |my |his |her )?(old )?(stroke|paralysis)|(after|post) (a |an |my |his |her )?stroke (exercise|physio\w*|therapy|rehab\w*|recovery)|(लकवे|लकवा|स्ट्रोक) के बाद (की )?(कसरत|फिजियो\S*)/g, ' ')
  return EMERGENCY_RE.test(p)
}

/** Services people ask any clinic about that are not on this website. "After an operation" is physiotherapy; an operation is not. */
const OTHER_SERVICE_RE =
  /surger|surgeon|surgical|operation|operate|transplant|bypass|angioplast|cardiolog|\bheart\b|neuro|\bbrain\b|dialysis|nephrolog|urolog|\bkidney|cancer|oncolog|chemo|cataract|\beyes?\b|ophthalm|\bent (doctor|specialist)|psychiat|\bivf\b|c section|caesarean|cesarean|childbirth|normal delivery|endoscop|liposuction|botox|सर्जरी|सर्जन|ऑपरेशन|आपरेशन|ट्रांसप्लांट|डायलिसिस|कैंसर|मोतियाबिंद|(दिल|हार्ट|आंख\S*|दिमाग|किडनी) (का|की|के)/
export function isOtherService(q: string) {
  const p = plain(q)
    .replace(/(after|post|following) (\w+ ){0,4}(surgery|operation)|(surgery|operation) ke baa?d|(सर्जरी|ऑपरेशन) के बाद|hours of operation|operation (hours|timings?)|operating hours/g, ' ')
  if (/\becg\b|ईसीजी|exercise|physio|rehab|kasrat|कसरत|फिजियो/.test(p)) return false
  return OTHER_SERVICE_RE.test(p)
}

/** Questions that ask for advice rather than information. Checked before the knowledge base. */
export const MEDICAL_RE =
  /\b(medicine|medicines|tablet|tablets|dose|dosage|antibiotic|paracetamol|syrup|ointment|cure|treat|treatment|remedy|remedies|diagnos\w*|should i (take|eat|do|worry)|what (should|can) i (take|do)|is it (serious|dangerous|normal)|side effects?|dawa|dawai|goli|ilaj|ilaaj|nuskha|kya khana|kya lu|kya karu)\b|दवा|दवाई|गोली|इलाज|नुस्ख|ख़ुराक|खुराक|क्या खाऊँ|क्या लूँ|क्या करूँ|घरेलू|गंभीर/i
