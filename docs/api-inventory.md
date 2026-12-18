# RC.15 — aggiornamento vigente

Nuove fonti osservate: POST https://www.startromagna.it/wp-admin/admin-ajax.php action=get_zone_prezzi&partenza=900&arrivo=910 (HTML h3/table; HTTP200 nessun risultato); GET stesso endpoint action=gat_zone_da_zona&codice=900&bacino=6 (HTML destinazioni, censito non integrato). GET https://servizi.startromagna.it/corsesoppresse/corsesopp?param1=Forli-Cesena&param2=2026-12-16; GET CorseHistoryData.ashx?action=route&basin=Forli-Cesena&date=2026-12-16&ride=<hash verificato>. GTFS https://infobus.startromagna.it/temp/gtfs/{RN,RA,FC}/stops.txt; altri file assenti secondo test utente. NeTEx RAP https://www.cciss.it/nap/mmtis/public/en/catalog/Organisation/1537; non usato runtime. Feed GPS non individuato.

# Aggiornamento RC.10 — 16/12/2026

La route pubblica `api.php?action=places` è stata rimossa dopo controllo statico dei chiamanti: nessun uso operativo Web o Android rilevato. Restano documentati i contratti upstream e l’adapter sperimentale, senza nuova discovery. `retailers` e le altre route operative restano invariate.

# Aggiornamento inventario RC.7 — 16/12/2026

| Fonte | Contratto | Stato |
|---|---|---|
| `https://www.startromagna.it/wp-admin/admin-ajax.php` | GET action=get_punti_vendita_map, latlng=(lat, lon), radius=300/500/1000/2000/5000; JSON puntivendita.markers | HAR e accesso diretto utente; RC.7 adapter live, senza catalogo; POST same-origin `api.php?action=retailers` con {lat,lon,radius} lato PWA, Android HTTPS diretto. Hosting/dispositivo da provare |
| `CorseData.ashx` | Contratti RC.6; dettagli per ride e filtro palina; date Europe/Rome | Match automatico prudente, non equivalenza hash/tripId. Budget max 4 dettagli; non dichiarare cancellazione o garanzia. |

Il campione 335 della RC.6 era incompleto, ora non distribuito. Le fonti amministrative storiche restano documentate. Condizioni di riuso e limiti upstream da verificare.

# Aggiornamento inventario RC.6 — 16/12/2026

| Fonte | Contratto osservato | Stato RC.6 |
|---|---|---|
| `https://www.startromagna.it/infobus/feed/` | GET RSS XML, title/link/pubDate/content:encoded | 10 item forniti; adapter PHP/Java sperimentale, mostra titolo/data/link |
| `https://servizi.startromagna.it/corsesoppresse/CorseData.ashx` | GET day=today/tomorrow, basin=Rimini/Ravenna/Forli-Cesena; Data, Corse, Bacini, CorseNonVerificabili | sei combinazioni utente, fixture; adapter sperimentale |
| stesso | GET action=stops, day, basin, q=codice; Fermate con Id/Codice | HAR Martini, 3 risultati; join codice esatto e univoco |
| stesso | GET day, basin, stop=Id | HAR Martini 4 corse; verifica data/bacino/identità selezionata |
| stesso | GET action=route, day, basin, ride=Id | HAR dettaglio; TrattoVerificato, Fermate con Ordine, Orario, NonGarantita; parziale reale da collaudare |
| `https://www.startromagna.it/wp-admin/admin-ajax.php` | GET action=get_punti_vendita_map, latlng=(lat, lon), radius=metri; puntivendita.markers | 5 HAR + risposta diretta; import locale offline, 335 parziali; nessun proxy live o crawler |
| `RIVENDITE_RN_JSON` legacy | GET OpenData.asmx | HTTP500, SQL Invalid object name TMC_Agenzie, adapter storico non esposto in UI |
| `wp-json` post type Info Bus | REST | 401/404 dai test utente, non utilizzato |

Nessuna garanzia SLA, compatibilità completa con altri cataloghi, licenza di riuso, limiti o accesso server-to-server verificati. Le altre fonti rimangono nel registro seguente; i vecchi dataset amministrativi non sono più voci autonome della UI.

