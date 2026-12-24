# Brief — lawfirm: Raizada Kidwai & Bhalla, Advocates & Solicitors

Nizamuddin East, New Delhi. Revised 25 Dec after docs/RAISE.md: the home page is now a poster with a real-time
3D still life and directed scroll. The reading pages keep the book voice. No photographs, no loading screen.

## The idea

A lawyer's desk, and the book that is written at it. The first screen is a poster in deep oxblood: the firm's
name set the full width of the screen, and on top of it a lit still life of a bundle of case files tied with
red tape and sealed in wax, a brass seal, a fountain pen and one sheet of a brief, with window light drifting
across. Below it the visitor is asked one question on a whole screen of burgundy ("What has happened?"), is
shown the seven practice areas as seven file covers that open, and follows one file across four desks. Every
page reached from there is a typeset book page: one typeface, one weight, margin notes, a colophon. What sells
it to a lawyer is the content, the kind they would write themselves, and two tools that give a client
something useful before any meeting.

## Colours

| Token | Hex | Use |
|---|---|---|
| Paper | `#FFFFFF` | every background (true white, never cream) |
| Ink | `#111111` | text, strong hairlines, buttons |
| Ink 2 | `#4A4A4A` | margin notes, secondary text |
| Ink 3 | `#6F6F6F` | hints, placeholders (4.9:1 on white) |
| Rule | `#D4D4D4` | light hairlines between table rows |
| Oxblood | `#4A0A13` (deep `#2C060B`) | the poster ground, the running head and the head band of every page |
| Warm white | `#F5EFE6` | type on oxblood, burgundy and ink screens |
| File covers | buff `#C9A56B`, green `#8EA387`, pink `#D3A29B`, blue `#8A9DB2`, yellow `#D8BE7A`, kraft `#B58D5A`, grey `#A9A69B` | the seven briefs, after the coloured boards of court files |
| Burgundy | `#6B0F1A` | a whole-screen colour (the finder, one of the four desks) and, on the white reading pages, the second ink: the ampersand of the name, link underlines, lead-ins of margin notes, the section sign, focus ring, error text |

## Type

Newsreader (Production Type, SIL OFL), self-hosted, roman and italic, **one weight (400)**, full optical-size
axis 6–72. Subset by hand to 59 KB + 65 KB so the rupee sign is in the same file.

- Display (home opening, page titles): 34 px → 68 px fluid, optical size follows the size (the 72-point cut at
  the top end), line-height 1.06, tracking −0.012 em.
- Reading text: 18 px → 21 px fluid, line-height 1.5 (the baseline unit; all vertical space is a multiple of
  it), measure 36 rem ≈ 66 characters. Book paragraphs: first line indented, no gap, no indent after a heading.
- Scale is the printer's scale relative to a 12-point body: 9 (notes), 10, 12, 14 (lead), 18 (side-heads), 24,
  36, 48.
- Voices instead of weights: roman, italic (side-heads, quoted situations, emphasis) and small capitals
  (running head, acronyms such as NCLT, a.m./p.m., table heads, buttons).
- Newsreader ships no small-capital glyphs and only lining figures. Small capitals are therefore capitals set
  at 0.74 em from the six-point optical master, tracked +0.06 em, which restores their weight and width.
  Figures: proportional lining in text, tabular lining in tables.
- Details: curly quotes, en dashes in ranges, non-breaking spaces (Section 138, 30 days, Act, 1881), hanging
  opening quotes, `text-wrap: balance/pretty`, hyphenation on wide measures only.

## First screen

**390 px.** No wordmark row: the giant name is the wordmark. "Raizada / Kidwai / & Bhalla" in three lines,
each the width of the screen (about 96 px), in warm white on oxblood. The still life overlaps the last line
and bleeds off both edges; the files cover part of "Bhalla". Under it, on clean ground: "Most legal trouble is
ordinary.", one line of examples, one warm-white button ("Tell us what has happened") and one link. The Bar
Council notice is a three-line strip at the foot of the screen with one button.

**1440 px.** "Raizada Kidwai" spans the full width at about 198 px, "& Bhalla" under it. The still life sits
right of centre, about 980 px wide, its bundle tucked under "Kidwai" and covering the end of "Bhalla", its
shadows falling across the ground. Headline, two lines of copy, button and link sit bottom-left on clean
ground. The four destinations are plain words top-right.

## Motion

One curve, `cubic-bezier(.22, 1, .36, 1)`. Each section has its own idea, none repeated:

- Poster: the letters of the name set themselves one after another like sorts dropped into a composing stick
  (44 ms apart); the still life rises; then the scene lives: the key light and its window-pane pattern drift,
  shadows swing, the bundle turns a few degrees and follows the pointer.
- Finder: example situations type themselves into the big empty field until you type.
- Files: a cover turns on its left edge like the first page of a file (hover, tap or Enter).
- Desks: a pinned scene; four desks slide under one file, which is stamped at each.
- Reading pages: nothing moves except 0.3 s colour on links.

Reduced motion: the still poster instead of the scene, no letter entrance, the four desks stand one under
another, no typing.

## Signature: the still life behind the name, and the page as a typeset object

The desk still life is modelled in three.js in this repository (no downloaded model, no HDRI file: the
reflections come from three's procedural RoomEnvironment), drawn on a transparent canvas so that the firm's
name, real HTML text, sits behind it and takes its shadows. A WebP still of the same frame shows first.

On the reading pages: margin notes carry the statute and the time limit while the text stays in plain words
(on phones they fold into the text as insets with a burgundy lead-in). Booktabs-style fee tables with Indian
digit grouping. A print stylesheet with A4 margins, running head and folio, so a practice page or a finder
note prints as a clean memorandum. A colophon instead of a footer.

## Working features and pages

- `/find/` practice finder: type the situation in your own words (English or Hinglish) or choose a sentence;
  matched in the browser against 31 written situations. `/find/<situation>/` is the clerk's note: practice
  area, how the firm reads it, usual first steps, time limits, papers to bring, print, and a button into the
  consultation form with the matter pre-filled. Marked as general information, not legal advice.
- `/consult/` consultation request: matter, description, mode, day and time window (chambers hours enforced),
  name, phone, email, other party's name for the conflict check, consent. Validation, error, submitting and
  success states. A demo that sends nothing, and says so.
- `/` home, `/practice/` and seven `/practice/<area>/` chapters, `/firm/`, `/notice/` (Bar Council notice in
  full), `/og/`, 404.

## Pictures

Every inner page has a rendered still life of the same desk (`blender/desk.py`): a brief for each practice area, the
shelf, the bell, the diary, the notice and the door. The practice index and the time limits stand on the board colours.
No photographs. Made things only: the 3D still life (and two stills photographed from it), seven file covers
and the travelling file drawn in CSS, the favicon and the share image.

## Different from its neighbours

`accountants` is a sans (IBM Plex Sans) on ledger green built around calculators; `clinic` is large Figtree on
cool white and navy; `company` is a grid-and-map corporate site in Red Hat Display. This is the only sample
with a serif text face, the only one whose hero is a still life of paper and brass with the name behind it,
and the only one whose inner pages are laid out as book pages with margin notes.
