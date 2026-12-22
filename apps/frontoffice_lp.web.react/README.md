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

## CTA links

`EFTSRedirectButton` renders an anchor for navigation. Choose a visual variant with `variant`; the default is `solid`.

```tsx
import EFTSRedirectButton from "./components/eftsredirectbutton";

<EFTSRedirectButton href="#contact" label="Contacts" />

<EFTSRedirectButton href="#services" label="Know more" variant="split" />

<EFTSRedirectButton
  href="/blog/react-learning-path"
  variant="icon"
  ariaLabel="Read the React learning path"
/>
```

The `solid` and `split` variants use their visible `label` as the accessible name. The `icon` variant requires `ariaLabel`. Use `onClick` only when a navigation link also needs an interaction, such as closing the responsive menu. The arrow is decorative; the split treatment remains one link and one keyboard stop.

CTA links and their visual segments are capped at 112px high.
Button corners use a 16px radius. The navigation CTA matches adjacent links at 44px on desktop and 48px in the mobile menu.
