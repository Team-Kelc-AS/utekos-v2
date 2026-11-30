# Julegaver 2026 – «Gaven som blir med ut»

Ruten `/kampanje/julegaver` er bygget på nytt 30. november 2026. Siden har seks
kapitler: Gaven, Gavevalget, Funksjonen, Øyeblikket, Tryggheten og Kjøpet.
Koden ligger i `src/app/(marketing)/kampanje/julegaver/(oversikt)/`.
Undersiden `lokal-levering` er ikke endret, og bruker fortsatt de eldre
komponentene og `prices.ts`.

## Faktagrunnlag

Kontrollert 30.11.2026 kl. 18.54 (Oslo).

| Opplysning | Kilde |
| --- | --- |
| Priser, varianter og lagerstatus | Shopify Storefront API 2026-10, lest via `getProduct` (cacheLife `minutes`, tagger `shopify:products` og `shopify:product:<handle>`). Siden har ingen kopierte priser. |
| TechDown: 3-i-1, Luméa™, CloudWeave™, YKK® Dual V-Zip™, maskinvask | `src/lib/products/content.ts` og Shopify-beskrivelsen |
| Parkas, oppfestet og full lengde | `content.ts` (3-i-1-funksjonalitet) og `/handlehjelp/funksjonalitet` |
| TechDown, høydeveiledning | `src/lib/products/techDownSizes.ts` |
| Comfyrobe: HydroGuard™ 8 000 mm, SherpaCore™ 250 GSM, toveis YKK® | `content.ts` |
| Frakt, sending samme dag før kl. 14, leveringstid, størrelsesbytte | `/frakt-og-retur` (commit `4cbedeb`, 06.11.2026) |
| 30 dagers returfrist for kjøp 24.11.–24.12.2026 | `src/lib/commerce/returnPolicy.ts`. Påstanden skjules i nettleseren når perioden er over. |
| Anmeldelser | Judge.me per produkt (`getJudgeMePreview`). Hvert tall og sitat vises under sitt eget produkt. |

Disse påstandene er fjernet fordi de ikke har dokumentasjon for 2026:
«Bestill før 17. des – vi garanterer levering til jul», «Bytt gaver frem til
15. januar», «Betal med Vipps eller Klarna», samt merkelappene
«Bestselger», «Klassiker» og «Nyhet». Siden viser ingen julefrist og ingen
gaveinnpakning.

## Medier

Alle originaler er bevart. Filene under er avledet uten retusjering av produktet.

| Fil | Kilde | Mål | Størrelse |
| --- | --- | --- | --- |
| `2026/techdown-havdyp-full-lengde-fritt-422x1413.webp` | Tett utsnitt av `public/TechDown_6_1000x1500.webp` (publisert studiofoto, alfakanal) | 422×1413 | 69 KB |
| `2026/comfyrobe-fjellnatt-fritt-510x933.webp` | Utsnitt av `julegaver/comfy-front-u-bakgrunn-1080.png` | 510×933 | 30 KB |
| `2026/techdown-modus-parkas-1080x1920.webp` | Første bilde i `Ned.mp4` | 1080×1920 | 36 KB |
| `2026/techdown-modus-full-1080x1920.webp` | Siste bilde i `Ned.mp4` | 1080×1920 | 49 KB |
| `/videos/julegaver/techdown-ned-720.mp4` | `Ned.mp4` (parkas → full lengde, 4,8 s), H.264 CRF 24, uten lyd | 720×1280 | 252 KB |
| `/videos/julegaver/techdown-opp-720.mp4` | `Opp.mp4` (full lengde → parkas, 2,4 s) | 720×1280 | 178 KB |
| `2026/techdown-detalj-glidelas-1200x1500.webp` | Bilde fra `Video_4.mp4` (ekte 4K-opptak), 4:5-utsnitt | 1200×1500 | 32 KB |
| `2026/techdown-detalj-merke-1200x1500.webp` | Bilde fra `Video_5.mp4` (ekte 4K-opptak), 4:5-utsnitt | 1200×1500 | 43 KB |
| `2026/to-venner-techdown-nipedalen-2000x2999.webp` | `0V0A6221.jpg`, Ingvaldsen Foto (EXIF-fotograf Joran Ingvaldsen) | 2000×2999 | 325 KB |
| `2026/og-julegaver-1200x630.jpg` | Komponert av `IconWhite.svg`, Google Sans Flex og TechDown-utsnittet | 1200×630 | 47 KB |

