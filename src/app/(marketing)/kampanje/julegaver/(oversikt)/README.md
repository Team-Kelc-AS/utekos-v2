
## CSS and component architecture

- Use Tailwind CSS v4 as the primary styling system.
- Reuse the existing global design tokens and font configuration.
- Scope campaign-specific CSS and custom properties to the landing page.
- Use CSS Modules only when they provide a meaningful architectural or styling benefit.
- Prefer native CSS variables over `@apply`.
- Avoid unnecessary global selectors, duplicated stylesheets and runtime CSS-in-JS.
- Prefer semantic HTML for static presentation and native browser functionality.
- Use shadcn and Base UI selectively for interaction patterns where they provide measurable functional or accessibility benefits.
- Inspect transitive client dependencies before adding components to the static presentation layer.
- Do not introduce a Client Component solely for visual styling.
- Validate CSS size, unused CSS, client JavaScript, accessibility and Core Web Vitals using production builds.
- Preserve the route's static rendering contract.

## Klarna Express Checkout

Julegavesiden bruker Klarna Payments med ett-trinns Express Checkout. Etter størrelsesvalget leser `/api/klarna/quote` pris, lagerstatus og eksisterende handlekurv. Klarnas knapp starter autorisasjonen i selve klikket. Shopify bekrefter varelinjer og total, og ordreendepunktet kontrollerer handlekurven på nytt før det videresender autorisasjonstokenet og leveringsadressen.

Klient-ID og domenet som viser knappen, må høre til samme miljø i Klarna Partner Portal. Produksjonens ordrebro krever Vercel OIDC.

- [Forutsetninger og tillatte domener hos Klarna](https://docs.klarna.com/acquirer/klarna/express-checkout/integration-prerequisites/)
- [Komplett integrasjonsguide for ett-trinns Express Checkout](https://docs.klarna.com/acquirer/klarna/express-checkout/integrate-express-checkout/integrate-one-step-express-checkout/)
- [Opprett ordre etter autorisasjon](https://docs.klarna.com/acquirer/klarna/web-payments/integrate-with-klarna-payments/integrate-via-sdk/step-3-create-an-order/)
