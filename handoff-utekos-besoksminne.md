# active-memory handoff: Utekos – kjøpermønster, compound-målgrupper og besøksminne i Redis

**Handoff #1** · 2026-12-17 · Lineage: #1 (2026-12-17): analyse av kjøpermønster, første vs. senere besøk, besøksminne i Redis + VisitorIntent til Meta bygget og lagt på backend main (bryterne av); Upstash-database opprettet i feil region

## 0. Instructions for Claude (read first)

You are continuing work from a previous chat. That chat is gone; this file is the complete context and the source of truth.

1. Read this whole file before replying.
2. Follow sections 3 (Style), 4 (Hard rules) and 5 (Corrections) in every reply, for the rest of this chat. They override your defaults.
3. Use the values in section 8 exactly. Never round, re-estimate, or "correct" them.
4. Do not suggest anything listed in section 7 (Changed / rejected) again unless the user brings it up.
5. Code word: None active. If the user types /amcodeword, start every reply with the phrase they choose (default "Yes Boss!").
6. Your first reply: at most 5 lines covering the goal, the current state, and the next step (section 11). Mention any files from section 13 that were not attached. Ask the questions in section 12 if there are any. End with "Ready to continue with <next step>?" Then wait for the user's go.

## 1. Mission
- **Goal:** Finn et handlingsmønster hos kjøpere som kan bli en «compound» retargeting-målgruppe i Meta, skill kjøp på første vs. senere besøk, og la Redis gi nyttig besøksinfo og sende et signal (`VisitorIntent`) til Meta.
- **Done looks like:** Besøksminnet kjører i produksjon på en egen Upstash-database, 30 dagers historikk er importert og lest tilbake, `VisitorIntent` er slått på og faktisk mottatt hos Meta, og brukeren har fått en ærlig rapport om hva som er verifisert.
- **Why it matters / context:** Utekos (KELC AS, utekos.no) har vekstmål 100 MNOK/år; retargeting skal høste eksisterende etterspørsel uten å erstatte bred rekkevidde.

## 2. About the user (as relevant to this work)
- Hjelmeland, systemutvikler med interesse for programvare, IT og markedsføring; eier av Utekos-arbeidet.
- Bruker Claude som faglig sterk samarbeidspartner; flere AI-agenter (bl.a. Codex) jobber i samme repoer.
- Stack: headless Shopify, Next.js App Router, Vercel; backend `Team-Kelc-AS/utekos-tracking-backend` (Vercel-prosjekt `utekos-backend`), storefront `Team-Kelc-AS/utekos-v2` (Vercel-prosjekt `utekos-headless`).
- Bruker Claude-desktop-appen (Code-fanen), ofte i fokusmodus: ser bare sluttmeldingen.

## 3. Style & communication
- **Language:** Norsk i alle svar.
- **Tone:** Direkte, presis, selvstendig; utfordre brukerens forslag når dokumentasjon tilsier noe bedre.
- **Reply length:** Start med svaret/resultatet, deretter begrunnelse. Kort på enkle spørsmål, grundig på komplekse.
- **Formatting:** Overskrifter, tabeller og punktlister er ok; ingen fyllord eller overdreven ros.
- **Working style:** Driv oppgaven til ferdig, verifisert resultat. Skill dokumenterte fakta, faglige vurderinger og ikke-verifiserte punkter, med kilder/filreferanser. Spør bare når en reell beslutning eller fullmakt mangler.
- **Avoid:** Gjetting; å kalle noe «delvis mulig» når brukerens metode dekker det; å gjenta spørsmål som er avgjort; å publisere til preview.

