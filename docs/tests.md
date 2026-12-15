# Verifiche — 0.1.0-alpha.1

Data: 15/12/2026. **Alpha sorgente, non release stabile.** I TEST 1–5 dell'utente attestano le fonti storiche, non l'app. Nessuna chiamata live riuscita nel container: `curl -I --max-time 5 https://infobus.startromagna.it/` → DNS failure (6). Nessuna richiesta automatica BusOne. L'endpoint autocomplete non era recuperabile dal browser di ricerca; non equivale a indisponibilità lato hosting utente.

## Eseguiti

| Controllo | Ambiente | Esito |
|---|---|---|
| `php tests/run.php` | PHP CLI 8.4.24 | 17 verifiche riuscite: ASMX array/stringa, stati, orari/24+, calendario add/remove, join esatto e alias; DOM skip (modulo assente) |
| `node tests/run.js` | Node 22.16.0 | 8 verifiche riuscite: ore/calendario, planner diretto/cambio/nessuna soluzione (fixture sintetiche) |
| `find web -name '*.php' ... php -l` | PHP 8.4.24 | sintassi PHP verificata; non prova HTTP o DOM/cURL |
| `node --check web/assets/app.js`, `planner.js`, `sw.js` | Node 22 | sintassi JS verificata |
| `java tests/ParseJava.java $(find android -name '*.java')` | JDK locale | 5 file Java analizzati sintatticamente via JavacTask.parse; **nessun type-check Android, build, lint Android o test dispositivo** |
| `python tests/browser.py` | Playwright / Chromium locale | bloccato da `ERR_BLOCKED_BY_ADMINISTRATOR` su localhost prima del caricamento; nessun esito UI/offline positivo |
| ZIP/manifest/XML/YAML | script packaging/parse locale | verifiche strutturali; non prova di build o installabilità |

Il server PHP locale non ha cURL e DOM; l'hosting utente PHP 8.4.28 li aveva durante T4–5. Android SDK/Gradle non disponibili nel container, repo GitHub non collegato. Workflow originale eseguito dall’utente: Prima esecuzione GitHub riferita dall’utente il 15/12/2026: step Android SDK fallito con `sdkmanager: command not found` (exit 127), prima di Gradle. Hotfix CI: `android-actions/setup-android@v4`, Command-Line Tools 16.0 (build 12266719), SDK 35/build-tools 35.0.0, licenze gestite dalla action, verifica esplicita di PATH, android.jar, apksigner e zipalign prima della build. JDK 17/Gradle 8.9/AGP 8.7.3 e versione applicativa invariati. Il secondo run GitHub riferito dall’utente il 15/12/2026 supera il setup SDK e arriva a `:app:compileDebugJavaWithJavac`, ma fallisce su `MainActivity.java:29` (`int cannot be dereferenced`). Hotfix Android.1: nel metodo `more()` il parametro `int a` del TextWatcher nascondeva `JSONArray a`; rinominati array `places` e parametri `start/before/count`, usato `places.length()` e `places.optJSONObject(i)`. Nessuna modifica funzionale o alla toolchain. Il nuovo run dopo Android.1 resta da verificare; nessun APK generato qui. Niente screenshot o installazione PWA dichiarati.

## Hotfix CI — 15/12/2026

- Log utente: `Run sdkmanager 'platforms;android-35' 'build-tools;35.0.0'` → `sdkmanager: command not found`, exit 127. Non è un errore Java/Gradle; presenza effettiva del binario sul runner originario non verificata.
- Correzione del workflow verificata contro documentazione e sorgente della action: https://github.com/android-actions/setup-android/blob/v4/action.yml e https://github.com/android-actions/setup-android/blob/v4/src/main.ts. La action configura il PATH, ANDROID_HOME/ANDROID_SDK_ROOT e i pacchetti richiesti. Scelta CLI 16.0 per mantenere la toolchain JDK 17.
- Rieseguiti localmente: PHP 8.4.24, 17 verifiche positive (DOM skip); Node 22.16.0, 8 verifiche positive; lint 5 file PHP, sintassi 3 file JS, parsing YAML con PyYAML BaseLoader, ordine step e `bash -n` per tutti gli script run: positivi.
- Non eseguiti: action sul runner GitHub, download SDK, Gradle assemble/lint, firma APK, test dispositivo/live. Il nuovo run resta il gate. Non è stata modificata la versione applicativa (hotfix infrastrutturale, non nuova release); codice runtime, inventario API e tre evidenze invariati.

