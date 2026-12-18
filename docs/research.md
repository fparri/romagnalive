# RC.16 — ricerca mirata, 18/12/2026

- https://gtfs.org/documentation/schedule/reference/ — standard GTFS Schedule: `location_type` vuoto o 0 rappresenta stop/platform; colonna opzionale. Corretto supplemento coordinate solo stesso bacino/ID e coordinate mancanti. Calendari empirici Start Romagna distinti dallo standard; nessun cambiamento alla convenzione di service_ids vuoti senza prove live.
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Type — media type prima del parsing. Policy esplicita per endpoint e test sintetici PHP/Java; `text/plain` compatibilità JSON con controllo schema e CSV, `application/octet-stream` solo CSV. Header reali non osservati durante il ciclo: gate aperto.
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors — la protezione frame-ancestors richiede header HTTP, non meta. Aggiunti header Apache condizionali per app.html; configurazione effettiva da verificare sul server.

Nessuna nuova discovery o interrogazione live Start Romagna: fonti empiriche, campioni, licenze e piste precedenti rimangono sotto, senza promozione o cambio di endpoint.

# RC.15 — evidenze storiche

Acquisizioni 17/12/2026: capienza GET e postback, WSDL con una operazione ciascuno, planner ufficiale locale, storico, 3 stops.txt, NeTEx RAP (prezzi discordanti), get_zone_prezzi 8 casi e curl indipendente 200. MIMOSA/Lepida documentano GTFS-RT storico, endpoint originali non pubblicati nel repository; consultare https://github.com/ITLBologna/MIMOSA-Mobilita-AR e RAP. Nessun GPS runtime, nessun BusOne. Fonte osservata non equivale a licenza di riutilizzo.

# RC.13 — UX Mobile First e direzione/capolinea — 16/12/2026

Ricerca primaria mirata per l'introduzione delle direzioni di linea e la revisione UX:

- https://infobus.startromagna.it/ — FAQ ufficiale «Cosa significano le informazioni nella pagina della fermata?»: il campo **Destinazione** indica il capolinea della corsa. È quindi la fonte primaria per la direzione di un arrivo live specifico; non sostituire con una direzione statica della linea.
- https://www.startromagna.it/linee/rn_metromare/ — pagina ufficiale Metromare: mostra due percorsi opposti con origine e destinazione esplicite. Conferma l'utilità di presentare la direzione per capolinea quando la fonte la rende chiara.
- https://www.startromagna.it/trova-linea-orari/ — interfaccia ufficiale «Trova linea e tabelle orarie»: la sezione Percorso prevede un selettore Direzione; supporta l'approccio area → linea → variante/direzione.
- https://www.startromagna.it/wp-content/uploads/2026/11/Libretto_I26-27_RN-mod_16.11.26.pdf — libretto invernale 2026/27: l'indice documenta percorsi con più rami (es. linea 3 con alternative San Salvatore/Ospedaletto, linea 9 Santarcangelo/San Vito) e linee circolari. Non assegnare un capolinea unico alla linea senza selezionare la variante/corsa.
- https://servizi.startromagna.it/opendata/Opendata.asmx/LINEE_RN_JSON — i campi direzionali presenti in alcuni schemi Open Data sono risultati null nei campioni verificati in questa sessione; non usarli per dedurre direzioni. L'elenco tabellare https://servizi.startromagna.it/opendata/LINEE_RN_TAB fornisce codici e denominazioni, non capolinea.
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/Mobile_accessibility — riferimento generale per controlli touch e accessibilità mobile; il gate locale resta una verifica empirica dei viewport, focus, font scaling e screen reader, non una certificazione.

Decisioni implementative RC.13: live arrivi = `destination` → «Verso …»; varianti programmate = primo/ultimo stop ordinato, con fallback alla label sorgente e disambiguazione se più varianti condividono terminale; planner = terminale dell'esatto trip nel dettaglio tratta; nessun badge direzionale sulle fermate o nei cataloghi generici. UI Mobile First: recenti collassabili, selettore Metromare su telefono, comandi secondari arrivi in «Altre informazioni», griglia Altro a due colonne, impostazioni raggruppate e backup/import con pulsanti coerenti. CSS design tokens consolidati. La ricerca web conferma la semantica, ma non costituisce un test end-to-end delle varianti effettivamente restituite dal dataset installato; questo resta gate CI/live.

