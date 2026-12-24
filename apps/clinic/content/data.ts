// Every fact about the (fictional) clinic lives here. Pages, the booking flow and the assistant all read
// from this file, so they cannot drift apart.

export interface L {
  en: string
  hi: string
  /** Hindi in Roman letters: only the assistant's answers have it. */
  hg?: string
}
export const l = (en: string, hi: string): L => ({ en, hi })

export const clinic = {
  name: l('Tasalli Clinic', 'तसल्ली क्लिनिक'),
  kind: l('Multi-speciality clinic', 'मल्टी-स्पेशलिटी क्लिनिक'),
  locality: l('Indirapuram, Ghaziabad', 'इंदिरापुरम, ग़ाज़ियाबाद'),
  address: l('Indirapuram, Ghaziabad, Uttar Pradesh 201014', 'इंदिरापुरम, ग़ाज़ियाबाद, उत्तर प्रदेश 201014'),
  phone: '+91 120 555 0116',
  deskHours: l('8 am – 8 pm', 'सुबह 8 से रात 8 बजे'),
  hours: [
    {
      days: l('Monday to Saturday', 'सोमवार से शनिवार'),
      time: l('8 am – 8 pm', 'सुबह 8 से रात 8 बजे'),
      note: l('All departments', 'सभी विभाग'),
    },
    {
      days: l('Sunday', 'रविवार'),
      time: l('9 am – 1 pm', 'सुबह 9 से दोपहर 1 बजे'),
      note: l('General medicine only', 'सिर्फ़ जनरल मेडिसिन'),
    },
  ],
  closed: l('Closed on Holi and Diwali.', 'होली और दिवाली के दिन क्लिनिक बंद रहता है।'),
}

export interface Department {
  id: string
  name: L
  covers: L
  fee: number
  feeNote?: L
}

export const departments: Department[] = [
  {
    id: 'general',
    name: l('General medicine', 'जनरल मेडिसिन'),
    covers: l(
      'Fever, cough, sugar, BP, thyroid, stomach trouble and check-ups',
      'बुखार, खाँसी, शुगर, बीपी, थायरॉइड, पेट की तकलीफ़ और सामान्य जाँच',
    ),
    fee: 500,
  },
  {
    id: 'child',
    name: l('Child care', 'बच्चों के डॉक्टर'),
    covers: l('Newborn to 16 years: fever, growth, feeding and vaccination', 'नवजात से 16 साल तक: बुखार, बढ़त, खान-पान और टीके'),
    fee: 600,
  },
  {
    id: 'women',
    name: l("Women's health", 'महिला रोग'),
    covers: l('Periods, pregnancy care and menopause', 'माहवारी, गर्भावस्था की देखभाल और रजोनिवृत्ति'),
    fee: 700,
  },
  {
    id: 'ortho',
    name: l('Bones and joints', 'हड्डी और जोड़'),
    covers: l('Knee, back, neck and shoulder pain, fractures, arthritis', 'घुटने, कमर, गर्दन और कंधे का दर्द, फ्रैक्चर, गठिया'),
    fee: 700,
  },
  {
    id: 'skin',
    name: l('Skin and hair', 'त्वचा और बाल'),
    covers: l('Rashes, itching, pimples, fungal infection and hair fall', 'दाने, खुजली, मुँहासे, दाद और बाल झड़ना'),
    fee: 700,
  },
  {
    id: 'dental',
    name: l('Dental', 'दाँतों के डॉक्टर'),
    covers: l('Tooth ache, cleaning, filling, root canal and dentures', 'दाँत का दर्द, सफ़ाई, फिलिंग, रूट कैनाल और नकली दाँत'),
    fee: 400,
    feeNote: l('Consultation. Treatment is quoted after the check-up.', 'परामर्श फ़ीस। इलाज का ख़र्च जाँच के बाद बताया जाता है।'),
  },
  {
    id: 'physio',
    name: l('Physiotherapy', 'फिज़ियोथेरेपी'),
    covers: l(
      'Exercise and therapy after an injury, surgery or stroke; neck and back stiffness',
      'चोट, ऑपरेशन या लकवे के बाद कसरत और थेरेपी; गर्दन और कमर की अकड़न',
    ),
    fee: 500,
    feeNote: l('Per 45-minute session.', '45 मिनट के हर सेशन के लिए।'),
  },
]

