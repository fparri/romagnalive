# RC.16 — Consolidation, Reliability & Streamlining · 18/12/2026

- Correzioni parallele arrivi senza destinazione, direzioni circolari, GTFS location_type opzionale, validazione MIME e conservazione snapshot.
- Preferiti con esito esplicito di salvataggio, modifiche non distruttive, controllo duplicati; ID mezzo e schema fermate nel dettaglio.
- Caricamento differito capienza PWA con SRI, header per shell diretta Apache, allowlist packaging, gate firma release, nuove suite condivise.
- VersionCode 24, versionName 0.1.0-beta.1-rc.16; no nuovi endpoint/dipendenze runtime; candidata sorgente, CI e collaudi reali aperti. Refactoring ampio e budget asset rimangono aperti.

# RC.15 — aggiornamento vigente

RC.15: planner civile e pedonale opt-in, tariffe dinamiche, storico corse, flag/descrizioni tratto, link avvisi, coordinate GTFS supplementari, test e CI aggiornati. Candidata sorgente, nessun APK, gate aperti; poligoni e GPS differiti.

# Changelog — Romagna Live

## 0.1.0-beta.1-rc.14 — 16/12/2026 (versionCode 22)

- Consolidata la direzione contestuale: arrivi live usano solo `destination` della corsa; varianti programmate usano label/headsign se disponibile e endpoint ordinati come fallback prudente.
- Gestiti endpoint con stop ID uguali ma descrizioni diverse come circolari/ambigui; planner confronta gli ID reali delle fermate terminali, non gli indici dell'array.
- Rimossa la dicitura ridondante «Direzione non disponibile» dalle tabelle orarie quando il dato è assente; Android e Web non inventano un capolinea.
- Aggiornati master, Design System, roadmap, gate e ricerca GTFS.
- Test locali: JS planner 22 casi, Java RouteDirection 13 casi, parser arrivi 16 casi, version consistency 6 e SRI 8 asset; altre suite locali registrate in `docs/status.md`.
- Gate esterni aperti: build/lint Android, GitHub CI, browser QA visuale, PHP DOM/cURL, confronto live delle varianti, hosting e dispositivo. RC.14 è candidata sorgente, non stabile.

### Hotfix di lavoro RC.14 — 17/12/2026 (versione invariata)

- Corrette due anomalie di compilazione Android: shadowing del parametro lambda e `JSONException` non gestita nella cronologia fermate. In caso di cronologia illeggibile nessuna sovrascrittura dei dati durante l’apertura.
- Allineati i test browser alle direzioni RC.14 e ai campi «Criterio»/«Orario» del planner; asserzioni e timeout conservati. PWA runtime invariata. Dashboard fixture superata nel secondo run CI riferito dall’utente; build/lint e browser QA completa ancora da verificare.

- Hotfix 3: dopo il successo di `assembleDebug` e `assembleRelease` e di cinque suite browser nel terzo run CI riferito dall’utente, corretti controllo permessi di localizzazione in `acquireNearby()` e locator accessibile del test nearby. Aggiunta stampa del report lint in caso di errore; nessuna soppressione, nessun cambio dei permessi dichiarati o del runtime PWA. Lint e nearby restano da verificare in CI.

## 0.1.0-beta.1-rc.11 — 16/12/2026 (versionCode 19)

- **Fase 1 — P0:** aggiunti test strutturali Java puri su fixture HTML capienza e InfoBus; test service-day per weekend DST, eccezioni calendario, orari GTFS 24+ e ricerca «Arriva entro». I test parser arrivi Java/PHP già esistenti restano nel job CI.
- **Fase 2 — P1:** versionamento operativo centralizzato: Gradle è la sorgente canonica, PHP usa `APP_VERSION`, Android usa `BuildConfig.VERSION_NAME`, PWA/SRI/SW e nomi artefatti vengono stampati e verificati. Formattazione/refactoring massivo rinviati perché non è disponibile una build APK verde.
- **Fase 3 — UX:** schede recenti e aggiornamento grafico responsive; introdotti controlli «Parti adesso», messaggi più chiari per arrivo entro e feedback accessibili. Audit visuale 320px/TalkBack resta da eseguire su browser e dispositivo.
- **Fase 4 — Personalizzazione:** preferiti multipli per palina con filtri distinti linea/destinazione; recenti fermate e viaggi persistiti localmente; ripristino ultima sezione; link fermata condivisibile nella PWA; widget Android navigabile tra preferiti; backup JSON mantiene chiavi distinte per filtri.
- **Fase 5 — Integrazione:** ricerca planner «Arriva entro» su Android e PWA; «Parti adesso»; avvisi già filtrabili per bacino/stato/linea/parole; paline vicine selezionabili manualmente e mappe su richiesta; offline per bacino attraverso cache dataset già separata. Capienza non associata alle corse perché il matching resta non dimostrato.
- Nessuna nuova fonte, dipendenza runtime, account, cloud, polling o modifica a config.php. Android condivide una descrizione testuale della fermata; il link origin PWA è disponibile solo quando il browser conosce l'host.
- **Gate aperti:** GitHub CI, build/lint APK, firma stabile e upgrade, DOM/cURL PHP, browser QA visuale, hosting, collaudo live e test device. RC.11 resta candidata sorgente, non stabile.

