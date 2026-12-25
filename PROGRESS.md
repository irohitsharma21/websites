# Progress

Read this first if you are picking the work up. Brief: `PROMPT.md`. Builder rules: `docs/BUILDER.md`.
URLs live in `packages/kit/data/sites.json` (written by `scripts/deploy.mjs`).

## State of the whole job

- [x] Tools checked (Node 26, uv + Blender 5.3 on Metal GPU, real Chrome with GPU, gh logged in)
- [x] Vercel login done (account irohitsharma21); deploy pipeline tested end to end
- [x] Monorepo, shared kit, scripts (img, shots, lh, fps, og, deploy, blender lock)
- [x] Business names invented and web-checked (`docs/BRANDS.md`, `docs/brands.json`)
- [x] Standard-setters
- [x] Main site (hub) built
- [x] All 20 samples built (6 upgraded ones are live, see the table)
- [x] Cross-site review: `.shots/all-21-first-screens.jpg`
- [x] All 21 sites deployed in their final versions (25 Dec, 09:17 IST)
- [x] Speed and frame-rate tests on the finished builds of all 21

## Sites

| Site | Tier | Status | URL | Open problems | Next step |
|---|---|---|---|---|---|
| hub | main | finished; FINAL version online since 25 Dec 09:17 | https://studio.revoraa.online (the old https://rohit-sharma-studio.vercel.app still serves it) | none found on the home page | none |
| realestate | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-realestate.vercel.app | city windows in the renders look blocky up close | none |
| restaurant | crafted | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-restaurant.vercel.app | phone number wrap on /book/ at 390 not looked at again | none |
| lawfirm | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-lawfirm.vercel.app | no lawyer has read the text | none |
| garage | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-garage.vercel.app | key covers part of the G on its tag; 404 not walked by keyboard at 390 | none |
| hotel | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-hotel.vercel.app | photographs come from different photographers | none |
| jewellery | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-jewellery.vercel.app | 20 of 22 product pages have no accessibility score of their own | none |
| travel | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-travel.vercel.app | /plan/ is plain; camp photographs are illustrative and say so | none |
| interiors | cinematic | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-interiors.vercel.app | first screen on phones crops out the window; 404 is plain | none |
| portfolio | crafted | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-photo-portfolio.vercel.app | none found on the home page | none |
| store | crafted | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-store.vercel.app | first screen on phones is a little crowded at the bottom | none |
| gym | crafted | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-gym.vercel.app | faint picture edge behind the big plate | none |
| gym app (`/app/` inside gym) | app | finished, checked; online since 25 Dec | https://rohit-gym.vercel.app/app/ | not tried on a real phone or in Safari | none |
| cafe | crafted | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-cafe.vercel.app | none found on the home page after the patty photograph was rounded off (05:21) | none |
| salon | crafted | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-salon.vercel.app | empty space around Who on phones | none |
| weddings | crafted | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-weddings.vercel.app | empty colour under the courtyard on phones for part of the scroll | none |
| company | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-company.vercel.app | Services and Careers are mostly text | none |
| clinic | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-clinic.vercel.app | Ask button covers a line mid-scroll; "blood test report not responding" gets the 112 answer | none |
| accountants | professional | finished, checked; FINAL version online since 25 Dec 06:03 | https://rohit-accountants.vercel.app | paper-sheet text is 9 to 11 px at 390 | none |
| school | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-school.vercel.app | small lettering on the bus is soft; at 360x640 the notice covers the door | none |
| saas | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-saas.vercel.app | pricing, docs, start and 404 are tidy but plain | none |
| industrial | professional | finished, checked; FINAL version online since 25 Dec 09:16 | https://rohit-industrial.vercel.app | range table is plain at 1440 | none |

## 25 Dec, 01:50 IST — owner's verdict and change of direction

The owner opened the first live sites (law firm, company, accountants, software, salon) and rejected the look: "so basic… looks like a school project". He named motionsites.ai as the level he means.