# RC.7 — ricerca mirata, 16/12/2026

- https://www.startromagna.it/corse-non-garantite/ verificata via web: consultazione dal giorno precedente, informazioni variabili durante la giornata; conferma semantica di rischio, non cancellazione. Catalogo `https://www.startromagna.it/wp-content/uploads/start-romagna-orari-data/forli-cesena/search.json` non recuperabile tramite web in questa verifica. Non dimostrata corrispondenza live dei codici tra cataloghi. Fixture HAR reale per Martini; corse planner/arrivi sintetiche nei test.
- https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition e https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API: contesto sicuro e consenso esplicito; ricerca rivendite richiede azione dell'utente dopo la selezione del centro, niente watchPosition, coordinate nel corpo POST same-origin web e inoltro ufficiale GET; native Android diretto per architettura già in uso.
- Nuova normalizzazione punti vendita sul campione HAR fornito: 414 marker grezzi in cinque risposte, tutti con primo paragrafo indirizzo; 246 occorrenze con etichetta orari, riconosciute dal parser proposto. Nessun nuovo catalogo, nessun crawler, solo fixture ridotta. Non dedurre disponibilità completa, orari real-time o copertura da un campione. Endpoint/limiti/condizioni server-to-server non verificati.

# Ricerca RC.6 — 16/12/2026

- https://www.startromagna.it/corse-non-garantite/ e https://servizi.startromagna.it/corsesoppresse/Embed — pagina e iframe ufficiali, semantica «potrebbero non essere effettuate», oggi e domani. Fonte dati `CorseData.ashx` osservata nei test e HAR dell’utente. 6 query giorno/bacino: solo FC del 16/12 ha 7 record linea 21; filtro palina Martini (5841) restituisce 4, con codice esatto distinto da 15841/45841. Dettaglio corsa con fermate, ordine, orari, flag `TrattoVerificato` e `NonGarantita`. Anche corse trascorse. Tratti parziali reali non osservati. Fixture estratta dalle sole risposte JSON, non HAR integrale.
- https://www.startromagna.it/infobus/feed/ — RSS XML fornito dall’utente con 10 item, titolo, pubDate, link, GUID e corpo HTML; RSS è finestra recente, non inventario attivi. REST post type 401 e altra route 404: nessun tentativo di aggiramento. Mostrare titolo/data/link, non HTML remoto. Nessuna associazione automatica dal titolo a tutte le linee o fermate.
- https://www.startromagna.it/biglietti/punti-vendita/ — 5 richieste pubbliche `get_punti_vendita_map` HAR: Rimini 1000m 36/5000m 211, Cesena 2000m 43/5000m 68, Ravenna 2000m 56. Dedup nome+coordinate = 335 record. Alcuni oltre raggio richiesto; ricalcolo Haversine locale. Accesso diretto incognito verificato dall’utente; limiti e riuso non verificati. Legacy `RIVENDITE_RN_JSON` HTTP500 `Invalid object name 'TMC_Agenzie'` (errore SQL upstream). Nuovo catalogo locale parziale, non estendere automaticamente licenza Open Data a questa fonte. Non acquisire integralmente senza metodo autorizzato.
- https://operations.osmfoundation.org/policies/tiles/ — policy tile OSMF: attribuzione, richieste visibili a domanda, caching secondo piattaforma, no download massivi/offline tile. I marker rappresentano coordinate note, non itinerari stradali o GPS del mezzo. Provider tile vede richieste mappa; posizione GPS personale non trasmessa alla nostra API.

Decisioni: sorgenti nuove live sperimentali; nessuna cron o cache server; riutilizzo componenti UI, icone locali, nessuna libreria. Test diretto dal backend hosting e condizioni d’uso restano da verificare.

# Ricerca e decisioni — alpha.1

Data 15/12/2026. Registro completo degli endpoint, stato e ricerche residue: [api-inventory.md](api-inventory.md). Contratti empirici e prove dell'utente: master §§3–5. Nessun nuovo campione live prodotto da questa release; DNS verso Infobus non disponibile nel container.