## 0.1.0-beta.1-rc.10 — 16/12/2026 (versionCode 18)

- Master ristrutturato, UX First professionale/semplice/piacevole e criteri di accettazione; dettaglio storico separato senza perdere inventario e fonti.
- HtmlTree e ArrivalHtml Java puro, fixture arrivi, test confronto semantico PHP/Java in CI. Tokenizer condiviso dagli adapter capienza/InfoBus; collaudo completo di questi adapter ancora aperto.
- Backup JSON manuale compatibile Android/Web (merge, validazione, no server), avviso aggiornamento PWA conservativo, correzione footer/versioning, clock incoerente esplicito, API 30+ getCurrentLocation, regole backup esplicite.
- SHA completi Actions, checkout senza credenziali persistenti, Dependabot, impronta certificato attesa opzionale; keystore personale non creato; job signing separato rinviato.
- Route pubblica `places` rimossa (adapter e inventario conservati), chiavi cache esistenti intatte, REMOVE-RC6 assorbito in questo registro. Nessuna nuova fonte/dipendenza runtime.
- Build APK, browser QA, DOM/cURL, firma reale, collaudo su dispositivo/hosting e parità completa da eseguire; nessuna promozione a stabile. Formattazione massiva rinviata a baseline APK verde.

# 0.1.0-beta.1-rc.9 — 2026-12-16

- Consolidamento corse non garantite: giorno di servizio fissato, incoerenze tratto intero/parziale non verificate, destinazione vuota esclusa dal matching.
- Planner: nessun matching su copia offline; scadenza annotazioni Android e verifica data selezionata.
- Regressioni pure, aggiornamento versionCode 17, SRI, gate e documentazione; CI, APK, hosting e browser da collaudare. Nessuna nuova dipendenza runtime.

# 0.1.0-beta.1-rc.7 — 2026-12-16

- P0: sostituita la ricerca rivendite statica con richieste live su azione esplicita, GPS o palina, raggio e servizi; nessuna persistenza/catalogo distribuito.
- P1: correlazione prudente corse non garantite nel pianificatore, negli arrivi e nei preferiti; rischio distinto da cancellazione, controllo delle paline, orari e percorso, limiti richieste e fallback.
- UI: icone aggiuntive, messaggi di disponibilità e privacy; aggiornati test, master, contratti, documentazione e workflow. VersionCode 15. APK, hosting e browser da collaudare.

# 0.1.0-beta.1-rc.6 — 2026-12-16

- UI orientata ai servizi, menu raggruppati, icone locali coerenti; rimosso esploratore Open Data dalla UI.
- RSS Info Bus e corse non garantite per giorno/bacino/palina, dettaglio tratto con verifica; accessi contestuali e nessuna associazione a viaggi non dimostrata.
- Rivendite: campione locale 335, ricerca e servizi, GPS/distanza, mappe marker; no crawler o scritture hosting.
- Fallback locale dati programmati/avvisi; mappe fermate vicine e itinerari con posizioni note, no navigazione dedotta.
- Fixture, test PHP/JS/Java/Python, inventario fonti e master aggiornati; build Android/browser/live ancora da convalidare. VersionCode 14.

# 0.1.0-beta.1-rc.5 — 2026-12-16

- Consolida RC.4 browser fix V2; build RC.4 confermata dall’utente.
- Fermate vicine: raggi, distanza Haversine, stati GPS e cataloghi, ritorno contestuale, parità Android/PWA.
- Fixture distanza e nuovo test browser; nessuna nuova dipendenza o fonte. VersionCode 13.

