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
