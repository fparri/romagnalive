# Verifiche RC.16 — 18/12/2026

Esecuzione locale sulla candidata finale, non CI o collaudo live. PHP CLI 8.4.24 (ambiente test, non produzione; DOM/cURL assenti), Node 22.16.0, OpenJDK 21.0.12.1 con javac --release 17, Python 3. Sorgente RC.15 preservato. Nessuna chiamata a Start Romagna, OSM, account o hosting reale.

| Verifica | Comando / risultato effettivo |
|---|---|
| PHP syntax | `find web tests -name '*.php' ... php -l`: 24 file senza errori |
| PHP regressioni | run, occupancy, official, service, rc15, rc16, notice, retailers: passate le parti eseguibili; RC16 30 asserzioni (26 classificazione MIME condivisa, 2 GTFS, 2 calendario). Due test RC16 destinazione DOM e altri rami DOM saltati. |
| JavaScript | `node --check` asset/SW; 11 suite workflow, tutte verdi. RC16 10 assert + 8 loader su DOM simulato (SRI, deduplica, errore/retry, generation, riuso). |
| Java puro | 11 suite in workflow: tutte verdi con target 17; RC16 33 assert (26 MIME, 2 GTFS, 2 destinazioni vuote/assenti, 2 direzioni circolari, 1 snapshot stale). |
| Java syntax | `java tests/ParseJava.java android/app/src/main/java/it/romagnalive/app/*.java`: 25 file OK, **non** type-check Android. |
| Python | retailers.py, api-stateless.py (40 check), icons.py (27 glifi, 63 label), version-consistency.py (6 check): OK. |
| Versione/SRI | `python scripts/stamp_assets.py --write` e poi check: 8 URL versionati + SHA-256 coerenti; versionCode 24. |
| Browser | `python tests/dashboard-browser.py`: FAIL ambientale `Page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR` su https://romagnalive.test/ prima delle asserzioni; nessuna verifica visuale. |
| Android build/lint/firma | SDK e Gradle non disponibili; non eseguiti. Nessun APK prodotto. |
| Live/hosting/device | non eseguiti; PHP cURL e DOM assenti. Diagnostico privato standalone opzionale `romagna-live-0.1.0-beta.1-rc.16-test-rc16.php`: max 3 chiamate ASMX catalogo, solo conteggi, stop 403/429; non sostituisce collaudo live. |
| Performance | CSS+JS complessivi 172804 byte (168,75 KiB), asset capienza 7138 byte (6,97 KiB) differito dalla valutazione iniziale; shell CSS+JS eager 165666 byte (161,78 KiB), escluso precache SW che resta completo. Budget totale 100 KiB NON raggiunto. Non misurati cold start, latenza, memoria, APK o paint. |

Le regressioni sono eseguite nuovamente dopo le modifiche RC.16, non inferite dalla RC.15. I test negativi MIME usano fixture sintetiche, non una conferma degli header upstream. Le funzioni opzionali restano separate, no nuova dipendenza runtime. Gli esiti precedenti sotto sono esclusivamente storici. Ripetere tutti i gate nel workflow CI su GitHub e su ambiente reale; refactoring esteso subordinato a build/QA verde. Script di test completi nel workflow, packaging in scripts/package.py.

# RC.15 — evidenze storiche

RC.15: eseguire php tests/rc15.php, node tests/rc15.js, Java Rc15Test con HtmlTree/RiskMatch/FarePrices/RideHistory/GtfsStops. CI estesa. Dati reali usati offline esternamente al pacchetto; report in status. Probe RC15: solo in area privata protetta, ?run=1, cancellare dopo uso; massimo tre richieste (tariffa, storico, capienza).

# Verifiche RC.6 — 16/12/2026

