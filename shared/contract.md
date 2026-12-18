# RC.15 — aggiornamento vigente

RC.15: fare-prices(fromZone,toZone) -> status, zones, products[type,category,name,validity,priceCents,url], fromZone/toZone/source; ride-history(date,basin[,ride]) -> date/rows oppure dettaglio verified/partial/segmentFrom/segmentTo/rows; sperimentali. Catalogo: coordinateSource opzionale. Planner serviceDay/dayOffset e walk estimate espliciti. Nessuna garanzia tariffaria futura né GPS stimato.

# Contratto alpha.7 (schemaVersion 1 invariato)

Contratti upstream completi nel master §4 e inventario API in docs. Il modello qui descrive i campi effettivamente esposti dall'alpha; non il modello futuro proposto nel master §5. UTF-8, ID stringa e scope bacino. `null` indica non noto. Android usa oggetti JSON nativi; alcuni campi opzionali assenti o stringhe vuote (tripId/vehicleId) nell'adapter Android: parità esatta da completare.

Stop: `basin`, `stopId`, `targetId|null`, `name`, `lat|null`, `lon|null`, `routes[]`. Join esatto per bacino+ID. Metromare station index/label locale con alias fisso, paline reali ricavate dal catalogo.

Arrival: `line`, `destination`, `scheduledTime|null`, `rawStatus`, `status`, `delayMinutes|null`, `predictedTime|null` (orario civile HH:mm, non GPS), `waitMinutes|null`, `tripId|null`, `vehicleId|null`. Stati: arriving, cancelled, no_info, estimate, on_time, early, delayed, unknown. No countdown inventato; wait osservato o derivato, età separata. Incoerenza orologio >5 min ⇒ stale; ambiguità giornata ⇒ niente attesa precisa. `sopp` o testo esplicito Soppressa determinano cancelled; evidenza semantica da legenda/FAQ, markup live ancora da verificare. Il delta di un HH:mm diverso dal programmato resta matematico; UI «Orario previsto» senza dedurre tolleranza della fonte. Stato testuale In Orario non implica attesa. La UI nasconde stato realtime/ETA immediatamente su errore, a 90 s o state=stale, mantenendo programmato esplicito; no countdown. Metromare mostra ~N min al rilevamento. Test di presentazione Java e JS su `fixtures/arrival-display.tsv`.

PHP API GET same-origin: catalog/arrivals/metro/trip/schedule/lines, P2 alerts/fare/journey/places/occupancy. Envelope `{schemaVersion:1,state,data,fetchedAt,sourceTime?,warnings?}`; error `{schemaVersion:1,state:unavailable,message}` HTTP non-200. Catalog data `{version,fetchedAt,stops}`; PHP stateless: `arrivals` accetta `stopId` e `targetId` facoltativo (dal catalogo, validato sintatticamente; se assente viene risolto dal catalogo); `trip` accetta `stopId` e `tripId` (dal dato arrivi, validati sintatticamente); nessun token locale e nessuna attestazione server dell’associazione tra ID. Uso personale con autenticazione hosting obbligatoria; schedule `{version,dataset}`; trip array ordinato `{stopId,name,sequence,scheduledArrival,scheduledDeparture,selected}`. Android restituisce oggetti simili per arrivi e array upstream ordinato per percorso. P2 journey conserva dataset raw JSON validato in modo preliminare; algoritmi autonomi con limite di ricerca. Non utilizzare payload P2 come contratto stabile finché non collaudato. Fixture HTML sintetica condivisa in `fixtures/arrivals.html`, regole di regressione in tests. No raw HTML esposto al browser.

HTTP 429 propaga `Retry-After` valido se presente; nessuna scrittura server. HTTP 403 upstream propagato. Calendario: data valida obbligatoria; ID di servizio senza calendario corrispondente non verificabile e non incluso nel risultato. ID vuoti mantengono compatibilità con fixture senza calendario.

Occupancy (P2): `{basin,line,stopName,stopId,vehicleId,level,observedAt,sourceTime}`. ID stringhe, `observedAt` epoch secondi ricavato da data civile Europe/Rome senza offset (date impossibili/ambigue scartate). `level` full/normal/unavailable/unknown. Envelope state ok/partial/empty; schema sconosciuto errore. `sourceTime` è la data del singolo record; `fetchedAt` non ne sostituisce la data. Età ricalcolata localmente durante la consultazione (<=90 s recente, <=300 s ultimo noto, oltre obsoleto, futuro non utilizzabile). Tutti i livelli sono riferiti alla rilevazione, non all'attuale capienza. Niente GPS/tripId/direzione; join palina solo esatto bacino+ID; ricerca veicolo non prova corrispondenza di corsa.

