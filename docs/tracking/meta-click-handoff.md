# Meta-klikk fra Facebook/Instagram-nettleseren til egen nettleser (des. 2026)

## Hvorfor

Avstemming 11.12.2026 (Supabase `marketing.event_ledger`, 10.11–10.12.2026):

- I samme nettleser følger `fbc` hele veien: alle 39 kjøp med `fbc` i nov–des
  hadde samme verdi som siste landing, og ordre-`_fbc` var lik CAPI-Purchase-`fbc`
  på alle ordre jul–des.
- 5 953 av 7 344 Meta-nettlesere med `fbc` var Facebook/Instagram sin innebygde
  nettleser. De ga 23 kjøpere. Alle 51 kjøp uten `fbc` i november kom fra en
  nettleser uten noe Meta-spor.
- 6 av 61 kjøpere uten `fbc` åpnet siden i en ny nettleser innen 10 minutter
  etter et Meta-klikk på samme IP. Det er dette tilfellet brua dekker.

## Hvordan

1. I den innebygde nettleseren (`FBAN`/`FBAV`/`Instagram` i user agent), med
   markedsføringssamtykke og en `_fbc` som er under 24 timer gammel, legger
   `src/lib/tracking/metaClickHandoff.ts` klikket i adressen som
   `utk_fbclid=<fbclid>` på sider uten `fbclid`. Det skjer med
   `history.replaceState` etter hver navigasjon.
2. Når adressen åpnes i en annen nettleser, sender `src/proxy.ts` en 307 til
   samme side med original `fbclid=<fbclid>&utk_handoff=1`. Vanlig landingskjede
   (Proxy + Parameter Builder) lager da `_fbc` i den nettleseren. Ny `_fbc` får
   nytt tidsstempel; 24-timersgrensen hindrer at et gammelt klikk forlenges.
3. Sporing ser aldri `utk_fbclid`: `withoutMetaClickHandoff` brukes for
   sidevisnings-URL, Meta-berikelse, Parameter Builder-sammenligning, Meta
   Audience og GTM `page_location`. Nøkkelen starter ikke ny PageView.

## Måling etter release

Landinger med `utk_handoff=1` i `page_url` er overførte klikk. Følg andelen
kjøp med `fbc` og kjøp der første sidevisning har `utk_handoff=1`.
