import { Funnel_Display, Funnel_Sans } from 'next/font/google'

export const display = Funnel_Display({ subsets: ['latin'], weight: ['500', '700'], display: 'swap', variable: '--font-display', adjustFontFallback: true })
export const textFont = Funnel_Sans({ subsets: ['latin'], weight: ['400', '500', '700'], display: 'swap', variable: '--font-text', adjustFontFallback: true })
