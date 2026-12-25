# Kampanjeattribusjon fra UTM-lenker

Gjelder nyhetsbrev, partnerlenker og andre lenker med `utm_*`. Første bruk: NBCC Haugaland og Sunnhordland, MedlemsNytt desember 2026 (implementert 3. desember 2026).

## Flyt

Vi lagrer både **første** og **siste** vei inn. Ingen av dem erstatter den andre, og et besøk uten UTM (direkte, organisk, `srsltid` eller bare klikk-ID som `fbclid`/`gclid`) endrer ingenting. Klikk-ID-er lagres separat på ordren (`fbclid`, `_fbc`, `gclid` osv.).

1. `src/proxy.ts` leser `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` og `utm_term` på dokumentnavigasjoner fra ekte nettlesere (ikke crawlere eller prefetch) og lagrer dem i den førsteparts, `HttpOnly` cookien `utekos_utm_v2` med tidspunkt. Første merkede besøk beholdes i 90 dager; hvert nytt merket besøk blir siste vei inn og fornyer cookien. Rabattkoder, klikk-ID-er og andre parametre lagres ikke. Verdier som er tomme, over 200 tegn, inneholder kontrolltegn eller `@` forkastes. Den tidligere cookien `utekos_utm_v1` (én touch, 3.–4. desember 2026) leses som både første og siste og flyttes over ved neste besøk.
2. Manglende statistikk-/markedsføringsformål sletter begge cookiene. Er første vei inn eldre enn 90 dager, regnes siste vei inn også som første.
3. Når kassen forberedes (`/api/cart/checkout`, både Shopify-kasse og Klarna) skrives cart attributes som Shopify viser under **Additional details**: siste vei inn som `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term` og `last_utm_at`; første vei inn som `first_utm_source` … `first_utm_term` og `first_utm_at`. Bare felt med verdi skrives. Et felt tømmes bare når handlekurven allerede har en verdi for det, så ordrer uten kampanje får ingen tomme linjer.
4. Når tracking-backenden aksepterer en ny `add_to_cart` eller `begin_checkout` (202, statistikksamtykke), sender v2 `campaign_add_to_cart`/`campaign_begin_checkout` for siste vei inn og `campaign_first_add_to_cart`/`campaign_first_begin_checkout` for første, hver med `utm_source` og `utm_campaign`. Steg og rolle ligger i hendelsesnavnet. Navnene og feltene beholdes slik, fordi rapporter allerede leser dem (den gamle grensen på to egenskaper per hendelse gjelder ikke lenger).
5. Web Analytics og Speed Insights får adressen slik nettleseren så den, med UTM, klikk-ID-er og andre parametre. Ingen parametre fjernes.
6. Klarna Express: `readKlarnaOrderAttribution()` leser alle UTM-feltene (første og siste) fra handlekurven og sender dem som `utm` til backend, som skriver dem på ordren. Ugyldige verdier forkastes; de stopper aldri betalingen.
7. Kjøp: backend leser ordrens `utm_source`/`utm_campaign` og `first_utm_source`/`first_utm_campaign` og sender dem med kjøpsprojeksjonen. `/api/internal/vercel-commerce/purchase` sender da `campaign_purchase` og `campaign_first_purchase`.

Samtykke løses i dag av operatørpolicyen (`resolveTrackingAuthorization`). Koden krever likevel statistikk- eller markedsføringsformål og rydder hvis det mangler.

## Rabattkode i lenken

`?discount=KODE` på en vanlig side (slik partnerens MailMojo-lenke er laget) sendes av `src/proxy.ts` videre til `/discount/KODE?redirect=<samme side uten koden>`. Den ruten legger koden på Storefront-handlekurven og sender besøkende tilbake til siden. Alle andre parametre, også `fbclid` og UTM, beholder nøyaktig opprinnelig koding, så attribusjonen settes på landingssiden som før. Gjelder bare ekte dokumentnavigasjoner; passive crawlere og prefetch får siden uendret. Flere kommaseparerte koder legges på én per navigasjon. Kan koden ikke legges på (Shopify-feil, ugyldig kode), lander besøkende likevel på siden. Shopify avgjør om koden gjelder: NBCC128 krever minst 900 kr og gjelder utvalgte produkter. En handlekurv med gyldig rabattkode bruker vanlig Shopify-kasse i stedet for Klarna Express (eksisterende regel).

## Lese trakten for en samarbeidspartner

Partneren identifiseres av `utm_source` og den enkelte utsendelsen av `utm_campaign`, slik partnerens MailMojo-lenke er merket. Kontroller kilden i første lenke fra en ny utsendelse; endrer partneren nyhetsbrevnavnet, endres kilden. For NBCC Haugaland og Sunnhordland er kilden `NBCC Haugaland og Sunnhordland – MedlemsNytt` og desember-utsendelsen `🚐 MedlemsNytt –  Desember 2026` (to mellomrom fra `++` i lenken). Bruk `startswith(…, 'NBCC')` for alle NBCC-utsendelser; legg til `utm_campaign eq '…'` for én utsendelse.

| Steg | Kilde | Filter (Web Analytics, prosjekt `utekos-headless`) |
|---|---|---|
| Kom til nettsiden | sidevisninger, `visitors` | `startswith(utmSource, 'NBCC')` |
| Lagt i handlekurv | hendelse | `eventName eq 'campaign_add_to_cart' and startswith(eventData/utm_source, 'NBCC')` |
| Gått til kassen | hendelse | `eventName eq 'campaign_begin_checkout' and startswith(eventData/utm_source, 'NBCC')` |
| Kjøp | hendelse, og Shopify som fasit | `eventName eq 'campaign_purchase' and …`; i Shopify `utm_source` eller `first_utm_source` som begynner med `NBCC` (Additional details) |

Hendelsene over gjelder siste vei inn. For første vei inn brukes `campaign_first_add_to_cart`, `campaign_first_begin_checkout` og `campaign_first_purchase` med samme filter. En kunde som kom via NBCC og senere via en annonse, telles på NBCC i første-vei-inn-trakten og på annonsen i siste-vei-inn-trakten.

«Klikk» i e-posten måles av MailMojo hos partneren. Vi måler besøkende som faktisk kom fram med UTM-lenken; tallet er normalt lavere enn klikk (sikkerhetsskannere, gjentatte klikk, blokkerte skript). Shopify er fasit for kjøp. Web Analytics-tall er en projeksjon uten idempotensnøkkel og skal ikke brukes som autoritativ ordretelling (se [vercel-web-analytics-commerce.md](vercel-web-analytics-commerce.md)). Rabattkoden NBCC128 er en løpende medlemskode: kjøp med koden viser alle NBCC-medlemmers kjøp, også de som ikke klikket i e-posten.

## Begrensninger

- **Comfyrobe-permalenken** skriver fortsatt UTM fra sin egen URL og leser ikke cookien.
- **Publiseringsrekkefølge:** v2 må ta imot nye felt i kjøpsruten (`utm_*`, `first_utm_*`) før backend sender dem (ruten avviser ukjente felt).
- **Bytte av nettleser** (f.eks. annonse i Facebook/Instagram-appens nettleser, kjøp i Safari) kan ikke kobles med førstepartsdata. Metas egen attribusjon (Pixel/CAPI med `fbp`, IP, nettleser og hashet e-post/telefon) dekker deler av dette i Ads Manager. Backend stripper ukjente felt i Klarna-ruten, så v2 kan sende `utm` før backend bruker det.
- Preview setter cookien og cart attributes for verifisering, men sender ikke Web Analytics-hendelser.
