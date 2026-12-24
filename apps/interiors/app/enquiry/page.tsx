import EnquiryForm from '@/components/EnquiryForm'

export const metadata = {
  title: 'Send an enquiry',
  description: 'Send Studio Kamra the room you made, with your city, room size, budget band and timeline. A demo form: nothing is sent.',
}

export default function Enquiry() {
  return (
    <main id="main">
      <EnquiryForm />
    </main>
  )
}
