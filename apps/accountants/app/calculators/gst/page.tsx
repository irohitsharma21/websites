import { CalcFrame } from '@/components/CalcFrame'
import { GstCalc } from '@/components/calc/GstCalc'

export const metadata = {
  title: 'GST calculator: add or remove GST, CGST, SGST/UTGST and IGST',
  description: 'Add GST to a price or take it out of an invoice total. Splits CGST and SGST/UTGST or IGST to the paisa, with the amount in words.',
  alternates: { canonical: '/calculators/gst/' },
}

export default function Page() {
  return (
    <CalcFrame current="gst" title="GST calculator" lede="Add GST to a price, or take it out of a total that already includes it. The split is worked out to the paisa and written the way it goes on an invoice.">
      <GstCalc />
    </CalcFrame>
  )
}
