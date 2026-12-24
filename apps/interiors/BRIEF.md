# Studio Kamra — design brief (interiors, cinematic)

**Idea.** "Kamra" is the Hindi/Urdu word for room, so the site is one room, and the room is the poster. A drawing
room in Gomti Nagar seen from one fixed 24 mm camera fills the first screen edge to edge, and the studio's name
is painted across its back wall in letters three metres wide. The sofa, the plant and the lamp stand in front of
the letters; the morning sun and the lamp's pool of light fall across them. The visitor repaints the wall (the
letters change with it), relays the floor, re-covers the sofa and moves the hour.

**Colours.** The room itself first. Then whole screens of committed colour taken from its finishes: bottle green
`#1D3A2C` (estimate), chuna `#ECE7DA` (before/after), ink `#1B211D`, rust `#9C4B2B` (material board), plaster
sage `#D5D8CF` (fees), neel `#27356F` (closing screen). Lime white `#EEF0E9` for type on the dark screens.

**Type.** Familjen Grotesk only. The wall lettering is drawn for the site (monoline capitals, `tools/letters.mjs`).
Section lines are set very large, 600 weight, tracking −0.06em, line-height 0.84: up to 232 px for
"Same room. Same sofa.", 300 px for the look names, 400 px for the estimate figures. Text 15–19 px.

**First screen, 390 px.** The room, 3:4, edge to edge from the top of the screen; KAMRA runs from one edge to the
other behind the sofa. The header sits on the ceiling. Under the picture: one line ("Change the room before you
build it.") and the four rows of swatches (wall, floor, sofa, hour).

**First screen, 1440 px.** The room fills the whole viewport. A lime panel docked at the bottom carries the line
and the four sets of swatches. Nothing else.

**Signature moment.** Blender (Cycles) scene with Poly Haven CC0 furniture. For each of three hours (8 am, 1 pm,
8 pm with lamps) four layers are rendered from the same camera with the other three as holdouts: everything
fixed, the walls, the floor, the sofa. Outside the window is one walled garden (a CC0 panorama relit for each hour). Walls, floor and fabric are rendered in a neutral reference colour, so
each layer is pure light and shadow. The page adds them in a WebGL shader in linear light:
`fixed + walls × (paint or letter colour) + floor × floor picture + sofa × fabric`. The lettering is a mask in the
wall's albedo, so it takes the wall's light and is hidden by whatever stands in front of it. 12 lit layers,
3 floor pictures and 1 mask give 4 × 3 × 4 × 3 = 144 rooms. Paint goes on in roller strokes (wall first, letters
a beat later), boards are laid from the back wall towards you, fabric is drawn across the sofa, and light sweeps
in from the window side. Until the visitor touches a swatch the hours go round on their own.

**Scroll.** Each screen has its own move: the estimate counts in figures a third of the screen tall; "Same room.
Same sofa." slides in from both sides and the before/after split opens itself, then is the visitor's to drag;
the studio's three rooms (a dining room at 1 pm, a bedroom at 8 pm, a drawing room at 8 am, each its own Blender scene)
are full pictures that slide over one another with a slow push-in, and each one's finishes can be carried up into the
visitor's room; the ten weeks are a
board whose samples drop into place and whose paint cards fill; fees are big figures beside a pinned picture.
All of it is CSS scroll-driven animation, so nothing blocks scrolling. Reduced motion: still poster, 200 ms
cross-fades for finishes, no scroll scenes, no automatic light.

**Working feature.** Save a look (named, kept on the device, with a thumbnail), compare two looks in the room with
a split you can drag, share a look by link (`/?look=sage.oak.rust.morning`), and send it with an enquiry at
`/enquiry/` (room type, city, size, budget band, timeline; a labelled demo that sends nothing).

**Pictures.** All from the one Blender scene (`blender/room.py`), composited by `tools/compose.mjs`. No photos.

**Different from the neighbours.** Realestate is a dusk exterior with a drawing lens; hotel is a scrolling
valley; jewellery is a real-time ring. This one is a room with its own name painted on the wall, repainted by
the visitor. Only site in sage and bottle green, only one in Familjen Grotesk, only one with a split compare.
