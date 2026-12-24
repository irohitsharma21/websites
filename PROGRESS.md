# Progress

Read this first if you are picking the work up. Brief: `PROMPT.md`. Builder rules: `docs/BUILDER.md`.
URLs live in `packages/kit/data/sites.json` (written by `scripts/deploy.mjs`).

## State of the whole job

- [x] Tools checked (Node 26, uv + Blender 5.3 on Metal GPU, real Chrome with GPU, gh logged in)
- [x] Vercel login done (account irohitsharma21); deploy pipeline tested end to end
- [x] Monorepo, shared kit, scripts (img, shots, lh, fps, og, deploy, blender lock)
- [x] Business names invented and web-checked (`docs/BRANDS.md`, `docs/brands.json`)
- [ ] Standard-setters: realestate, restaurant, lawfirm
- [ ] Main site (hub)
- [ ] Other 17 samples
- [ ] Cross-site review (21 first screens in one image)

## Sites

| Site | Tier | Status | URL | Open problems | Next step |
|---|---|---|---|---|---|
| hub | main | building | | | |
| realestate | cinematic | building | | | |
| restaurant | crafted | upgraded and live; passes eye check (1440) | https://rohit-restaurant.vercel.app | builder report not received before the restart | builder to confirm at 390 and report; then review |
| lawfirm | professional | building | | | |
| garage | cinematic | building | | | |
| hotel | cinematic | upgraded and live; passes eye check (1440) | https://rohit-hotel.vercel.app | builder report not received before the restart | builder to confirm at 390 and report; then review |
| jewellery | cinematic | upgraded and live 02:23 IST; passes eye check against docs/RAISE.md | https://rohit-jewellery.vercel.app | reduced-motion / no-WebGL get stacked stills; 768 and 1920 not re-shot | independent review running |
| travel | cinematic | building | | | |
| interiors | cinematic | upgraded and live 03:00 IST; passes eye check at 1440 and 390 | https://rohit-interiors.vercel.app | room is a clean CG render, not photographic; scroll scenes are CSS scroll-driven (Chrome-tested only); no keyboard pass after rebuild | independent review |
| portfolio | crafted | upgraded and live; passes eye check (1440) | https://rohit-photo-portfolio.vercel.app | builder report not received before the restart | builder to confirm at 390 and report; then review |
| store | crafted | building | | | |
| gym | crafted | building | | | |
| cafe | crafted | building | | | |
| salon | crafted | building | | | |
| weddings | crafted | building | | | |
| company | professional | building | | | |
| clinic | professional | building | | | |
| accountants | professional | building | | | |
| school | professional | building | | | |
| saas | professional | building | | | |
| industrial | professional | building | | | |

## 25 Dec, 01:50 IST — owner's verdict and change of direction

The owner opened the first live sites (law firm, company, accountants, software, salon) and rejected the look: "so basic… looks like a school project". He named motionsites.ai as the level he means.

- New standard written in `docs/RAISE.md` (poster-like first screen with one big subject, giant type composed with it, motion from the first second, directed scroll, committed colour). It overrides the "professional = no 3D, no scroll effects" rule; speed targets relaxed to 85 / 80 / 70.
- Every builder has site-specific art direction and one more deployment; upgraded versions due live by 03:05 IST.
- A second builder now owns the main site's samples wall, sample pages and media.
- Address fix: `rohit-studio.vercel.app` and `rohit-portfolio.vercel.app` belong to strangers. Main site is `https://rohit-sharma-studio.vercel.app`, portfolio sample is `https://rohit-photo-portfolio.vercel.app`. Samples deployed before the fix link "Concept by Rohit Sharma" to the wrong address until their upgrade redeploy.

## 25 Dec, 02:57 IST — restart

Claude Code restarted somewhere between 02:27 and 02:57 and stopped every builder mid-upgrade. Nothing was left running. All 20 builders, the second main-site builder and the jewellery reviewer were resumed at 02:58 with a new clock (upgrades live by 03:40 IST). Upgraded and live at that point: jewellery, hotel, restaurant, portfolio. Never deployed yet: realestate, industrial. Deployments used: 26.