- PHP lint; core 30, capienza 13, Open Data/archivio 38, servizi 17 (incluse fixture Martini e negativi). DOM/XML non disponibile localmente: relativi test saltati; cURL e live hosting non collaudati.
- JavaScript sintassi e suite core/planner, arrivi/filtri, capienza, prossimità, mappe: verdi. Python API stateless 31 e catalogo 335 identico tra piattaforme: verdi. Icone 21/55 parità verificata. Java JDK 17: parsing 14 sorgenti (non type-check Android); arrivi, capienza 27, JourneySearch 65, StopSearch 11 + 11 distanza, MapMath 10: verdi.
- Browser `maps-browser.py` tentato: navigazione bloccata dall’ambiente (`ERR_BLOCKED_BY_ADMINISTRATOR`), prima delle asserzioni. Build Android, lint SDK, test dispositivo e server PHP live non certificati. Nuovi test integrati in CI; non inferire esito browser o APK da lint. Tratti parziali simulati, non osservati live. Catalogo parziale, non test di copertura territoriale. RSS fixture contiene due titoli reali e caso negativo sintetico.

# Verifiche RC.5 — 16/12/2026

Baseline RC.4 + browser fix V2; utente conferma conclusione build. Non disponiamo del log completo o APK della RC.4. RC.5 non ancora verificata su GitHub.

| Verifica locale | Risultato |
|---|---|
| PHP CLI 8.4.24 | lint di tutti i file; core 30, capienza 13, Open Data/archivio 38; DOM saltato, cURL assente |
| JS Node 22 | sintassi, core/planner esistente, arrivi/filtri, capienza 19, map geometry 14, tutti verdi; nuova prossimità 11 fixture condivise + 4 filtri |
| Java JDK 17 | arrivi/filtri, capienza 27, JourneySearch 65, StopSearch 11 + 11 fixture prossimità, MapMath 10: verdi |
| Android | parsing 13 sorgenti Java (solo sintassi, non type-check); SDK e Gradle assenti, non compilato APK |
| Python | compilazione sintattica, 24 test API stateless e parità icone 20/50, SRI 6 asset verificata |
| Browser | nuovo nearby-browser.py tentato, Page.goto ERR_BLOCKED_BY_ADMINISTRATOR; nessun esito funzionale locale. I 5 test RC.4 restano attivi con patch V2 integrata. |

Nessuna chiamata live a Start Romagna, BusOne o tile OSM. Fixture browser verifica GPS negato/timeout, catalogo parziale, raggi, ritorno contestuale e callback obsoleto; esecuzione CI necessaria. Gate Android fisico, PWA hosting, autorizzazioni e cache/lifecycle reali ancora aperti. Asset CSS+JS 110641 byte (~108.05 KiB), oltre obiettivo 100 KiB già superato dalla RC.4; nessun minificatore aggiunto, debito da ridurre in ciclo mirato. VersionCode 13. Nessuna dichiarazione di beta approvata.

---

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

## Alpha.5 — 15/12/2026

Baseline alpha.4 full effettivo, screenshot utente in `docs/evidence/alpha4-user-review.md`. Test locali: PHP core 30/30 e capienza 13/13 (test DOM saltati: estensione assente); JS core 17/17; capienza JS 19/19; stateless 16/16; Java capienza 27/27; presentazione Java e JS 15 casi × 3 verifiche più 7 regressioni per implementazione (ordine 49 Curiel, mezzanotte, stale e M). Javac --release 17 per classi pure e test; parse syntax degli 8 sorgenti Android (non typecheck). PHP lint, Node check, YAML parse, CSS parse; SRI e versione cinque asset verificati da `scripts/stamp_assets.py`. Browser `tests/desktop-ui.py` tentato: `ERR_BLOCKED_BY_ADMINISTRATOR` su origine di test, prima del rendering; non aggirato. Nessun SDK/Gradle locale, APK/lint completo non eseguito. Nessuna chiamata automatizzata live da codice di test. Ricerca pubblica web separata.

