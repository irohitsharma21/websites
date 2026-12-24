# Build my freelance showcase: 1 main site + 20 live sample websites

I'm Rohit Sharma, an AI engineer in Noida, starting out as a freelancer. I build websites end to end and add things like chatbots to them. When I talk to a client I want to open a finished website for their kind of business, instead of explaining what I could make.

Build two things in `~/Developer/freelance`:

1. **The main site**, which presents my services and shows every sample.
2. **20 sample websites**, one per type of business, each deployed at its own Vercel URL. "View website" on the main site opens the sample in a new tab.

The visitor is usually a business owner in North India, often on a mid-range Android phone, often arriving from a WhatsApp link I sent. Within ten seconds they should think "I want this for my business." Quality matters more than speed or token cost.

You own this codebase and its design. Make the decisions yourself and keep going until all 21 sites are live and checked.

## The quality bar

Open https://rohit-sharma-ai.vercel.app/ in a real browser and scroll all of it. That is the level of **finish** I expect: smooth at 60 fps, every transition considered, nothing left at a default. Match its finish, not its style. No sample should look like it: no black sci-fi look, no HUD labels, no glowing particles.

**Most samples should not be cinematic.** Each one gets the treatment that sells that business:

- **Cinematic**: 3D or pre-rendered scenes, scroll-driven, one unforgettable moment.
- **Crafted**: strong photography, type and motion, with one clever interaction. No 3D journey.
- **Professional**: calm, fast and precise. No 3D, no scroll effects, no loading screen. It impresses through typography, spacing, clear content and tools that work. These need as much care as the cinematic ones.

## The 20 samples

The look column is a starting direction. Improve on it if you have a better idea, but keep all 20 clearly different from each other. Fonts are from Google Fonts; if one doesn't suit, choose another.

### Cinematic

| Slug | Business | Signature moment | Working feature | Look |
|---|---|---|---|---|
| `realestate` | Luxury residential tower | A photoreal building at dusk. Moving the cursor over it opens a lens that shows the architectural drawing underneath: structure, floor plates, dimensions. Scrolling separates the floors; clicking one opens its plan. | Flat finder by floor, size, facing and price, with availability | Dusk sky, Prussian blue `#0B2A4A` drawing; Archivo Expanded |
| `garage` | Car garage and detailing | One wheel corner (alloy, disc, caliper, suspension) comes apart as you scroll. Each part opens its service and price. | Service estimate builder and slot booking | Bright workshop, concrete `#C9CCCB`, red `#E1251B`; Saira Extra Condensed |
| `hotel` | Hill resort | One valley view moves from dawn to night as you scroll, and the page shows what a guest does at each hour. | Room and date booking with prices | Colours taken from the sky at that hour; Marcellus, Figtree |
| `jewellery` | Fine jewellery house | A ring in real time with believable gem refraction, turned by hand. | Choose metal, stone, size and engraving; price updates | Oxblood `#2A0A10`, metal; Bodoni Moda |
| `travel` | Himalayan trips | A flight over real mountain terrain along the actual route, stopping at each camp. | Trip builder: days, group size, difficulty, cost | Snow, glacier blue, tent orange `#FF5A1F`; Bricolage Grotesque |
| `interiors` | Interior design studio | One room, one fixed camera. Change wall, floor, sofa and time of day, and the room changes photorealistically. | Save a look and send it as an enquiry | Plaster sage `#D5D8CF`; Familjen Grotesk |

### Crafted

| Slug | Business | Signature moment | Working feature | Look |
|---|---|---|---|---|
| `portfolio` | Personal portfolio of a photographer | The whole site is photographer's 18% grey, so only the pictures have colour. Images open from a contact sheet to full screen without a cut. | Filter by series, keyboard gallery, enquiry | Grey `#777777`, black text; Schibsted Grotesk |
| `restaurant` | North Indian fine dining | The menu is the hero. Moving through dishes changes the table setting behind them. | Table booking, veg/spice/allergen filters | Peacock green `#0F4C45`, brass; Rozha One, Mukta |
| `store` | Online lamp shop (e-commerce) | Every lamp has a switch. Turn lamps on and the page itself is lit by them. | Full shop: search, filters, variants, cart, demo checkout | Dusk plum `#3B2F4A` to warm light; Outfit |
| `gym` | Strength gym | Huge type that behaves like weight: it loads, bends and settles. | Class timetable, plan finder, trial booking | Cobalt `#1F3BFF`, chalk; Anybody |
| `cafe` | Bakery and café | "Out of the oven": the page follows the real clock and shows what is fresh now. | Pre-order with pickup time | Butter `#FFD65C`, cocoa `#3A1D12`; Bagel Fat One, Hanken Grotesk |
| `salon` | Salon and spa | Hair-smooth ribbon motion that links service, stylist and time in one flow. | Multi-service booking with total time and price | Lilac grey `#CFC7D9`, tomato `#E8432E`; Syne |
| `weddings` | Wedding and event planner | Choose functions (haldi, mehndi, sangeet, reception) and the page redecorates for each. | Budget planner by guests and city, shareable plan | Marigold `#F59E0B`, rani pink `#C2185B`; Gloock |

