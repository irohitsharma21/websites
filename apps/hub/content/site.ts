// Words for the home page sections below the street: services, how we work, about.
// The site speaks as the studio (“we”). Facts about the person who leads it come from @rohit/kit/owner only, and are
// stated as his, never as the studio’s record. No prices, no timelines, no client claims, no team that is not described.
import { owner } from '@rohit/kit/owner'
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
    title: 'Websites and online stores',
    body: [
      'Designed and built by us, from the first sketch to the live site. Quick on a mid-range phone, because that is where your customers are.',
      'Stores with a cart, UPI and card payments, and orders you can manage yourself. On Shopify, if you would rather run it there.',
      'Domain, hosting, business email, Google Business profile and analytics set up. You get the files and every login.',
    ],
    goodFor: 'Shops, clinics, restaurants, hotels, schools, firms and factories.',
    category: 'websites',
  },
  {
    id: 'apps',
    title: 'Mobile and web apps',
    body: [
      'Simple Android and iPhone apps, built once for both.',
      'Web apps that open in the browser: bookings, orders, stock, staff and customer records.',
      'If a website that installs like an app would do the job for less, we will say so.',
    ],
    goodFor: 'Businesses whose customers come back, and teams that work from a phone.',
  },
  {
    id: 'chatbots',
    title: 'Chatbots and WhatsApp automation',
    body: [
      'An assistant that answers from your own menu, price list, timings and policies, in Hindi or English, at any hour.',
      'On WhatsApp it can also take bookings, send order updates and remind people of appointments.',
      'When it does not know, it says so and hands over to a person.',
    ],
    goodFor: 'Clinics, hotels, coaching centres, online shops, property projects.',
    category: 'chatbots',
  },
  {
    id: 'voice-agents',
    title: 'Voice agents',
    body: [
      'An agent that picks up the phone when you cannot, and takes the booking or the callback.',
      'The details reach you on WhatsApp, so no enquiry is lost to a missed call.',
      `Voice agents are the day job of ${owner.name}, who leads ${owner.brand}: he is a founding AI engineer at a voice AI company.`,
    ],
    goodFor: 'Clinics, salons, garages, restaurants, sales offices.',
    category: 'voice-agents',
  },
  {
    id: 'automation',
    title: 'Business automation and\u00a0dashboards',
    body: [
      'Leads, invoices, sheets and follow-ups that move on their own, so nobody copies and pastes.',
      'AI added to the software you already use: search your documents, sum up calls, read bills and PDFs.',
      'One screen that shows the day: enquiries, bookings, orders and payments.',
    ],
    goodFor: 'Owners and small teams who run the day on WhatsApp and Excel.',
  },
  {
    id: 'care',
    title: 'Care and support',
    body: [
      'A monthly plan, if you want one: updates, backups and the small changes you send us on WhatsApp.',
      'We read what the chatbot or voice agent has been saying, and correct it.',
      'You message us directly on WhatsApp, not a helpdesk.',
    ],
    goodFor: 'Anyone who would rather run the business than the website.',
  },
]

export interface Step {
  title: string
  body: string
}

export const steps: Step[] = [
  { title: 'We talk', body: 'A call or a WhatsApp chat about what you sell and what customers ask you every day.' },
  { title: 'A plan in writing', body: 'Pages, features, price and what is not included. Nothing starts until you agree.' },
  { title: 'The first screen, early', body: 'A real page on your phone, not a drawing, so we settle the direction first.' },
  { title: 'We build, you check', body: 'A private link you can open at any time. Send changes on WhatsApp.' },
  { title: 'It goes live', body: 'Domain, email and Google listing set up, tested on phones, every login handed over.' },
  { title: 'We stay reachable', body: 'Small fixes after launch are part of the job. Bigger additions are quoted separately.' },
]

export const about = {
  /** What the studio is, in one plain sentence. */
  studio: `A studio in ${owner.city} that builds websites, apps, chatbots and voice agents for small businesses.`,
  /** The samples are concepts, and this says so. */
  honest:
    'The samples on this site are concepts we designed and built ourselves, to show the standard of work you will get.',
  /** The background of the person who leads the studio, in plain words (from the experience section of his own site). It is his, not the studio’s. */
  work: [
    'He designed and put into production a voice AI agent, along with the backend it runs on.',
    'He trained a text-to-speech model to speak with expression, and built the fast pipelines that join language models, speech recognition, speech and business workflows.',
    'He deploys and looks after these services on AWS and Google Cloud.',
  ],
  based: `Based in ${owner.city}, ${owner.region}, ${owner.country}.`,
}
