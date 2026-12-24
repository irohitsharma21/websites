import { CalcFrame } from '@/components/CalcFrame'
import { SipCalc } from '@/components/calc/SipCalc'

export const metadata = {
  title: 'SIP calculator: invested against estimated value',
  description: 'What a monthly SIP could grow to at the return you assume, year by year, with an optional yearly step-up. Returns are not guaranteed.',
  alternates: { canonical: '/calculators/sip/' },
}

export default function Page() {
  return (
    <CalcFrame current="sip" title="SIP calculator" lede="What a monthly investment could grow to at the return you assume, set against what you put in. Returns are not guaranteed: change the rate and see how much rests on it.">
      <SipCalc />
    </CalcFrame>
  )
}
