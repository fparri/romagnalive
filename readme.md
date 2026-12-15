# Romagna Live — 0.1.0-beta.1-rc.3

Progetto indipendente personale Android nativo + PWA PHP, No Libs runtime. Non è Start Romagna ufficiale. Candidata alla beta (RC), non beta approvata né release stabile: verifiche live e APK aperte. Conserva `master_prompt.md` e `docs/api-inventory.md` per riprendere in qualsiasi chat/LLM.

## Android — build su GitHub Actions

Non serve installare Java, Gradle o Android SDK sul tuo PC. Crea un repository privato su GitHub, carica il contenuto dello ZIP full alla radice (inclusa `.github/workflows/build.yml`, non dentro una cartella aggiuntiva). Se l'interfaccia web non carica directory nascoste, crea il file workflow con **Add file → Create new file** e incolla il contenuto del file incluso. Nel repository vai in **Actions → Build Romagna Live → Run workflow → main**. Il workflow parte anche su push main/tag v* e PR; esegue lint/test PHP/JS, configura esplicitamente Android SDK tramite `android-actions/setup-android@v4`, installa e verifica SDK 35/build-tools 35.0.0, compila debug/release, verifica firma debug e produce ZIP web/checksum. Dopo un run riuscito apri il run e scarica artifact `romagna-live-0.1.0-beta.1-rc.3` dalla sezione Artifacts. Estrai l'APK debug e installalo autorizzando il sideload sul telefono. Storico: SDK non trovato nel primo run, corretto e superato; secondo run fallito su shadowing in `MainActivity.java`, corretto in Android.1; esito del run successivo non comunicato. Alpha.2 mantiene la toolchain e aggiunge test di presentazione Java/JS e backend stateless prima dell’APK. Caricare il contenuto dell’intero full (o patch beta.1-rc.3 solo sopra beta.1-rc.2), fare commit e avviare il workflow del nuovo commit. La build completa non è stata eseguita nell’ambiente locale.

Versione: applicationId `it.romagnalive.app`, minSdk 26, targetSdk 34, compileSdk 35, AGP 8.7.3, Gradle 8.9, JDK 17, versionCode 11. Debug firmato con chiave del runner, non garantita uguale tra build: upgrade può richiedere disinstallazione e perdere preferiti. Per firma personale stabile, usa un keystore controllato dall'utente e inserisci i repository Actions secrets `ANDROID_KEYSTORE_BASE64` (file keystore in Base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Mai inserire questi valori nel codice o commit. La firma release è opzionale e gira solo su main/tag non PR. Verifica il certificato e SHA256; conserva backup sicuro della chiave. Non viene creata una chiave release automaticamente. Il workflow non pubblica su Play Store o GitHub Releases. Per build locale, con SDK/JDK/Gradle installati: `cd android`, `gradle assembleDebug assembleRelease lintDebug`. Nessun wrapper incluso: CI installa Gradle; non confondere sorgente con APK.

## Web/PWA

Estrarre `romagna-live-0.1.0-beta.1-rc.3-web-deploy.zip` nella cartella hosting; seguire `install.md`. PHP 8.4, DOM, cURL. Revisione web KISS.1: nessuna directory privata, cache PHP su disco, lock o token applicativo; le vecchie opzioni sono ignorate. Uso personale autenticato, nessun limite globale applicativo. La configurazione è volutamente disabilitata fino a protezione HTTPS/auth e verifica delle condizioni d'uso. Non è necessario alcun backend per l'APK. P2 disattivato per default in entrambe le versioni. Il progetto non include dati reali dell'operatore da ridistribuire.

## Verifiche e limiti

`php tests/run.php`, `node tests/run.js`, lint PHP e `node --check` per JS. `tests/browser.py` (Playwright/Chromium opzionali solo per QA) usa fixture, non traffico live. `docs/tests.md` descrive prove, limiti e matrice. Test live autorizzato sul proprio hosting/dispositivo prima di uso regolare. Gli endpoint empirici possono cambiare; non usare l'app come unica fonte di informazioni essenziali. Il master conserva tutte le API, incluse quelle non attive. Nessun provider alternativo attivo, nessuna licenza del codice dichiarata senza decisione esplicita.

## Evidenza P2 aggiuntiva (15/12/2026)

