# Kampanjeattribusjon fra UTM-lenker

Gjelder nyhetsbrev, partnerlenker og andre lenker med `utm_*`. Første bruk: NBCC Haugaland og Sunnhordland, MedlemsNytt desember 2026 (implementert 3. desember 2026).

## Flyt

1. `src/proxy.ts` leser `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` og `utm_term` på dokumentnavigasjoner fra ekte nettlesere (ikke crawlere eller prefetch). Siste merkede besøk lagres i den førsteparts, `HttpOnly` cookien `utekos_utm_v1` i 90 dager. Rabattkoder, klikk-ID-er og andre parametre lagres ikke. Verdier som er tomme, over 200 tegn, inneholder kontrolltegn eller `@` forkastes.
2. Et nytt UTM-besøk erstatter det forrige. Et betalt klikk uten UTM (`fbclid`, `gclid` osv.) eller manglende statistikk-/markedsføringsformål sletter cookien. Interne sidevisninger beholder den.
3. Når kassen forberedes (`/api/cart/checkout`, både Shopify-kasse og Klarna) skriver `checkoutAttributes()` alle fem nøklene som cart attributes. Manglende verdier skrives som tom streng, slik at en gammel etikett ikke blandes med den nye. Shopify viser dem under **Additional details** på ordren.
4. Når tracking-backenden aksepterer en ny `add_to_cart` eller `begin_checkout` (202, statistikksamtykke), sender v2 i tillegg Web Analytics-hendelsen `campaign_funnel` med `step` og `utm_campaign`. Kilde, medium og cookien sendes ikke.
5. Web Analytics-sidevisninger beholder nå validerte UTM-parametre i URL-en, slik at Vercels UTM-dimensjoner fylles. Alle andre parametre fjernes fortsatt. Speed Insights er uendret.

Samtykke løses i dag av operatørpolicyen (`resolveTrackingAuthorization`). Koden krever likevel statistikk- eller markedsføringsformål og rydder hvis det mangler.

## Lese trakten

Kampanjeverdien må matche eksakt, inkludert emoji og dobbelt mellomrom fra `++` i lenken. For desember-nyhetsbrevet: `🚐 MedlemsNytt –  Desember 2026`.

| Steg | Kilde | Spørring |
|---|---|---|
| Ankomst | Web Analytics-sidevisninger, prosjekt `utekos-headless` | `visitors` med `utmCampaign eq '<kampanje>'` |
| Lagt i handlekurv | Web Analytics `campaign_funnel` | `eventName eq 'campaign_funnel' and eventData/step eq 'add_to_cart' and eventData/utm_campaign eq '<kampanje>'` |
| Gått til kassen | Web Analytics `campaign_funnel` | som over med `step eq 'begin_checkout'` |
| Kjøp | Shopify-ordre | ordre med attributtet `utm_campaign = <kampanje>` (Additional details) |

Kjøp telles fra Shopify, som er fasit for ordre. Web Analytics-tall er en projeksjon uten idempotensnøkkel og skal ikke brukes som autoritativ ordretelling (se [vercel-web-analytics-commerce.md](vercel-web-analytics-commerce.md)). Rabattkoden NBCC128 er en løpende medlemskode og skiller ikke dette nyhetsbrevet fra annen NBCC-trafikk.

## Begrensninger

- **Klarna Express-ordre:** Klarna-ordren opprettes av backend fra den validerte attribusjonssnapshoten, som ikke har UTM-feltene. Disse ordrene får `utekos_campaign_name` (fra `utm_campaign`, eksisterende flyt), men ikke `utm_source`/`utm_medium` før backend videresender dem.
- **Comfyrobe-permalenken** skriver fortsatt UTM fra sin egen URL og leser ikke cookien.
- **Kjøp i Vercel:** kjøpsprojeksjonen fra backend har ingen kampanjeinformasjon. Det krever en endring i `utekos-tracking-backend`.
- **`?discount=` på vanlige sider** legges ikke på handlekurven. Bare `/discount/<kode>` gjør det. NBCC-lenken bruker `/?discount=NBCC128`, så medlemmene må taste koden selv.
- Preview setter cookien og cart attributes for verifisering, men sender ikke Web Analytics-hendelser.
