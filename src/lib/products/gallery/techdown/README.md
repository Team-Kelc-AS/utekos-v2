# Produktbilder for Utekos TechDown

Legg nye, publiseringsklare bilder i `public/images/products/techdown/havdyp/`.
Bruk beskrivende, versjonerte filnavn som `front-v2.webp`. Filene blir offentlig tilgjengelige etter publisering.

Registrer filen i [productGalleryImages.ts](./productGalleryImages.ts). Rekkefølgen i listen er rekkefølgen i galleriet.
Ved bytte av bilde beholder du ID-en og oppdaterer filsti, alternativ tekst og faktiske pikselmål.
En filsti starter med `/images/`, uten `public`.

- Mobil bruker `TECHDOWN_MOBILE_GALLERY_IMAGES`. Bruk gjerne 1600 × 1600 WebP (1:1). Eksisterende 2:3-bilder vises i samme kvadratiske ramme. Legg ID-en i `TECHDOWN_UNCROPPED_IMAGES` for å vise hele portrettet uten beskjæring.
- Desktop bruker `TECHDOWN_PRODUCT_GALLERY_IMAGES` og en 4:5-ramme. Kvadratiske bilder i havdyp-mappen beskjæres i sidene på desktop. Første bilde er `TECHDOWN_FIRST_IMAGE`.
- Kontroller både motiv og alternativ tekst på mobil og desktop. Sjekk at antallet i bildetelleren stemmer, og at første bilde også fungerer som videoforside.

## Delt arkiv

For gjenbruk på tvers av prosjekter kan originaler arkiveres privat i Supabase Storage med tilsvarende mappestruktur. Registrer filsti, produkt, farge, motiv, mål, rettigheter og godkjenningsstatus i en søkbar katalog. Gi agenter lesetilgang etter behov. Unngå tidsbegrensede lenker i galleriet. Nettbutikken bruker lokale filer for TechDown.