# Registro permanente delle fonti — 15/12/2026

Da conservare in ogni release e in ogni handoff. Non confondere «individuata», «validata dall'utente», «implementata», «testata localmente» e «collaudata live dalla release». I contratti completi e la tabella delle 34 paline/17 alias si trovano in `master_prompt.md`, §§3–5. Le fonti sono distinte e non automaticamente intercambiabili. Nessuna autorizzazione di ridistribuzione delle fonti empiriche è stata verificata.

## Start Romagna: fonti principali

| Risorsa | Metodo e identificatori | Evidenza | Alpha.1 |
|---|---|---|---|
| `https://infobus.startromagna.it/FermateService.asmx/GetFermateByBacino` | POST JSON `{bacino:rn/ra/fc}`; `d` array, palina, targetID, nome, latitudine, longitudine | T3–5, 9806 paline, coordinate tutte nulle | Adapter Android/PHP |
| `https://infobus.startromagna.it/InfoFermata.aspx` | GET param=targetID, param2=rn/ra/fc, palina=ID; redirect /InfoFermata; HTML | T1,4,5; 3 bacini; TRC001/002 | Adapter Android/PHP |
| `https://infobus.startromagna.it/PercorsoService.asmx/GetPercorso` | POST JSON trip_id, palina; `d` JSON string; stop_id/name, arrival_time, departure_time, stop_sequence, rowClass | T4–5; sequenza discendente; current-stop = palina interrogata, passed = successive | Adapter Android/PHP |
| `https://infobus.startromagna.it/ArriviService.asmx/GetArrivi` | POST JSON station, alias esatto; `d` JSON string; destinazione/arrivo | cinque test iniziali + T5 Kennedy | Adapter Android/PHP |
| `https://www.startromagna.it/orari-e-percorsi-vers-2-0/` | GET HTML, script `sro-app-js-extra`, oggetto SRO_CONFIG; version+assetVersion, areas, dataBase, catalogBase, infoBusAjax, fareZonesAjax, booklets, excluded | T5 dinamico | Adapter Android/PHP |
| `{dataBase}/{basin}/search.json?v={versione}` | GET; id,name,lat,lon,routes | T4/5: 8380, tutte con coordinate valide e join esatto | Adapter Android/PHP |
| `{dataBase}/{basin}/{route}.json?v={versione}` | GET; line,variants,services,calendar; variant.stops/shape; times=[arrivo,partenza], service_ids, add/remove | T5, route 124/1/CE03 | Adapter e orari Android/PWA |
| `{dataBase}/{basin}/journey.json?v={versione}` | GET; stops=[id,name,lat,lon], trips=[route,service_ids,events], events=[indice_stop,arrivo_min,partenza_min], calendar | sorgente JS + probe P2 tre bacini: struttura e conteggi | Planner sperimentale, diretti e un cambio alla stessa palina; fixture JS |
| `{dataBase}/{basin}/autocomplete.json?v={versione}` | GET, places[] con name, basin, kind, zone, primary | probe P2 tre bacini: 5637 record complessivi; name/zone/kind osservati | Ricerca esplorativa P2, non integrazione completa località |
| `{dataBase}/{basin}/localities.json?v={versione}` | GET; localities[] name,zone | sorgente JS + probe P2 tre bacini: 676 record | non integrato |
| `{dataBase}/{basin}/fare-zones.json?v={versione}` | GET; stops[id]=[zona,nomeZona] | sorgente JS + probe P2 tre bacini: 9928 associazioni, tuple a 2 elementi | non integrato |
| `{catalogBase}/{basin}/autocomplete.json`, `localities.json`, `fare-zones.json` | GET fallback osservato, stessa versione query | sorgente JS | non integrato |
| `https://www.startromagna.it/wp-admin/admin-ajax.php` | POST form action=get_infobus_linea, idPost=infoBusId; HTML `.news_list` | sorgente JS + probe P2 tre bacini: 2 nodi FC, 0 RN/RA | adapter sperimentale per linea; alcuni route condivisi richiedono disambiguazione |
| stesso | POST form action=sro_infobus_basin, basin=rimini/ravenna/forli-cesena; JSON success/data[] | sorgente JS + probe P2 tre bacini: array vuoti | adapter sperimentale |
| stesso | POST form action=sro_fare_zones, basin, from,to,fromStop,toStop; JSON success/data zones/status/motivo | sorgente JS + probe P2 tre bacini: status ok, 1 zona ciascuno | adapter sperimentale, nessuna tariffa dedotta |