Probe utente nei tre bacini: 21/21 controlli riusciti; vedere `docs/evidence/p2-*-20261215.json`, master §12 e `docs/tests.md`. Due schede `.news_list` rilevate per Cesena linea 1; campi e validità non ancora collaudati. Avvisi bacino tutti vuoti. Non costituisce collaudo applicativo; build GitHub, PWA e test funzionali P2 restano aperti. Il pacchetto full con suffisso `p2-all-basins-evidence` aggiorna solo documentazione/evidenze; versione software invariata.


## Alpha.2 — affidabilità e UI

Web responsive: sidebar da 1000 px, dettaglio affiancato e filtro a partire da 1200 px, navigazione superiore tablet e inferiore mobile. Arrivi organizzati in un tabellone compatto; Android con palette equivalente, navigazione selezionata e risultati con linee. Attesa al rilevamento, previsto, programmato e scostamento separati. Dopo errore o 90 s niente ETA attuale; nessun countdown inventato. Backoff, `Retry-After`, stop automatico 403 per la vista, calendario prudente, P2 invariato come sperimentale. Zero dipendenze runtime e nessun nuovo endpoint.

Eseguire `node tests/arrival-display.js`, `php tests/run.php`, `node tests/run.js`, `python3 tests/api-stateless.py`. Test Java indipendente da SDK: compilare `ArrivalDisplay.java` e `tests/ArrivalDisplayTest.java` con JDK 17 e usare `shared/fixtures/arrival-display.tsv` (comandi nel workflow). Screenshot utente conservato solo nel full privato; nessun dataset reale nel deploy. Dopo FTP mantenere config.php e chiudere/riaprire tutte le schede/PWA. Collaudo visivo, APK e live ancora aperti.

## Alpha.4 — User First e percorsi d'uso

Altro propone Pianifica viaggio, Capienza e mezzi e Avvisi del bacino; la vista autonoma Località è rimossa, ma fonti e adapter sono preservati. Nel planner scegli partenza e destinazione dai suggerimenti del catalogo per nome/codice (paline omonime distinte); una stringa non selezionata non è un ID valido. Data/ora, risultati e zone distinti; zone non equivalgono a prezzo. Ricerca limitata a un bacino e massimo un cambio alla stessa palina.

Capienza (P2): dopo verifica condizioni/uso autorizzato, `experimental => true` nel config Web oppure P2 nelle impostazioni Android. Altro → Capienza e mezzi carica automaticamente una prima istantanea in memoria; Aggiorna manuale con cooldown 60 s, nessun polling. Filtri locali separati per bacino, linea esatta, ricerca e livello; età del dato ricalcolata localmente quando la vista è aperta, senza richieste. Tabella desktop, schede mobile; M = Metromare. Arrivi alla fermata cerca il codice esatto nel catalogo; Indietro conserva istantanea e filtri. Non implica corrispondenza tra mezzo osservato e corsa futura. Dalla alpha.5, dal dettaglio corsa si consultano le rilevazioni della linea, non si associa il veicolo. Nessun GPS istantaneo, storico o cache persistente dei mezzi.

Riscontro utente sul Web occfix.1: 34 rilevazioni Rimini con stato Normale, Metromare incluso, palina Ravenna-Parenzo E00015 aperta correttamente. Stati Completo/Non disponibile, Android e nuova UI alpha.4 da collaudare. Nessun APK prodotto localmente. Test opzionali `tests/occupancy-browser.py` e `tests/planner-browser.py` con fixture sintetiche; richiedono ambiente browser QA abilitato.

## Alpha.5 — consolidamento dopo il collaudo Web

Ordine arrivi cronologico con fallback programmato; badge M, percorso e Metromare schematici, orari raggruppati, planner con durata e tempo di cambio, preferiti con alias/ordine locale e ultima anteprima fresca già ottenuta. Da percorso si consultano le rilevazioni della linea, non del veicolo ipotizzato. Nessun nuovo endpoint o dipendenza runtime; PHP e parser capienza invariati. Avvisi vuoti: link alla fonte ufficiale. L'associazione ID e interscambi tra paline distinte restano da dimostrare. Asset CSS/JS versionati e verificati con SHA-256: dopo modifiche frontend eseguire `python scripts/stamp_assets.py --write`; CI/package verificano gli hash. Collaudo alpha.5, build APK e PHP DOM restano aperti.

## Alpha.6 — ricerca e planner

