# Project memory

## Product intent & audience

- "gsskills" hosts the **GS Academy learning platform** (React + Vite project, originally delivered as `responsive-course-platform-development.zip`).
- Features: course catalogue, search, course sharing, auth, PayPal sandbox checkout, certificate generation.
- Audience: learners on an e-learning platform; repo also serves as a setup-instructions hub (README with Windows `build.cmd` script + Git Bash manual steps).

## Brand personality & voice

- Branded as "GS Academy" in-app; educational, course-focused product.

## Visual design & UX direction

- Built with Tailwind CSS; responsive layout is an explicit design goal (project name: responsive-course-platform).

## Decisions, constraints & rationale

- Stack: React + Vite + TypeScript + Tailwind + npm.
- Archive contents moved to workspace root; zip removed after extraction so `package.json` resolves at root (fixes prior ENOENT errors).
- Production build passes (~898 kB single-file bundle); type-check passes with no errors.
- README formatting cleaned up (broken `[url](url)` markdown links fixed).
- PayPal is wired in sandbox mode only.

## Open questions & assumptions

- No `.bolt/prompt` present; no explicit global user instructions beyond the README content.
- "npm run devamd backemd a;sp" in the original README appears to be a typo/garbage text; assumed intended command is `npm run dev` (dev mode) — backend setup not yet documented.
- Backend/auth/PayPal live environment details unknown; checkout is sandbox-only so far.