Checklist alpha.5: upload completo, verificare console SRI/SW e footer; preferiti alias/riordino persistono, nessun polling multiplo, anteprima scade; 49 Curiel no-info precedente alla previsione successiva; header e split-view allineati; badge M; percorso paline e ritorno; da percorso rilevazioni filtrate sulla linea, nessuna falsa associazione ID; orari con più destinazioni, duplicati e >24h; planner durata 34 min/cambio 12 min sul caso sintetico equivalente; avvisi vuoti con link; verificare viewport, tema, tastiera, build GitHub e APK. Test Android/PHP DOM completi, browser e collaudo live ancora aperti.

## Alpha.6 — 15/12/2026

Baseline: ZIP full alpha.5, ultimo collaudo utente alpha.4. PHP core 30, capienza 13 (DOM non disponibile); JS core 27 controlli contati più vettore di 8 casi rank, arrivi 15 casi ×3 +7, capienza 19; Python stateless 16; Java helper arrivi 15 casi ×3 +7, capienza 27, JourneySearch 11, StopSearch 8. Test stress: 99 partenze con cambio, 1600 candidati ciascuna e un diretto successivo, alpha.5 JS restituisce [] mentre alpha.6 JS/Java restituiscono il diretto. Dataset sintetici; test dopo 24:00, cambio minimo 3 min, massimo 90 min, duplicati e tempi malformati. Parsing 10 sorgenti Java (solo sintassi), PHP lint 6, JS check, YAML/Bash/CSS 196 regole e SRI 5 asset OK.

Test planner-browser.py tentato, bloccato da ERR_BLOCKED_BY_ADMINISTRATOR prima del rendering; scenario inversione e invalidazione predisposto ma non eseguito. Nessun aggiramento. Android SDK/Gradle non disponibili: nessun APK, type-check completo o lint Android. Nessuna richiesta applicativa live eseguita; DOM completo in CI/hosting.

Checklist: aggiornamento FTP alpha.6 e controllo versione/SRI, ricerca linea 9 (19/90 escluse come linea, possibili match nome/codice), selezione paline omonime, scambio origine/destinazione e ricerca aggiornata, tastiera, date picker/time picker Android, orari oltre mezzanotte, ritorno da cronologia browser, capienza/arrivi/avvisi regressione, tre bacini e build APK su GitHub. I limiti del planner (100 partenze, 180 min, 1 cambio alla stessa palina, servizio giorno precedente non automatizzato) restano espliciti.


## Alpha.7 — 15/12/2026
Baseline: archivio full alpha.6. Test locali: PHP core 30/30 e capienza 13/13 (DOM non disponibile), API stateless 16/16; JS core 24 controlli + 3 ricerca, 8 casi rank, 2 nuovi casi segmenti viaggio, arrivi 15 casi ×3 +7, capienza 19; Java puro arrivi 15 casi ×3 +7, capienza 27, JourneySearch 11, StopSearch 8; parsing dei 10 file Java (non typecheck Android), lint PHP e sintassi JS, YAML e CSS. `python tests/dashboard-browser.py`: Chromium ERR_BLOCKED_BY_ADMINISTRATOR prima del rendering; test non completato. `tests/planner-browser.py` aggiornato alla nuova nav e grafico, non eseguito. Nessun APK/Gradle/SDK locale. Backend e fonti invariati; nessuna interrogazione automatica delle fonti.
Checklist reale: preferiti multipli, prima apertura senza GET, aggiornamento manuale singolo, scadenza 90 s anche cambiando schermata, errore e ripresa, nessuna polling dashboard; Metromare selezione 17 stazioni, pannello affiancato a 1200 px, gruppi per destinazione, ritorno mobile; 320 px/zoom e tastiera; planner dal menu primario, cambio bacino, P2 disattivato/attivo, grafico durate diretto/cambio/notte, data/ora e filtri. Verificare su hosting reale, Android installato e CI.

