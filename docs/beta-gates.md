# Gate di promozione — 0.1.0-beta.1-rc.14

Questa è una candidata sorgente, non una beta approvata. Il nome non attesta installabilità, conformità o autorizzazione all’uso. Baseline di lavoro RC.12, con codice e documentazione consolidati in RC.14. Build, browser QA e collaudo reale restano aperti. Runner Ubuntu 24.04 invariato.

| Gate | Stato attuale | Verifica di accettazione |
|---|---|---|
| Sorgente e pacchetti | Verifiche locali parziali positive | ZIP integri, hash asset e archivi, test puri, no segreti/dipendenze runtime |
| PHP DOM/cURL | Aperto | CI con PHP 8.4 + DOM/cURL: fixture parser complete; hosting HTTPS autentica e senza scritture |
| Android build | RC.14 FIX 2: assembleDebug/Release OK in CI; lint non superato | GitHub Actions build verde, lint, firma APK, installazione (min 26 e almeno telefono reale), upgrade con stessa firma |
| Browser QA | RC.14 FIX 2: 5/6 suite verdi in CI; nearby non superata | Job browser-qa verde e nessun overflow a 320 px; policy locale impedisce rendering |
| PWA hosting | Aperto | FTP completo, sottocartella, installazione/aggiornamento SW, rollback, offline senza live simulato |
| Live tre bacini + Metro | Aperto | Confrontare arrivi, stati, orari, capienza full/unavailable, paline e planner con fonti autorizzate; registrare timestamp e differenze |
| Privacy e protezioni | Riuso personale confermato; protezioni da collaudare | Attribuzione, limiti richieste, HTTPS/auth, GPS esplicito, nessuna diffusione pubblica non autorizzata |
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

### RC.5
Gate prossimità: GPS reale preciso/approssimato, permesso negato/revocato, provider assente, timeout e ritorno da background, tre bacini e cache, nessuna posizione nei log o in rete. Test puri positivi; nuovo browser fixture e APK da eseguire in CI.

### RC.7 — gate aggiuntivi (16/12/2026)
Rivendite online: rimuovere i vecchi asset RC.6, verificare PHP e Android sul servizio ufficiale, geolocalizzazione con consenso e ricerca per fermata, assenza di scritture runtime. Matching: verificare con corse reali la corrispondenza di codice fermata, linea, bacino, giorno, orari programmati, destinazione e sequenza; non assumere equivalenza tra hash segnalazione e tripId. Casi parziali e ambigui devono restare prudenti. Gate build, UI e collaudo hosting ancora aperti (stato storico; riuso personale confermato in RC.8).

### RC.8 — gate correnti, prevalgono sullo storico

Test RC7 dall'hosting su tre bacini, Martini, InfoBus e rivendite online superati; acquisiti casi reali di matching F018 e tratta parziale RN9. Ripetere i test sulla candidata RC8, in particolare parser HTML InfoBus in CI e sul sito, selezione paline abbreviate/omonime, avvisi visibili solo quando pertinenti, filtro territoriale/numero linea, allegati ufficiali, UI e gesture reali. Confermare i job CI e APK installabile; non attribuire automaticamente gli avvisi InfoBus alle singole corse in assenza di evidenze sufficienti. L'utente ha esplicitamente confermato il riuso delle fonti per il progetto, non riproporre come gate. Attribuzione e protezioni dei servizi restano invariate.

### RC.9 — priorità
Confermare CI/DOM/cURL, APK reale e browser QA. Casi cambio giorno oggi/domani, dettaglio aperto da lista precedente, tratto incoerente, destinazione assente, cache orari offline e scadenza annotazioni planner Android/Web anche dopo sospensione: logica parzialmente coperta da test puri; prove UI/device restano aperte. PHP hosting aggiornato almeno 8.4.27, preferibilmente ultima patch.

## RC.10 — nuovi gate
- Firma: impronta attesa configurata, upgrade APK stessa firma e preferiti preservati; backup/import su entrambe le piattaforme, duplicati e file errati. Nessuna disinstallazione automatica.
- Parser: confronto PHP/Java sulla fixture arrivi (CI con DOM), test estesi adapter capienza/InfoBus e decoder Android su dispositivo.
- Tempo: fixture cambio giorno di servizio e DST nel planner/orari, non solo presentazione.
- SW: due finestre, aggiornamento disponibile, chiusura/riapertura, versioni shell/asset coerenti, auth negata, rollback e offline.
- GPS: callback null, negazione/revoca, API 26/30+, timeout, cancellazione e race.
- UX: verifica professionale, semplice e piacevole, accessibilità, tempi e passaggi. P2 non dimostrato resta disabilitato.


