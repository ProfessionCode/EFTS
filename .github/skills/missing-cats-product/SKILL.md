---
name: missing-cats-product
description: Implement or review the EFTS Missing Cats Blazor product within its approved functional, privacy, security, and accessibility boundaries.
---

# EFTS Missing Cats product skill

Use this skill only for work on the Drummondville missing-cats demo and proposed product, its API, tests, infrastructure, or deployment. It is not guidance for the existing React landing page.

## Required context

Read `documentation/missing-cats/technical-design.md`, applicable `.github/instructions/` files, and the affected source/tests. Inspect the worktree before editing and preserve unrelated changes.

## Constraints

- Treat the architecture as a proposal until implementation choices are approved. The local demo uses fictional in-memory data and is not the production product.
- Keep public access anonymous; do not collect reporter name, email, phone, account password, precise location, or payment details.
- Implement the 14 limit as atomic server-side leases, not shared credentials or in-process counters. Enforce 15-minute expiry and 30-minute cooldown using a random opaque first-party identifier; do not claim it proves human identity.
- Use IP only for short-lived supplemental rate limiting where approved. Never use IP, geolocation, or browser fingerprinting as a persistent unique identity.
- Restrict the staff board and privileged operations to named Entra SSO accounts with server-side role authorization and MFA.
- CAPTCHA must be verified by the server. Never put CAPTCHA secrets or other server credentials in Blazor assets, source control, or `VITE_*` settings.
- A notice reference is public. Closing a notice requires separate secret proof or staff review.
- No image uploads, free-form public comments, payments, or additional municipalities unless explicitly approved. Treat sightings as unverified and moderate reported abuse.
- Keep logs free of IP addresses, cookies/identifiers, closure secrets, CAPTCHA tokens, and user-authored notice text.
- Preserve keyboard and screen-reader access, visible focus, WCAG 2.2 AA intent, and the approved French/English content.

## Workflow

1. Identify the relevant user-facing flow, API boundary, data fields, authorization policy, and failure states before editing.
2. Confirm unclear product, privacy, identity, retention, or moderation decisions with the user; do not make them implicitly.
3. Implement the smallest typed change using established project patterns. Keep validation authoritative on the server and make state transitions explicit.
4. Add focused tests for the changed behavior, including denial/error paths and relevant concurrency or abuse cases.
5. Run the narrow tests, then applicable build, lint, and type checks. Report only commands actually run and their results.
6. Summarize changed files, assumptions, remaining approvals, and deployment limitations.

## Acceptance checklist

- [ ] No unrelated app or generated-file changes.
- [ ] Authorization, lease, validation, and CAPTCHA checks are server-side.
- [ ] Failure behavior is explicit; no fail-open or success-shaped fallback.
- [ ] Privacy-safe telemetry and accessible UI states are preserved.
- [ ] Tests and relevant verification commands have actual results.
- [ ] Unapproved requirements and infrastructure assumptions are called out.