## Alpha.8 — 15/12/2026
Baseline: full alpha.7 verificato. Collaudo precedente utente Web descritto in `docs/evidence/alpha7-user-review.md`. Eseguiti: PHP core 30 + capienza 13 (DOM saltati), backend stateless 16, JS core 24 + 3 ranking + vettore 8 + 2 grafico + 55 nuove verifiche (50 confronti con definizione esaustiva di dominanza), JS arrivi 15 casi ×3 +7, JS capienza 19; Java puro JourneySearch 65, StopSearch 11, arrivi 15 casi ×3 +7, capienza 27. Test nuovi: scenario San Vito sintetico equivalente, diretto oltre 100 partenze, esclusione delle alternative dominate e parità, distanze/geometrie invalide, durata. PHP lint 6, Node syntax, parsing sintattico dei 10 file Java (non typecheck), YAML e 7 blocchi Bash, CSS 249 regole top-level, SRI cinque asset. CSS+JS 80.633 byte non compressi (misura dopo ultimo intervento UI). Backend web invariato. Nessun traffico live applicativo nei test.

Browser `tests/dashboard-browser.py` e `tests/planner-browser.py` tentati con fixture: entrambi `net::ERR_BLOCKED_BY_ADMINISTRATOR` alla navigazione prima del rendering; nessun aggiramento. Android SDK/Gradle non disponibili, APK non generato, type-check Android e lint in GitHub da eseguire. Nessun collaudo grafico dichiarato. Test QA browser aggiornati per Metro compatto, vicine, espansione, swap e zone. Manuale: Metro Pascoli e capolinea, gruppi/stato scaduto, paline tecniche espandibili e ritorno; planner caso San Vito, alterna palina vicina esplicitamente, nessun risultato non implica assenza, date/ore, zona, dettagli espandibili, 320px/zoom/desktop e temi; Android icone nav e target, font grandi/TalkBack, campi, CTA, preferiti, star, data/ora, Metro e orari, avvisi P2 on/off, verifica APK. Fonti ufficiali linkate senza nuova API. Intercambi tra paline distinte e ricerca multi-palina automatica non implementati: richiedono dati di accesso pedonale e ulteriori verifiche.

## 0.1.0-beta.1-rc.1 — verifiche locali 15/12/2026

Baseline alpha.8, nuova candidata non approvata. PHP CLI 8.4 (DOM/cURL assenti), Node, JDK con `javac --release 17`; nessun SDK Android/Gradle locale. Eseguiti `php tests/run.php` (30), `php tests/occupancy.php` (13), `python tests/api-stateless.py` (16): verdi, fixture DOM esplicitamente saltate. `node tests/run.js` (17 + totale 24, 8 rank + 3, 2 segmenti, 55 planner), `node tests/arrival-display.js` (15 casi x3, 7 ulteriori, 10 filtri preferiti), `node tests/occupancy.js` (19) verdi. Java puro: ArrivalDisplay (15 casi x3, 7 ulteriori, 10 filtri preferiti), OccupancyRules (27), JourneySearch (65), StopSearch (11) verdi. `ParseJava` su 10 file OK, **solo sintassi**, non type-check Android. Lint PHP/JS, parsing YAML/Python e 256 regole CSS top-level OK. Asset CSS+JS 86.336 byte (~84,3 KiB), budget 100 KiB. SHA-256 asset verificato dallo script. Nessuna chiamata live.

`python tests/dashboard-browser.py`: FAIL ambientale al primo `page.goto` con `net::ERR_BLOCKED_BY_ADMINISTRATOR`, nessuna asserzione UI eseguita. Non aggirato. Nuovo job `browser-qa` GitHub con Playwright QA-only e browser sintetico: non ancora eseguito. APK, hosting, visuale/accessibilità Android/Web, verifica condizioni e gate in `beta-gates.md` aperti. Il workflow non promuove automaticamente la beta. Filtri di preferiti: fixture condivisa `favorite-filter.tsv`, confronto esatto NFC/trim/case, linea 9/19/90, destinazioni non parziali, Unicode, vuoto. UI browser aggiunta per filtro e catalogo linea; non attestata localmente.