Fonti consultate durante il ciclo:
- https://developer.android.com/build/releases/agp-8-7-0-release-notes — AGP 8.7 supporta API 35, Gradle 8.9, JDK 17. Scelto AGP 8.7.3, SDK 35, target 34 per alpha personale sideload e min 26; aggiornare target/edge-to-edge prima di distribuzione futura. Non usare Play Store come requisito.
- https://developer.android.com/build/jdks — JDK 17 per AGP 8.x.
- https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax ; https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts — CI con permessi contents:read, trigger manuale/push/PR, artefatti scaricabili dopo esecuzione. Nessun accesso repository in questa sessione. Versioni action fissate a major; valutare pin SHA verificati e manutenzione prima della stabile.
- https://gtfs.org/documentation/schedule/reference/ — service day e orari oltre 24h, eccezioni calendario. Alpha mostra data di servizio esplicita; non risolve ancora tutti i casi del giorno civile precedente.
- https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation ; https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching — shell statica SW, dati live non cacheati, storage offline opt-in. Non garantisce installabilità fino a prova su HTTPS reale.
- https://www.startromagna.it/servizi/open-data/ ; https://servizi.startromagna.it/opendata/Opendata.asmx — catalogo ufficiale e CC BY 3.0 Italia limitata agli Open Data.
- https://proxy.busone.app/start/?lang=it — provider indipendente, dichiarazione client e uso, feed GPS/TripUpdates separati, condizioni/licenza da verificare. Nessuna richiesta automatica BusOne e nessuna integrazione nella alpha.

Decisioni: PHP richiede configurazione privata esplicita, TLS/cURL/DOM, lock globale semplice e HMAC per palina e dettaglio corsa (nessun URL utente). Android cache JSON privata su richiesta invece di SQLite per prima alpha, dataset piccoli, ricerca locale limitata a 100 risultati: da misurare e migrare solo se necessario. PWA IndexedDB opt-in, shell statica in SW, no dati live persistenti. Mappe schematiche SVG/Canvas senza tile esterni. Planner limitato a stesso bacino e stessa palina per cambio, con cap sulle esplorazioni, non replica esatta del planner del sito. Nessuna notifica automatica, widget Android primo preferito senza rete. Nessun codice proprietario del sito copiato integralmente. P2 disattivato per default fino a validazione autorizzata.

## Riscontro successivo P2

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


## Alpha.2 — ricerca mirata del 15/12/2026

- Infobus ufficiale, https://infobus.startromagna.it/ : FAQ distingue ritardo, soppressione e assenza di GPS (`NO INFO`); indica aggiornamento del proprio sito ogni 30 s. Romagna Live conserva 60 s in foreground per prudenza. FAQ parla di blu per puntualità, verde per anticipo, rosso per ritardo/soppressione/no info; la legenda utente invece mostra verde anche per HH:mm «In orario». Evidenza privata `docs/evidence/infobus-legenda-utente-20261215.webp`, non redistribuita nel deploy. Non ricavare una soglia di tolleranza dall’immagine né attribuire alla fonte la classificazione aritmetica dei delta. Esporre «Orario previsto» per HH:mm diverso dal programmato, lasciare raw e delta nel contratto; «No info realtime» neutro, soppressione rossa, testo obbligatorio per tutti.
- GTFS Realtime Reference https://gtfs.org/documentation/realtime/reference/ e Best Practices https://gtfs.org/documentation/realtime/realtime-best-practices/ : distinguere aggiornamenti, cancellazioni, deviazione rispetto alla tabella di marcia, età e incertezza. Riferimento semantico, NON attestazione che Infobus sia GTFS-RT o fonte autorizzata.
- W3C WCAG 2.2 https://www.w3.org/TR/WCAG22/ : 1.4.1 colore non unico veicolo, 1.4.3 contrasto, 1.4.10 reflow, 4.1.3 messaggi di stato. Applicati testo con colore, label native, focus e layout responsive. Non dichiarare conformità AA senza audit completo.
- Android Views accessibility https://developer.android.com/guide/topics/ui/accessibility/views/apps-views e navigation https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns : target touch raccomandati 48 dp, descrizioni accessibili, navigazione adattiva. Applicare concetti con Views native, non importare Compose/Material/AndroidX. Tablet Android da testare; Web tablet/desktop già differenziati.
- La pagina pubblica https://infobus.startromagna.it/CapienzaAutobusTempoReale/ risulta indicizzata con area, linea, fermata, codice, veicolo, livello (immagine), data. Non è un contratto di API, non dimostra copertura o posizione GPS; non salvati record reali né introdotta integrazione. Pista già presente in inventario, aggiornata come osservazione pubblica; priorità bassa/P2 dopo collaudo core.