### Professional

| Slug | Business | What makes it excellent | Working feature | Look |
|---|---|---|---|---|
| `company` | Logistics group, corporate site | Perfect grid, clear story, a precise network map | Services, locations, careers with job filters | White, deep green `#00594C`; Red Hat Display |
| `clinic` | Multi-speciality clinic | Calm, large text, easy for older patients | Find a doctor by problem, book a slot, English/Hindi | Cool white, navy `#12355B`, coral; Figtree |
| `lawfirm` | Law firm | Pure typography, reads like a fine printed book | Practice finder, consultation request | White, black, burgundy `#6B0F1A`; Newsreader |
| `accountants` | Chartered accountants | Figures set beautifully, plain-language services | GST, EMI and SIP calculators, compliance calendar | Ledger green `#DCEBDD`, ink `#14281D`; IBM Plex Sans |
| `school` | School and coaching | Warm and organised, answers parents' questions first | Admission steps, fee estimate, timetable | Sky `#BFE3FF`, navy, red `#D7263D`; Parkinsans |
| `saas` | Software start-up | The hero is a small, really working version of the product | Interactive demo, pricing toggle, docs page | Cool grey `#F3F5F8`, ink, lime `#B6F000`; Onest |
| `industrial` | Manufacturer and exporter | Dense technical information made easy to scan | Product filter, spec comparison, quote request list | Steel `#DDE1E4`, blue `#006D9C`; Barlow Condensed |

Each sample has a home page plus the inner pages its working feature needs. Add a website assistant (chat) to `hotel`, `clinic`, `realestate` and `store`: it answers from that site's own content, can start the booking or enquiry, and says so when it doesn't know. Run it without any paid API, and never present it as a human.

## The main site

**Idea: a street at dusk.** Each shopfront is one of the sample businesses. You move along the street, a shop lights up as you reach it, and clicking it opens the website. Use pre-rendered layers (lights off and lights on, same camera) so it stays light on phones. If you find a stronger idea, use it and tell me why.

A busy client must never have to play with the street. From the first screen they can switch to a plain list of all samples, filter by business type, and contact me.

It also needs:

