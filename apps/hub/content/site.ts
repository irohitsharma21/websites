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
      'Designed and built by me, from the first sketch to the live site. No page builder.',
      'Quick on a mid-range phone, because that is where your customers are.',
      'You get the files and every login. The site is yours.',
    ],
    goodFor: 'Shops, clinics, restaurants, hotels, schools, firms and factories.',
    category: 'websites',
  },
  {
    id: 'chatbots',
    title: 'Website chatbots',
    body: [
      'An assistant that answers from your own menu, price list, timings and policies.',
      'On the website or on WhatsApp, in Hindi or English, at any hour.',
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
      'This is my day job: I am a founding AI engineer at a voice AI company.',
    ],
    goodFor: 'Clinics, salons, garages, restaurants, sales offices.',
    category: 'voice-agents',
  },
  {
    id: 'end-to-end',
    title: 'End-to-end builds',
    body: [
      'Domain, hosting, business email, booking, payments, Google Business profile and analytics, set up by one person.',
      'I show you how to change your own prices and photos.',
    ],
    goodFor: 'Owners who want one person instead of four vendors.',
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
  { title: 'I build, you check', body: 'A private link you can open at any time. Send changes on WhatsApp.' },
  { title: 'It goes live', body: 'Domain, email and Google listing set up, tested on phones, every login handed over.' },
  { title: 'I stay reachable', body: 'Small fixes after launch are part of the job. Bigger additions are quoted separately.' },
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
  based: 'Based in Noida, Uttar Pradesh, India.',
}
