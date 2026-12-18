# Archivio storico delle decisioni fino alla RC.9

Estratto storico non normativo, utile per evidenze e tentativi falliti; non è una lista di istruzioni operative. Per stato e priorità attuali usare master, roadmap e beta-gates.

## 10. Decisioni ancora aperte alla baseline 0.1.0-alpha.1

Il presente master adatta struttura e metodo di TextDirections al nuovo progetto: non trasferisce permessi, licenze, test, versioni, scelte di provider o vincoli estranei. Requisiti espliciti: APK Android personale, PWA su hosting PHP, No Libs/KISS/Pareto, UI professionale, API definite prima di sviluppo. Le restanti specifiche sono decisioni tecniche proposte per iniziare senza nuove domande non necessarie: nome, applicationId, minSdk 26, licenza MIT, tema e navigazione, TTL/budget, architettura PHP same-origin, persistenza locale e roadmap. Verificarle durante implementazione, motivare eventuali variazioni e mantenere il master aggiornato. Permessi d'uso/redistribuzione delle fonti non verificati, strutture P2 parzialmente validate nei tre bacini, funzionalità P2 non collaudate, GPS veicoli non individuato; sorgente APK/PWA alpha presente; APK non compilato, PWA non installata o collaudata live. Non serve altra discovery generalizzata per cominciare la vertical slice, ma serve collaudo mirato prima della stabile.

## 11. Stato storico, continuità e inventario permanente — alpha.6/7

**Richiesta utente del 15/12/2026:** rimuovere il divieto GitHub Actions, generare APK su GitHub; procedere fino al P2 incluso e non perdere nessuna API o pista futura. Questo requisito prevale su ogni frase storica contraria. La consegna include un workflow reale. Prima esecuzione GitHub riferita dall’utente il 15/12/2026: step Android SDK fallito con `sdkmanager: command not found` (exit 127), prima di Gradle. Hotfix CI: `android-actions/setup-android@v4`, Command-Line Tools 16.0 (build 12266719), SDK 35/build-tools 35.0.0, licenze gestite dalla action, verifica esplicita di PATH, android.jar, apksigner e zipalign prima della build. JDK 17/Gradle 8.9/AGP 8.7.3 e versione applicativa invariati. Il secondo run GitHub riferito dall’utente il 15/12/2026 supera il setup SDK e arriva a `:app:compileDebugJavaWithJavac`, ma fallisce su `MainActivity.java:29` (`int cannot be dereferenced`). Hotfix Android.1: nel metodo `more()` il parametro `int a` del TextWatcher nascondeva `JSONArray a`; rinominati array `places` e parametri `start/before/count`, usato `places.length()` e `places.optJSONObject(i)`. Nessuna modifica funzionale o alla toolchain. Il nuovo run dopo Android.1 resta da verificare; nessun APK generato qui. L’utente non ha fornito repository/connessione GitHub in questa sessione. Consultare `readme.md` per upload, run, artifact e firma. In futuro, se repo e permessi disponibili, eseguire il workflow e verificare esito e APK prima di dichiarare la build riuscita. Non inviare segreti o chiave privata nella chat. Per release successive incrementare versionName/versionCode, allineare nomi e cache namespace, preservare applicationId e certificato.

**Registro API indispensabile:** `docs/api-inventory.md` fa parte integrante del master e deve essere mantenuto in ogni archivio full. Contiene tutti gli endpoint verificati e individuati, gli alias, le fonti ufficiali e alternative, le limitazioni e gli approfondimenti non ancora svolti; il master §4 rimane riferimento dei contratti dettagliati. Non eliminare le API non implementate durante streamlining. Il registro deve essere incluso nel prompt di handoff o fornito insieme al master. Per autosufficienza, le fonti ulteriori sono riepilogate anche qui:

- Open Data ufficiali `https://servizi.startromagna.it/opendata/Opendata.asmx`: `FERMATE`, `LINEE`, `LOCALITA`, `RIVENDITE`, `ZONE_TARIFFARIE` per `RN/RA/FC`, suffissi `_JSON`/`_XML`; `MATRICE_ZONALE_JSON/XML`; `GetLinee2`, `HelloWorld` elencati ma non utilità provata. GET FERMATE JSON dei tre bacini precedentemente osservati; RN campi BACINO/PALINA_ID/NOME/ZONA_TARIFFARIA. Licenza CC BY 3.0 Italia per gli Open Data salvo eccezioni; https://www.startromagna.it/servizi/open-data/ ; non estenderla a Infobus/planner. Da approfondire per integrazione anagrafica, zone, rivendite.
- BusOne indipendente `https://proxy.busone.app/start/?lang=it`: `/start/gtfs.zip`, `/start/gtfs-rt/vehicle-positions.json` e `.pb`, `/start/gtfs-rt/trip-updates.json` e `.pb`, `/start/status`, `wss://proxy.busone.app/start/ws`. GET automatici richiedono `X-BusOne-Client` (organizzazione/app/contatto reale) e `X-BusOne-Use: personal|nonprofit|commercial`; commerciale accordo scritto. Fonte rielaborata, ID separati (Metromare rn:9311), stime e GPS con copertura/timestamp propri, attribuzione OSM sulle geometrie; licenza realtime da verificare. Non attiva, non testata live, nessuna sostituzione silenziosa della fonte Start. Nessun GPS veicoli direttamente identificato in Start. Possibile ricerca futura autorizzata.
- Pagine Start: `https://infobus.startromagna.it/geo.aspx` (ricerca GPS, API dati ignota), `/CapienzaAutobusTempoReale/` (HTML GridView1, adapter P2 in alpha.3; API JSON ignota), `/SceltaFermata.aspx` e `/metromare.aspx` (sorgenti analizzati); `https://www.startromagna.it/corse-non-garantite/`, `/infobus/?b=rimini|ravenna|forli-cesena`, `/trova-zona-3/`, `/orari-in-tempo-reale/`. Pagine non equivalenti ad API; approfondire solo se utile. `localities.json`, `fare-zones.json`, fallback `catalogBase`, booklets/PDF, autocomplete e deep-link completi restano nel §4. Nessuna bigliettazione o posizione inventata.

**Sorgente storico alpha.6 (esteso nelle release successive):** Android `Transit.java` (HTTP, ASMX, catalogo, parser HTML, stati, calendario, adapter P2), `MainActivity.java` (UI native, preferiti, GPS, filtri, lifecycle, orari, strumenti), `ArrivalDisplay.java` (presentazione pura Java, test condivisi con `web/assets/arrivals.js`), `Planner.java` (adapter), `JourneySearch.java` (motore puro), `StopSearch.java` (ranking), `RouteSketch.java`, `FavoriteWidget.java`. PWA `web/index.php`, `app.html`, `api.php`, `src/core.php`, `src/experimental.php`, `assets/app.js`, `planner.js`, `style.css`, manifest, SW e icone locali. Modello effettivo in `shared/contract.md`; le classi e schema più dettagliati del §6 sono obiettivi evolutivi, non file tutti esistenti. Per KISS, cache JSON privata su Android invece di SQLite nella prima alpha, scelta reversibile da misurare; IndexedDB PWA opt-in. Nessuna dipendenza runtime esterna. PHP config esempio disabilitato fino ad auth hosting e verifica condizioni; P2 e cache client esplicitamente opt-in, non tutti flag true. Revisione web KISS.1 senza directory privata, token o cache server; vecchie opzioni ignorate. Adapter diretti Android, nessun hosting necessario per APK. Build toolchain JDK17, Gradle8.9, AGP8.7.3, compileSdk35, target34, min26, applicationId it.romagnalive.app, versionCode5; setup SDK esplicito tramite android-actions/setup-android@v4 (CLI 16.0), target34 per sideload alpha, rivalutare prima di stabile.