`dataBase=https://www.startromagna.it/wp-content/uploads/start-romagna-orari-data/`; `catalogBase=https://www.startromagna.it/wp-content/plugins/start-romagna-orari/data/`. I tre bacini dataset sono `rimini`, `ravenna`, `forli-cesena`; aree forli/cesena/cesenatico/extra → forli-cesena. Versione storica `20261214-fc-1797246894-1.14.17`, mai fissata in runtime. Linee commerciali con route comune, vuota, PDF condivisi, `infoBusId=0` o duplicazioni: non inventare mapping. Parametri di planner deep-link nel master §4.7. Il planner del sito usa anche trasferimenti a piedi in linea d'aria entro 320 m, hub grouping, euristiche di ranking: non equivalgono a percorso pedonale reale, e non sono riprodotti in alpha.1.

## Altre fonti emerse durante la ricerca

**Open Data ufficiali** — `https://www.startromagna.it/servizi/open-data/`, `https://servizi.startromagna.it/opendata/Default`, `https://servizi.startromagna.it/opendata/Opendata.asmx`. L'elenco ASMX pubblico verificato il 15/12/2026 include `FERMATE_{FC,RA,RN}_{JSON,XML}`, `LINEE_{FC,RA,RN}_{JSON,XML}`, `LOCALITA_{FC,RA,RN}_{JSON,XML}`, `RIVENDITE_{FC,RA,RN}_{JSON,XML}`, `ZONE_TARIFFARIE_{FC,RA,RN}_{JSON,XML}`, `MATRICE_ZONALE_{JSON,XML}`, oltre a `GetLinee2` e `HelloWorld` (nessuna utilità applicativa accertata per questi ultimi). URL esempio `https://servizi.startromagna.it/opendata/Opendata.asmx/FERMATE_RN_JSON`. Nei risultati di ricerca precedenti erano leggibili i tre endpoint FERMATE JSON; campi RN BACINO, PALINA_ID, NOME, ZONA_TARIFFARIA (esempio Z00001 Stazione V.Ver., VILLA VERUCCHIO (916)). Non promettere schema uguale negli altri servizi. Riutilizzabilità CC BY 3.0 Italia salvo indicazioni specifiche, secondo pagina ufficiale; attribuzione e condizioni legali obbligatorie. **Non estendere licenza agli endpoint Infobus o ai JSON derivati del planner**. Pista futura per zone, nomi, copertura e integrazione delle paline mancanti, non fallback automatico.

**BusOne (terzo indipendente, non fonte Start diretta)** — `https://proxy.busone.app/start/?lang=it`, documentazione consultata 15/12/2026. GET `https://proxy.busone.app/start/gtfs.zip`, `/start/gtfs-rt/vehicle-positions.json`, `/start/gtfs-rt/trip-updates.json`, equivalenti `.pb`, `/start/status`, WebSocket `wss://proxy.busone.app/start/ws`. Header richiesti per client automatici: `X-BusOne-Client` con organizzazione/app e contatto effettivo, `X-BusOne-Use: personal|nonprofit|commercial`; commerciale richiede accordo preventivo scritto secondo docs. Non inventare contatto, non inviare richieste senza dichiarazione, nessun bypass. Dati statici e realtime rielaborati, ID propri con scope bacino (Metromare `rn:9311`), shape OSM con attribuzione; feed trip updates comprende stime, non tutti i passaggi sono osservati. Copertura variabile, timestamp osservazione distinto da nuova emissione. Licenza realtime da verificare con Start Romagna. Non testato live dal progetto, nessun adapter attivo. Possibile futura fonte autorizzata per posizione mezzi e ritardi, non confondere con coordinate delle paline o `rowClass`. Non mescolare ID o previsioni con Start senza matching comprovato e scelta fonte esplicita. JSON preferibile a Protobuf per No Libs. Non attivare WebSocket/polling frequente senza motivazione.

