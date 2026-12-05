# AGENTS.md — guide for AI coding agents

This file tells automated agents (Codex, Copilot, Claude, Cursor, etc.) how to work in this repo safely.

## Stack

React 19 · TypeScript (strict) · Vite 7 (single-file build) · Tailwind CSS v4 · Framer Motion · Material Symbols (inline SVG) · simple-icons · `@paypal/react-paypal-js`.

## Commands

| Task | Command |
| --- | --- |
| Install | `npm ci` |
| Dev server | `npm run dev` |
| Type-check | `npx tsc --noEmit` |
| Build | `npm run build` |
| Full local pipeline | `node scripts/gs.mjs pipeline` |

**Always run `npx tsc --noEmit` and `npm run build` before finishing a task.**

## Rules

1. **Don't edit `package.json` or `vite.config.ts` by hand.** Use `npm install <pkg>`.
2. **Layout is container-query driven.** Use `@phablet: @tablet: @laptop: @desktop:` variants, not `sm: md: lg:`. The device preview depends on this.
3. **Colours come from tokens only** (`bg-surface`, `text-ink-2`, `bg-accent`, …), defined in `src/index.css` with light and dark values. Don't hard-code hex values in components, except brand colours.
4. **Icons:** use `<Icon name="…" />` from `src/components/icons.tsx`. To add a Material Symbol, import its `?raw` SVG there and add it to `OUTLINED` (and `FILLED` if needed).
5. **State:** extend `src/state/store.tsx`. Anything persisted goes in `Persisted` and `defaults()`, and you must also add it to the `useMemo` value **and** its dependency list.
6. **Overlays** (sheets, toasts) render inside the shell's overlay layer (`AppShell`) so they stay inside the device frame. Use the `Sheet` primitive.
7. **Course data** must follow the `Course` type. Don't scrape or embed third-party copyrighted catalogues.
8. **Payments:** never put PayPal secrets in the client. Only `VITE_PAYPAL_CLIENT_ID` (public) belongs in `.env`.
9. **Accessibility:** every icon-only button needs `aria-label`. Respect `reduceMotion`.
10. Keep `TASKS.md` and `CHANGELOG.md` updated when you complete work.

## Where things live

See `docs/ARCHITECTURE.md`. Entry point: `src/App.tsx` → `Stage` → `AppShell` → views.

## Agent roles (suggested)

| Agent | Scope | Done when |
| --- | --- | --- |
| **UI agent** | `components/`, `views/`, tokens | Renders correctly in web/tablet/mobile × light/dark |
| **Data agent** | `data/`, `types.ts`, `lib/filter.ts` | Type-checks; catalogue stays deterministic |
| **Commerce agent** | `components/checkout/`, store orders | Sandbox payment completes; no secrets in client |
| **DevOps agent** | `.github/`, `scripts/gs.mjs` | CI green on Node 20 and 22 |
| **Docs agent** | `*.md`, `docs/` | Docs match the code; links resolve |