| Livello | Implementato nella alpha.6 | Limiti e gate aperti |
|---|---|---|
| P0 | Cataloghi, ricerca, preferiti, arrivi bus/metro, dettaglio, refresh foreground, UI, PWA shell, workflow APK | Compilazione Android/GitHub, collaudo reale, parser Android e DOM, edge case live, sicurezza/permessi e caching da verificare; non stabile |
| P1 | GPS locale, filtri, orari per data di servizio, calendario, cache opt-in, temi, tracciato | DST/notte e servizio giorno precedente non completi, cache budget Android/browser da misurare, aggiornamenti coerenti di dataset, test fisico/hosting e parità da completare |
| P2 | Adapter avvisi bacino/linea, zone, ricerca per nome/codice da catalogo, planner programmato diretto/un cambio alla stessa palina, schema grafico, widget primo preferito (senza polling), capienza/rilevazioni su apertura esplicita | Contratti P2 parzialmente validati con probe hosting nei tre bacini (vedi §12), non collaudati nelle app; planner non ricerca trasferimenti pedonali/hub e non garantisce completezza; localities/fare-zones e integrazione avanzata da implementare; nessun tile cartografico, notifica automatica, mappa GPS mezzi; avvisi condivisi e scadenza da raffinare |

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


## 13. Decisioni permanenti e storico operativo alpha.6–8 (15/12/2026)

**User First, Zero Dead Ends, Task-oriented UI, Progressive Disclosure e Feature Consolidation (vincoli utente):** partire dalle attività reali, non dal numero di API disponibili. Eliminare schermate esplorative prive di azione utile senza perdere le fonti. In alpha.4 la sezione Località autonoma è rimossa su Web/Android; endpoint `places`/autocomplete e inventario invariati per eventuale uso autorizzato futuro. Planner con scelta esplicita tra paline reali del catalogo, nome/codice e disambiguazione omonimi; nessuna corrispondenza inventata tra localities/autocomplete e journey. Mantiene limiti algoritmo, data/ora e zone separate dai prezzi. Ritorno contestuale, conservazione filtri di capienza e ricerca, preferiti vicino al titolo Web, heading Prossimi arrivi, larghezza dettaglio limitata su desktop. Capienza: filtro esatto linea distinto dalla ricerca, M per Metromare, tabella desktop con intestazioni e schede mobili, età locale aggiornata solo in vista, stato storico sempre distinto dal presente. Non è un sistema di monitoraggio della flotta. Avvisi in vista dedicata. Non aggiungere dipendenze; refactoring mirato, non riscrittura. Ricerca W3C WAI Tables/Status Messages, Android adaptive navigation e GTFS stop ID/nome in docs/research.md. La UI nuova non è stata renderizzata localmente (policy Chromium); nessuna promessa di parità o build finché test reali non eseguiti. Verificare anche selezione paline omonime e journey/fare, ritorno filtri, 320–1920 px, dark/light, capienza stale e tutti i livelli. Nessuna nuova fonte né associazione automatica veicolo-corsa.

**Consolidamento alpha.5 dopo screenshot utente:** ordine arrivi cronologico relativo all’orologio di fonte/riconoscimento (fallback ora locale al rilevamento); stato in arrivo prima, attesa attendibile oppure orario previsto/programmato, soppressioni in fondo, ignoti senza orario dopo. HH:mm senza data: giorno più vicino, orari espliciti oltre 24h conservati; questo criterio è presentazione, non ricostruzione completa del giorno di servizio. Mostrare orario programmato anche se realtime ignoto, senza attesa sintetica. Badge M condiviso. Layout desktop comune ancorato in alto, dettaglio contenuto, diagramma di linea e Metromare, orari per destinazione/ora con duplicati e >24h conservati; planner con durata e cambio. Preferiti: alias/riordino locale, anteprima soltanto ultimo rilevamento fresco in memoria ottenuto aprendo una fermata preferita; niente polling aggregato, niente storico. Ritorno contestuale e consultazione fermata da percorso solo per join esatto bacino+palina. Avvisi vuoti non equivalgono a servizio regolare, collegamento a pagina ufficiale. Nessuna associazione automatica tra `7113` e `37113`: evidenza positiva per stessa linea/bacino e suffisso, ma non simultanea e non conclusiva. Da dettaglio corsa mostrare rilevazioni della linea, non del mezzo presunto. Intercambi tra paline distinte/hub: rinviati finché non disponibili collegamenti pedonali e tempi attendibili; scelta esplicita palina resta. PWA: query versione e SRI SHA-256 per cinque asset, SW install con verifica integrità, nessun skipWaiting, API mai in cache. Ad ogni modifica UI eseguire `python scripts/stamp_assets.py --write` e poi `python scripts/stamp_assets.py` (CI e packaging); caricare asset, poi shell e infine SW, mantenere config.php. Nuova release non collaudata nel browser (ERR_BLOCKED_BY_ADMINISTRATOR), APK non generato. Evidenze e limiti: docs/evidence/alpha4-user-review.md, docs/tests.md, docs/research.md.

**Consolidamento alpha.6:** priorità correttezza/semplicità prima di nuove feature. Planner: ricerca diretti indipendente dal budget dei cambi, partenze indicizzate per palina/orario, deduplica itinerari per linea/stop/orari, 0–2879 minuti di servizio validi e cronologia monotona, limiti invariati (180 min, prime 100 partenze, 3–90 min attesa cambio, 150.000 tentativi, 3000 risultati distinti, massimo sei presentati). Non garantisce completezza né considera automaticamente il servizio del giorno civile precedente. `Planner.java` è adapter JSON; `JourneySearch.java` è motore Java puro, speculare al JS. Stress sintetico riproduce perdita del diretto nella alpha.5 (99 partenze senza diretto, 1600 candidati cambio ciascuna, ultima partenza diretta) e la corregge. Ricerca fermate: priorità ID esatto, nome esatto, linea esatta, prefissi, sottostringa nome/codice; conservare omonimi; una query 9 può ancora trovare 9 nel nome/codice ma non per appartenenza alla linea 19/90. Planner esclude ricerca per linea, selezione esplicita, inversione delle due paline e invalidazione risultati, suggerimenti Web navigabili da tastiera con pulsanti nativi; Android selettori nativi data/ora. PWA: ripresa refresh su pageshow da bfcache, fallback shell solo per entry point; mantenere SRI e versione derivata da Gradle nel packaging. Nessuna nuova fonte, nessun cambio backend, capienza, inventario o policy rete; join veicolo e hub restano non dimostrati. Gate: collaudo alpha.6 sul Web e build Android completa, PHP DOM, live autorizzato, tastiera/viewport, planner e calendario; non promuovere a stabile. Nuove prove JDK pure in CI; dettagli docs/tests.md. Ricerca MDN/W3C/GTFS in docs/research.md.

