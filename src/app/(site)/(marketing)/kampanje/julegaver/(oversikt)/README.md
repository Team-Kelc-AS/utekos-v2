# Klarna Express Checkout

Julegavesiden bruker Klarna Payments med ett-trinns Express Checkout. Etter størrelsesvalget leser `/api/klarna/quote` pris, lagerstatus og eksisterende handlekurv. Klarnas knapp starter autorisasjonen i selve klikket. Shopify bekrefter varelinjer og total, og ordreendepunktet kontrollerer handlekurven på nytt før det videresender autorisasjonstokenet og leveringsadressen.

Klient-ID og domenet som viser knappen, må høre til samme miljø i Klarna Partner Portal. Produksjonens ordrebro krever Vercel OIDC.

- [Forutsetninger og tillatte domener hos Klarna](https://docs.klarna.com/acquirer/klarna/express-checkout/integration-prerequisites/)
- [Komplett integrasjonsguide for ett-trinns Express Checkout](https://docs.klarna.com/acquirer/klarna/express-checkout/integrate-express-checkout/integrate-one-step-express-checkout/)
- [Opprett ordre etter autorisasjon](https://docs.klarna.com/acquirer/klarna/web-payments/integrate-with-klarna-payments/integrate-via-sdk/step-3-create-an-order/)