## RC.2 — UI iconografica
- `python tests/icons.py`: 20 geometrie vettoriali Web/Android e 44 associazioni etichetta/azione coerenti; risorse Android XML parseabili.
- Regressioni eseguite: PHP core 30 e capienza 13 (DOM skip), API stateless 16, JS run/arrivi/capienza tutti positivi, Java puro JourneySearch 65, StopSearch 11, OccupancyRules 27, ArrivalDisplay 15 casi + 7 regressioni + 10 filtri.
- `node --check`, parsing Java 10 file (non type-check Android), verifica SRI 5 asset OK. Test browser dashboard esteso alle icone/etichette, tentativo bloccato da ERR_BLOCKED_BY_ADMINISTRATOR prima del caricamento. Non verificato il rendering. SDK/Gradle non disponibili; nessun APK.
- Backend e evidenze immutati; gate beta invariati.

## RC.3 — 15/12/2026
Baseline full RC.2. PHP core 30, capienza 13, Open Data/archivio 38 (fixture DOM saltate in tutti i test: estensione assente); API stateless 24, nessuna richiesta esterna. JS core 24 (17 sottoinsieme), 8 rank+3, segmenti 2, planner 55, arrivi 15×3+7+10, capienza 19. Java puro arrivi 15×3+7+10, capienza 27, JourneySearch 65, StopSearch 11. Icon parity 20 glyphs/50 action labels. Lint PHP 7, sintassi JS, parsing Java 11 file (non typecheck). SRI 5 asset OK. Test browser capienza esteso ad altezza azione/righe e responsive; tentativo locale bloccato alla prima navigazione da ERR_BLOCKED_BY_ADMINISTRATOR. Nessuna asserzione visiva eseguita. Android SDK/Gradle non disponibili, nessun APK. PHP DOM/cURL mancanti localmente. Contratti Open Data eccetto FERMATE non confermati su JSON live: validazione sintetica, non prova di funzionamento; Android adapter non typechecked. Archivio: prova DOM in CI e confronto reale necessari. BusOne non chiamato. Entrambi i job CI fissati su Ubuntu 24.04, nuovo run non eseguito.
YAML e 9 blocchi Bash, parsing Python, 292 regole CSS top-level OK. CSS+JS 100508 byte (budget 102400).

### RC.4 — test locali 15/12/2026
PHP CLI 8.4: lint 8 file, core 30, capienza 13, ufficiali 38, DOM saltato, cURL assente; API stateless 24. JS: core/planner 55 nuove verifiche + regressioni, arrivi/filtri e capienza 19, map geometry 14, icone 20/50. Java puro JDK --release 17: arrivi e filtri, capienza 27, JourneySearch 65, StopSearch 11, MapMath 10. Parsing 13 sorgenti Java (solo sintassi, non build). CSS/JS/YAML/Python e SRI verificati. Asset CSS+JS 107811 byte (105.28 KiB), oltre obiettivo 100 KiB: incremento motivato dal renderer OSM e interfaccia; rifattorizzazione futura senza sacrificare accessibilità. Nessuna richiesta tile o trasporto nei test locali. Tutti e 5 i test browser tentati e bloccati a Page.goto ERR_BLOCKED_BY_ADMINISTRATOR; il nuovo test label e il rendering devono essere eseguiti in CI. Non riprodotto timeout GitHub specifico, non garantita correzione. APK/lint Android e live Open Data/cartografia non eseguiti.

## RC.7 — verifiche locali 16/12/2026
Baseline full RC.6. PHP lint 9 file; core 30, capienza 13, ufficiali 38, servizi 17, fixture rivendite OK; test DOM saltati (estensione assente). Python stateless 35, assenza catalogo statico, parità 21 icone/57 azioni. Node: core, planner 55, nearby, arrivi/filtri, capienza 19, mappe 14 e Risk 18 (fixture HAR + itinerari/arrivi sintetici). JDK puro: arrivi/filtri, capienza 27, JourneySearch 65, StopSearch 11 + distanze 11, MapMath 10, RiskMatch 16. Parsing sintattico dei 16 sorgenti Java, non type-check Android. SRI 7 asset. Browser planner tentato: ERR_BLOCKED_BY_ADMINISTRATOR prima delle asserzioni; nessun aggiramento. SDK/Gradle, PHP DOM/cURL locali assenti; nessun APK o collaudo live applicativo. Corrispondenza tra fonti provata soltanto su fixture e casi sintetici, non ID condiviso né prova sul servizio reale. Nuovi test browser/CI da eseguire. Verificare su hosting reale l'accesso POST al backend, ricerca GPS e fermata di riferimento, risposte vuote/errore, mappe, avvisi automatici e casi ambigui/parziali, scadenza, compilazione Android e navigazione.

