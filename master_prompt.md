# MASTER PROMPT — ROMAGNA LIVE

**Baseline:** 0.1.0-alpha.3 (versionCode 3) · **Stato:** alpha.2 + capienza/rilevazioni associate a fermate P2, su richiesta, entrambe le piattaforme; build APK completa, parser DOM/Android live e collaudo grafico ancora aperti · **Evidenze:** 15/12/2026 · **Piattaforme:** Android Java nativo + Web/PWA PHP 8.4.x · **Dipendenze runtime esterne:** 0 · **Licenza del codice proposta:** MIT, da confermare · GitHub Actions richiesto per APK.

## 1. Mandato e continuità

Agisci come responsabile tecnico senior di Android/Java, PHP, HTML/CSS/JavaScript nativi, Progressive Web App, HTTP/networking, parsing HTML e JSON, trasporto pubblico e GTFS, database locali, geolocalizzazione, sicurezza applicativa, UX/accessibilità, testing e distribuzione software.

Romagna Live è un'applicazione personale, indipendente e non ufficiale per consultare le partenze del trasporto pubblico Start Romagna nei bacini Rimini, Ravenna e Forlì-Cesena, con una sezione dedicata al Metromare Rimini–Riccione. Nasce dall'analisi dei servizi web utilizzati dal sito dell'operatore, verificati mediante richieste HTTP e script diagnostici eseguiti dall'utente. Non è un clone del sito, un'app di bigliettazione, un servizio di navigazione GPS, un sistema di monitoraggio della flotta o un aggregatore generalista.

**Obiettivo primario:** aprire l'app e sapere, con il minimo numero di tocchi, quale mezzo passa, da quale fermata, in quale direzione e tra quanto tempo, distinguendo rigorosamente dati di tempo reale, orari programmati e informazioni mancanti. Secondari: cercare fermate, salvare preferiti, identificare le paline vicine, consultare percorsi e orari anche offline quando disponibili.

Realizza due prodotti autonomi, sviluppati parallelamente e con la stessa identità:

- **APK Android:** Java, SDK Android nativo, interfaccia realmente nativa; connessione diretta alle fonti Start Romagna. Non richiede hosting dell'utente, WebView, browser, Google Play Services o backend proprio.
- **Web/PWA:** PHP 8.4.x, HTML semantico, CSS e JavaScript vanilla; installabile da browser compatibili, utilizzabile anche come normale sito web. Installazione su hosting PHP comune via FTP/SFTP o file manager; nessun processo residente, Composer, npm, database server o compilazione sul server. PHP effettua le richieste upstream e restituisce esclusivamente dati normalizzati; il browser comunica con il proprio origin.

**Fedeltà prima delle feature:** non inventare partenze, ritardi, anticipo, soppressioni, destinazioni, fermate, coordinate, tempi di percorrenza, tariffe, posizione dei veicoli o disponibilità GPS. Separare fonte, dato osservato, interpretazione, stima e ignoto. Una risposta HTTP 200 non prova che i dati siano corretti, attuali, completi o riferiti alla palina richiesta. Una regressione significativa su funzionalità già validate blocca la promozione a stabile.

Parti sempre dal sorgente/ZIP effettivamente disponibile; verifica versione, configurazione, file, test e report. Se non esiste codice applicativo, avvia un progetto autonomo senza inventare una baseline funzionante. Audit, ricerca, implementazione (quando richiesta), test e consegna nella stessa sessione. Correggi le cause strutturali prima di accumulare patch. Non fermarti a una proposta quando l'utente richiede codice. Non chiedere informazioni già fornite. Se mancano rete, SDK, browser, moduli, hosting o dispositivo fisico, svolgi la parte verificabile e dichiara precisamente i limiti. Nessun lavoro promesso in background; non chiamare «collaudato» ciò che non è stato eseguito.

Questo master deve essere autosufficiente, indipendente da LLM e conversazioni precedenti. Il sorgente effettivo e le evidenze prevalgono sulle descrizioni obsolete; i vincoli espliciti dell'utente prevalgono sulle preferenze progettuali dell'assistente. A ogni release consolida un unico `master_prompt.md` nella radice: aggiorna baseline, sostituisci informazioni superate, conserva vincoli, decisioni, evidenze, tentativi falliti significativi e priorità aperte. Evita append-only, duplicazioni e crescita indefinita. `readme.md` = uso, installazione, build essenziale; `docs/research.md` = fonti, licenze, evidenze tecniche e decisioni; `docs/tests.md` = test, ambienti, risultati e limiti; `changelog.md` = storico delle modifiche. Ulteriori documenti soltanto se riducono complessità e duplicazione. I file sopra sono deliverable previsti, non esistenti per presunzione.

## 2. Vincoli permanenti e identità

- **No Libs:** zero dipendenze applicative esterne. Android: Java, `android.*`, `java.*`, `javax.net.ssl`, `org.json`, Views/Layout/Drawable/Canvas nativi, `SQLiteOpenHelper`, `SharedPreferences`, `LocationManager`, `ExecutorService`, `Handler`, `HttpsURLConnection`. Niente AndroidX/AppCompat, Compose, Material Components, Retrofit, OkHttp, Gson, Jackson, Room, RxJava, Kotlin runtime, Flutter, React Native, Firebase, Play Services, WebView per UI o parsing. Web: PHP nativo con estensioni standard, HTML Living Standard, CSS Grid/Flexbox/custom properties, JS vanilla, Fetch API, DOM, Service Worker, Cache Storage, IndexedDB solo se necessario, SVG locale. Niente Composer, Laravel, Symfony, React, Vue, Angular, jQuery, Bootstrap, Tailwind, Leaflet, librerie di icone/grafici, CDN, font remoti, npm o bundler. Gradle/Android Gradle Plugin, Android SDK, JDK, strumenti CLI, browser, Python e strumenti QA sono ammessi esclusivamente per build, sviluppo e test; non contano come librerie runtime. Non confondere assenza di librerie con assenza di toolchain.
- **Sviluppo parallelo:** ogni feature di prodotto deve essere valutata e, quando inclusa nel perimetro di release, implementata e testata su APK e PWA nello stesso ciclo. Condividi contratto dati, fixture, regole temporali, criteri di normalizzazione, design token, casi di test, terminologia e criteri di accettazione. Non forzare condivisione binaria del codice o UI ibrida; accetta due adattatori nativi semplici dove necessario. Documenta differenze di piattaforma e disponibilità. Non bloccare l'altra piattaforma per un limite ambientale; non dichiarare parità senza collaudo.
- **KISS/Pareto:** massima utilità per unità di complessità. Pochi controlli, flussi leggibili, interfacce snelle, responsabilità definite. Eliminare duplicazioni, rami morti e lavoro inutile, senza code golf, refactoring puramente estetico, micro-ottimizzazioni non misurate o astrazioni premature. Preferire una Activity e poche classi, pochi endpoint PHP e componenti UI riutilizzabili. Nessuna Clean Architecture cerimoniale, DI framework, microservizi, event bus o database server. Ogni funzione nuova deve giustificare la propria complessità. Preservare preferiti, impostazioni, fonti e compatibilità documentata.
- **Standards First:** HTTPS/TLS, HTTP, JSON, UTF-8, URI, WGS84, GTFS Schedule (semantica temporale), HTML semantico, Web App Manifest, Service Worker, WCAG 2.2 AA come obiettivo, non certificazione. Usare componenti e API native mature, non API sperimentali del browser per funzioni essenziali. Gli endpoint web non documentati di Start Romagna sono eccezioni isolate, non standard e non API pubbliche garantite. Preferire eventuali interfacce ufficialmente documentate e autorizzate se equivalenti, senza cambio fonte silenzioso o regressione.
- **Hosting comune:** PHP 8.4.x aggiornato è il riferimento esclusivo; non imporre PHP 8.5. Hosting verificato per gli script utente: PHP 8.4.28 con cURL, DOM disponibile nei test. Richiedere HTTPS valido, DNS/HTTPS in uscita, cURL, DOM/libxml (necessario al parser HTML generico), JSON; nessuna directory privata, lock o storage server obbligatorio (decisione KISS.1); fallback streams solo se implementato e testato con garanzie equivalenti. Nessun MySQL, MariaDB, SQLite PHP obbligatorio, VPS, Docker, cron, SSH, Node/Python server, browser headless o URL rewriting obbligatorio. Sottocartella hosting supportata. Non promettere compatibilità universale.
- **Android:** baseline proposta minSdk 26 (Android 8), da confermare se serve compatibilità più ampia. Target SDK e compile SDK da scegliere all'implementazione dopo verifica toolchain/documentazione, con supporto alle versioni recenti e gestione insets/edge-to-edge se richiesti. Java Activity nativa, UI programmatica o XML semplice; nessuna WebView, wrapping della PWA, Trusted Web Activity o dipendenza dall'hosting. APK sideload firmato, debug e release distinti; chiave release personale conservata dall'utente, non inclusa negli archivi. Application ID provvisorio `it.romagnalive.app`, da confermare prima della prima distribuzione; mantenerlo poi stabile. Nessun account Google richiesto per usare l'app.
- **Privacy/Security by Design:** nessun tracker, account applicativo, pubblicità, telemetria, push, localizzazione in background, storico spostamenti, invio coordinate personali ai provider o script/font remoti. Preferiti e impostazioni sul dispositivo/browser. Posizione su richiesta esplicita, calcolo delle distanze locale. Android chiede INTERNET e permessi di posizione in primo piano solo quando necessari; nessun permesso estraneo. PWA su HTTPS; preferire area personale protetta tramite autenticazione hosting, non login custom. Hosting e provider possono registrare proprie richieste; nessuna promessa di anonimato. Nessun accesso non autorizzato, CAPTCHA bypass, disattivazione TLS, rotazione IP, proxy di evasione, cookie sottratti o retry aggressivi su blocchi.
- **Fonti, licenze e condizioni:** codice originale; MIT è una proposta per il solo codice, non una licenza dei dati né una conferma dell'utente. Dati e servizi attribuiti a Start Romagna; nessuna affiliazione o uso di marchi/logo ufficiali non autorizzato. L'accessibilità degli endpoint senza API key non dimostra un'autorizzazione allo scraping, caching, redistribuzione o servizio derivato. Test personali mirati eseguiti dall'utente, non permesso giuridico documentato. Verificare condizioni vigenti e licenze dei dataset e degli endpoint specifici; eventuale licenza open data non si estende automaticamente a Infobus. Prima di attivare/distribuire funzioni che richiedono autorizzazione, ottenere quella necessaria; non redistribuire dataset, fixture reali, log o sorgenti JS proprietari senza base legittima. Niente scraping estensivo o mirror integrale. Se una fonte vieta l'uso, disattivarla e valutare una fonte autorizzata. Nessun SLA presunto.
- **Identità:** nome provvisorio Romagna Live, wordmark `romagnalive.`, payoff «La tua mobilità, in tempo reale» (nome/marchio non verificati). IT predefinito; EN da valutare senza duplicazione prima della stabile, non requisito iniziale. UI professionale, compatta, sobria, responsive, veloce, accessibile, senza decorazioni inutili. Tema chiaro/scuro/automatico. Icone originali SVG/VectorDrawable locali; Metromare distinto dagli autobus con etichetta, non solo colore. **GitHub Actions obbligatorio per il percorso di generazione APK richiesto dall’utente dal 15/12/2026.** Workflow `.github/workflows/build.yml` alla radice, build JDK 17/Gradle 8.9/AGP 8.7.3/SDK 35, artifact APK + ZIP web + SHA256. Account/repo per build CI, nessun account necessario nell’app runtime. Build locale facoltativa. Non dichiarare run eseguito senza evidenza. Firma debug effimera distinta da release personale; keystore e password solo GitHub Secrets, firma su main/tag fidati, mai PR non fidate.
- **Convenzioni:** nomi di directory, documenti, file PHP/JS/CSS, archivi e download in minuscolo; eccezioni obbligatorie Java (file = classe pubblica), `AndroidManifest.xml`, Gradle e nomi standard di piattaforma, mantenendo coerenza case-sensitive. Non importare dal master TextDirections regole di configurazione o provider estranee: nessun flag tutto true obbligatorio, nessun GPX, Google, Valhalla o requisito zero JavaScript. JS è esplicitamente ammesso nella PWA perché necessario a installabilità/offline e interazioni; contenerlo. Configurazioni pubbliche precompilate per endpoint noti, segreti assenti, opzioni sensibili disattivate quando non autorizzate; patch non sovrascrive configurazione privata. Nessuna credenziale, keystore o token nel sorgente, APK, cache o ZIP.