## Casi aperti obbligatori

- CI: GitHub run reale, lint/type-check SDK, APK firmato verificato, prova installazione/upgrade Android 26+ e dispositivo utente, rotazione, ciclo vita, widget, location grant/deny, UI nativa, crash e permessi; test Java/PHP di parità su fixture.
- PHP reale: protezione auth/config, parser DOM su fixture e HTML, TLS/redirect, validazione schema e dimensioni, limiti hosting, retry-after, errori negativi, SSRF/XXE, test sicurezza. Nessun audit completo. Le risposte 403/429 richiedono stop e attesa: backoff e gestione Retry-After ancora da completare in client. KISS.1 rimuove lock, HMAC e cache server: test corrispondenti storici non più applicabili.
- PWA: browser test fixture, HTTPS/auth reale, installazione, offline/cache invalidation, update/rollback, tema, accessibilità 320px, font ingranditi, screen reader, race tra richieste, cancellazione e quote IndexedDB. Nessuna certificazione. Cache dei cataloghi/orari Android e browser ancora da limitare/validare in modo completo; non distribuire cache non autorizzata. Versioni cache e incoerenze cross-file da approfondire.
- Live P0/P1: test mirato su una fermata per bacino, Metromare entrambe direzioni/capolinea, schema vuoto/soppressione, clock/DST, cambi di giornata, calendari per giorno di servizio precedente, orari beyond 24h, assenza rete, timeout e staleness. La selezione date alpha è per service day; non è una ricerca di tutte le partenze del giorno civile. Il filtro orari è per palina e route; non ancora catalogo linee completo con etichette commerciali.
- P2: usare `tests/probe-p2.php` solo su hosting privato/autorizzato, una richiesta utente per bacino, rimuovere dopo prova. Lo script stampa struttura e conteggi, non dump completo, e non va nel deploy. Eseguito dall’utente su hosting nei tre bacini: 21/21 controlli positivi, dettagli in appendice. Verificare journey reale, memoria, diretti/cambio contro il sito, trasferimenti tra paline, ranking, calendario; avvisi scaduti e route condivise; zone, località, fare-zones e fallback. Widget è scorciatoia primo preferito, non mostra ETA live; notifiche non implementate (definire semantica e permessi). Nessuna posizione dei mezzi, capienza o mappa stradale. Preservare registro API e gate condizioni d'uso.

## Appendice: prova P2 lato hosting

### P2 — evidenza hosting utente, Rimini (15/12/2026, 11:25:21 CET)

Probe `tests/probe-p2.php`: 7/7 controlli `ok=true`, dataset `20261214-fc-1797246894-1.14.17`. Risultato completo fornito dall'utente, conservato in `docs/evidence/p2-rimini-20261215.json` (riepilogo diagnostico, non dataset sorgente). Non è un test end-to-end delle app.

| Risorsa | Evidenza | Limite residuo |
|---|---|---|
| journey.json | stops 2950 (tuple 4 campi), trips 2500 (tuple 3 campi), calendar 79 (days/start/end/add/remove) | non osservati valori degli eventi, corrispondenza indici o validità itinerari; test diretti/cambio e date reali da fare |
| autocomplete.json | basin, places; 1841 record; primo name/zone/kind | basin e primary nei singoli record non confermati; integrazione avanzata e deduplica da fare |
| localities.json | source/updated/basin/localities; 187 record name/zone | associazione alle fermate, ricerca e fallback non collaudati |
| fare-zones.json | source/updated/basin/stops; 3572 tuple di 2 elementi | valori e join paline non misurati; non dedurre copertura o prezzi dai conteggi |
| sro_infobus_basin | success=true e data[] vuoto | schema avviso non osservato; serve caso non vuoto |
| get_infobus_linea | Metromare infoBusId 1177; HTML analizzabile, 0 .news_list, risposta diversa da '0' | non dimostra che non esistano avvisi; verificare contenuto positivo, scadenze, deduplica e link |
| sro_fare_zones | success=true, data.status=ok, zones=1, campi partenza/arrivo/source | test A00149→A01175 secondo probe; solo caso positivo a una zona, non tariffa; verificare casi multizona e negativi |