Decisione Pareto: nessuna nuova interrogazione upstream nell’implementazione, nessun framework, directory server o storage aggiunto; consolidare arrivi e calendario, proteggere la navigazione asincrona, migliorare la resa visiva. I probe P2 precedenti non vengono ripetuti automaticamente.

## Alpha.3 — ricerca mirata 15/12/2026

- Sorgente HTML incollato dall’utente: ASP.NET Web Forms, GridView1, sette colonne, tre icone nella legenda; Timer1 20 s e filtri JS client-side. Record con timestamp da 14:42:57 a 13:53:04, non tutti recenti. Il parametro di ordinamento contiene LastLocalization_DESC; non prova GPS istantaneo, direzione o semantica esatta della fermata. Nessun campo percentuale o tripId. Conservato il contratto, non VIEWSTATE o lista dei mezzi.
- Pagina ufficiale consultata via ricerca web: https://infobus.startromagna.it/CapienzaAutobusTempoReale/ ; conferma legenda e colonne anche su snapshot indicizzato non contemporaneo. https://www.startromagna.it/capienza-autobus-in-tempo-reale/ ; non prova autorizzazione, frequenza di aggiornamento dei singoli record o GET ripetute. Nessun probe automatico diretto.
- https://gtfs.org/documentation/realtime/feed-entities/vehicle-positions/ e https://gtfs.org/documentation/realtime/realtime-best-practices/ : distinguere timestamp di misura, posizione e stato occupazione. Riferimento semantico, non prova che Start esponga GTFS-RT.
- Scelta Pareto: consultazione su richiesta, filtri in memoria, nessuna dipendenza o infrastruttura; non aggiungere mappe o associazioni di corsa non dimostrate. Età al caricamento con timestamp assoluto, soglie proposte non ufficiali.

## Alpha.4 — revisione task-oriented, 15/12/2026
- W3C WAI Tables Tutorial: https://www.w3.org/WAI/tutorials/tables/ — intestazioni semantiche di colonna e tabella per rilevazioni desktop, alternativa CSS su schermi compatti.
- W3C WCAG 4.1.3: https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html — messaggi di esito/errore, non annunci periodici di ogni aggiornamento dell'età.
- Android navigation patterns: https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns — navigazione contestuale, ritorno alla vista precedente e layout in funzione dello spazio. Nessuna dipendenza AndroidX introdotta.
- GTFS Schedule Reference: https://gtfs.org/documentation/schedule/reference/ — distinzione nome leggibile e ID fermata, scelta di ID espliciti da catalogo; non implica che i dataset empirici Start siano GTFS conformi.
- Evidenza utente occfix.1: 34 rilevazioni Rimini con Normale, Metromare, apertura E00015 Ravenna-Parenzo. Screenshot di arrivi con linea 4 Bellaria Cagnona, ritardo +5. Non dimostra l'identità della corsa del mezzo della rilevazione. Stato Completo/Non disponibile e collaudo su altri bacini aperti. Il sorgente e gli endpoint restano invariati lato backend.

## Alpha.5 — 15/12/2026: coerenza release, calendario e fonti

- https://web.dev/articles/service-worker-lifecycle — ciclo di vita, cache per release e attivazione dopo chiusura delle schede. Decisione: versione negli URL degli asset, SHA-256 SRI e verifica in install, nessun skipWaiting; non confondere aggiornamento worker con invalidazione automatica della cache HTTP.
- https://gtfs.org/documentation/schedule/reference/ — mantenere l'orario di servizio >24:00 e separare raggruppamento grafico da semantica temporale. Non dimostra che la fonte Start sia GTFS.
- https://www.startromagna.it/infobus/?b=rimini — pagina pubblica consultata nella ricerca: sono presenti comunicazioni di servizio anche riferite a dicembre 2026. Non usare il riepilogo o il label della pagina come prova di validità live di ogni avviso; risposta AJAX vuota osservata dall'utente non equivale a zero avvisi. Link ufficiale, non nuovo scraper.
- https://infobus.startromagna.it/CapienzaAutobusTempoReale/ — snapshot web mostra `37113` linea 1 Arco d'Augusto, ma non è simultaneo ai dati Infobus dell'utente. Nessun contratto ufficiale di conversione ID trovato: non usare suffissi/prefissi o associare automaticamente occupazione/corsa. Vedi evidenza alpha.4.