# 0.1.0-beta.1-rc.4 — Cartografia su richiesta

- Tracciati programmati su sfondo OSM su richiesta; fallback schema, attribuzione e cache tile Android.
- Rivendite: link ufficiale e gestione errore upstream. Diagnostica CI e correzione label Bacino. VersionCode 12.

# 0.1.0-beta.1-rc.3 — Start Romagna, UI e CI

- Fix colonna Azioni capienza: pulsante breve accessibile e larghezza minima; regressione responsive aggiunta.
- Archivio InfoBus generale con titoli e collegamenti ufficiali; non attribuisce bacino, validità o stato delle corse. Fallback sempre disponibile.
- Adapter PHP/Android per 16 operazioni Open Data JSON, UI Dati ufficiali/Biglietti e zone; schemi da completare con prove live.
- Varianti delle linee e zona della singola palina su richiesta.
- Runner GitHub Ubuntu 24.04 fissato; QA Playwright mantenuta. Nessuna nuova dipendenza runtime, BusOne solo roadmap. Gate beta ancora aperti.

# 0.1.0-beta.1-rc.2 — UI

- Icone vettoriali originali per azioni Web e Android, schede servizi più sintetiche e preferiti Android con gerarchia degli arrivi.
- Nessuna modifica alle fonti, al backend, alla semantica temporale o ai gate beta.

## 0.1.0-beta.1-rc.1 — 2026-12-15

- Candidata alla beta: non promossa, gate reali aperti.
- Preferiti con filtro persistente per linea/destinazione, anteprime e arrivi filtrati; dati precedenti compatibili.
- Esplora linee nei tre bacini da catalogo, paline associate e accesso alle rilevazioni della linea.
- Android: calendario nativo negli orari e protezione da risultati obsoleti.
- Nuovi casi di parità Java/JS per filtri; job CI browser QA con fixture.
- PHP, inventario API, evidenze, P2 opt-in e toolchain invariati. Nessun APK compilato.

## 0.1.0-alpha.8 — 2026-12-15

- Planner: filtro di dominanza stretta prima del cap UI; tutte le partenze dirette nella finestra; indice delle coincidenze che raggiungono la destinazione. Test San Vito, >100 partenze e confronti esaustivi.
- Suggerimenti paline vicine entro 300 m su entrambe le piattaforme (max 8, scelta esplicita, nessun walking routing); trasferimenti tra paline distinte non introdotti.
- Metromare: attese numeriche recenti sintetiche per destinazione, dettagli paline espandibili, nessun filtro superfluo; timeline Web più densa.
- Planner: risultati espandibili, durate leggibili, barra con etichette quando lo spazio lo consente; form allineato e codice non ripetuto.
- Android: CTA primarie, campi e schede coerenti, spinner con colori tema, nav con icone Canvas, stella nel titolo, comandi arrivi e data/ora affiancati, gestione preferiti espandibile; nessuna lib UI.
- Avvisi e corse non garantite: link ufficiali, non inferire assenza di disservizi. Backend identico. VersionCode 8.

## 0.1.0-alpha.7 — 2026-12-15

- Dashboard preferiti: anteprima manuale per palina, istantanee indipendenti e scadenza locale.
- Pianifica nella navigazione principale con selezione bacino e P2 invariato.
- Metromare Web: lista stazioni affiancata e raggruppamento per destinazione della fonte.
- Planner: barra proporzionale di tratte e cambio in Web e Android.
- Nessuna modifica backend, fonte o algoritmo di routing.

## 0.1.0-alpha.6 — 15/12/2026

- Planner: diretti prima delle coincidenze, indice temporale, deduplica itinerari e validazione intervallo servizio; motore Java puro con test stress e notte.
- Ricerca: ranking ID/nome/linea esatti e prefissi, niente sottostringa nei numeri delle linee; stessa policy Android/Web.
- UI: inversione paline, suggerimenti Web da tastiera e selettori nativi Android di data/ora.
- PWA: ripresa foreground su pageshow, fallback solo entry point, versione packaging da Gradle.
- VersionCode 6; toolchain, backend, capienza, fonti e vincoli invariati. Nessun APK locale o collaudo browser dichiarato.

## 0.1.0-alpha.5 — 15/12/2026