export type Session = [number, number] // minutes from midnight
export interface Doctor {
  id: string
  dept: string
  name: L
  initials: string
  role: L
  quals: L
  years: number
  speaks: L
  /** minutes per appointment */
  slot: number
  /** JS weekday (0 = Sunday) → sessions */
  sessions: Record<number, Session[]>
}

const MON_SAT = [1, 2, 3, 4, 5, 6]
const MWF = [1, 3, 5]
const TTS = [2, 4, 6]
function sessions(...parts: [number[], number, number][]): Record<number, Session[]> {
  const out: Record<number, Session[]> = {}
  for (const [days, from, to] of parts) for (const d of days) (out[d] ??= []).push([from * 60, to * 60])
  return out
}

export const doctors: Doctor[] = [
  {
    id: 'bhatnagar',
    dept: 'general',
    name: l('Dr R. Bhatnagar', 'डॉ. आर. भटनागर'),
    initials: 'RB',
    role: l('Physician', 'फ़िज़ीशियन'),
    quals: l('MD (General Medicine)', 'एमडी (जनरल मेडिसिन)'),
    years: 24,
    speaks: l('Hindi, English', 'हिंदी, अंग्रेज़ी'),
    slot: 15,
    sessions: sessions([MON_SAT, 9, 13]),
  },
  {
    id: 'naqvi',
    dept: 'general',
    name: l('Dr S. Naqvi', 'डॉ. एस. नक़वी'),
    initials: 'SN',
    role: l('Family physician', 'फ़ैमिली फ़िज़ीशियन'),
    quals: l('MBBS, DNB (Family Medicine)', 'एमबीबीएस, डीएनबी (फ़ैमिली मेडिसिन)'),
    years: 11,
    speaks: l('Hindi, English, Urdu', 'हिंदी, अंग्रेज़ी, उर्दू'),
    slot: 15,
    sessions: sessions([MON_SAT, 17, 20], [[0], 9, 13]),
  },
  {
    id: 'kohli',
    dept: 'child',
    name: l('Dr M. Kohli', 'डॉ. एम. कोहली'),
    initials: 'MK',
    role: l('Child specialist', 'बाल रोग विशेषज्ञ'),
    quals: l('MD (Paediatrics)', 'एमडी (बाल रोग)'),
    years: 15,
    speaks: l('Hindi, English, Punjabi', 'हिंदी, अंग्रेज़ी, पंजाबी'),
    slot: 15,
    sessions: sessions([MON_SAT, 10, 13], [MON_SAT, 17, 19.5]),
  },
  {
    id: 'sengar',
    dept: 'women',
    name: l('Dr P. Sengar', 'डॉ. पी. सेंगर'),
    initials: 'PS',
    role: l('Gynaecologist', 'स्त्री रोग विशेषज्ञ'),
    quals: l('MS (Obstetrics and Gynaecology)', 'एमएस (प्रसूति एवं स्त्री रोग)'),
    years: 18,
    speaks: l('Hindi, English', 'हिंदी, अंग्रेज़ी'),
    slot: 20,
    sessions: sessions([MWF, 10, 13], [TTS, 17, 20]),
  },
  {
    id: 'ahlawat',
    dept: 'ortho',
    name: l('Dr V. Ahlawat', 'डॉ. वी. अहलावत'),
    initials: 'VA',
    role: l('Orthopaedic surgeon', 'हड्डी रोग विशेषज्ञ'),
    quals: l('MS (Orthopaedics)', 'एमएस (ऑर्थोपेडिक्स)'),
    years: 16,
    speaks: l('Hindi, English, Haryanvi', 'हिंदी, अंग्रेज़ी, हरियाणवी'),
    slot: 15,
    sessions: sessions([TTS, 10, 13], [MWF, 17, 20]),
  },
  {
    id: 'farooqui',
    dept: 'skin',
    name: l('Dr N. Farooqui', 'डॉ. एन. फ़ारूक़ी'),
    initials: 'NF',
    role: l('Skin specialist', 'त्वचा रोग विशेषज्ञ'),
    quals: l('MD (Dermatology)', 'एमडी (त्वचा रोग)'),
    years: 9,
    speaks: l('Hindi, English, Urdu', 'हिंदी, अंग्रेज़ी, उर्दू'),
    slot: 15,
    sessions: sessions([MWF, 11, 14], [TTS, 17, 20]),
  },
  {
    id: 'juneja',
    dept: 'dental',
    name: l('Dr K. Juneja', 'डॉ. के. जुनेजा'),
    initials: 'KJ',
    role: l('Dental surgeon', 'दंत चिकित्सक'),
    quals: l('MDS (Conservative Dentistry)', 'एमडीएस (कंज़र्वेटिव डेंटिस्ट्री)'),
    years: 13,
    speaks: l('Hindi, English, Punjabi', 'हिंदी, अंग्रेज़ी, पंजाबी'),
    slot: 20,
    sessions: sessions([MON_SAT, 10, 13], [MON_SAT, 16, 19]),
  },
  {
    id: 'dhillon',
    dept: 'physio',
    name: l('T. Dhillon', 'टी. ढिल्लों'),
    initials: 'TD',
    role: l('Physiotherapist', 'फिज़ियोथेरेपिस्ट'),
    quals: l('MPT (Orthopaedics)', 'एमपीटी (ऑर्थोपेडिक्स)'),
    years: 12,
    speaks: l('Hindi, English, Punjabi', 'हिंदी, अंग्रेज़ी, पंजाबी'),
    slot: 45,
    sessions: sessions([MON_SAT, 8, 12.5], [MON_SAT, 16, 19.75]),
  },
]