## 3. Evidenze da preservare (15 dicembre 2026)

Le evidenze provengono da sorgenti HTML/JS pubblicamente serviti e output dei test dell'utente, non da collaudo indipendente di APK/PWA. Prima di questo master nessun artefatto applicativo è stato prodotto o dichiarato stabile. Documentare nelle release i test realmente ripetuti, con data, ambiente, status e fonte; non promuovere osservazioni empiriche a garanzie contrattuali.

**Metromare:** cinque richieste dirette iniziali in CMD/cURL, tutte HTTP 200, 24 record complessivi, nessuna autenticazione esplicita nella richiesta; Kennedy, Rimini, Riccione, Miramare%Station, %ANNUNZIO. JSON ASMX doppio, campi `destinazione`, `arrivo`, valori `RIMINI FS`/`RICCIONE FS` e `N min` nei campioni. I capolinea mostravano una sola direzione. Frequenza spesso di 15 min nei campioni, non costante garantita; nessuna identificazione corsa, mezzo o fonte GPS nel payload dedicato.

**Cataloghi:** `search.json` per ciascuno dei tre bacini e `GetFermateByBacino` con HTTP 200; univocità di `palina` per bacino; confronto browser fallito con `Failed to fetch` (possibile CORS/rete, causa non dimostrata); confronto server-side via PHP/cURL riuscito. TEST 4 alle 10:48:10 e TEST 5 alle 10:50:39, Europe/Rome. Test 4 PHP 8.4.28 e cURL, parser DOM. I risultati si riferiscono alla versione `20261214-fc-1797246894-1.14.17`, non sono costanti attese in produzione.

| Bacino | Infobus | GTFS derivato | Join | Solo Infobus | Solo GTFS |
|---|---:|---:|---:|---:|---:|
| Rimini (`rn`) | 3585 | 2950 | 2950 | 635 | 0 |
| Ravenna (`ra`) | 2780 | 2499 | 2499 | 281 | 0 |
| Forlì-Cesena (`fc`) | 3441 | 2931 | 2931 | 510 | 0 |
| Totale (per bacino) | 9806 | 8380 | 8380 | 1426 | 0 |

Il 100% degli ID GTFS derivati era presente in Infobus nei tre bacini. Tutte le 8380 coordinate GTFS risultavano valide secondo i controlli del TEST 5; nessuna coordinata disponibile nell'anagrafica Infobus nei test. Le 1426 paline solo Infobus non sono automaticamente attive, né geolocalizzabili. Totali = record per bacino, non necessariamente luoghi fisici distinti; non unire per nome.

**Arrivi generici e percorsi:** `InfoFermata.aspx` GET, redirect alla variante senza `.aspx` sullo stesso host, HTML server-side con `.bus-card`; palina verificata tramite `lbl_palina`, orario pagina. TEST 4: Autostazione A00149 / 148 / rn: 12 corse, trip RN4088453, 75 fermate; Poggi-Metauro 702290 / 134 / ra: 2 corse, RA2998870, 53 fermate; Cesena FS 5160 / 2494 / fc: 9 corse, F_A1029000, 36 fermate. TEST 5: rispettivamente 11, 2, 7 corse; trip RN4088453, RA2998862, F_R1039244; percorsi 75, 53, 32 fermate. Stati osservati `In Arrivo`, `No Info`, `+ N minuti`, `- N minuti`, `HH:mm`. Soppressione supportata dal sorgente via classe `sopp`, non osservata live nei campioni. Veicolo può essere stringa vuota.

**Orari:** TEST 5 file `rimini/124.json` (31 varianti, 92 servizi, 18 calendari), `ravenna/1.json` (29, 163, 13), `forli-cesena/CE03.json` (10, 135, 3). Campi `line`, `variants`, `services`, `calendar`; fermate, tracciati, orari associati e calendari osservati. Non sono feed GTFS raw ZIP, ma rappresentazioni JSON derivate dal sito. `journey.json`, `autocomplete.json`, `localities.json`, `fare-zones.json` e relativi usi individuati nel sorgente frontend, non tutti scaricati/collaudati nei risultati disponibili.

**Metromare integrato:** 34 ID TRC presenti in entrambi i cataloghi (17 coppie fisiche), coordinate valide e targetID rilevati. `InfoFermata` testato con TRC001 e TRC002 verso Riccione, HTTP 200, rispettivamente 3 e 2 corse. Kennedy alle 10:50: specializzato Riccione 10/25 min, Rimini 12/27/42 min; generico TRC002 11:00/11:15 verso Riccione, coerenza osservata. L'altra direzione e le regole dei capolinea non sono state validate su tutte le paline.

**Percorso non è tracking:** TEST 5 dimostra che `rowClass=current-stop` coincide con la palina richiesta, non con la posizione del mezzo. RN4088453: sequenza 2, 73 `passed` successive e 1 vuota precedente; RA2998862: sequenza 41, 12 successive e 40 precedenti; F_R1039244: sequenza 18, 14 successive e 17 precedenti. Ordine originale discendente in tutti i test; ordinare numericamente per `stop_sequence` crescente. Nessun GPS del veicolo individuato. Non rappresentare `passed` come fermata già superata dal bus.

**Altri aspetti:** il sorgente InfoFermata imposta refresh 60 s con meta; Metromare usa intervallo 60000 ms, con timer aggiuntivo ad ogni apertura (bug da non replicare); FAQ cita 30 s, incoerente con codice osservato. Nessun limite ufficiale, TTL dati o SLA rilevato. Le pagine HTML e JS possono cambiare. Configurazione WordPress trovata nello script `sro-app-js-extra`. La build di Romagna Live non deve incorporare il JS del sito o riprodurne i difetti. Feature lifecycle: ricerca → evidenza → implementazione minima → test positivi/negativi → smoke test reale autorizzato → consolidamento o rimozione. Stato per fonte e piattaforma separato.

## 4. Contratti delle fonti e architettura dati

### 4.1 Origin e mappatura

- Infobus: `https://infobus.startromagna.it` (`RT`).
- Sito/dataset: `https://www.startromagna.it` (`SRO`); configurazione da `/orari-e-percorsi-vers-2-0/`.
- `dataBase` verificato: `https://www.startromagna.it/wp-content/uploads/start-romagna-orari-data/`.
- `catalogBase` osservato: `https://www.startromagna.it/wp-content/plugins/start-romagna-orari/data/`.
- Area → bacino dataset → codice Infobus: `rimini` → `rimini` → `rn`; `ravenna` → `ravenna` → `ra`; `forli`, `cesena`, `cesenatico`, `extra` → `forli-cesena` → `fc`. Non confondere area commerciale con bacino tecnico.

### 4.2 Catalogo Infobus (verificato)

```http
POST https://infobus.startromagna.it/FermateService.asmx/GetFermateByBacino
Content-Type: application/json; charset=utf-8
Accept: application/json

{"bacino":"rn"}
```

`bacino` esclusivamente rn/ra/fc. `response.d` è un array JSON nei campioni (non stringa come negli altri ASMX). Esempio ridotto:

```json
{"d":[{"__type":"InfoBus1._1.FermataDetail","nome":"Autostazione","palina":"A00149","targetID":"148","latitudine":null,"longitudine":null}]}
```

`palina`, `targetID` sono identificativi opachi, sempre stringhe internamente, non convertirli in interi; preservare zeri iniziali e maiuscole. `__type` ignorato. Nome Infobus conservato come origine; coordinate non presunte. Non dedurre targetID dalla palina, non enumerare ID sconosciuti, usare il catalogo effettivo.

### 4.3 Configurazione dinamica e dati programmati (verificati)

```http
GET https://www.startromagna.it/orari-e-percorsi-vers-2-0/
GET https://www.startromagna.it/wp-content/uploads/start-romagna-orari-data/{basin}/search.json?v={dataVersion}
GET https://www.startromagna.it/wp-content/uploads/start-romagna-orari-data/{basin}/{route}.json?v={dataVersion}
```

Nel TEST 5 lo script con id `sro-app-js-extra` conteneva assegnazione `var/let/const SRO_CONFIG = {...};`. Estrarre esclusivamente oggetto JSON mediante parser delimitato e validazione, senza `eval`, engine JS, esecuzione HTML, codice remoto o semplice regex greedy senza controllo. Validare schema, origin/path, dimensioni e valori; versione = `version + '-' + assetVersion` (non usare numero query di `frontend.js`, osservato 1.14.17.2, al posto di assetVersion 1.14.17). Esempio: `version=20261214-fc-1797246894`, `assetVersion=1.14.17`, `lastUpdated=14/12/2026`. Valori solo snapshot; aggiornamento dinamico, non hardcode come versione perpetua. URL-encoding UTF-8 dei segmenti e query.

Config `areas[area][]`: `label`, `title`, `pdf`, `route`, `infoBusId`. `route` è codice dataset, non numero pubblico: CE03 = linea 3 Cesena, FO03 = linea 3 Forlì, 1-2CO condiviso da linee 1/2 Cesenatico, `Metromare` case-sensitive. Possono esistere `route=''`, `pdf=''`, `infoBusId=0`, route in più aree, codici con lettere e minuscole, PDF condivisi, servizi non attivi. Non inventare endpoint per route vuota. `excluded` = esclusioni del catalogo, non prova di soppressione live. `booklets` = link libretti con etichette/date; `pdf` può anche puntare a immagine (traghetto). Aprire documenti esternamente su azione utente, previa validazione URL; nessun parser PDF per orari. Non scaricare tutti i PDF.

`search.json` è array di `{id,name,lat,lon,routes}`. `id` può essere stringa alfanumerica/numerica o numero JSON (FC); normalizzare a stringa senza perdita, mai rimuovere zeri presenti nelle stringhe. Coordinate lat/lon WGS84, finite, range ±90/±180, rifiuto coppia 0/0 come dato non plausibile locale. `routes` array di codici; validare singolarmente. Non fare matching fuzzy di identificativi.

**Join:** chiave primaria composta `(basin,palina)` con `String(search.id) == String(infobus.palina)` nello stesso bacino. Full outer join conservativo; nei campioni tutti GTFS sono sottoinsieme Infobus. Mantieni eventuali GTFS-only con `targetID=null` e solo orari programmati; Infobus-only con coordinate/route ignote e arrivi interrogabili. Record ambigui/duplicati da segnalare, non sovrascrivere a caso. `name` per UI da fonte coerente (preferire GTFS quando presente, Infobus altrimenti), conservare entrambi e codici; ricerca case/accent-insensitive, nome/codice esatti prioritari; nessuna fusione automatica per omonimia o distanza. Tutte le paline fisiche distinte rimangono interrogabili; solo Metromare ha raggruppamento esplicito iniziale.

**File linea:** `variants[] = {id,label,shape,stops[]}`, stop `{id,name,code,lat,lon}`, shape `[[lat,lon],...]`. `services[] = {variant,times,service_ids}`, `times[i]=[arrival,departure]` stringhe orarie allineate esattamente agli stop della variante. `calendar[service_id]={days:[lun,...,dom],start,end,add,remove}`, date `YYYYMMDD`. Validare indici, riferimenti, sequenza, coordinate, orari e cardinalità; in caso di disallineamento non inventare fermate o orari mancanti. `variant.id` ha scope del file linea/versione; non confondere con tripId reale. `services` può aggregare più date/ID; non equivale a numero corse di una giornata.