**KISS.1 — vincolo utente prevalente:** nessuna directory privata, `private_dir`, `persist_catalogs`, `request.lock`, `signing.key`, HMAC, cache PHP su disco, sessione o database server. Backend stateless con identificativi originali, host/endpoint fissi, validazione sintattica, TLS, timeout e limiti risposta. Vecchio config compatibile (opzioni obsolete ignorate). Auth hosting per uso personale e verifica condizioni; niente proxy pubblico. Nessun rate limit globale server: cooldown/backoff lato client non lo sostituisce. Cache browser/Android opt-in invariata nella sostanza. Non reintrodurre infrastrutture superflue.

**UI.1 → alpha.2 — UI/Look’n’Feel professionali, Pareto e streamlining:** sidebar da 1000 px, menu superiore 700–999 px, menu inferiore mobile; griglia fermate compatta, ricerca affiancata agli arrivi solo da 1200 px, filtro dei risultati modificabile in loco, metadata tecnici in disclosure, tabellone arrivi con righe, linea/destinazione/stato/attesa/programmato distinguibili. Android nativo: stessa semantica e palette degli stati, nav selezionata, logo bicolore, feedback nativo touch, risultati con codice/linee/conteggio, preferito senza richiesta extra. No framework, font remoti o nuove dipendenze. Non chiamare il layout definitivo: screenshot utente UI precedente mostrano criticità su PC; browser QA locale bloccato da policy (non aggirata), collaudo visuale reale ancora necessario. Compatibilità preferiti e config mantenuta; versionCode 2 per alpha.2 (ora 5), firma debug del runner può cambiare.

**Legenda ed evidenza:** `docs/evidence/infobus-legenda-utente-20261215.webp` è lo screenshot fornito dall’utente, conservato solo nell’archivio sorgente privato, non nel deploy o come asset UI. Non attribuire licenza di ridistribuzione. Sei stati, test condivisi in `shared/fixtures/arrival-display.tsv`; logica di presentazione pura `ArrivalDisplay.java` e `web/assets/arrivals.js`, regression Java 17 e Node nel workflow. Soppressa testuale/classe, No Info distinto, etichette con contrasto, previsione e scostamento separati. Calendario: data valida sempre, ID di servizio senza calendario corrispondente non circola ai fini del calcolo; lista ID vuota rimane compatibile con fixture storica. Non inventare viaggi.

**Rete e UI:** un refresh in-flight per client, controllo generazione, cooldown, backoff e Retry-After; risposta obsoleta ignorata, stessa vista avvisi/orari/planner protetta da versione richiesta. Nessun polling background. Scadenza immediata su errore o a 90 s; niente countdown sintetico. Valutare solo dopo collaudo eventuale cancellazione attiva delle chiamate, budget cache uniforme, qualità/parità completa parser e lifecycle, calendari reali/notte/DST, planner P2 hub/interbacino, avvisi/zone/località e mappe. Non trasformare il consolidamento in un aumento indiscriminato delle feature. P2 disattivato per default; collaudo Web parziale occfix.1 e alpha.4 documentato in docs/evidence/alpha4-user-review.md; parità Android e collaudo alpha.6 aperti. Alpha.2 non integrava capienza; alpha.3 introduce il solo adapter HTML P2 descritto sotto. Inventario originale conservato. Verifica pubblica FAQ Infobus, pagina capienza, W3C WCAG 2.2, GTFS best practice e Android Views in `docs/research.md`.

**Capienza alpha.3 (evidenza utente 15/12/2026):** URL fisso HTTPS GET `https://infobus.startromagna.it/CapienzaAutobusTempoReale/`, tabella HTML iniziale `GridView1`, colonne Area/Linea/Fermata/Codice Fermata/Veicolo/Livello/Data. ASP.NET Timer1 20000 ms, filtri JS locali; non replicare postback, VIEWSTATE o script. `Img/stopCompleto.png` = full, `Img/checkedNormale.png` = normal, `Img/cerchioNonDisp.png` = unavailable, altri = unknown. ID stringa; timestamp civile Europe/Rome, scartare date invalide e ambigue DST. Nessun GPS, direzione, numero passeggeri o tripId in questa fonte; `Sort$LastLocalization_DESC` è un indizio nominale non garanzia della semantica della fermata. Mostrare sempre «al rilevamento» e timestamp; soglie progettuali durante la visualizzazione 0–90 s recente, 91–300 s ultimo noto, >300 s obsoleto, futuro non utilizzabile. Non inferire attuale occupazione da dato vecchio. Parser `web/src/occupancy.php` e `Occupancy.java`, regole pure `OccupancyRules.java`/`occupancy.js`, fixture sintetiche condivise. Sezione Altro → Capienza e mezzi, P2 opt-in esistente, una GET alla prima apertura esplicita della sezione, istantanea in memoria riutilizzata e refresh manuale, cooldown 60 s per client, 429/Retry-After, blocco 403 per sessione; niente polling, storico o cache persistente. Filtri locali, limite UI 100 righe, conteggio totale. Arrivi alla fermata solo join esatto bacino+stopId univoco. Da dettaglio corsa consultazione della linea nel bacino (alpha.5), non ricerca o associazione di un veicolo/corsa non dimostrata. Non unire capienza automaticamente agli arrivi finché non confermati ID e semantica su più casi live; niente mappa di mezzi, niente interpolazione o storico. Verificare GET successive/autorizzazione, copertura e join reale nei tre bacini e Metromare. Evidenza ridotta in docs, non salvare VIEWSTATE o dataset live.

**Gate immediati e consegna:** commit dell’intero ZIP full, nuova esecuzione GitHub (non vecchio commit). CI preserva setup SDK 35, JDK17, Gradle8.9, AGP8.7.3, min26/target34, test/lint e firma. Aggiunti test Java puro e JS/PHP/stateless prima dell’APK. Ultimo log comunicato dall’utente: compilazione alpha.1 fallita per shadowing; non assumere esito Android.1 o alpha.2. SDK/Gradle non disponibili nell’ambiente locale; build, lint Android e APK restano da verificare. Web: aggiornamento FTP atomico, mantenere config.php, chiudere tutte schede/PWA e riaprire per SW della release effettiva. Eseguire checklist collaudo `docs/tests.md` nei tre bacini e Metromare. Restano aperti test DOM, browser/desktop/mobile, installazione, permessi/condizioni e stabilità: mantenere alpha/RC, no promozione a beta approvata/stabile senza gate.