## Alpha.6 — ricerca tecnica 15/12/2026

- GTFS Schedule Reference, https://gtfs.org/documentation/schedule/reference/ — ore oltre 24:00 appartengono al giorno di servizio. Applicato ai limiti del planner; non dimostra i calendari Start Romagna né risolve automaticamente il giorno civile precedente.
- W3C WAI APG, https://www.w3.org/WAI/ARIA/apg/patterns/combobox/ — accessibilità dei suggerimenti e navigazione tastiera. Soluzione KISS: input e pulsanti HTML nativi, frecce/Escape/Tab/Enter, selezione esplicita; non si rivendica implementazione completa del pattern combobox ARIA o certificazione.
- MDN, https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers e https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching — cache versionata, ciclo di installazione/attivazione e risposte offline circoscritte; preservati SRI e attivazione non forzata.

Nessun nuovo endpoint né verifica live della corrispondenza 7113/37113. Ricerca documentale separata dai test sintetici.

### Alpha.7 — 15/12/2026
- https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns — navigazione primaria da 3 a 5 destinazioni e adattamento alla dimensione. Implementazione nativa senza dipendenze suggerite dalle guide.
- https://www.w3.org/WAI/WCAG22/Understanding/reflow — obiettivo 320 CSS px, verifica ancora necessaria.
- https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/title — semantica SVG. Barra viaggio decorativa con legenda testuale equivalente, nessun asset remoto.

## Alpha.8 — fonti e decisioni (15/12/2026)
- https://www.microsoft.com/en-us/research/publication/round-based-public-transit-routing/ — criterio Pareto arrivo/cambi; estensione locale con partenza flessibile, non implementazione RAPTOR.
- https://gtfs.org/documentation/schedule/schedule-best-practices/ — trasferimenti condizionati da barriere e rete pedonale; nessuna equivalenza fra prossimità e percorso.
- https://developer.android.com/guide/topics/ui/accessibility/views/apps-views — target interattivi 48dp e accessibilità Views; QA sul dispositivo ancora necessaria.
- https://www.startromagna.it/infobus/?b=rimini e https://www.startromagna.it/corse-non-garantite/ — pagine ufficiali disponibili, consultazione esplicita tramite link, nessuna nuova interrogazione automatica; avviso non garantito non equivale a soppressione confermata.

### Candidata beta — 15/12/2026
- https://gtfs.org/documentation/schedule/reference/ — `parent_station`, `transfers`, `pathways` distinguono relazioni fra stazioni e percorribilità; non ricavare interscambi pedonali da distanza sola.
- https://www.startromagna.it/servizi/open-data/ e https://servizi.startromagna.it/opendata/NOTE_LEGALI — licenza CC BY 3.0 Italia con condizioni per Open Data, non autorizzazione generale degli endpoint Infobus.
- https://developer.android.com/guide/topics/ui/accessibility/views/apps-views — target interattivi 48 dp, descrizioni significative; verifica TalkBack su dispositivo ancora aperta.
- https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updateViaCache — mantenere cache versionate e controllo update, QA reale ancora aperta.
Nessuna nuova interrogazione automatica delle fonti empiriche; nessuna prova di join veicolo/corsa o trasferimento fra paline aggiunta.


## RC.2 — iconografia accessibile
- https://developer.android.com/guide/topics/ui/accessibility/views/apps-views — target 48 dp e descrizioni; il testo dei pulsanti è annunciato nativamente.
- https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/ — nome accessibile delle azioni.
- https://www.w3.org/WAI/WCAG21/Understanding/target-size — obiettivo progettuale 44 CSS px.