### RC.8 — test locali 16/12/2026

Baseline full RC.7 + collaudo utente. PHP lint completo; core 30, capienza 13, ufficiali 38, servizi 17, rivendite fixture; 4 guardie InfoBus eseguite, 12 asserzioni di parsing HTML in CI (DOM assente localmente). Backend stateless 39/39: inclusi endpoint dettaglio avviso, slug illegale, gate sperimentale, cross-site, cURL assente; zero scritture runtime. JS sintassi + core, planner 55, prossimità, arrivi/filtri, capienza 19, mappe 14 e matching 18; `tests/rc8.js` nuove fixture reali: 3/3 corse F018/218, tutti i 28 nodi/orari, negativi su ambiguità, scostamento orario, tratto non interessato, linea omonima e alias, 62 nodi RN 9 (20 affected), ricerca abbreviata. Confronto opzionale con dataset completo fornito dall'utente (3476 trip): 3/3 identificazioni univoche, 2/3 mostrate nel Pareto del planner perché F018 13:35 è dominata da F131p 13:36 con stesso arrivo. Il dataset completo non è distribuito; fixture ridotte in shared/fixtures. Java puro: arrivi e filtri, capienza 27, planner 65, ricerca e distanze 11+11, mappe 10, matching 23 (incluse tre corse reali). Parsing sintattico dei 17 sorgenti Java, **non** typecheck/compilazione APK. Parità 22 glifi/61 etichette; SRI 7 asset. Asset CSS+JS circa 135 KiB, sopra budget indicativo 100 KiB (motivazione: funzioni e cartografia native, nessuna libreria esterna). Browser `tests/maps-browser.py` tentato: `ERR_BLOCKED_BY_ADMINISTRATOR` alla navigazione, nessuna asserzione visuale eseguita; aggiornati test marker via tastiera e messaggio assente nei preferiti. CI esegue tutte le suite, senza disattivare asserzioni. PHP DOM/cURL e Android SDK/Gradle non disponibili qui. RC8 non collaudata su hosting o dispositivo. InfoBus collegamenti contestuali al bacino e filtri esatti per linea; associazione automatica InfoBus a singola corsa non dimostrata (non confondere con matching corse non garantite). PDF e immagini su richiesta mediante lettore/browser di sistema, non viewer PDF custom. Utente conferma riuso, non gate aperto.

## RC.9 — test locali 16/12/2026

PHP CLI 8.4.24: lint 9 file; core 30, capienza 13, ufficiali 38, servizi 17, InfoBus 4, rivendite fixture; DOM skip e cURL assente. Python stateless 39, parità 22 glifi/61 azioni, assenza catalogo statico. Node 22: core 24, rank 8+3, segmenti 2, planner 55, nearby 11+4, matching 18, RC8 fixture 3/3 e 62 nodi, nuove prove risk-date 8, arrivi 15×3+7+10, capienza 19, mappe 14. Java puro (JDK 21, --release 17): arrivi 15×3+7+10, capienza 27, planner 65, ricerca 11 e distanza 11, mappe 10, matching 27. Parser 17 file Java, non type-check Android. Browser planner tentato: ERR_BLOCKED_BY_ADMINISTRATOR prima delle asserzioni; nessun aggiramento. SDK/Gradle non disponibili, nessun APK, nessuna chiamata live o collaudo hosting. Test DOM e rendering delegati ai job CI non eseguiti. Le nuove prove coprono cambio giorno simulato JS, incoerenza tratto e destinazione vuota Java/JS; non attestano lifecycle o scadenza visiva reale. Il dataset completo non è nello ZIP: Pareto 3/3 sulle sole fixture ridotte, non sostituisce evidenza storica 2/3 sul dataset completo.