### Hotfix alpha.3-occfix.1 — Capienza, 15/12/2026
Diagnostica utente su hosting: `Rilevazioni capienza non riconosciute (116 righe scartate; immagine: 116)`. Tabella, intestazioni, bacini e timestamp superano la validazione; il vecchio XPath `./img` richiedeva esattamente un figlio diretto. Il markup grezzo ricevuto dall’hosting non è disponibile: non è dimostrato se le immagini siano annidate, mancanti o multiple. Nuovo parser PHP ricerca discendenti `img` per local-name; Android cerca ricorsivamente. Nomi file noti riconosciuti anche con percorso assoluto/query; nessuna immagine scaricata. Se la cella non contiene esattamente una immagine riconosciuta, conservare l’osservazione valida con `unknown`, non equipararla a `unavailable` ufficiale. Risposta parziale con conteggi PHP, visibili nel frontend aggiornato. Nessuna nuova dipendenza o richiesta. Test DOM aggiunti per wrapper, assenza e ambiguità; esecuzione DOM non possibile localmente (estensione mancante), collaudo hosting parziale riuscito come sotto. Versione app invariata nel hotfix sorgente. Correzione confermata sul Web dall’utente: 34 rilevazioni Rimini, stato Normale riconosciuto, Metromare presente; apertura E00015 Ravenna-Parenzo mostra arrivi linea 4 (non prova associazione veicolo-corsa). Completo/Non disponibile e altri bacini da verificare.


**Alpha.7 — completamento UX proposto dopo alpha.6 (15/12/2026):** cinque destinazioni primarie (Preferiti, Fermate, Pianifica, Metromare, Altro); planner direttamente accessibile, selezione bacino nella schermata, P2 opt-in invariato. Preferiti: anteprima due arrivi per fermata, aggiornamento manuale individuale, istantanee in memoria per preferito, nessuna richiesta automatica dalla dashboard, scadenza locale 90 s, cooldown anteprima 60 s per fermata e guardia rete condivisa. Metromare Web: selezione delle stazioni affiancata al tabellone da 1200 px, gruppi per destinazione letterale fonte; nessuna inferenza direzioni da paline. Android mantiene lista e dettaglio nativi. Planner: barra proporzionale alle durate delle tratte e della coincidenza con legenda testuale, senza alterare algoritmo/limiti/calendari. Conservare navigazione, accessibilità e nessuna dipendenza runtime. Ricerca paline vicine/hub, join ID veicolo e avvisi restano aperti: non inferire dati. Backend PHP e inventario invariati. Versione 0.1.0-alpha.7, code 7. Collaudi da registrare in docs/tests.md; non dichiarare build o rendering verificati senza esecuzione.

**Alpha.8 — criterio attuale planner e UI (15/12/2026; prevale su descrizioni storiche):** frontiera di Pareto stretta su partenza più tarda, arrivo non successivo, numero di cambi non maggiore, almeno un miglioramento. Pari criteri mantengono itinerari distinti; filtro prima del limite 6. Tutti i diretti entro 180 minuti; coincidenze su massimo 100 partenze iniziali, 3–90 min, stessa palina, un cambio, budget 150.000 tentativi e 3.000 candidati con cambio, indice destinazioni raggiungibili. Non promettere ottimo globale. Evidenza Web alpha.7: Dei Mille → Melucci-Denza alternative dominate 16:34→18:18 e 17:04→18:48, conservare 17:04→18:18 e 17:34→18:48 nel test sintetico equivalente; Dei Mille → Riccione FS nessun risultato non prova assenza di collegamento. Catalogo: alternative opzionali entro 300 m in linea d'aria, max 8 per capo, utente sceglie una palina esplicitamente; niente ricerca automatica multi-palina, stima pedonale, inferenza hub o cambio tra paline distinte senza dati verificati. Metro: solo attese numeriche recenti senza ulteriori dati condensate per destinazione; fallback esplicito per stati diversi e dati scaduti. Dettagli tecnici in disclosure, filtro metro rimosso. Planner risultati espandibili, durate, etichette nei segmenti quando leggibili. Android nativo: CTA, campi, schede, nav con icone Canvas, stella in titolo e comandi Aggiorna/Orari affiancati, tema, date/ora affiancate, gestione preferiti espandibile. Avvisi: link ufficiali sempre visibili nella vista; corse non garantite link, non equiparare a soppressione certa. Conservare backend, fonti, autorizzazioni e gate. Priorità: collaudo Web/Android, confronto con planner ufficiale, hub pedonali verificati, prova associazione veicolo-corsa e avvisi positivi; niente nuove funzionalità o librerie senza evidenza/utilità. APK e UI non dichiarati collaudati senza esecuzione.


**Candidata beta 0.1.0-beta.1-rc.1 (15/12/2026):** richiesta utente di procedere fino alla beta inclusa. Versione 9, stesso applicationId e toolchain, senza dichiarare chiusi i gate. Preferiti: proprietà locali facoltative `favoriteLine` e `favoriteDestination`, una coppia per fermata salvata, confronto esatto NFC/trim/case insensitive (non substring), vuoto = tutti. Scelta da arrivi osservati o testo esplicito, anteprima filtrata e azione Arrivi filtrati, Tutti gli arrivi sempre disponibile. Niente nuova richiesta per cambiare filtro, niente polling dashboard, alias/ordine conservati. Esplora sostituisce la voce Fermate: modalità fermate, linee (catalogo locale raggruppato per ID linea, fino a 100 per vista, elenco paline alfabetico, non sequenza/direzione) e vicino a me. Ritorno contestuale da arrivi/capienza; orari e percorso restano raggiungibili dalla palina/corsa. Android: orari con selettore data nativo e protezione richiesta per cambio linea/data, successo/errore invalidati; contrasto, min touch target, UI alpha.8 conservata. CI: job browser-qa separato, Playwright solo QA (non runtime), fixture sintetiche, nessun accesso upstream. Asset hash verificati. Non autorizzare automaticamente fonti: permessi Infobus, join veicolo-corsa, avvisi positivi, hub/trasferimenti e percorsi pedonali, cartografia stradale, zone per itinerario, cache e lifecycle reali restano aperti. Matrice beta in docs/beta-gates.md; non chiamare release collaudata o APK generato finché non disponibili i risultati.


**RC.2 — UI iconografica e concisa:** set locale originale di icone outline (SVG Web / VectorDrawable Android), nessuna libreria, etichette accessibili conservate, testo visibile abbreviato solo per azioni riconoscibili; icone decorative escluse dal nome accessibile, comandi riordino descritti, stella Web con stato premuto, target 44 CSS px / 48 dp. Schede Altro sintetiche, Preferiti Android con gerarchia linea/destinazione/attesa. Non eliminare stati, avvertenze, fonte, orari programmati o obsolescenza. Backend, contratti, algoritmi e gate beta invariati. VersionCode 10. Verifiche e limiti in docs/tests.md.

