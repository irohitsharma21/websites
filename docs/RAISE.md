# Raise the bar (25 Dec, 01:50 IST). This overrides BUILDER.md and SITES.md wherever they disagree.

## What happened

The owner opened the first live sites (law firm, logistics company, accountants, software start-up, salon) and said:

> "it's so basic… I wanted the best UI possible… add creativity… it looks like a school project."

He is right. They are tidy, correct and fast, and they look like documents: a headline on the left, a paragraph, a button, rows of text on a pale page, no picture, no depth, nothing moving. A shop owner looking at them would not think "I want this".

He named the level he means: **motionsites.ai**. A screenshot of its gallery is at `.locks/ref/motionsites.jpg` — **open it with Read now** and keep it in mind as the company your first screen has to stand in. (Reference only: copy nothing from it — no names, pictures, layouts or text. Match the level, not a design.)

## What that level is

Every design there is a **poster that moves**:

1. **One big subject fills the first screen.** A rendered object (a ring on a hand, a car, a game controller taken apart, pendant lamps hanging from the top edge), a filmed or photographed scene (a villa, a tower at dusk, a ramen cook, a gym interior), or a drawn world. It is large — usually more than half the screen — and it is lit, graded and cut out properly.
2. **Type is part of the picture.** The name or the line is huge (often the full width of the screen) and it is *composed with* the subject: letters sit behind the object, the object overlaps them, a word wraps round it. It is never "small heading, paragraph, button" in a column.
3. **It moves from the first second.** The subject turns, drifts, breathes, is filmed, or reacts to the pointer; the type arrives with a designed entrance.
4. **Scroll is directed.** Pinned scenes, the subject changing as you scroll, pictures revealed by a moving mask, a horizontal run of work, a number that counts — each section has its own idea. Not the same fade-up everywhere.
5. **Every section carries a picture or a made thing.** No section is only rows of text.
6. **Colour is committed.** A saturated or deep signature colour used across whole screens (a red wall, an orange field, a night-green), or a rich dark photographic scene. Not pale-grey-on-white.

## The new rules for your site

- **Rebuild your first screen as a poster** by those six points, at 390 px first, then 1440 px. Your working feature stays (it is good) — it moves *into* or *below* the poster instead of being the page.
- **Give every section a visual and its own motion idea.** Cut text hard: if a paragraph is not needed to choose or buy, delete it. Big pictures, short lines.
- **Use the motion tools already installed**: `gsap` (+ ScrollTrigger), `lenis` via `@rohit/kit/smooth-scroll`, `motion`, `three` / `@react-three/fiber` / `drei`. On pointer devices add the small things that make a site feel expensive: buttons with weight, pictures that respond to the pointer, a cursor that changes over things you can open.
- **The "professional" restriction is withdrawn.** Company, clinic, law firm, accountants, school, software and industrial may (and must) now have a hero visual, depth, colour and directed scroll. No loading screen still. They must still be easy to use and quick to load.

### Where the subject comes from (pick the fastest that looks excellent)

- **Real-time 3D in three.js** with a small CC0 studio or sky HDRI from Poly Haven (`https://api.polyhaven.com`), PBR materials, soft shadows, transparent canvas so type can sit behind the object. No queue. Best for objects (a valve, a ring, a lamp, a barbell, a scooter on a little city). Poly Haven also has CC0 3D models (`/assets?t=models`).
- **Blender** with a transparent film so the subject is a clean cut-out. The queue runs two at a time; each run under 90 seconds; stills ≤ 1600 px; sequences ≤ 36 frames.
- **Film**: free-licence clips from Pexels (find them the way you found photographs; never a paid or "plus" library). Re-encode with `node_modules/ffmpeg-static/ffmpeg` to a silent loop, 720p, ≤ 1.5 MB (H.264 `.mp4` + `.webm`), `muted loop playsinline`, with an AVIF poster shown first. Hands, places, food, objects, weather and roads are fine; **no identifiable person presented as staff, an owner or a customer.** Credit every clip in ASSETS.md.
- **Photographs** (Unsplash/Pexels), used big, cut out or graded as one set.
- **A drawn world** in SVG/canvas/shader — only if it is rich (layers, light, movement), never flat diagram lines on white.

### Performance, re-balanced (the owner chose looks)

- Mobile Lighthouse performance: professional ≥ 85, crafted ≥ 80, cinematic ≥ 70. Accessibility ≥ 95 stays. CLS < 0.05 stays.
- First screen ≤ 2.5 MB: show a still poster (AVIF, ≤ 200 KB) at once; start video / 3D after first paint.
- 60 fps on a mid-range phone: cap pixel ratio at 1.5–2, pause anything off-screen, simplify on `useQuality()` low.
- `prefers-reduced-motion`: the still poster, no scroll scenes.

### Still in force

- Honesty rules: fictional business, demo forms that say so, "Concept by Rohit Sharma" on every page, no invented clients, awards, ratings or numbers, no stock person presented as a named professional.
- The brief's avoid-list (PROMPT.md, "Avoid these"): no cream + serif + terracotta, no purple/blue gradient on dark, no glass cards, no "01 / 02 / 03" labels, no tiny uppercase label over every heading, no one italic accent word, no pill buttons everywhere, no three equal icon cards, no emoji icons, no identical fade-up on every section, no body text laid over a busy picture, no centred hero with two buttons, no vague copy. Giant type *behind* or *around* a cut-out subject is fine and is the point; small text on a noisy photo is not.
- Phone first. Keyboard and touch equivalents. Nothing shared between samples.
- Machine rules: never `next dev`; `node scripts/build.mjs <slug>`; Blender only through `node scripts/blender.mjs`.

## The test before you deploy

Take your first screen at 1440 and 390 and look at it beside `.locks/ref/motionsites.jpg`.

- Would it hold its place in that gallery, or would it be the plain one?
- Cover the logo: is there one image a visitor would remember tomorrow?
- Does something move within the first second, and does scrolling one screen show a second idea?

If any answer is no, it is not done. Do not deploy a plain version.

## Clock

Upgraded version **live by 03:05 IST**. You have **one more deployment** for it (a second only to repair something broken). Do the first screen first: if time runs out, a stunning first screen with the old sections below beats a half-changed page.

Final message: the report in BUILDER.md's format again, with BEST SCREENSHOT being the new first screen.