## RC.10 — test locali 16/12/2026

Baseline RC.9 full. PHP lint 9 file; core 30, capienza 13, ufficiali 38, servizi 17, InfoBus 4, rivendite fixture; DOM/cURL assenti, quindi parsing DOM e confronto TSV PHP/Java non eseguiti localmente. API stateless 40, parità 22 glifi/61 azioni. Node: core 24 (17 sottoinsieme), rank 8+3, segmenti 2, planner 55, nearby 11+4, risk 18, risk-date 8, RC8 fixture 3/3 e 62 nodi, arrivi/filtri, capienza 19, mappe 14, backup preferiti 14. Java puro: planner 65, distanze 11, ricerca 11, mappe 10, risk 27, arrivi/filtri, capienza 27, parser HTML 16. Parsing sintattico 20 sorgenti Java, non type-check Android. SRI 8 asset. Dashboard browser tentato: ERR_BLOCKED_BY_ADMINISTRATOR prima delle asserzioni; nessun aggiramento, nessuna verifica visuale. Nessun SDK/Gradle, APK, firma reale, nuovo run CI o collaudo live. SHA delle sette Actions verificati sui repository ufficiali; non prova dell'esecuzione CI. Backup Android, avviso SW multi-scheda e nuovo lifecycle GPS da provare su dispositivo/browser. Le regressioni sul cambio giorno già presenti non attestano gestione completa del giorno di servizio o DST nel planner.


## RC.11 — verifiche locali 16/12/2026

Ambiente: PHP 8.4.24 (DOM/cURL assenti), Node 22.16, Python 3.13, JDK 21 con `--release 17`, Playwright installato.

- PHP: lint 10 file; core 30, capienza 13, Open Data/archivio 38, servizi 17, InfoBus 4, rivendite fixture; i test DOM sono esplicitamente saltati per estensione assente.
- JavaScript: sintassi di tutti gli asset; suite core 24 complessive, planner 55, nearby 11+4, risk 18, risk-date 8, RC8 fixture 3/3 e 62 nodi, arrivi/filtri, capienza 19, mappe 14, backup preferiti 17, planner arrive-by/service-day 14.
- Python: API stateless 40, parità 22 glifi/61 azioni, versione centralizzata 6 controlli, SRI 8 asset coerenti.
- Java puro JDK: parser arrivi 16, struttura HTML capienza/InfoBus 19, presentazione arrivi 15 + regressioni ordine 7 + filtri 10, capienza 27, JourneySearch 65, StopSearch 11 + distanze 11, MapMath 10, RiskMatch 27. Parser struttura HTML fixture non equivale a test completo degli adapter `Occupancy`/`NoticeData`.
- Parsing sintattico dei 20 sorgenti Java OK; **non è type-check né compilazione Android**. `FavoriteWidget` incluso nel parsing sorgente. Nessun SDK/Gradle, nessun APK.
- Browser QA tentato con Playwright: i sei script esistenti non caricano `https://romagnalive.test/`, errore `ERR_BLOCKED_BY_ADMINISTRATOR`; nessuna asserzione visuale eseguita e nessun aggiramento.
- Nessuna esecuzione GitHub Actions, PHP DOM/cURL, hosting, fonti live, dispositivo, firma o backup/upgrade reale. I workflow includono i nuovi test, ma il loro esito CI non è noto.
- Asset CSS+JS: 151.575 byte (~148 KiB), oltre il target orientativo 100 KiB. Non minificato automaticamente; riduzione rinviata a misure e QA.
- Nuovi test planner coprono arrivo entro, calendario e date weekend DST e orari GTFS 24+; non dimostrano ancora conversione temporale completa del giorno di servizio precedente o ore locali ambigue/inesistenti nel planner.

