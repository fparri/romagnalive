# Roadmap vigente — RC.16

Priorità per valore/costo, non nuove promesse. RC.16 ha consolidato correttezza, storage, MIME, GTFS, packaging e una prima fase di lazy-loading. Tutte le funzionalità P2 preesistenti restano sperimentali; i gate non si chiudono con soli test puri.

| Priorità | Intervento | Accettazione |
|---|---|---|
| P0 | CI completa Android + browser | assembleDebug/Release, lint, test PHP DOM/cURL, parità fixture, browser-qa verdi; firma verificata |
| P0 | Collaudo sorgenti e calendari | tre bacini e Metromare, arrivi senza destinazione, MIME effettivi, corse circolari e short-turn, rimozioni/aggiunte, giorno precedente e DST; niente dati inventati |
| P0 | Hosting/device e aggiornamenti | HTTPS/auth, FTP, SW install/update/rollback/offline, storage pieno e corrotto, export/import, upgrade APK stessa firma, widget e lifecycle |
| P1 | Accessibilità e UX | 320/360/390/430 px, font 200%, tablet/desktop, contrasto, tastiera, focus, TalkBack, navigazione primaria e scroll motivato |
| P1 | Streamlining incrementale | isolare responsabilità MainActivity e app.js, test di comportamento prima/dopo; formattazione separata dalle modifiche funzionali; no framework |
| P1 | Performance | misurare cold start/latency/numero richieste e peso; valutare lazy-loading mappe/planner (ricerca fermate dipende da Plan), rimuovere duplicazioni; target shell totale 100 KiB senza sacrificare accessibilità |
| P1 | P2 e completezza dettaglio | convalida sequenza e schema, mappe OSM su richiesta con licenze; capienza/storico/avvisi/tariffe/rivendite con dati autorizzati; separare stima da osservazione |
| P2 | Ricerca ulteriore | validare geometrie NeTEx e licenza/validità, disponibilità GPS/GTFS-RT originale, interscambi verificati; non attivare senza prove, niente BusOne, push, account o cloud |

Non ampliare il perimetro finché non siano consolidati i primi quattro gate. Il codice contiene planner civile, cammino opt-in, prezzi, storico, coordinate supplementari, link avvisi e backup; non dichiararne collaudo live. Piste precedenti e decisioni restano in inventario/ricerca e nello storico.