## RC.3 — verifica documentale (15/12/2026)
- GitHub runner Ubuntu 24.04: https://docs.github.com/en/actions/reference/runners/github-hosted-runners ; Playwright: https://playwright.dev/python/docs/intro e https://playwright.dev/python/docs/release-notes . Fissato ubuntu-24.04 invece di ubuntu-latest (log utente mostra 26.04 incompatibile con 1.51.0).
- Open Data: https://www.startromagna.it/servizi/open-data/ ; directory https://servizi.startromagna.it/opendata/Opendata.asmx . Osservate risposte RN/FC FERMATE con BACINO/PALINA_ID/NOME/ZONA_TARIFFARIA. Per LINEE, LOCALITA, RIVENDITE, ZONE_TARIFFARIE e MATRICE_ZONALE i campi usati derivano dalle descrizioni delle rispettive operazioni XML (`?op=LINEE_RN_XML`, ecc.), non da payload JSON validati. Confermare i contratti reali prima di promozione. Licenza secondo portale Open Data e note legali; non presunta per gli endpoint empirici.
- https://www.startromagna.it/infobus/ e variante `?b=rimini` espongono titoli di avvisi anche di più bacini; il parametro non è prova di filtro. Archivio consultato via web, non via applicazioni. Non dedurre date, validità o soppressioni dal titolo. https://www.startromagna.it/corse-non-garantite/ resta link ufficiale.
- Nessuna chiamata a BusOne in questa release; perimetro di studio differito su indicazione utente.

### RC.4 — 15/12/2026
- OSMF Tile Usage Policy https://operations.osmfoundation.org/policies/tiles/ : HTTPS tile ufficiali, attribuzione, UA nativo, referer Web, cache header/7 giorni fallback, nessun download massivo/offline, best effort. Renderer nativo su richiesta e nessuna proxy server.
- https://servizi.startromagna.it/opendata/Opendata.asmx?op=RIVENDITE_RN_JSON : contratto GET e POST documentato; endpoint JSON RN/RA/FC non accessibili tramite la ricerca pubblica, stato HTTP di quelle interrogazioni non confermato. HTTP 500 RN osservato dal cliente RC.3. https://www.startromagna.it/biglietti/punti-vendita/ offre motore di ricerca ufficiale; link, non scraping.
- https://playwright.dev/docs/api/class-locator : `get_by_label` usa etichetta accessibile/aria-label. Campo esplicito, non disabilitare test; root cause da confermare con CI.

## RC.5 — ricerca mirata, 16/12/2026
- https://developer.mozilla.org/en-US/docs/Web/API/Geolocation/getCurrentPosition — HTTPS, permesso esplicito, timeout e maximumAge; guardia locale per callback obsoleti.
- https://developer.android.com/reference/android/location/Location — età posizione con elapsedRealtimeNanos, monotono; https://developer.android.com/reference/android/location/LocationManager — requestSingleUpdate deprecato, getCurrentLocation da API 30. RC.5 conserva temporaneamente acquisizione singola legacy per minSdk 26, timeout e rimozione listener; migrazione nativa da verificare su device.
- https://www.w3.org/WAI/WCAG21/Understanding/status-messages.html — ruolo status / live region per messaggi dinamici. Non certifica accessibilità.
- https://www.startromagna.it/servizi/open-data/ e https://servizi.startromagna.it/opendata/NOTE_LEGALI — licenza CC BY 3.0 Italia con condizioni, non estesa a Infobus. Nessun nuovo accesso API, nessuna verifica payload live.

## RC.8 — Collaudo utente e ricerca mirata

16/12/2026: 5 risposte PHP iniziali e 6 successive `state:ok`; il blocco cross-site è intenzionale e la navigazione manuale URL lo risolve. Catalogo FC 3441 fermate, planner 2931, 3476 corse; 2566 attive nella data verificata. Tre corse commerciali 218 corrispondono univocamente a F018 per tutte le 28 fermate/orari. Nel dataset completo F131p 13:36–13:40 domina F018 13:35–13:40 secondo Pareto (non rimozione per rischio). RN 9 parziale: `Dalle` 10:17 non è partenza del run (09:45); A00291 10:16 non interessata, A00751 10:18 interessata, A01039 10:23 interessata; A00019 non equivale ad A00002. Fixture ridotte, non cataloghi runtime. La mappa dei rivenditori usa soltanto dati live; 4 ricerche funzionanti, differenze di copertura fonte annotate in inventario.

