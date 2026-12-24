# Builder guide

You are building ONE site of a 21-site showcase. Read `PROMPT.md` (repo root) in full first: it is the owner's
brief and it wins over anything here. This guide adds the working rules of this repository.

The visitor is a business owner in North India on a mid-range Android phone, arriving from a WhatsApp link.
In ten seconds they should think "I want this for my business". Design phone-first, then make desktop excellent.

## Clock and machine rules (these override anything below)

- **Deadline: your site must be LIVE by 02:30 IST** (`node scripts/deploy.mjs <slug>`; run `date` now and plan
  backwards). Rough split: brief 5 min · visuals 20 min · build 30 min · checks and fixes 15 min. A complete,
  working, good-looking site on time beats a perfect one late. Deploy at most twice: once when it is whole,
  once after your final fixes. After 02:30 only fix what a reviewer sends you.
- About 20 builders share this 16 GB Mac. **Never run `next dev`.** Build with
  `node scripts/build.mjs <slug>` (queued, three at a time) and look at the result with
  `node scripts/shots.mjs <slug>` (queued). Never `npm run build`, never `npm install` without the lock wrapper.
- **Blender is one render at a time for everyone, so it is scarce.** Budget for your whole site: about
  10 minutes of render time in total, each run under 90 seconds. Stills ≤ 1600 px on the long side,
  sequences ≤ 36 frames at ≤ 1100 px, 32–64 samples with denoising; test at 15% size first. Start renders
  with `run_in_background` and write code while they queue. If the queue would sink your deadline, choose a
  visual you can make without Blender (hand-built SVG/canvas/shader work, or graded photographs) and make
  that superb.
- Lighthouse and fps numbers taken while others are compiling are pessimistic. Run each once near the end,
  fix real causes (image weight, JS weight, layout shift, contrast, tap targets), do not chase noise.
- Write files in few, large steps. Do not re-read documents you have already read. Do not narrate.

## Your inputs

- Your row in the tables of `PROMPT.md` (signature moment / working feature / look).
- `docs/brands.json` → your business name, city, address, demo phone, notes. Use the name exactly.
- `docs/REFERENCE.md` → what "finish" means here (match the finish, never the style).
- `docs/SITES.md` → the section for your site: direction for the visuals, pages and feature.
- `packages/kit` → shared plumbing (see below). `apps/<slug>/` → your app. Nothing else is yours to edit.

## Order of work

1. **Brief first.** Write `apps/<slug>/BRIEF.md` (one page): the idea, colours (hex), type (families, weights,
   sizes), layout of the first screen at 390 px and at 1440 px, motion, the signature moment in detail, the
   working feature and its pages, where every picture comes from, and what makes this site different from its
   neighbours in the table. Decide the visuals before the layout: a weak picture ruins a good page.
2. **Make the visuals** (renders, photos, drawings). Look at each one. If it is not convincing after honest
   attempts, change the concept to something you can do superbly.
3. **Build**: home page + the inner pages the working feature needs + custom 404.
4. **Check like a client** with the scripts below, and LOOK at the screenshots (Read the image files).
5. **Fix, rebuild, re-check** until every item in "Done means" holds.
6. **Report** (format at the end). Do not approve your own work: a separate reviewer will use the site.

Budget your effort: the signature moment and the first screen deserve the most care; then the working feature;
then everything else. Do not leave anything at a default.

## Stack and layout (fixed)

- Next.js 16 App Router + TypeScript, static export (`output: 'export'`, already configured). No server code,
  no API routes, no `next/image` optimisation, no runtime env vars.
- **Styling: CSS Modules + CSS custom properties**, written by hand for this site. No Tailwind, no UI kit,
  no component library, no icon font. Draw the few icons you need as inline SVG in this site's own style.
- Fonts: `next/font/google` (self-hosted at build time). Load only the weights/subsets you use;
  `display: 'swap'` with a tuned fallback (`adjustFontFallback`) so text does not jump.
- Allowed runtime libraries (already installed at the repo root, just import them): `three`,
  `@react-three/fiber`, `@react-three/drei`, `gsap` (all plugins are free now), `lenis`, `motion`, `zustand`.
  Add a line to your app's `package.json` dependencies for what you import, but DO NOT run `npm install`.
  If you truly need another package: `node scripts/with-lock.mjs npm -- npm install <pkg> -w apps/<slug>`.
