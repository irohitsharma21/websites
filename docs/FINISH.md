# Finishing round (25 Dec, from 03:36 IST). Overrides the clocks in BUILDER.md and RAISE.md.

Every site is built and its first screen is strong. This round fixes what is still weak further down the page, and
checks what nobody has checked. Read `docs/RAISE.md` (the visual bar), then this page. Look things up in
`docs/BUILDER.md` (tools, locks, pictures, honesty) when you need them. Your site's review is in
`apps/<slug>/.review/findings.md`; some of it was fixed at 03:15 to 03:28, so check the current build before
you fix an item.

## Rules
- You own only the apps named in your task. Change nothing else: no shared scripts, `packages/`, `docs/` or other apps.
- No git commands that change anything (no commit, checkout, stash, restore, add), no push, no deploy, no Vercel command.
- **Quiet period:** until the file `/private/tmp/claude-501/s/663580958947/scratchpad/speed/DONE` exists (about 03:42), speed tests are
  running. Until then only read and edit files: no build, browser, Blender or image conversion. Wait for it with
  `until [ -f /private/tmp/claude-501/s/663580958947/scratchpad/speed/DONE ]; do sleep 5; done`.
- About a dozen people share this 10-core, 16 GB Mac. Use only the project's scripts, which queue for you
  (`build`, `blender`, `shots`, `look`, `og`, `lh`, `fps`). Never bypass a lock or start a second dev server: all
  builds are already served at `http://localhost:<port>` (`packages/kit/data/sites.json`, `servePort`).
- When you launch a browser yourself, use `launchChrome` from `scripts/browser.mjs`, one page at a time, and close
  it. Close anything else you start. Stop only your own processes.
- Pictures: your own Blender renders, or Poly Haven, Unsplash and Pexels under their free licences (never
  Unsplash+). Look at every picture before using it, and record it in the app's `ASSETS.md`.
- Honesty rules in BUILDER.md stand: no invented reviews, ratings, clients, awards or statistics.
- Keep the first screen as it is unless your task names it. Never make a page plainer to pass a test.

## Checks to finish with (final build, seen with your own eyes)
1. **Keyboard:** go through every page with Tab, Shift+Tab, Enter, Space, arrows and Esc. Focus is always visible and in
   a sensible order, never lands on something hidden or off screen, menus and panels open, close with Esc and give focus
   back, and every slider, drag or canvas control has a keyboard way to do the same thing.
2. **Every page** at 390, 768 and 1440, top to bottom: nothing cut, overlapping, unreadable, empty or sideways-scrolling;
   floating buttons cover no text, price or control at rest.
3. **Reduced motion:** every section is readable and complete.
4. `node scripts/a11y.mjs <slug>` is 100 and `node scripts/lh.mjs <slug>` passes its target. No console errors.
5. `og.jpg` shows the current first screen (`node scripts/og.mjs <slug>`).

## Report (your last message, under 250 words, plain)
What you changed, what you checked and on which build, what is still below the bar and why, and the paths of one
1440 and one 390 picture that show the biggest change. Say plainly what you did not check.