**Pagine utili, non contratti API:** `https://infobus.startromagna.it/SceltaFermata.aspx` (sorgente anagrafica); `/geo.aspx` (ricerca GPS, API interna non identificata; FAQ raggio 100 m); `/CapienzaAutobusTempoReale/` (tabella HTML, adapter P2 alpha.3; endpoint JSON non identificato); `/metromare.aspx` (alias e zone); `https://www.startromagna.it/corse-non-garantite/` (cancellazioni, API da studiare); `https://www.startromagna.it/infobus/?b=rimini`, `?b=ravenna`, `?b=forli-cesena` (avvisi); `https://www.startromagna.it/trova-zona-3/` (zone); `https://www.startromagna.it/orari-in-tempo-reale/` (iframe Infobus). Non ricavare stima capienza, disponibilità GPS o corse soppresse da nome pagina.

## Ricerca residua da non perdere

- Permessi specifici Infobus, planner, caching, dati derivati, frequenza consentita e distribuzione pubblica; contatto operatore se necessario. Nessuna prova che la licenza Open Data copra tutte le fonti.
- Casi live vuoto e soppressione, varianti markup, mezzanotte/DST, confronto orario fonte, scadenze, timeout/429/Retry-After; direzione TRC033/034 e capolinea, non generalizzare dai due TRC testati.
- P2: validare valori degli eventi, calendario e prestazioni di journey nei tre bacini, confrontare con planner ufficiale diretto/cambio; validare avvisi e zone, scadenze e ID condivisi; località e zone strutturate, fallback catalogBase; mappa schematica non una mappa stradale. Valutare accessibilità/percorsi a piedi, non inferirli dalla distanza.
- GPS mezzi/capienza: nuova fonte ufficiale documentata o BusOne autorizzato, con attribuzione, qualità, staleness e univocità. Nessuna interpolazione spacciata per GPS. Notifiche solo se utile e opt-in, definire scheduler/permessi/costi, evitare polling background e falsi promemoria realtime.
- Eseguire build GitHub, verificare firma, installazione/upgrade e comportamento Android; collaudo PWA HTTPS reale, hosting protetto, storage e offline; test di parità e regressione. Non ripetere T1–5 senza motivo, sono evidenze storiche preservate.

## Evidenza P2 aggiuntiva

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


### Aggiornamento alpha.2 — 15/12/2026

Inventario e URL upstream invariati. Nuova evidenza pubblica FAQ Infobus e legenda fornita dall’utente; nuova conferma dell’indicizzazione della pagina capienza con campi descritti in `docs/research.md`, non API convalidata. Nessun dato di capienza/GPS/veicoli acquisito o integrato. Stato alpha.2: parser esplicito Soppressa, validazione calendario e presentazione migliorate; P2 resta sperimentale.

## Alpha.3 — capienza e rilevazioni

| Risorsa | Metodo | Evidenza | Stato |
|---|---|---|---|
| `https://infobus.startromagna.it/CapienzaAutobusTempoReale/` | GET HTML, `GridView1` 7 colonne, tre icone note | sorgente utente 15/12/2026 + pagina pubblica | PHP/Android sperimentali, GET successive e join veicolo non collaudati |

Il codice legge solo HTML, non i postback; dettagli nel master e contratto condiviso. Nessun dato GPS o tripId; apertura palina per ID esatto, nessun join automatico arrivi.

## Consolidamento alpha.5

Nessun endpoint aggiunto o rimosso. Riscontro utente alpha.4 `7113` / `37113`: non è provata la conversione di identificativi. La vista dal dettaglio consulta rilevazioni per linea, senza attribuzione alla corsa. La fonte avvisi AJAX ha restituito zero su Rimini durante il collaudo; la pagina pubblica contiene avvisi, verificare contratto e filtri senza scraping aggiuntivo non autorizzato.