### P2 — consolidamento tre bacini (15/12/2026)

Evidenze diagnostiche fornite dall'utente, archiviate integralmente in `docs/evidence/p2-rimini-20261215.json` (11:25:21 CET), `docs/evidence/p2-ravenna-20261215.json` (11:28:16 CET) e `docs/evidence/p2-forli-cesena-20261215.json` (11:28:39 CET). Versione comune `20261214-fc-1797246894-1.14.17`. 21/21 esiti `ok=true` del probe (7 per bacino): raggiungibilità e struttura di base, non collaudo funzionale delle app.

| Risorsa/conteggio | Rimini | Ravenna | Forlì-Cesena | Totale record |
|---|---:|---:|---:|---:|
| journey.stops | 2950 | 2499 | 2931 | 8380 |
| journey.trips | 2500 | 1732 | 3476 | 7708 |
| journey.calendar | 79 | 96 | 175 | 350 |
| autocomplete.places | 1841 | 1849 | 1947 | 5637 |
| localities.localities | 187 | 201 | 288 | 676 |
| fare-zones.stops | 3572 | 2827 | 3529 | 9928 |
| sro_infobus_basin: elementi | 0 | 0 | 0 | 0 |
| get_infobus_linea: .news_list | 0 | 0 | 2 | 2 |
| sro_fare_zones: zones | 1 | 1 | 1 | non sommabile |

Conteggi sommati per bacino, non entità fisiche univoche; journey.trips non rappresenta corse contemporanee o tutte attive in un giorno. Stessi campi osservati in tutti e tre i probe: tuple stops (4) e trips (3), calendario days/start/end/add/remove; autocomplete name/zone/kind; localities name/zone; fare-zones tuple (2). Non osservati valori degli eventi, qualità dei join zone, copertura, fallback catalogBase o valori di primary. `fare-zones` può includere ID estranei a Infobus: RA 2827 > 2780, FC 3529 > 3441; non assumere corrispondenza universale.

Avvisi linea: Metromare RN infoBusId=1177 (0), RA linea 192 infoBusId=292158 (0), FC Cesena linea 1 infoBusId=860 (2); tutte risposte diverse da '0'. Il caso FC conferma markup `.news_list` non vuoto, NON i campi titolo/data/link, validità temporale o riuscita del parser applicativo: il probe conta soltanto i nodi. Conservare il caso positivo come candidato di test, senza presupporre che resti disponibile. Avvisi bacino: array vuoto in tutti e tre, schema record positivo ancora da osservare. Zone: success=true, status=ok, zones=1 e campi status/zones/partenza/arrivo/source per tutte le coppie del probe (RN A00149→A01175, RA 702290→702730, FC 5160→5970); non prova casi multizona o negativi, non è prezzo del biglietto.

Prossime attività: build GitHub e installazione Android, collaudo PWA HTTPS privata, parità P0/P1; P2 confronto itinerari diretti/cambio con sito, trasferimenti tra paline e hub, calendario/notte/DST, località e join zone, avvisi positivi e scaduti (titolo, data, testo, link, deduplica), calcolo multizona e casi negativi, memoria/prestazioni. Mantenere feature flag P2, gate legali/tecnici, nessun polling massivo. Nessuna nuova fonte GPS/capienza individuata. Non ripetere i probe generali P2 dei tre bacini senza motivo. Notifiche, mappa cartografica e ricerca residua restano in inventario. Aggiornamento solo documentale: nessuna modifica al codice applicativo, versione software alpha.1 invariata, nessuna nuova build/deploy o collaudo live applicativo dichiarato.

## Web KISS.1 — 15/12/2026

