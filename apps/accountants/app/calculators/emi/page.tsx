import { CalcFrame } from '@/components/CalcFrame'
import { EmiCalc } from '@/components/calc/EmiCalc'

export const metadata = {
  title: 'EMI calculator with a year-by-year schedule',
  description: 'Monthly instalment, total interest and a yearly schedule of principal, interest and balance for a home, car or business loan.',
  alternates: { canonical: '/calculators/emi/' },
}

export default function Page() {
  return (
    <CalcFrame current="emi" title="EMI calculator" lede="What a loan costs each month and over its life, with a year-by-year schedule of how much goes to the bank as interest and how much pays off the loan.">
      <EmiCalc />
    </CalcFrame>
  )
}