export interface Problem {
  id: string
  label: L
  dept: string
  /** Everyday words a patient may type: English, Hinglish and Hindi. */
  words: string[]
}

export const problems: Problem[] = [
  {
    id: 'fever',
    label: l('Fever, cough or cold', 'बुखार, खाँसी या ज़ुकाम'),
    dept: 'general',
    words: ['fever', 'cough', 'cold', 'flu', 'viral', 'throat', 'bukhar', 'bukhaar', 'khansi', 'khaansi', 'zukam', 'jukam', 'sardi', 'gala', 'बुखार', 'खाँसी', 'खांसी', 'ज़ुकाम', 'जुकाम', 'सर्दी', 'गला', 'वायरल'],
  },
  {
    id: 'sugar',
    label: l('Sugar, BP or thyroid', 'शुगर, बीपी या थायरॉइड'),
    dept: 'general',
    words: ['sugar', 'diabetes', 'bp', 'blood pressure', 'pressure', 'thyroid', 'cholesterol', 'madhumeh', 'शुगर', 'मधुमेह', 'बीपी', 'ब्लड प्रेशर', 'थायरॉइड', 'थायराइड', 'कोलेस्ट्रॉल'],
  },
  {
    id: 'knee',
    label: l('Knee, back or joint pain', 'घुटने, कमर या जोड़ों का दर्द'),
    dept: 'ortho',
    words: ['knee', 'back', 'joint', 'shoulder', 'neck', 'fracture', 'arthritis', 'bone', 'sprain', 'ghutna', 'ghutne', 'kamar', 'jod', 'jodo', 'haddi', 'gardan', 'moch', 'घुटना', 'घुटने', 'कमर', 'जोड़', 'हड्डी', 'गर्दन', 'कंधा', 'कंधे', 'मोच', 'गठिया', 'पीठ'],
  },
  {
    id: 'child',
    label: l("Child's illness or vaccine", 'बच्चे की तबीयत या टीका'),
    dept: 'child',
    words: ['child', 'baby', 'kid', 'vaccine', 'vaccination', 'newborn', 'bachcha', 'bachche', 'baccha', 'tika', 'teeka', 'बच्चा', 'बच्चे', 'बच्ची', 'टीका', 'टीके', 'टीकाकरण', 'शिशु'],
  },
  {
    id: 'skin',
    label: l('Skin rash, itching or hair fall', 'दाने, खुजली या बाल झड़ना'),
    dept: 'skin',
    words: ['skin', 'rash', 'itch', 'itching', 'pimple', 'acne', 'hair', 'fungal', 'allergy', 'twacha', 'khujli', 'daane', 'dane', 'baal', 'daad', 'त्वचा', 'खुजली', 'दाने', 'मुँहासे', 'मुंहासे', 'बाल', 'एलर्जी', 'दाद', 'चमड़ी'],
  },
  {
    id: 'tooth',
    label: l('Tooth ache or gums', 'दाँत या मसूड़ों का दर्द'),
    dept: 'dental',
    words: ['tooth', 'teeth', 'dental', 'dentist', 'gum', 'cavity', 'root canal', 'denture', 'daant', 'dant', 'masude', 'दाँत', 'दांत', 'मसूड़े', 'मसूड़ों', 'कैविटी'],
  },
  {
    id: 'women',
    label: l('Periods or pregnancy', 'माहवारी या गर्भावस्था'),
    dept: 'women',
    words: ['period', 'periods', 'pregnancy', 'pregnant', 'women', 'gynae', 'gynaecologist', 'menopause', 'pcod', 'pcos', 'mahwari', 'mahavari', 'garbh', 'माहवारी', 'पीरियड', 'गर्भ', 'गर्भावस्था', 'महिला', 'प्रेगनेंसी'],
  },
  {
    id: 'stomach',
    label: l('Stomach trouble', 'पेट की तकलीफ़'),
    dept: 'general',
    words: ['stomach', 'gas', 'acidity', 'loose motion', 'motion', 'constipation', 'vomiting', 'pet', 'pait', 'kabz', 'ulti', 'dast', 'पेट', 'गैस', 'एसिडिटी', 'कब्ज़', 'कब्ज', 'उल्टी', 'दस्त'],
  },
  {
    id: 'physio',
    label: l('Exercise after injury or surgery', 'चोट या ऑपरेशन के बाद कसरत'),
    dept: 'physio',
    words: ['physio', 'physiotherapy', 'exercise', 'stroke', 'stiffness', 'rehab', 'injury', 'kasrat', 'lakwa', 'chot', 'कसरत', 'फिज़ियो', 'फिजियो', 'फिज़ियोथेरेपी', 'लकवा', 'अकड़न', 'चोट'],
  },
  {
    id: 'checkup',
    label: l('General check-up', 'सामान्य जाँच'),
    dept: 'general',
    words: ['check', 'checkup', 'check-up', 'tired', 'weakness', 'general', 'kamzori', 'thakan', 'jaanch', 'janch', 'जाँच', 'जांच', 'कमज़ोरी', 'कमजोरी', 'थकान', 'चेकअप'],
  },
]

