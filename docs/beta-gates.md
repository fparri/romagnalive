# Gate di promozione — RC.16 (0.1.0-beta.1-rc.16)

Candidata sorgente, non beta approvata. Solo le evidenze RC.16 valgono per la promozione. Gli esiti CI di RC.14/RC.15 sono storico, non prova dell'attuale versione.

| Gate | Stato | Criteri di accettazione |
|---|---|---|
| Sorgente/package | Verifica locale | FULL e deploy integri, allowlist, checksum, versionCode/versionName/SRI coerenti, nessun segreto, No Libs |
| PHP | Aperto | PHP 8.4.x aggiornato con DOM/cURL, fixture/parità complete, header MIME reali/errati, redirect, errori 403/429/5xx, limiti; auth hosting e nessuna persistenza |
| Android | Aperto | Build Debug/Release, lint, installazione minSdk 26 e device reale, firma e upgrade senza perdita di dati |
| Browser QA | Aperto | Tutte le suite GitHub Actions, incl. capienza lazy-load, storage negato, back/race, viewport 320–430, desktop |
| Live tre bacini + Metro | Aperto | Confrontare timestamp, orari, paline/ID, destinazioni vuote, capolinea, stati e corse reali; no inferenze da capienza |
| Calendario/planner | Aperto | Fonte reale, IDs mancanti vs vuoti, date/exception, giorno civile/precedente, DST, Arriva entro, max un cambio e cammino opt-in chiaramente stimato |
| UX/accessibilità | Aperto | Font/zoom 200%, contrasto, safe-area, tastiera/focus/reader, orientamento, CTA e scroll necessario, screenshot reali |
| Privacy/security | Aperto | Autenticazione dell'intera cartella, config/src protetti, header CSP frame-ancestors anche app.html, HTTPS, no cache login, GPS esplicito, OSM attribution/caching/referrer, condizioni fonti |
| Lifecycle/offline | Aperto | Storage pieno/corrotto, snapshot non attuale dopo errore, resume/race, offline opt-in, SW install/update/rollback e cache scope, FTP rollback |
| Backup/upgrade | Aperto | Export/import reale interoperabile, same certificate, file corrotto, alias/filtri/ordine duplicati, widget launcher |
| Performance | Aperto | Misure su device, APK <1 MiB e CSS+JS <=100 KiB obiettivi non attestati, ricerca 10k, massimo 1 richiesta/60s salvo refresh esplicito limitato |
| P2 | Aperto | Open Data 16 risposte, storico/avvisi e matching su fonti live, tariffe zone/prodotti, capienza, rivendite, coordinate e mappe reali. Funzioni isolate/opt-in finché non verificate |

Sequenza: eseguire i due job CI, verificare firma e hash, backup dei preferiti, deployment protetto, diagnostica privata a richieste limitate e collaudo manuale su device/browser/hosting, documentare i risultati. Non usare fixture o semplice parsing Java come prova di installabilità. Non distribuire in produzione se i gate richiesti non sono chiusi. Storico integrale in docs/history.md; matrice minima obbligatoria nel master.
