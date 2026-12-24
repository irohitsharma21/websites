// The assistant's answers in Roman-script Hindi, for people who type that way ("doctor kab baithte hain").
// Figures, names, times and the phone number come from content/data.ts, so they cannot drift from the page.
import { formatINR } from '@rohit/kit/inr'
import { clinic, departments, type Department, type Doctor, type Problem } from './data'
import { scheduleLines } from '@/lib/slots'

const phone = clinic.phone.replace(/ /g, '\u00a0')
const [week, sunday] = clinic.hours
const names = departments.map((d) => d.name.en).join(', ')
const DESK = `front desk par ${phone} par phone karein (${clinic.deskHours.en})`

export const HG: Record<string, string> = {
  timings: `Clinic Monday se Saturday ${week.time.en} khula rehta hai, sabhi department. Sunday ko ${sunday.time.en}, sirf general medicine. Holi aur Diwali par band rehta hai. Har doctor ke OPD ke din tay hain.`,
  fees: `Doctor ki fees: ${departments.map((d) => `${d.name.en} ${formatINR(d.fee)}`).join(', ')}. Physiotherapy ki fees 45 minute ke har session ki hai. Isi fees mein 7 din ke andar usi doctor ko ek baar dobara dikhana shaamil hai. Payment front desk par cash, UPI ya card se hota hai.`,
  departments: `Yahan saat department hain: ${names}. Emergency department nahin hai.`,
  book: 'Booking chaar chhote steps mein hoti hai: takleef chunein, doctor chunein, din aur time chunein, phir mareez ka naam aur mobile number likhein. Online koi payment nahin maanga jaata. Yeh demo website hai: booking ek namoona hai aur kuchh bheja nahin jaata.',
  reports: 'Zyadatar blood report usi din shaam 6 baje tak taiyaar ho jaati hain. Print front desk se lein ya WhatsApp par mangwa lein. X-ray film kareeb 30 minute mein mil jaati hai.',
  home: 'Indirapuram, Vaishali aur Vasundhara mein subah 7 se 10 baje ke beech ghar se sample liya jaata hai. Aane ka charge ₹100 hai. Ek din pehle front desk par phone kar dein.',
  tests: 'Blood aur urine test, ECG aur digital X-ray clinic mein hote hain. Ultrasound, CT aur MRI yahan nahin hote; doctor bata denge ki kahan karana hai. Sample Monday se Saturday, subah 7:30 se 11 baje tak liye jaate hain. Doctor ne "fasting" likha ho to khaali pet aayein.',
  parking: 'Basement mein kareeb 20 gaadiyon ki free parking hai aur saamne two-wheeler ki jagah. Mareez ko utaarne ke liye gaadi darwaze tak aa sakti hai. Clinic ground floor par hai aur entrance par koi seedhi nahin hai.',
  reach: `Clinic ${clinic.address.en} mein hai. Sabse paas ka metro station Vaishali (Blue Line) hai; wahan se auto ya e-rickshaw se kareeb 10 se 15 minute lagte hain. Noida Sector 62 se sadak se kareeb 15 minute.`,
  payment: 'Payment front desk par cash, UPI ya card se hota hai. Online kuchh nahin dena hota. OPD mein cashless suvidha nahin hai; insurance claim ke liye pakki receipt milti hai.',
  followup: 'Fees mein 7 din ke andar usi doctor ko ek baar dobara dikhana shaamil hai.',
  bring: 'Purane parche, haal ki report aur abhi chal rahi dawaiyan saath laayein. Apne time se 10 minute pehle pahunchein.',
  change: `Time badalne ya cancel karne ke liye front desk par phone karein. Badalne ka koi charge nahin hai. Number ${phone} hai, ${clinic.deskHours.en}.`,
  emergency:
    'Tasalli Clinic mein emergency department aur raat mein bharti ki suvidha nahin hai. Seene mein dard, saans lene mein takleef, zyada khoon behna, behoshi, lakwe ke lakshan ya serious accident ho to turant sabse paas ke hospital ki emergency mein jaayein ya 112 par phone karein. Ambulance ke liye 108.',
  pharmacy: 'Clinic ke andar ki dawa ki dukaan Monday se Saturday, subah 8 se raat 8:30 baje tak khuli rehti hai aur doctor ke parche par dawa deti hai.',
  access: 'Clinic ground floor par hai aur entrance par koi seedhi nahin hai. Darwaze par wheelchair rakhi rehti hai; guard ya front desk se maang lein.',
  vaccination: 'Bachchon ke teeke child care OPD mein Monday se Saturday lagte hain. Vaccination card saath laayein. Teeke ki keemat lagane se pehle desk par bata di jaati hai.',
  contact: `Front desk ka number ${phone} hai. Monday se Saturday ${clinic.deskHours.en} aur Sunday ko ${sunday.time.en} phone uthaya jaata hai.`,
}

export const hgDept = (d: Department, docs: Doctor[]) =>
  `${d.name.en} mein ${docs
    .map((x) => `${x.name.en} (${x.role.en}) baithte hain: ${scheduleLines(x).map((s) => `${s.days.en}, ${s.time.en}`).join('; ')}`)
    .join('. ')}. Fees ${formatINR(d.fee)}${d.id === 'physio' ? ', 45 minute ke har session ki' : d.id === 'dental' ? '; ilaaj ka kharch jaanch ke baad bataya jaata hai' : ''}.`

export const hgProblem = (p: Problem, d: Department, docs: Doctor[]) =>
  `Main ilaaj ki salah nahin de sakta, par yeh bata sakta hoon ki kise dikhana hai. ${p.label.en} ke liye ${d.name.en} mein dikhaya jaata hai: ${docs.map((x) => x.name.en).join(' ya ')}. Fees ${formatINR(d.fee)} hai.`

export const HG_TEXT = {
  greeting:
    'Namaste. Main Tasalli Clinic ka automated assistant hoon, koi insaan nahin. Is website se timing, fees, doctor, test, report, parking aur raaste ke baare mein bata sakta hoon aur booking shuru kar sakta hoon. Main ilaaj ki salah nahin de sakta.',
  identity:
    'Main Tasalli Clinic ki website ka automated assistant hoon. Na insaan hoon, na doctor. Sirf wahi batata hoon jo is site par likha hai. Baaki baaton ke liye front desk par phone karein.',
  thanks: 'Achchha laga ki madad hui. Kuchh aur jaanna hai?',
  unknown: `Yeh mujhe nahin pata: yeh is website par likha nahin hai. Kripya ${DESK}. Main time book karne mein bhi madad kar sakta hoon.`,
  emergency: 'Abhi 112 par phone karein ya sabse nazdeeki hospital jaayein. Is clinic mein emergency ka ilaaj nahin hota.',
  otherService: `Yeh is website par likhi services mein nahin hai, isliye main nahin keh sakta ki yeh yahan hota hai. Yahan ke department hain: ${names}. Pakka karne ke liye ${DESK}, ya doctor se poochhne ke liye time book karein.`,
  medical:
    'Maaf kijiye, main ilaaj ki salah nahin de sakta aur na dawa, dose ya ilaaj bata sakta hoon. Yeh sirf wahi doctor kar sakte hain jo aapko dekhein. Main sahi doctor aur khaali time dhoondhne mein madad kar sakta hoon. Emergency ho to abhi 112 par phone karein ya sabse paas ke hospital jaayein.',
}
