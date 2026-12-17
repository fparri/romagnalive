# Stato corrente — RC.14

Baseline: sorgenti RC.13 consolidate in `0.1.0-beta.1-rc.14`, versionCode 22, 16 dicembre 2026. Candidata sorgente, non beta approvata né stabile. La CI è stata eseguita dall’utente; gli esiti riportati sotto non equivalgono a collaudi su hosting o dispositivo. SDK/Gradle non disponibili in questo ambiente.

## Hotfix di consolidamento RC.14 — 17/12/2026

- Primo run GitHub riferito dall’utente: compilazione Java fallita per parametro lambda `x` duplicato in `planner(int)`; dashboard QA fallita sul prefisso «Verso». Hotfix 1: parametro esterno `catalogResult`; aggiornate cinque aspettative nei tre test browser, senza modifiche alla PWA.
- Secondo run GitHub riferito dall’utente: dashboard fixture superata; Android Javac fallisce in `home()` per `JSONException` non gestita nella lettura `recentStops`; planner-browser fallisce sul nome precedente «Partenza dalle». Hotfix 2: gestione locale dell’eccezione con array vuoto in memoria e avviso, senza modificare lo storage; test planner seleziona esplicitamente `depart` in «Criterio» e usa «Orario» con nome esatto. Nessun test rimosso o timeout aumentato.
- Rieseguiti localmente: sintassi PHP/JS/Python, 6 suite PHP (DOM saltato), 9 suite JS, 4 controlli Python, 9 suite Java pure, parsing dei 21 sorgenti Android (non type-check), coerenza versione/SRI. Build Android/Gradle e browser QA completa non verificabili qui; i due job CI devono essere rieseguiti. Versione 0.1.0-beta.1-rc.14 e versionCode 22 invariati: hotfix di lavoro, non promozione o nuova release installabile.

- Terzo run GitHub riferito dall’utente: `assembleDebug` e `assembleRelease` completati; `lintDebug` fallisce con 2 errori e 64 warning (dettaglio disponibile solo per il primo, `MissingPermission` in `acquireNearby()`). Browser QA: dashboard, planner, desktop (9 viewport), occupancy e maps superati; nearby fallisce sul nome accessibile del pulsante. Hotfix 3: verifica diretta del permesso fine/coarse prima dell’acquisizione, gestione esplicita di `SecurityException` senza soppressione lint; test nearby usa nome accessibile esatto «Cerca fermate vicine alla mia posizione» e verifica anche testo visibile «Vicino a me». Aggiunto step CI solo diagnostico per stampare il report lint completo in caso di errore. Nessuna modifica runtime Web, permessi manifest, dipendenze o versione. Lint, verifica firma, packaging CI e suite nearby completa ancora da verificare.

## Interventi RC.14

- Design System Mobile First RC.13 mantenuto: palette navy/teal chiara e scura, componenti uniformi, focus visibile, responsive, safe-area, nessuna libreria o font remoto.
- Direzione live resa come `Verso [destination]` soltanto quando il campo della singola corsa è valorizzato.
- Direzione programmata derivata dalla sequenza ordinata della variante, con fallback alla label sorgente e disambiguazione dei terminali condivisi. Endpoint con lo stesso stop ID sono trattati come circolari/ambigui anche se le descrizioni differiscono.
- Planner: direzione del trip ricavata dagli ID reali delle fermate iniziale/finale del viaggio; non dalla posizione numerica nell'array.
- Orari: non viene mostrato un titolo «Direzione non disponibile» ridondante quando il capolinea non è noto.
- Android: stessa regola conservativa per gli endpoint e rimozione dell'intestazione direzionale vuota nelle tabelle orarie.
- Documentazione e gate aggiornati per distinguere implementazione, test fixture, CI, QA visuale e confronto live.

## Verifiche locali eseguite

- PHP lint: 10 file senza errori.
- PHP: core 30, capienza 13, Open Data/archivio 38, servizi 17, InfoBus 4, rivendite fixture; DOM e cURL non disponibili, quindi i relativi test completi sono saltati.
- JavaScript: sintassi asset, suite core 24, rank 8 + 3 ordinamento, segmenti 2, planner 55, nearby 11 + 4 filtri, risk 18, risk-date 8, fixture RC8 3/3 e 62 nodi, arrivi/filtri, capienza 19, mappe 14, backup preferiti 17, planner arrive-by/service-day/DST/capolinea 22.
- Python: API stateless 40; parità icone 27 glifi/63 azioni; version consistency 6; SRI 8 asset.
- Java puro JDK 21 con `--release 17`: parser arrivi 16, RouteDirection 13. Gli altri test Java puri del workflow devono essere confermati nella CI.
- `stamp_assets.py --write` eseguito e poi check in sola lettura superato; 8 URL versionati/SRI coerenti.
- ZIP da verificare dopo packaging.

## Limiti e gate aperti

- Il primo run di `tests/version-consistency.py` prima di `stamp_assets.py --write` è fallito per versione non propagata; dopo lo stamping, version consistency e check asset sono passati.
- PHP DOM/cURL assenti; parser DOM e confronto PHP/Java non verificabili localmente.
- Android SDK/Gradle non disponibili: nessun type-check completo, APK o lint. Il parsing Java non equivale a compilazione Android.
- Browser QA locale bloccata in precedenti tentativi da `ERR_BLOCKED_BY_ADMINISTRATOR`; nessuno screenshot browser reale prodotto.
- Nessuna GitHub Actions, firma, keystore, hosting, fonte live o dispositivo fisico verificati.
- Il capolinea è verificato su fixture e logica pura; non è certificato per tutte le varianti live dei tre bacini. In particolare circolari, rami, corse brevi, short-turn e varianti duplicate richiedono confronto con gli orari ufficiali.
- Il giorno di servizio precedente e la conversione DST nel planner restano gate aperti; i test calendario non dimostrano la correttezza end-to-end.

Non disinstallare l'APK esistente per cambiare firma. Non distribuire questa candidata come stabile. Nessun keystore, config privata, segreto o dato live incluso negli archivi.
