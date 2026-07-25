# UI Brief — Google Stitch Prompts

A design brief + copy-pasteable prompts for generating this project's UI in
[Google Stitch](https://stitch.withgoogle.com/). Grounded in the requirements in
[`docs/roadmap.md`](./roadmap.md) and [`docs/project-plan.md`](./project-plan.md) — the object
types (text/shape/image/sticky/audio), realtime presence, rooms, and guest auth.

> These are **design prompts**, not implementation. Generate the visual in Stitch first, then
> map the output onto our Phase-2 structure (`CanvasStage`, `Toolbar`, object renderers, the
> landing/join/room routes) and fill gaps against the roadmap.

---

## The design thesis

**"The app is a quiet instrument; the people are the color."** For a collaborative canvas, the
personality comes from *presence* (live cursors, collaborator colors, selection halos) and from
chrome that feels like a precision tool — not from gradient hero blobs or a loud accent. So:
graphite, near-neutral chrome floating over a soft luminous canvas, **one** restrained violet
accent for actions, and a curated multi-color presence palette that's the only place vivid color
lives. This deliberately avoids the three AI-default looks (cream+serif+terracotta,
black+acid-green, broadsheet hairlines).

**Signature elements:** labeled trailing presence cursors + color-matched selection halos, a live
avatar stack, and a **monospace HUD** (zoom %, X/Y, object W/H, audio timestamps) that makes it
feel engineering-grade rather than toy-like.

| Decision | Choice | Why not the default |
|---|---|---|
| Accent | Single violet `#6E56CF` | Avoids default SaaS cobalt & the acid-green/terracotta clichés |
| Type | Space Grotesk (wordmark) · Hanken Grotesk (UI) · JetBrains Mono (all numerics) | Hanken over ubiquitous Inter; mono numerics = "precision instrument" |
| Color source | Chrome is neutral; color comes from **presence** + **sticky-note content** | Content and collaborators carry personality, not the shell |

---

## How to use these prompts

Stitch works **one screen at a time**. Paste **Block 1 (design system) first**, then feed each
screen block. If a screen drifts off-style, re-prepend Block 1.

---

## BLOCK 1 — Design system & product context (paste first, reuse per screen)

```
PRODUCT
A real-time collaborative infinite canvas — think Figma/FigJam/Miro, for creative teams
brainstorming together live. Multiple people manipulate objects on a shared, pannable,
zoomable surface and see each other's cursors and edits instantly. It must feel like a
precise, industry-grade tool, NOT a playful template. Design language: a quiet, neutral
instrument where the only vivid color comes from collaborators (presence) and sticky-note
content. Calm, confident, spacious, high craft.

DESIGN PRINCIPLES
- Chrome recedes; the canvas and the people on it are the star.
- One restrained accent. Color lives in presence cursors and sticky notes, not the shell.
- Every numeric readout (zoom %, coordinates, dimensions, timestamps) is monospace — this
  is a signature, it makes the tool feel engineered.
- Floating panels over the canvas with soft layered shadows, not boxed-in page sections.

COLOR — LIGHT
- Canvas surface: #F6F7F9 with a subtle dotted grid in #E2E5EA
- Panels/chrome: #FFFFFF, borders #ECEEF1
- Text primary (graphite): #14161A · secondary: #6B7280
- Accent (actions, active tool, focus ring): #6E56CF · hover/press: #5B47B0 · tint bg: #EEEAFB
- Live/online indicator: #17B6A7

COLOR — DARK (support both themes)
- Canvas: #0E0F12, grid dots #1E2126 · Panels: #16181D, borders #24272E
- Text primary: #F2F3F5 · secondary: #9AA0A8 · Accent stays #6E56CF (tint bg #241F3D)

PRESENCE PALETTE (assigned per collaborator — cursors, avatars, selection halos)
Coral #FF6B6B · Amber #FFB020 · Teal #17B6A7 · Violet #7C5CFC · Rose #F04F88 ·
Lime #7BC62D · Sky #3B9EFF · Grape #9B5DE5

STICKY-NOTE CONTENT COLORS (warm paper set)
Butter #FFE066 · Peach #FFC9A3 · Mint #C7F0D8 · Sky #BEE3FF · Lilac #E3D5FF · Rose #FFD1DC

TYPOGRAPHY
- Display / wordmark: "Space Grotesk" (500, 700)
- UI / body: "Hanken Grotesk" (400, 500, 600)
- Numeric / mono (zoom, X/Y, W/H, rotation, audio time, room slug): "JetBrains Mono" (400, 500)
Set a clear type scale; sentence case everywhere; no all-caps except tiny mono labels.

SHAPE & DEPTH
- Radii: panels 12px, buttons 8px, the main toolbar is a full pill (999px), sticky notes 4px.
- Shadows: soft and layered, e.g. 0 1px 2px rgba(20,22,26,.06) + 0 8px 24px rgba(20,22,26,.08).
- Icons: consistent 1.5px-stroke line icons (Lucide style), 20px in the toolbar. Never mix
  filled and outline styles.

MOTION (subtle; respect reduced-motion)
- Presence cursors smooth/trail as they move. Tool buttons lift slightly on hover.
- Selection halo breathes faintly. "Copied" toast on invite. No decorative animation.

AVOID
No gradient hero blobs, no glassmorphism overload, no generic 3-feature-card rows, no
big-number-with-label hero, no shadows on everything, no cartoonish rounded-everything.
Use realistic content, never lorem ipsum.
```

---

## BLOCK 2 — Landing page (`/`)

```
SCREEN: Landing / home. Purpose: create a new board, or join one via invite link.
Guest-first (no signup wall).

- Sparse floating top bar: wordmark left in Space Grotesk; right, a subtle "Continue as guest".
- Hero is NOT a big headline+number template. The hero is a cropped, live-feeling fragment of
  an ACTUAL board sitting beside/behind the CTA: a few warm sticky notes, two labeled presence
  cursors mid-motion, a shape being drawn, one text object — proof it's a living multiplayer
  surface. Add faint dotted grid behind it.
- Primary action: a violet "Create a board" button. Secondary: an input "Paste an invite link"
  with a "Join" button.
- Headline names the real thing, plainly and confidently (e.g. "A shared canvas that keeps up
  with your team."). One supporting line of plain copy. No buzzwords.
- Show both light and dark versions. Fully responsive to mobile (hero fragment stacks above CTA).
```

---

## BLOCK 3 — Guest username screen (`/join`)

```
SCREEN: Pick a display name before entering a board. No password.

- Centered card floating over the soft canvas backdrop (faint dotted grid visible).
- One text field: "What should we call you?" with sentence-case label.
- A "Choose your color" row showing the 8 presence-palette swatches, one selected.
- LIVE PREVIEW (signature): as the name is typed and a color picked, show YOUR presence cursor
  with its name label and a matching avatar chip updating in real time next to the form.
- Primary CTA: "Enter board" (violet). Small helper line: "Anyone with the link can join."
- Light + dark, responsive.
```

---

## BLOCK 4 — Room canvas — the main screen (`/room/[roomId]`)

```
SCREEN: The collaborative infinite canvas. This is the core screen — highest craft here.

CANVAS: full-bleed soft surface with a subtle dotted grid. Populate it with realistic content
to prove the product:
- A cluster of sticky notes in varied warm colors with short real text.
- Two text objects at different sizes.
- A rectangle and an arrow connecting two notes.
- One image card.
- One AUDIO OBJECT: a compact rounded card with a play button, a real bar-style waveform, and a
  monospace timestamp "0:14".

TOP BAR (floating, translucent w/ blur):
- Left: editable board name (Hanken) + the room slug in JetBrains Mono, quieter.
- Right: a live avatar stack (3 overlapping collaborator avatars + "+2"), a small teal live dot,
  a violet-outline "Share" button, a divider, then the current user's avatar.

TOOLBAR (floating PILL, bottom-center): Select(arrow), Text(T), Shape (with a popover for
rect / ellipse / line / arrow), Sticky note, Image, Audio-record. Active tool = solid violet.
On hover, show a monospace keyboard hint (V, T, S, N, I, R).

HUD (bottom-right, all JetBrains Mono): zoom readout "128%" with − / + and a "Fit" control;
plus a live X / Y coordinate readout.

PRESENCE (signature): 2–3 other users' cursors with name labels in THEIR presence colors, one
shown mid-drag. Around one sticky, a colored selection halo in a collaborator's color showing
they're editing it.

MY SELECTION STATE: one object selected by the current user with 8 transform handles + a rotation
handle, AND a right-side floating contextual property panel:
- For a sticky: fill-color swatches, text color, font size.
- Numeric fields (W, H, X, Y, rotation) in JetBrains Mono.

Provide TWO variants of this screen:
1) Populated + a selection active (as above).
2) EMPTY board: centered muted prompt "This board is empty. Press T to add text, or drop an
   image," with the toolbar drawing gentle attention.

Light + dark. Responsive: on mobile the toolbar becomes a compact bottom bar, the property panel
becomes a bottom sheet, top bar condenses to avatar stack + a share icon; support pinch/touch.
```

---

## BLOCK 5 — Share / invite modal

```
SCREEN: Small centered dialog over a dimmed canvas.
- Title "Invite to [board name]".
- Read-only invite-link field (link in JetBrains Mono) + "Copy link" button; show the "Copied"
  toast state.
- Helper line: "Anyone with the link can join as a guest."
- Show the live avatar stack of who's already in the board.
- Light + dark.
```

---

## BLOCK 6 — Boards dashboard *(optional — roadmap marks it optional)*

```
SCREEN: A grid of the user's boards. Each card: a live-looking canvas-fragment thumbnail, board
name (Hanken), "last active" time in mono, and a small avatar stack of collaborators. First card
is a "New board" create tile. Keep chrome quiet; let the thumbnails carry the color. Light + dark,
responsive to a single column on mobile.
```

---

## Screen → roadmap mapping

| Stitch screen | Roadmap surface | Phase |
|---|---|---|
| Block 2 — Landing | `apps/web/app/page.tsx` | 5 |
| Block 3 — Guest username | `apps/web/middleware.ts` + guest flow (`lib/auth.ts`) | 5 |
| Block 4 — Room canvas | `app/room/[roomId]/page.tsx`, `CanvasStage`, `Toolbar`, object renderers | 2–4 |
| Block 5 — Share modal | invite link off `POST /api/rooms` | 5 |
| Block 6 — Dashboard | `GET /api/rooms` (optional) | 5 |

## Open decisions

- **Scope** — generate Block 6 (dashboard), or keep MVP to landing + join + canvas + share?
- **Accent** — currently violet `#6E56CF`. Swap the hex everywhere if a different single accent
  (warm signal-orange, deep teal, etc.) is preferred.