- PHP CLI 8.4.24: `php tests/run.php` 17/17; DOM saltato (estensione assente). `node tests/run.js` 8/8 (Node 22.16.0). Lint 5 PHP, sintassi app.js e sw.js OK.
- `python tests/api-stateless.py`: 14/14 verifiche del dispatcher reale in copia temporanea, cURL disabilitato intenzionalmente: config assente, metodo/origine, bacino/azione/ID invalidi, gate P2, catalogo/arrivi/percorso raggiungono il controllo cURL senza directory/token; config legacy con directory inesistente accettato. Verifica assenza scritture nella copia web. Nessuna chiamata a Start Romagna, nessuna attestazione di risposta live positiva.
- `python tests/browser.py`: fixture aggiornata per targetId/tripId senza token; tentativo bloccato da Chromium `ERR_BLOCKED_BY_ADMINISTRATOR` su localhost. Test UI/offline non completato.
- Restano aperti: collaudo hosting con cURL/DOM, update SW da precedente versione, effettivi arrivi/dettaglio/P2, autenticazione hosting e possibile rate limit lato hosting. Il precedente test HMAC/lock/cache server è storico e non più applicabile. Sul 429 il refresh automatico corrente viene sospeso; gestione Retry-After completa non implementata. Nessuna build Android necessaria per questa revisione web; sorgenti Android e CI invariati.


### UI.1 — 15/12/2026
- `php tests/run.php`: 17 OK, DOM skip (estensione assente).
- `node tests/run.js`: 8 OK.
- `python tests/api-stateless.py`: 14 OK, nessuna chiamata esterna.
- `node --check web/assets/app.js` e `web/sw.js`: sintassi OK.
- `tests/browser.py` e nuovo `tests/desktop-ui.py` (fixture sintetiche, 8 viewport): tentati, entrambi bloccati prima del rendering da Chromium (`ERR_BLOCKED_BY_ADMINISTRATOR`). Nessun risultato visivo o funzionale browser dichiarato. Da eseguire in ambiente consentito e verificare sul vero hosting, anche tema scuro, zoom, tastiera e SW.

## Android.1 — 15/12/2026

- Il secondo run GitHub riferito dall’utente il 15/12/2026 supera il setup SDK e arriva a `:app:compileDebugJavaWithJavac`, ma fallisce su `MainActivity.java:29` (`int cannot be dereferenced`). Hotfix Android.1: nel metodo `more()` il parametro `int a` del TextWatcher nascondeva `JSONArray a`; rinominati array `places` e parametri `start/before/count`, usato `places.length()` e `places.optJSONObject(i)`. Nessuna modifica funzionale o alla toolchain. Il nuovo run dopo Android.1 resta da verificare; nessun APK generato qui.
- Verifica locale con JDK 21, `javac --release 17`: estratto il metodo `more()` originale e compilato in una classe temporanea con stub minimi delle firme Android/JSON e dell’app. Prima: exit 1, stesso errore `int cannot be dereferenced`. Dopo: exit 0. È un controllo isolato dei tipi, non compilazione Android reale.
- Parsing sintattico dei 5 sorgenti Java: OK. PHP 17 OK (DOM skip), JS 8 OK, API stateless 14 OK, senza richieste esterne.
- SDK/Gradle non disponibili in locale. Assemble debug/release, lint, firma e installazione restano da verificare sul runner/dispositivo. Il parsing Java non sostituisce il type-check o la build. Web UI.1, inventario, evidenze, workflow e versione applicativa invariati.


## Alpha.2 — 15/12/2026 (baseline Android.1)

