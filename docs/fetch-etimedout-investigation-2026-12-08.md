# `fetch failed` / `ETIMEDOUT` fra `internalConnectMultiple` (8. desember 2026)

## Symptom

Sider svarte periodevis med HTTP 500 på preview og produksjon. Feilen i
Vercel-loggene var alltid `TypeError: fetch failed` med digest `3227098399` og
årsaken `AggregateError [ETIMEDOUT]` fra `internalConnectMultiple` (Node 24,
region `arn1`). Første registrering: 17. november 2026. Berørte ruter i
perioden: `/handlehjelp/storrelsesguide`, `/kampanje/julegaver`, `/` og
`/produkter/utekos-techdown`.

## Hvilke verter

Vercels feilgrupper (`get_runtime_errors`, 7 dager) viser adressene i
`AggregateError.errors`:

| Mål | Adresse | Første forsøk | Andre forsøk |
| --- | --- | --- | --- |
| Storefront API (`SHOPIFY_STORE_DOMAIN`) | `23.227.38.74` / `2620:127:f00f:e::` | `ETIMEDOUT` (IPv4) | `ENETUNREACH` (IPv6) |
| `kasse.utekos.no` (gavekort) | `23.227.38.65` / `2620:127:f00f:5::` | `ETIMEDOUT` (IPv4) | `ENETUNREACH` (IPv6) |

Begge er Shopify. Feilen kom typisk under ett sekund etter at forespørselen
startet, og alle Shopify-kall i samme forespørsel feilet samtidig.

## Rotårsak 1: Happy Eyeballs-timeren i Node

Server-`fetch` (undici i Node) setter ikke `autoSelectFamily`, så `net`-
standardene gjelder: Happy Eyeballs er på, med 250 ms per adresse. Vercel-
funksjonene har ingen IPv6-rute. Når IPv4-forsøket ikke er lest ferdig innen
250 ms, avbryter Node det, IPv6-forsøket feiler straks med `ENETUNREACH`, og
hele tilkoblingen feiler. Stakken (`Timeout.internalConnectMultipleTimeout` →
`internalConnectMultiple` → `internalConnectMultiple`) viser nettopp dette.

250 ms nås lett uten at Shopify er tregt: hvis hendelsesløkken er opptatt med
synkron rendering eller kaldstart etter at SYN er sendt, kjører timerfasen før
den ferdige tilkoblingen blir lest. Lokalt gjenskapt med Node 24.17: en 600 ms
blokkering etter `connectionAttempt`, og IPv6 sperret som på Vercel, gir
identisk feil (`ETIMEDOUT 23.227.38.65` + IPv6-feil) tre av tre ganger, mens
samme kall lykkes når timeren heves eller Happy Eyeballs slås av. Pakketap på
SYN (Linux venter 1 s før nytt forsøk) gir samme utfall.

**Tiltak:** `src/instrumentation.ts` kaller ved oppstart (kun Node-runtime)
`dns.setDefaultResultOrder("ipv4first")` og
`net.setDefaultAutoSelectFamily(false)`. Tilkoblingen går da bare mot IPv4 og
styres av undicis egen tilkoblingstimeout (10 s), som slipper ventende I/O til
før den melder timeout. IPv6 har uansett ingen rute i funksjonene.

## Rotårsak 2: en valgfri lagerverdi tok ned hele siden

`ComfyrobeSizeCard` i størrelsesguiden ventet på `getProduct("comfyrobe")`
uten feilhåndtering og uten `error.tsx` i ruten, så feilen boblet til roten og
ga 500. Forsiden (`StockedProducts`) og julekampanjen (gavekort/TechDown)
fanget allerede feilen og viste reserveinnhold.

**Tiltak:** kortet fanger feilen (med `unstable_rethrow` for Next-interne
signaler), logger den og viser lenken «Se Comfyrobe™» til produktsiden i
stedet for kjøpsknappen. Manglende variant i en vellykket respons kaster
fortsatt, fordi det er et datakontraktbrudd.

Lokal kontroll (`next dev`, `SHOPIFY_STORE_DOMAIN` satt til en ugyldig vert):
før endringen 500 på begge kall, etter endringen 200 med reservelenken. Med
ekte Shopify vises «Kjøp XS»/«Kjøp XL» som før.

## Gjenstående

- Andre server-komponenter som venter på Shopify uten fangst eller
  `error.tsx` vil fortsatt gi 500 hvis Shopify faktisk er nede. Tiltak 1 fjerner
  den hyppige falske timeouten, men ikke behovet for slik degradering.
- `⨯ fetch failed` i loggene betyr ikke alene HTTP 500: Next logger feil i
  `"use cache"`-fyll selv når kallstedet fanger dem.