La ricerca delle fermate dà priorità a codice esatto, nome esatto e linea intera; non confonde 9 con 19/90 nei dati delle linee. Il planner richiede ancora due paline esplicite; invertile con il nuovo comando, scegli data e ora (selettori nativi Android) e cerca. I collegamenti diretti sono valutati prima di consumare il budget delle coincidenze, i duplicati sono rimossi, e i risultati sono ordinati per arrivo. Stessi limiti di ricerca: nessuna garanzia di tutte le alternative, nessun cambio fra paline diverse, nessun recupero automatico del servizio precedente. PWA: asset versionati; fallback offline limitato alle pagine dell’app, ripresa dopo ritorno dalla cache del browser. Verifiche e limiti in docs/tests.md.

### Alpha.7
Aggiorna anteprima dalla singola scheda Preferiti, senza polling. Pianifica è nella navigazione principale e richiede P2 abilitato. In Metromare su desktop ampio il tabellone resta accanto alle stazioni; i gruppi usano le destinazioni della fonte. Il planner mostra durata di ogni tratta e coincidenza.

## Alpha.8 — planner e UI nativa
Risultati non dominati per partenza (più tardi), arrivo (prima) e cambi (meno); diretti valutati senza il precedente cap di 100 partenze nella finestra. Ricerca esatta, un cambio alla stessa palina; suggerimenti opzionali fino a 8 paline entro 300 m, selezione esplicita, distanza in linea d’aria, nessun percorso pedonale dedotto. Metro compatto per attese numeriche recenti; altre condizioni restano esplicite. Planner con dettagli espandibili e durata formattata; Android campi, CTA, schede, navigazione e tema rivisti. Fonti ufficiali avvisi/corse non garantite sempre raggiungibili. Nessuna nuova API o dipendenza; collaudo UI e APK da eseguire.

## Candidata beta: funzioni e collaudo

- Preferiti → Gestisci preferito → Linea e direzione: filtro esatto della fonte, facoltativo, persistente; una coppia di filtri per palina; arrivi filtrati o tutti. Non genera richieste al salvataggio.
- Esplora → Esplora linee: scegli il bacino, apri le paline associate a una linea; l’ordine alfabetico non è un percorso.
- Android: orari con calendario nativo e invalidazione di risultati obsoleti.
- GitHub Actions: oltre al job build, `browser-qa` esegue test UI sintetici con Playwright, installato solo sul runner di QA. Verificare entrambi i job, non solo il download dell’APK.
- Per promuovere a beta: seguire `docs/beta-gates.md`. Nessun APK presente in questo archivio.


## RC.2 — UI
Icone outline SVG e VectorDrawable locali, azioni più sintetiche con nomi accessibili, stella vettoriale, schede servizi compatte e anteprime Android strutturate. Dati programmati, stati e avvertenze rimangono distinguibili. Nessuna dipendenza runtime; collaudo grafico e APK ancora aperti.

### RC.3 — dati ufficiali e QA
Esplora → Dati ufficiali: sei famiglie Open Data (16 operazioni JSON). Altro → Biglietti e zone, Avvisi di servizio (archivio generale). Esplora linee → Percorsi e varianti. Dettaglio fermata → Zona tariffaria. P2 e autorizzazione necessari per fonti sperimentali; JSON non ancora tutti verificati live, niente prezzi presunti. BusOne escluso dal runtime per ora. GitHub runner fissato a Ubuntu 24.04 per compatibilità Playwright. Deploy completo e verifica nuovo commit/entrambi i job; conservare config.php.

### RC.4 — Mappe e correzioni
`0.1.0-beta.1-rc.4` (code 12): in Esplora → Linee → Percorsi e varianti, o negli orari che includono un tracciato, scegli Mostra mappa / Solo schema. Tile OpenStreetMap caricate direttamente su richiesta, senza API key, solo per il viewport; il provider riceve IP e richieste cartografiche, non la posizione GPS del dispositivo. Uso personale a basso traffico, [policy OSM](https://operations.osmfoundation.org/policies/tiles/), nessuna SLA. Android cache tile locale distinta dall’opzione cache orari, Web cache HTTP normale. Rivendite: ricerca ufficiale disponibile come link di fallback, HTTP 500 sorgente non risolto. CI: fix candidato etichetta Bacino, diagnostica failure; rilancia su nuovo commit. Conserva config.php. Nessun APK o browser end-to-end convalidato localmente.