## RC.3 — stato di integrazione Open Data e fonti ufficiali
| Famiglia | Operazioni JSON | Stato |
|---|---:|---|
| FERMATE | 3 | Adapter e UI; campi RN/FC osservati, RA da collaudare; join palina esatto |
| LINEE | 3 | Adapter e UI; nomi campi dal contratto XML, JSON reale da confermare; nessun alias implicito |
| LOCALITA | 3 | Adapter e UI; campi XML, JSON da confermare; consultazione per zona, non associazione geografica inventata |
| RIVENDITE | 3 | Adapter e UI; indirizzi, campi XML, JSON da confermare; niente geocodifica presunta |
| ZONE_TARIFFARIE | 3 | Adapter e UI; campi XML, JSON da confermare |
| MATRICE_ZONALE | 1 | Adapter e UI; campi XML, JSON da confermare; non prezzo |
| Archivio InfoBus | 1 pagina HTML | Titoli e link ufficiali, tutti i bacini; parser da verificare DOM/live |
| fare-zones.json | 3 dataset | Zona palina su richiesta, ID esatto |
| {route}.json | famiglia | Tutte le varianti consultabili, shape schematiche, fermate ordinate |

Le 16 operazioni XML equivalenti, GetLinee2 e HelloWorld non vengono chiamate; 34 operazioni note totali. Le fonti empiriche autocomplete/localities/catalogBase, corse non garantite (solo link), integrazione tariffaria reale e avvisi per linea/bacino più completi rimangono in inventario. BusOne resta registrato e fuori dal runtime della RC.3.

### RC.4 — 15/12/2026
Open Data RIVENDITE_RN_JSON: HTTP 500 osservato dall’utente in RC.3, contratto GET/POST pubblico, payload non verificato RN/RA/FC. Link a ricerca ufficiale Punti Vendita (non nuova API). Cartografia esterna separata dai dati di trasporto: https://tile.openstreetmap.org/{z}/{x}/{y}.png, OSMF policy, raster visibile su richiesta; nessuna API key, no proxy/prefetch. Nessuna nuova API Start o BusOne attiva; mantenere tutte le risorse residue e gate RC.3.

## RC.8 — Fonti InfoBus e correlazione (16/12/2026)

| Risorsa | Contratto osservato | Uso RC8 |
|---|---|---|
| `https://www.startromagna.it/infobus/` | HTML server-side, `#sr-infobus-indice`, gruppi `data-sr-ib-group`, wrapper `.lista_info_news`, schede `.sr-ib-card`; area, periodo, chip linea, estratto e link | Primaria; parsing PHP DOM e Android; filtro client, stati ignoti espliciti |
| `/infobus/<slug>/` sul dominio ufficiale | canonical, `#main .content-page .box-white-content.archive_list`, h1, `.news_list`, `.mt-4.pt-2`; `span_linee small` area; JSON-LD, link allegati | GET su richiesta, testo inerme e URL ufficiali; `service-notice-detail&slug=...`, guardia same-origin e experimental |
| `/infobus/feed/` | RSS ultimi elementi, data pubblicazione non validità | Fallback solo se indice non leggibile; non dichiarare completo |
| Corse non garantite | 218 ↔ F018: 3 corrispondenze univoche nel dataset giorno, 28 nodi; RN 9 parziale 62 nodi, 20 affected | Matching conservativo, nessun ID condiviso presunto; nessun catalogo persistente |

Codici territoriali nelle pagine dettaglio (RN, RA, FO, CE, CO, FC) conservati distinti. `SRO_CONFIG.areas` è già nell'inventario; non presumere una conversione se la configurazione ha alias/route condivisi. WP REST non disponibile nei test: non usare. Rivendite live RC7 confermate 4 ricerche; fonte può omettere punti entro un raggio più piccolo (1 km 40/20 vs sottoinsiemi dei 5 km 52/27), senza tentativi aggiuntivi. Attribuzione e protezioni immutate; utente conferma riuso per il progetto.