- New standard written in `docs/RAISE.md` (poster-like first screen with one big subject, giant type composed with it, motion from the first second, directed scroll, committed colour). It overrides the "professional = no 3D, no scroll effects" rule; speed targets relaxed to 85 / 80 / 70.
- Every builder has site-specific art direction and one more deployment; upgraded versions due live by 03:05 IST.
- A second builder now owns the main site's samples wall, sample pages and media.
- Address fix: `rohit-studio.vercel.app` and `rohit-portfolio.vercel.app` belong to strangers. Main site is `https://rohit-sharma-studio.vercel.app`, portfolio sample is `https://rohit-photo-portfolio.vercel.app`. Samples deployed before the fix link "Concept by Rohit Sharma" to the wrong address until their upgrade redeploy.

## 25 Dec, 02:57 IST — restart

Claude Code restarted somewhere between 02:27 and 02:57 and stopped every builder mid-upgrade. Nothing was left running. All 20 builders, the second main-site builder and the jewellery reviewer were resumed at 02:58 with a new clock (upgrades live by 03:40 IST). Upgraded and live at that point: jewellery, hotel, restaurant, portfolio. Never deployed yet: realestate, industrial. Deployments used: 26.

## 25 Dec, 03:00 to 03:12 IST: two limits, and a mistake in the setup

- **Vercel's limit of 100 deployments a day is used up.** Its message says to try again in 24 hours. Nothing can go live until then. `.locks/deploy-hold` makes `scripts/deploy.mjs` refuse; delete that file to deploy again.
- **Cause, ours:** `vercel link` in `scripts/deploy.mjs` silently connected all 20 projects to the GitHub repository, which the brief forbids. Four pushes (01:56, 01:58, 02:27, 03:00) each made Vercel try to build every project. 72 of the last 100 deployments were these; all failed, none replaced a live site. Our own deployments were 28.
- `scripts/deploy.mjs` now creates projects without Git and refuses to deploy a connected project.
- (Solved 25 Dec, 10:34: the root `vercel.json` turns off builds on push, so pushing is safe while the projects stay connected.) Before that: do not push until the 20 projects are disconnected: every push would spend about 20 deployments again. Disconnecting needs the owner's yes (`vercel git disconnect --project <name> --confirm-name <name>`, one per project). The GitHub Action does not need the connection.
- The builders stopped on the Fable usage limit at about 03:01. Work continues on Opus with fresh agents: realestate home page, store relight, main site, and six reviewers covering the other 18 samples.
- Order for deployment day: samples first, then the main site (it links to them).

## 25 Dec, 03:15 to 03:30 IST: the ten-minute sprint

