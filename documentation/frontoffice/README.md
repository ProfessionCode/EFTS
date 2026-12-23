# EFTS front-office documentation

This documentation captures the architecture and engineering standards for the React front office. It distinguishes implemented anchor navigation from proposed BFF/API and shared-package work.

## Documents

- [Architecture and routes](./architecture.md)
- [Missing-cats product technical design](../missing-cats/README.md) (proposed Blazor product for Drummondville)
- [Full-stack .NET/React onboarding (French, including Docker, Kubernetes, and Azure fundamentals)](./onboarding-dotnet-react.md)
- [Security, accessibility, and testing](./quality-security-accessibility.md)
- [AI guardrails](./ai-guardrails.md)
- [Reusable skills and project template](./skills-and-template.md)

## Current repository baseline

- `apps/frontoffice_lp.web.react` is a React 19, TypeScript, Vite application using Paraglide. Bootstrap remains declared but the landing page currently uses custom responsive CSS.
- English, French, and Spanish message source files are under `apps/frontoffice_lp.web.react/messages/`. Files under `src/paraglide/` are generated; edit the message sources and let the plugin regenerate output.
- Vitest, jsdom, and React Testing Library are already configured in the app. Use its existing `test`, `build`, `typecheck`, and `lint` scripts.
- The app has a responsive navbar, language selector, homepage sections, and anchor navigation. It has no client-side page router or BFF/API yet.
- `solutions/EFTS.WEB/EFTS.WEB.slnx` currently references the React `.esproj` only. The other solution files do not yet contain application projects. No BFF implementation is present.
- The Figma prototype was accessible for a desktop header/hero review, but its full component specifications and responsive states still need confirmation.
