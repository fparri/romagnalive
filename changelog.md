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