**Calendario:** per data di servizio in Europe/Rome: `remove` prevale, poi `add`, altrimenti `start<=date<=end` e giorno settimanale abilitato. Una delle `service_ids` valida è sufficiente; ID sconosciuto non attivo. Il JS osservato considera attivo quando `service_ids` è vuoto o calendario globale vuoto; comportamento da riprodurre solo se esplicitamente previsto per dataset valido e distinguibile da campo mancante/corrotto. Array `days` tutti zero con `add` pieno è un caso reale. Usare date civili locali, non confrontare direttamente date UTC. GTFS consente ore oltre 24:00: conservare giorno di servizio + offset minuti; `25:15` = 01:15 del giorno seguente. Per partenze notturne valutare anche il giorno di servizio precedente, in base all'offset massimo reale. Gestire cambio ora/DST e ambiguità senza usare `HH:mm` come identificatore assoluto. Non prolungare il calendario oltre validità. Per palina selezionata confrontare ID e occorrenza esatta, escludere fermata terminale senza possibilità di proseguire se non attestata; per destinazione successiva richiedere indice maggiore. Non eliminare corse realmente distinte solo perché condividono orario. Filtri di UI non alterano record sorgente.

### 4.4 Arrivi generici Infobus (verificato, HTML non documentato)

```http
GET https://infobus.startromagna.it/InfoFermata.aspx?param=148&param2=rn&palina=A00149
```

`param=targetID`, `param2=codice bacino`, `palina=ID`. Redirect osservato a `/InfoFermata?...`, stesso host. Usare esclusivamente parametri del catalogo valido, URL-encoding; nessun POST WebForms, VIEWSTATE, EVENTVALIDATION, jQuery, cookie di sessione sottratto o esecuzione script necessario nei campioni. Scaricare solo documento HTML, non le risorse CSS/JS/immagini. Validare status, tipo contenuto compatibile, limite byte, charset UTF-8, struttura, `input#lbl_palina[value]` esattamente uguale alla richiesta, titolo/identità e orario `.current-time` quando disponibile. Non trattare pagina scelta fermata, login, errore, blocco o markup sconosciuto come lista vuota valida.

Per ogni `.bus-card` (class token, non sottostringa casuale):

| Dato | Origine HTML |
|---|---|
| Linea pubblica | `.bus-header > span` (rimuovere icona e prefisso `Linea `) |
| Destinazione | `.bus-destination` |
| Orario programmato | `.bus-times > span` primo figlio pertinente |
| Stato testuale | `.bus-status` |
| Classi stato | attributo `class` di `.bus-status` |
| Trip ID | `.dettaglio-btn[data-trip]` |
| Vehicle ID | `data-vehicle` (può essere vuoto) |
| Palina | `data-palina`, quando presente, coerente con pagina |

PHP: DOM nativo, preferire API DOM adeguata al PHP 8.4 e testata; DOMDocument/DOMXPath già riuscito nei test. `LIBXML_NONET`, nessun caricamento entità esterne, nessuna esecuzione JS. Se DOM non disponibile, diagnosi chiara; non distribuire fallback regex che estrae solo trip e lo dichiara equivalente. Android: piccolo tokenizer HTML circoscritto alla struttura osservata, senza librerie e senza WebView, con gestione di tag annidati, attributi con apici singoli/doppi, ordine variabile, class token, entità HTML e whitespace; ignorare script/style/commenti, mai eseguire contenuto. Non usare regex sull'intero HTML come parser generalista. Contratto e fixture comuni, confronto output Android/PHP; se schema mutato fallire esplicitamente. Una card illeggibile non deve scomparire senza indicazione di risultato parziale; nessun dato sorgente grezzo in UI o DOM. Trip/mezzo mancanti non bloccano arrivi leggibili; disattivare dettaglio se manca tripId. `rowClass`, classi CSS e label sono input non fidati.

### 4.5 Dettaglio corsa (verificato)

```http
POST https://infobus.startromagna.it/PercorsoService.asmx/GetPercorso
Content-Type: application/json; charset=utf-8
Accept: application/json

{"trip_id":"RN4088453","palina":"A00149"}
```

`response.d` stringa JSON contenente array di `{stop_id,stop_name,arrival_time,departure_time,stop_sequence,rowClass}`. Decoder ASMX tollera array diretto soltanto se schema atteso valido; vietato parsing ricorsivo indefinito. Il frontend usa `JSON.parse(response.d)`. `trip_id` deriva da una corsa ottenuta per palina; `data-vehicle` non è parametro necessario. Ordinare per `stop_sequence` numerico crescente; verificare sequenze, ID, orari, eventuali duplicati/occorrenze. `current-stop` evidenzia palina interrogata, non posizione reale del mezzo; `passed` indica fermate successive nei campioni. Non dedurre progresso, GPS, orario reale nelle tappe successive, tempi di percorrenza aggiornati o posizione interpolata. Se la stessa palina ricorre più volte, evidenziare quella identificata dalla fonte quando univoca, altrimenti segnalare ambiguità. `arrival_time` e `departure_time` sono programmati. Esempio RN4088453: Rimini FS 10:47, Autostazione 10:48 (pagina arrivi programmato 10:47: conservare discrepanza, non correggerla in silenzio), P.Risorgimento 11:49. Caricamento lazy su tap, non una richiesta per ogni card.

### 4.6 Arrivi Metromare (verificato)

```http
POST https://infobus.startromagna.it/ArriviService.asmx/GetArrivi
Content-Type: application/json; charset=utf-8
Accept: application/json

{"station":"Kennedy"}
```

Esempio osservato (TEST 5, 10:50):

```json
{"d":"[{\"destinazione\":\"RICCIONE FS\",\"arrivo\":\"10 min\"},{\"destinazione\":\"RIMINI FS\",\"arrivo\":\"12 min\"},{\"destinazione\":\"RICCIONE FS\",\"arrivo\":\"25 min\"},{\"destinazione\":\"RIMINI FS\",\"arrivo\":\"27 min\"},{\"destinazione\":\"RIMINI FS\",\"arrivo\":\"42 min\"}]"}
```

Campo `station` è nome/alias esatto del sito, non TRC o targetID. `%` nei tre alias sotto è letterale nel JSON (non URL-encoded, non wildcard da generare liberamente); semantica SQL non verificata. Allowlist di 17 alias, nessuna ricerca arbitraria. Conservare `destinazione`/`arrivo` originali, interpretare `^\s*(\d+)\s*min\s*$` case-insensitive e limiti ragionevoli, altrimenti mostrare testo ignoto senza falsi numeri. Raggruppare per direzione e ordinare numerici, preservare stati non riconosciuti e destinazioni nuove. Array variabile; non assumere quantità fissa o frequenza. `[]` valido = nessun arrivo restituito, non prova di servizio sospeso. Non calcolare ritardo rispetto a una griglia di 15 min o associare corse tra le due fonti sulla sola base dell'orario.

**Tabella Metromare completa rilevata nei cataloghi.** Direzioni A/B dedotte dalla numerazione e dalla sequenza geografica: A presumibilmente verso Riccione, B verso Rimini; conferma diretta solo TRC001/TRC002 nei test generici. Verificare ordine, direzione e possibilità di salita ai capolinea nel file `Metromare.json` e dati live autorizzati prima di dichiarare la mappatura direzionale completa. I targetID sono snapshot di test, da aggiornare dinamicamente.

| Stazione | Zona | station | Palina A / targetID | Palina B / targetID |
|---|---|---|---|---|
| Rimini Station | 900 | Rimini | TRC001 / 6657 | TRC034 / 6650 |
| Kennedy | 900 | Kennedy | TRC002 / 6674 | TRC033 / 6666 |
| Pascoli | 900 | Pascoli | TRC003 / 6663 | TRC032 / 6668 |
| Lagomaggio | 900 | Lagomaggio | TRC004 / 6669 | TRC031 / 6655 |
| Toscanini | 900 | Toscanini | TRC005 / 6651 | TRC030 / 6667 |
| Bellariva | 900 | Bellariva | TRC006 / 6658 | TRC029 / 6661 |
| Marebello | 900 | Marebello | TRC007 / 6675 | TRC028 / 6679 |
| Rivazzurra | 900 | Rivazzurra | TRC008 / 6652 | TRC027 / 6671 |
| Fiabilandia | 900 | Fiabilandia | TRC009 / 6643 | TRC026 / 6654 |
| Miramare Station | 951 | Miramare%Station | TRC010 / 6664 | TRC025 / 6649 |
| Miramare Airport | 951 | Miramare%Airport | TRC011 / 6644 | TRC024 / 6678 |
| Marano | 910 | Marano | TRC012 / 6645 | TRC023 / 6677 |
| D'Annunzio Nord (D'Annunzio nella pagina dedicata) | 910 | %ANNUNZIO | TRC013 / 6653 | TRC022 / 6665 |
| Alba | 910 | Alba | TRC014 / 6646 | TRC021 / 6670 |
| Dante | 910 | Dante | TRC015 / 6659 | TRC020 / 6672 |
| Porto | 910 | Porto | TRC016 / 6676 | TRC019 / 6648 |
| Ceccarini Riccione Station | 910 | Riccione | TRC017 / 6647 | TRC018 / 6660 |

Zone e alias dalla pagina dedicata originale; coordinate effettive dal catalogo GTFS, distinte per banchina. Per UI, 17 stazioni raggruppate; per localizzazione e dettaglio, mantenere 34 ID fisici. Non approssimare coordinate mancanti con punti inventati. Specializzato = una chiamata per entrambe le direzioni, default per schermata rapida. Generico = una chiamata alla palina selezionata per corse, orari, stato, identificativi e dettaglio. Non interrogare continuamente entrambe le API, non sommare risultati né deduplicare incrociando orari. Fallback generico solo su azione esplicita/direzione scelta, chiaramente etichettato; non mostrare risultato monodirezionale come entrambe le direzioni. Zona tariffaria non equivale a costo del biglietto.

### 4.7 Interfacce individuate e P2 sperimentale (non attive per default)

- `GET {dataBase}{basin}/journey.json?v={dataVersion}`: planner client-side, `stops` tuple `[id,name,lat,lon]`, `trips` tuple `[route,service_ids,events]`, eventi `[indice_stop,arrivo_min,partenza_min]`, `calendar` condiviso. Schema derivato dall'uso in JS; struttura e conteggi confermati nei tre bacini dai probe P2, valori degli eventi ancora da verificare (vedi §12). Il planner del sito cerca diretti e un cambio nello stesso bacino; euristiche osservate: trasferimento max 320 m, minimo 3 min, 8 candidati per fermata, attesa max 90 min, prime 100 partenze entro 180 min dalla prima, massimo 4 risultati di default; non garantisce ottimo, percorsi pedonali reali o completezza. Implementazione autonoma eventuale, non copiare il codice proprietario, preferire algoritmo minimo con dati programmati e limiti dichiarati.
- `GET {dataBase}{basin}/autocomplete.json`, `/localities.json`, `/fare-zones.json` con `?v=...`; fallback osservato su catalogBase; non necessario per ricerca locale base. `localities.localities[]` con nome/zona, `fare-zones.stops[id]` tupla zona/nome zona, `autocomplete.places[]` con kind/basin/name/zone/primary usati dal frontend. Non presumere schema completo o copertura.
- WordPress AJAX `POST https://www.startromagna.it/wp-admin/admin-ajax.php`, `Content-Type: application/x-www-form-urlencoded;charset=UTF-8`: `action=get_infobus_linea&idPost=1177` (Metromare, HTML `.news_list`), `action=sro_infobus_basin&basin=rimini` (JSON `{success,data}`), `action=sro_fare_zones&basin=rimini&from=...&to=...&fromStop=...&toStop=...` (JSON `{success,data}`, `zones/status/motivo` usati dal sito). Individuati nel frontend, validati parzialmente tramite probe hosting nei tre bacini (vedi §12); nessun retry su blocco, nessuna pubblicazione o attivazione prima di test/condizioni d'uso. Avvisi con date e link validati, zone non prezzo; non copiare HTML remoto nel DOM.
- Deep link ufficiale planner: `https://www.startromagna.it/orari-e-percorsi-vers-2-0/?area=rimini&linea=Metromare` e parametri `from`, `to`, `from_id`, `to_id`, `from_kind`, `to_kind`, `basin`, `date`, `time`, `search`, `lang`; sorgente accetta anche frammento `#sro-journey?...`. Eventuale apertura esterna esplicita, non parte del motore live; non inoltrare coordinate personali o cronologia senza richiesta. Nessuna API veicolo/GPS o GTFS-Realtime binario verificata. Non confondere feed GTFS Schedule con GTFS-RT.