## RC.3 — Start Romagna prima di BusOne, correzione UI e CI (15/12/2026)
- Richiesta utente: correggere avvisi e colonna azioni capienza, risolvere errore GitHub Playwright su Ubuntu 26.04, proseguire con tutte le fonti Start Romagna e Open Data; conservare BusOne nella roadmap senza integrarlo adesso. Evidenza: `docs/evidence/rc2-user-review.md`.
- UI: colonna azioni capienza dimensionata e pulsante «Arrivi» non spezzabile, nome accessibile completo; test responsive con limite altezza. Avvisi: archivio InfoBus generale, titoli con link originali (non filtri per bacino né affermazioni di validità); stato di errore distinto da assenza di avvisi; collegamenti ufficiali sempre disponibili, corse non garantite solo link. L'AJAX per linea rimane, quello per bacino resta documentato ma non è più fonte primaria della UI.
- CI: entrambi i job su `ubuntu-24.04`, Playwright 1.51.0 solo QA; nessun test disattivato. Nuovo run richiesto; non dichiarare build riuscita.
- 16 operazioni Open Data JSON ammesse esattamente (FERMATE, LINEE, LOCALITA, RIVENDITE, ZONE_TARIFFARIE × RN/RA/FC e MATRICE_ZONALE); parser PHP e Android, UI Dati ufficiali e Biglietti e zone. FERMATE RN/FC: campi osservati; per le altre famiglie il contratto XML pubblicato orienta l'ipotesi sui JSON, da confermare sui payload reali. Dati non riconosciuti rifiutati, conteggio record scartati. Attribution alla fonte CC BY 3.0 Italia nel perimetro dichiarato, non estesa alle fonti empiriche. Nessuna nuova libreria runtime. P2 e autorizzazioni invariati; nessun dato operatore persistito nel backend. Cache client in memoria: Open Data 24h, archivio 5min; controllo richieste e 403/429; nessun polling aggiuntivo.
- `fare-zones.json`: zona della singola palina su richiesta; non è il prezzo. Matrice origine/destinazione: numero zone dichiarato, non prova del costo o del tragitto. Varianti dei file linea con tracciato schematico e fermate ordinate. ID esatti: nessuna deduzione di alias (es. 9311 vs Metromare), località non equivalgono a paline; il collegamento «Fermate della zona» usa la zona, non il nome della località.
- Non ancora integrati: `autocomplete.json`, `localities.json` empirico e fallback `catalogBase` (equivalenza/associazioni da provare), XML ridondanti, GetLinee2 (da studiare), HelloWorld (escluso perché diagnostico), API/contratto corse non garantite, validità e classificazione avvisi, join mezzo/corsa, interscambi pedonali, prezzo effettivo e cartografia. BusOne (7 risorse) in backlog separato: status, statico GTFS, VehiclePositions/TripUpdates JSON, PB equivalenti, WS; verificare condizioni e header prima di eventuale adozione. Nessun accesso BusOne da RC.3.
- Gate beta ancora aperti: DOM/cURL, contratti reali Open Data e InfoBus, browser/hosting, Android APK/lint/installazione, accessibilità, condizioni d'uso. Non dichiarare una beta approvata. Test e risultati in docs/tests.md.

## RC.4 — Cartografia su richiesta, Rivendite, CI (15/12/2026)
- Evidenza utente RC.3: Rivendite RN `Fonte non disponibile (HTTP 500)`; browser-qa ora avvia Chromium ma fallisce su `get_by_label('Bacino', exact=True)` in dashboard-browser.py. Nel codice HTTP upstream 500 diventa 502 applicativo; non prova un bug parser. Contratto ASMX documenta GET e POST, payload non ottenuto nella verifica pubblica RN/RA/FC; non inventare record e non effettuare retry automatici o fallback XML/POST non dimostrati. Accesso diretto al motore ufficiale Punti vendita in entrambe le UI.
- Campo HTML con etichetta accessibile esplicita, mantenere verifica esatta del nome del selettore e aggiungere verifica ruolo combobox. Ipotesi: etichetta implicita contenente select/option; root cause non riprodotta localmente. Diagnostica screenshot e testo al fallimento in CI, senza sopprimere errori. Ubuntu 24.04 e Playwright 1.51.0 QA invariati.
- Mappe: OpenStreetMap raster standard HTTPS senza chiave, richiesta esplicita, esclusivamente tile visibili; renderer locale Web (DOM/SVG) e Android (Canvas/Bitmap), proiezione Web Mercator comune, fit, zoom, pan, reset. Overlay solo shape valida delle varianti e orari; nessuna posizione veicolo, nessuna linea retta spacciata per tracciato, niente marker/pianificatore cartografico senza join verificato. Diagramma sempre alternativo, no download offline/precaricamento/polling, niente tile via PHP. Attribuzione sempre visibile con link copyright, segnalazione mappa, Web Referer origin (strict-origin-when-cross-origin) e CSP img-src ristretto; Android User-Agent dedicato, cache applicativa tile max 32 MiB separata da dati trasporto, direttive HTTP/ETag/Last-Modified, default 7 giorni se assenti. Stop richieste nuove dopo errore nella sessione. Uso personale a basso traffico, OSM best effort senza SLA; policy e privacy da verificare prima della distribuzione.
- Preferenza default = mappa su richiesta; auto/never differite per KISS e per evitare richieste fuori viewport Android. Fasi successive: marker fermate con coordinate verificate, mappe planner/nearby/rivendite quando disponibili, eventuale fonte cartografica regionale. BusOne resta in inventario, nessuna richiesta. VersionCode 12; asset CSS/JS 6 file con SRI. Misurare budget 100 KiB, eventuale sforamento documentato, non sacrificare correttezza.
- Non dichiarare beta approvata: browser locale bloccato, DOM/cURL/SDK/Gradle non disponibili; prove nuove geometriche pure, parser e regressioni eseguibili. Verifiche e gate in docs/tests.md e docs/beta-gates.md.

## RC.5 — Consolidamento CI e Fermate vicine (16/12/2026)
- Baseline effettiva: RC.4 full + patch browser V2 (nome accessibile Cerca fermata, testo ETA composto, attese e diagnostica). Utente conferma build conclusa; log completo e APK non ispezionati.
- P1 prossimità: raggi 500/1000/2000 m, default 1000, Haversine raggio terrestre medio 6371000 m condiviso, coordinate invalide e paline 0/0 escluse, primi 30 per distanza, codice e bacino espliciti, linee se note. Nessun walking routing o cambio palina inferito. Cataloghi mancanti e fallback cache espliciti, stato vuoto e permesso/timeout distinti, precisione e ora rilevazione; raggio e ritorno agli arrivi conservano il campione solo in memoria, nuova rilevazione su richiesta. Nessun invio coordinate, polling, nuova fonte o mappa GPS. Planner 300 m invariato.
- Android: freshness monotona 60 s, timeout 15 s, stop alla navigazione/pausa, fallback manuale. PWA: guardia generation prima delle richieste catalogo e al ritorno callback. Gate dispositivo, hosting, fonti e mappe invariati. Nuovo test browser fixture e fixture distanza condivisa Java/JS.
- Priorità successiva: APK e PWA reali, confronti con fonti nei tre bacini, offline/lifecycle, cartografia su shape reale; BusOne rimane differito.


