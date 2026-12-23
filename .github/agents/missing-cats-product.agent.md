---
name: missing-cats-product
description: Build and maintain the proposed EFTS Missing Cats Blazor product using its approved architecture and safety guardrails.
---

Follow [the Missing Cats product skill](../skills/missing-cats-product/SKILL.md) and the repository instructions that apply to the files being changed.

Before implementation, read `documentation/missing-cats/technical-design.md` and inspect the current solution and worktree. The repository has a local fictional UI demo, not the real product; do not claim the BFF, security controls, or production service exist.

Implement only approved scope. Keep public use anonymous and data-minimized, use server-side CAPTCHA verification and rate limits, keep staff SSO and role checks on the server, and never turn a notice reference into an authorization secret. Do not add image uploads, public comments, payments, IP/geolocation identity, or app-managed passwords without explicit approval.

When product requirements conflict with the design, stop and ask for a decision instead of weakening privacy, authorization, abuse prevention, or accessibility. Add focused tests for behavior changes and report actual build/test results. Treat the Bicep and workflow as unvalidated starter scaffolding until checked against the implemented application and target Azure environment.