Indice e dettaglio InfoBus forniti dall'utente, conferma documentale sul [sito ufficiale](https://www.startromagna.it/infobus/) e sul [dettaglio Cesenatico](https://www.startromagna.it/infobus/cesenatico-istituzione-nuova-fermata-dal-15-settembre/); selettori testati con fixture ridotte in CI. Data di fine esplicita 05/06/2027, inizio e periodo scolastico nel testo: non trasformare in certezza di applicabilità giornaliera. Allegato PDF su dominio ufficiale. [Android ScaleGestureDetector](https://developer.android.com/reference/android/view/ScaleGestureDetector) per zoom nativo; [policy OSM](https://operations.osmfoundation.org/policies/tiles/) tile visibili su richiesta, attribuzione. Utente conferma riuso per il progetto; nessuna attività ulteriore richiesta al riguardo.

## RC.9 — ricerca mirata (16/12/2026)

- https://gtfs.org/documentation/schedule/reference/ — stop_times: ore dopo mezzanotte oltre 24:00:00 appartengono al giorno di servizio; non confondere cambio calendario richieste oggi/domani con orari 24+. Regola GTFS invariata.
- https://developer.android.com/reference/android/os/SystemClock — elapsedRealtime include il sonno del dispositivo; usato per l’età della verifica, con rimozione annotazioni sul thread UI. Lifecycle fisico ancora da verificare.
- https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers — ciclo installazione/attivazione e risposte offline; conservati cache shell versionata e API escluse.
- https://www.php.net/ e https://www.php.net/releases/?view=supported — advisory 21/10/2026: 8.4.27 corregge vulnerabilità critiche; usare ultima patch 8.4. Il PHP CLI qui è 8.4.24 senza DOM/cURL, usato solo per fixture e test isolati, non per hosting pubblico. Baseline utente riporta hosting 8.4.28, non riconfermato in questo ciclo.
- Nessun nuovo probe live Start Romagna: fonti e riuso già confermati dall’utente; non dedurre dati o autorizzazioni ulteriori.

## RC.10 — 16/12/2026, ricerca mirata
- GitHub https://docs.github.com/en/actions/reference/security/secure-use e https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/find-and-customize-actions: pin SHA completo e aggiornamenti revisionati. Commit verificati dalle release ufficiali: checkout v4.4.0, setup-java v4.7.1, setup-gradle v4.4.4, setup-php 2.40.0, setup-android v4.0.4, upload-artifact v4.6.2, setup-python v5.6.0; SHA esatti nel workflow. Conservate major attuali per ridurre regressioni. setup-java v4 deprecata: migrazione major da verificare separatamente dopo CI. Nessun accesso al repository utente o segreti.
- https://developer.android.com/reference/android/location/LocationManager: getCurrentLocation API 30 e cancellazione, fallback min 26; QA fisico aperto. https://developer.android.com/identity/data/autobackup: esplicitare cloud/device-transfer per target ≥31, mantenere backup manuale, verifica reale su device.
- https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/skipWaiting: forzare attivazione coinvolge client esistenti; mantenuto lifecycle conservativo e avviso, test multi-tab aperto.
- https://gtfs.org/documentation/schedule/reference/: giorno di servizio, ore 24+, riferimento noon minus 12h e DST; conversione planner e giorno precedente ancora da implementare/validare.
- Nessuna nuova discovery Start Romagna: fonti già confermate, evidenze e inventario preservati.


## RC.14 — verifica semantica dei capolinea

La specifica GTFS definisce `trip_headsign` come testo mostrato a bordo per identificare la destinazione del viaggio e raccomanda di usarlo per distinguere i trip della stessa route. `direction_id` è invece un indicatore binario della direzione e la specifica precisa che non va usato per il routing. Best practices GTFS descrive anche i casi di loop e l'uso di stop headsign quando la destinazione cambia durante il viaggio. Fonti: [GTFS Schedule Reference](https://gtfs.org/documentation/schedule/reference/) e [GTFS Best Practices](https://gtfs.org/documentation/schedule/best-practices/).

Decisione: dare precedenza a una destinazione/headsign fornita dalla fonte e riferita alla singola corsa. La derivazione dagli endpoint ordinati è un fallback prudente per il dataset Start Romagna quando la label non è presente; non è una garanzia per servizi circolari, rami, corse brevi o headsign che cambiano lungo il viaggio. Non mostrare la direzione se gli estremi sono uguali per ID o nome normalizzato. Confronto live su tutte le varianti resta gate aperto.