Planner alpha.6: eventi trip in minuti del giorno di servizio 0–2879, monotoni; diretti valutati prima dei cambi, deduplica per sequenza di tratta visibile (linea, palina in/out, partenza, arrivo). Limiti 180 minuti, 100 partenze, attesa 3–90 minuti, stesso stop per il cambio, 150000 candidati e 3000 risultati distinti, sei risultati ordinati. Gli orari >24:00 restano nel giorno di servizio; nessuna ricerca automatica sul giorno precedente.

Presentazione alpha.7: anteprime preferiti in memoria, no polling dashboard; grafico viaggio da differenze tra minuti di servizio, non posizione o previsione live. Destinazioni Metromare riportate senza deduzione della direzione.

### Alpha.8 — planner e presentazione
Filtro Pareto stretto su partenza, arrivo, cambi, prima di 6 risultati; parità mantenuta, finestra 180 min, 100 partenze solo per trasferimenti. Paline vicine: alternative selezionate esplicitamente dal catalogo, distanza approssimata in linea d’aria entro 300 m, fino a 8, nessun cambio pedonale. Nessuna modifica JSON/backend.

### Beta candidata — preferiti ed esplorazione
Proprietà locali facoltative `favoriteLine`/`favoriteDestination` (stringhe); confronto NFC, trim, case insensitive esatto, nessuna normalizzazione di accenti o substring; vuoto significa tutte. Non fanno parte del contratto upstream. Una coppia per fermata preferita; anteprima e tabellone esplicitamente filtrato, sempre possibile consultare tutti gli arrivi. Esplora linee usa `routes[]` del catalogo; non implica ordine, orari o direzione.

## RC.3 — Open Data e archivio (P2)
- `action=official&basin=<bacino>&family=<stops|lines|localities|retailers|zones|matrix>`: `data={rows:[...],rejected:n}`. Campi normalizzati per famiglia: `title`, `detail`, eventuali `id`, `zone`, `address` (Web rivendite), `origin`, `destination`, `zones` (matrice, intero positivo). ID conservati come stringhe, incl. zeri iniziali. Rifiuto schema sconosciuto o tutte le righe non valide. Matrice generale, bacino non usato per filtrarla. Schemi JSON eccetto FERMATE ancora ipotesi da validare.
- `action=archive&basin=<bacino>`: `data=[{title,url}]`, massimo 100 link a singoli avvisi InfoBus con URL HTTPS ufficiale; elenco generale non filtrato. Non rappresenta elenco di avvisi attivi certificati. In caso di struttura non riconosciuta 502 e link ufficiale sempre accessibile.
- `action=stop-zone&basin=<bacino>&stopId=<id>`: `data={zone:string|null,name:string|null}` dal dataset fare-zones; nessun prezzo e nessuna deduzione su paline mancanti.
- PHP e Android: nessun nuovo segreto/config obbligatoria; stesso opt-in sperimentale; chiamate solo su richiesta, nessun accesso BusOne, niente cache PHP persistente.

### RC.4
Nessun nuovo contratto API trasporto. Shape programmata [lat,lon] validata per Web Mercator, massimo 20.000 punti, overlay OSM senza associazioni a veicoli. Errori Open Data HTTP distinti da lista vuota; link ufficiale Rivendite.


## RC.6: servizi e rivendite

PHP `service-notices`: array {title,url,publishedAt}; Java adatta direttamente RSS, stesso significato. Data pubblicazione non validità. `service-rides`: {date,updatedAt,unverified,rows:[{id,line,from,to,start,end,partial,segmentFrom,segmentTo}]}; dettaglio {verified,rows:[{order,name,code,time,affected}]}. Android usa JSON sorgente con stessi controlli. Empty solo dopo disponibilità e identità confermate; errore non equivale a nessuna corsa. Hash di servizio non è trip_id realtime. Giorno civile Europe/Rome, solo today/tomorrow; orari intera corsa non orari transito. Segnalare fermata interessata soltanto se tratto verificato. Catalogo rivendite `schemaVersion:1, complete:false, observedAt, source, searches, rows` (nome, indirizzo, lat/lon, seasonal, closed, hours, subscription, ferry); sample limitato e datato, niente deduzione «aperto ora». Coordinate GPS calcolate localmente. Mappe marker non collegano i punti con percorsi inventati.


