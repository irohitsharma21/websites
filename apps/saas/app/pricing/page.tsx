import Pricing from '@/components/Pricing'

export const metadata = {
  title: 'Pricing',
  description: 'Pheri is free for one rider. After that it is ₹199 a rider a month billed yearly, or ₹249 month by month.',
  alternates: { canonical: '/pricing/' },
}

export default function Page() {
  return <Pricing />
}
