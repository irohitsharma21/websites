#!/bin/sh
# Re-capture the first-screen pictures and re-record the silent clip of every LIVE sample, for the main site.
#
#   sh apps/hub/capture-all.sh                 every live sample (its LOCAL build, on servePort) + the real portfolio
#   sh apps/hub/capture-all.sh salon gym       only these
#   ONLY=shots sh apps/hub/capture-all.sh      pictures only        ONLY=clips …   clips only
#   FAST=1 sh apps/hub/capture-all.sh          .mp4 only (skips the slower .webm encode)
#   NO_IMG=1 …                                 leave the pictures unprocessed (run scripts/img.mjs yourself)
#
# It waits ONCE for one of the shared browser slots and keeps that one slot for the whole batch, so it is one
# browser at a time and it does not queue twenty times. Progress: apps/hub/.capture.log
# Afterwards: node scripts/build.mjs hub
# A sample's own apps/<slug>/record.script.mjs is used for its clip when it exists; otherwise a gentle scroll.
cd "$(dirname "$0")/../.." || exit 1

if [ "$LOCK_HELD_CHROME" != "1" ]; then
  exec node --input-type=module -e '
    import { spawn } from "node:child_process"
    import { acquireLock } from "./scripts/lib.mjs"
    const release = await acquireLock("chrome", { slots: 3, quiet: true })
    const child = spawn("sh", process.argv.slice(1), { stdio: "inherit", env: { ...process.env, LOCK_HELD_CHROME: "1" } })
    child.on("exit", (code) => { release(); process.exit(code ?? 1) })
  ' apps/hub/capture-all.sh "$@"
fi

LOG=apps/hub/.capture.log
say() { echo "$(date +%H:%M:%S) $*" | tee -a "$LOG"; }
say "start (one browser slot held) ONLY=${ONLY:-all} FAST=${FAST:-0} $*"

# slug<TAB>url for every live sample, then the owner's real site (slug "rohit-sharma")
LIST=$(node -e '
const d = require("./packages/kit/data/sites.json")
const want = process.argv.slice(1)
const rows = d.samples.filter((s) => s.live || want.includes(s.slug)).map((s) => [s.slug, "http://localhost:" + s.servePort])
const src = require("fs").readFileSync("packages/kit/src/owner.ts", "utf8")
const own = (src.match(/portfolio:\s*.(https:[^"\x27]+)/) || [])[1]
if (own) rows.push(["rohit-sharma", own.replace(/\/$/, "")])
for (const [slug, url] of rows) if (!want.length || want.includes(slug)) console.log(slug + "\t" + url)
' "$@")
[ -n "$LIST" ] || { say "nothing to capture"; exit 1; }
TAB="$(printf '\t')"

if [ "$ONLY" != "clips" ]; then
  echo "$LIST" | while IFS="$TAB" read -r slug url; do
    wait=3200; clock="--clock 10:40"; [ "$slug" = "rohit-sharma" ] && { wait=7000; clock=""; }
    if node scripts/capture.mjs "$slug" --url "$url" --wait $wait $clock < /dev/null >> "$LOG" 2>&1; then say "shots ok   $slug"; else say "shots FAIL $slug"; fi
  done
  if [ "$NO_IMG" = "1" ]; then say "pictures captured; run: node scripts/img.mjs hub --only samples/"
  else node scripts/img.mjs hub --only samples/ >> "$LOG" 2>&1 && say "pictures processed" || say "img.mjs FAILED"; fi
fi

if [ "$ONLY" != "shots" ]; then
  WEBM=1; [ "$FAST" = "1" ] && WEBM=0
  echo "$LIST" | while IFS="$TAB" read -r slug url; do
    clock="--clock 10:40"; [ "$slug" = "rohit-sharma" ] && clock=""
    # Always 24 fps. A 20 or 30 fps clip makes Chrome lower the whole page to 30 fps, and it stays there.
    # laid out at 1280x800, saved at 960x600: sharp enough for a card or a framed screen, small enough for a phone
    if node scripts/record.mjs "$slug" --url "$url" --width 1280 --height 800 --out-width 960 --fps 24 --seconds 7 --screens 2.2 --crf 30 --webm $WEBM $clock < /dev/null >> "$LOG" 2>&1; then
      say "clip ok    $slug  $(du -k apps/hub/public/clips/$slug.mp4 | cut -f1) KB"
    else say "clip FAIL  $slug"; fi
  done
fi
say "done"
