# Web Analytics: handelshendelser

Lokal implementasjon 28. oktober 2026. Dette er en ekstra visning i Vercel-prosjektet `utekos-headless` (`prj_MpZN3Z0PDp8rfwpdzAeplGe4Di0s`), ikke en ny kilde til ordre eller et bevis på provider-mottak. Supabase-ledgeren i tracking-backenden er fortsatt fasit.

| Hendelse | Trigger | Vercel-prosjekt |
|---|---|---|
| `add_to_cart` | Backend svarer 202 for ny canonical hendelse fra `/api/events/add-to-cart`, med `consent.analytics=granted` | `utekos-headless` |
| `begin_checkout` | Backend svarer 202 for ny canonical hendelse fra `/api/events/begin-checkout`, med `consent.analytics=granted` | `utekos-headless` |
| `purchase` | Backend lagrer en ny, verifisert Shopify `orders/paid`-hendelse eller en ny kanonisk avstemmingshendelse, med `consent.analytics=granted`; backend sender en OIDC-signert overføring til v2 | `utekos-headless` |

Handelshendelsene sendes med `currency`, `value` og `event_id`. `event_id` er den samme som i egen logg og kobler Vercel-hendelsen til raden i `marketing.event_ledger`. Har besøket en førsteparts UTM-touch, sendes i tillegg `campaign_add_to_cart`, `campaign_begin_checkout` eller `campaign_purchase` med `utm_source` og `utm_campaign`; se [campaign-utm-attribution.md](campaign-utm-attribution.md). Kundeidentitet, ordre-ID, handlekurv-ID, produktene og hele canonical payloaden sendes ikke med handelshendelsene. En backend-duplikat (200) lager ikke ny Vercel-hendelse. Kjøpsruten godtar bare produksjonstoken fra backend-prosjektet `prj_EHFI28tMUlIQsNguxjcKHPlLAlFE` i team `team_0B8gWWIxT2hGVIJnK8CwanAi`.

## Andre hendelser

Disse kopieres etter samme regel som handelshendelsene: bare når egen logg godtar en ny hendelse (202) og `consent.analytics=granted`. Alle har `event_id` og `page_type`. Hele listen over felt som får forlate canonical payloaden, står i `src/lib/tracking/vercelInteractionEvents.ts`; feltnavnene er de samme som i egen logg.

| Hendelse | Felt i tillegg til `event_id` og `page_type` |
|---|---|
| `view_item` | `currency`, `value`, `item_name`, `item_variant`, `product_handle`, `available_for_sale` |
| `hero_interact` | `cta_id`, `click_sequence` |
| `interact_with_accordion` | `accordion_id`, `interaction_sequence`, `item_name`, `item_variant`, `product_handle` |
| `view_category` | `category_id` |
| `select_item` | `item_list_id`, `item_name`, `item_variant`, `product_handle` |
| `variant_select` | `item_variant`, `availability`, `product_handle` |
| `size_guide_view` | `guide_id`, `open_sequence`, `product_handle` |
| `view_cart` | `currency`, `value`, `item_count` |
| `select_promotion` | `promotion_id`, `creative_name`, `creative_slot` |
| `remove_from_cart` | `currency`, `value`, `item_name`, `item_variant`, `product_handle` |
| `form_error` | `form_id`, `error_category` |
| `form_submit` | `form_id`, `result` |
| `add_to_wishlist` | `currency`, `value`, `item_name`, `item_variant`, `product_handle` |
| `visitor_intent` | `points_bucket`, `visit_bucket` |

- `value` er uten mva., som i egen logg.
- Roboter og Metas eget nettverk holdes utenfor med `isAutomatedVisit`, samme regel som for server-GTM.
- `hero_interact` for dreining av 3D-modellen (`*_rotate_drag`) sendes bare når dreiningen er den første handlingen i sidevisningen. Alle knappetrykk sendes. Antallet er derfor lavere enn i egen logg.
- `remove_from_cart` som kommer fra Shopifys webhook, går ikke innom butikken og finnes ikke i Vercel. Sammenlign med `source = 'web'` i egen logg.
- `form_submit` for forhandlerforespørsler lages i backend og er ikke med.
- `visitor_intent` beregnes i backend, som sender den OIDC-signert til `/api/internal/vercel-commerce/visitor-intent`. Butikken må publiseres før backend.

## Før publisering

1. Kontroller at teamet har Pro eller Enterprise; Hobby støtter ikke custom events. Grensen er 32 egenskaper per hendelse på Pro og 64 med Web Analytics Plus, 255 tegn per verdi (kontrollert i Vercels dokumentasjon 25. desember 2026).
2. Storefrontprosjektet har Vercel Authentication på ikke-egne domener. Vercels server-SDK sender som standard til deployment-URL-en og kan få 401. Kontroller om en **Protection Bypass for Automation** finnes; opprett den ved behov og verifiser at serverhendelser mottas. SDK-et leser `VERCEL_AUTOMATION_BYPASS_SECRET` automatisk. Opprettelse er en sikkerhetsendring som må vurderes særskilt.
3. Publiser den avgrensede v2-endringen før backend-endringen. Bekreft at den interne kjøpsruten avviser manglende/feil OIDC-token og at et lovlig kall gir `submitted_unverified`.
4. Verifiser ett naturlig nytt kjøp mot `orders/paid`, Supabase-ledgeren og Vercels `purchase`-tall. Kontroller også ett nytt `add_to_cart` og `begin_checkout` med 202/duplikat og statistikksamtykke hver for seg.

Vercels `track()` gir ingen dokumentert idempotensnøkkel eller provider-kvittering. Backend sender kjøpsprojeksjonen én gang etter ny ledgerinnsetting; en tapt nettverksrespons kan derfor gi et hull i Vercel uten å endre den kanoniske ordren. `submitted_unverified` betyr bare at v2-ruten kalte Vercels SDK. Historiske ordre tilbakefylles ikke, og Vercel-tall skal ikke brukes som autoritativ ordretelling eller omsetning.
