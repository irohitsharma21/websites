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
- [ ] Deploy the rest: `node scripts/deploy-all.mjs --go` once Vercel accepts deployments again (about 03:00 IST, 26 Dec)
- [ ] Speed and frame-rate tests on the final builds

## Sites

| Site | Tier | Status | URL | Open problems | Next step |
|---|---|---|---|---|---|
| hub | main | built and ready on disk 03:29 IST, looked at by the lead but NOT yet by a fresh reviewer, waits for Vercel's limit; live site is the first version | https://rohit-sharma-studio.vercel.app | wall crops the names on the big cards; chatbot demo starts as a blank box; 768 and 1920 not looked at; clips only for hotel, jewellery, portfolio, restaurant and the real portfolio | deploy last; new clips |
| realestate | cinematic | built and ready on disk 03:29 IST, looked at by the lead but NOT yet by a fresh reviewer, waits for Vercel's limit; never deployed (404) | https://rohit-realestate.vercel.app | tower is a clean 3D model, not a photographic render; no still image without WebGL; band price ranges include sold homes | first deployment |
| restaurant | crafted | upgraded and live, reviewed | https://rohit-restaurant.vercel.app | dish descriptions cut with an ellipsis at 390; biryani picture looks computer-made at full screen | polish |
| lawfirm | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-lawfirm.vercel.app | notice bar covers text until dismissed; inner pages have no pictures; hours appear twice at the end | deploy |
| garage | cinematic | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-garage.vercel.app | caliper picture looks like a toy brick (also on /estimate/); needs a new render | deploy, render |
| hotel | cinematic | upgraded and live, reviewed; four small fixes on disk only | https://rohit-hotel.vercel.app | no picture of a room, bed or dish anywhere; demo notice hard to read over the snow; assistant says the team will get back | room pictures, redeploy |
| jewellery | cinematic | upgraded and live, reviewed; caption fix for phones on disk only | https://rohit-jewellery.vercel.app | at 390 the stone changes colour before its name does; band touches the sapphire price at 1440 | redeploy |
| travel | cinematic | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-travel.vercel.app | plain orange Hampta Pass block at 1440; tall blue sky before the closing words on phones | deploy |
| interiors | cinematic | upgraded and live, reviewed | https://rohit-interiors.vercel.app | window shows a flat colour; all rooms are one room recoloured | polish |
| portfolio | crafted | upgraded and live, reviewed | https://rohit-photo-portfolio.vercel.app | series titles slide off the edge or behind pictures; arrow cut at the bottom of the page at 1440 | polish |
| store | crafted | built and ready on disk 03:29 IST, looked at by the lead but NOT yet by a fresh reviewer, waits for Vercel's limit | https://rohit-store.vercel.app | Ask button still covers a switch or price at a few scroll stops; one long yellow stretch to the footer; share picture is of the old design | deploy |
| gym | crafted | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-gym.vercel.app | prices, rules and coaches are type only | deploy |
| cafe | crafted | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-cafe.vercel.app | bake sheet and Find us are text only; order pictures too dim on /pre-order/ | deploy |
| salon | crafted | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-salon.vercel.app | share picture is of the old design | deploy |
| weddings | crafted | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-weddings.vercel.app | first ceremony repeats the first screen's word and line | deploy |
| company | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-company.vercel.app | header disappears after the first screen; share picture is of the old design | deploy |
| clinic | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-clinic.vercel.app | on phones the cup overlaps the lower edge of the name; emergency check is a word list | deploy |
| accountants | professional | upgraded and live, reviewed; fixes on disk only: SIP took 2.5 years as 25, comma hidden in the headline figure, stamp said Filed | https://rohit-accountants.vercel.app | sheets cut words while fanned out | redeploy soon (live calculator bug) |
| school | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-school.vercel.app | flat drawing style, the plainest of the set; admissions card covers the school door at 768 | deploy, then richer drawing |
| saas | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-saas.vercel.app | two sections are text only | deploy |
| industrial | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit; public address shows a placeholder | https://rohit-industrial.vercel.app | table on product pages cut at 390 with no scroll hint; /compare/ text touches the edge | first deployment |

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
- **DO NOT PUSH** until the 20 projects are disconnected: every push would spend about 20 deployments again. Disconnecting needs the owner's yes (`vercel git disconnect --project <name> --confirm-name <name>`, one per project). The GitHub Action does not need the connection.
- The builders stopped on the Fable usage limit at about 03:01. Work continues on Opus with fresh agents: realestate home page, store relight, main site, and six reviewers covering the other 18 samples.
- Order for deployment day: samples first, then the main site (it links to them).

## 25 Dec, 03:15 to 03:30 IST: the ten-minute sprint

- One fixer per unfinished site plus six reviewers who had not seen the code. Their findings are in `apps/<slug>/.review/findings.md` (not tracked).
- All 21 home pages: accessibility 100, no sideways scroll and no console errors at 390, 768 and 1920 (café's 16 px overflow at 390 found and fixed).
- Clinic assistant: emergencies in English, Hindi and Hinglish now answer 112 first, with no booking button.
- `scripts/deploy-all.mjs` replaces twenty separate deployments. Deploying does not need a push, and a push does not deploy.
- Not checked: keyboard use beyond first stops, `?q=low`, most inner pages by eye after the last builds.
