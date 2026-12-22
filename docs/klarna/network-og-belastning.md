# Klarna Network og belastning ved PAID i Shopify

## Valg av knapp

Bruk [Web SDK v2 for Express Checkout](https://docs.klarna.com/acquirer/klarna-network/express-checkout/web-integration/) i nettlesere på mobil og desktop. `networkButton.ts` bruker `Payment.button()` med `DEVICE_BEST`. [Mobilpakkene](https://docs.klarna.com/acquirer/klarna-network/payment-presentation/mobile-buttons/) forutsetter en app som inkluderer biblioteket.

- Bruk [Klarnas innstillinger](https://docs.klarna.com/acquirer/klarna-network/express-checkout/button-styling/) for tema og avrunding. Produktsiden bruker `light` på mørk bakgrunn og `pill`. `outlined` har ramme. `default`, `rect` og `pill` er ulike former.
- Sett bredde 100 % og høyde 48 px på `klarna-payment-button`. La Klarna tegne hele knappen, inkludert «Betal med» og logo. Unngå klipping, egne tekster og inngrep i SDK-ens interne elementer.
- Tilpass «Legg i handlekurven» til SDK-knappen. Kontroller bredde, høyde, pilleform, tekst uten skygge og skriftstørrelse/vekt på mobil og desktop. Ved lokal måling hadde v2-teksten 16 px og vekt 400.
- Med Network deaktivert bruker Express Checkout fortsatt `Klarna.Payments.Buttons` fra KP v1. Innlogging og meldinger følger egne integrasjoner. Endring av Express oppgraderer ikke disse.

## Aktivering i produksjon

Endringene er lokale. Fortsett manuell oppfølging frem til aktivering og verifisering.

1. Bekreft at Utekos har direkte Klarna Network for Express Checkout, med riktig produksjonsklient, domene, API-nøkkel og signeringsnøkkel for samme konto. Kontroller at hele ordren er klar for levering når Shopify setter `PAID`. [Klarna beskriver full belastning](https://docs.klarna.com/acquirer/klarna-network/after-payments/manage-payment-transactions/capture-a-payment-transaction/) for ordrer der alle varer er klare for levering.
2. Kjør backendmigreringen `supabase/migrations/20261221010000_klarna_fulfillment.sql` i riktig database. Kontroller backendens tilgang til begge tabellene i `ops` og til Shopify Admin. Nettleseren skal aldri ha tilgang til betalingsloggen.
3. Konfigurer backend med `KLARNA_NETWORK_API_KEY` uten Basic-prefiks, `KLARNA_NETWORK_SIGNING_KEY`, `KLARNA_NETWORK_SIGNING_KEY_ID` og `CRON_SECRET`. Behold eksisterende legitimasjon for eldre direkte Klarna Payments-ordrer.
4. Registrer [signert webhook](https://docs.klarna.com/acquirer/klarna-network/setup-your-integration/connection-configuration/setup-your-webhooks/) for `payment.request.state-change.completed` til `https://backend.utekos.no/api/webhooks/klarna`. Aktiver `KLARNA_NETWORK_ENABLED=true` på backend først. Verifiser mottak, riktig avsenderkonto og at den beskyttede jobben `/api/cron/klarna-payments` kjører hvert minutt.
5. Aktiver `KLARNA_CAPTURE_ON_PAID=true` på backend når automatisk belastning er ønsket for nye direkte Express-ordrer. Dette inkluderer nye KP v1-ordrer. Aktiver deretter `KLARNA_NETWORK_ENABLED=true` i nettbutikken og verifiser det faktiske kjøpsforløpet. Direkte betalingskall er begrenset til produksjon. Lokale tester bruker simulerte leverandørsvar.
6. For å stanse ny automatisk belastning, slå av `KLARNA_CAPTURE_ON_PAID` på backend. Kontroller pågående forsøk og avstem åpne ordrer før ny aktivering. Ordrer som allerede var satt opp for automatikk, kan da bli behandlet videre. For å stanse nye Network-kjøp, slå av Network i nettbutikken først og la backend følge opp uavsluttede betalinger.

## Hvordan belastning skjer

Nettbutikken verifiserer handlekurv og beløp. Backend oppretter betalingsforespørselen. En signert webhook vekker jobben, og samme status kan sjekkes ved retur fra Klarna. Backend henter betalingsforespørselen fra Klarna før autorisasjon med `capture: LATER`. En fullført forespørsel eller Shopify-ordre alene dokumenterer ingen belastning.

Jobben leser [Shopifys betalingsstatus](https://shopify.dev/docs/api/admin-graphql/latest/enums/OrderDisplayFinancialStatus) fra Admin API. Bare `displayFinancialStatus = PAID` utløser automatisk belastning. Jobben sjekker nye autorisasjoner ved neste kjøring og venter fem minutter mellom etterfølgende kontroller. Den trenger ingen hendelse fra transportøren.

Utekos fullfører ordreutkastet med `paymentPending: false`. Shopify kan dermed vise `PAID` allerede ved bestilling, før pakking og utsendelse. Statusen dokumenterer verken leveringsklar vare eller gjennomført belastning hos Klarna. Jobben kontrollerer alltid Klarna-saldo og tidligere belastninger før et trekk.

- Uten registrerte forsendelser belastes hele den verifiserte ordren. Shopify-ordre-ID brukes som referanse. En senere oppdeling i pakker utløser ingen nye trekk.
- Ved registrerte forsendelser behandles varelinjene i hver forsendelse med status `SUCCESS` separat. Sporingsinformasjon sendes når den er tilgjengelig. Hvis ingen forsendelse har status `SUCCESS`, venter jobben.
- [Network](https://docs.klarna.com/acquirer/klarna-network/after-payments/manage-payment-transactions/capture-a-payment-transaction/) bruker `POST /v2/payment/transactions/{payment_transaction_id}/capture`. For ikke-garanterte betalinger må status være `FUNDED`. Ved delsending beholdes restbeløpet med `KEEP`, ved siste sending brukes `RELEASE`.
- [Klarna Payments](https://docs.klarna.com/acquirer/klarna/after-payments/order-management/manage-orders-with-the-api/capture-and-track-orders/) bruker `klarna_order_id` og Order Management. Historiske ordrer importeres ikke. Ordrer opprettet mens automatikk var av, tas ikke inn ved aktivering. Shopify-administrerte betalinger er utenfor denne jobben.
- Bare fysiske varelinjer med verifiserbar pris og mengde i NOK støttes. Endring, refusjon, kansellering, ukjent belastning eller avvikende beløp stopper belastning. Ingen automatisk tilbakebetaling eller frigivelse ved kansellering.
- Kontroller HTTP 503 fra jobben, loggene `klarna_payment_reconcile` og `klarna_manual_capture_required`, samt tilstand `review` eller uavklarte forsøk i `ops.klarna_express_payments`. Ved usikkert utfall, sammenlign transaksjonen, belastnings-ID-er, forsendelser og lagret forsøk med Klarna før manuell behandling. Unngå et nytt trekk med ny idempotensnøkkel.
