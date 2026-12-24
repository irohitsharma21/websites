# BRIEF — industrial · Varpal Valves (professional)

**Idea.** The site is the company's printed catalogue, working. Steel-grey desk, white ruled sheets on top of it,
every product shown as an ink sectional drawing with dimension letters and part balloons that key into the
materials table beside it. No photographs, no 3D, no scroll effects. An engineer should get from "I need a
4-inch Class 300 gate valve for steam" to a line on an RFQ list in three taps.

**Colours.** Steel ground `#DDE1E4` · paper `#FFFFFF` · light band `#EEF1F3` · ink `#14202B` · ink-2 `#33414E` ·
ink-3 `#4F5B66` · hairline `#B4BDC5` · blue `#006D9C` (fills, state) · blue-ink `#00587F` (link text, dimension
lines) · marker `#FFE08A` (differences in compare, demo notices). No gradients, no shadows except the sticky tray.

**Type.** Barlow Condensed 500/600/700 for headings, model numbers, table heads, navigation. Barlow 400/500/600
for text and table cells, tabular figures everywhere. H1 `clamp(2.6rem, 8.6vw, 5.4rem)` / .94, weight 600.
Section heads `clamp(1.7rem, 3.4vw, 2.5rem)`. Body 16/1.5, tables 15/1.35. Radius 2 px. Rules 1 px ink (structure)
and 1 px hairline (rows). One curve: `cubic-bezier(.2,.7,.2,1)`, 160–240 ms, colour/border only.

**First screen, 390 px.** Header: bow-tie valve-symbol mark + VARPAL VALVES, "RFQ list (n)" button; second row
Products · Compare · Export. Then the H1 "Industrial valves, DN 15 to DN 600.", one line of what/where, and the
finder sheet (type, size, pressure class → "Show n series") directly under it. The gate-valve drawing sheet
with its title block starts at the fold.
**First screen, 1440 px.** Two columns on one baseline grid: left H1 + line + finder sheet; right the drawing
sheet (half-section VG-150-CS, dimensions L/H/W, balloons, title block). Below the fold: range matrix
(type × body material, cells are size ranges and links), standards table, how each valve is tested, export terms.

**Motion.** Almost none, on purpose: 160 ms colour/border eases on controls, the compare tray slides up 200 ms,
"Added" confirmation swaps in place. Reduced motion: transitions off.

**Signature.** The drawings: seven parametric SVG half-section drawings (gate, globe, swing check, lift check,
ball, butterfly, Y-strainer) with end-connection variants, generated in code, used at three scales (hero
sheet, product page, 56 px thumbnail in the table).

**Working feature and pages.**
- `/products/` catalogue: six filters (type, body, size DN/inch, pressure class, ends, service), live count,
  filter state in the URL, sortable table on desktop, cards on phones, compare ticks (max four), add to RFQ.
- `/products/<model>/` datasheet: drawing, key data, materials of construction keyed to balloons, dimensions
  by size, test pressures, add-to-list with size/ends/quantity/notes, print style.
- `/compare/`: up to four side by side, differing rows marked, "differences only" switch.
- `/quote/`: the RFQ list (kept on the device) + company details form — a labelled demo, sends nothing.
- `/export/`: Incoterms, packing, inspection and documents in plain words. Custom 404. `/og/`.

**Pictures.** All drawings are generated SVG in `components/ValveDrawing.tsx`. No photographs, no third-party assets.

**Different from its neighbours.** `company` is white/green corporate with a map; `accountants` is ledger green
with calculators; `saas` is grey/lime with a product demo. This one is the only steel-grey, condensed-type,
drawing-led catalogue: its pictures are engineering drawings and its home page is mostly tables.
