# Gate di promozione — 0.1.0-beta.1-rc.3

Questa è una candidata sorgente, non una beta approvata. Il nome non attesta installabilità, conformità o autorizzazione all’uso. Baseline beta.1-rc.2; RC.3 mantiene aperti i gate. Runner Ubuntu 24.04 fissato, esito nuovo run non disponibile.

| Gate | Stato attuale | Verifica di accettazione |
|---|---|---|
| Sorgente e pacchetti | Verifiche locali parziali positive | ZIP integri, hash asset e archivi, test puri, no segreti/dipendenze runtime |
| PHP DOM/cURL | Aperto | CI con PHP 8.4 + DOM/cURL: fixture parser complete; hosting HTTPS autentica e senza scritture |
| Android build | Aperto | GitHub Actions build verde, lint, firma APK, installazione (min 26 e almeno telefono reale), upgrade con stessa firma |
| Browser QA | Aperto | Job browser-qa verde e nessun overflow a 320 px; policy locale impedisce rendering |
| PWA hosting | Aperto | FTP completo, sottocartella, installazione/aggiornamento SW, rollback, offline senza live simulato |
| Live tre bacini + Metro | Aperto | Confrontare arrivi, stati, orari, capienza full/unavailable, paline e planner con fonti autorizzate; registrare timestamp e differenze |
| Privacy e autorizzazioni | Aperto | Verificare condizioni specifiche e permessi, nessuna diffusione di dati non autorizzati |
| Accessibilità e lifecycle | Aperto | TalkBack, font ingranditi, tema chiaro/scuro, tastiera, focus, resume/rotazione, GPS negato/revocato, errori 403/429 |
| Identificativi/cambio fonte | Non dimostrato | Non associare 7113/37113 né capienza a corsa; confronto contemporaneo su più casi e bacini; se non provato mantenere funzione isolata |
| Interscambi | Non dimostrato | Per ogni trasferimento tra paline distinte servono collegamento verificato e tempo appropriato; non derivare solo da raggio |
| Open Data | Aperto | Verificare tutte le 16 risposte JSON effettive e gli ID per bacino; schemi non confermati non promossi |
| Avvisi | Aperto | Fixture e caso positivo live, date e deduplica; link ufficiali sempre disponibili, nessuna equivalenza tra non garantita e soppressa |

## Sequenza di collaudo
1. Commit privato dell’intero full, avvia Actions su quel commit, verifica entrambi i job `build` e `browser-qa`. Se fallisce, conservare il log e correggere senza disabilitare i test.
2. Installare APK verificato e aggiornare Web con ZIP deploy, conservando configurazione e dati locali. Confrontare ricerca esatta, preferiti, arrivi, Metromare, orari, planner e capienza.
3. Verificare i tre bacini, gli stati e gli errori documentati; confrontare il planner con itinerari ufficiali nei limiti del suo algoritmo. Nessun polling di massa.
4. Test offline e ripristino, accessibilità, sicurezza e autorizzazioni. Registrare esiti e blocchi in docs/tests.md. Solo a gate chiusi, nuova release beta approvata con versionCode incrementato.

### Aggiornamento RC.4
Browser QA RC.3: installazione riuscita, test dashboard fallisce su label Bacino. Correzione candidata e diagnostica; attendere nuovo run. Rivendite RN 500 upstream: fallback ufficiale non prova successo API. Gate cartografia: rendering e allineamento su shape reale, viewport, attribuzione, referrer, caching, disconnessione/errore, lifecycle Android e condizioni OSM. BusOne differito.
