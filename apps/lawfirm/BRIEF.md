# Brief — lawfirm: Raizada Kidwai & Bhalla, Advocates & Solicitors

Professional tier. Nizamuddin East, New Delhi. No photographs, no 3D, no scroll effects, no loading screen.

## The idea

The site is a well-made book about ordinary legal trouble, and the firm is its publisher. Every page is a
typeset page: one typeface, one weight, two inks. The header is a running head, the home page is a title page
followed by a contents page, practice areas are chapters, citations sit in the margin, and the footer is a
colophon. What sells it to a lawyer is that the content is the kind they would write themselves, set better
than they have seen it set, and that the two tools give a client something useful before any meeting.

## Colours

| Token | Hex | Use |
|---|---|---|
| Paper | `#FFFFFF` | every background (true white, never cream) |
| Ink | `#111111` | text, strong hairlines, buttons |
| Ink 2 | `#4A4A4A` | margin notes, secondary text |
| Ink 3 | `#6F6F6F` | hints, placeholders (4.9:1 on white) |
| Rule | `#D4D4D4` | light hairlines between table rows |
| Burgundy | `#6B0F1A` | the second ink, used as rubrication only: the ampersand of the name, link underlines, lead-ins of margin notes, the section sign, focus ring, error text |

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

**390 px.** Two-row running head (name in small capitals with a burgundy ampersand; four destinations as plain
words, 44 px tall). Then the opening sentence of the book in the display cut, about six lines: "Most legal
trouble is ordinary: a cheque that bounced, a tenant who will not leave, a will that was never made." A lead
paragraph in the 14-point size says who the firm is and for whom it acts, then one ink button (find where your
matter belongs) and one plain link (request a consultation). The Bar Council notice is a slim slip at the foot of the screen, read once.

**1440 px.** A three-column page: left margin 13 rem (imprint and side-heads), text 36 rem, right margin
15 rem (margin notes). The opening sentence spans text + right margin at 68 px over four lines; the imprint
(Advocates & Solicitors, Nizamuddin East) hangs in the left margin on its first baseline; the lead paragraph
sits in the text column with chambers hours as a margin note. The first rows of the contents list show above
the fold. The notice is a footnote strip at the foot of the window, set on the same three columns as the page
(label in the left margin, text in the text column, the two actions on the right).

## Motion

Almost none, on purpose. One curve, `cubic-bezier(.22, 1, .36, 1)`: 0.3 s colour on links and buttons, a
0.25 s fade for finder results, a 0.5 s fade-and-settle for the consultation slip. Nothing moves on first
paint or on scroll. Reduced motion removes even these.

## Signature: the page as a typeset object

Margin notes carry the statute and the time limit while the text stays in plain words (on phones they fold
into the text as insets with a burgundy lead-in). Booktabs-style fee tables with Indian digit grouping. A
print stylesheet with A4 margins, running head and folio, so a practice page or a finder note prints as a
clean memorandum. A colophon instead of a footer.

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

None. The only drawn assets are the favicon and share image, both set in Newsreader (the italic ampersand).

## Different from its neighbours

`accountants` is a sans (IBM Plex Sans) on ledger green built around calculators; `clinic` is large Figtree on
cool white and navy; `company` is a grid-and-map corporate site in Red Hat Display. This is the only sample
with a serif text face, the only one with no images at all, the only one laid out as a book page with margin
notes, and the only one whose second colour is used as ink rather than as a background.
