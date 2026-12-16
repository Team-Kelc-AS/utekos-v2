# OpenAI Ads-sporing for Utekos

## Endring 16. desember 2026

Pikselen bruker verifisert variant-ID og utelater `group_id`. [OpenAIs feltliste](https://developers.openai.com/ads/supported-events) begrenser gruppe-ID til Conversions API. Nettleseren avviser ellers hele hendelsen ved produktvisning, tillegg i kurven og kassestart.

Kunden kan velge OpenAI under annonsematching i Mine preferanser. Tilleggsvalget er av som standard. Det krever aktiv profil, tillatt markedsføring og et aktivt valg med tekstversjon `klarna-ads-v4-openai` på tidspunktet for hendelsen. Tidligere valg gir ingen ny deling. Vi bruker SHA-256 av trimmet e-post med små bokstaver og SHA-256 av stabil intern profil-ID. Den tilfeldige nettleser-ID-en brukes ikke som kunde-ID.

Nettleseren oppdaterer brukerfeltene via [Pixel init](https://developers.openai.com/ads/measurement-pixel) når godkjent profil finnes. Ved utlogging eller endring tømmes den aktive matchingen. [Conversions API](https://developers.openai.com/ads/conversions-api) kontrollerer siste valg og samsvar med hendelsens e-posthash og profil på nytt ved hvert sendeforsøk. Manglende bekreftelse utelater de to nye feltene. Mål, hendelses-ID, kjøp kun fra server og reservasjon mot personlig tilpasning er uendret. Eldre beskrivelser av ingen matching fra server nedenfor gjelder før denne endringen.

## Produksjonsoppsett 13. desember 2026

Fem hendelser bruker Conversions API via eksisterende outbox på tracking-backend. En dedikert CAPI-nøkkel er lagret som en sensitiv produksjonsvariabel. OpenAI svarte med fem aksepterte hendelser under `validate_only`. Det bekrefter format og tilgang. Faktisk mottak og attribusjon må måles separat.

Alle ni mål er lest tilbake fra Ads Manager på UtekosPixel med 30 dagers attribusjonsvindu. Nettleserpikselen bruker samme kilde, navn og hendelses-ID som serveren for `page_viewed`, `contents_viewed`, `items_added` og `checkout_started`. Bare serveren sender `order_created` etter bekreftet betaling.

Pikselen sender `custom` med `interact_with_accordion` ved åpning av en produktseksjon, `size_guide_view` fra dialog, størrelsestrekkspill eller guideside og `size_selected` ved bekreftet størrelsesendring. Størrelsestrekkspillet teller kun som guide. Tre ulike handlinger i samme 30-dagers målingsperiode på samme nettleser gir én `lead_created` i OpenAI Ads. Rekkefølge og produkt er uten betydning. Dette er Utekos' mål på interesse. Det utløser ingen kontaktforespørsel eller CRM-registrering.

## Endring 14. desember 2026: alle konverteringer, ikke bare `oppref`

OpenAIs [Conversions API-dokumentasjon](https://developers.openai.com/ads/conversions-api#send-events) anbefaler å sende alle konverteringshendelser, ikke bare de med `oppref`, slik at visningsbaserte konverteringer (view-through, ett døgns vindu) kommer med i kampanjerapporteringen. Det OpenAI-spesifikke valget «Ja, tillat» er derfor fjernet. OpenAI behandles som de øvrige annonseplattformene under samme sporingsautorisasjon (`operator_policy`).

- **Pixel:** Lastes for alle besøk på tillatte offentlige sider i produksjon, med samme unntak som før: interne besøk, kjente roboter, private stier og forhåndsvisning. En tilfeldig 30-dagers målingsreferanse (`__Host-utekos_oa_browser`) avgrenser interessehendelsen med tre handlinger per nettleser.
- **`oppref`:** Sendes uendret fra landingsadressen til `/api/observability/openai-choice` (`version: 3`) for alle målte besøk. Backend lagrer den bak en tilfeldig HttpOnly-kvittering i Redis i 30 dager og knytter den til hendelses-ID-er som før. Versjon 1 og 2 godtas fortsatt fra sider som ligger i hurtigbuffer. Backend fjerner de gamle kapslene `__Host-utekos_oa_choice` og `__Host-utekos_oa_pixel`.
- **CAPI:** Alle fem hendelser sendes når markedsføring er autorisert og hendelsen ellers er kvalifisert. `oppref` legges ved når den finnes. Hendelser uten klikk-ID sendes også. Ved kobling legges `ip_address` og `user_agent` fra den kanoniske hendelsen ved som `user`, uten hashing, slik OpenAI dokumenterer. Betalte ordre uten koblet kassestart sendes uten `oppref`.
- **Uendret:** samme `event_id` for Pixel og CAPI, `opt_out: true`, cutover, ferskhetsvindu, produksjonsgrense, unntak for interne besøk og roboter, ingen kontaktdata fra server og ingen URL-parametere i `source_url`.

**Konfigurasjon**. `NEXT_PUBLIC_OPENAI_ADS_CHOICE_ENABLED` brukes ikke lenger. Pikselen styres av `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED`, `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID` og `NEXT_PUBLIC_OPENAI_ADS_CATALOG_VARIANT_IDS` i produksjon. Backend bruker `OPENAI_ADS_CAPI_ENABLED=true`, `OPENAI_ADS_PIXEL_ID`, `OPENAI_ADS_CAPI_KEY`, `OPENAI_ADS_CAPI_CUTOVER_AT` og `OPENAI_ADS_CATALOG_VARIANT_IDS`. Ved stopp settes `OPENAI_ADS_CAPI_ENABLED` og `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED` til false, og backend og butikk bygges på nytt i den rekkefølgen.

**Intern rapport**. Kjør [openai-ads-orders.sql](./openai-ads-orders.sql) med lesetilgang til produksjon. Den teller unike betalte ordre som ble levert til OpenAI med klikk-ID (`clickReferencePresent` i kvitteringen) og viser brutto før refusjoner gruppert per Oslo-dato og valuta. API-aksept er en egen kolonne. Tallene er ikke en eksklusiv kanalfordeling. Samme kjøp kan også ha en Meta-kontakt. Unngå å summere slike rapporter. Behandle koblinger på ordrenivå som personopplysninger. Begrens tilgang og oppbevaring, og håndter sletting i ordresystemet. Kjøp uten dokumentert kontakt regnes som ukjent for denne rapporten.

**Besøk før et kjøp**. [openai-ads-visits.sql](./openai-ads-visits.sql) tar intern kjøpshendelses-ID som parameter. Bruk bare ved gyldig grunnlag og relevant måleformål. Spørringen grupperer kvalifiserte hendelser i samme nettleser innenfor de siste 30 dagene før rapporttidspunktet. Et opphold på minst 30 minutter skiller besøk. Tidene viser første og siste målte aktivitet, ikke eksakt ankomst eller avreise. Flere klikk eller samtykkeperioder kan være med. Resultatet beviser ikke personidentitet eller at et nytt besøk startet fra en annonse.

## Historisk implementasjonsnotat 12. desember

Resten av dokumentet beskriver det tidligere lokale forslaget. Produksjonsoppsettet ovenfor erstatter disse aktiveringsinstruksene.

Status 12. desember 2026. Implementasjonen ligger i lokale arbeidstrær på `codex/openai-ads-tracking`. Storefront bygger på `8d92fd8` og tracking-backend på `7223215`. OpenAI Pixel og CAPI er avslått som standard. Det gjenstår en verifiserbar samtykkekjede til Shopify-kjøpet og bekreftelse hos OpenAI før produksjonsaktivering.

## Hendelser og datavei

| Kanonisk hendelse | OpenAI | Levering |
|---|---|---|
| `page_view` | `page_viewed` | Measurement Pixel på tillatte offentlige butikksider |
| `view_item` | `contents_viewed` | Measurement Pixel |
| `add_to_cart` | `items_added` | Measurement Pixel etter bekreftet handlekurvendring |
| `begin_checkout` | `checkout_started` | Measurement Pixel fra eksisterende kasseflyt |
| `purchase` | `order_created` | CAPI-adapter for eksisterende kanonisk betalt Shopify-ordre |
| `generate_lead` | `lead_created` | Kartlagt i katalogen. Krever valg av egnet leadflate før sending |

Storefront projiserer den eksisterende kanoniske hendelsen i den delte nettleseravsenderen. Med eksplisitt markedsføringssamtykke får den offisielle SDK-en lese `oppref` i landingsadressen og håndtere `__oppref` og `__obref`. Dokumentert levetid er henholdsvis 30 og 365 dager, med mulige kortere grenser i nettleseren. OpenAI-ID-en fjernes fra de delte rapportør- og sidevisningsadressene. Andre queryverdier, inkludert Meta-klikk-ID, beholder sin koding. SDK-en får en minimal hendelsesprojeksjon uten e-post, telefon, kundenavn, ordre-ID eller kundedata fra Utekos.

Kjøpsadapteren er registrert hos eksisterende provider-outbox og bruker Shopify-hendelsens deterministiske ID og tidspunkt. Den sender eventuelt `oppref` på hendelsen og `obref` under `user` uten transformasjon. Disse referansene må komme fra en autoritativ oppslagstjeneste. Resolve-funksjonen er lukket inntil den finnes, og planleggeren klassifiserer kvalifiserte post-cutover-kandidater som `skipped_unqualified` med en eksplisitt årsak. Et eventuelt API-svar klassifiseres som `accepted_unverified`. Matching og attribusjon bekreftes i Ads Manager.

Kjøpsverdien er Shopify-ordrens bruttototal i transaksjonsvaluta, inkludert relevante rabatter, avgift og frakt. Vareprisen er den kanoniske rabattjusterte bruttoprisen per enhet når denne finnes. Kjøp bruker ISO 4217s antall desimaler. Nettleseren sender beløp i NOK og utelater pengefeltene for andre valutaer. NOK 1 990,00 blir `199000`. Produkt-ID sendes bare for Shopify-varianter som konfigurasjonen har bekreftet i den innleste OpenAI-feeden. Ads Manager viste 8 innleste og klare produkter. `item_id` og `offer_id` var variant-ID, mens OpenAI også har en egen `product_id`.

## Samtykke, drift og personvern

- Lokale syntetiske hendelser bruker `granted` med `operator_policy` på samme måte som butikkoden. Testene simulerer deretter både eksplisitt markedsføringssamtykke og tilbaketrekking.
- Pikselen krever Cookiebot `hasResponse`, `consent.method === 'explicit'` og markedsføring gitt. Den laster først ved en kvalifisert hendelse, fjerner ventende hendelser ved tilbaketrekking og ber den lastede SDK-en fjerne annonseidentifikatorene. Tilbaketrekking kan ikke stoppe et nettverkskall som allerede har begynt.
- Produksjonsporten avviser Preview og lokal kjøring, intern trafikk, kjente crawlere og private ruter. Pikselen er avgrenset til forsiden og godkjente offentlige butikkflater. SDK-ens manuelle brukeridentifikatorer er utelatt. Ads Manager viste Automatic Advanced Matching som aktivert. Den lokale kodeporten forutsetter at innstillingen er slått av og bekreftet før oppstart.
- CAPI validerer nyttelast, tidspunkt og cutover på hvert forsøk. Grenser er sju dagers alder og ti minutters toleranse fremover. Nettverksfeil, 408, 429 og 5xx følger outboxens begrensede backoff. Øvrige HTTP-feil går til terminal behandling. Responsinnhold droppes. Kun HTTP-status, klassifisering og boolske dekningsfelt projiseres fra leverandøren.
- RLS og unik nøkkel `(provider, idempotency_key)` er verifisert via metadata i produksjon. Produksjon har checkout-snapshot, samtykkesnapshots og outbox. Preview svarte for ledger og outbox, mens checkout- og samtykketabellene manglet i metadataresultatet. Den eksisterende checkout-broen gir i dag ingen OpenAI-verifisert kobling mellom betalt ordre, opprinnelig samtykke og siste samtykkebeslutning. Ingen migrasjon ble lagt til eller kjørt. Ingen kundeopplysninger ble lest fra databasen.
- Fullfør checkout-broen ved å knytte referansen og samtykketidspunktet til et eksisterende checkout-snapshot via en betrodd serversti, og kontrollere siste relevante samtykke ved planlegging og hvert køforsøk. Bruk de eksisterende utløps- og personvernrutinene. Kjør grant, deny, revoke, expiry og webhook/reconciliation ende til ende mot et isolert checkout-miljø før sending.

## Konfigurasjon

| Miljø | Praksis |
|---|---|
| Development | Flaggenes standard er av. Bruk syntetisk SDK og transport for tester |
| Preview | Flaggenes standard er av. Verifiser checkout-skjema og bruk godkjent, isolert testkilde eller dokumentert validering etter tilgang |
| Production | Bruk den eksisterende kilden `UtekosPixel` med ID `X9JydoX5jQ9Y7Jq3kMundG` i Kelc As (NOK). Aktiver etter portene nedenfor |

Butikkfront `utekos-headless` i Vercel.

```dotenv
NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED=false
NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID=
NEXT_PUBLIC_OPENAI_ADS_AUTOMATIC_MATCHING_DISABLED=false
NEXT_PUBLIC_OPENAI_ADS_CATALOG_VARIANT_IDS=
```

Backend `utekos-backend` i Vercel. Se også `.env.openai-ads.example` i backend.

```dotenv
OPENAI_ADS_CAPI_ENABLED=false
OPENAI_ADS_PIXEL_ID=
OPENAI_ADS_CAPI_KEY=
OPENAI_ADS_CAPI_CUTOVER_AT=
OPENAI_ADS_CATALOG_VARIANT_IDS=
```

CAPI bruker en egen Conversions API-nøkkel fra **Ads Manager → Conversions → UtekosPixel**. Vercel viste ingen OpenAI Ads-variabler i den tilgjengelige metadatalisten. Enkelte produksjonsverdier var skjult. Nøkkelens eksistens og funksjon er uverifisert. Opprett eller gjenbruk nøkkelen i Ads Manager etter autorisasjon, og lagre den som en sensitiv servervariabel. For API-partnere gjelder Ads API-endepunktet i Conversion Setup. En vanlig OpenAI Platform-nøkkel har et annet formål. Ved bruk av CSP skal den aktuelle butikkflaten tillate `https://bzrcdn.openai.com` for script og connect og `https://bzr.openai.com` for connect og img. Kjør policytest i det faktiske miljøet.

## Aktivering og tilbakeføring

1. Få eksplisitt godkjenning for miljø og endringer. Bekreft aktiv Cookiebot-policy og gjeldende samtykke i butikk og kasse. Implementer og verifiser tilbakekalling i checkout-oppslaget før kjøp. Verifiser fullstendig preview-skjema og RLS/grants mot produsentens rolle.
2. Kontroller den eksisterende Ads Manager-kilden og slå av Automatic Advanced Matching dersom personvernmodellen fortsatt er minimal. Bekreft vare-ID-er fra gjeldende innlest feed. Kontroller den dedikerte CAPI-nøkkelen med `validate_only: true` og syntetiske data før reelle hendelser.
3. Konfigurer `order_created` som primært konverteringsmål når kjøp kan observeres. `checkout_started` og `items_added` kan brukes som sekundære målehendelser etter verifisering. En oCPC-kampanje støtter én aktiv standardhendelse, og mål og hendelse låses ved opprettelse. Ads Manager viste ingen konfigurerte konverteringshendelser på inspeksjonstidspunktet.
4. Publiser backend før butikkfront. Krev nøyaktig commit, Vercel `READY` og korrekte domener før kontroll. Bekreft ordinære sidevisninger og betalt Shopify-ordre, kø-ID, tidsstempel, kvittering, synlighet og eventkvalitet. Verifiser deduplisering via samme Shopify-ID ved webhook og reconciliation. Kontroller at andre annonseplattformer fortsetter å motta forventede hendelser.
5. Ved rollback settes `OPENAI_ADS_CAPI_ENABLED=false` og `NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED=false`. Bygg og publiser butikkfronten på nytt fordi Next.js baker inn offentlige miljøvariabler. Kontroller at nye nettleserkall stopper og at eventuelle køforsøk ikke sender, mens kanonisk innsamling fortsetter.

## Verifisering

| Kontroll | Resultat |
|---|---|
| Storefront typekontroll og lint av endrede kildefiler | Bestått. 28 interne MDX-lenker verifisert |
| OpenAI Pixel i Chromium og WebKit | 4 tester bestått med syntetisk SDK, CSP, mobilvisning, navigasjon, duplikat-ID, tilbaketrekking under innlasting og miljøsperrer |
| Tracking-backend typekontroll, lint av endret logikk og genererte OpenAPI-, AsyncAPI- og manifestkontrakter | Bestått. 4 manifesttester bestått |
| Backend OpenAI-, register- og Shopify-tester | 55 bestått, inkludert syntetisk `validate_only`, pengekonvertering, autoritativ kjøps-ID, retry og tilbaketrekking |
| Brede eksisterende testpakker | Storefront har en eksisterende feil i GTM-bootstrapens provenienshash og eksisterende avvik mot det eldre vendormanifestet. Backend har fire eksisterende feil i Events-pakken og én eksisterende feil i test av køeierskap. Backend-feilene ble reprodusert mot uendret commit |
| Ytelse | SDK hentes aldri når flagg eller samtykke mangler i nettlesertestene. Storefrontens eksisterende serverimportbudsjett er overskredet med samme måling før og etter endringen (1 068 152 byte) |
| Lokale produksjonsbygg | Begge kompilerte og passerte TypeScript. Storefront stoppet ved Shopify-sidedata uten `SHOPIFY_STOREFRONT_PRIVATE_TOKEN`. Backend stoppet ved prerendering uten `STORE_DOMAIN` |
| Ekstern verifisering | Event Quality svarte `unavailable`. Leverandørvalidering, live CSP, Shopify-kasse med OpenAI-attribusjon, naturlige kjøp og faktisk Ads Manager-mottak står igjen |

## Endringsmanifest

**Storefront**

- `src/lib/tracking/openAiAdsPixel.ts`, `src/lib/tracking/TrackingRuntime.tsx` og `src/lib/analytics/sendCanonicalGTMEvent.ts` knytter pikselen til eksisterende runtime og kanonisk avsender.
- `src/lib/analytics/withoutOpenAiAdsReference.ts`, `src/lib/analytics/browserReporterContext.ts`, `src/lib/analytics/pageViewSession.ts` og `docs/tracking/contract-overrides.json` holder OpenAI-referansen ute av delte URL-er og oppdaterer berørt kontraktproveniens.
- `tests/openai-ads-pixel.test.cjs` og denne overleveringen.

**Tracking-backend**

- `.env.openai-ads.example`, `src/lib/analytics/server/openAiAdsConversions.ts` og `src/lib/analytics/server/providerAdapters/openAiAdsPurchaseProviderAdapter.ts`.
- `src/lib/analytics/eventCatalog.ts`, `src/lib/analytics/eventCatalogSignalContracts.ts` og `src/lib/canonical-control/catalogPolicySchema.ts`.
- `src/lib/analytics/server/mapCanonicalEventPersistence.ts`, `src/lib/analytics/server/planCanonicalEventDispatch.ts`, `src/lib/analytics/server/providerAdapter.ts`, `src/lib/analytics/server/providerAdapterRegistry.ts` og `src/lib/analytics/server/providerOutboxWorkerRegistry.ts`.
- `scripts/contracts/verifyUtekosEventsContracts.test.ts`, `tests/unit/lib/analytics/server/providerRegistryContract.test.ts` og `tests/unit/lib/analytics/server/openAiAdsConversions.test.ts`.
- Genererte artefakter under `contracts/asyncapi/utekos-provider-dispatch`, `contracts/events/canonical-event-manifest`, `contracts/events/utekos-event-delivery`, `contracts/openapi/utekos-events` og de tilhørende to rapportene under `contracts/reports`.

## Dokumentasjonsgrunnlag

Kilder lest 12. desember 2026.

| Krav | Kilder |
|---|---|
| Inngest, autentisering, validering, tidsvinduer og deduplisering | [Ads](https://developers.openai.com/ads/) · [Conversion Tracking](https://developers.openai.com/ads/conversion-tracking) · [Conversions API](https://developers.openai.com/ads/conversions-api) · [Ads API Authentication](https://developers.openai.com/ads/api-reference/authentication) · [Conversion Setup](https://developers.openai.com/ads/api-reference/conversion-setup) |
| SDK, cookies, samtykke, CSP og hendelsestyper | [Measurement Pixel](https://developers.openai.com/ads/measurement-pixel) · [Supported Events](https://developers.openai.com/ads/supported-events) · [Cookiebot Developer Resources](https://www.cookiebot.com/en/developer/) |
| Mål og begrensninger for optimaliserte kampanjer | [Conversion-Optimized Campaigns](https://developers.openai.com/ads/conversion-optimized-campaigns) |
| Next.js Script, Proxy, CSP og miljøvariabler | Installerte 16.5.1- og 16.5.0-guider i `node_modules/next/dist/docs` · [Script](https://nextjs.org/docs/app/api-reference/components/script) · [Proxy](https://nextjs.org/docs/app/api-reference/file-conventions/proxy) · [Environment variables](https://nextjs.org/docs/app/guides/environment-variables) · [CSP](https://nextjs.org/docs/app/guides/content-security-policy) |
| Miljøkonfigurasjon og eksisterende kø | [Vercel environments](https://vercel.com/docs/environment-variables) · [Functions](https://vercel.com/docs/functions) · [Queues](https://vercel.com/docs/queues) |
| Tilgang, RLS og schemaoppførsel | [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Securing your API](https://supabase.com/docs/guides/api/securing-your-api) · [Changelog](https://supabase.com/changelog.md) |
| Shopify checkout og ordrebevis | [Pixel Privacy](https://shopify.dev/docs/api/web-pixels-api/pixel-privacy) · [Cart attributes](https://shopify.dev/docs/api/storefront/latest/mutations/cartAttributesUpdate) · [Webhook topics](https://shopify.dev/docs/api/admin-graphql/latest/enums/WebhookSubscriptionTopic) |
| Samtykke før sporing og tilbaketrekking | [Datatilsynet](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/innledning/) · [Tilbaketrekking](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/9.-gjor-det-enkelt-a-trekke-tilbake-samtykke-og-informer-om-dette/) |