## RC.6 — Avvisi, corse non garantite, rivendite e mappe (16/12/2026)

P0–P2 del ciclo: schermate orientate al viaggiatore; eliminato esploratore Open Data generico dalla UI, conservati adattatori e inventario. RSS ufficiale Info Bus con data di pubblicazione e link, non stato di validità; lista corse non garantite oggi/domani, bacino e filtro palina con identità esatta; dettaglio fermate evidenziato solo se verificato dalla fonte. Collegamenti contestuali da preferiti, fermata e planner; nessuna corrispondenza automatica con una corsa realtime o con un itinerario non dimostrata. Catalogo rivendite locale **parziale** (335 record, 16/12/2026; cinque ricerche HAR), ricerca nome/indirizzo, servizi, GPS locale, distanza e mappa; non equivale a copertura completa. Nessun crawler né cron automatico: script offline `scripts/retailers.py` importa HAR autorizzati e genera le due copie identiche. Mappe marker su richiesta per fermate vicine, rivendite e itinerari con coordinate verificabili, senza percorso stradale dedotto. Attribuzione OSM, niente prefetch areale. Cache dati programmati con fallback esplicitamente datato; avvisi in cache non indicano stato attuale. 21 glifi locali coerenti, 55 label condivise. Nessuna nuova libreria runtime. Vedi `docs/research.md`, `docs/api-inventory.md`, `docs/tests.md` per evidenze e gate.

**Aperti prima della promozione:** compilazione APK/CI, UI browser e dispositivo, PHP cURL/DOM live, accesso hosting, licenze/condizioni riuso, completezza rivendite, limiti upstream, casi reali di tratti parziali, join cataloghi su tutti i bacini. Le nuove fonti live sono sperimentali e disattivate per default. Nessun APK prodotto in locale.


## RC.7 — Correzioni P0/P1 (storico, 16/12/2026)

La decisione utente **non in locale** per le rivendite prevale sulla soluzione RC.6: rimuovere entrambe le copie del campione 335 e il generatore offline. Usare esclusivamente `get_punti_vendita_map` on demand, centro GPS esplicitamente confermato oppure palina con coordinate note, raggio 300/500/1000/2000/5000; distanze Haversine, dedup nome+coordinate, servizi e mappa su richiesta. Niente geocoder/chiavi Google. Web POST JSON same-origin al PHP, upstream GET, memoria soltanto; Android adapter diretto come architettura esistente (nessun URL hosting noto). Informativa prima dell'invio, nessuna persistenza applicativa, possibili access log ordinari. Zero Server Residue, Stateless Hosting, On Demand; Local First non impone cataloghi statici. Non tornare al campione locale né fare acquisizione massiva. Le fixture test non sono dati runtime.

P1: correlazione automatica corse non garantite con planner (oggi/domani), arrivi (apertura o refresh esplicito) e anteprima preferiti (refresh manuale). Solo orari programmati, stessa data/bacino, codice esatto, linea e direzione; planner aggiunge estremi della corsa e sequenza paline. Nessuna equivalenza hash/tripId. Un esito coerente è indicato come possibile; ambiguità, source incomplete, tratti non verificati, budget o errori danno avviso generale/non disponibile; nessuna corsa rimossa, nessuna dichiarazione garantita. Una lista, massimo quattro dettagli pertinenti, sessione breve in memoria, non polling e nessun dato rischio offline. Nuovi glifi per azioni semanticamente utili, nessuna dipendenza runtime; contratti/test e ricerca aggiornati. VersionCode 15. Da collaudare compatibilità reale tra codici, casi parziali, hosting, APK, UI browser e condizioni di riutilizzo. Non dichiarare versione stabile. InfoBus RSS resta limitato alle pubblicazioni recenti; non prova validità o completezza degli avvisi.

## RC.8–9 — Stato corrente e decisioni prevalenti (16/12/2026)

**Progressive Disclosure**: verifiche riuscite senza anomalie invisibili; avvisi pertinenti sotto la corsa, errori/incompletezza discreti, timestamp separato. Non equate assenza di avvisi con servizio garantito. Ricerca paline condivisa Java/JS: codice esatto prioritario, nome, token e abbreviazioni, ordine libero, scelta esplicita; mai dedurre l'identità di paline omonime. No Libs, KISS, Pareto, UI professionale, icone semanticamente utili, streamlining UI/codice e ricerca online restano vincoli permanenti.

**Matching**: la linea commerciale 218 e il route tecnico F018 sono stati confermati in tre corse reali (5+10+13 fermate/orari, 16/12/2026). Non fissare conversioni statiche: per codici tecnici riconoscibili, esigere sequenza completa e orari del run, univocità nel calendario attivo, estremi e tratto percorso. Linea 9 RN parziale: 62 nodi, 20 interessati, fascia segnalata 10:17–10:34 ma run 09:45–10:34. Non segnalare un tratto precedente comprovato non interessato; non chiamarlo garantito. Mantieni Pareto: nel dataset intero la prima corsa F018 è dominata da F131p (13:36–13:40) e non compare nella normale lista; le altre due sì. Nessun uso hash come tripId; arrivi e preferiti restano prudenziali, senza conversioni non provate. Una lista e massimo 4 dettagli per controllo; errori e budget distinti, niente polling aggiuntivo.

**InfoBus**: indice HTML `/infobus/` primario, gruppi active/upcoming; stato indice non significa corsa alterata a ogni ora/giorno. Validità ignota se metadati insufficienti. RSS solo fallback recente. Dettaglio ufficiale su richiesta: scope articolo, date JSON-LD, linee e aree RN/RA/FO/CE/CO/FC, testo integrale normalizzato, allegati ufficiali apribili dal sistema, no JavaScript remoto/WebView/trackers. Non equiparare linee omonime e non inferire orari ricorrenti. Collegamenti contestuali al bacino, associazione automatica InfoBus a singole corse differita finché manca prova temporale e territoriale. PHP DOM/cURL in memoria con allowlist, Android parser nativo. Nessuna cache server, catalogo rivendite resta esclusivamente online. Utente ha esplicitamente confermato il riutilizzo delle fonti individuate per il progetto: non riproporre la verifica come attività residua; mantenere attribuzione, limiti richieste e protezioni. Non attribuire una licenza diversa da quella dichiarata dal gestore.

**P2**: mappe su richiesta, marker interattivi, centro di ricerca distinto, pan/pinch e controlli essenziali, accesso alternativo elenco; OSM attribuito, nessun download areale. Conservare limiti numero marker e indicare quando vengono mostrati soltanto i primi risultati. Verifica build Android, browser e live resta necessaria; non dichiarare stabile. VersionCode 17. Test e fixture in docs/tests.md e shared/fixtures. Sostituiscono le istruzioni obsolete RC.6 (catalogo rivendite locale, RSS unico, ricerca rigida).