## RC.7 — Rivendite e correlazione rischio

POST `api.php?action=retailers` JSON `{lat,lon,radius}` (raggio 300,500,1000,2000,5000), flag sperimentale; risposta `data={rows:[{name,lat,lon,address,hours,closed,subscription,seasonal,ferry,distance}],outside,receivedAt}`. Distanza in metri; testo semplice, nessun HTML esterno; elenco riferito al centro/raggio richiesto, non esaustivo. Nessuna persistenza, GET su questo action rifiutata. Android adattatore diretto. I vecchi asset rivendite non fanno più parte del contratto. `service-rides` dettaglio espone `partial` opzionale; mismatch con lista impedisce associazione positiva. Correlazione planner con estremi della corsa e sequenza di paline, arrivo con linea, codice, orario programmato e destinazione; nessuna garanzia di identità tra trip ID diversi. Stato parziale o errore non equivale a nessuna segnalazione.

### RC.9 — correlazione temporale
Il giorno oggi/domani è fissato al momento della lista in Europe/Rome; se cambia durante il lookup, il risultato è non disponibile. Il dettaglio non contiene data upstream; la guardia è un controllo del contesto, non un’identificazione certa. Tratto parziale esplicitamente discordante tra lista e dettaglio: non verificato e nessuna attribuzione puntuale. Destinazione vuota non corrisponde. Nessuna correlazione automatica su orari planner provenienti da cache offline. Annotazioni planner temporanee, 60 s, senza nuove richieste periodiche.

## RC.10 — backup e parser

Backup UTF-8 JSON `{format:"romagna-live-favorites",schemaVersion:1,favorites:[...]}`; max 1 MiB e 500 righe, campi ammessi basin, name, stopId, targetId (null ammesso), routes, lat/lon opzionali validi, alias, favoriteLine, favoriteDestination. Per Metromare `station` è nome canonico (non indice Java), basin rimini; Android converte localmente l'indice. Validare ID e lunghezze, non accettare schema ignoto; coordinate invalide diventano null. Merge per bacino e identità fermata/stazione, conserva preferiti esistenti e ordine, conferma prima del salvataggio, nessuna richiesta upstream. Fixture `favorites-v1.json`. Il file può contenere luoghi abituali, nessun cloud implicito.

Arrivi Java: `ArrivalHtml` + `HtmlTree` pure Java, decoder entità Android nativo in produzione. Identificativi opzionali mancanti null, warning parziale/clock allineati PHP; fixture comune confrontata in CI. Parser capienza e InfoBus usano lo stesso tokenizer ma la parità completa degli adapter resta aperta. Route pubblica `places` rimossa; adattatore e inventario conservati.

## RC.13 — direzione/capolinea e presentazione

Nessuna modifica allo schema API `schemaVersion:1`. `Arrival.destination` è il capolinea della corsa live secondo FAQ Infobus; UI «Verso …» solo se valorizzato. `schedule.dataset.variants[].stops` è ordinato: la prima fermata è l'origine e l'ultima il terminale della variante. Label «Verso {terminal}», con «da {origin}» se più varianti condividono il terminale; fallback alla label sorgente o «Direzione non disponibile» se endpoints assenti, uguali o non distinguibili. Il planner può mostrare il terminale dell'esatto trip programmato nel dettaglio della tratta. Non assegnare una direzione statica a linea/palina e non mostrare capolinea nei badge generici delle fermate. Campi Open Data direzionali nulli non sono usati.

La UI Web/Android condivide terminologia e semantica ma conserva componenti nativi. Mobile First: contenuto/azione essenziali nel primo viewport ove possibile; scroll consentito per liste e risultati estesi, nessun overflow orizzontale o compressione di font/touch target.

## RC.16 — precisazioni

`Arrival.destination` è stringa vuota quando non disponibile; non esclude un arrivo altrimenti valido. Non inventare direzione; UI segnala indisponibilità nel dettaglio, badge Verso solo con valore. Android/PWA planner usano gli estremi dell’esatto trip e omettono direzione se ID o nome coincidono. In caso di errore di refresh conservare l’ultimo snapshot in memoria come non aggiornato, mai attese live. Scritture preferiti con conferma dell’esito e feedback, nessun cambio formato.
