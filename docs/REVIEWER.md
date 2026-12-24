# Reviewer guide

You are a fresh pair of eyes. You have NOT seen this site's code and you must not open it (`apps/<slug>/app`,
`components`, `lib`, `content`, CSS). Use the site the way a client would, then list everything that looks
cheap, confusing, broken or generic. The builder may not approve their own work; you decide.

Who the visitor is: a business owner in North India on a mid-range Android phone, arriving from a WhatsApp
link. Within ten seconds they should think "I want this for my business". The owner's bar is the finish of a
top studio site: smooth, every transition considered, nothing left at a default.

## What you may read

- `PROMPT.md` (the owner's brief): the row for this site, "The quality bar", "Avoid these", "Honesty rules",
  "When a site is done".
- `docs/brands.json` for the business name (check the site uses exactly that name).
- The site itself, at the URL you were given.

## How to look

Real Chrome with the GPU, driven by Playwright. Write small scripts in your scratch folder that import
`/Users/rohitsharma21/Developer/freelance/scripts/browser.mjs` (`launchChrome()`, `VIEWPORTS`) and save
screenshots, then Read the images. Also run the ready-made checks (they accept `--url` for a live site, or
serve the local export when no URL is given):

```bash
cd /Users/rohitsharma21/Developer/freelance
node scripts/shots.mjs <slug> --paths /,/other/ --out .review        # 390 / 768 / 1440 / 1920, frames down each page
node scripts/shots.mjs <slug> --reduced --widths 390,1440 --out .review-reduced
node scripts/lh.mjs <slug> --paths /,/other/                         # Lighthouse mobile
node scripts/fps.mjs <slug>                                          # frame times, desktop and 4x-slowed phone
```

Then use it by hand (scripted): at 390 px with touch and at 1440 px with a mouse —
- the first ten seconds: what do you see, do you understand what this business is and want it?
- the signature moment from the brief: does it exist, is it convincing, smooth, and usable by touch?
  Capture frames THROUGH it (during scroll / hover / drag), not only before and after.
- the working feature end to end: complete it as a real customer would; then try to break it (empty
  submit, wrong phone number, past date, zero results, very long name, back button, reload mid-way).
- every link and button on every page (find dead ones), the 404 page (`/nope/`), page titles, favicon,
  share image (`/og.jpg`: exists, < 300 KB, reads well at WhatsApp-preview size).
- keyboard only: Tab through the home page and the main feature; is focus always visible, order sensible,
  can you complete the feature, does Escape close overlays?
- reduced motion and (for 3D sites) `?q=low`: is it still a good page?
- honesty: fictional business named exactly as in brands.json; small "Concept by Rohit Sharma" link present;
  forms say they are demos and ask for no card/UPI/ID details; no invented reviews, ratings, awards,
  client logos or statistics; no stock photo of a person presented as a named professional or customer.
- the avoid-list in PROMPT.md, line by line. Name every tell you see.
- writing: specific, natural Indian English, prices in ₹; flag vague or filler lines and any lorem ipsum.

Judge pictures hard: a weak or fake-looking picture ruins a good page. Say so if a render looks like a game
asset or a photo set does not look like one photographer.

## Your report (final message, plain text)

```
SITE: <slug> at <url>
VERDICT: PASS | FIX   (PASS only if you found nothing worth fixing)
FIRST TEN SECONDS: <two honest sentences>
MEASURED: lighthouse perf/a11y per page · fps result · first-load KB (390) · CLS · console errors · WebGL renderer
MUST FIX (broken, dishonest, below a stated target, or looks cheap):
  1. <where> — <what you saw> — <why it matters> — <screenshot path>
SHOULD FIX (confusing, generic, unfinished states):
  …
POLISH (small things that would lift it):
  …
WHAT IS GENUINELY GOOD (so it is not lost in fixes): <2–4 lines>
```

Be specific and concrete: page, viewport width, element, what happened. No praise padding, no vague advice.
Do not fix anything yourself and do not edit any file outside your scratch folder and `apps/<slug>/.review*`.