**Consolidamento RC.9 (16/12/2026):** fissare il giorno di servizio Europe/Rome per lista e dettaglio, rifiutare cambi di giorno durante il controllo; il dettaglio ufficiale non include una data propria, quindi non presentare il controllo locale come prova della data upstream. Divergenza esplicita sul tratto intero/parziale = non verificato, nessuna evidenziazione puntuale; destinazioni vuote non sono equivalenza. Planner: niente matching automatico con copia offline degli orari; scadenza annotazioni 60 s senza polling, anche Android. Nessuna nuova fonte, dipendenza o modifica alla configurazione. Prima priorità successiva: CI sui due job, APK fisico e hosting, prova reale dei nuovi casi; non promuovere a stabile. Ricerca e limiti in docs/research.md e docs/tests.md.


## Archivio documentale RC.15 e precedenti — consolidato in RC.16


### Snapshot storico di docs/status.md

# RC.15 — 17 dicembre 2026

Candidata sorgente `0.1.0-beta.1-rc.15`, versionCode 23. Android nativo e PWA modificati in parallelo; build/lint Android, DOM/cURL PHP, browser QA e hosting/dispositivo aperti. Nessun APK prodotto. RC.14 preservata.

- Corse: overlap preliminare anche se Parziale=false; verifica puntuale conservativa, descrizioni originali, niente etichetta intera corsa dedotta. Archivio storico sperimentale separato.
- Planner: giorno civile e precedente, ricerca per finestre di 180 minuti fino alla fine del giorno scelto, massimo un cambio nello stesso giorno di servizio. Nessuna combinazione tra giorni di servizio; DST prudenzialmente bloccato nelle date prossime al cambio. Pedonale opt-in: massimo 8 vicine entro 300 m, stima 1,4× distanza aerea / 60 m/min, minimo 1 minuto, margine cambio 3 minuti. Non è navigazione pedonale né prova accessibilità.
- Tariffe: prezzi dinamici get_zone_prezzi, prodotti variabili, validità testuale, link ufficiali, status not_found/partial; confronto zone prima dell'abbinamento automatico al planner. Sezione autonoma basata sulle località Open Data. Nessun prezzo NeTEx utilizzato.
- Coordinate: stops.txt InfoBus RN/RA/FC, supplemento sperimentale opt-in soltanto su coordinate mancanti e stesso bacino/ID, nessuna nuova palina; cache catalogo esistente può richiedere refresh. Link avvisi originali conservati.
- GPS originale e mappa poligoni tariffari non implementati: feed GPS non individuato; geometrie NeTEx e licenza/validità da verificare. Nessun BusOne. Nessun HAR, cookie, dataset grezzo o segreto aggiunto.

## Verifiche effettive locali

PHP 8.4: 6 suite preesistenti + RC15 (5 check puri); DOM/cURL mancanti, rami DOM saltati. Node: 9 suite preesistenti + RC15 (9 check). Python: 4 controlli, incluso API stateless 40 check. Java JDK17: 9 suite pure preesistenti + RC15 (7 check), parsing sintattico dei 24 sorgenti (non compilazione Android). Replay fuori pacchetto: Java prezzi 8/8 risposte, 48 prodotti; storico FC 40 e RN 0; GTFS RA 1985 e RN 2347. PHP dettagli storici 2/2 (120 passaggi, 111 marcati), non replay completo del corpus 29/901 citato nella ricerca. Campioni originali esclusi dai pacchetti; fixture sintetiche RC15 e test CI aggiunti. Verifica PHP DOM/parità e Android completa demandate a CI. Nessun nuovo accesso upstream effettuato localmente; curl indipendente riuscito dall'utente per tariffe. Browser QA RC15 non eseguita qui (policy ambiente). Gate non chiusi: consultare beta-gates.

## Storico baseline RC.14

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


### Snapshot storico di docs/roadmap.md

# RC.15 — aggiornamento vigente

RC.15: correzioni, planner civile, cammino opt-in, prezzi, storico, coordinate supplementari e link avvisi nei sorgenti. Restano gate CI/device, test completi matching e capienza, mappa zone tariffarie reale, GPS/accesso autorizzato. Non promuovere stabile prima dei gate.

# Roadmap vigente — RC.14

Le fasi 1–5 sono state affrontate nel codice, ma non tutte superano i gate esterni. «Implementato» descrive sorgente e test fixture; non implica build Android, QA visuale, verifica hosting o confronto con tutte le fonti live. La UI deve rimanere professionale, semplice e piacevole. Mobile First / One-Screen Experience significa ridurre lo scroll causato da cattiva organizzazione, non imporre scroll zero o comprimere i controlli.

| Fase | Stato | Interventi presenti | Gate / limiti residui |
|---|---|---|---|
| 1 — Fondamenta | Codice avanzato, gate esterni aperti | Parser HTML puro, fixture, controlli service-day/DST, backup, versionamento canonico, helper capolinea. | CI, PHP DOM/cURL, APK, firma, hosting, device e test live. |
| 2 — Qualità codice | Parziale | CSS consolidato, token condivisi, helper Java puro RouteDirection, workflow e controlli. | Build/lint Android e browser QA mancanti; refactoring massivo subordinato a build verde. |
| 3 — UX | Design System e restyling responsive implementati nel codice | Recenti collassabili, arrivi e direzione contestuale, planner, Metromare mobile picker, Altro a griglia, impostazioni raggruppate, backup coerente. | Screenshot reali, 320–430 px, tablet/desktop, font scaling, zoom, TalkBack, tastiera/focus, contrasto e scroll effettivo non ancora verificati. |
| 4 — Personalizzazione | Funzioni RC.11 mantenute | Preferiti multipli con filtri, alias/ordine/duplicazione, backup JSON Android/Web, recenti fermate/viaggi, widget Android, condivisione PWA. | Export/import cross-platform su device, widget launcher, upgrade firma e link su hosting reale. Nessuna cloud sync. |
| 5 — Integrazione | Parziale | Planner Parti dopo/Arriva entro, massimo un cambio alla stessa palina; avvisi filtrabili; mappe su richiesta; offline opt-in; direzione live da `destination`; direzione programmata da endpoint ordinati; terminale esatto del trip nel dettaglio planner. | Varianti live reali dei tre bacini; circolari/ramificate/short-turn; confronto con orari ufficiali; parità Android/PWA. Capienza non associata a singole corse; trasferimenti tra paline distinte esclusi. |
| 6 — Differito | Non avviato | Nessuna funzione aggiuntiva. | Tracking GPS/GTFS-RT, push, hub/pedonale, account/cloud e mappe areali offline restano esclusi finché fonti, licenze, matching e valore non siano dimostrati. |

## Decisioni RC.14 — direzione e capolinea