- Arrivi cronologici anche senza realtime; badge M comune, fallback programmato.
- Layout desktop allineato, percorso schematico e Metromare, orari per destinazione/ora, planner con durata/attesa cambio.
- Preferiti riordinabili/rinominabili, ultimo rilevamento fresco in memoria, navigazione contestuale.
- Consultazione rilevazioni della linea anziché ricerca veicolo non dimostrata; avvisi vuoti con riferimento ufficiale.
- URL CSS/JS versionati, SRI SHA-256 e controllo CI/package; toolchain Android invariata.
- Nessuna nuova fonte/dipendenza; join veicolo e interscambi tra paline distinte non dimostrati. Test e limiti in docs/tests.md.

## 0.1.0-alpha.4 — 15/12/2026
- User First: rimosso elenco Località senza azioni (API conservate), Altro organizzato per attività, avvisi in vista dedicata.
- Planner: suggerimenti reali da catalogo, scelta palina esplicita, gestione input invalidati, risultati e zone separate.
- Capienza: filtro linea esatta, età locale, primo caricamento all'apertura, snapshot in memoria riutilizzato, tabella desktop, M Metromare, ritorno con filtri dopo Arrivi alla fermata.
- Arrivi: heading e back contestuale, larghezze e spazi ribilanciati, preferito vicino al titolo. Android: ritorno nativo e filtri conservati.
- VersionCode 4, namespace cache e artefatti allineati; backend PHP e parser occfix.1 invariati. Nessuna dipendenza runtime.
- Test locali superati; SDK/Gradle non disponibili, DOM assente, Chromium bloccato; collaudo alpha.4 aperto.

# Changelog

## 0.1.0-alpha.3 — 15/12/2026

- Capienza e mezzi P2 Android/Web: parser HTML, tre stati noti e unknown, timestamp Europe/Rome, filtri locali, apertura palina con ID esatto, ricerca veicolo non attestata dal dettaglio corsa. Caricamento manuale, cooldown, nessuna cache persistente o polling.
- Vista responsive compatta, stati testuali e data della rilevazione. Nessun GPS o join automatico con corse. Fixture sintetiche, test PHP/JS/JDK, workflow aggiornato, master e inventario preservati. VersionCode 3.

## 0.1.0-alpha.2 — 15/12/2026

- Web e Android: presentazione arrivi coerente con legenda, esplicita soppressione testuale, separazione ETA al rilevamento/previsto/programmato, stato mancante neutro, delta HH:mm non attribuito come stato ufficiale. Scadenza 90 s o errore immediato, backoff foreground, 429/Retry-After, stop auto 403.
- Web: tabellone compatto, sidebar e split da 1200 px, filtro locale nel pannello risultati, metadata in disclosure, controlli P2/orari più leggibili, guardie asincrone. Android: logo, nav attiva, feedback touch, conteggi e linee nelle fermate, preferiti senza nuova richiesta.
- Correzione calendario in PHP/JS/Java; refactoring mirato dei metodi critici, helper puro Java/JS e fixture condivisa. Config/hosting e API invariati, nessuna libreria, nessuna cartella privata.
- CI: nuovi test frontend, PHP stateless e Java 17 puro prima della build; versione 2, toolchain invariata. Ricerca e master consolidati, tutti i probe P2 preservati. Nessun APK generato qui; build e collaudo live/browser aperti.

## Android.1 — 15/12/2026

- Secondo run GitHub: setup SDK superato, compilazione Java fallita in `MainActivity.more()` per shadowing del JSONArray da parte di un parametro int. Corretto nome array e parametri del TextWatcher; ricerca e limite 30 risultati invariati.
- Riproduzione e verifica locale isolate con Javac e stub, non build SDK. Nuovo run richiesto. Baseline UI.1 preservata; nessun cambio Web, CI, API, evidenze o versione applicativa.

## Web KISS.1 — 15/12/2026

- Richiesta utente: eliminato requisito directory privata, cache PHP su disco, lock e token HMAC. Backend stateless, ID originali validati, auth hosting ancora necessaria; nessun rate limit globale applicativo. Vecchi config compatibili, service worker con namespace aggiornato, refresh automatico sospeso sul 429. Android e workflow CI invariati.
- Registrato problema layout desktop nel master, intervento UI rinviato. Inventario API ed evidenze invariati.

## Hotfix CI SDK — 15/12/2026