export const deptById = (id: string) => departments.find((d) => d.id === id)
export const docById = (id: string) => doctors.find((d) => d.id === id)
export const problemById = (id: string) => problems.find((p) => p.id === id)
export const doctorsIn = (dept: string) => doctors.filter((d) => d.dept === dept)

// ——— Practical facts (used by /visit/, the home page and the assistant) ———
export const facts = {
  reach: l(
    'The nearest metro station is Vaishali (Blue Line), about 10 to 15 minutes away by auto or e-rickshaw. From Noida Sector 62 it is about 15 minutes by road.',
    'सबसे पास का मेट्रो स्टेशन वैशाली (ब्लू लाइन) है। वहाँ से ऑटो या ई-रिक्शा से क़रीब 10 से 15 मिनट लगते हैं। नोएडा सेक्टर 62 से सड़क से क़रीब 15 मिनट।',
  ),
  parking: l(
    'Free parking for about 20 cars in the basement, and two-wheeler parking at the front. You can stop at the door to drop a patient.',
    'बेसमेंट में क़रीब 20 गाड़ियों की मुफ़्त पार्किंग है और सामने दोपहिया वाहनों की जगह। मरीज़ को उतारने के लिए गाड़ी दरवाज़े तक आ सकती है।',
  ),
  access: l(
    'The clinic is on the ground floor with a step-free entrance. A wheelchair is kept at the door; ask the guard or the front desk.',
    'क्लिनिक भूतल पर है और प्रवेश पर कोई सीढ़ी नहीं है। दरवाज़े पर व्हीलचेयर रखी रहती है; गार्ड या फ़्रंट डेस्क से माँग लें।',
  ),
  tests: l(
    'Blood and urine tests, ECG and digital X-ray are done at the clinic. Ultrasound, CT and MRI are not done here; the doctor will tell you where to go.',
    'ख़ून और पेशाब की जाँच, ईसीजी और डिजिटल एक्स-रे क्लिनिक में होते हैं। अल्ट्रासाउंड, सीटी और एमआरआई यहाँ नहीं होते; डॉक्टर बता देंगे कि कहाँ कराना है।',
  ),
  sampleTime: l(
    'Samples are taken at the clinic from 7:30 am to 11 am, Monday to Saturday. Come on an empty stomach if the doctor has written "fasting".',
    'सैंपल क्लिनिक में सोमवार से शनिवार, सुबह 7:30 से 11 बजे तक लिए जाते हैं। अगर डॉक्टर ने "खाली पेट" लिखा है तो बिना कुछ खाए आएँ।',
  ),
  homeCollection: l(
    'Home sample collection is available in Indirapuram, Vaishali and Vasundhara between 7 am and 10 am. The visit charge is ₹100. Please call the front desk one day before.',
    'इंदिरापुरम, वैशाली और वसुंधरा में सुबह 7 से 10 बजे के बीच घर से सैंपल लिया जाता है। आने का शुल्क ₹100 है। एक दिन पहले फ़्रंट डेस्क पर फ़ोन कर दें।',
  ),
  reports: l(
    'Most blood reports are ready the same evening by 6 pm. Collect a printed copy at the front desk, or ask for it on WhatsApp. X-ray films are given in about 30 minutes.',
    'ज़्यादातर ख़ून की रिपोर्ट उसी दिन शाम 6 बजे तक तैयार हो जाती हैं। छपी हुई कॉपी फ़्रंट डेस्क से लें या व्हाट्सऐप पर मँगवा लें। एक्स-रे की फ़िल्म क़रीब 30 मिनट में मिल जाती है।',
  ),
  payment: l(
    'Pay at the front desk by cash, UPI or card. Nothing is paid online. OPD visits are not cashless; you get a proper receipt for your insurance claim.',
    'भुगतान फ़्रंट डेस्क पर नक़द, यूपीआई या कार्ड से होता है। ऑनलाइन कुछ नहीं देना होता। ओपीडी में कैशलेस सुविधा नहीं है; बीमा क्लेम के लिए पक्की रसीद मिलती है।',
  ),
  followUp: l(
    'The consultation fee covers one follow-up visit with the same doctor within 7 days.',
    'परामर्श फ़ीस में 7 दिन के अंदर उसी डॉक्टर को एक बार दोबारा दिखाना शामिल है।',
  ),
  bring: l(
    'Bring old prescriptions, recent reports and the medicines you take now. Please reach 10 minutes before your time.',
    'पुराने पर्चे, हाल की रिपोर्ट और अभी चल रही दवाइयाँ साथ लाएँ। अपने समय से 10 मिनट पहले पहुँचें।',
  ),
  pharmacy: l(
    'The pharmacy inside the clinic is open from 8 am to 8:30 pm, Monday to Saturday, and gives medicines on a doctor\'s prescription.',
    'क्लिनिक के अंदर की दवा दुकान सोमवार से शनिवार, सुबह 8 से रात 8:30 बजे तक खुली रहती है और डॉक्टर के पर्चे पर दवा देती है।',
  ),
  vaccination: l(
    'Children\'s vaccines are given in the child care OPD, Monday to Saturday. Bring the vaccination card. The cost of the vaccine is told at the desk before it is given.',
    'बच्चों के टीके बाल रोग ओपीडी में सोमवार से शनिवार लगते हैं। टीकाकरण कार्ड साथ लाएँ। टीके की क़ीमत लगाने से पहले डेस्क पर बता दी जाती है।',
  ),
  change: l(
    'To change or cancel a time, call the front desk. There is no charge for changing.',
    'समय बदलने या रद्द करने के लिए फ़्रंट डेस्क पर फ़ोन करें। बदलने का कोई शुल्क नहीं है।',
  ),
  emergency: l(
    'Tasalli Clinic has no emergency department and no overnight beds. For chest pain, trouble breathing, heavy bleeding, fainting, signs of a stroke or a serious accident, go to the nearest hospital emergency at once, or call 112. For an ambulance call 108.',
    'तसल्ली क्लिनिक में इमरजेंसी विभाग और रात में भर्ती की सुविधा नहीं है। सीने में दर्द, साँस लेने में तकलीफ़, ज़्यादा ख़ून बहना, बेहोशी, लकवे के लक्षण या गंभीर दुर्घटना हो तो तुरंत सबसे पास के अस्पताल की इमरजेंसी में जाएँ या 112 पर फ़ोन करें। एम्बुलेंस के लिए 108 मिलाएँ।',
  ),
}