- PHP: `php tests/run.php` **30 verifiche riuscite**, DOM 2 controlli saltati per estensione assente. Copre anche soppressione testuale, puntualità testuale senza attese inventate, Unicode, date impossibili, calendari mancanti, header Retry-After valido/invalido.
- Node: `node tests/run.js` **12 riuscite**, planner e calendario; `node tests/arrival-display.js` **15 casi** (45 gruppi di asserzioni) su fixture TSV condivisa, stati/ETA/ordinamento/scadenza.
- JDK: `javac --release 17` e `ArrivalDisplayTest` **15 casi**, 45 gruppi di asserzioni, stesso file TSV. Compilazione/esecuzione reale del solo helper Java puro, non di Android. Parsing sintattico dei 6 sorgenti Java via ParseJava OK, non type-check generale.
- `python tests/api-stateless.py`: **14 riuscite**, copia temporanea, cURL volutamente disabilitato, nessuna chiamata upstream e nessuna scrittura applicativa. PHP lint 5 file, JS syntax tutti i file, YAML workflow OK.
- `python tests/desktop-ui.py` e `python tests/browser.py`: tentati in Chromium, errore `ERR_BLOCKED_BY_ADMINISTRATOR` rispettivamente su `https://romagnalive.test/` e `http://127.0.0.1:18765/` prima del rendering; non aggirato. Nessuna schermata reale o collaudo responsive dichiarato.
- GitHub Actions: aggiunti test helper Java, fixture JS e stateless prima del setup Android, mantenuti build/lint/firma e toolchain funzionante fino a Javac nel log utente. Non disponibili SDK/Gradle locali, esito del run dopo Android.1 non comunicato; nessun APK generato, nessun test live applicativo o device.

### Checklist release da eseguire sul dispositivo/hosting

1. Run GitHub sul nuovo commit: tutti i test, assembleDebug, assembleRelease, lintDebug, apksigner e artifact; verifica versione e certificato.
2. Android: installazione/upgrade, preferiti, back, cambio schermata durante fetch, tema chiaro/scuro, rotazione/font grandi, TalkBack e GPS locale. Test foreground/background/resume senza polling nascosto.
3. Web FTP: config conservato e SW aggiornato; 320/390/768/900/1024/1280/1440/1920 px, zoom 200%, tastiera, focus, sidebar e filtro nello split, no scroll orizzontale, tema chiaro/scuro e PWA offline.
4. Nei tre bacini e Metromare confrontare una fermata/corsa con Infobus: orari e stato, arrivo, soppressione reale se osservabile, No Info, previsto assoluto, errore rete/scadenza, rate limit senza generare carico artificiale. Verificare che il programmato non appaia realtime.
5. P2 solo se autorizzato: calendario effettivo, data di servizio/DST/notte, collegamenti diretti e un cambio, zone multizona e negative, avvisi/località, cache. Nessun risultato negativo del planner equivale a prova che un viaggio sia impossibile.
6. Gate: review condizioni d’uso, sicurezza hosting, accessibilità, cache budget, integrità aggiornamenti e regressioni. Nessuna certificazione WCAG o maturità beta dichiarata.

Controllo aggiuntivo: parser CSS (tinycss2, solo QA) 174 regole senza errori sintattici; contrasto dei quattro colori testuali stati rispetto alla superficie bianca 6,11–7,07:1 e superficie dark #1e2c3c 7,89–9,69:1 (calcolo luminanza WCAG), non audit dell'intera UI. Tutti i blocchi Bash del workflow superano `bash -n`. Ambiente PHP 8.4.24, Node 22.16.0, JDK 21 con target `--release 17` per il test puro.

## Alpha.3 — regressione locale 15/12/2026

Ambiente PHP CLI 8.4.24 (DOM/cURL assenti), Node 22.16.0, JDK 21.0.12.1 con `javac --release 17`, Python 3, Chromium/Playwright dev-only. Nessuna chiamata upstream durante test.

| Comando | Esito |
|---|---|
| php tests/run.php | 30 verifiche, DOM originale saltato |
| php tests/occupancy.php | 9 verifiche pure, 9 verifiche DOM predisposte ma non eseguite |
| node tests/run.js | 12 |
| node tests/arrival-display.js | 15 casi, 3 asserzioni ciascuno |
| node tests/occupancy.js | 14 |
| python tests/api-stateless.py | 16, incl. flag P2 e nessuna scrittura |
| javac --release 17 + ArrivalDisplayTest | 15 casi, 3 asserzioni ciascuno |
| javac --release 17 + OccupancyRulesTest | 18, inclusa tabella isolata con 200 KB VIEWSTATE sintetico, date/DST, stati, età |
| ParseJava | 8 sorgenti, solo parsing, non type check Android |
| php -l, node --check, YAML workflow | OK |
| python tests/occupancy-browser.py | Bloccato da net::ERR_BLOCKED_BY_ADMINISTRATOR prima del rendering; non superato |
| APK/Gradle/lint Android | Non eseguiti: SDK e Gradle assenti |