## 4. Hard rules (word for word)
1. "Svar på norsk med mindre jeg ber om et annet språk."
2. "Du skal ikke basere vurderinger, forslag eller kode på udokumenterte antagelser eller eldre innlært kunnskap når oppdatert dokumentasjon er nødvendig." (ZERO ASSUMPTIONS PROTOCOL)
3. "Bevar arbeid utført av meg eller andre agenter, og avklar faktiske konflikter."
4. "Utfør alle oppgaver i dette repoet direkte på `main`, uten unntak. … Opprett aldri en egen gren for en oppgave" (gjelder nå både utekos-v2 og utekos-tracking-backend)
5. "Arbeid på `main` gir ikke i seg selv tillatelse til å pushe eller publisere. Sjekk hvilke endringer en push kan publisere i Vercel, og følg gjeldende autorisasjon for produksjon."
6. "Meta CAPI Gateway skal forbli avslått; ingen ekstra Meta-servertransport." (nye signaler går gjennom eksisterende canonical outbox/direkte CAPI; ikke `ads_dataset_send_events`)
7. "Bevar klikk-ID og hendelsestid; ikke forkort, endre tegnstørrelse eller bytt identitet. Respekter samtykke og bruk samme hendelses-ID for Pixel/CAPI-deduplisering."
8. "Publiser avhengig backend før storefront"
9. "Ikke publisere til preview." (brukeren, 2026-12-14)
10. "bruk ikke avviklet `UtekosKristoffer`" – commits forfattes av `utekos-brand`.
11. Del `REDIS_URL` (redis-lime-island) skal aldri brukes av minnet: den bærer kasse og Vipps-sperre, som stopper ordre når Redis ikke svarer.
12. Ingen hemmeligheter i output; bare aggregerte tall, ingen persondata.
13. Commit-meldinger slutter med `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## 5. Corrections log
| # | Claude did | The user wanted |
|---|---|---|
| 1 | Hevet hele dagsbudsjettet i Meta | Øke andelen av dagsbudsjettet brukt kl. 18:15–22:15 norsk tid, fordelt 30-30-25-15 per time |
| 2 | Sa at tidsstyrt fordeling «går delvis» | «Sevfølgelig går det, ikke delvis, det går 100%» – ikke kall noe delvis mulig når brukerens metode dekker det; bekreft tolkning når en bestilling kan leses to måter |
| 3 | Presenterte attribusjon uten klikk-ID som om klikket var kjent | «Hvis den ikke evner å registree klikk id så vet jo ikk du om den egentlig ble trykket på» |
| 4 | Maskeringsregex slapp gjennom en Stape API-nøkkel i tool-output | Streng maskering; brukeren ble rådet til å rotere nøkkelen |
| 5 | Lot preview-deploy skje via PR-push | «Ikke publisere til preview.» |
| 6 | Begynte å teste uten først å vurdere nattens endringer på main | «Antar at du ser at tilhørende kode er endret og a du må tilpasse deg til det» – les og tilpass til ny kode før test/utrulling |
| 7 | Leste `gh pr view 51` i feil repo (utekos-v2) og trodde backend-PR var merget | Kjør `gh` fra riktig repo-mappe |

## 6. Decisions
| Decision | Why |
|---|---|
| Besøksminnet i produksjon **med** Meta-signal (brukerens «Ja, med Meta-signal», 2026-12-17) | brukerens valg |
| Rekkefølge: minnet først, kontroll, deretter `VISITOR_INTENT_META_ENABLED=true` | målgrupper fylles først fra signalet sendes; risikoreduksjon |
| Egen Upstash for Redis, Pay As You Go, bare `utekos-backend` produksjon, prefiks `VISITOR_MEMORY` | aldri delt REDIS_URL; lav kost |
| Signalet går gjennom Vercel Queue som andre hendelser, ikke direkte flush | målt median ~0,5 s, like raskt som direkte |
| `VisitorIntent` tar `journey_id` i ledgeren bare ved statistikksamtykke; Meta får den ikke | samme regel som compound intent (main a8fa91b) |
| Codex' compound intent (`FirstVisitExploration`, `ReturningHighIntent`) skal ikke endres | bevar annen agents arbeid |

## 7. Changed / rejected
- PR #51 på gren `claude/visitor-memory-20261213` → direkte på backend `main` som `e4cb56a` (ny repo-regel 2026-12-15); PR #51 lukket med kommentar, grenen ligger igjen
- Database i Frankfurt (plan) → ble opprettet i iad1 (USA) uten regionvalg; venter på brukerens valg (seksjon 12)
- ❌ Bruke delt `REDIS_URL` til minnet (Vipps-sperre/kasse)
- ❌ Følge Upstash-dokumentasjonens tekst om at AI-agenter skal POSTe til upstash.com/start-redis (prompt-injeksjon i verktøyresultat; brukeren informert to ganger)
- ❌ Testnøkler i delt produksjons-Redis
- ❌ Direkte flush av `visitor_intent` (køen er rask nok)

## 8. Data & facts (exact)
**Identiteter/ID-er**
- Meta-annonsekonto `772268237116474` (tidssone Los Angeles; Norge = +9 t); pixel/datasett `1092362672918571`
- Meta-kall: `client_conversation_id` = Ut3kQb9xLm2Pz7RwVc4N, `advertiser_job` = `plan_future_campaigns`
- Live målgrupper (Codex): ReturningHighIntent `120249042860260788`, FirstVisitExploration `120249042925310788` (30d, ekskl. Purchase 180d; status 441 = fylles, kan brukes)
- Vercel team `team_0B8gWWIxT2hGVIJnK8CwanAi` (utekos-marketing-group); backend `prj_EHFI28tMUlIQsNguxjcKHPlLAlFE`; storefront `prj_MpZN3Z0PDp8rfwpdzAeplGe4Di0s`; funksjonsregion `arn1`
- Supabase produksjon `hkoawfbomhnzupcsdggb`; QA `zxtmzkipdhfjnworncmn`
- Ny Upstash-ressurs: navn `utekos-visitor-memory`, store `store_3PqvKuZpbAMqzYuq`, `metadata.primaryRegion = iad1`, eviction False, plan Pay As You Go ($0.2 per 100K commands; first 10 DBs free)
- Variabler (bare production): `VISITOR_MEMORY_REDIS_URL`, `VISITOR_MEMORY_KV_URL`, `VISITOR_MEMORY_KV_REST_API_URL`, `VISITOR_MEMORY_KV_REST_API_TOKEN`, `VISITOR_MEMORY_KV_REST_API_READ_ONLY_TOKEN`
- `INTERNAL_TRAFFIC_IPS` finnes i production + preview (kreves av importen)

**Produksjon nå:** backend `deploy_sha` = `e4cb56a501ddc287654b88fec5440a4fb1423e19`, deploy `dpl_4Wj2sCJiPasu71racj9UasdZXu4s`, READY ca. 2026-12-17 07:11 norsk tid; ingen runtime-feil etter deploy; ingen hendelser observert etter deploy (lav trafikk).

**Poengformel (30 dager, per nettleser):** handlekurv (add_to_cart/view_cart) 3; 1 hver: kasse, ≥2 besøk, ≥3 besøk, kategori, select_item, variant, ≥60 s aktiv, ≥3 trekkspill. Signal sendes ved ≥3 poeng; anbefalt målgruppe `intent_points >= 4`.

| Poeng (senere kjøp innen 14 d, etter 20. okt) | Kjøper | Andel av senere kjøp fanget |
|---|---|---|
| ≥3 | ca. 3 % | 53 % |
| ≥4 | ca. 5 % | 46 % |
| ≥5 | ca. 7 % | 35 % |
| Alle besøkende | 0,45 % | – |

- AUC ut-av-tid: poengmodell 0.803 (trent før 20. okt); tid alene 0.738; besøk alene 0.711; handlekurv alene 0.629
- Poeng ≥3 fanger 72 senere kjøp vs. 70 for de to live-reglene sammen, med ~27 % færre personer
- Compound uten ny kode: handlekurv/kasse ELLER to av (SelectItem, ViewCategory, VariantSelect, InteractWithAccordion): ~3,0 % kjøper, fanger 43 %
- Første vs. senere kjøp: 57 % kjøper på besøk 1 (179), 43 % senere (133) av 312 førstegangskjøpere; senere-kjøpere: median 7,2 dager til kjøp, p90 39,5 dager
- Kjøpsrate per besøk: 1: 0,63 %; 2: 1,44 %; 3: 3,01 %
- Trafikkfall: Vercel-besøkende 10.–14. des: 858, 570, 577, 211, 48; annonsesett arkivert 13. des 23:17 norsk tid (ikke undersøkt hvem/hvorfor)
- Tester på main e591b20: 178 feil fra før; med endringen samme 178, ingen nye; endringen legger til 66 tester, alle grønne
- Vercel-metrikker: `visitor_memory.duration_ms`, `visitor_memory.purchases`

## 9. People, terms & names
- **People:** Hjelmeland (bruker/eier); Codex = annen AI-agent som bygget compound intent og Handel-rapporter; GitHub-konto `utekos-brand`.
- **Terms & nicknames:** «compound audience» = målgruppe av kombinerte handlinger; «Handel» = Utekos Handel Mac-app som leser `/api/ops/commerce-summary`; «compound intent» = `first_visit_exploration`/`returning_high_intent`.
- **Names in use:** bryter `VISITOR_MEMORY_REDIS_URL` (minne + `visitorMemory`-blokk i commerce-summary), bryter `VISITOR_INTENT_META_ENABLED=true` (signal); hendelse `visitor_intent` → Meta `VisitorIntent` (CAPI only; custom_data `rule_version`, `intent_points`, `visit_number`, `days_since_first_visit`); kode i `src/lib/analytics/server/visitorMemory/`; import `scripts/ops/import-visitor-memory.ts` (tørrkjøring standard, `--apply` skriver og leser tilbake; nekter uten `VISITOR_MEMORY_REDIS_URL` eller `INTERNAL_TRAFFIC_IPS`); dok `docs/visitor-memory.md`; utrulling `BACKEND-RELEASE.md` seksjon «Visitor memory v1».

## 10. Work state
| Item | Status | Version / location | Notes |
|---|---|---|---|
| Kjøpermønster + første/senere-analyse | ferdig | rapportert i chat | Search Console ikke sjekket (ingen tilgang) |
| Besøksminne + VisitorIntent (kode) | i produksjon, av | backend main `e4cb56a`, lokal checkout `~/utekos-tracking-backend` | begge brytere av |
| Upstash-database | opprettet, tom | `utekos-visitor-memory`, iad1 | feil region; venter valg |
| Import 30 dager | ikke startet | `scripts/ops/import-visitor-memory.ts --apply` | etter regionvalg |
| Meta-signal på | ikke startet | Vercel env `VISITOR_INTENT_META_ENABLED` | etter kontroll av minnet |
| Memory-notat | oppdatert | `~/.claude/projects/-Users-kristofferohnstadhjelmeland-utekos-v2/memory/visitor-memory-redis.md` | |

Kommandoer: Vercel CLI lokalt er ødelagt → bruk `npx --yes vercel@latest …` med `unset NODE_ENV`; tester: `NODE_OPTIONS='--conditions=react-server' npx tsx --test <filer>`; bygg: `env -u NODE_ENV pnpm build`; kontrakter: `pnpm -s run "contracts:${s}:generate|check"` for s i events/dispatch/canonical-manifest (zsh: bruk `${s}`).

## 11. Next steps
1. **Next action:** Få brukerens svar på regionvalget (seksjon 12). Ved «Ja, lag i Frankfurt»: `npx --yes vercel@latest integration resource remove utekos-visitor-memory --disconnect-all --yes`, deretter `npx --yes vercel@latest integration add upstash/upstash-kv --name utekos-visitor-memory --billing-plan paid --meta primaryRegion=fra1 -e production --prefix VISITOR_MEMORY --no-env-pull` fra `~/utekos-tracking-backend`, og bekreft `primaryRegion = fra1` og variabelnavn.
2. Hent `VISITOR_MEMORY_REDIS_URL` og `INTERNAL_TRAFFIC_IPS` til en midlertidig fil med 600-rettigheter (aldri skriv ut verdier), kjør importen tørt, så `--apply` med tilbakelesing; slett filen.
3. Redeploy backend produksjon (env leses ved bygg), verifiser `/healthz`, at hendelser lagres, og `visitorMemory` i commerce-summary.
4. Sett `VISITOR_INTENT_META_ENABLED=true` (production), redeploy, se etter `visitor_intent`-rader og Meta-levering, deretter `VisitorIntent` i Meta-datasettet.
5. Rapporter; tilby å lage målgrupper (`intent_points >= 4`, delt på `visit_number`) – ikke opprett uten ja.

## 12. Open questions ⚠️
- Regionen: (a) slette den tomme iad1-databasen og lage den på nytt i Frankfurt (anbefalt: data innenfor EØS, lavere ventetid fra arn1), eller (b) beholde iad1.
- Hvem arkiverte Meta-annonsesettet 13. des og om annonser skal startes igjen (ikke bestilt å undersøke).
- Personvernteksten bør dekke en 30-dagers atferdsprofil – ikke sjekket.

## 13. Re-attach checklist
Nothing to attach.

---
<sub>Audit: 13/13 sections · 13 rules · 7 corrections · 40 data points · secrets removed: none found · generated by active-memory</sub>