### RC.11 — integrazione fino alla fase 05

- Planner `Arriva entro`: test sintetici JavaScript e helper Java; confrontare output con dataset reali e testare arrivi programmati oltre mezzanotte, ora legale e ora solare. La finestra è limitata a 180 minuti; non promettere copertura maggiore.
- Preferiti duplicati: testare più filtri sulla stessa palina, merge backup, rinomina, ordinamento, aggiornamento e anteprima senza collisioni; verificare Android widget su launcher e dimensioni differenti.
- Recenti: test persistenza locale, ripristino ultima sezione, record invalidi/cancellati dal catalogo e cancellazione dati. Nessun invio al server.
- Condivisione: PWA su origin root e sottocartella, link con stopId sconosciuto/duplicato, parametri malformati; Android invia riferimento testuale.
- Versione: verificare `stamp_assets.py`, PHP APP_VERSION, BuildConfig, user-agent, SRI, SW, artifact name e versionCode crescente.
- HTML capienza/InfoBus: fixture strutturali positive; ancora richiesto test adapter end-to-end con PHP DOM/cURL e Android runtime, inclusi HTML mutato e risposta parziale.
- Widget e planner Android richiedono build/lint SDK: i test di parsing sorgente non equivalgono a type-check.
- UX: browser-qa su CI e test device 320px, font 200%, TalkBack, contrasto, tastiera, rotazione, stato SW e update multi-finestra.
- Non associare capienza a corsa, non introdurre interscambi automatici o tracking senza matching/fonte verificati.


### RC.13 — UX Mobile First e direzioni

- Verificare su browser e dispositivo i viewport 320×640, 360×800, 390×844, 430×932, tablet e desktop; documentare scroll necessario per ogni schermata, niente overflow orizzontale, CTA primaria raggiungibile, safe-area e barra inferiore non sovrapposta.
- Confrontare screenshot reali prima/dopo di Preferiti, Esplora, dettaglio fermata, Pianifica, Metromare, Altro e Impostazioni. Controllare font scaling, zoom 200%, tastiera, focus, TalkBack e contrasto. Il CSS implementato non sostituisce la verifica visuale.
- Direzione live: `destination` deve corrispondere al capolinea indicato da Infobus; testare campi presenti, vuoti e record parziali. Non dedurre se vuoto.
- Direzione programmata: verificare `variant.stops[0]` e `variant.stops[last]` su linee bidirezionali, circolari, ramificate e varianti brevi; label duplicate, endpoints mancanti e varianti con stesso terminale. Confrontare con percorso ufficiale Start Romagna.
- Planner: capolinea mostrato nel dettaglio della tratta deve provenire dall'esatto trip selezionato; non confondere con fermata di discesa o destinazione utente. Parità Android/PWA.
- Verificare che nuove label «Verso …» non alterino filtri preferiti, matching corse non garantite, accessibilità o layout stretto.


### RC.14 — design system e direzione contestuale

- Verificare che il capolinea live venga mostrato soltanto quando `destination` è valorizzato e riferito alla singola corsa; controllare record vuoti, parziali e destinazioni non riconosciute.
- Per varianti programmate confrontare headsign/label ufficiale e sequenza ordinata; testare linee bidirezionali, circolari, ramificate, corte, endpoints con ID uguali ma nomi differenti, nomi uguali con ID differenti e terminali condivisi. Non inferire da `direction_id` quale sia il nome del capolinea.
- Nel planner il capolinea deve appartenere all'esatto trip, non alla sola route; verificare che la destinazione selezionata dall'utente resti distinta dal terminale del mezzo.
- Il mobile gate deve registrare scroll e motivo: 320×640, 360×800, 390×844, 430×932; primo viewport e CTA, tastiera, safe-area, zoom/font scaling e nessun overflow orizzontale. Liste e risultati estesi possono scorrere.
- Confermare in CI la build e i test `RouteDirection`; browser/device visuale e confronto con fonti Start Romagna restano necessari.

**Aggiornamento CI RC.14 (17/12/2026):** secondo run riferito dall’utente: dashboard fixture verde; Javac e planner-browser rossi per gli errori documentati in `docs/status.md`. Hotfix 2 preparato, riesecuzione dei job necessaria; nessuna promozione.

**Aggiornamento CI RC.14 FIX 3 (17/12/2026):** terzo run riferito dall’utente: compilazione Debug/Release OK, lint 2 errori/64 warning, 5 suite browser OK e nearby fallita. Applicate correzioni mirate; diagnostica lint completa a console se fallisce. Nessun gate di promozione chiuso senza nuovo esito CI e collaudi richiesti.
