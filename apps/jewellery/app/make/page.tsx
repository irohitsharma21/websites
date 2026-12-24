import { Configurator } from '@/components/make/Configurator'

export const metadata = {
  title: 'Make yours',
  description: 'Choose the metal, stone, cut, carat, Indian ring size and engraving. The ring changes in front of you and the price slip shows every line.',
  alternates: { canonical: '/make/' },
}

export default function Make() {
  return (
    <main id="main">
      <Configurator />
    </main>
  )
}
