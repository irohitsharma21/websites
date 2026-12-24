// Words for the home page sections below the street: services, how I work, about.
// Facts about the owner come from @rohit/kit/owner only. No prices, no timelines, no client claims.
import type { CategoryId } from './types'

export interface Service {
  id: string
  title: string
  /** Two or three plain sentences: what it is and what the owner gets. */
  body: string[]
  /** Kinds of business it suits. */
  goodFor: string
  /** If this category has samples to show, the row links to them. */
  category?: CategoryId
}

export const services: Service[] = [
  {
    id: 'websites',
    title: 'Websites',
    body: [
      'Designed and built by me, from the first sketch to the live site. No templates, and no page builder that slows down later.',
      'It opens fast on a mid-range phone, because that is where most of your customers will see it.',
      'When it is done you get the files and every login. The site is yours.',
    ],
    goodFor: 'Shops, clinics, restaurants, hotels, schools, firms and factories. Any business that people look up before they call.',
    category: 'websites',
  },
  {
    id: 'chatbots',
    title: 'Website chatbots',
    body: [
      'An assistant that answers customers from your own content: your menu, price list, timings and policies.',
      'It works on the website or on WhatsApp, in Hindi or English, at any hour.',
      'When it does not know, it says so and hands the customer over to a person.',
    ],
    goodFor: 'Businesses that answer the same questions all day: clinics, hotels, coaching centres, online shops, property projects.',
    category: 'chatbots',
  },
  {
    id: 'voice-agents',
    title: 'Voice agents',
    body: [
      'An agent that picks up the phone when you cannot. It answers the common questions and takes the booking or the callback request.',
      'The details reach you on WhatsApp, so no enquiry is lost to a missed call.',
      'This is my day job: I am a founding AI engineer at a voice AI company.',
    ],
    goodFor: 'Places where the phone rings while everyone is busy: clinics, salons, garages, restaurants, sales offices.',
    category: 'voice-agents',
  },
  {
    id: 'end-to-end',
    title: 'End-to-end builds',
    body: [
      'Everything around the website, handled by one person: domain, hosting, business email, booking, payments, your Google Business profile and analytics.',
      'I also show you how to change your own content, so a new price or a new photo does not need a call to me.',
    ],
    goodFor: 'Owners who want one person to set it all up and explain it, instead of four vendors.',
  },
]

export interface Step {
  title: string
  body: string
}

export const steps: Step[] = [
  {
    title: 'We talk',
    body: 'A call or a WhatsApp chat. You tell me what you sell, who your customers are and what they ask you every day.',
  },
  {
    title: 'You get a plan in writing',
    body: 'The pages, the features, what I need from you, the price, and what is not included. Nothing starts until you agree to it.',
  },
  {
    title: 'You see the first screen early',
    body: 'A real page that opens on your phone, not a drawing. We settle the direction here, before I build the rest.',
  },
  {
    title: 'I build, you check',
    body: 'You get a private link that you can open at any time. Send changes on WhatsApp as you notice them; that is usually the quickest way.',
  },
  {
    title: 'It goes live',
    body: 'I set up the domain, the email and the Google listing, and hand over every login. I test it on phones before I tell you it is ready.',
  },
  {
    title: 'I stay reachable',
    body: 'Small changes and fixes after launch are part of the job. A bigger addition, such as a chatbot or online booking, is quoted separately.',
  },
]

export const about = {
  /** Said plainly because it is true: there are no clients to list yet. */
  honest:
    'I am starting out as a freelancer, so there is no client list here yet. The samples on this site are concepts I built to show the standard of my work; my own portfolio is the one real site among them.',
  /** What the day job involves, in plain words (from the experience section of the owner’s site). */
  work: [
    'I designed and put into production a voice AI agent, along with the backend it runs on.',
    'I trained a text-to-speech model to speak with expression, and built the fast pipelines that join language models, speech recognition, speech and business workflows.',
    'I deploy and look after these services on AWS and Google Cloud.',
  ],
  based: 'Based in Noida. I work with businesses across North India, in English or Hindi.',
}
