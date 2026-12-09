# Security, accessibility, and testing standards

## Security

### Contact submission and CAPTCHA

- CAPTCHA is defense in depth, not the sole anti-abuse control. Add BFF rate limits, payload limits, duplicate-submit protection, and an optional honeypot based on threat and privacy review.
- Use a provider-neutral backend interface such as `ICaptchaVerifier`; keep provider secrets in server-side secret storage.
- Verify CAPTCHA tokens server-to-server. Check provider success and relevant action/hostname/time constraints where supported. Reject missing, expired, reused, or invalid tokens.
- Do not log message contents, CAPTCHA tokens, full provider responses, or unnecessary personal data. Define access, retention, and deletion policy before production.
- Use HTTPS, request timeouts, bounded retries where safe, and explicit error mapping. Do not return stack traces or provider diagnostics to the browser.
- Restrict cross-origin access. For anonymous public submissions, enforce expected origins and rate limits; if cookie-authenticated operations are added, apply the project's CSRF protection as well. CORS is not an authorization control.

### General frontend/backend safeguards

- Treat all browser data and query/path values as untrusted. Validate and normalize on the server and encode content on output.
- Never put secrets in `VITE_*` variables, source files, generated assets, browser storage, or logs. Client-side environment values are public.
- Use allowlisted destinations for outbound redirects and links. Avoid raw HTML rendering; if rich content is required, define a reviewed sanitization pipeline.
- Set appropriate security headers at the host/BFF (including CSP after asset and CAPTCHA requirements are known), `Referrer-Policy`, and MIME/content-type protections.
- Pin and review dependencies through the package manager lockfile. Do not add a dependency for functionality already provided by the project without a clear need.
- Return actionable, non-sensitive errors; do not silently treat network failures as success.

## Accessibility

Target WCAG 2.2 AA and verify with manual keyboard/screen-reader checks in addition to automated tooling.

- Use landmarks, a skip link, a logical heading hierarchy, descriptive link text, and visible focus.
- Make the mobile navigation keyboard-operable, expose its expanded state, and associate it with the controlled menu.
- Provide labels, instructions, and programmatically associated errors for every form field. Announce submission and validation status without stealing focus.
- Ensure text and controls have sufficient contrast; do not encode state by color alone. Verify focus visibility and target sizing.
- Respect reduced-motion preferences and avoid interaction that requires hover or pointer precision.
- Set the document language and direction from the current locale. Use localized names for language choices and translate validation, success, and error messages.
- Give meaningful images appropriate alternative text; use empty alternative text for purely decorative backgrounds.
- Confirm CAPTCHA's keyboard and screen-reader experience and provide an accessible alternative if the selected provider requires one.

## Testing

The React app already declares Vitest, jsdom, and React Testing Library, and has test/build/typecheck/lint scripts. Preserve and use these scripts. In the first frontend-only step the contact form is intentionally absent; the top-page notice and contact section say it is unavailable, and the interface does not collect or transmit contact data.

Recommended layers:

1. **Component tests:** verify visible semantics, interactions, accessible names, error states, and loading/disabled behavior.
2. **Feature tests:** exercise contact validation, CAPTCHA-token acquisition state, submission, field errors, server errors, success, and prevention of accidental duplicate submission.
3. **Service tests:** mock `fetch`; test success, validation response, non-JSON/unexpected response, network error, and abort/timeout behavior.
4. **Route tests:** verify each route, unknown route, `/contacts` compatibility redirect, locale behavior, and meaningful page landmarks.
5. **BFF unit/integration tests:** test invalid payloads, limits, rate limiting, CAPTCHA verification failures, mail-provider failure, and accepted submission using fakes.
6. **Browser tests:** add end-to-end coverage when a browser-test runner and CI environment are agreed. Exercise keyboard-only contact submission and responsive menu behavior.

Tests should assert user-observable behavior rather than component internals. Never use live CAPTCHA, email, or production endpoints in automated tests. Keep secrets and personal data out of fixtures and snapshots.

## Quality gates

For frontend changes, run the smallest relevant test during development, then the app's typecheck, lint, test, and production build before merging. For documentation-only changes, no app build is needed. Add accessibility checks to CI when the runner is selected; do not treat an automated score as proof of conformance.
