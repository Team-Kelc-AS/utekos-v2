# Omtaler i nettbutikken

[Den lokale filen](../src/lib/products/publishedReviews.json) inneholder publiserte produktomtaler og butikkomtaler fra Judge.me. Første uttrekk ble gjort 15. desember 2026. Nettbutikken leser filen på serveren. Bygg, sidevisninger og variantbytter trenger verken API-kall eller token fra Judge.me.

Produktets Shopify-ID avgjør hvilken gruppe som brukes til produktvisning, produktets JSON-LD, produktkort og oppsummeringer. Nettbutikken viser et avgrenset utvalg i kortene. Totalt antall og gjennomsnitt gjelder hele produktet. Gavekort har ingen omtaler. Comfyrobe viser både produktomtaler og butikkomtaler i hver sin liste. Produktets strukturerte data bruker bare omtalene for Comfyrobe.

## Oppdatering

Endre filen når omtaler publiseres, redigeres eller trekkes tilbake. Bruk bare offentlige visningsfelter. Behold omtale-ID, visningsnavn, stjerner, tittel, tekst, dato og bekreftelsesstatus. Unngå e-postadresser, ordreinformasjon og HTML fra leverandøren. Fjern avpubliserte omtaler og oppdater antall og gjennomsnitt samtidig.

Kjør `node --test tests/judgeme.test.cjs tests/product-jsonld.test.cjs`. Endringene blir synlige ved neste bygg og publisering av filen.
