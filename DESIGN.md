# DESIGN.md — PestFlow

Source of truth: https://pestflow.my/brand/ (PestFlow brand system v1.0)

This file exists so `antislop` can derive palette, type and motion from a real
brand direction instead of inventing one. When a rule and this file disagree,
this file wins.

## Personality

Precise, calm, field-aware, local, direct, quietly confident.

The brand is an operating record for pest-control work, not a lifestyle
product. Every visual decision should help an office worker or a technician
make the next decision correctly.

## Palette

Forest palette for field identity, Signal Yellow for action and live state,
neutral surfaces to protect readability.

| Token | Hex | Use |
|---|---|---|
| Black Moss | `#26483D` | Field identity, deep hero surfaces |
| Tea Leaf | `#557D57` | Secondary field tone |
| Fern Green | `#A4B963` | Progress, supporting gradient |
| Honey Mist | `#D6D998` | Warm highlight, quiet surface |
| Moon Yellow | `#F2EDCC` | Hero CTA, light signal |
| Signal Yellow | `#F7BE00` | Active states, operational signal |
| Night Ink | `#05010D` | Dark narrative sections |
| Record White | `#FFFFFF` | Primary light background |

Rules:
- Cap the active palette at 2–3 core colors plus **one** accent. Signal Yellow is
  the accent and it marks action or live state only — never decoration.
- Light mode: white and soft-neutral surfaces, Night Ink text, forest colors for
  field context.
- Dark mode: near-black layered surfaces, Record White text, muted gray support.
  Preserve the same hierarchy; do not invert every color literally.
- No blue-purple gradients, no glassmorphism across every surface, no glow as a
  page-wide default.

## Typography

System UI stack, to reduce loading cost and keep native platform clarity.

| Role | Size / line-height |
|---|---|
| Display | 56 / 61 |
| Section | 48 / 52 |
| Feature | 26 / 28 |
| Body | 16 / 24 |
| Label | 11 / 13 |

Typeface: the system UI stack (system-ui / -apple-system / Segoe UI / Roboto).
This is a deliberate choice — field legibility and load cost — not a default
pick. Do not substitute a display face without a written reason.

## Layout & spacing

One message per viewport. Product UI carries the visual weight; copy explains
the next decision; white space separates operating stages.

- Container: 1000px core, 1200px wide
- Gutter: 24px desktop/tablet, 16px mobile
- Grid gap: 32px product cards, 18px utilities
- Section rhythm: 120px desktop, 80px mobile
- Radius: 24px hero cards, 20px panels, 12–16px controls

## Motion

Motion explains state and handoff. It does not decorate empty space.

1. **Route motion** — scroll-linked crossfades showing office → field → customer
   → finance state changes.
2. **Field atmosphere** — animated gradient columns, 5–8 second cycles with
   varied phase. Copy sits on a stable contrast overlay.
3. **Interaction** — 160–220ms transform or color feedback on buttons. No large
   bounce, no cursor tricks, no continuous blur.
4. **Reduced motion** — freeze decorative motion, remove sticky storytelling,
   show every state in normal flow.

MOTION dial: 3 (deliberate, state-explaining). Never endless loops.

RHYTHM dial: 3 (sections visibly vary in composition).

ENERGY dial: 3.

## Components

Controls should feel quiet until needed.

- **Primary actions** — one dominant action per section. Action verbs, 2–3 words.
- **Status language** — pair color with text. Never color alone.
- **Cards** — one operational idea per card. Avoid generic three-card rows when a
  workflow or evidence sequence explains more.
- **Forms** — labels stay visible, help text explains what happens next, errors
  state the issue and the recovery action.

## Imagery & product evidence

Show the system doing pest-control work. Real interface evidence over stock
photography and abstract feature icons.

Domain motifs to use: route lines, site grids, QR cells, deployed-asset labels,
service timestamps, chemical/report notation.

Avoid: cartoon insects, shields, spray icons, generic "AI" sparkles.

Available real screenshots:
`https://pestflow.my/screenshots/` — dashboard_v2, dispatch, einvoice,
invoices_v2, service_orders_v2, reports, deployed-assets, agreements,
live-tracking, portal, and `screenshots/v2/` for mobile (m-technician-dashboard,
m-technician-job-execute, m-customer-dashboard, quotation-sign).

## Voice & language

Direct enough for the office. Clear enough for the field.

Do: "Check in at the assigned site." / "Report could not sync. Try again when
signal returns." / "3 recurring visits need assignment."

Avoid: "Seamlessly elevate your field operations." / "Oops! Something went
wrong." / "Unlock game-changing productivity."

English: plain, specific, active voice. Bahasa Melayu: natural business Malay,
not word-for-word machine translation. Keep product names and regulated terms
consistent.

## Accessibility

WCAG 2.2 AA is the target. Automated checks support but do not replace manual
keyboard, contrast and assistive-technology testing.

- 4.5:1 normal text contrast
- 3:1 large text and UI boundaries
- 44px minimum target size
- 1× H1 per page, sequential headings
- Visible keyboard focus at all times
- Reduced-motion alternative for every animation

Contrast checker: `python3 ~/.hermes/skills/creative/antislop/antislop-human/contrast-check.py "#26483D" "#FFFFFF"`

## Known deviations

The live marketing site (`/var/www/pestflow2-releases/source-e7737850049b`)
currently uses Night Ink `#05010D` as its primary text and Signal Yellow `#F7BE00`
as `--green`, with a dark-mode variant of the same tokens. That is an
implementation detail, not a second brand. Prefer the palette above for new
work and reconcile the existing tokens to it when touching that stylesheet.