## 5. Modello normalizzato, tempi e cache

**Contratto comune proposto, non schema upstream:** definire un unico `shared/contract.md` e fixture JSON sintetiche versionate. Nomi coerenti tra Java, PHP e JS. Usare JSON null per ignoto (non 0, stringa vuota o false arbitrari). Identificatori opachi; date ISO 8601 con offset/UTC, orari civili come dato distinto, minuti interi solo quando interpretabili. Proposta minima:

- `Stop`: basin, stopId, targetId|null, name, sourceNames, lat|null, lon|null, routes[], metroStationId|null, capabilities (arrivals, scheduled, location). Chiave `(basin,stopId)`. `MetroStation`: id locale stabile, name, alias, zone, stopIds[], ordine fisico; direzioni validate quando disponibili.
- `Arrival`: basin, stopId|null, metroStationId|null, source (`infobus`, `metromare`, `scheduled`), line, destination, tripId|null, vehicleId|null, scheduledTime|null, scheduledAt|null, predictedAt|null, waitMinutes|null, delayMinutes|null, status, rawStatus, observedAt, serviceDate|null. Non riempire campi sconosciuti con valori fittizi. `tripId` ha scope del bacino e della data se nota. Non usare vehicleId come identità della corsa. Stato `arriving`, `on_time`, `early`, `delayed`, `cancelled`, `no_info`, `scheduled`, `estimate`, `unknown` secondo evidenza. `predictedAt` solo se determinabile senza ambiguità; il nome non significa GPS verificato.
- `TripStop`: stopId, name, sequence, scheduledArrival, scheduledDeparture, selected, rawRowClass; coordinate opzionali da join esatto dichiarato. `TripDetail`: tripId, basin, queriedStopId, stops[], source, fetchedAt, warnings[]. Non usare classi di progresso live.
- `Envelope`: schemaVersion, source, requested identity, fetchedAt, sourceTime|null, dataVersion|null, state (`ok`, `empty`, `partial`, `stale`, `unavailable`, `schema_error`, `rate_limited`), warnings[], data. Distinguere ultimo tentativo, ultimo dato valido e orario riportato dalla fonte. Dati validi parziali segnalati; errori non equivalenti a lista vuota. Nessun campo HTML raw, stack trace, token o URL arbitrario in JSON verso UI. Migrazioni versionate; confronti semantici nelle fixture, non dipendenza da ordine delle chiavi JSON.

### 5.1 Normalizzazione degli arrivi

Riferimento temporale della fonte in Europe/Rome. Preferire orario pagina valido per Infobus e istante di risposta HTTP ragionevole per Metromare, conservando timestamp locale di ricezione; HTTP Date è data della risposta, non timestamp GPS. Confrontare con clock dispositivo/server, latenza e data locale; se orologio incoerente segnalare e non calcolare countdown preciso. Usare clock monotono per età/refresh quando possibile. Data di servizio se nota distinta dalla data della previsione; assegnare giorno a HH:mm solo con finestra temporale coerente e documentata vicino a mezzanotte, non trasformare orari passati in domani indiscriminatamente. Ambiguità DST: mantenere orario sorgente e indicare stima indisponibile.

| Risposta sorgente Infobus | Interpretazione |
|---|---|
| `In Arrivo` / `arriving` | Imminente, visualizzare «In arrivo», senza inventare 0 minuti esatti o orario GPS |
| `+ 4 minuti` con programmato 10:47 | Ritardo +4, previsto 10:51 se data coerente |
| `- 2 minuti` con programmato 11:08 | Anticipo 2, previsto 11:06 |
| `11:11` con programmato 11:12 | Orario previsto 11:11, delta matematico −1 se univoco; UI «Orario previsto», non classificazione di puntualità attribuita alla fonte |
| `No Info` | Realtime non disponibile; mostrare programmato etichettato, non ritardo, non cancellazione |
| classe `sopp` o testo `Soppressa` | Corsa soppressa; legenda utente e FAQ ufficiali confermano la semantica, markup live positivo ancora da verificare |
| `In Orario` esplicito o HH:mm uguale al programmato | Puntualità; con solo etichetta testuale non inventare un’attesa |
| Testo/classe sconosciuti | Conservare testo sanificato, «Stato non riconosciuto», nessuna attesa inventata |

Le classi `delayed` e `on-time` non distinguono sempre gli stati: `No Info` è `delayed`; `-7 minuti` è `on-time` nei campioni. Priorità alla soppressione esplicita, poi testo e classi specifiche; non dedurre puntualità dalla sola classe `on-time`/`delayed`. Legenda utente 15/12/2026: 09:13 programmato e 09:12 previsto è etichettato «In orario»; FAQ pubblica differisce nei colori. Il modello conserva il delta matematico, ma per HH:mm differente mostra «Orario previsto»; nessuna soglia arbitraria. `NO INFO` = dati GPS mancanti, non disservizio provato; UI neutra. Colore sempre accompagnato da testo. Supportare singolare/plurale, segni ASCII/Unicode, spazi e case, parsing stretto e limiti. Nessuna correzione silenziosa della grammatica upstream salvo etichette UI. Per Metromare `N min` significa attesa riportata; orario stimato = istante di riferimento + N minuti, con `~`, non orario esatto. Non dichiarare puntualità, ritardo o GPS dalla sola attesa. Ordinare arrivi noti per previsione quando coerente, imminenti prima, programmati privi di realtime chiaramente distinti e collocati per orario noto, cancellati separati; non nascondere record originali. Se data/ora incerta mantenere ordine fonte o stato separato. Non far diventare una corsa negativa automaticamente «partita». Non dedurre corse future oltre lista restituita.

**Fixture di regressione TEST 5 alle 10:50:** A00149, linea 124 Morciano 10:47 +4 → 10:51/1 min; 9 Aeroporto 10:56 +1 → 10:57/7 min; 18 Ospedale 11:00 No Info → previsto e attesa null; 16 Santa Cristina 11:10/11:10 → 20 min; 4 Tribunale 11:12/11:11 → 21 min, anticipo 1; 7 Cerasolo 11:10/11:36 → 46 min, ritardo 26. Ravenna 11:28 -8 → 11:20; Cesena linea 5 11:08 -2 → 11:06. Kennedy 10:50 → Riccione ~11:00/~11:15, Rimini ~11:02/~11:17/~11:32. Questi sono snapshot storici, mai presentati come live. Costruire fixture minime equivalenti senza redistribuire dump reali non autorizzati.

### 5.2 Aggiornamento e stato della connessione

- Refresh live immediato all'apertura della schermata e al cambio fermata, automatico ogni 60 s soltanto mentre schermata pertinente è visibile e dispositivo attivo; refresh manuale con cooldown, al rientro se scaduto. Un solo timer di rete e un timer locale di scadenza per schermata, niente intervalli moltiplicati, niente richieste per card o per carattere digitato. Non mantenere schermo acceso forzatamente. Android onResume/onPause/onStop; PWA visibilitychange/pagehide e gestione sospensione browser. No background polling, wake lock, periodic sync o cron.
- Un solo in-flight live per vista, deduplicazione per chiave, eventuali limiti globali lato hosting; cancellare o ignorare risultati di selezioni obsolete (token generazione), timeout e lifecycle corretti. Se una risposta è ancora in corso, non accodare refresh ripetuti. Home mostra preferiti con ultimo snapshot, refresh su richiesta o solo quando una singola scheda è attiva; non interrogare automaticamente tutte le fermate salvate. Nessun fan-out di tutte le linee o 9806 paline.
- Budget proposto: connect 5 s, read/total 10–15 s live, budget globale per operazione, cataloghi separati con timeout misurato e progress; max body decompresso iniziale 1 MiB live/HTML, 8 MiB catalogo/config/linea, limiti adeguabili con misura. Limite profondità e numero record; cancellazione e parsing fuori UI thread. Nessuna disabilitazione TLS. 429: rispettare Retry-After valido, sospendere richieste; 403/blocco: stop fonte e messaggio; timeout/5xx: prossimo refresh ordinario o manuale con backoff limitato, mai loop di retry. Niente retry immediato automatico. Se provider non raggiungibile, usare solo cache valida dichiarandone età.
- Mostrare stato/età: ultimo aggiornamento riuscito, «Aggiornamento in corso», «Dati non aggiornati», «Offline», «Nessuna corsa restituita», «Servizio non disponibile». Non usare badge verde per risposta vecchia o solo programmata. Se errore, mantenere ultimo dato della stessa fermata con avviso e timestamp. Decisione alpha.2: a 90 s, subito dopo un errore o con clock fonte stale nascondere attesa/previsione/stato corrente (inclusi «In arrivo» e soppressa), mantenere orari programmati e indicazione «Dato non aggiornato». Timer esclusivamente locale per scadenza, senza chiamate extra. L’ETA non viene decrementata; etichetta «al rilevamento» e timestamp. Refresh foreground 60 s, cooldown minimo 5 s, errori 120/240/480 s, HTTP 429 Retry-After valido (minimo 120 s), HTTP 403 stop automatico per la vista; azione manuale esplicita consentita. TTL UI distinti dalla retention e dal polling. Non decrementare i minuti ricevuti come se fossero una nuova osservazione; nella v1 mostrare il dato della fonte e l'età, non countdown sintetico. Valutare countdown locale solo in seguito, esplicitamente come stima e entro TTL.

### 5.3 Cataloghi, persistenza e offline

Cataloghi download al primo uso del bacino e controllo aggiornamento al massimo giornaliero durante utilizzo; nessuna richiesta periodica in background. Aggiornamento manuale esplicito con limite. Salvare versione, timestamp, provenienza, validità, schema, ETag/Last-Modified se realmente presenti; usare richieste condizionali GET dove supportate. Non hardcode i conteggi del test come soglia esatta: validare plausibilità, duplicati, copertura e cambiamento significativo senza scartare aggiornamenti legittimi. Staging + sostituzione atomica dopo verifica; non cancellare catalogo valido su errore, versione sconosciuta o risposta parziale. Se cambia versione, non combinare silenziosamente route/search/calendar di generazioni diverse. Per un bacino, commit coerente; distinguere cache di Infobus (senza versione dataset) da GTFS. In caso di assenza config, usare ultima config valida con indicazione data, non far sembrare recente un vecchio snapshot. Versione query non prova immutabilità dei file: non promettere rollback upstream; mantenere snapshot locale coerente e solo quando autorizzato.

