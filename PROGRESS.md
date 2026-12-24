# Progress

Read this first if you are picking the work up. Brief: `PROMPT.md`. Builder rules: `docs/BUILDER.md`.
URLs live in `packages/kit/data/sites.json` (written by `scripts/deploy.mjs`).

## State of the whole job

- [x] Tools checked (Node 26, uv + Blender 5.3 on Metal GPU, real Chrome with GPU, gh logged in)
- [x] Vercel login done (account irohitsharma21); deploy pipeline tested end to end
- [x] Monorepo, shared kit, scripts (img, shots, lh, fps, og, deploy, blender lock)
- [x] Business names invented and web-checked (`docs/BRANDS.md`, `docs/brands.json`)
- [ ] Standard-setters: restaurant done; lawfirm built, not deployed; realestate home page missing
- [ ] Main site (hub)
- [ ] Other 17 samples
- [ ] Cross-site review (21 first screens in one image)

## Sites

| Site | Tier | Status | URL | Open problems | Next step |
|---|---|---|---|---|---|
| hub | main | upgraded street built on disk; live site is still the first version | https://rohit-sharma-studio.vercel.app | headline word cut by a building at 1440; empty middle in the yellow section; sample pictures and descriptions are of the old versions | builder finishing; then re-capture, deploy last |
| realestate | cinematic | home page not built; inner pages exist; never deployed (404) | https://rohit-realestate.vercel.app | only a test render of the tower exists | builder on the home page |
| restaurant | crafted | upgraded and live; passes eye check at 1440 and 390 | https://rohit-restaurant.vercel.app | no builder report (stopped by the usage limit) | review |
| lawfirm | professional | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-lawfirm.vercel.app |  | review, fix, deploy |
| garage | cinematic | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-garage.vercel.app | "Back together" shows while the parts are still apart (check) | review, fix, deploy |
| hotel | cinematic | upgraded and live; passes eye check at 1440 and 390; three small fixes built, not live | https://rohit-hotel.vercel.app | on phones the live range hides the lower third of PEHAR (fixed on disk) | review, redeploy |
| jewellery | cinematic | upgraded and live 02:23 IST; passes eye check | https://rohit-jewellery.vercel.app | reduced-motion / no-WebGL get stacked stills; 768 and 1920 not re-shot | review |
| travel | cinematic | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-travel.vercel.app |  | review, fix, deploy |
| interiors | cinematic | upgraded and live 03:00 IST; passes eye check at 1440 and 390 | https://rohit-interiors.vercel.app | room is a clean CG render, not photographic; scroll scenes are CSS scroll-driven (Chrome-tested only); no keyboard pass after rebuild | independent review |
| portfolio | crafted | upgraded and live; passes eye check at 1440 and 390 | https://rohit-photo-portfolio.vercel.app | no builder report (stopped by the usage limit) | review |
| store | crafted | upgraded build on disk opens too dark; live site is still the first version | https://rohit-store.vercel.app | first screen has every lamp off; one dim purple all the way down | builder relighting it |
| gym | crafted | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-gym.vercel.app | "A Month." capital in the price list | review, fix, deploy |
| cafe | crafted | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-cafe.vercel.app |  | review, fix, deploy |
| salon | crafted | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-salon.vercel.app |  | review, fix, deploy |
| weddings | crafted | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-weddings.vercel.app |  | review, fix, deploy |
| company | professional | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-company.vercel.app | black gap between the warehouse and the next picture at 390 (check) | review, fix, deploy |
| clinic | professional | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-clinic.vercel.app | the quoted "Doctor ne tasalli se dekha" may read as a testimonial | review, fix, deploy |
| accountants | professional | upgraded and live; passes eye check at 1440 and 390 on the public address | https://rohit-accountants.vercel.app |  | review |
| school | professional | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-school.vercel.app |  | review, fix, deploy |
| saas | professional | upgraded build ready on disk; passes eye check at 1440 and 390; live site is still the first version | https://rohit-saas.vercel.app |  | review, fix, deploy |
| industrial | professional | upgraded build ready on disk; never deployed (public address shows a placeholder) | https://rohit-industrial.vercel.app | heading overlaps the FIG. line in the pinned scene at 1440; "FIG. 01" label is on the avoid-list | review, fix, first deployment |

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