Videokildene ligger lokalt hos eieren i `~/Desktop/Utekos/Utekos_V2/` (eksportert
29.11.2026). Ifølge produksjonsnotatet V5 viser `123.mp4`, som Opp og Ned er
klippet fra, en ekte lengdeendring med tre fysiske stopp. Ingen godkjent ramme
viser nøyaktig oppfestet modus. Tilstanden vises derfor sannferdig fra
full lengde med forklarende tekst.

Følgende er vurdert og valgt bort:

- `frontpage/techdown-jul-hero-4x5.webp` ser generert ut. Den har åpen front med oransje kant og brystlommer som ikke kan kontrolleres mot produktet.
- «Luksuriøs …» og «Vinterobservasjon» er sannsynligvis genererte bilder.
- `1.png` mangler EXIF og har ukjent opphav.
- V6-filmen («Precision in Motion», 22,5 s) mangler eiergodkjenning og har ikke vært spilt av i sanntid.
- 3D-modellen. Web-profilene for desktop og mobil har status «planned» i `techdown-assets.json`.

## Bevegelse

- Hero: produktet ankommer med bare transform (18 px løft og skala 0,985 → 1 på 620 ms), og gavelappen følger etter 520 ms. Første bilde er komplett uten JavaScript og uten bevegelse, og LCP-bildet tones aldri inn.
- Funksjonen: tre radioknapper er den eneste kilden til tilstand. CSS viser stillbildet uten JavaScript. `ModeFilm` legger til ekte overgangsfilm:
  - Start: forrige stillbilde holdes til filmen viser sitt første bilde.
  - Midt: filmen spilles i originalfart.
  - Slutt: filmen tones ut over identisk sluttbilde (180 ms).
  - Bakover: brukeren ser det andre opptaket, aldri reversert eller simulert film.
  - Avbrudd: siste valg vinner.
  - Treg media: hvis filmen ikke starter innen 700 ms, byttes stillbildet direkte.
  - Redusert bevegelse og Save-Data: ingen film, direkte bytte.
  - Forhåndslasting starter 320 px før seksjonen.
- Ingen scrollstyrt progresjon, ingen autoplay og ingen permanent `will-change`. Siden legger ikke til Motion-pakker.

## Handel og måling

- Kjøpsmodulen bruker `changeCart` fra `src/lib/cart/client.ts`, altså samme `/api/cart`, `add_to_cart`-rapportering og Pixel/CAPI-dedup. Suksess vises først når API-et har svart ok.
- Valgt modell og størrelse ligger i minnet og i `sessionStorage`. URL-en endres ikke, så klikk-ID-er og annonseparametere forblir uendret.
- Måling bruker de eksisterende attributtene:
  - `data-tracking-route` på `main`.
  - `data-tracking-list` og `data-tracking-commerce` på gavekort (`view_item_list`, `select_item`).
  - `data-tracking-cta` på alle nye handlinger (`hero_interact` med `cta_id`).
  - `data-tracking-video` på filmene (`video_progress`).
  - `data-tracking-size-guide` (`size_guide_view`).
  - `data-journey-section`: `hero`, `three_in_one`, `faq`, `reviews`, `purchase` og `purchase_button`.
- Den faste kjøpsknappen på mobil skjules når heroen, kjøpsmodulen eller footer er synlig, og når en dialog, handlekurven eller et samtykkevalg er åpent. Når den vises, settes `scroll-padding-bottom`.

## SEO

- Canonical er `/kampanje/julegaver`. Produksjonssiden hadde ingen canonical-tag før endringen.
- Tittel: «Julegaver – gaven som blir med ut | Utekos». Beskrivelsen har ingen tidsbegrensede løfter.
- JSON-LD: `CollectionPage` med `BreadcrumbList` og en `ItemList` som peker til produktsidene. Siden har ingen sammenslått `Product`, pris eller vurdering, og listen er bygget av de samme live-dataene som det synlige innholdet.
- Preview indekseres ikke (`buildRobotsMetadata`, `VERCEL_ENV=preview`).
