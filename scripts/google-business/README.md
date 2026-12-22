# Google Business Profile API – tilkobling for Utekos

Status (verifisert 2026-12-19):

- GCP-prosjekt: `utekos-business`, prosjektnummer **592583114832**, eierkonto `developer@kelc.no`.
- Alle Business Profile-APIer er aktivert i prosjektet (Account Management, Business Information, Performance, Notifications, Place Actions, Q&A, Verifications, Lodging).
- Kvoten er fortsatt 0: prosjektet er **ikke godkjent** for GBP API ennå. Google krever søknad før kvoten settes til 300 QPM. Samme gjelder `project-d6c56fc9-c574-409f-8fe` (540876516343), som den nåværende `GPC_BUSINESS_CLIENT_ID` i `.env.local` tilhører. Søk med `utekos-business`, og opprett ny OAuth-klient der etter godkjenning.

Krav fra Google før søknad:

- Bedriftsprofilen (GBP) må være verifisert og aktiv i 60+ dager, med offisiell nettside (utekos.no) på profilen.
- Søknaden må sendes innlogget som e-post som er eier/forvalter på profilen.
- For Workspace-kontoer må Google Business Profile være skrudd på i organisasjonen, ellers gir API-et 403.

Slik søker du:

1. Åpne https://support.google.com/business/contact/api_default innlogget som eier/forvalter av Utekos-profilen.
2. Velg **Application for Basic API Access**.
3. Oppgi prosjektnummer **592583114832**, bedrift KELC AS / Utekos, nettside https://utekos.no, og brukstilfelle: egen administrasjon og innsikt for merkevarens egen bedriftsprofil (lokasjonsdata og ytelsesmålinger i egne systemer).
4. Svaret kommer på e-post. Godkjenning kan også kontrolleres under kvoter for Business Profile-APIene i Cloud Console for `utekos-business` (300 QPM = godkjent).

Etter godkjenning:

1. I `utekos-business`: konfigurer OAuth-samtykkeskjerm og opprett OAuth-klient (type Desktop app passer loopback-flyten i `auth.mjs`). Scope: `https://www.googleapis.com/auth/business.manage`.
2. Sett i `.env.local` og Vercel (Production): `GPC_BUSINESS_CLIENT_ID` (erstatt dagens verdi, som tilhører feil prosjekt), `GPC_BUSINESS_CLIENT_SECRET`.
3. Kjør `node scripts/google-business/auth.mjs`, logg inn som eier/forvalter, og lagre refresh token som `GPC_BUSINESS_REFRESH_TOKEN` begge steder.
4. Verifiser med `node scripts/google-business/list-locations.mjs` – den skal liste Utekos-kontoen og lokasjonen(e) med placeId.

Dokumentasjon: https://developers.google.com/my-business/content/prereqs og https://developers.google.com/my-business/content/basic-setup

## Søknadsforsøk 2026-12-19 – automatisk avvist

Søknad sendt innlogget som `developer@kelc.no` ble øyeblikkelig avvist med «We can't move forward with your application for the GBP API at this time, as it doesn't meet our criteria.» Sjekken er automatisert og skjer mot den innloggede kontoens profiler. To konkrete forhold må ryddes før ny søknad:

1. **Reverifisering kreves:** Google viser banner om at én eller flere profiler på kontoen må reverifiseres («needs to be reverified»). En profil som venter på reverifisering oppfyller ikke kravet «verified and active for 60+ days». Fullfør «Get verified»-flyten i Business Profile Manager først.
2. **Søk med e-post på nettsidens domene:** Profilens nettside er utekos.no, mens søkeradressen var developer@kelc.no. Søk på nytt innlogget som en eier/forvalter på @utekos.no (samme prosjektnummer 592583114832; kontoen må også ha tilgang til GCP-prosjektet). Beskriv brukstilfellet konkret i én til to setninger.

Send ny søknad først når profilen igjen står som verifisert og komplett (offisiell nettside, åpningstider, kategori). Resten av oppsettet i denne mappa er klart og uendret.

Oppdatering samme kveld: Google tilbyr kun videoverifisering («Submit a Business Video»), som må filmes på lokasjonen i ett uavbrutt opptak med skilt/lokaler, utstyr/varelager og bevis på forvaltning (f.eks. at du låser opp). Det finnes ingen fjernvei rundt dette når video er eneste tilbudte metode.

## Egen lokasjon

- Adresse: Lille Damsgårdsveien 25
- Place ID: `ChIJIQnd6wn8PEYR-y5UWk6nvro` (oppgitt av eier 2026-12-20, lagret som `GOOGLE_BUSINESS_PLACE_ID` i `.env.local`)
- `place-lookup.mjs` uten argument slår opp denne ID-en direkte; med Place ID eller søketekst som argument slår den opp det i stedet.

## Midlertidig spor: offentlig profildata via Place ID

Offentlige data (adresse, rating, antall omtaler, åpningstider, nettside) kan hentes uten GBP-godkjenning via Places API (New) og Place ID – samme mønster som `src/lib/retailers/opening-hours.ts` allerede bruker for forhandlere. `place-lookup.mjs` i denne mappa slår opp Place ID og profilinfo med `GOOGLE_PLACES_API_KEY` fra `.env.local` (nøkkel opprettet i `utekos-business`, avgrenset til Places API).

Status 2026-12-19: Places-kall fra `utekos-business` avvises foreløpig med generisk 403 `PERMISSION_DENIED` både med API-nøkkel og OAuth, selv om `places.googleapis.com` er ENABLED og fakturering er på. Sjekk Google Maps Platform-siden for prosjektet (console.cloud.google.com/google/maps-apis/api-list?project=utekos-business) for eventuell vilkårs-/onboarding-blokk før skriptet tas i bruk. Place ID kan uansett slås opp manuelt på sekunder i Googles Place ID Finder. Merk at Place ID-sporet kun gir lesing av offentlige data – det erstatter ikke GBP API for administrasjon, innlegg, Q&A eller ytelsesindeks.
