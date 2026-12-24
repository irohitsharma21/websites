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
| restaurant | crafted | building | | | |
| lawfirm | professional | building | | | |
| garage | cinematic | building | | | |
| hotel | cinematic | building | | | |
| jewellery | cinematic | upgraded, live 02:23 IST; checked by eye against the new bar: pass; independent review running | https://rohit-jewellery.vercel.app | perf 99 / a11y 100 (local build), 60 fps | reduced-motion/no-WebGL get stacked stills; 768 and 1920 not re-shot |
| travel | cinematic | building | | | |
| interiors | cinematic | building | | | |
| portfolio | crafted | building | | | |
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
