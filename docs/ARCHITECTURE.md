# Architecture

## Rendering tree

```
main.tsx
└─ App
   └─ AppProvider (state/store.tsx)
      └─ MotionConfig (respects reduce-motion)
         └─ Stage            ← full viewport; frames the app in tablet/mobile preview
            └─ AppShell      ← @container root, locked layout
               ├─ StatusBar  (device preview only)
               ├─ TopBar     (search, device switch, theme, notifications, share, sign-in)
               ├─ LeftRail   (tablet: icon rail · laptop+: full nav + course types)
               ├─ <main>     ← the ONLY scrolling region → current view
               ├─ RightRail  (desktop+: continue, quick share, goal, trending)
               ├─ BottomTabs (phone: tabs + raised Share button)
               └─ overlay layer: CourseDetail · ShareSheet · CheckoutSheet · AuthSheet · SearchOverlay · Toaster
```

## Responsive strategy

The shell is a **container** (`@container`), and every breakpoint is a container query:

| Variant | Width | Layout |
| --- | --- | --- |
| base | < 560 | phone: bottom tabs, single column |
| `@phablet` | ≥ 560 | two-column grid |
| `@tablet` | ≥ 768 | icon rail, inline search |
| `@laptop` | ≥ 1024 | full left rail |
| `@desktop` | ≥ 1280 | right rail |
| `@min-[1180px]` / `@min-[1720px]` | | 3 / 4 grid columns |

Because breakpoints follow the shell (not the window), the **device preview** renders the real mobile and tablet layouts inside a frame. The JS-side `isPhone`/`isTablet` flags come from a `ResizeObserver` on the shell.

## State

`state/store.tsx` is a single React context.

- **Persisted** (localStorage key `skillora.v1`): theme, saved, enrolled, certificates, reminders, share history, user, account, orders, layout, settings.
- **Transient:** current view, filters, query, sort, device, open sheets, toasts.
- Deep links: `#course=<id>` opens the course drawer; `#certificate=<id>` opens Certificates.

## Data

- `data/courseTypes.ts` — 14 types with hue, icon, CTA and tagline. `toneVars()` derives light and dark tone variables.
- `data/courses.ts` — 28 curated courses plus `generateCatalog()` from `data/catalog.ts`, for **2,000** total. Generation is seeded, so IDs and links stay stable between loads.
- `data/channels.ts` — 21 share channels. Each one is `intent` (pre-filled URL), `copy-open` (copy, then open the app), `mailto`, `sms` or `copy`.

## Key flows

**Share:** `openShare(target)` → `ShareComposer` composes the text (`lib/share.ts` → `composeShare`) → `buildShareUrl(channel)` → opens the intent URL, or copies to the clipboard → `logShare` → success state + toast.

**Purchase:** `startEnroll(id)` → free: `enroll` · paid: `CheckoutSheet` → PayPal `createOrder`/`onApprove` (or the demo fallback) → `completePurchase` → order saved + enrolled.

**Completion:** `advance(id)` → reaches 100% → a certificate is issued if the course offers one → shown in Certificates (PNG export through canvas).

## Performance

- Discover renders 24 cards per page (IntersectionObserver plus "Load more").
- Pickers and the live list cap their rendered items.
- Course covers are deterministic inline SVG (no image requests).
- The single-file build inlines JS, CSS and fonts.
