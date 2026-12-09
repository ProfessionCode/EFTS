# Front-office architecture and routes

## Purpose and constraints

Implement a maintainable, accessible, multilingual front-office site matching the approved Figma design. Keep the React application focused on rendering and interaction; put trusted validation, CAPTCHA verification, and integrations behind a same-origin Backend For Frontend (BFF).

The current app is a React 19 + TypeScript + Vite project with Paraglide; Bootstrap remains declared but the current page uses custom responsive CSS. The first frontend step now renders the landing page sections, an accessible responsive navigation, and the locale selector. The navigation uses homepage anchors rather than separate client-side routes. There is no API service layer or BFF; the repository's `EFTS.WEB` solution references the frontend project only.

The visible Figma prototype shows a white desktop header, black navigation, a yellow rounded contact action, and a blue-tinted photo hero with large white French headline text and a quote CTA. The current implementation approximates that hero with a locally drawn CSS illustration because no approved hero photograph is present in the repository. Treat colors, typography, image crops, content below the hero, and mobile behavior as provisional until design inspection confirms them. Homepage copy beyond the visible hero is provisional.

## High-level boundaries

```text
Browser
  React single-page sections and feature components
    localized content and presentation state
    same-origin API service
       |
       | HTTPS, JSON
       v
ASP.NET Core BFF (proposed; not present in the repository)
  request validation, rate limiting, CAPTCHA verification
  content/contact use cases and provider adapters
       |
       +--> content source or services
       +--> mail provider
       +--> CAPTCHA provider (server-to-server verification)
```

The browser must not call email or CAPTCHA verification APIs directly, and must never receive server secrets. Initially keep static public copy in localized message/content files unless a CMS or dynamic content requirement is confirmed. Do not create content endpoints just to wrap static frontend data.

## Proposed route map

For the first platform step, use same-page anchor navigation. Do not add a router until separate pages are approved and needed.

| Route | Responsibility |
| --- | --- |
| `#home` | Landing page hero |
| `#services` | Services overview section |
| `#products` | Products overview section |
| `#blog` | Blog preview section |
| `#about` | About section |
| `#contact` | Contact availability notice |

The hero CTA scrolls to `#contact`. The top-page notice and contact section explicitly state that the form is not ready and that the preview does not accept or send inquiries. No form, submission handler, CAPTCHA, or API call is included until the BFF is implemented. Anchor navigation does not represent separate pages, so `aria-current` page state and SPA fallback routing are not needed in this step.

The existing Paraglide strategy uses cookie and base-locale detection. Keep that strategy until localized URL requirements are agreed. If locale-prefixed URLs are later adopted, define redirects, canonical URLs, and locale fallback behavior explicitly.

### Proposed BFF API

Only add endpoints needed by confirmed requirements:

| Method and path | Purpose |
| --- | --- |
| `POST /api/v1/contact` | Validate a public inquiry, verify CAPTCHA, and queue/send it |
| `GET /api/v1/services` | Optional, only if service content is API-managed |
| `GET /api/v1/products` | Optional, only if product content is API-managed |
| `GET /api/v1/articles` | Optional article listing |
| `GET /api/v1/articles/{slug}` | Optional article detail |

For contact submission, return `202 Accepted` when accepted for asynchronous delivery. Use `application/problem+json` for request-level errors and a stable field-error shape for validation. Never include provider responses, credentials, internal stack traces, or private mail configuration in the response.

## Frontend organization

```text
src/
  app/                 # App shell, route table, error boundary
  components/          # App composition only
  features/
    home/              # Page sections and localized page view model
    services/
    products/
    blog/
    contact/           # Form, model, hook, service
  services/            # Shared fetch client and API error model
  styles/              # Tokens, global styles, responsive rules
  paraglide/           # Generated; do not edit
packages/
  efts-ui/             # Proposed internal, branded shared component package
```

Keep the shared UI package small and presentation-only. Good candidates are `Button`, `Container`, `SectionHeading`, `FormField`, `InlineAlert`, and `LoadingIndicator`. Keep the site's `SiteHeader`, hero, article cards, and page sections in the application unless another app needs the same composition.

### Model, viewmodel, hook, and service responsibilities

- **Models/DTOs:** define contact form values separately from the API request DTO; type route parameters and article/service content.
- **Viewmodels:** use plain typed data and pure mapping functions to transform localized content into presentational props. Avoid duplicating React state in a class layer.
- **Hooks:** `useContactForm` coordinates validation, submission, pending/success/error states, and reset behavior. It should delegate I/O to a service.
- **Services:** `apiClient` owns same-origin request details and explicit response parsing. `contactService` exposes a typed operation and does not render UI.
- **Components:** receive typed props, render semantic markup, and communicate user actions through callbacks. Keep provider-specific behavior and network calls out of generic UI components.

## Contact feature contract

Initial form fields should be confirmed with the business and privacy owner. A reasonable starting point is name, email, optional phone, subject, message, privacy acknowledgment, and CAPTCHA token.

```ts
export interface ContactFormValues {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  privacyAccepted: boolean;
}

export interface CreateContactRequest extends ContactFormValues {
  captchaToken: string;
}

export interface CreateContactResponse {
  requestId: string;
}
```

Client validation improves usability; it does not establish trust. The BFF must independently validate field lengths, email format, consent, request size, and CAPTCHA result before processing.

## Proposed shared package

Create an internal package such as `packages/efts-ui` only after agreeing on monorepo package management. It should export documented components and design tokens, use React as a peer dependency, and have isolated component tests. Keep app-specific labels and translated content outside the library. Do not publish it publicly unless explicitly required.

The repository currently has no npm workspace configuration and the `packages` directory has no tracked package project. Introducing a workspace requires a deliberate root package manifest and lockfile plan; do not hand-edit generated lockfile data.
