# REFERENCE: the finish level to match (not the style)

Source: https://rohit-sharma-ai.vercel.app/ studied in real Chrome on 2026-12-25 (M5 Mac, 1470×835 window, 2× DPR, GPU renderer "Apple M5" through ANGLE/Metal, warm cache). All 61 viewports were scrolled and screenshotted, and the CSS and JS bundles were read for exact values. Numbers below are measured or copied from the source. Items marked (source) were read in the code, not seen on screen.

**Read this first.** Copy the care, never the look. The site is a black sci-fi 3D journey with HUD read-outs, glowing particles, monospace uppercase micro-labels, "01 / 13" counters, pill buttons and blurred glass chips. All of those are banned for the samples (PROMPT.md, "Avoid these"). What transfers is the checklist in section 12.

## 1. What it is
- One page, 14 full-screen scenes (hero + 13), 51,102 px of scroll at 835 px tall: 61 viewports.
- One fixed WebGL canvas behind everything. Text is ordinary DOM in `position: sticky; height: 100svh` layers inside sections 260–660 vh tall.
- Vite, three.js r186, Lenis; no GSAP, no React. Bloom and a lens pass in post. Fonts: Geist and Geist Mono, variable, Google Fonts, `display=swap`.
- No image, video or audio file at all (`document.images.length` is 0): visuals are geometry and shaders, sound is synthesised. 40 requests, 1.28 MB uncompressed: two core JS files (471 KB, 248 KB), then one lazy JS (21–39 KB in the three measured) and one CSS (1–7 KB) chunk per scene.

## 2. Loading and intro
- The loader is content, not a spinner: a 560 px column written in the HTML, so it paints before any JS. Each real load step appends a line (elapsed seconds, step, detail, green OK); a 3-digit percentage in tabular numerals counts up; a 1 px bar grows by `scaleX` with a 0.6 s ease. Lines enter with a 6 px rise and a 0.5 s fade.
- Measured: log complete at 0.15 s, held 0.45 s, then the loader cross-fades out over 1.2 s while the scene is already rendering underneath. The name resolves letter by letter (blur 12 px→0, rise 0.12 em, 1.4–1.6 s each, 45 ms stagger); role line +0.75 s; tagline +1.05 s; side list +1.3 s.
- Interface chrome arrives last, staggered: nav +0.6 s (drops 8 px), bottom status +0.9 s, corner buttons +1.2 s and +1.3 s, each fading for 1.4 s. Everything is settled about 3.5 s after navigation.
- Only the first two scenes are built before the reveal; the rest load when idle, nearest first. Fonts are awaited with a 2.5 s cap, so a slow font cannot block (source). `?w=<scene>&p=<0–1>` opens any scene directly and skips the intro (source).

## 3. Scroll feel
- Lenis, `lerp 0.085`, wheel ×0.9, touch ×1.4. Measured: a 270 px wheel nudge covers 90 % of its distance in about 450 ms and is at rest in 1.0–1.2 s. Exponential ease-out, no overshoot, no snapping. The native scrollbar stays visible and works.
- Scroll position is the timeline. Progress 0–1 through a section moves the camera along a path and triggers each stage; scrolling back reverses it exactly. Nothing is a one-shot "play on enter", so nothing is missed or left half-played.
- Overlay text uses the same progress: opacity 0→1 with a 14 px rise, and `visibility: hidden` at 0 so invisible text cannot be clicked or read out.
- The camera is damped on top of the smoothed scroll, so the picture glides to rest after the wheel stops.
- Nothing is ever frozen: with the wheel still, scenes keep moving (traffic, data packets, a waveform); the hero cycles a three-item list on a 1 px timer bar.
- Frame time on the site's own read-out: 16.7 ms at 58 of 66 stops, worst seen 18.1 ms.

## 4. Handover between scenes
- The last viewport of every section is a handover, not a cut. The camera flies from scene A's end pose to scene B's start pose on a slight arc, the field of view opens by up to 16° and closes again, thin streaks fade in and out on a sine curve, and a status word reads "IN TRANSIT" until it lands.
- The section counter and name swap at the midpoint; the nav highlight slides to the new group in 0.7 s.
- All 13 handovers share this grammar although every scene looks different. No blank frame, no fade to black, no pop-in: the next scene is compiled before you reach it (source).
- Nav clicks and number keys travel through the scenes in between instead of jumping: 1.2 s + 0.55·√(viewports), capped at 4.5 s, ease-in-out cubic. Measured 3.2 s for a 12-viewport trip.

