# Julegaver-landingssiden 2026 (`/kampanje/julegaver`)

Implementert desember 2026 på grunnlag av bestillingen «Christmas Landing Page – Research-Based
Mobile-First Conversion Architecture». To områder ble endret: innholdet under kampanjebildet (Del A)
og TechDown-kjøpsseksjonen (Del B). Resten av siden (3D-seksjonen, formene, gavekortene) er uendret
bortsett fra det som står under «Andre endringer».

## Evidensklasser

Hver beslutning under er merket slik bestillingen krever:

- **A** Dokumentert forskningsfunn (kilde S01–S13).
- **B** Forskningsinformert designhypotese: kilden peker i en retning, men beviser ikke effekten her.
- **C** Merkevare- eller art direction-beslutning.
- **D** Teknisk eller funksjonelt krav (WCAG, Shopify, tracking, eierens vilkår).
- **E** Resultat fra kontrollerte Utekos-eksperimenter. Ingen finnes ennå; se A/B-forslagene.

Ingen av kildene viser at en bestemt farge, formulering eller dimensjon øker Utekos' konvertering.

## Sidestruktur

1. **Kampanjebilde + hero-innhold** (`components/Hero.tsx`, `hero.module.css`)
2. **TechDown-kjøp** (`(oversikt)/TechDownPurchase.tsx`, `TechDownPurchaseControls.tsx`,
   `TechDownReviewTeaser.tsx`, `techdown-purchase.module.css`), anker `#bestselgere`
3. 3D-seksjonen (uendret, men uten egen lagret vurdering)
4. TechDown-formene (uendret)
5. Gavekort `#gavekort` (uendret markup)
6. Brødsmuler (flyttet fra toppen til bunnen)

## Del A – innhold under kampanjebildet

| Beslutning | Klasse | Grunnlag |
| --- | --- | --- |
| Kampanjebildet er TechDown-posen med oransje sløyfe i 4:5 (`public/images/gaveguide/techdown-gave-hero-mobile.webp`, eiers valg 8. og 11. desember 2026), samme fil på alle bredder. All tekst og alle knapper er HTML under bildet, aldri i bildefilen. | C, D | Bestillingen §05; S13 (tekst i bilder er ikke tilgjengelig tekst) |
| Under 640 px vises hele 4:5-bildet over teksten uten fall (eiers endring 11. desember 2026). Mellom 640 og 767 px beskjæres det i visningen til `clamp(14rem, 44svh, 30rem)` med `object-position: 50% 40%`. Filen er uendret. | B, D | S08 (viktige handlinger tidlig, unngå falsk bunn); bestillingen §10 |
| Mellom 640 og 767 px: mykt fall fra bildet til tekstflaten (CSS-gradient i OKLab), teksten trekkes 1,75 rem opp. | C | Integrert fortsettelse av bildet, §07 |
| Eyebrow «Jul med Utekos» (13 px, versaler via CSS), H1 «Gi bort varme. / Gi bort gode øyeblikk.», ingress fra bestillingen. | B, C | S04 (emosjonelt meningsfulle budskap for eldre målgrupper); S05 (gaveøyeblikket + bruksverdi) |
| Primær CTA «Se Utekos TechDown™» → `#bestselgere` (kobbergradient), sekundær «Gi et gavekort» → `#gavekort` (kontur). Begge 52 px høye, side om side fra 480 px. | B, D | S02 (én tydelig primærhandling); §09; WCAG 2.5.8 |
| Kjøpstrygghet: «Gratis størrelsesbytte» og «Gratis frakt fra 999 kr». Begge står i `ShippingReturnsSummary` og på `/frakt-og-retur`. | D | S07; bestillingen §06 |
| Fra 768 px: to kolonner, hele 4:5-bildet til venstre (maks `100svh - 13rem`, så hele bildet står i første skjermbilde på 1440 × 900), tekst til høyre. | C | Desktop er tilpasning, ikke utgangspunkt |

**Viewport (§10).** Headeren er 72 px eller mer og kan ikke endres i oppgaven. Med full ingress og to
knapper kan bildet ikke fylle 85–90 % av høyden under headeren og samtidig ha CTA-ene synlige på 375 × 667
(Safari med verktøylinjer). Løsningen prioriterer i bestillingens rekkefølge: bildet beholder ca. 44 % av
den lille viewport-høyden, overskrift, ingress og primær CTA kommer deretter. Ingen fast høyde klipper
innhold ved tekstforstørrelse; seksjonen vokser. H1 går ned til 1,75 rem på 320 px, så «Gi bort gode
øyeblikk.» holder seg på én linje.