- A page per sample at `/websites/<slug>`: a short silent recording of its best moment, desktop and phone views, what it does for that business, what I can add, "View website", and a WhatsApp button with a prefilled message naming that business type.
- Services: websites, website chatbots, voice agents, and end-to-end builds. Show how I work, from first call to launch.
- Categories driven by data, so I can add "Chatbots" or "Voice agents" samples later by adding an entry. Don't show empty or "coming soon" categories.
- Under personal portfolios, my own site (https://rohit-sharma-ai.vercel.app/) as a second entry, marked as real work.

Take my contact details and facts about me from the contact and experience sections of that site. Don't name my employer; say "founding AI engineer at a voice AI company".

## Honesty rules

- The sample businesses are fictional. Invent names, and search the web to check each isn't a real business in that field. Every sample has a small, tasteful "Concept by Rohit Sharma" link back to the main site, and is described as a concept, never as client work.
- No invented clients, testimonials, awards, ratings or statistics about me. On samples, no fake reviews and no stock photo of a person presented as a named doctor, lawyer or customer.
- Demo forms and checkouts say clearly that they are demos. They never ask for card details and send nothing anywhere.

## Making the visuals

You can't take photographs, so plan the visuals before the layout. A weak picture ruins a good page.

- **Pre-rendered 3D**: use Blender from Python (`bpy`, installed with `uv`; it needs Python 3.13). Test a small render on the GPU first. This is the best route to photoreal results that also run on phones.
- **The real estate lens**: render the same building twice from the same camera, once photoreal and once as a drawing, aligned to the pixel, then reveal the second with a shader mask under the cursor or finger. The street, the lamps and the interiors room can use the same method.
- **Real-time 3D**: only where the visitor needs to turn or change the object.
- **Free assets**: Poly Haven (3D, textures, lighting), and Unsplash or Pexels photos under their free licences (not Unsplash+). Choose photos that look like one photographer took them, and grade them to match. Self-host everything. Record the source and licence of every asset in `ASSETS.md`.
- No visible brand logos, car badges or recognisable private buildings.

If a visual isn't convincing after honest attempts, change the concept to something you can do superbly.

## Avoid these

They make a site look AI-generated: cream backgrounds with a serif and terracotta; purple or blue gradients on dark; glass cards; numbered "01 / 02 / 03" labels; small monospace or uppercase labels above every heading; one italic accent word in a headline; pill buttons everywhere; three equal feature cards with icons; emoji as icons; the same fade-up on every section; text over a busy image; centred hero with two buttons; vague copy such as "Elevate your experience".

Write real copy for each business: specific, short, natural Indian English, prices in ₹. No lorem ipsum.

## Technical plan

- One repository with npm workspaces (pnpm isn't installed): `apps/hub`, `apps/<slug>`, `packages/kit`. Next.js with TypeScript, exported as static files, so I can move host later.
- Share plumbing only: smooth scroll, reduced motion, device quality level, SEO, the concept link, form logic. **Never share visual components between samples**, or they will start to look alike.
- This Mac is an M5 with 16 GB of memory. Run at most 4 builders at once and one Blender render at a time.
- Vercel free plan limits: 100 deployments a day, 100 MB per command-line upload, 100 GB of traffic a month, 5,000 image optimisations a month. So build locally and deploy with `vercel deploy --prebuilt --prod`, one project per site. Don't connect the repository to Vercel, because each push could redeploy every site. Create AVIF/WebP sizes yourself with `sharp`.
- Name the projects `rohit-<slug>` (main site: `rohit-studio`). If a URL is taken, pick a close, clean alternative. Keep all URLs in one data file used by the main site.

## How to work

1. **Set up.** Check the tools. Ask me to run `npx vercel login` if needed, and keep building while you wait.
2. **Set the standard.** Build `realestate`, `restaurant` and `lawfirm` first, one from each level. Take them all the way to finished and live.
3. **Build the main site** with those three in it, and deploy it.
4. **Build the other 17** in batches, deploying each as it passes. Send me its link and one screenshot.
5. **Review everything together**, fix, and redeploy.

I'm opting in to multi-agent work: use subagents and workflows wherever they help, up to about 60 agents in total. Give each builder one site, its row above, the rules here and the three finished sites as the standard for finish. Each builder writes a one-page design brief before coding: the idea, colours, type, layout of the first screen, motion, and what makes it different from its neighbours.

Keep `PROGRESS.md` up to date (each site's status, URL, open problems, next step) and commit after every site, so a new session can carry on if this one stops.

## When a site is done

The builder doesn't approve its own work. A fresh reviewer agent, which hasn't seen the code, uses the live site like a client and lists everything that looks cheap, confusing, broken or generic. Fix and repeat until it finds nothing worth fixing. A site is done when all of this is true:

- **Seen, not assumed**: screenshots at 390, 768, 1440 and 1920 px wide, plus frames through every scroll and hover sequence, have been opened and looked at. Tested in real Chrome with GPU rendering; check that the WebGL renderer isn't SwiftShader, or frame rates mean nothing.
- **Smooth**: 60 fps on this Mac. On a phone with 4x CPU slowdown, it scrolls without visible stutter. Simplify the scene on weak devices.
- **Fast**: Lighthouse mobile performance of at least 95 for professional, 90 for crafted and 80 for cinematic. Under 2.5 MB before the visitor scrolls on mobile. Layout shift under 0.05.
- **Works by touch**: every hover effect has an equally good touch version. The real estate lens follows a finger without blocking page scroll.
- **Accessible**: Lighthouse accessibility of at least 95, full keyboard use, visible focus, readable contrast, and a good version for reduced motion and for devices without WebGL.
- **Finished**: every link and button does something. Forms have validation, error, empty and success states. It has a custom 404, favicon, page titles, and a share image under 300 KB that looks great in a WhatsApp preview. No console errors.
- **Public**: the live URL opens in a logged-out browser.

At the end, put the first screen of all 21 sites in one image. If any two could be mistaken for the same designer's template, or share a layout, palette, typeface or signature interaction, redesign one of them.

## What you may do without asking

- Install npm packages, `bpy` and a Playwright browser. Download assets from the sources named above.
- Create a **private** GitHub repository `irohitsharma21/freelance`, commit and push to it.
- Create the 21 Vercel projects and deploy them publicly.
- Retry, restart and redo your own work as often as needed.

Ask me first before anything that costs money, any paid API, buying a domain, touching my other repositories or Vercel projects, or contacting anyone.

## Finishing the work

Don't stop while work remains. If you catch yourself listing what's left or offering to continue, do the next part instead. Work through ordinary problems such as errors, timeouts and failed renders. If something truly needs me, say exactly what, and carry on with everything that doesn't depend on it.

While you work, give me a short update at each milestone. At the end, write for someone who hasn't followed the work: the main link, a table of all 20 links, what was tested and the results, anything below the bar and why, and how to add a new sample.