## 5. Hover, press, focus, cursor
- One curve nearly everywhere: `cubic-bezier(.22, 1, .36, 1)` on 67 of 82 CSS transitions, zero linear. Durations: 0.3–0.4 s colour and border, 0.5–0.8 s movement, 1.2–1.6 s first reveals.
- Nav item: text dim→white in 0.4 s; the active pill slides and resizes in 0.7 s.
- Contact row: label takes the accent, value brightens, a 1 px underline draws from the left in 0.8 s, the arrow moves 4 px right and 2 px up in 0.6 s. The arrow tells the truth: → for mail and phone, ↗ for links that leave the site.
- Buttons are magnetic: the "Keys" pill sat 6.5 px toward the pointer when hovered off-centre and eased back on leave.
- Hovering a 3D object lights its connections, dims the rest, and pins a two-line label to the pointer: what it is, and what a click will do.
- Cursor, fine pointers only (`(hover: hover) and (pointer: fine)`): a 4 px dot tracks exactly, a 34 px ring trails with damping, grows to 56 px with an accent border over anything clickable (0.5 s), shrinks to 26 px while pressed, hides when the pointer leaves the window. Touch gets no custom cursor and no hover-only controls (`@media (hover: none)`).
- Help overlay ("?"): backdrop blurs and fades in 0.5 s, panel rises 10 px and scales .985→1 in 0.6 s; Esc or a click outside closes it.
- Focus: Tab shows a ring on links and buttons, but it is the browser's default ring; only two custom `:focus-visible` rules exist. This is the one default left in place.

