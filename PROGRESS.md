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
- [x] Speed and frame-rate tests on the finished builds (school and realestate still to do)

## Sites

| Site | Tier | Status | URL | Open problems | Next step |
|---|---|---|---|---|---|
| hub | main | finished 04:39, checked at 390 and 1440 by the lead; new sample pictures and clips being made; online version is the FIRST version | https://rohit-sharma-studio.vercel.app | one 83 ms frame at 1440; hidden industrial page not checked | rebuild with new pictures, deploy last |
| realestate | cinematic | built and ready on disk 03:29 IST, looked at by the lead but NOT yet by a fresh reviewer, waits for Vercel's limit; never deployed (404) | https://rohit-realestate.vercel.app | tower is a clean 3D model, not a photographic render; no still image without WebGL; band price ranges include sold homes | first deployment |
| restaurant | crafted | finished, checked; older version online | https://rohit-restaurant.vercel.app | phone number wrap on /book/ at 390 not looked at again | deploy |
| lawfirm | professional | finished, checked; first version online | https://rohit-lawfirm.vercel.app | no lawyer has read the text | deploy |
| garage | cinematic | finished, checked; an older version of the new design is online | https://rohit-garage.vercel.app | key covers part of the G on its tag; 404 not walked by keyboard at 390 | deploy |
| hotel | cinematic | finished, checked; older version online | https://rohit-hotel.vercel.app | photographs come from different photographers | deploy |
| jewellery | cinematic | finished, checked; older version online | https://rohit-jewellery.vercel.app | 20 of 22 product pages have no accessibility score of their own | deploy |
| travel | cinematic | finished, checked; first version online | https://rohit-travel.vercel.app | /plan/ is plain; camp photographs are illustrative and say so | deploy |
| interiors | cinematic | finished, checked; older version online | https://rohit-interiors.vercel.app | first screen on phones crops out the window; 404 is plain | deploy |
| portfolio | crafted | finished, checked; older version online | https://rohit-photo-portfolio.vercel.app | none found on the home page | deploy |
| store | crafted | built and ready on disk 03:29 IST, looked at by the lead but NOT yet by a fresh reviewer, waits for Vercel's limit | https://rohit-store.vercel.app | Ask button still covers a switch or price at a few scroll stops; one long yellow stretch to the footer; share picture is of the old design | deploy |
| gym | crafted | finished, checked; first version online | https://rohit-gym.vercel.app | faint picture edge behind the big plate | deploy |
| cafe | crafted | finished, checked; first version online | https://rohit-cafe.vercel.app | the patty photograph in the first screen has straight cut edges | deploy |
| salon | crafted | finished, checked; first version online | https://rohit-salon.vercel.app | empty space around Who on phones | deploy |
| weddings | crafted | finished, checked; first version online | https://rohit-weddings.vercel.app | empty colour under the courtyard on phones for part of the scroll | deploy |
| company | professional | finished, checked; first version online | https://rohit-company.vercel.app | Services and Careers are mostly text | deploy |
| clinic | professional | finished, checked; first version online | https://rohit-clinic.vercel.app | Ask button covers a line mid-scroll; "blood test report not responding" gets the 112 answer | deploy |
| accountants | professional | finished, checked; older version online WITH the calculator mistakes | https://rohit-accountants.vercel.app | paper-sheet text is 9 to 11 px at 390 | deploy FIRST |
| school | professional | built and ready on disk 03:29 IST, reviewed, waits for Vercel's limit | https://rohit-school.vercel.app | flat drawing style, the plainest of the set; admissions card covers the school door at 768 | deploy, then richer drawing |
| saas | professional | finished, checked; first version online | https://rohit-saas.vercel.app | pricing, docs, start and 404 are tidy but plain | deploy |
| industrial | professional | finished, checked; public address shows a placeholder | https://rohit-industrial.vercel.app | range table is plain at 1440 | first deployment |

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

## 25 Dec, 03:36 to 05:20 IST: the finishing round

- One helper per site or pair, rules in `docs/FINISH.md`. Every finished site was looked at by the lead on its home page at 1440 and 390 before its commit. Pictures: `.shots/finished/`.
- The owner ran `scripts/deploy-all.mjs --go` at 03:36: realestate and garage went online, then Vercel's limit stopped it. Everything changed since then is on this Mac only.
- Quiet-machine tests, 05:07 to 05:16 (home pages): Lighthouse phone 100 on 18 of 19 tested and 99 on garage; accessibility 100 on all 19. Scrolling about 60 fps on all 14 tested, desktop and slowed-down phone. Earlier low scores (accountants 74, industrial 70, cafe pre-order 82) came from the busy machine.
- `--clock 10:40` on `scripts/capture.mjs` and `scripts/record.mjs` pictures a sample in opening hours; several samples follow the time of day.
- Never tested: real phones, Safari, Firefox, screen readers.
- Local commits are NOT pushed on purpose (see DO NOT PUSH above).
