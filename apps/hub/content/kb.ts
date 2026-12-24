// What the assistant in the services section knows. It answers from the words on this site and nothing else.
import type { AssistantOptions, KbEntry } from '@rohit/kit/assistant'
import { owner } from '@rohit/kit/owner'
import { chatSamples, samples } from './catalog'

const concepts = samples.filter((s) => s.status !== 'real')
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0])

const general: KbEntry[] = [
  {
    id: 'price',
    label: 'What does it cost?',
    ask: ['what does a website cost', 'how much do you charge', 'website ka price kitna hai', 'price for a chatbot', 'what is your fee'],
    keywords: ['price', 'quote'],
    answer: 'It depends on the pages and features, so there is no price list here. After a first chat you get a plan in writing with the price and what is not included. Nothing starts until you agree.',
    action: { label: 'Ask for a price', event: 'whatsapp' },
    next: ['steps', 'own', 'after'],
  },
  {
    id: 'steps',
    label: 'How does it work?',
    ask: ['how do you work', 'what are the steps', 'what is the process', 'how do we start', 'kaise shuru kare'],
    keywords: ['process', 'steps', 'start'],
    answer: 'We talk about what you sell. You get a plan in writing. You see a real first page early, on your phone. Then I build while you check a private link, and it goes live with every login handed over.',
    action: { label: 'See the steps', href: '#process' },
    next: ['price', 'after', 'hindi'],
  },
  {
    id: 'time',
    label: 'How long does it take?',
    ask: ['how long does it take', 'how many days', 'when will my website be ready', 'kitne din lagenge'],
    keywords: ['days', 'weeks', 'deadline', 'long', 'ready', 'din'],
    answer: 'This site does not promise a number of days, because it depends on what you need. Ask Rohit with your pages in mind and he can tell you.',
    action: { label: 'Ask Rohit', event: 'whatsapp' },
    next: ['steps', 'price'],
  },
  {
    id: 'own',
    label: 'Will I own the site?',
    ask: ['will i own the website', 'do i get the files', 'who keeps the logins', 'is the site mine'],
    keywords: ['own', 'files', 'login', 'logins', 'password'],
    answer: 'Yes. You get the files and every login. The site is yours.',
    next: ['after', 'price'],
  },
  {
    id: 'after',
    label: 'What happens after launch?',
    ask: ['what happens after launch', 'do you give support', 'can you fix things later', 'maintenance', 'can i change prices and photos myself'],
    keywords: ['support', 'maintenance', 'changes', 'update', 'launch'],
    answer: 'Small fixes after launch are part of the job. Bigger additions are quoted separately. I also show you how to change your own prices and photos.',
    next: ['own', 'price'],
  },
  {
    id: 'hindi',
    label: 'Can it reply in Hindi?',
    ask: ['can the chatbot reply in hindi', 'hindi me jawab dega', 'which languages', 'does it work on whatsapp'],
    keywords: ['hindi', 'english', 'language', 'whatsapp'],
    answer: 'Yes. An assistant for your business can answer in Hindi or English, on your website or on WhatsApp. This small one is written in English.',
    next: ['chatbot', 'voice', 'price'],
  },
  {
    id: 'chatbot',
    label: 'What can a chatbot do for me?',
    ask: ['what can a chatbot do', 'tell me about chatbots', 'website assistant for my business', 'what if it does not know the answer'],
    keywords: ['chatbot', 'bot', 'assistant', 'chat'],
    answer: `It answers from your own menu, price list, timings and policies, at any hour. When it does not know, it says so and hands over to a person.${chatSamples.length ? ` You can try one on these samples: ${list(chatSamples.map((s) => s.name))}.` : ''}`,
    action: chatSamples[0] ? { label: `Try ${chatSamples[0].name}`, href: chatSamples[0].url } : undefined,
    next: ['hindi', 'voice', 'price'],
  },
  {
    id: 'voice',
    label: 'What is a voice agent?',
    ask: ['what is a voice agent', 'can it answer phone calls', 'missed calls', 'who picks up the phone'],
    keywords: ['voice', 'calls', 'missed', 'phone'],
    answer: 'It picks up the phone when you cannot, takes the booking or the callback, and the details reach you on WhatsApp. Building voice agents is also my day job.',
    next: ['chatbot', 'price'],
  },
  {
    id: 'clients',
    label: 'Who have you worked with?',
    ask: ['who are your clients', 'show me your clients', 'do you have reviews', 'are these real businesses', 'are the samples real'],
    keywords: ['clients', 'reviews', 'testimonials', 'real', 'fictional'],
    answer: 'I am starting out as a freelancer, so there is no client list yet. The sample businesses are fictional. I built them to show the standard of my work. My own portfolio is a real site.',
    action: { label: 'See all samples', href: '/websites/' },
    next: ['who', 'price'],
  },
  {
    id: 'who',
    label: 'Who is Rohit?',
    ask: ['who is rohit', 'who are you', 'tell me about yourself', 'what is your experience'],
    keywords: ['rohit', 'experience', 'background'],
    answer: `Rohit Sharma is an AI engineer in ${owner.city}. Since ${owner.since} he has been a founding AI engineer at a voice AI company.`,
    action: { label: 'Read more', href: '#about' },
    next: ['clients', 'where', 'contact'],
  },
  {
    id: 'employer',
    label: 'Where do you work?',
    ask: ['which company do you work at', 'where do you work', 'name of your company', 'who is your employer', 'your day job'],
    keywords: ['employer', 'job', 'work at'],
    answer: 'At a voice AI company, as a founding AI engineer. This site does not name it.',
    next: ['who', 'clients', 'contact'],
  },
  {
    id: 'apps',
    label: 'Do you make mobile apps?',
    ask: ['can you make an app', 'do you make mobile apps', 'android app', 'iphone app'],
    keywords: ['app', 'apps', 'android', 'iphone', 'mobile'],
    answer: 'Mobile apps are not among the services on this site. It offers websites, chatbots and voice agents. Ask Rohit if you need one.',
    action: { label: 'Ask Rohit', event: 'whatsapp' },
    next: ['services', 'price', 'contact'],
  },
  {
    id: 'where',
    label: 'Where are you based?',
    ask: ['where are you based', 'which city', 'kahan se ho', 'your address'],
    keywords: ['location', 'city', 'noida', 'based'],
    answer: 'Noida, Uttar Pradesh.',
    next: ['contact', 'who'],
  },
  {
    id: 'contact',
    label: 'How do I reach you?',
    ask: ['how do i contact you', 'your phone number', 'whatsapp number', 'email address'],
    keywords: ['contact'],
    answer: `WhatsApp is quickest. You can also call ${owner.phone} or write to ${owner.email}.`,
    action: { label: 'WhatsApp Rohit', event: 'whatsapp' },
    next: ['price', 'steps'],
  },
  {
    id: 'services',
    label: 'What do you build?',
    ask: ['what do you build', 'your services', 'what can you do for me', 'domain hosting email payments'],
    keywords: ['services', 'domain', 'hosting', 'analytics'],
    answer: 'Websites, website chatbots, voice agents, and all of it together: domain, hosting, business email, booking, payments, Google Business profile and analytics.',
    next: ['price', 'chatbot', 'voice'],
  },
]

/** One entry for every sample, so "do you make sites for dentists?" opens the closest one. */
const trades: KbEntry[] = concepts.map((s) => ({
  id: `sample-${s.slug}`,
  label: `Show me: ${s.businessType}`,
  ask: [`website for a ${s.typeNoun}`, s.businessType, ...s.alsoFor.map((a) => `website for ${a}`)],
  // what the sample is counts for more than what it could also be used for
  keywords: [s.typeNoun, s.businessType],
  answer: `There is a sample close to that: ${s.name}, a made-up ${s.typeNoun}. ${s.moment}`,
  action: { label: `See the ${s.name} sample`, href: `/websites/${s.slug}/` },
  next: ['price', 'steps', 'chatbot'],
}))

export const kb: KbEntry[] = [...general, ...trades]

export const kbOptions: AssistantOptions = {
  business: owner.name,
  greeting: 'Hello. I am an automated assistant. I answer only from what is written on this site.',
  unknown: 'That is not written on this site, so I will not guess. Rohit can answer it himself.',
  starters: ['own', 'price', 'steps', 'chatbot'],
  fallbackAction: { label: 'Ask Rohit on WhatsApp', event: 'whatsapp' },
}