- One fixer per unfinished site plus six reviewers who had not seen the code. Their findings are in `apps/<slug>/.review/findings.md` (not tracked).
- All 21 home pages: accessibility 100, no sideways scroll and no console errors at 390, 768 and 1920 (café's 16 px overflow at 390 found and fixed).
- Clinic assistant: emergencies in English, Hindi and Hinglish now answer 112 first, with no booking button.
- `scripts/deploy-all.mjs` replaces twenty separate deployments. Deploying does not need a push, and a push does not deploy.
- Not checked: keyboard use beyond first stops, `?q=low`, most inner pages by eye after the last builds.

## 25 Dec, 03:36 to 05:20 IST: the finishing round

- One helper per site or pair, rules in `docs/FINISH.md`. Every finished site was looked at by the lead on its home page at 1440 and 390 before its commit. Pictures: `.shots/finished/`.
- The owner ran `scripts/deploy-all.mjs --go` at 03:36: realestate and garage went online, then Vercel's limit stopped it. Everything changed since then is on this Mac only.
- Quiet-machine tests, 05:07 to 05:16 (home pages): Lighthouse phone 100 on 18 of 19 tested and 99 on garage; accessibility 100 on all 19. Scrolling about 60 fps on all 14 tested, desktop and slowed-down phone. Earlier low scores (accountants 74, industrial 70, cafe pre-order 82) came from the busy machine.
- `--clock 10:40` on `scripts/capture.mjs` and `scripts/record.mjs` pictures a sample in opening hours; several samples follow the time of day.
- Never tested: real phones, Safari, Firefox, screen readers.
- Local commits are NOT pushed on purpose (see DO NOT PUSH above).

## 25 Dec, 05:25 to 06:00 IST: laptop screens and last checks

- First screens looked at on 1280x720, 1366x768, 1024x768 and 1536x730. Text or buttons collided or fell below the screen on nine sites; all fixed with rules for short or narrow laptops, so 1440x900 and phones are unchanged.
- School finished: a 3D campus, a day in four lights, rendered objects on the cards.
- 606 page views (every site, 360 to 1920 wide, long catalogues sampled): no console errors. Three layout faults found and fixed: company's job list at tablet widths, the valve catalogue at 1024, the photographer's header at 360. Gym and school timetable pages measure a few pixels wide for the first second while letters slide in; the page cannot be scrolled sideways.
- Cafe: small text was too faint for a few minutes at dawn and dusk; now passes at every hour, on both pages.
- Home pages, phone setting, quiet machine: Lighthouse performance 99 or 100 (restaurant gave 90 once, 100 on the rerun), accessibility 100, best practices 100. Samples score 63 to 66 on SEO because they are kept out of search on purpose; the main site scores 100.
- Scrolling about 60 frames a second at 1440 and on the slowed phone setting on all sites measured this round (ten).
- Not checked: real phones, Safari, Firefox, screen readers.

## 25 Dec, 06:00 to 06:05 IST: nine samples public

- `deploy-all.mjs --go` went through for nine samples, then the limit returned. Nine in 2 h 23 min after the last refusal suggests the allowance refills gradually (about four an hour), so the other 12 (store, gym, cafe, salon, weddings, company, clinic, lawfirm, school, saas, industrial, then hub) should fit from about 09:00. Same command again.

## 25 Dec, 09:12 to 09:25 IST: everything public

- The other 11 samples went online between 09:12 and 09:17, then the main site.
- **The limit was misread before.** The refusal at 09:16 was for uploaded files (5000 a day, `api-upload-free`), not for deployments; the main site alone has about 850 files. `scripts/deploy.mjs` now uses `--archive=tgz`, which sends one packed file. The main site went through straight after that change.
- Checked on the public addresses: all 21 home pages at 1366x768 and 390x844 (status 200, no console errors, no broken pictures, no sideways scrolling), all main-site pages, and every outside link on them (20 samples, rohit-sharma-ai.vercel.app, WhatsApp, GitHub, LinkedIn).
- Not tested: real phones, Safari, Firefox, screen readers.

## 25 Dec: main site speaks to clients (owner's request)

- The About section covers work only. Links to rohit-sharma-ai.vercel.app are gone (card, page, recording, footer, About, search data). Do not bring these back.
- "Starting out as a freelancer" is replaced by "concepts I designed and built myself". The assistant still says there is no client list yet when asked.
- The last shop on the street is his own and leads to About and WhatsApp.
- Fixed: on wide screens the caption and the arrows skipped the first two and last two shops.

## 25 Dec: six services on the main site (owner's request)

- Services are now: websites and online stores, mobile and web apps, chatbots and WhatsApp automation, voice agents, business automation and dashboards, care and support. New demos: an app booking landing on the owner's screen, and a monthly care checklist, both marked "Example".
- The assistant answers for apps, stores, WhatsApp, automation and monthly care, and says there is no app among the samples yet.

## 25 Dec: the first app sample

The owner asked for a booking app for the gym, with a stronger theme than Bhaar's. It lives inside the gym site at `/app/` (members) and `/app/desk/` (front desk), so it needed no new Vercel project.

- Theme "heat": everything is seen through a thermal camera (`apps/gym/lib/heat/thermal.ts`, one WebGL shader). Typeface Mona Sans, used by no other sample.
- Rules (places, waiting list, three classes a week, clashes) are in `apps/gym/lib/heat/club.ts`; screens in `apps/gym/components/heat/`. All data stays in the browser under `bhaar-app:1`.
- Installs and opens offline: `apps/gym/public/app/` (manifest, `sw.js`). Raise the number in `STORE` in `sw.js` if the list of saved pages changes.
- The gym's own pages moved to `app/(site)/`; `SiteFrame` gives them their header and footer.
- Main site: new "Apps" group, sample `gym-app` in `extras`. Clip: `apps/gym/app-record.script.mjs` (the command is in the file).
- Checked: booking, limit, waiting list moved by the desk in a second tab, check-in, calendar file, offline, reduced motion, 320 to 1920 px, no accessibility faults, 60 fps, speed 92 (app), 92 (desk). Not checked: real phones, Safari, Firefox, screen readers.

## 25 Dec, 12:17 to 13:30 IST: weak spots, the tower, four AI demos, a live voice call

The owner asked what was left to improve, then for a floor of the tower to open up on hover, then for AI work he can show (chat, voice, documents, an agent builder).

- **Fifteen samples lifted** (school, accountants, restaurant, store, company, software, travel, interiors, industrial, clinic, salon, weddings, gym, garage, real estate). Clinic: the floating Ask button is a small round button beside the page below about 1780px, in view on 77 to 83% of the home page and 89 to 93% of the doctors and visit pages (recounted at 16:40; the 86% first written here left out the top of the page, where the button is off by design). Each was rebuilt and checked by a second agent: accessibility 100, layout shift at most 0.023, no console errors, no sideways scroll. What each change was is in the commit messages of 25 Dec.
- **Real estate, tower hover**: pointing at a floor (or tapping it) swells it out of the tower and opens a card with the floor plate, each home's type, facing, size and price (`components/hero/tower.ts`, `FloorCard.tsx`). Card matched the data on 85 of 85 floors tried at nine sizes. 60 fps while hovering (also on a phone slowed 4x), Lighthouse 100, reduced motion shows a still picture and no card. Levels 2 to 8 are below the first screen for a mouse; at 1024 wide the card sits over the headline while a floor is open.
- **Main site, four demos** under `/demos/`: `chat` (sweet shop "Do Taar Mithai"), `voice` (restaurant "Baarah Chulhe", read by the browser's voice), `documents` (real BM25 search over five sample files of "Teen Baje Couriers"), `builder` (describe your business, the agent's brief is written, sent on WhatsApp only if the visitor presses). All run in the browser from fixed content and say so. Names are in `docs/brands.json`.
- **Main site, fixes from a client-eyes review**: search (dentist, kirana, mithai, pharmacy), what is sold on the first phone screen, a WhatsApp pill after the street, assistant answers for speed, payment, redesign, other cities, hours.
- **Live voice call**: `services/voice-token/` (a zero-dependency function that hands out a 2-minute LiveKit room token; `scripts/deploy.mjs` copies it into the main site's output) and `apps/hub/components/demos/voice-live/`. It reuses the owner's own voice worker on LiveKit Cloud, sent a made-up restaurant's instructions with each call. The owner added `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_AGENT_NAME` to the Vercel project `rohit-studio`, and it is on since 13:27 (build with `NEXT_PUBLIC_VOICE_LIVE=0` to hide it). One real call from the live page at 13:28 with a fake microphone: token given, agent picked up after 20 s (it sleeps when idle), greeted as the made-up restaurant, audio and captions arrived, no console errors. Not tried: a person actually talking to it, a booking carried through, Hindi. Steps and limits: `services/voice-token/README.md`.
- **Vercel's limit**: 100 deployments in 24 hours for the whole account, and the Git builds of the early morning still count. Slots come back roughly one every quarter of an hour. Live with today's changes by 13:30: main site (four demos and the live call), real estate, store, software, company, travel, interiors, restaurant, garage. Waiting in a queue that retries every few minutes: accountants, school, industrial, salon, weddings, gym, clinic, then the main site once more (the call's clock now starts at pick-up).

Open: the owner's true calling hours and reply time for the contact section; a business email (the site sells one and uses none); a model-training case study (mentioned, not asked for in detail).

## 25 Dec, 13:30 to 15:35 IST: the queue

- **Live and checked** (every page answers, no console errors, no sideways scroll at 1440 and 390): accountants 13:43, school 13:57, industrial 14:14, salon 14:30, weddings 14:45, gym 15:02.
- **Stopped by our own counter**: the clinic and the main site's second publish. `scripts/deploy.mjs` counted every try Vercel refused, so `.locks/deploys.json` read 92 with about 47 real deployments. Fixed: a refused try is no longer counted. Today's figure was corrected by the 45 refusals the queue's log shows.
- **Then live**: clinic 15:17 (7 pages), main site 15:32 (30 pages). Both opened at 1440 and 390: every page answers, no console errors, no sideways scroll. The clinic's round Ask button was measured on the local build only; the publish script confirmed the live address serves that same build.
- **Second real call, 15:35, from the live page with a silent test microphone**: token given, ringing at 3.5 s, picked up at 21 s. The clock stayed at 90 for the whole ring and counted down only after pick-up (89 at 22.7 s, 66 at 45.4 s). Greeting as the made-up restaurant, audio playing, hang-up ends the call, no console errors. Still not tried: a person talking to it, a booking carried through, Hindi.
- **Everything of 25 Dec is now public.** All 20 samples and the main site carry the day's changes.
- Open from the checkers at 15:35, all fixed since (next section): software pricing at 1440 (the comma of the big price sits behind the scooter), weddings at 1440 (the chandelier covers the middle of "Reception") and at 390 (Haldi and Mehndi run to the edges), focus falls to the page after clearing filters by keyboard (company careers, industrial chips), text of 11 to 12 px in spots (industrial, software home, travel route map), the interiors 404 button wraps at 360, garage under reduced motion at 390 leaves about 350 px of empty red, real estate at 1024 (the card covers the headline while a floor is open).

## 25 Dec, 15:35 to 17:55 IST: Revoraa, the way back, and the faults

- **The studio is Revoraa** (owner's decision): a studio led by Rohit Sharma. "We" on every page, in the assistant and in the demos; his background is stated as his own; no team, clients or numbers are claimed. New logo (`apps/hub/components/brand`), site icon, share card and the painted sign of the last shop. The samples' footers say "Concept by Revoraa". The brand's name lives in `packages/kit/src/owner.ts`.
- **Address**: https://studio.revoraa.online, attached to the main site's Vercel project. The old rohit-sharma-studio.vercel.app still serves the same build. Every link in the code points at the new one.
- **The way back**: "View website" opens the sample at `/view/<slug>/` under a bar with Back, a phone-size switch and WhatsApp. Back returns to the same page at the same scroll position.
- **Main site live 17:03 and checked there**: five pages at 1440 and 390 without errors; all 21 samples load in the viewer; the there-and-back test passes; a real call from the new address (silent microphone) rang for 18 s, was picked up, greeted and hung up cleanly.
- **The faults the checkers had listed, fixed and committed**:
  - interiors: the 404 page's two buttons stay on one row on small phones
  - company: keyboard focus stays on the careers filters
  - clinic: the round Ask button keeps keyboard focus
  - travel: route map labels are 13px or more and clear of the line
  - real estate: the floor card stands clear of headline, button and floor, tablets on their side included
  - industrial: focus moves to the next control when one removes itself (208 cases, 0 lost); no text under 13px at 360 to 1440
  - weddings: the chandelier hangs below "Reception"; the four names keep a margin on phones
  - software: riders never cover the price (60 states at each of four sizes); small labels at 13px
  - garage: "Back together" ends 8px above the estimate bar on phones and tablets, motion on and off
  - garage on a phone held sideways (owner's request, 21:10): words left, wheel right, as on a desktop; before, the second and third job of a part could not be reached and the first screen hid the wheel. 96 screens at six sizes clean, all 21 jobs tappable. Under 369px of height the estimate bar gives way to the header's Estimate button
- **Publishing**: one site about every 15 minutes, because Vercel allows 100 deployments a day. All 21 are live with the above, the last (cafe) at 22:40. Checked at 22:40: every site answers, all 20 samples say "Concept by Revoraa", every link goes to studio.revoraa.online and none to the old address.
- **About is shorter** (owner's request, live 21:37): the three lines of past work are gone; the one sentence on his job stays.
- **Known and left**: software at 1080 to 1220 wide (the home planner's figures run under "Add a stop"); weddings on tablets (Haldi's right margin is 7 to 9px); industrial on phones with three filters (the chips stack in a narrow column); travel (a short sideways scroll while a window is dragged across 1000px).
- **Not checked anywhere today**: real phones, Safari, Firefox, a screen reader, a voice call with a person talking.