Android: SQLite nativo per cataloghi indicizzati per basin/stopId e ricerca nome, metadati versioni; `SharedPreferences` per preferiti, ultimo bacino, tema; cache file privati per JSON linea se semplice. Migrazioni transazionali, preservare preferiti anche se palina temporaneamente non disponibile. PWA: backend stateless senza cache server persistente; browser IndexedDB per dati normalizzati offline, se necessario, localStorage solo piccole preferenze (fallback in memoria). Non salvare grandi JSON in localStorage. Nessun DB server. Cache linea lazy solo al primo utilizzo; budget LRU proposto 20 MiB per piattaforma, misurare e adattare; metadata e preferiti separati dall'eviction. Dati persistenti e caching upstream subordinati alle condizioni d'uso. Se non autorizzati, limitare memoria temporanea o disabilitare funzione e spiegare offline limitato. Niente dump massivo all'installazione. Offrire «Aggiorna dati» e «Cancella dati offline» senza perdere preferiti salvo scelta esplicita; gestione quota, corruzione, storage negato e migrazione fallita. Offline: ricerca locale, preferiti, linee/percorsi programmati già scaricati e datati; niente realtime simulato. Non usare orari scaduti come validi per oggi. Snapshot live offline eventuale solo in memoria/sessione e sempre etichettato, non requisito di persistenza.

## 6. Architetture applicative e sicurezza

Struttura indicativa, da semplificare in base al sorgente reale. Nomi Java soggetti a convenzioni native. Non moltiplicare classi vuote, file o layer per imitare la proposta.

```text
romagna-live/
  master_prompt.md
  readme.md
  changelog.md
  license                    # solo dopo decisione sulla licenza
  docs/research.md
  docs/tests.md
  shared/contract.md
  shared/fixtures/           # sintetiche, senza dati privati
  android/
    settings.gradle
    build.gradle
    app/build.gradle
    app/src/main/AndroidManifest.xml
    app/src/main/java/it/romagnalive/app/
      MainActivity.java
      api/HttpClient.java
      api/InfobusApi.java
      api/MetromareApi.java
      api/GtfsApi.java
      data/Models.java
      data/ArrivalParser.java
      data/TransitRepository.java
      data/TransitDatabase.java
      ui/Theme.java
      ui/...                 # viste solo quando utili
    app/src/main/res/        # drawable, layout se utili, values, icone
  web/
    index.php
    api.php
    config.example.php
    src/http.php
    src/infobus.php
    src/metromare.php
    src/gtfs.php
    src/normalize.php
    src/cache.php
    assets/style.css
    assets/app.js
    assets/icons/           # PNG/SVG locali
    manifest.webmanifest
    sw.js
    offline.html            # se separata dalla shell
    .htaccess               # Apache, documentare altri server
  tests/                    # runner locali/parità
  scripts/                  # build/package locali
```

### 6.1 Android

Una Activity, navigazione nativa e stato coerente per schermate, `onSaveInstanceState`/ripristino selezione e rotazione senza duplicare richieste. UI thread solo per rendering, executor limitato per HTTP/parse/DB; cancellazione/guardie al destroy, callback obsolete ignorate. Android network security config HTTPS-only, cleartext disabilitato, verifica certificati/hostname standard, no trust-all, no pinning fragile senza ragione. `HttpsURLConnection` connessione e stream chiusi sempre; redirect manuale allowlist; compressione con limite post-decompressione. `org.json` con schema validato. SQLite query parametrizzate; evitare dati sensibili in Logcat, crash reports o backup cloud; definire esplicitamente backup/data extraction e consentire eventualmente export preferiti locale solo dopo approvazione. Nessuna chiave server inclusa nell'APK. Permission minimali, gestione rifiuto/revoca GPS e posizione approssimativa; GPS su richiesta, timeout, accuracy/età e provider Android disponibili; non bloccare la ricerca se nessuna posizione. Non richiedere notifiche, storage esterno o posizione background. APK installabile via sideload, firma verificabile, aggiornamento sopra precedente soltanto con stessa applicationId e certificato e versionCode crescente. Non promettere installabilità su Android non testato; misurare release APK, non gonfiare con dipendenze/ABI inutili.

### 6.2 PHP/PWA: server e contratto browser

`index.php` shell/app responsive; `api.php` controller a operazioni finite, adapter upstream e normalizzazione PHP; URL relativi per funzionare in sottocartella. Nessun proxy generico, nessuna URL provider passata dall'utente, nessun HTML upstream servito come pagina propria. Frontend richiede solo dati funzionali normalizzati. API locale proposta (schema da congelare prima dell'implementazione):

| Operazione GET same-origin | Parametri ammessi | Funzione |
|---|---|---|
| `api.php?action=catalog&basin=rimini` | basin enumerato | Catalogo unificato/cache metadati |
| `api.php?action=arrivals&basin=rimini&stopId=A00149` | basin, stopId, targetId facoltativo dal catalogo | Arrivi generici, targetID risolto server-side se assente |
| `api.php?action=metro&station=kennedy` | id locale in allowlist | Arrivi dedicati Metromare |
| `api.php?action=trip&basin=rimini&stopId=A00149&tripId=RN4088453` | tripId da risposta recente della stessa palina, validazione sintattica | Dettaglio corsa |
| `api.php?action=schedule&basin=rimini&route=124` | route esistente in config/catalogo | Dataset linea normalizzato/validato |

GET read-only, POST/altre operazioni locali solo per mutate state realmente necessarie (con protezioni origin/CSRF); non usare GET per azioni amministrative. `targetId` e `tripId` originali delle fonti, validati per formato/lunghezza; client ricava gli ID dal catalogo e dagli arrivi, backend non attesta più l’associazione con token locali. Se targetId assente, risolverlo dal catalogo. Non aggiungere firma o storage server per uso personale autenticato. Risposte JSON UTF-8, MIME e status coerenti: input invalido 400, non trovato 404, rate limit 429, upstream non disponibile 502/503, schema errore esplicito, empty valido 200; stale può essere 200 con flag chiaro. Definire limiti a input e output, HTTP `Cache-Control: no-store` per live/API private salvo policy esplicita per cataloghi; eventuale cache applicativa non modifica l'età del dato. Nessun CORS permissivo. Rifiutare richieste cross-site quando rilevabili; difesa in profondità, non prova di autenticazione. Metodi allowlist, request body limit, `Content-Type`, escaping, niente `eval`, niente shell da input, path traversal/SSRF/XXE/XSS prevenuti. Browser costruisce DOM con `textContent` e attributi validati, non `innerHTML` di dati esterni. Nessun parametro arbitrario di upstream, header o URL inoltrabile.

**Hosting e rete PHP:** cURL con verifica TLS peer/host, no redirect automatici generici; redirect osservato `.aspx` → senza estensione consentito solo su HTTPS stesso host/path e query semanticamente coerente, numero massimo 2 proposto. Altri redirect solo allowlist motivata, nessuna credenziale o cookie inoltrati. Normalizzare URL, rifiutare scheme non HTTPS, userinfo, fragment, porta inattesa, path fuori allowlist, host ambiguo; DNS pubblico atteso, nessun URL scelto da utenti o config remota non validata. Bloccare redirect verso reti locali/privati; considerare DNS rebinding con guardie adeguate, non dichiarare audit SSRF completo. Limiti byte e tempo durante streaming, decompress cap, nessuna risposta grezza all'utente. PHP cURL e stream fallback se testato; TLS non disattivabile via opzione. cURL assente → diagnostica chiara se fallback non previsto. `display_errors=0` in produzione, log minimali senza localizzazioni/preferiti/body upstream/credenziali; nessun log delle corse individuali per default.

**Rate/cache server (KISS.1):** backend PHP stateless, nessuna directory privata, lock, chiave HMAC, sessione o cache persistente server. Solo riuso in memoria durante la singola richiesta, cache client opt-in già prevista. Un solo in-flight live per vista, refresh foreground ogni 60 s; rispettare 429 e non riprovare ripetutamente. Nessun limite globale applicativo tra dispositivi/schede: eventuale rate limiting gestito dall’hosting se necessario, non inventare limiti del provider. Non esporre pubblicamente il proxy. Auth a livello hosting per area personale (preferita/necessaria prima di esposizione pubblica del proxy); configurare scope per shell, api e sw. Non fare affidamento su robots.txt o link segreto come controllo accessi. Nessun cookie applicativo obbligatorio. Impostare `X-Content-Type-Options: nosniff`, CSP (default-src/self, script/style self, connect-src self, object-src none, base-uri self, frame-ancestors none, img-src self/data solo se necessario, worker-src self, manifest-src self), referrer policy restrittiva, Permissions-Policy geolocation=(self) e funzioni non usate negate; adeguare alle esigenze e testare, no unsafe-eval o unsafe-inline per comodità. HSTS solo se compatibile con hosting e amministratore; non imporre su domini non gestiti. Apache `.htaccess` e alternativa documentata per server senza supporto, protezione `src`, config, docs/test, backup e diagnostica; non distribuire script di test live in webroot.

### 6.3 PWA: installabilità, lifecycle e offline reale

Web app vera, non semplice pagina con icona: HTML/CSS responsive, JavaScript nativo per fetch, ricerca, aggiornamento, storage, navigazione e service worker. Nessun framework o bundle. Il flusso principale deve funzionare sui browser moderni con JS, anche senza installazione; offrire fallback leggibile/link ufficiale se JS disabilitato, non promettere completa parità no-JS. Manifest locale con `id`, `name`, `short_name`, `lang=it`, `start_url`/`scope` relativi alla sottocartella, `display=standalone`, theme/background coerenti, icone PNG originali 192×192 e 512×512 (maskable dedicata), icona Apple touch se utile. HTTPS o ambiente localhost per development; MIME corretti per manifest/sw. Installazione secondo browser/OS (Android Chromium, iOS Safari Aggiungi a Home dove supportato): non promettere prompt universale. `beforeinstallprompt` solo se disponibile e dopo azione utente; niente banner invasivi. Nessun requisito di store o account.

Service worker registrato con scope stretto e file locale `sw.js` nella radice dell'app. Cache shell con lista esplicita versionata, asset versionati, preferire cache-first solo per statici immutabili, navigation network-first con fallback shell offline. Non usare `cache.addAll` su risposte non validate/private o reindirizzate al login. Non cache indiscriminata di navigazioni/risposte auth, POST, `api.php?action=arrivals/metro/trip`, errori, HTML Infobus o risposte private. Arrivi live network-only, gestione offline in UI. Cataloghi/orari eventualmente salvati in IndexedDB solo quando consentito, validati, versionati e datati. Cache non è autenticazione né isolamento tra utenti dello stesso profilo browser: su host con protezione privata, cache solo shell statica priva di dati personali; offline/catalogo a scelta e con informativa locale. Se è necessario revocare accesso anche offline, disabilitare persistenza di dati privati; l'auth HTTP non può cancellare cache già scaricata. Non promettere logout gestito dal sito se auth hosting non lo offre; «Cancella dati locali» disponibile. Nessun contenuto sensibile in Cache Storage.

Aggiornamenti SW: cache prefix esclusivo dell'app/scope, rimuovere soltanto cache obsolete proprie dopo attivazione sicura; non cancellare altre PWA o preferiti. Nuova release pronta → avviso «Aggiornamento disponibile» e reload esplicito quando non ci sono operazioni in corso, evitare `skipWaiting`/`clients.claim` automatici se possono mescolare versione JS/API. Compatibilità temporanea schema e rollback testati; in caso di deploy parziale/errore, vecchia shell funzionale o fallback chiaro. Non usare cache-busting aggressivo su ogni apertura. Gestire service worker assente, storage denied/quota/eviction, offline prima installazione (nessuna shell disponibile), cambio rete, tab multipli, ripresa da background, standalone e browser. Non aggiungere Background Sync, Periodic Sync, Web Push o notifiche nel MVP. Nessuna fetch a Start Romagna direttamente dal browser, anche in SW; tutti gli upstream passano da PHP, non da workaround CORS o proxy pubblico. Coordinate GPS restano nel browser, calcolo locale con Geolocation API, `getCurrentPosition` su richiesta, accuratezza/timeout, nessun `watchPosition` permanente. Aprire link esterni con azione utente e `noopener` quando opportuno. Nessun beacon o analytics.

## 7. UI, UX e perimetro prodotto

