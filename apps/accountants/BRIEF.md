# BRIEF — accountants · Kathuria Bisht & Co., Chartered Accountants (Sector 34, Chandigarh)

**Idea.** The site is a well-kept book of accounts. Nothing is illustrated: the figures are the picture.
Every number sits in a ruled ledger column (rupees | paise split by a hairline, a red double margin rule,
single rule above a total and a double rule below), in Indian digit grouping and tabular numerals.
The promise in the headline, "Know what you owe before it is due", is kept by the page itself:
the first screen already shows the next statutory due dates counted from today.

**Colours.** Ledger green paper `#DCEBDD` (page) · sheet `#F2F8F1` (ruled panels) · ink `#14281D` (text, buttons,
totals band) · secondary ink `#2F4539`, `#495D50` · rules: ink at 16% and 42% · ledger red `#A4281C` only for
the margin rule, "due within a week" and errors. No gradients, no shadows, no photographs.

**Type.** IBM Plex Sans (variable, self-hosted via next/font), weights 400/500/600. H1 `clamp(2.15rem, 1.2rem + 4.4vw, 5rem)`
/1.02, −0.035em. H2 `clamp(1.6rem, 1.1rem + 2vw, 2.75rem)`. Body 17px/1.55. Figures: `tabular-nums`, right-aligned,
result figures up to 3.5rem at weight 400.

**First screen, 390 px.** Wordmark + Enquire; one row of three nav links; headline (two lines), two lines of
plain copy, one button; then the "Due next" ledger sheet: as-on date, five rows (date · what · days left).
**1440 px.** 7/5 split: headline and copy left, the Due-next sheet right, both starting on the same top line;
directly below, a one-line working GST voucher ("Try a figure").

**Motion.** Almost none, on purpose. One curve `cubic-bezier(.2,.7,.2,1)`; 160–240 ms on colour, underline and
arrow nudges; pressed states move 1px. No scroll effects, no loader, no count-ups (figures change instantly so
they can be trusted). Reduced motion: transitions off.

**Signature: figures set beautifully.** The rupees|paise ledger column with footed totals and the amount in
words (Indian system), used for the GST voucher, the fee schedule, EMI and SIP tables, and a "month ruler"
that lays the firm's monthly routine on the statutory dates (7, 11, 15, 20).

**Working feature and pages.**
- `/` home: due-next sheet (live from today's date), quick GST, services in plain language with fee bands, the
  month ruler, worked calculator examples, the firm, demo enquiry form.
- `/calculators/` index · `/calculators/gst/` (add/remove GST, CGST + SGST/UTGST or IGST, common rates, custom rate,
  amount in words) · `/calculators/emi/` (EMI, total interest, yearly schedule that foots) · `/calculators/sip/`
  (invested vs value, yearly table, optional yearly step-up, "returns are not guaranteed"). All update as you
  type, state assumptions, print cleanly, and keep their inputs in the URL so the link can be shared.
- `/calendar/` compliance calendar: 25 recurring obligations, next 12 months generated from today's date,
  "next due", filter by taxpayer type and by head, add one date or all to a calendar (.ics made in the browser).
- custom 404, `/og/` share-image route.

**Pictures.** None. Favicon and share image are drawn in CSS/SVG from the same ledger rules.

**Different from neighbours.** lawfirm is a white printed book in a serif (Newsreader, burgundy); clinic is
navy/coral with large text; company is white/deep green with a network map; saas is grey/lime with a product
demo. This one is the only green-paper ledger: a sans with tabular figures, ruled columns, no pictures at all.
