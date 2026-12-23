---
applyTo: "**/missing-cats/**"
---

# Missing Cats product guardrails

- Follow `documentation/missing-cats/technical-design.md`; the local fictional UI demo is not evidence that the BFF, security controls, or deployment already exist.
- Keep public reporter use anonymous and data-minimized. Do not collect personal details, precise location, payments, or account passwords.
- Enforce the 14-public-session cap with atomic server-side leases (15-minute maximum, 30-minute cooldown), never shared accounts or process-local counters. Do not use IP, geolocation, or fingerprinting as a persistent user identity.
- Reserve named, individual Entra SSO accounts and server-side role policies for staff. Require MFA; do not add app-managed password change/reset.
- Treat public references as identifiers only. A closure requires a separate one-time secret or staff review.
- Verify CAPTCHA server-side, rate-limit writes, validate all inputs, and fail closed for public mutations when abuse controls are unavailable.
- Keep user image uploads, free-form comments, payment flows, and other municipalities out of scope unless approved.
- Never log raw IPs, identifiers/cookies, closure secrets, CAPTCHA tokens, or user-authored notice content.
- Maintain accessible, localized UI, and add focused tests for changed behavior. Surface unresolved product/security decisions instead of silently assuming answers.
