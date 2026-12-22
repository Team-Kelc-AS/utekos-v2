# Prøverom · Fjord

Den lokale Next.js-ruten `/fittingroom/visning` viser `public/fittingroom/studio/index.html`. Tidligere visning og campingscenen er bevart. Det ferdigbygde prøverommet har ingen avhengighet til et annet prosjekt ved kjøring. Fjordbildet er KI-generert. TechDown, figurene og målegrunnlaget er hentet fra Utekos.

## Bygg og kontroll

Kjør fra roten av utekos-v2 på Macen. Bygget gjenbruker forfatterprosjektets modulversjoner for Three.js, kropp, plagg, materialer og bevegelse. La originalene i forfatterprosjektet være urørt.

```sh
export TECHDOWN_STUDIO="$HOME/blender/utekos-techdown"
arbeid="$(mktemp -d)"
bash scripts/fittingroom/poses.sh "$arbeid/poses"
node scripts/fittingroom/build.mjs
PORT=3000 node scripts/fittingroom/verify.mjs
bash scripts/fittingroom/apple/build.sh "$arbeid"
```

Testen forutsetter lokal Next.js på oppgitt port. Posisjonene er avledet av R13, med original bildestruktur fra butikkeksporten. I bilde 520 er overarmene løftet rundt 10 grader ut fra kroppen. Oppjustert beholder derfor 40 prosent av dette. `arms.patch` blander overarmene og armmerket mot bilde 1, slik at mansjettene hviler mot den oppbrettede kanten. Apple-versjonen krever Apples verktøykjede og en arm64 iPhone-simulator med iOS 26 eller nyere. Bygg i en ny arbeidsmappe ved endret scene. Ingen produksjonspublisering er del av byggingen.

Sett `STANDALONE` til en filsti før webbygg for en lokal HTML med innebygd grafikk. Legg TechDown.usdz i samme mappe for Apple Quick Look. Alle de vanlige plaggvalgene bruker lette stillinger. Den større filen med bevegelse lastes ved eksplisitt valg av omstilling eller glidelås. HTML-filen inneholder også denne filen.

Bevegelsesfilen pakkes for nett med `node scripts/fittingroom/pack-motion.mjs inn.bin full-….glb public/fittingroom`. Formen er uendret (høyst 0,016 mm avvik), håndsporene beholder 520 nøkler, og filnavnet følger innholdet. Oppdater deretter stien i `build.mjs` og `apple/build.sh`.

## Ytelse og stabilitet

`loading.mjs` prøver en brutt nedlasting på nytt og deler bilder mellom modusene. `graphics.mjs` klargjør skyggelegging og bilder før første bilde som trenger dem, mens det forrige plagget fortsatt vises. Legg nye tillegg i materialene (`layers.mjs`) før `graphics.ready`, ellers fryser siden når de tas i bruk. Ved tapt grafikk starter visningen på nytt av seg selv.

## Kontroll av passform

Kroppen justeres i nettleseren. Bryst, midje, hofter og profil påvirker snittene. Oppgitt avstand fra nakke til gulv justerer plaggets høyde på kroppen. Høydeendring nullstiller nakkemålet. Ved manglende nakkemål brukes høyde minus 26,6 cm. Figuren kan vise mer lengde enn det er avstand til gulvet. I så fall lager en visuell tilnærming folder nederst.

Sjekk samme person i to nabostørrelser med lik bekledning, og sammenlign mot bilder forfra og fra siden før offentlig bruk. Kontroller særlig ermer, tommel, ankel, hals, posisjoner med snor og målene på hver side av størrelsesgrensene. Egenskapene til fyll og stoff er anslått. Vurderingen er ingen fysisk klessimulering. Kroppsmål lagres ikke og blir ikke med i produktlenken.

Plagget, hendene og kroppen er tre modeller med hver sine regler for mål. `layers.mjs` avgjør hva som ligger ytterst: klærne under og håret flyttes bakover i dybden, og nedre del av ermene, mansjetter og hender fremover. Bena trekkes inn når de står bredere enn kåpen. `grip.mjs` gjenbruker håndbevegelsen fra langform i parkas (bilde 205–241), der hendene ellers slipper glidelåsen. Ingen modellfiler er endret. Se etter gjennomstikk i alle fire moduser, rundt hele figuren, med smal og bred kropp og med åpen glidelås.

## Apple

SwiftUI bruker WebKit med lokalt innhold og systemets glasskontroller. Kuben åpner en separat RealityView. Apple Quick Look og RealityKit viser ett eksempel i skala 1:1, Eira 168 cm med Middels parkas. Modellen overtar ingen personlige mål.

For å gjenskape eksemplet, sett `CAPTURE` til en midlertidig JS-fil ved bygging. Bruk denne i stedet for studio.js i en lokal testside med standardfiguren, vent på lastingen og kall `await window.sample()`. Kjør `bash scripts/fittingroom/apple/pack.sh /absolutt/sti/Eira.usdz "$arbeid/apple"`. Dette retter materialskjemaet, validerer USD og bygger Scene med realitytool. Den separate Fjord.usda viser bakgrunnsflaten i Reality Composer Pro når den ligger sammen med Scene.usda, TechDown.usdz og fjord.jpg. SwiftUI-versjonen setter inn flaten i kode for å bevare kamerautsnittet.
