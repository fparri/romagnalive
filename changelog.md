# Changelog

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