- Trailing slashes are on: internal links are `/book/`, `/rooms/deodar/`. Use `next/link`.
- Files: `app/` (routes), `components/` (this site's own components), `content/` (data, copy, `images.json`),
  `lib/`, `public/` (served files), `blender/` (your .py scenes), `assets-src/` (originals; git-ignored),
  `BRIEF.md`, `ASSETS.md`.
- **Never import a component or stylesheet from another app, and never copy one.** Sharing visuals is the one
  thing the owner forbade: every sample must look like a different studio made it.

## The kit (plumbing only — import by sub-path)

| Import | What it gives you |
|---|---|
| `@rohit/kit/sites` | `siteUrl(slug)`, `samples`, `hub` — never hard-code a site URL |
| `@rohit/kit/seo` | `buildMetadata({...})`, `buildViewport(color)`, `jsonLd()` for the root layout |
| `@rohit/kit/concept` | `conceptLink(slug)` → `{ label: 'Concept by Rohit Sharma', href, title, disclosure }` |
| `@rohit/kit/form` | `useDemoForm`, `rules`, `all` — validation + idle/submitting/success/error; sends nothing |
| `@rohit/kit/assistant` | `createAssistant(kb, opts)` — on-device Q&A engine for the site assistant |
| `@rohit/kit/smooth-scroll` | `<SmoothScroll>` (Lenis; off for reduced motion; import `lenis/dist/lenis.css`) |
| `@rohit/kit/reduced-motion` | `usePrefersReducedMotion()`, `prefersReducedMotion()` |
| `@rohit/kit/quality` | `useQuality()` → `'low' | 'mid' | 'high'`, `webglInfo()`; `?q=low` forces it |
| `@rohit/kit/picture` | `<Picture img={images['hero/x']} alt sizes priority />` for `scripts/img.mjs` output |
| `@rohit/kit/inr` | `formatINR`, `shortINR`, `groupIN` (Indian digit grouping) |
| `@rohit/kit/storage` | `useLocalState(key, initial)` — persistent state that is safe with static export |
| `@rohit/kit/in-view` | `useInView(ref)` |
| `@rohit/kit/whatsapp` | `whatsappLink(number, message)` |

Read the source of what you use (`packages/kit/src/*`): each file is short. Do not edit the kit; if it lacks
something, write it in your own `lib/`.

## Pictures and 3D

- **Photos**: Unsplash and Pexels free-licence photos only (never Unsplash+: skip anything on
  `plus.unsplash.com`). Search in a browser (Chrome tools: load them with one ToolSearch call,
  `select:mcp__claude-in-chrome__navigate,mcp__claude-in-chrome__computer,mcp__claude-in-chrome__get_page_text,mcp__claude-in-chrome__javascript_tool,mcp__claude-in-chrome__read_page,mcp__claude-in-chrome__tabs_close_mcp`;
  open your own NEW tab with `navigate` + `newTab: true`, and close it when done). The search APIs block scripts,
  but the image files download fine with curl: `https://images.unsplash.com/photo-<id>?w=2600&q=85&fm=jpg`
  and `https://images.pexels.com/photos/<id>/pexels-photo-<id>.jpeg?auto=compress&w=2600`.
  LOOK at every photo you download (Read it) before using it. Choose a set that looks like one photographer
  took it, then grade the set to match with `sharp` (same white balance, contrast curve, saturation, grain).
  No visible brand logos, car badges, recognisable private buildings, or recognisable faces presented as a
  named person. No picture of a person presented as a named doctor, lawyer, stylist, teacher or customer.
- **Blender** (photoreal stills, layers and sequences): write the scene as Python in `apps/<slug>/blender/*.py`
  and run it ONLY through `node scripts/blender.mjs apps/<slug>/blender/scene.py -- <args>`. It queues behind a
  lock: one render at a time on this machine, shared by all builders, so keep each run short (aim under
  4 minutes; render in separate runs rather than one long one). Blender 5.3 (`bpy`), Cycles on the Metal GPU:
  ```python
  import bpy, sys
  argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
  scene = bpy.context.scene
  scene.render.engine = 'CYCLES'
  prefs = bpy.context.preferences.addons['cycles'].preferences
  prefs.compute_device_type = 'METAL'; prefs.get_devices()
  for d in prefs.devices: d.use = (d.type == 'METAL')
  scene.cycles.device = 'GPU'
  scene.cycles.samples = 96; scene.cycles.use_denoising = True   # test at 16 samples and 25% size first
  ```
  Always do a small test render first (25% size, 16 samples), look at it, then render final. Use Poly Haven
  HDRIs/textures/models for realism (`https://api.polyhaven.com/assets?t=hdris|textures|models`,
  `https://api.polyhaven.com/files/<id>` gives download URLs; all CC0). Same-camera layer pairs (lights off/on,
  photo/drawing) must be rendered at identical resolution and camera so they align to the pixel.
  For line drawings from the same camera use Freestyle or a Workbench/outline pass, not a hand-traced guess.
- **Real-time 3D** only where the visitor must turn or change the object. Load `three` with a dynamic import
  after first paint, show a real poster image first, pause rendering when off-screen or the tab is hidden,
  cap pixel ratio (`min(devicePixelRatio, 2)`; 1.5 on `mid`, 1 on `low`), and give `low` quality and
  no-WebGL visitors a good still or image-sequence version of the same moment. Optimise GLB with
  `npx gltf-transform optimize in.glb out.glb --texture-compress webp`.
- **Image pipeline**: put originals in `apps/<slug>/assets-src/img/…`, run `node scripts/img.mjs <slug>` →
  AVIF + WebP at several widths in `public/img/…` and `content/images.json` (sizes, blur, colour).
  Render with `<Picture>` and an accurate `sizes`. Everything is self-hosted; no hot-linking, no third-party
  requests at all at runtime (no analytics, no CDN fonts, no map tiles, no embeds).
- **Record every asset** in `apps/<slug>/ASSETS.md`: file, what it is, source URL, author, licence.

## Honesty (non-negotiable)

- The business is fictional. Somewhere quiet but visible on every page (usually the footer) there is the
  `conceptLink(slug)` link "Concept by Rohit Sharma" and its one-line disclosure. Small and tasteful.
- No invented reviews, ratings, awards, client logos, press quotes, "10,000+ happy customers" numbers.
  Plain facts about the fictional business (rooms, prices, timings, menu) are fine and should be specific.
- Every form, booking, order and checkout is a demo: say so next to the submit button and again in the
  success state ("This is a demo: nothing was sent and no booking was made"). Never ask for card, UPI ID,
  Aadhaar/PAN or passwords. Never send anything anywhere (no fetch, no mailto submit of form data).
- Phone numbers are the fictional ones from `brands.json`; do not make them `tel:` links that dial.
- The site assistant (hotel, clinic, realestate, store only) introduces itself as an automated assistant,
  answers only from this site's content, can start the booking/enquiry, and says plainly when it does not
  know. Build its knowledge base from your own content files so answers never drift from the page.

## Writing

Real copy, written for this business: specific, short, natural Indian English, prices in ₹ (use `formatINR`),
Indian formats (lakh/crore, dd Mon yyyy, 12-hour times). No lorem ipsum, no "Elevate your experience",
no filler sections. If a section has nothing true and useful to say, delete it.

## Look: avoid the AI-generated tells (from PROMPT.md — check your design against each one)

Cream background + serif + terracotta; purple/blue gradients on dark; glass cards; numbered "01 / 02 / 03"
labels; small monospace or uppercase labels above every heading; one italic accent word in a headline; pill
buttons everywhere; three equal feature cards with icons; emoji as icons; the same fade-up on every section;
text over a busy image; centred hero with two buttons; vague copy. Also: no black sci-fi, HUD labels or
glowing particles (that is the owner's own site).

## Finish (what makes it feel expensive)

- Every state is designed: hover, focus-visible, active/pressed, disabled, loading, empty, error, success.
- Motion is purposeful and varied per section; eased (never linear), 150–700 ms for UI; transform/opacity
  only; nothing animates on first paint that delays reading; scroll-driven scenes scrub exactly with scroll.
- Professional-tier sites: no 3D, no scroll effects, no loading screen. They impress with typography, spacing,
  clear content and tools that work.
- Reduced motion: a complete, good-looking version (cross-fades or static states), not a broken one.
- Touch: every hover effect has an equally good touch version. `touch-action` set so vertical page scroll is
  never blocked by a canvas, lens or carousel. Tap targets ≥ 44 px. No hover-only information.
- Keyboard: everything reachable and operable in a sensible order; visible, on-brand focus ring; Escape closes
  overlays; focus is trapped in dialogs and returned afterwards; skip link to main content.
- Type: fluid sizes with `clamp()`, sensible measure (45–75 characters), tabular figures for prices/tables,
  proper ₹, en dashes in ranges, no widows in headings (`text-wrap: balance`).
- Layout never shifts: every image/canvas/video has reserved space (`aspect-ratio` or width/height).
- Works from 320 px to 2560 px wide without sideways scroll or stretched lines.

## Performance budget

- Lighthouse mobile: performance ≥ 95 professional, ≥ 90 crafted, ≥ 80 cinematic; accessibility ≥ 95.
- < 2.5 MB transferred before the visitor scrolls on mobile; CLS < 0.05; the largest first-screen image is
  preloaded (`priority`) and is ≤ ~180 KB at phone width.
- Heavy JS (three, gsap plugins, the assistant, maps) loads with `dynamic(() => import(...), { ssr: false })`
  or `import()` after first paint / on first interaction. Below-the-fold images are lazy.
- 60 fps on this Mac; smooth scrolling at 4x CPU slowdown on phone size.

## Commands

```bash
node scripts/build.mjs <slug>              # static export to apps/<slug>/out (queued; run before every check below)
node scripts/img.mjs <slug>                # AVIF/WebP + content/images.json from assets-src/img
node scripts/shots.mjs <slug> --paths /,/your-page/   # real Chrome + GPU; 390/768/1440/1920; frames down the page
node scripts/shots.mjs <slug> --script apps/<slug>/shots.script.mjs   # + your hover/click/drag sequence
node scripts/shots.mjs <slug> --reduced --out .shots-reduced --widths 390,1440   # reduced-motion version
node scripts/lh.mjs <slug> --paths /,/your-page/      # Lighthouse mobile (queued, one at a time)
node scripts/fps.mjs <slug>                # frame times: desktop, and phone with 4x CPU slowdown
node scripts/og.mjs <slug>                 # screenshots your /og/ route to public/og.jpg (1200x630, < 300 KB)
node scripts/deploy.mjs <slug>             # build + publish to Vercel (prints the live URL). At most twice.
```

- Screenshots land in `apps/<slug>/.shots/<width>/`. Read them. Checking is not done until you have looked at
  every width and at frames through every scroll and hover sequence, and fixed what looks cheap or broken.
- The script flags console errors, failed requests, layout shift, sideways overflow, first-load size and a
  software WebGL renderer. All flags must be gone.
- Share image: make a route `app/og/page.tsx` (1200×630 layout, designed for a WhatsApp preview: name, what it
  is, one strong picture; no small text), run `node scripts/og.mjs <slug>`, rebuild. Mark that route noindex.
- Favicon: `app/icon.svg` (and `app/apple-icon.png` if you can) in this site's own style.

## Machine manners

Other builders share this Mac (16 GB). No dev servers; one build at a time; never `killall node`/`pkill`; never touch other apps, root files, `packages/kit` or
git (the orchestrator commits). Never run `npm install` without the lock wrapper. Do not open visible browser
windows except your own Chrome-tools tab for photo search.

## Done means (every line true, seen with your own eyes)

- Screenshots at 390, 768, 1440, 1920 looked at for every page, plus frames through each scroll/hover sequence.
- WebGL (if used) runs on the GPU in the checks, and the site has a good no-WebGL and reduced-motion version.
- `fps.mjs` says SMOOTH for both passes. `lh.mjs` passes for the home page and the main feature page.
- First load under 2.5 MB on mobile, CLS under 0.05, no console errors, no failed requests.
- Every link and button does something. Forms: validation, error, empty and success states, demo notice.
- Custom 404, favicon, page titles on every page, share image under 300 KB.
- Concept link + disclosure present. ASSETS.md complete. BRIEF.md matches what was built.
- Deployed with `node scripts/deploy.mjs <slug>` and the live URL opens (if the script says "NOT LOGGED IN",
  skip deployment and say so in your report).

## Final report (your last message, plain text, no preamble)

```
SITE: <slug> — <business name>
LIVE: <url or "not deployed: reason">
PAGES: <list of routes>
SIGNATURE MOMENT: <what was built, in two lines>
WORKING FEATURE: <what works>
CHECKS: lighthouse perf/a11y per page · fps result · first-load KB · CLS · console errors
BELOW THE BAR: <anything not meeting "Done means", and why — or "nothing known">
BEST SCREENSHOT: <absolute path of the one frame that shows the site best>
RECORDING IDEA: <which 6–10 second interaction best shows the site, as steps a script could replay>
```