**Design system comune:** mobile-first, desktop PWA responsive e non semplice vista telefono ingrandita. Proposta iniziale dark navy `#101925`, surface `#202D3D`, testo `#FFFFFF`/`#A2B0C1`, accento teal `#66DFC0`; tema chiaro con fondo `#F5F7FA`, testo scuro, accenti scuriti per contrasto. Direzioni Metromare eventualmente blu/arancio con testo sempre visibile, ritardo/anticipo/soppressione distinguibili per parole e simboli, non solo colore. Verificare contrasto WCAG, non assumere token tutti AA. Font sistema (Roboto Android, system-ui web), nessun font remoto. Spaziatura coerente, tap target almeno 48dp Android / 44 CSS px web come obiettivo, gerarchia e numeri tabulari, card compatte, niente skeleton/animazioni lunghe, rispetto `prefers-reduced-motion` e font di sistema. Android TalkBack/contentDescription, focus, font scaling e edge-to-edge; PWA HTML semantico, label, focus visibile, tastiera, ARIA solo dove serve, annunci live non invasivi, reflow a 320 CSS px, safe-area inset, orientamento, dark mode e zoom 200%. Non aggiornare tutta la lista perdendo scroll/focus. Non replicare status bar finta dell'OS.

**Navigazione proposta:** Home, Fermate, Metromare, Linee (o sezione Linee accessibile dalla ricerca), Impostazioni in header. Preferiti in Home e filtro ricerca, senza tab inutilmente duplicati. Dettaglio fermata/corsa con back nativo, PWA History API semplice quando necessaria e URL locali ripristinabili senza parametri personali. Evitare più tab concorrenti per autobus e ricerca se equivalenti. Scelta definitiva dopo prototipo e prove di usabilità, mantenendo priorità a prossima partenza. Android/PWA stessa terminologia e flusso, non pixel-identici.

**Schermate:**

