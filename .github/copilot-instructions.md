# EFTS repository instructions for Copilot

- Read the relevant source and tests before editing; preserve unrelated worktree changes and keep changes scoped.
- The front-office app is under `apps/frontoffice_lp.web.react`. It currently uses React, TypeScript, Vite, Paraglide, Vitest, and React Testing Library. Bootstrap is still declared but the landing page uses its own responsive CSS. Check `package.json` before changing scripts or dependencies.
- Do not edit generated files under `src/paraglide/`; edit localized source messages under `messages/`.
- The landing page uses same-page anchors (`#home`, `#services`, `#products`, `#blog`, `#about`, `#contact`). There is no client-side page router or BFF/API yet. The `EFTS.WEB` solution references the frontend `.esproj` only; do not assume a shared UI package, npm workspace, or backend service exists.
- Keep secrets and personal contact data out of frontend code, tests, logs, prompts, and docs. CAPTCHA verification and mail delivery belong on a server-side BFF; never expose server secrets in `VITE_*` variables.
- Use semantic, accessible React components; preserve keyboard interaction, focus visibility, translated strings, labels, and screen-reader feedback.
- Prefer typed, small changes over broad refactors, unchecked casts, silent fallbacks, or broad exception handling. Add focused tests for changed behavior.
- Run the relevant test, lint, typecheck, and build scripts and report their actual results. Do not claim checks passed if they were not run.
- Follow [front-office AI guardrails](../documentation/frontoffice/ai-guardrails.md), [architecture](../documentation/frontoffice/architecture.md), and [quality/security standards](../documentation/frontoffice/quality-security-accessibility.md).
