# A street of sample websites

The showcase of Revoraa, a studio in Noida led by Rohit Sharma, AI engineer. One main site, drawn as a street at dusk, and 20 sample
websites for different kinds of business. Every sample business is fictional and says so on its own pages. The gym also has a working booking app (`/app/`).

- Main site: https://studio.revoraa.online (`apps/hub`)
- Samples: `apps/<slug>`, one Vercel project each. All addresses are in `packages/kit/data/sites.json`.
- State of the work, open problems and next steps: `PROGRESS.md`. The brief: `PROMPT.md`. The visual bar: `docs/RAISE.md`.

## See the sites on your own computer

```bash
npm install
node scripts/build.mjs gym        # build one site into apps/gym/out
node scripts/serve-all.mjs        # serve every built site: main site on 4100, samples on 4101 to 4120
npm run dev -w @rohit/gym         # or work on one site with live reload
```

## Deploy

```bash
node scripts/deploy-all.mjs             # shows which sites differ from what is live, changes nothing
node scripts/deploy-all.mjs --go        # builds and deploys those, samples first, main site last
node scripts/deploy-all.mjs --go gym    # one site
```

Vercel's free plan allows 100 deployments and 5000 uploaded files a day; each site is sent as one packed file. The command stops when the limit is reached; run it again later and it
carries on. Never connect the Vercel projects to this repository: every push would then try to build every site and use
up the limit.

## How to add a sample

**A chatbot, a voice agent or a site hosted elsewhere:** add one object to `extras` in `apps/hub/content/catalog.ts`. Its
`category` decides where it appears, and a category shows up on the main site once it has a live sample.

**Another sample website:**

1. Add its entry to `samples` in `packages/kit/data/sites.json` (copy an existing one; new slug, project and ports, `live: false`).
2. Add its name to `docs/brands.json` and its words to `apps/hub/content/copy.ts`.
3. `node scripts/new-app.mjs <slug>`, then `npm install`, then design it in `apps/<slug>`. Share no visual components between samples.
4. `node scripts/deploy-all.mjs --go <slug>` creates its Vercel project, deploys it and marks it live.
5. `sh apps/hub/capture-all.sh <slug>` takes its pictures for the main site, then `node scripts/deploy-all.mjs --go hub`.

A new shopfront on the street also needs a render from `apps/hub/blender/street.py`. No sample has been added this way yet,
so expect to adjust that step.

## Checks

```bash
node scripts/shots.mjs <slug>     # screenshots at 390, 768, 1440 and 1920
node scripts/lh.mjs <slug>        # Lighthouse, phone profile (run on a quiet machine)
node scripts/fps.mjs <slug>       # frame rate, desktop and slowed-down phone
node scripts/a11y.mjs             # accessibility score of every site served by serve-all.mjs
```