**Målt på Vercel-forhåndsvisningen 8. desember 2026** (underkant av elementet i px fra toppen av viewport):

| Viewport | Primær CTA | Sekundær CTA | Seksjonen slutter | Merknad |
| --- | --- | --- | --- | --- |
| 320 × 568 | 541 | 603 | 699 | Primær CTA synlig; sekundær under folden |
| 360 × 640 | 577 | 639 | 711 | Begge CTA-er synlige |
| 375 × 667 | 568 | 630 | 702 | Begge CTA-er og kjøpstryggheten synlige |
| 390 × 844 | 647 | 709 | 782 | 62 px av neste seksjon synlig (ingen falsk bunn) |
| 393 × 852 | 651 | 713 | 786 | Som over |
| 414 × 896 | 674 | 736 | 809 | Som over |
| 430 × 932 | 693 | 755 | 827 | Som over |
| 1440 × 900 | 632 | 632 | 890 | Hele bildet (554 × 692) i første skjermbilde |

Tallene for mobil gjelder den lavere bilderammen fra 8. desember. Fra 11. desember viser mobil under 640 px hele 4:5-bildet (eiers endring), og da står primær CTA lenger ned; dette er ikke målt på nytt på forhåndsvisningen.

Ingen vannrett overflyt på noen bredde. Kjøpsseksjonen er kontrollert på 390 × 844 og 1440 × 900: feilmelding og fokus uten valgt størrelse, riktig variant-ID etter valg, og lagerstatus fra produktsiden.

## Del B – TechDown-kjøpsseksjonen

Rekkefølge på mobil følger §12: navn → kort beskrivelse → 4:5-bilde → tre fordeler → pris →
vurdering og én omtale → størrelse → størrelsesguide → lagerstatus → kjøpsknapp → kjøpstrygghet
→ gavekortalternativ → lenke til produktsiden.

| Beslutning | Klasse | Grunnlag |
| --- | --- | --- |
| Karusellen med ett kort per størrelse (`TechDownVariants.tsx`) er fjernet. Én seksjon samler alle Shopify-varianter. | A, D | S09 (karuseller skjuler innhold); S11 (samle variasjoner av samme produkt); §15 |
| Ett stort produktbilde, 4:5 (`/UtekosTechDown_1440x1800_4.webp`, med eksisterende alt-tekst). Bildet er klebrig på desktop. | B | S01 (tydelige produktbilder for eldre kunder); S12 |
| Tre fordeler, alle fra produktbeskrivelsen i `src/lib/products/content.ts`: 3-i-1 (full lengde, oppjustert, parkas), CloudWeave™ tåler fukt og tørker raskt, romslig unisex-passform. Konfigurasjonene vises ikke som varianter. | A, D | S03 (begrens førstenivå); §14 |
| Pris over størrelsesvalget. Ved ulike priser vises «Fra …» til en variant er valgt. | D | §12 |
| Vurdering hentet fra Judge.me med `getJudgeMePreview` (samme API og parsing som produktkortene): ekte snitt og antall, Judge.me-logo, lenke til `#produktomtaler` på produktsiden. Én omtale vises bare hvis den er merket «verifisert kjøper», har 5 stjerner og er 40–280 tegn; teksten vises uendret. Uten data vises ingenting. | A, D | S07 (e-WOM og tillit) |
| Størrelser som radioknapper i rutenett (2 kolonner, 4 når plassen tillater), med høyderåd fra `TECH_DOWN_SIZES`. Ingen forhåndsvalg. Utsolgt og bestillingsvare står som tekst på flisen (stiplet kant som tilleggsmarkør). Valgt flis får champagneflate, mørk tekst og tykkere kant. | A, D | S10; S13 (1.4.1, 1.3.1, 2.5.8); §15 |
| Fast farge (Havdyp) vises som tekst, ikke som valg. Flere farger i Shopify vil automatisk gi et eget valg. | D | §15 |
| Eksisterende størrelsesguide (`OsCaravanSizeGuideDialog`) som konturknapp rett under størrelsene. | B, D | S10; §16 |
| Kjøpsknappen er alltid aktiv. Uten størrelse vises «Velg størrelse før du legger TechDown i handlekurven.» (`role="alert"`) og fokus flyttes til første størrelse. Med størrelse brukes den vanlige `AddToCart` med eksakt variant-ID. | D | S13 (3.3.1, 3.3.3); §18 |
| Lagerstatus bruker samme tekster som produktsiden (`productAvailability`). | D | Autoritative data, §02 |
| Kjøpstrygghet ved knappen: «30 dagers gratis retur / Gjelder gavekjøp frem til julaften», «Gratis størrelsesbytte / Samme modell og farge», «Gratis frakt fra 999 kr / Normalt 1–4 virkedager fra PostNord henter pakken», «Bare 1 av 100 bestillinger ender i retur eller kansellering», Vipps- og Klarna-merker og lenke til vilkårene. | A, D | S07 (risiko og sikker betaling); eierens vilkår |
| Gavekortalternativ: «Usikker på størrelsen? …» med «Se gavekort» → `#gavekort`, som kompakt sekundærvalg. | A, B | S06 (givere undervurderer gavekort); S05; §17 |

