# RC.15 — aggiornamento vigente

Prezzi: heading esatto, tabella e tre celle, categoria CSS + nome distinto, centesimi interi e validità testuale; link solo ufficiali o null. Nessun risultato HTTP200 distinto da errore. Codici zona stringhe, non sommare codici; tariffe 900→951 una zona, 900↔910 due, 900→890 tre. Storico: root data-route-date/basin, conteggio, hash, dettaglio su richiesta; non prova soppressione o passaggio. GTFS: chiave bacino + stop_id, solo coordinate mancanti. NeTEx ID non equivalenti e tariffe obsolete, non usare per prezzi.

# Contratti tecnici ed evidenze delle fonti

Estratto integrale delle sezioni tecniche 3–6 del master RC.9, conservato per continuità. I contratti osservati sono evidenze, non SLA. Le decisioni vigenti in `../master_prompt.md`, `../shared/contract.md` e `api-inventory.md` prevalgono su indicazioni storiche di implementazione (RSS unico, catalogo rivendite, cache server, proposte architetturali). Non replicare percorsi/file ipotetici.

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

**Direzione e capolinea (contratto RC.13):** l'FAQ ufficiale Infobus descrive il campo «Destinazione» degli arrivi come capolinea della corsa. Per i dati live usare esclusivamente `destination` della singola corsa; UI «Verso {destination}» solo se non vuoto. Per i dati programmati, `variants[].stops` è una sequenza ordinata: prima fermata = origine della variante, ultima = capolinea/terminale della variante. Derivare «Verso {ultima fermata}» solo quando entrambi i nomi sono presenti e differenti dopo normalizzazione accent/case-insensitive. Se più varianti condividono il medesimo terminale, aggiungere «da {prima fermata}» per disambiguare. Percorsi circolari, endpoints mancanti o varianti non distinguibili conservano la `label` originale o «Direzione non disponibile». Non assegnare un capolinea unico alla linea o alla palina: linee con rami, servizi brevi, corse scolastiche e varianti circolari possono avere terminali differenti. Il planner può mostrare il terminale dell'esatto trip programmato nel dettaglio della tratta; non sostituire la destinazione scelta dall'utente. I campi Open Data `NOMEASCENDENTE`/`NOMEDISCENDENTE` non sono una fonte utilizzabile finché non restituiscono valori non null e il loro significato è verificato. La direzione va mostrata soltanto nei contesti in cui riduce l'ambiguità.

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


## Consolidamento RC.16

Arrivo valido con destinazione mancante: `destination` stringa vuota, non si inventa capolinea né si scarta la corsa. Famiglie HTTP per endpoint: ASMX/JSON/CorseData e AJAX JSON → application/json, text/json, text/plain; HTML → text/html o application/xhtml+xml; RSS → application/rss+xml, application/xml, text/xml; stops.txt → text/csv, text/plain, application/octet-stream. Header assente o inatteso: errore, non lista vuota; parser schema comunque obbligatorio. Header delle fonti reali da verificare. GTFS location_type vuoto o colonna assente vale 0. Nessuna promozione dei contratti empirici o modifica dei service_ids vuoti.