## 6. Typography
- Two families. Display and body are weight 300 (200 on two display words); nothing in the DOM is heavier than 500.
- Sizes are fluid, never stepped: hero name `clamp(38px, 6.4vw, 104px)` (94 px here), section title `clamp(34px, 4.6vw, 68px)`, contact name `clamp(44px, 7vw, 116px)`, lede `clamp(14px, 1.05vw, 16px)`.
- Tracking is set per size: −0.035 to −0.045 em on large mixed-case headings, +0.035 em on the uppercase name, +0.16 to +0.42 em on 9.5–12 px labels. Line-height .9–.98 on display, 1.5–1.6 on text; measure capped at 30–46 ch.
- Four text tones (#eaf0f6, #c9d2dc, white at 52 %, #6b7684) and one accent used only for state. Secondary text is translucent white, not flat grey, so it holds on any background.
- `tabular-nums` on every number that changes (percentage, counter, frame time, metrics): digits never jiggle.
- Headings arrive two ways only: the hero name per letter (section 2); every other heading with its block, a 14 px rise tied to scroll.
- Also set: antialiased smoothing, `optimizeLegibility`, a custom `::selection` colour, `white-space: nowrap` on names.

## 7. Spacing rhythm
- One gutter token, `clamp(18px, 3.2vw, 44px)`, on all four edges. Nav, headings, progress, corner buttons and footer sit on the same left and right lines.
- Fixed anchors: heading block 18 vh from the top (13 vh on phones), captions about 100 px above the bottom edge, text columns 420–590 px wide. Text sits on the calm side of the picture; where the picture gets busy behind it, a soft scrim is added.
- Gaps inside a text block come from a small set: 12, 14, 18, 22, 26 px. Dividers are 1 px in two strengths only (12 % and 24 %).

## 8. Micro-interactions and navigation
- Fixed nav 14 px from the top: wordmark with a dot pulsing every 2.4 s, five links on the right; the active group follows scroll. No hamburger at any width.
- Bottom-left: section counter and a 180 px hairline showing whole-page progress (damped). Inside long sections, a stage list where done, current and upcoming have three different tones.
- "Scroll to enter" hint with a dripping 1 px line (2.2 s loop); it fades in 0.8 s once 15 % of a viewport is scrolled and returns only at the very top.
- Numbers scrub with scroll (a request timer ran 20→191 ms across one section).
- Sound pill: four bars, three states (armed, on, off), an aria-label naming the state and the key, choice saved in localStorage.
- A full keyboard model, documented in the "?" overlay: ↓↑ glide (hold to keep moving), ←→ previous/next scene, Space and Shift+Space one screen, Home/End, 1–5 nav targets, 0 top, M sound.

## 9. Contact screen and footer
- Name at up to 116 px with a gradient on the last word, role, one sentence, then four full-width rows (small label, value at 28 px, arrow). The whole row is the link; rows are 55–65 px tall. `mailto:` and `tel:` are real links; external ones open in a new tab with `rel="noopener"`.
- Beside it, a map of all 13 scenes; clicking one travels back to it. The end of the page is a way back in, not a dead end.
- The footer is one quiet line: © year, name, city, and a credit.

## 10. Narrow width and resize
Checked at 390×779 in an in-page iframe. Pointer type cannot be emulated that way, so touch gestures and the low-quality tier are (source).
- No horizontal overflow. It is recomposed, not shrunk: the camera is re-framed so the 3D subject sits in the upper half and text in the lower; the hero name drops to 40.5 px and still fits one line; the side list becomes one row; contact rows stack label over value (16 px text, 55 px tall); the footer becomes two lines; the frame read-out and keyboard hint are removed; the experience list is cut to four bullets over a gradient scrim.
- Breakpoints at 760, 720 and 440 px, plus a height query (`max-height: 760px`) that shrinks the big name on short laptops. `100svh` and `env(safe-area-inset-*)` on every fixed edge.
- Resize is live: canvas, camera aspect and section boundaries are re-measured on every resize. When the viewport height changed mid-session (835→779 px) the page kept its scene and layout.
- Weak at 390 px: nav labels are 8.5 px in 25 px-tall targets, the sound pill overlaps the footer line, map labels collide behind the heading. Do better.

## 11. Nothing left at a default
- Device tiers (source): coarse pointer or ≤ 4 cores gets DPR capped at 1.25 (1.75 otherwise) and no MSAA; low-memory devices keep only neighbouring scenes loaded and dispose the rest.
- Failure paths are designed (source): no WebGL → a plain page with name, role, summary and links; `<noscript>` → the same; lost GPU context → a message with a Reload button; a scene that fails to load is replaced by a placeholder, not a broken page.
- `prefers-reduced-motion`: smoothing off, transitions capped at 0.2 s, loops stopped, pointer parallax cut to 30 % (source).
- Head is complete: title, description, canonical, Open Graph and Twitter card with a 1200×630 image, `theme-color` equal to the background, SVG favicon, apple-touch icon.
- Flaws found, all beatable: default focus ring; nav clicks do not update the URL; a click during the help overlay's 0.5 s fade-out is swallowed; phone nav text too small.

## 12. Finish techniques that transfer to any style
- [ ] One easing curve for the whole site, chosen on purpose. No linear, no browser-default `ease`.
- [ ] State changes are eased: 0.3–0.4 s colour and border, 0.5–0.8 s movement, 1.2–1.6 s first reveals.
- [ ] First paint is designed: something meaningful is in the HTML before JS runs.
- [ ] The intro has an order (main message, supporting line, then navigation and tools), staggered about 0.3 s apart, finished within 4 s.
- [ ] A loader, if any, reports real progress and cross-fades into a page that is already running.
- [ ] Only what the first screen needs loads up front; the rest loads when idle, nearest first.
- [ ] Scroll-linked motion is tied to position and reverses exactly; it is not fired once by a timer.
- [ ] Smoothed scrolling settles in about a second, never snaps, and leaves the native scrollbar and keyboard working.
- [ ] Sections hand over with a designed transition: no cut, no blank frame, no pop-in.
- [ ] A nav jump travels there (1–4.5 s by distance, ease-in-out), and the nav shows where you are while scrolling.
- [ ] Every clickable thing has hover, press and keyboard-focus states. Design the focus ring; the reference did not.
- [ ] Hover feedback says what a click will do (arrow direction, label, cursor change).
- [ ] Hover effects exist only on hover-capable devices; touch gets its own layout, not dead hover UI.
- [ ] Fluid type with `clamp()`, tracking tuned per size, measure capped at 30–46 ch.
- [ ] `tabular-nums` on every number that changes.
- [ ] One gutter token for all edges, so everything aligns to the same two vertical lines.
- [ ] A small fixed spacing set and at most two divider strengths.
- [ ] 3–4 text tones made from one colour at different opacities; the accent is reserved for state.
- [ ] Text never sits on a busy picture without a scrim; names never wrap.
- [ ] Hidden things are `visibility: hidden`, not just transparent; a closing overlay stops catching clicks at once.
- [ ] The phone layout is recomposed (re-framed picture, stacked rows, less text), with no sideways scroll and 44 px+ targets.
- [ ] `svh` units and safe-area insets on fixed edges; layout re-measured on resize.
- [ ] A quality tier for weak devices: lower pixel ratio, fewer effects, off-screen work unloaded.
- [ ] Reduced-motion, no-JS, no-WebGL and load-failure paths each show a finished page.
- [ ] Complete head (title, description, canonical, share image, theme colour, favicon), and idle screens keep a little life.