## Andre endringer

- **Gratis returfrakt i julen.** Eier valgte 8. desember 2026 at returfrakten er gratis for kjøp i
  julperioden. `christmasReturnPolicy` (`freeReturnShipping: true` og ny beskrivelse), `/frakt-og-retur`,
  sesongoverstyringen i JSON-LD (`returnFees: FreeReturn`) og `tests/site-seo.test.cjs` er oppdatert.
- **Gradienter.** Alle kampanjegradienter er CSS, ikke bilder. Champagne bruker FrostedChampagne-Refined
  (#C3BCAF → #F0EEE9 → #C3BCAF); kobber er SignatureCopper. Der nettleseren støtter det, interpoleres de
  i OKLab (`@supports`), ellers sRGB.
- **3D-seksjonen** fikk `showRating` (standard `true`). Landingssiden skjuler den lagrede vurderingen
  (4,93 / 21 fra september) så siden ikke viser to ulike tall.
- Ubrukte klasser fra den gamle heroen, servicefeltet og karusellen er fjernet fra `christmas.css`.

## Måling (§20)

Ingen nye hendelser, ingen kontraktsendringer. `data-tracking-route="/kampanje/julegaver"` på sidens
rot aktiverer eksisterende observatører bare på denne ruten.

| Mål | Hendelse |
| --- | --- |
| Klikk på hero-CTA-ene | `hero_interact` (`cta_id` `julegaver_techdown` / `julegaver_gavekort`) |
| Visning av TechDown-seksjonen | reiseseksjonen `purchase` og `view_item_list` (liste `/kampanje/julegaver`) |
| Størrelsesvalg | `variant_select` via `utekos:variant-selection-confirmed` |
| Klikk til produktsiden eller omtalene | `select_item` |
| Legg i handlekurv, kasse, kjøp | eksisterende `add_to_cart`, `begin_checkout`, `purchase` |
| «Se gavekort» i seksjon 2 | bare `internal_link_click` (kan ikke skilles fra hero-lenken uten ny hendelse) |
| Størrelsesguide | **Ikke målt her:** `size_guide_view` krever en produktside (`currentProduct()`). |

## Blockers og åpne punkter

1. **Leveringsfrist før jul er ikke dokumentert.** Den gamle teksten «Bestill før 17. des – vi garanterer
   levering til jul!» er fjernet. Ny frist krever bekreftet dato fra eier/PostNord.
2. **«Bare 1 av 100 bestillinger …»** kommer fra eier. Periode og datakilde bør dokumenteres.
3. **Gratis returfrakt i praksis:** vilkårene sier nå at Utekos dekker returfrakten for julekjøp, men
   ikke hvordan (returetikett eller refusjon av porto). Eier bør bekrefte fremgangsmåten.
4. **Kampanjen må tas ned eller endres etter 24. desember**, ellers står «30 dagers gratis retur» igjen.
5. **Produktsidenes lagrede omtaler** (`src/lib/products/reviews.ts`, 4,93 / 21 fra september) er utdaterte
   og bør hentes fra Judge.me som her. Egen oppgave.
6. `size_guide_view` og et eget gavekort-klikk i seksjon 2 krever en kontraktsendring i tracking.
7. Lokal `next build` kan ikke kjøres uten Shopify- og Judge.me-variabler; byggekontrollen er Vercel-
   deployen for grenen.

## Forslag til A/B-tester

Primærmål: kjøpskonvertering og omsetning per mobil økt. Kjør én test om gangen, med forhåndsdefinert
utvalgsstørrelse.

1. **Bildehøyde i hero** (44 svh mot 56 svh): emosjon (S04) mot synlig CTA (S08).
2. **Omtalen**: med mot uten sitert omtale ved prisen (S07).
3. **Gavekortalternativet**: rett under størrelsene mot etter kjøpsknappen (S06, S03); mål både
   TechDown- og gavekortkonvertering.
4. **Høyderåd på flisene** mot bare i størrelsesguiden (S10, S01); sekundærmål returandel.
5. **H1-variant** med konkret nytte («Varme til hytta, bobilen og terrassen») mot emosjonell (S04, S05).