1. Home: brand, ricerca immediata, ultimi/preferiti salvati localmente, accesso Metromare e «Fermate vicine». Se nessun preferito, invito a cercare; niente dati demo spacciati per live. Preferiti nome, bacino, palina/stazione, ultimo snapshot etichettato se disponibile; non tutte chiamate automatiche. Ricerca e salvataggio in pochi tocchi; apertura preferito diretta.
2. Fermate: ricerca locale per nome e codice palina, filtro bacino e linea se nota, risultati paginati/limitati, ranking esatto/prefisso prima di fuzzy semplice, accent insensitive; disambiguare omonimi per codice, bacino, linee e distanza se disponibile. No query upstream per carattere, debounce leggero solo se misurato. Geolocalizzazione su richiesta con lista vicinanza (distanza in linea d'aria, non percorso pedonale), accuracy, raggio configurabile ragionevole; no coordinate → ricerca manuale, non scartare paline. Haversine/WGS84 o formula locale documentata, zero geocoding esterno. Non scegliere automaticamente banchina opposta o senso di marcia solo per distanza. Indicare bacino di servizio, non comune inferito.
3. Arrivi fermata: nome, codice, bacino, stella preferito, ultimo aggiornamento e refresh. Card compatta con numero linea, destinazione, attesa prevista o stato, orario programmato/previsto separati, ritardo/anticipo espliciti, «No info» distinto. Filtri linea/destinazione e solo realtime senza nascondere default programmati. `In Arrivo` non equivalenza con 0; `No Info` non cancellata; cancellata visibile e non contata come prossima corsa. Nessuna risposta valida → stato vuoto, offline o errore distinguibili. Tocca card → dettaglio solo se tripId noto.
4. Metromare: 17 stazioni in timeline ordinata da Rimini a Riccione, zone 900/951/910 come info, selettore e preferiti; due direzioni in schede con primo arrivo grande e successivi minuti, stima orario con ~ se derivabile, aggiornamento. Capolinea una direzione disponibile quando confermata; distinguere assente dal dato non disponibile. Pulsante dettagli per direzione → palina generica effettiva, identificativo mezzo se disponibile e percorso della corsa. Non forzare associazione di una singola corsa specializzata a un tripId; mostrare lista generica della direzione scelta.
5. Dettaglio corsa: linea, destinazione, trip ID opzionale in info, vehicle ID solo se disponibile, sequenza cronologica di fermate e orari programmati, evidenziare fermata selezionata. Non disegnare icona bus in movimento, progress bar di viaggio live o «già passata» basata su rowClass. Mostrare discrepanze quando rilevanti e dati parziali. Tracciato solo schematico nativo/SVG locale se aggiunge valore, non mappa cartografica obbligatoria. Nessun accesso a tile server nel MVP.
6. Orari e linee: area → linea → variante/direzione → fermata/data; prossime partenze o tabella oraria per giorno; dati GTFS-derived e versione, PDF ufficiale link esplicito se disponibile. Caricare file linea su richiesta, consultazione offline se già presente/valido. Gestire route vuota o PDF-only senza inventare disponibilità. Nessuna pianificazione con coincidenze nel MVP. Non simulare realtime da orari programmati in assenza rete.
7. Impostazioni/Informazioni: tema, bacino, gestione cache/aggiornamento dati, geolocalizzazione solo su richiesta, versione app e dataset, fonti, privacy/licenze, guida installazione PWA (solo web), diagnostica minima locale senza richieste extra. Testare cambio tema/font, permesso negato e storage pieno. Non esporre host privati, chiavi, log o raw HTML. Nessun account o sincronizzazione cloud nel MVP.

## 8. Ricerca indipendente e priorità

**Ricerca Internet obbligatoria durante ogni ciclo di sviluppo sostanziale:** controllare fonti primarie e alternative per Android SDK/Java, sicurezza rete, compatibilità e target API, PWA manifest/service worker/cache/installabilità, PHP 8.4/DOM/cURL, GTFS, accessibilità, condizioni dati Start Romagna e API ufficiali eventualmente disponibili. Non limitarsi al master, ai sorgenti precedenti o alle conoscenze interne del modello. Query diverse e iterative, anche inglesi; aprire fonti effettive, controllare data, versione, licenza, evidenze contrarie e compatibilità reale. Preferire documentazione ufficiale, repository originali, issue/PR/test; community come piste da validare. Non attribuire audit di sorgenti o collaudi a fonti non lette. Nessuna ricerca di evasione dei controlli, credenziali o endpoint riservati. Se rete indisponibile o utente vieta ricerca, dichiararlo e svolgere parte verificabile. Non trasmettere sorgenti privati, log, token o dati personali alla ricerca. L'obbligo riguarda sviluppo, non impone dipendenze o traffico runtime.

Tradurre ricerca in decisioni: beneficio per utente, complessità, affidabilità, manutenzione, privacy, compatibilità, termini d'uso e test necessari. Adottare solo quanto supera No Libs/KISS/Pareto/Standards First. Documentare URL, data consultazione, versione, risultato e limiti in `docs/research.md`; consolidare nel master solo acquisizioni durature. Riferimenti iniziali da consultare/verificare, non attestazione di audit live:

- Start Romagna: https://www.startromagna.it/orari-e-percorsi-vers-2-0/ ; https://infobus.startromagna.it/SceltaFermata.aspx ; https://infobus.startromagna.it/metromare.aspx ; https://servizi.startromagna.it/opendata/Default ; verificare condizioni e licenze di ciascuna fonte, non estendere una licenza al servizio Infobus senza evidenza.
- GTFS Schedule: https://gtfs.org/documentation/schedule/reference/ ; GTFS Realtime separato: https://gtfs.org/documentation/realtime/reference/ .
- Android: https://developer.android.com/guide/components/activities/activity-lifecycle ; https://developer.android.com/privacy-and-security/security-config ; https://developer.android.com/develop/sensors-and-location/location/permissions ; https://developer.android.com/studio/publish/app-signing ; https://developer.android.com/tools/apksigner ; https://developer.android.com/guide/topics/ui/accessibility .
- Web: https://html.spec.whatwg.org/ ; https://www.w3.org/TR/appmanifest/ ; https://www.w3.org/TR/service-workers/ ; https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps ; https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API ; https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API .
- PHP: https://www.php.net/supported-versions.php ; https://www.php.net/manual/en/book.curl.php ; https://www.php.net/manual/en/book.dom.php ; https://www.php.net/manual/en/function.flock.php . HTTP RFC 9110/9111: https://www.rfc-editor.org/rfc/rfc9110 , https://www.rfc-editor.org/rfc/rfc9111 ; URI RFC 3986: https://www.rfc-editor.org/rfc/rfc3986 ; WCAG 2.2: https://www.w3.org/TR/WCAG22/ ; OWASP: https://cheatsheetseries.owasp.org/ .

**P0 — MVP comune:** contratto dati/fixture, trasporto HTTPS, config dinamica e catalogo unificato, arrivi Infobus, Metromare dedicato con accesso generico, preferiti e ricerca, dettaglio corsa, UI comune e aggiornamento 60 s con lifecycle, PHP deploy/PWA shell/installazione/offline esplicito, APK nativo installabile e firmato, sicurezza e diagnosi. Prima implementare vertical slice completa (catalogo → selezione → arrivi su entrambe le piattaforme), poi estendere; niente sviluppo monolitico non testato.

**P1 — completamento prima di 1.0 stabile:** fermate vicine GPS locale, filtri, orari programmati e cache offline autorizzata, gestione completa errori/stati/soppressioni, tema chiaro/scuro/sistema, validazione calendar/DST, test UI/hosting/device, upgrade/rollback e prestazioni. P0/P1 insieme costituiscono perimetro 1.0 proposto. Non bloccare rilascio alpha/RC utile per una funzionalità P1 non ancora validata; dichiarare esattamente mancanze per piattaforma. Non dichiarare 1.0 stabile finché gate della sezione 9 non è soddisfatto.

**P2 — richiesto dall’utente insieme a P0/P1 il 15/12/2026; implementazione sperimentale e ricerca condizionata:** avvisi e deviazioni per linea/bacino, zone tariffarie, autocomplete località avanzato, planner diretto/un cambio su journey.json, eventuale mappa schematica o cartografica solo con evidenza di necessità e policy/No Libs, widget Android e notifiche solo su richiesta e con valutazione consumi/privacy. Nessuna posizione GPS veicoli, predizione AI, bigliettazione, account, analytics o tracking senza fonte/supporto e nuova decisione esplicita. Non forzare parità PWA/Android per feature OS-specific; documentare differenze. Valutare preferiti export/import locale se richiesto, non sincronizzazione cloud automatica.

**Ricerca residua mirata, non nuovo TEST 6 generalizzato:** casi di risposta vuota reale e soppressione, direzioni/capolinea delle 34 paline TRC, cambio giorno e DST, markup mutato, perdita rete, orologio sorgente, eventuali limiti documentati e termini d'uso. Validare eventuale fonte ufficiale GTFS-RT prima di introdurla; non indovinare endpoint. Usare fixture sintetiche negative e pochi smoke test autorizzati, non poll ripetuti o enumerazioni. La fase di discovery già svolta basta per iniziare implementazione del nucleo; non rimandare per ricerca non essenziale.

## 9. Protocollo di sviluppo, test e consegna (locale + GitHub Actions)

Leggere sorgenti/ZIP reali, baseline e report, riprodurre test esistenti, ricerca aggiornata, implementazione mirata e test negativi. La baseline storica `0.1.0-design` non aveva sorgenti o collaudi. La candidata corrente `0.1.0-alpha.1` contiene sorgenti, test parziali e workflow, non APK compilato in questa sessione. versioni monotone, prerelease distinte da stabile, Android `versionCode` sempre crescente. Mantenere matrice piattaforma × feature × test (fixture, live, device, hosting). GitHub Actions richiesto per compilare e produrre l’APK; runner locali facoltativi documentati. Comandi indicativi da rendere effettivi nel README al momento dell'implementazione, non dichiarare che esistono già:

```sh
# Web (PHP 8.4.x)
php tests/run.php
php -S 127.0.0.1:8080 -t web
# Android, dalla directory android con SDK/JDK compatibili installati
./gradlew assembleDebug
./gradlew assembleRelease
# Verifica su APK reale con Build Tools compatibili
apksigner verify --verbose --print-certs app-release.apk
```

Windows CMD: `gradlew.bat` e comandi equivalenti, nessun PowerShell obbligatorio. Se non si usa Gradle wrapper, documentare Gradle locale e versione. Test Android di logica senza emulatori quando possibile, test strumentali solo SDK/dispositivo; se toolchain disponibile compilare davvero, non consegnare sorgente chiamandolo APK. Release firmata con chiave dell'utente solo se disponibile; in sua assenza consegnare debug firmato chiaramente identificato, oppure sorgenti e istruzioni se non compilabile. Non creare chiavi di produzione non richieste e non distribuire credenziali. Verificare SDK/JDK effettivi e dipendenze di build risolte; nessuna promessa di toolchain offline già installata. PHP locale server di sviluppo non replica HTTPS/auth/cache dell'hosting. Browser automation opzionale solo QA (non runtime), non obbligare installazione Python sul hosting. Se test live non eseguibili da ambiente di sviluppo, fornire script diagnostico PHP autonomo, scaricabile, protetto e temporaneo, da eseguire su hosting dell'utente, con poche richieste e output JSON sanificato; rimuovere dopo test. Nessun endpoint diagnostico pubblico permanente. Il precedente TEST 4/5 è evidenza della fonte, non collaudo app.

**Matrice minima di collaudo:**

| Area | Casi positivi e negativi obbligatori |
|---|---|
| HTTP/ASMX | 200 valido, doppio JSON vs array, d assente/null/schema corrotto, 403/429/5xx, timeout, TLS errore, redirect allowlist e vietato, body oversize/compressione, content-type inatteso |
| Catalogo | 3 bacini, numeri/stringhe/zeri iniziali, duplicati per bacino, omonimi, join full outer, Infobus-only/GTFS-only, coordinate invalide/null, aggiornamento atomico e rollback, cambio versione e route condivisa/vuota |
| Arrivi HTML | Campioni minimi equivalenti a tre bacini, tag/attributi riordinati e annidati, entità UTF-8, classi multiple, spazio, trip/mezzo vuoto, palina errata, zero card valido vs pagina errore, schema cambiato, parziale, markup/script malevolo, nessun fetch risorse HTML |
| Stati e tempo | Tutti gli stati noti e sconosciuti, anticipo/ritardo/HH:mm, In Arrivo, No Info, soppressa sintetica, clock incoerente, mezzanotte, DST, dati scaduti, niente countdown inventato, orari 24+ |
| Metromare | 17 alias/34 ID, carattere % nel JSON, cinque test iniziali come fixture, due direzioni/capolinea, confronto generico TRC001/002, alias non valido, lista vuota, dati incoerenti, nessuna falsa associazione trip |
| Percorso | Ordine discendente/ascendente, rowClass non GPS, sequence duplicata, palina ripetuta, ID mancanti, nessun match, 75/53/32 stop come casi storici equivalenti, differenze orario sorgente preservate |
| Orari | Join variante/times/stop, service_ids multipli, add/remove e giorni tutti zero, calendario mancante, giorno festivo, 25:15, validità scaduta, terminale, più occorrenze, route non disponibile |
| Lifecycle/cache | Cambio fermata rapido, rotazione/back/resume, schermo spento/tab hidden, refresh manuale simultaneo, richiesta scaduta, race generation, cache stessa chiave, dati vecchi e rete assente, niente fan-out preferiti, storage negato/quota/corruzione |
| PHP security | Input e route non ammessi, path traversal, SSRF, XXE, XSS, lock/concorrenza, accesso diretto file privati, origin/CORS, CSP, auth hosting, errori sanificati, nessun upstream da browser |
| PWA | HTTPS e sottocartella, installabilità reale sui browser target, manifest/icon/scope, primo online e successivo offline, offline prima installazione, storage denied, SW update/rollback, cache namespace isolato, nessun live in SW, auth/login non cachati, browser non installato, permessi GPS |
| Android | Build/lint, installazione, avvio senza rete, permessi concessi/negati/revocati, app background/restore, orientamento/font/TalkBack, signed APK, upgrade stessa firma, release senza segreti, traffico HTTPS-only |
| UI/parità | Identiche fixture semantiche Java/PHP/JS, temi e contrasto, 320px, font ingrandito/zoom, tastiera/focus/reader, errori e scroll, etichette fonte, tempo per trovare prossima corsa, screenshot reali di entrambe le piattaforme |

Non indebolire test per renderli verdi; non presentare fixture come live, rendering statico come installazione reale o compilazione come collaudo su dispositivo. QA: Android almeno un dispositivo fisico dell'utente e una configurazione minSdk quando disponibile; PWA Chrome/Android e browser desktop moderni, Safari/iOS solo se dichiarato supportato dopo prova; test su hosting reale PHP 8.4.x, installazione FTP in sottocartella senza storage server, cache client, HTTPS, auth e update. Matrice test Android/PWA separata, non dichiarare verificato ciò che è solo analizzato. Per ogni risultato indica ambiente/versione/data/comando, esito e limiti. Misura cold start, dimensione APK, peso shell/assets, latenza e numero chiamate con fixture comparabili e reali quando autorizzate. Obiettivi iniziali non attestati: APK release <1 MiB, shell web CSS+JS <=100 KiB non compressi escluse icone/dati; nessun font/script remoto; ricerca locale reattiva su ~10k record, nessun overflow a 320 px; massimo una richiesta live per fermata ogni 60 s salvo azione esplicita rate-limited. Misurare, documentare scostamenti motivati, non sacrificare correttezza/accessibilità per budget arbitrario.

**Release gate:** regressioni su tutti i contratti P0/P1 inclusi, permessi/condizioni fonti adeguati, no false partenze o stati, sicurezza e privacy, cache offline e invalidazione, assenza di segreti, collaudo live mirato nei tre bacini e Metromare, direzioni confermate per funzioni che le usano, upgrade/rollback APK e FTP/PWA/SW, test dispositivo fisico/hosting, accessibilità e documenti aggiornati. Endpoint empirici restano sperimentali indipendentemente dalla versione software. Se un gate non chiuso, mantenere alpha/beta/RC e indicare feature/ambiente aperto. Non riscrivere archivi precedenti.

**Consegna ad ogni release implementativa, nella stessa sessione:**

- `romagna-live-<version>-full.zip`: sorgenti Android + web, master consolidato, README, changelog, docs ricerca/test, fixture sintetiche, script build/package, licenze/avvisi applicabili; nessun dataset reale non autorizzato, log, segreto, config privata, backup, .git, cache build o keystore.
- `romagna-live-<version>-web-deploy.zip`: struttura flat relativa alla webroot/sottocartella scelta, solo runtime PHP/asset/manifest/SW, configurazione pubblica o esempio, istruzioni installazione minime e licenze; no test/fixture/debug. Documentare configurazione PHP senza directory/cache server, PHP/estensioni, HTTPS/auth, permessi, installazione PWA, update e cancellazione dati. Patch facoltativa dalla baseline dichiarata senza config privata; aggiornamento asset+api+sw coerente, non lasciare file obsoleti esposti, backup fuori webroot.
- `romagna-live-<version>-android-debug.apk` o `...-android-release.apk`: solo se generato realmente, firma e build variant dichiarate, applicationId/versionCode/minSdk/targetSdk, SHA-256, istruzioni sideload e verifica. Release firmata senza password/chiave nell'archivio. Se non compilabile, dichiarare blocker e consegnare sorgente Android completo con comandi locali; nessun link APK inventato.
- `sha256sums.txt` per gli artefatti effettivi; verificare ZIP integrità/allowlist, lint PHP/JS/Java quando strumenti disponibili, build e packaging riproducibili nel perimetro reale, niente file segreti. Link effettivi e report sintetico di modifiche, test, decisioni autonome, regressioni, problemi e attività aperte. Non inventare successo, installabilità o certificazione.

## 10. Decisioni ancora aperte alla baseline 0.1.0-alpha.1

Il presente master adatta struttura e metodo di TextDirections al nuovo progetto: non trasferisce permessi, licenze, test, versioni, scelte di provider o vincoli estranei. Requisiti espliciti: APK Android personale, PWA su hosting PHP, No Libs/KISS/Pareto, UI professionale, API definite prima di sviluppo. Le restanti specifiche sono decisioni tecniche proposte per iniziare senza nuove domande non necessarie: nome, applicationId, minSdk 26, licenza MIT, tema e navigazione, TTL/budget, architettura PHP same-origin, persistenza locale e roadmap. Verificarle durante implementazione, motivare eventuali variazioni e mantenere il master aggiornato. Permessi d'uso/redistribuzione delle fonti non verificati, strutture P2 parzialmente validate nei tre bacini, funzionalità P2 non collaudate, GPS veicoli non individuato; sorgente APK/PWA alpha presente; APK non compilato, PWA non installata o collaudata live. Non serve altra discovery generalizzata per cominciare la vertical slice, ma serve collaudo mirato prima della stabile.

## 11. Stato effettivo, continuità e inventario permanente — alpha.3

**Richiesta utente del 15/12/2026:** rimuovere il divieto GitHub Actions, generare APK su GitHub; procedere fino al P2 incluso e non perdere nessuna API o pista futura. Questo requisito prevale su ogni frase storica contraria. La consegna include un workflow reale. Prima esecuzione GitHub riferita dall’utente il 15/12/2026: step Android SDK fallito con `sdkmanager: command not found` (exit 127), prima di Gradle. Hotfix CI: `android-actions/setup-android@v4`, Command-Line Tools 16.0 (build 12266719), SDK 35/build-tools 35.0.0, licenze gestite dalla action, verifica esplicita di PATH, android.jar, apksigner e zipalign prima della build. JDK 17/Gradle 8.9/AGP 8.7.3 e versione applicativa invariati. Il secondo run GitHub riferito dall’utente il 15/12/2026 supera il setup SDK e arriva a `:app:compileDebugJavaWithJavac`, ma fallisce su `MainActivity.java:29` (`int cannot be dereferenced`). Hotfix Android.1: nel metodo `more()` il parametro `int a` del TextWatcher nascondeva `JSONArray a`; rinominati array `places` e parametri `start/before/count`, usato `places.length()` e `places.optJSONObject(i)`. Nessuna modifica funzionale o alla toolchain. Il nuovo run dopo Android.1 resta da verificare; nessun APK generato qui. L’utente non ha fornito repository/connessione GitHub in questa sessione. Consultare `readme.md` per upload, run, artifact e firma. In futuro, se repo e permessi disponibili, eseguire il workflow e verificare esito e APK prima di dichiarare la build riuscita. Non inviare segreti o chiave privata nella chat. Per release successive incrementare versionName/versionCode, allineare nomi e cache namespace, preservare applicationId e certificato.

**Registro API indispensabile:** `docs/api-inventory.md` fa parte integrante del master e deve essere mantenuto in ogni archivio full. Contiene tutti gli endpoint verificati e individuati, gli alias, le fonti ufficiali e alternative, le limitazioni e gli approfondimenti non ancora svolti; il master §4 rimane riferimento dei contratti dettagliati. Non eliminare le API non implementate durante streamlining. Il registro deve essere incluso nel prompt di handoff o fornito insieme al master. Per autosufficienza, le fonti ulteriori sono riepilogate anche qui:

- Open Data ufficiali `https://servizi.startromagna.it/opendata/Opendata.asmx`: `FERMATE`, `LINEE`, `LOCALITA`, `RIVENDITE`, `ZONE_TARIFFARIE` per `RN/RA/FC`, suffissi `_JSON`/`_XML`; `MATRICE_ZONALE_JSON/XML`; `GetLinee2`, `HelloWorld` elencati ma non utilità provata. GET FERMATE JSON dei tre bacini precedentemente osservati; RN campi BACINO/PALINA_ID/NOME/ZONA_TARIFFARIA. Licenza CC BY 3.0 Italia per gli Open Data salvo eccezioni; https://www.startromagna.it/servizi/open-data/ ; non estenderla a Infobus/planner. Da approfondire per integrazione anagrafica, zone, rivendite.
- BusOne indipendente `https://proxy.busone.app/start/?lang=it`: `/start/gtfs.zip`, `/start/gtfs-rt/vehicle-positions.json` e `.pb`, `/start/gtfs-rt/trip-updates.json` e `.pb`, `/start/status`, `wss://proxy.busone.app/start/ws`. GET automatici richiedono `X-BusOne-Client` (organizzazione/app/contatto reale) e `X-BusOne-Use: personal|nonprofit|commercial`; commerciale accordo scritto. Fonte rielaborata, ID separati (Metromare rn:9311), stime e GPS con copertura/timestamp propri, attribuzione OSM sulle geometrie; licenza realtime da verificare. Non attiva, non testata live, nessuna sostituzione silenziosa della fonte Start. Nessun GPS veicoli direttamente identificato in Start. Possibile ricerca futura autorizzata.
- Pagine Start: `https://infobus.startromagna.it/geo.aspx` (ricerca GPS, API dati ignota), `/CapienzaAutobusTempoReale/` (HTML GridView1, adapter P2 in alpha.3; API JSON ignota), `/SceltaFermata.aspx` e `/metromare.aspx` (sorgenti analizzati); `https://www.startromagna.it/corse-non-garantite/`, `/infobus/?b=rimini|ravenna|forli-cesena`, `/trova-zona-3/`, `/orari-in-tempo-reale/`. Pagine non equivalenti ad API; approfondire solo se utile. `localities.json`, `fare-zones.json`, fallback `catalogBase`, booklets/PDF, autocomplete e deep-link completi restano nel §4. Nessuna bigliettazione o posizione inventata.

**Sorgente effettivo alpha.3:** Android `Transit.java` (HTTP, ASMX, catalogo, parser HTML, stati, calendario, adapter P2), `MainActivity.java` (UI native, preferiti, GPS, filtri, lifecycle, orari, strumenti), `ArrivalDisplay.java` (presentazione pura Java, test condivisi con `web/assets/arrivals.js`), `Planner.java`, `RouteSketch.java`, `FavoriteWidget.java`. PWA `web/index.php`, `app.html`, `api.php`, `src/core.php`, `src/experimental.php`, `assets/app.js`, `planner.js`, `style.css`, manifest, SW e icone locali. Modello effettivo in `shared/contract.md`; le classi e schema più dettagliati del §6 sono obiettivi evolutivi, non file tutti esistenti. Per KISS, cache JSON privata su Android invece di SQLite nella prima alpha, scelta reversibile da misurare; IndexedDB PWA opt-in. Nessuna dipendenza runtime esterna. PHP config esempio disabilitato fino ad auth hosting e verifica condizioni; P2 e cache client esplicitamente opt-in, non tutti flag true. Revisione web KISS.1 senza directory privata, token o cache server; vecchie opzioni ignorate. Adapter diretti Android, nessun hosting necessario per APK. Build toolchain JDK17, Gradle8.9, AGP8.7.3, compileSdk35, target34, min26, applicationId it.romagnalive.app, versionCode3; setup SDK esplicito tramite android-actions/setup-android@v4 (CLI 16.0), target34 per sideload alpha, rivalutare prima di stabile.

| Livello | Implementato nella alpha.3 | Limiti e gate aperti |
|---|---|---|
| P0 | Cataloghi, ricerca, preferiti, arrivi bus/metro, dettaglio, refresh foreground, UI, PWA shell, workflow APK | Compilazione Android/GitHub, collaudo reale, parser Android e DOM, edge case live, sicurezza/permessi e caching da verificare; non stabile |
| P1 | GPS locale, filtri, orari per data di servizio, calendario, cache opt-in, temi, tracciato | DST/notte e servizio giorno precedente non completi, cache budget Android/browser da misurare, aggiornamenti coerenti di dataset, test fisico/hosting e parità da completare |
| P2 | Adapter avvisi bacino/linea, zone, autocomplete esplorativo, planner programmato diretto/un cambio alla stessa palina, schema grafico, widget primo preferito (senza polling), capienza/rilevazioni su richiesta | Contratti P2 parzialmente validati con probe hosting nei tre bacini (vedi §12), non collaudati nelle app; planner non ricerca trasferimenti pedonali/hub e non garantisce completezza; localities/fare-zones e integrazione avanzata da implementare; nessun tile cartografico, notifica automatica, mappa GPS mezzi; avvisi condivisi e scadenza da raffinare |

La roadmap P2 è stata affrontata, non completamente chiusa: non spacciare adapter sperimentali o widget accesso rapido per tracking/notification live. Le verifiche PHP/JS, parsing Java, tentativi browser e limiti ambientali sono riportati in `docs/tests.md`. Per il prossimo ciclo usare collaudo funzionale mirato P2 e build GitHub, non ripetere discovery T1–5. Non distribuire dati live o fixture reali non autorizzate. Licenza del codice MIT ancora proposta, non scelta automaticamente. `docs/research.md` contiene fonti primarie consultate e decisioni; `changelog.md` storico. Il prossimo LLM deve leggere questi file oltre al master, riprendere dallo stato effettivo, testare prima di estendere, consolidare il master senza perdere le piste P2.

**Principio finale:** prima correttezza, poi completezza, poi estetica e ottimizzazione; sempre il minor numero di tocchi, chiamate e dipendenze necessario a conoscere il prossimo mezzo. Nessuna differenza nascosta tra ciò che l'app mostra e ciò che la fonte sa realmente.

## 12. Aggiornamento di continuità — evidenze P2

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


## 13. Decisioni permanenti e stato operativo alpha.3 (15/12/2026)

**KISS.1 — vincolo utente prevalente:** nessuna directory privata, `private_dir`, `persist_catalogs`, `request.lock`, `signing.key`, HMAC, cache PHP su disco, sessione o database server. Backend stateless con identificativi originali, host/endpoint fissi, validazione sintattica, TLS, timeout e limiti risposta. Vecchio config compatibile (opzioni obsolete ignorate). Auth hosting per uso personale e verifica condizioni; niente proxy pubblico. Nessun rate limit globale server: cooldown/backoff lato client non lo sostituisce. Cache browser/Android opt-in invariata nella sostanza. Non reintrodurre infrastrutture superflue.

**UI.1 → alpha.2 — UI/Look’n’Feel professionali, Pareto e streamlining:** sidebar da 1000 px, menu superiore 700–999 px, menu inferiore mobile; griglia fermate compatta, ricerca affiancata agli arrivi solo da 1200 px, filtro dei risultati modificabile in loco, metadata tecnici in disclosure, tabellone arrivi con righe, linea/destinazione/stato/attesa/programmato distinguibili. Android nativo: stessa semantica e palette degli stati, nav selezionata, logo bicolore, feedback nativo touch, risultati con codice/linee/conteggio, preferito senza richiesta extra. No framework, font remoti o nuove dipendenze. Non chiamare il layout definitivo: screenshot utente UI precedente mostrano criticità su PC; browser QA locale bloccato da policy (non aggirata), collaudo visuale reale ancora necessario. Compatibilità preferiti e config mantenuta; versionCode 2 per alpha.2 (ora 3), firma debug del runner può cambiare.

**Legenda ed evidenza:** `docs/evidence/infobus-legenda-utente-20261215.webp` è lo screenshot fornito dall’utente, conservato solo nell’archivio sorgente privato, non nel deploy o come asset UI. Non attribuire licenza di ridistribuzione. Sei stati, test condivisi in `shared/fixtures/arrival-display.tsv`; logica di presentazione pura `ArrivalDisplay.java` e `web/assets/arrivals.js`, regression Java 17 e Node nel workflow. Soppressa testuale/classe, No Info distinto, etichette con contrasto, previsione e scostamento separati. Calendario: data valida sempre, ID di servizio senza calendario corrispondente non circola ai fini del calcolo; lista ID vuota rimane compatibile con fixture storica. Non inventare viaggi.

**Rete e UI:** un refresh in-flight per client, controllo generazione, cooldown, backoff e Retry-After; risposta obsoleta ignorata, stessa vista avvisi/località/orari protetta da versione richiesta. Nessun polling background. Scadenza immediata su errore o a 90 s; niente countdown sintetico. Valutare solo dopo collaudo eventuale cancellazione attiva delle chiamate, budget cache uniforme, qualità/parità completa parser e lifecycle, calendari reali/notte/DST, planner P2 hub/interbacino, avvisi/zone/località e mappe. Non trasformare il consolidamento in un aumento indiscriminato delle feature. P2 disattivato per default e non validato end-to-end. Alpha.2 non integrava capienza; alpha.3 introduce il solo adapter HTML P2 descritto sotto. Inventario originale conservato. Verifica pubblica FAQ Infobus, pagina capienza, W3C WCAG 2.2, GTFS best practice e Android Views in `docs/research.md`.

**Capienza alpha.3 (evidenza utente 15/12/2026):** URL fisso HTTPS GET `https://infobus.startromagna.it/CapienzaAutobusTempoReale/`, tabella HTML iniziale `GridView1`, colonne Area/Linea/Fermata/Codice Fermata/Veicolo/Livello/Data. ASP.NET Timer1 20000 ms, filtri JS locali; non replicare postback, VIEWSTATE o script. `Img/stopCompleto.png` = full, `Img/checkedNormale.png` = normal, `Img/cerchioNonDisp.png` = unavailable, altri = unknown. ID stringa; timestamp civile Europe/Rome, scartare date invalide e ambigue DST. Nessun GPS, direzione, numero passeggeri o tripId in questa fonte; `Sort$LastLocalization_DESC` è un indizio nominale non garanzia della semantica della fermata. Mostrare sempre «al rilevamento» e timestamp; soglie progettuali al caricamento 0–90 s recente, 91–300 s ultimo noto, >300 s obsoleto, futuro non utilizzabile. Non inferire attuale occupazione da dato vecchio. Parser `web/src/occupancy.php` e `Occupancy.java`, regole pure `OccupancyRules.java`/`occupancy.js`, fixture sintetiche condivise. Sezione Altro → Capienza e mezzi, P2 opt-in esistente, una GET su richiesta esplicita, cooldown 60 s per client, 429/Retry-After, blocco 403 per sessione; niente polling, storico o cache persistente. Filtri locali, limite UI 100 righe, conteggio totale. Apri fermata solo join esatto bacino+stopId univoco. Da dettaglio corsa ricerca esatta iniziale vehicleId/bacino, esplicitamente non associazione accertata. Non unire capienza automaticamente agli arrivi finché non confermati ID e semantica su più casi live; niente mappa di mezzi, niente interpolazione o storico. Verificare GET successive/autorizzazione, copertura e join reale nei tre bacini e Metromare. Evidenza ridotta in docs, non salvare VIEWSTATE o dataset live.

**Gate immediati e consegna:** commit dell’intero ZIP full, nuova esecuzione GitHub (non vecchio commit). CI preserva setup SDK 35, JDK17, Gradle8.9, AGP8.7.3, min26/target34, test/lint e firma. Aggiunti test Java puro e JS/PHP/stateless prima dell’APK. Ultimo log comunicato dall’utente: compilazione alpha.1 fallita per shadowing; non assumere esito Android.1 o alpha.2. SDK/Gradle non disponibili nell’ambiente locale; build, lint Android e APK restano da verificare. Web: aggiornamento FTP atomico, mantenere config.php, chiudere tutte schede/PWA e riaprire per SW alpha.3. Eseguire checklist collaudo `docs/tests.md` nei tre bacini e Metromare. Restano aperti test DOM, browser/desktop/mobile, installazione, permessi/condizioni e stabilità: mantenere alpha, no promozione a beta/stabile senza gate.
