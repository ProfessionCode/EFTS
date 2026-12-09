# EFTS Front Office

The front-office landing page is a React 19, TypeScript, Vite, and Paraglide application. It currently provides responsive same-page navigation, localized landing-page sections, a language selector, and an explicit notice that the contact form is not available.

This is a frontend-only first step. No contact data is collected or sent, no CAPTCHA is loaded, and no BFF/API is called. The hero uses a local CSS illustration because no approved hero photograph is currently included with the app.

## Run and verify

From this directory:

```sh
npm run dev
npm run test -- --run
npm run typecheck
npm run lint
npm run build
```

The Vitest configuration shares the Vite and Paraglide plugins so tests can render the same localized app as the browser.

## Localization

Edit `messages/en.json`, `messages/fr.json`, and `messages/es.json`. Paraglide output under `src/paraglide/` is generated; do not edit it directly. The locale selector uses the current cookie/base-locale strategy and reloads the page when the locale changes.

## Implementation notes

- Navbar items link to the landing page sections: `#home`, `#services`, `#products`, `#blog`, `#about`, and `#contact`.
- The contact CTA leads to an availability notice only. Do not add a mock submission or imply that a message has been received.
- Product and service copy beyond the visible Figma hero is provisional and should be confirmed before release.
- Front-office architecture and the future BFF boundary are documented in the repository's `documentation/frontoffice/` directory.
