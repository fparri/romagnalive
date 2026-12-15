# Changelog

## Web KISS.1 — 15/12/2026

- Richiesta utente: eliminato requisito directory privata, cache PHP su disco, lock e token HMAC. Backend stateless, ID originali validati, auth hosting ancora necessaria; nessun rate limit globale applicativo. Vecchi config compatibili, service worker con namespace aggiornato, refresh automatico sospeso sul 429. Android e workflow CI invariati.
- Registrato problema layout desktop nel master, intervento UI rinviato. Inventario API ed evidenze invariati.

## Hotfix CI SDK — 15/12/2026

- Prima esecuzione GitHub riferita dall’utente il 15/12/2026: step Android SDK fallito con `sdkmanager: command not found` (exit 127), prima di Gradle. Hotfix CI: `android-actions/setup-android@v4`, Command-Line Tools 16.0 (build 12266719), SDK 35/build-tools 35.0.0, licenze gestite dalla action, verifica esplicita di PATH, android.jar, apksigner e zipalign prima della build. JDK 17/Gradle 8.9/AGP 8.7.3 e versione applicativa invariati. Nuova esecuzione GitHub da verificare; nessun APK generato qui.
- Nessuna modifica runtime Android/PWA, API, evidenze, versione o cache. Test locali e limiti in `docs/tests.md`.

## Consolidamento P2 tre bacini — 15/12/2026

- Probe utente: Ravenna 7/7, Forlì-Cesena 7/7, totale con Rimini 21/21. Due nodi avvisi linea Cesena 1; tre casi tariffari positivi a una zona. Evidenze integrali e limiti archiviati, master/inventario/registro test aggiornati. Nessuna modifica applicativa, build o deploy.

## Aggiornamento documentale P2 — 15/12/2026
- Acquisito esito probe hosting Rimini 7/7; preservato riepilogo JSON e aggiornati master, inventario, ricerca e test. Nessun cambio al codice applicativo, nessuna nuova build. Restano aperti collaudo funzionale e probe degli altri bacini.

## 0.1.0-alpha.1 — 15/12/2026
- Prima implementazione sorgente Android/Java nativa e PHP/PWA senza librerie runtime; non ancora build/collaudo Android.
- GitHub Actions abilitato e scelto come percorso di generazione APK; firma debug e release opzionale tramite secrets.
- P0: cataloghi, arrivi generici e Metromare, preferiti, ricerca, dettaglio corsa, refresh foreground, shell PWA.
- P1: GPS locale, filtri, orari programmati, cache opt-in, temi; collaudo, lifecycle, DST e limiti cache da completare.
- P2: adapter avvisi e zone, ricerca località, planner limitato diretto/un cambio, tracciato schematico, widget accesso rapido; sperimentali, probe fonti positivi nei tre bacini ma implementazioni non collaudate live. Notifiche e fonti GPS/capienza rinviate; inventario e decisioni aperte conservati.
- Verifiche PHP/JS e parsing Java; limiti descritti in docs/tests.md.

## 0.1.0-design
Specifiche e reverse engineering dei test utente, senza app. Baseline storica consolidata nel master.
