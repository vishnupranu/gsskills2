# Design system

Live reference: open **Design system** in the left rail (or Profile → Design system on mobile).

## Brand

The GS mark is a five-colour ring around a geometric "GS" monogram (`components/icons.tsx → Logo`, `public/brand/gs-logo.svg`).

| Ring | Hex |
| --- | --- |
| Sky | `#1EB8FF` |
| Green | `#12CC86` |
| Purple | `#A259FF` |
| Orange | `#F4511E` |
| Coral | `#FF6F61` |

## Tokens (`src/index.css`)

| Token | Utility | Use |
| --- | --- | --- |
| `--bg-canvas` | `bg-canvas` | App background |
| `--bg-surface` | `bg-surface` | Cards, sheets |
| `--bg-subtle` / `--bg-inset` | `bg-subtle` / `bg-inset` | Inputs, chips, tracks |
| `--ink`, `--ink-2`, `--ink-3` | `text-ink*` | Primary / secondary / tertiary text |
| `--accent` (+ `-soft`, `-hover`, `-ink`) | `bg-accent` … | Primary actions, focus |
| `--success`, `--warn`, `--danger` | `text-success` … | Status |
| `--line`, `--line-strong` | `ring-line` … | Hairlines |
| `--shadow-card/hover/pop/btn` | `shadow-card` … | Elevation |

Every token has light and dark values. Dark mode = `.dark` on `<html>`.

**Course-type tones:** each type defines a hue. `toneVars(hue)` derives `--t-bg/fg/ring/solid/on` for both themes, used through `.tone`, `.tone-bg`, `.tone-fg`, `.tone-ring`, `.tone-solid`.

## Typography

- Display: **Plus Jakarta Sans** (800 headings, 700 titles)
- UI/body: **Inter** (variable, `cv02 cv03 cv04 cv11`)
- Scale: 36 / 24 / 18 / 15 / 14 / 13 / 12 / 11

## Components (`components/ui.tsx`)

| Component | Notes |
| --- | --- |
| `Button` | variants: primary, ink, soft, ghost, outline, whatsapp, danger, glass · sizes xs–lg · ripple + press scale · renders `<a>` when `href` is set |
| `IconButton` | requires `label` (aria) · `active` shows the filled icon |
| `Segmented` | animated shared-layout pill |
| `Switch` | spring thumb, `role="switch"` |
| `TypeBadge` | soft / solid / glass |
| `ProgressBar`, `ProgressRing`, `Counter` | animated on mount |
| `Avatar` | gradient initials |
| `Sheet` | phone: draggable bottom sheet · desktop: drawer or modal · Esc to close |
| `Toaster` | stacked toasts with countdown bar |
| `EmptyState`, `Skeleton` | |

Domain components: `CourseCard`, `CourseCover` (generative SVG per category), `CourseDetail`, `ShareComposer`, `CheckoutSheet`, `AuthSheet`.

## Icons

Material Symbols (weight 400, outlined + filled), inlined as SVG with `?raw` imports, so they inherit `currentColor` and work offline. Brand glyphs come from simple-icons (LinkedIn is hand-drawn).

## Motion

| Preset | Use |
| --- | --- |
| `spring` (420/34) | Tabs, pills, toggles |
| `springSheet` (380/38) | Sheets and drawers |
| `springPop` (430/30) | Toasts, icon swaps |
| `easeOutExpo` | Entrances, progress |

Card entrance: stagger 35 ms (capped at 300 ms), lift on hover, light sheen sweep, cover-art drift. Users can switch everything off with **Profile → Reduce motion** (also respects the OS setting).