Fixture HTML interamente sintetica, schema osservato dall'utente; nessuna riproduzione dei dati dei mezzi. Parser Android completo non eseguito; regole JDK e isolamento tabella eseguiti. Verificare su CI PHP con DOM; sul dispositivo e hosting privato (dopo autorizzazione): attivazione P2, GET successive distanziate, record nei tre bacini e Metromare, campo ID veicolo tra fonti e palina esatta, stati sconosciuti/obsoleti, filtri, 403/429, assenza chiamate automatiche, responsive e accessibilità. Nessun join automatico né mappa finché semantica non verificata.

Budget CSS+JS non compressi 48.747 byte circa (sotto 100 KiB).


### Hotfix alpha.3-occfix.1 — Capienza, 15/12/2026
Diagnostica utente su hosting: `Rilevazioni capienza non riconosciute (116 righe scartate; immagine: 116)`. Tabella, intestazioni, bacini e timestamp superano la validazione; il vecchio XPath `./img` richiedeva esattamente un figlio diretto. Il markup grezzo ricevuto dall’hosting non è disponibile: non è dimostrato se le immagini siano annidate, mancanti o multiple. Nuovo parser PHP ricerca discendenti `img` per local-name; Android cerca ricorsivamente. Nomi file noti riconosciuti anche con percorso assoluto/query; nessuna immagine scaricata. Se la cella non contiene esattamente una immagine riconosciuta, conservare l’osservazione valida con `unknown`, non equipararla a `unavailable` ufficiale. Risposta parziale con conteggi PHP, visibili nel frontend aggiornato. Nessuna nuova dipendenza o richiesta. Test DOM aggiunti per wrapper, assenza e ambiguità; esecuzione DOM non possibile localmente (estensione mancante), collaudo hosting ancora necessario. Versione app invariata, hotfix sorgente. Restano aperti filtro esatto per linea, rimozione Località autonoma e ricerca utile nel planner (User First, Zero Dead Ends).

Esiti locali hotfix: PHP capienza 13, JS capienza 14, Java regole capienza 22, PHP base 30, JS base 12, API stateless 16; tutti superati. Test DOM saltati.

## Alpha.4 — consolidamento UX (15/12/2026)
Baseline effettiva occfix.1 full. Evidenza utente Web precedente: 34 righe Rimini, Normale e join E00015 verificati; non prova tutti gli stati o associazione veicolo/corsa.

Eseguiti localmente: PHP 30 controlli core + 13 capienza (DOM saltato), Node 12 core + 15 casi arrivi + 19 capienza (5 nuovi casi filtro esatto), Python 16 stateless, Java 17 15 casi arrivi + 27 capienza (5 nuovi casi), parsing 8 sorgenti Java, lint PHP/JS. Nessuna richiesta live. Parsing non equivale a compilazione Android.

`tests/occupancy-browser.py` aggiornato: primo caricamento, filtro linea, ritorno filtri, una sola GET occupancy, età obsoleta e viewport. Tentativo reale di esecuzione: `net::ERR_BLOCKED_BY_ADMINISTRATOR` alla navigazione verso fixture; test non completato. Nuovo `tests/planner-browser.py` verifica selezione esplicita e omonimi, no ricerca con testo libero, risultato e zone, invalidazione e viewport; predisposto, non eseguito. Eseguire in ambiente autorizzato; non aggirare policy.

Checklist manuale alpha.4: (1) FTP completo e aggiornamento SW, (2) Altro senza Località, (3) capienza apertura/refresh, 9 esclusa 19/90, M, tutti i livelli e obsolescenza anche a schermo aperto, (4) Arrivi alla fermata e ritorno con filtri identici, (5) planner paline omonime, giorni reali, zone non prezzo, (6) avvisi e no risultato, (7) tutte viste a 320/390/768/1024/1440/1920 px, tema chiaro/scuro, focus tastiera, (8) nuova build GitHub e APK su dispositivo. SDK/Gradle e PHP DOM non disponibili localmente.