- Live: usare `destination` della singola corsa. Se vuoto, non mostrare placeholder.
- Orari programmati: usare headsign/label ufficiale se disponibile; come fallback prudente derivare la direzione dagli endpoint della variante ordinata. La stessa stop ID agli estremi indica percorso circolare/ambiguità anche se i nomi differiscono.
- Terminali condivisi: aggiungere l'origine per disambiguare soltanto se la variante è altrimenti identificabile.
- Planner: il terminale deve provenire dall'esatto trip; non sostituisce la destinazione richiesta dal viaggiatore.
- Mai mostrare un capolinea statico per una route o una fermata che serve più varianti. Nessuna inferenza da `direction_id` per inventare il nome della destinazione.
- UI: badge «Verso …» compatto, solo nei punti in cui chiarisce quale corsa prendere; niente duplicazioni nei risultati generici di fermata.
- Mobile: primo viewport contiene contenuto/azione essenziali ove applicabile. Recenti e secondari si comprimono; liste e risultati estesi restano scorrevoli. Nessun overflow orizzontale; leggibilità e target touch prevalgono su scroll zero artificiale.


### Snapshot storico di docs/beta-gates.md

# RC.15 — aggiornamento vigente

RC.15: regressioni pure superate e sorgenti candidati. Build/lint/firma Android, PHP DOM/cURL, parità completa, browser e hosting/dispositivo ancora aperti. I risultati RC.14 riportati sotto sono storici e non valgono per RC.15.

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


### Snapshot storico di web/install.md (RC.15)

# Installazione web/PWA — 0.1.0-beta.1-rc.11

Release sperimentale personale, non app ufficiale. Richiede PHP 8.4.x, cURL, DOM/libxml, JSON, HTTPS, DNS/HTTPS in uscita. Nessuna directory privata, cache server, lock, sessione PHP, chiave locale o database richiesti.

1. Estrai lo ZIP deploy in una sottocartella via FTP/SFTP (includi `.htaccess`). Proteggi l'intera cartella con autenticazione dell'hosting e HTTPS valido. Non pubblicare un proxy aperto.
2. Copia `config.example.php` in `config.php`, imposta `enabled` a `true` dopo verifica delle condizioni e autorizzazione all'uso personale. `experimental` resta false fino al collaudo autorizzato delle funzioni P2. Se aggiorni da alpha.1, conserva `config.php`: le vecchie opzioni `private_dir` e `persist_catalogs` sono ignorate, puoi rimuoverle. Nessun percorso assoluto da impostare.
3. Verifica che config.php e src/ non siano raggiungibili via HTTP. `.htaccess` è per Apache; su Nginx/IIS configura esplicitamente deny equivalenti. Se hosting non permette autenticazione/protezione, non attivare API. Il backend non implementa più un limite globale tra utenti/schede: usa solo in ambito personale protetto; se necessario configura rate limiting lato hosting. Nessun segreto nel frontend.
4. Apri URL della cartella. In Esplora scegli bacino e cerca palina. Metromare è consultabile direttamente. In Impostazioni puoi abilitare cache offline browser solo se autorizzata. La cache non revoca contenuti già scaricati; su profilo condiviso non conservarli.
5. Installa dal menu del browser (Android Chromium: aggiungi/installa app se disponibile). PWA richiede HTTPS, browser compatibile; offline funziona solo dopo prima apertura/cache riuscita. Non genera dati live senza connessione.

Per aggiornare: salva config.php, carica tutti i file della release (prima assets e src, poi app.html/index.php, infine sw.js; non sovrascrivere config.php), chiudi tutte le finestre PWA e riapri per attivare il nuovo service worker; se necessario ricarica nuovamente. La precedente directory privata non è più usata: dopo verifica che nessun'altra app la utilizzi, puoi cancellare i soli file Romagna Live (request.lock, signing.key, rl-*.json). Non usare su server PHP built-in esposto a Internet. Segnala 403/429 senza retry ripetuto. Niente servizi in background, database server o Composer.

Capienza (P2): con uso autorizzato, imposta `experimental` a `true` nel config esistente, poi Altro → Capienza e mezzi (primo caricamento automatico, aggiornamento manuale). Nessun altro parametro o directory.

Gli asset JavaScript/CSS alpha.5 hanno URL con versione e hash SRI; non modificare singoli file senza aggiornare gli hash nel sorgente con `python scripts/stamp_assets.py --write` e ripubblicare la shell e SW. Se il caricamento è incompleto, il browser può rifiutare asset incoerenti: completa il deploy prima di ricaricare. Nessuna cancellazione preferiti o impostazioni richiesta.

RC.3: consentire HTTPS in uscita anche verso `servizi.startromagna.it` per le 16 operazioni JSON Open Data (oltre ai due host Start Romagna già previsti). Non modificare la configurazione P2 né le protezioni hosting; attivare solo per collaudo autorizzato. Avvisi: archivio generale, non lista certificata per bacino. Nessun host BusOne richiesto.


RC.7: caricare `assets/service.js` e `src/retailers.php`, conservare config.php e cancellare **solo** il vecchio `assets/data/rivendite.json` se presente. Nessun catalogo rivendite viene distribuito o mantenuto. Il nuovo SW rimuove le cache delle release precedenti all'attivazione. Rivendite: POST JSON same-origin `api.php?action=retailers`, centro e raggio nel corpo; PHP inoltra GET alla fonte ufficiale, senza persistenza. I log ordinari dell'hosting/provider non sono controllati dall'app. Per le funzioni sperimentali `experimental => true` soltanto dopo autorizzazione e protezione dell'hosting. Chiudere/riaprire PWA dopo aggiornamento. Verificare fonte live, permessi, rate limit e UI.

RC.8 (versionCode Android 16): conservare config.php e la protezione cross-site; caricare tutto il deploy aggiornato, inclusi `src/service.php`, `assets/service.js`, `api.php`, `app.html` e `sw.js`. DOM e cURL necessari. Nessun nuovo file runtime o DB. Nessun cambio schema della configurazione. Il vecchio catalogo rivendite RC6 non deve essere ripristinato. Aggiornare/ricaricare la PWA per attivare il service worker versionato.

RC.9: versionCode 17, nessuna modifica a config.php; aggiornare integralmente. PHP 8.4 con patch di sicurezza corrente (almeno 8.4.27, preferire l’ultima patch). Il riuso personale delle fonti è stato confermato dall’utente; mantenere HTTPS, protezione hosting, attribuzione e limiti di richiesta.

RC.11: pubblicare anche `assets/favorites.js`; aggiornare tutti gli asset e la shell, SW per ultimo. Avviso visibile nella nuova versione quando il worker attende; chiudere tutte le finestre e riaprire (anche dalla versione RC.9 che non mostrava avviso). Impostazioni → Backup dei preferiti permette export/import locale, merge con conferma, nessun invio al server. Non cancellare i dati browser.

RC.11 aggiunge recenti fermate/viaggi, condivisione link fermata nella PWA, preferiti duplicabili per linea/destinazione e ricerca pianificatore «Arriva entro». La ricerca usa orari programmati e considera una finestra massima di tre ore. Verificare sempre la fonte ufficiale prima di partire.

