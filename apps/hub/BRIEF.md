# Brief — the main site (`apps/hub`, project `rohit-studio`)

## The idea

**A market street at blue hour, seen side-on like an architect's model.** Twenty-one narrow buildings stand
shoulder to shoulder, the way a North Indian bazaar grows: each its own height, colour and age. Each ground
floor is one sample business with its real sign and a window that shows the trade. The visitor scrolls (the one
gesture every phone user already makes) and the street slides past; each shop's lights come on as it reaches the
middle of the screen: tube lights catch, the sign glows, light falls on the wet pavement. The sky above the
roofs is the page's text area: it starts with one sentence about the owner, then names the shop you are
standing at, with a button that opens it.

The street is kept (not replaced) because it does the selling job in one picture: "here is a shop like yours,
already open". The camera is orthographic with a small downward tilt, so every tile joins the next without
perspective seams, and "lights off" and "lights on" are the same camera, pixel for pixel.

A busy client never has to play with it. The first screen always carries: **Street | List** switch, a
**business-type picker** (jumps to that shop, or filters the list), and **WhatsApp, Call, Email**.
The plain list is the default when there is no JavaScript, when the visitor prefers reduced motion, and on
low-quality devices; it also lives at `/websites/` as a page of its own.

## Colours

| Token | Hex | Use |
|---|---|---|
| dusk-900 | `#0E1A2F` | top of the sky, dark sections, footer |
| dusk-700 | `#213657` | mid sky |
| dusk-500 | `#5A7090` | low sky |
| afterglow | `#D9A78C` | the band of light behind the roofs |
| paper | `#FBFAF7` | every page below the street (near-white, not cream) |
| ink | `#121722` | text on paper |
| muted | `#5A6270` | secondary text |
| line | `#E2E0D9` | rules |
| lamp | `#FFB52E` | "lights on": primary buttons, lit states, focus ring |
| lamp-wash | `#FFF0CC` | a list row when it is lit (hover / focus / pressed) |
| lamp-ink | `#7A4A00` | lamp-coloured text on paper |

One rule runs through the whole site: **anything active is "lit"** (lamp colour), anything resting is dusk or
paper. No gradients in the interface; the only gradient is the sky of the scene.

## Type

- **Funnel Display** (500, 700) for headings and the shop names: confident, a little engineered, not used by
  any sample. Sizes: h1 `clamp(2rem, 6.2vw + .4rem, 4.6rem)`, h2 `clamp(1.6rem, 3.2vw + .6rem, 2.9rem)`.
- **Funnel Sans** (400, 500, 700) for text: 17–18 px body, 1.55 line height, measure 60–68 characters.
- No uppercase eyebrow labels, no monospace, no italic accent words. Numerals tabular where they line up.

## First screen

**390 px:** top bar on the sky (name left; Call, Email, WhatsApp right). Below it, left-aligned in the sky: the
sentence "Every shop on this street is a website I built." and one line of who and where. A control row:
`Street | List` and the business-type picker. The street fills the lower ~62% of the screen: about one and a
half shops, the first one lit, wet pavement at the bottom, a hint "Scroll to walk" that disappears on the first
movement, and a progress rail of 21 ticks.

**1440 px:** same parts on a 12-column grid: headline top-left across 7 columns, controls and contact top-right;
the street runs edge to edge under them, about four shops visible, foreground lamp post and tree sliding a
little faster than the buildings, far roofs a little slower.

## Motion

- The street position is tied exactly to scroll (pinned stage, transform only). Drag/swipe sideways and
  arrow keys also move it. Three depth layers: far roofs (0.82×), buildings (1×), foreground (1.18×).
- Each shop "switches on" in its own way: tube-light stutter, warm filament ramp, or a clean snap.
- The sky text cross-fades from the site sentence to the active shop's name, type and one line.
- Below the street: rows of the list light up under the pointer or finger; the "how I work" line fills as it
  is read. No section fades up on entry.
- Reduced motion / low quality / no JS: no pinning, the street is a still band that can be swiped natively,
  shops are simply lit, and the list is directly beneath.

## Pages

`/` street + list + services + how I work + about + contact · `/websites/` plain list with filters ·
`/websites/<slug>/` one per sample (recording or screenshots, desktop + phone view, what it does for that
business, what works, what I can add, View website, WhatsApp with a message naming the business type) ·
`/og/` · 404. Categories and samples come from `content/catalog.ts`; empty categories are never shown.

## Where the pictures come from

- The street: Blender (`blender/street.py`), Cycles, orthographic camera, rendered in blocks, twice (off/on),
  plus a foreground and a far layer; signs are real text meshes using open-licence Google Fonts. Tiled per shop
  by `blender/tiles.mjs`, then `scripts/img.mjs`.
- Sample pages: screenshots and clips produced by the orchestrator's scripts (`samples/<slug>/desktop|phone`,
  `clips.json`). Until they exist, the page shows that sample's lit shopfront from the street.
- No photographs, no stock, no logos.

## What makes it different from the 20 samples and from the owner's own site

It is the only site built on a side-on model street; its interface has no pictures other than that street
and the samples themselves. Its type (Funnel) and its paper/ink/lamp scheme are used nowhere else. It is warm
and lit where the owner's portfolio is black and sci-fi: no HUD labels, no particles, no monospace.
The lamp shop sample also plays with light, but as a product switch on a plum page; here light means "open".

## Avoid-list check

Cream + serif + terracotta: no (near-white, grotesque, amber). Purple/blue gradient on dark: the only blue is
a rendered dusk sky, and all interface colours are flat. Glass cards: none. 01/02/03 labels: none. Small
uppercase labels over headings: none. Italic accent word: none. Pill buttons: square-shouldered, 6 px.
Three icon cards: services are four wide rows of plain text. Emoji: none. Same fade-up: none. Text over a
busy image: text sits only on the empty sky. Centred hero with two buttons: left-aligned, controls instead.
Vague copy: every line says what a business owner gets.
