// Facts about the owner, transcribed from the contact and experience sections of his own site
// (https://rohit-sharma-ai.vercel.app/). Nothing here is invented. The employer is never named.
export const owner = {
  /** The studio's name: what the main site and every sample's footer say. Chosen by the owner on 25 Dec 2026. */
  brand: 'Revoraa',
  /** The person who leads it and answers the phone. */
  name: 'Rohit Sharma',
  role: 'AI Engineer',
  /** How the current job may be described. Do not name the employer anywhere. */
  position: 'Founding AI engineer at a voice AI company',
  since: 'March 2025',
  city: 'Noida',
  region: 'Uttar Pradesh',
  country: 'India',
  phone: '+91 8439381549',
  phoneHref: 'tel:+918439381549',
  /** The same number is used for WhatsApp links. */
  whatsapp: '+91 8439381549',
  email: 'rohitqwer0@gmail.com',
  emailHref: 'mailto:rohitqwer0@gmail.com',
  linkedin: 'https://linkedin.com/in/irohitsharma21',
  github: 'https://github.com/irohitsharma21',
  summary:
    'AI engineer working on generative AI, voice AI and real-time systems, with production experience building conversational agents, fine-tuning speech models and shipping backend infrastructure.',
  /** Statements from the experience section, with the employer removed. */
  experience: [
    'Architected and deployed a production voice AI agent and its FastAPI backend.',
    'Fine-tuned a text-to-speech model for expressive speech with controllable prosody.',
    'Built low-latency pipelines that join LLMs, speech-to-text, text-to-speech, tool calling and business workflows.',
    'Deploys, monitors and maintains production AI services on AWS and GCP.',
  ],
} as const