- Prima esecuzione GitHub riferita dall’utente il 15/12/2026: step Android SDK fallito con `sdkmanager: command not found` (exit 127), prima di Gradle. Hotfix CI: `android-actions/setup-android@v4`, Command-Line Tools 16.0 (build 12266719), SDK 35/build-tools 35.0.0, licenze gestite dalla action, verifica esplicita di PATH, android.jar, apksigner e zipalign prima della build. JDK 17/Gradle 8.9/AGP 8.7.3 e versione applicativa invariati. Nuova esecuzione GitHub da verificare; nessun APK generato qui.
- Nessuna modifica runtime Android/PWA, API, evidenze, versione o cache. Test locali e limiti in `docs/tests.md`.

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


### UI.1 — 15/12/2026 (solo Web)
- Shell responsive desktop/tablet/mobile, griglia fermate, badge linee e conteggio, ricerca e dettaglio affiancati su desktop.
- Filtro conservato al ritorno; cache shell aggiornata; backend KISS.1 e Android invariati.
- QA browser bloccata dalla policy Chromium locale; test PHP/JS/API stateless positivi.


### Hotfix alpha.3-occfix.1 — Capienza, 15/12/2026
Diagnostica utente su hosting: `Rilevazioni capienza non riconosciute (116 righe scartate; immagine: 116)`. Tabella, intestazioni, bacini e timestamp superano la validazione; il vecchio XPath `./img` richiedeva esattamente un figlio diretto. Il markup grezzo ricevuto dall’hosting non è disponibile: non è dimostrato se le immagini siano annidate, mancanti o multiple. Nuovo parser PHP ricerca discendenti `img` per local-name; Android cerca ricorsivamente. Nomi file noti riconosciuti anche con percorso assoluto/query; nessuna immagine scaricata. Se la cella non contiene esattamente una immagine riconosciuta, conservare l’osservazione valida con `unknown`, non equipararla a `unavailable` ufficiale. Risposta parziale con conteggi PHP, visibili nel frontend aggiornato. Nessuna nuova dipendenza o richiesta. Test DOM aggiunti per wrapper, assenza e ambiguità; esecuzione DOM non possibile localmente (estensione mancante), collaudo hosting ancora necessario. Versione app invariata, hotfix sorgente. Restano aperti filtro esatto per linea, rimozione Località autonoma e ricerca utile nel planner (User First, Zero Dead Ends).

## 0.1.0-beta.1-rc.4 — 15/12/2026
- Mappe OSM su richiesta nei tracciati delle varianti e negli orari con shape valida, Web e Android, senza chiave o librerie; fallback schema, attribuzione, cache browser/Android.
- Rivendite: link alla ricerca ufficiale anche se Open Data risponde HTTP 500; nessun record fittizio.
- Browser QA: etichette esplicite, asserzione combobox Bacino e diagnostica al fallimento, mantenuti test e runner.
- Sesta risorsa SRI, test geometria JS/JDK e fixture browser mappe. Candidata non collaudata integralmente.

## 0.1.0-beta.1-rc.8 — 16/12/2026

- P0: Progressive Disclosure nei preferiti/arrivi/viaggio, spaziatura e aggiornamento separato; ricerca paline flessibile condivisa con Java.
- P1: matching sequenziale di run univoci per alias tecnici; fixture 218/F018 e RN 9 parziale; nessun warning generico quando il dettaglio esclude il tratto. InfoBus indice attivo/programmato, dettaglio nativo testo/allegati e fallback RSS; accessi contestuali e rivendite compatte online.
- P2: marker selezionabili, centro ricerca, controlli mappa compatti e gesture; nuova icona documento, nessuna libreria runtime. VersionCode 16. Collaudi SDK/browser/live aperti.


# Rimozioni durante aggiornamento RC.6 → RC.7

Se aggiorni copiando file sopra i precedenti, elimina dal repository questi tre file obsoleti (nessun altro file o dato utente):

- web/assets/data/rivendite.json
- android/app/src/main/assets/rivendite.json
- scripts/retailers.py

Sul tuo hosting elimina solo `assets/data/rivendite.json` dentro la cartella Romagna Live, se presente. Mantieni `config.php`, preferiti e impostazioni. Il nuovo service worker rimuove la vecchia cache al passaggio di versione. Il catalogo è sostituito dalle ricerche live, non da file generati sull'hosting.
