# The main site (`apps/hub`, Vercel project `rohit-studio`)

The site Rohit sends to clients. Its first screen is a market street at dusk: every shopfront is one sample
business, it lights up as you reach it, and it opens that sample's page. The same samples are also a plain,
filterable list (`/websites/`), which is what visitors get without JavaScript, with reduced motion, or on a
weak phone. Design notes are in `BRIEF.md`; where each asset comes from is in `ASSETS.md`.

## Commands (run from the repository root)

```bash
node scripts/build.mjs hub       # static export to apps/hub/out (queued; never run `next dev` on the shared Mac)
node scripts/img.mjs hub         # AVIF/WebP + content/images.json from assets-src/img
node scripts/shots.mjs hub --paths /,/websites/,/websites/restaurant/   # look at it in real Chrome
node scripts/lh.mjs hub --paths /,/websites/                            # Lighthouse, mobile
node scripts/og.mjs hub          # public/og.jpg from the /og/ route (rebuild afterwards)
node scripts/deploy.mjs hub      # build + publish
```

`NEXT_PUBLIC_SHOW_ALL=1 node scripts/build.mjs hub` shows every sample, live or not. Use it only while
designing. A production build shows a sample only when its `live` flag is true.

## Where things are

| Path | What |
|---|---|
| `content/catalog.ts` | The catalogue: categories, sectors, the list of samples, WhatsApp messages. **Add samples here.** |
| `content/copy.ts` | The words for each sample, keyed by slug (no business names: those come from `docs/brands.json`). |
| `content/images.json` | Written by `scripts/img.mjs`. Do not edit by hand. |
| `content/clips.json` | Recordings: `{ "<slug>": { "mp4": "/clips/<slug>.mp4", "webm": "/clips/<slug>.webm", "poster": "samples/<slug>/desktop", "w": 1280, "h": 800, "seconds": 8 } }` |
| `components/SampleList*` | The plain list and its filters. |
| `components/wall/Stage.tsx`, `Clip.tsx` | Recording / screenshots on a sample page. |
| `lib/layout.ts` | Which cards on the wall are big, tall or normal, for any number of cards, with no holes. |
| `content/kb.ts` | What the small assistant in the services section can answer. Keep it to what the site says. |
| `app/websites/[slug]/page.tsx` | One page per sample. |
| `blender/` | The street scene. |

## Media for a sample

1. Screenshots: `assets-src/img/samples/<slug>/desktop.png` (1440×900 view) and `phone.png` (390×844 view),
   then `node scripts/img.mjs hub`. They become `samples/<slug>/desktop` and `samples/<slug>/phone` in
   `content/images.json`.
2. Recording (optional, always 24 fps: a 20 or 30 fps clip drops the whole page to 30 fps in Chrome): `public/clips/<slug>.mp4` and `.webm`, plus an entry in `content/clips.json` (shape
   above). It is silent, shows its poster first, plays only while on screen, and never plays by itself on
   data saver or with reduced motion.
3. Rebuild. Nothing else to edit: a page uses the recording if there is one, else the screenshot, else that
   sample's lit shopfront from the street.

## How the street is made

`blender/street.py` builds the whole street in Blender and renders it twice with the same camera: lights off
and lights on. `blender/tiles.mjs` cuts both renders into one tile per shop under `assets-src/img/street/`,
and `node scripts/img.mjs hub` turns those into the files the page loads. Run Blender only through
`node scripts/blender.mjs apps/hub/blender/street.py -- …` (the arguments are listed at the top of the file).

## How to add a sample

**A chatbot, a voice agent, or any sample that is not one of the 20 concept websites: add ONE object to
`extras` in `content/catalog.ts`.** Its category appears on the site by itself, and a category with no
visible sample is never shown.

```ts
{
  slug: 'clinic-chatbot',                  // becomes /websites/clinic-chatbot/
  shop: 'clinic',                          // which shopfront picture to borrow, or '' for none
  name: 'Tasalli Clinic assistant',        // what it is called
  category: 'chatbots',                    // 'websites' | 'chatbots' | 'voice-agents'
  url: 'https://example.vercel.app',       // where "View website" goes
  live: true,                              // false hides it everywhere
  status: 'concept',                       // 'concept' (fictional business) or 'real' (real work)
  descriptor: 'An appointment assistant for a multi-speciality clinic',
  businessType: 'Clinic & healthcare',     // the big label in the list
  typeNoun: 'clinic',                      // used in sentences and in the WhatsApp message
  sector: 'health-beauty',                 // one of the ids in `sectors`
  alsoFor: ['dentist', 'diagnostic lab'],  // words an owner might type in the search box
  place: 'Indirapuram, Ghaziabad',
  pitch: 'Patients ask in Hindi or English and get a slot without calling the reception.',
  moment: 'Ask it for a skin doctor on Saturday evening.',
  does: ['Fewer calls to the front desk for timings and fees.', 'Bookings arrive with the problem already described.'],
  features: ['Answers only from the clinic’s own content', 'Starts a booking', 'Says so when it does not know'],
  addOns: [{ title: 'WhatsApp version', detail: 'The same assistant on the clinic’s WhatsApp number.' }],
  kind: 'Chat assistant, booking',
},
```

To add a new category, add one line to `categories` in the same file and its id to `CategoryId` in
`content/types.ts`.

**A 21st concept website** (built in this repository like the others) needs three entries: the site in
`packages/kit/data/sites.json`, its name in `docs/brands.json`, and its words in `content/copy.ts` under
the same slug. It shows up when its `live` flag turns true (the deploy script does that).

**The shopfront is optional.** Without a tile named after `shop` the sample still appears in the list and
has its own page; it is simply not on the street. To give it one, add a building to `blender/street.py`,
render, and run `blender/tiles.mjs` and `scripts/img.mjs` again.

## Honesty rules this site keeps

Samples are concepts for fictional businesses and are labelled so on every row and page; the owner's own
portfolio is the only entry marked "Real work". Facts about the owner come only from
`packages/kit/src/owner.ts`. There are no clients, testimonials, awards, ratings or statistics anywhere.