## RC.14 — verifiche locali 16/12/2026

Baseline RC.13 con correzioni prudenti alla semantica dei capolinea. PHP lint 10 file OK; core 30, capienza 13, Open Data/archivio 38, servizi 17, InfoBus 4, rivendite fixture. PHP DOM/cURL assenti: parsing DOM e test che richiedono tali estensioni saltati. Node 22: sintassi asset; core 24, rank 8 + 3 ordinamento, segmenti 2, planner 55, nearby 11 + 4 filtri, risk 18, risk-date 8, RC8 fixture 3/3 e 62 nodi, arrivi/filtri, capienza 19, mappe 14, preferiti 17, planner arrive-by/service-day/DST/direzione 22. Python: API stateless 40, parità 27 glifi/63 azioni, version consistency 6. Java puro JDK 21 con `--release 17`: parser arrivi 16, struttura HTML capienza/InfoBus 19, presentazione arrivi 15 + regressioni ordine 7 + filtri 10, capienza 27, JourneySearch 65, StopSearch 11 + distanze 11, MapMath 10, RouteDirection 13, RiskMatch 27. Test `stamp_assets.py --write` eseguito; successivo check in sola lettura: 8 URL versionati/SRI coerenti. Un primo version-consistency eseguito prima dello stamping è fallito come previsto per file non ancora propagati; dopo `--write` il controllo è passato. I due ZIP sono stati generati e `unzip -t` ha confermato l'integrità. Nessuna build Android/Gradle, lint Android, GitHub Actions, browser QA reale, firma, hosting, fonte live o dispositivo fisico eseguiti. La compilazione Java di classi pure non è una build Android. Il capolinea è verificato su fixture/logica pura; la correttezza su tutte le varianti live dei tre bacini resta gate aperto.


## RC.14 — hotfix di consolidamento 17/12/2026

Evidenze CI fornite dall’utente: primo run fallito su lambda annidata Android e testo direzione dashboard; secondo run dashboard fixture OK, Android Javac fallito su `JSONException` in `home()`, planner browser fallito su label obsoleta «Partenza dalle». Correzioni: `catalogResult`, aspettative esatte aggiornate alle direzioni, gestione `JSONException` senza scrittura dei dati recenti, selezione `depart` e input «Orario» nel test planner. Conservati tutti i controlli e timeout. PHP lint e 6 suite locali (DOM/cURL assenti), Node sintassi e 9 suite, Python sintassi e controlli locali, 9 suite Java pure e parsing 21 file Android: OK. SRI/versionamento invariati. Nessun SDK/Gradle o browser QA completa disponibile localmente (policy Chromium); nessun APK o lint Android dichiarato. I test successivi al planner nel job browser non risultano ancora eseguiti nel log ricevuto. Gate CI aperti.

## RC.14 — hotfix 3, 17/12/2026

Terzo run CI riferito dall’utente: `assembleDebug` e `assembleRelease` completati; `lintDebug` bloccante (2 errori/64 warning, primo `MissingPermission`, secondo non riportato nel log). Dashboard, planner, desktop (9 viewport), occupancy e maps OK; nearby fallisce sul nome accessibile del pulsante. Correzioni: controllo diretto fine/coarse e `catch(SecurityException)` in `acquireNearby()`, locator ARIA esatto e verifica testo visibile in nearby-browser, stampa del report lint completo a console in caso di fallimento CI. Nessuna soppressione lint, asserzione rimossa o timeout aumentato. Riesecuzione locale: PHP lint e 6 suite (DOM assente), 9 suite Node, 4 controlli Python, 9 suite Java pure, parsing 21 sorgenti Android, sintassi test Python, parsing YAML, coerenza versionamento/SRI OK. Nearby Playwright tentato, bloccato alla navigazione (`ERR_BLOCKED_BY_ADMINISTRATOR`), quindi esito non verificato. SDK/Gradle non disponibili: build e lint del FIX 3 da verificare in CI. Firma, hosting, dispositivo e verifica live aperti.
