# Stato corrente — RC.16 · 18 dicembre 2026

Candidata sorgente `0.1.0-beta.1-rc.16`, versionCode 24, derivata dal FULL RC.15 (versionCode 23), preservato. Nessuna promozione a beta approvata/stabile e nessun APK prodotto in locale. Contratti API schemaVersion 1, package Android e formati locali invariati; no nuove dipendenze runtime né endpoint inventati.

## Consolidamento realizzato

- Arrivi PHP/Java: destinazione facoltativa (stringa vuota); una corsa altrimenti valida non è più scartata. Nessuna destinazione dedotta. Nel dettaglio è esplicitata l'indisponibilità e l'ID mezzo quando presente; schema lineare cronologico, non posizione GPS. Nessuna modifica alla correlazione fra capienza e corsa.
- Planner Android: direzione dell'esatto trip solo con estremi distinti per ID e nome, come PWA. Calendario senza ID mantiene il contratto empirico preesistente; test negativi per ID sconosciuto e rimozione. Nessuna promozione del cammino stimato o risoluzione DST.
- HTTP PHP/Java: controllo MIME per famiglia endpoint HTML/JSON/XML/CSV, con eccezioni testate e parser ancora obbligatorio. Compatibilità degli header reali da verificare sui servizi autorizzati. GTFS supplementare: location_type vuoto/assente vale 0, nessuna nuova palina.
- Preferiti: scritture esplicite prima dell'aggiornamento dello stato, feedback errore, modifica/copia/ordine con nuovi oggetti, rifiuto duplicato; importazione con stessa regola. Snapshot in memoria non cancellato per errore, marcato non aggiornato; attesa non riproposta come live. Collaudo storage pieno/negato e persistenza reale aperto.
- PWA: script capienza caricato su richiesta, ancora presente nel precache SW per offline; SRI e versione invariati come meccanismo. Header protezione app.html su Apache con mod_headers; hosting non Apache deve replicarli. Nessun nuovo tracker, account, servizio residente.
- CI: nuovi test RC16, firma release condizionata al certificato atteso, packaging con allowlist esatta. Stessa toolchain e gate esistenti. No Libs rispettato.

## Stato delle verifiche

Vedi `docs/tests.md` per risultati eseguiti e limiti. PHP DOM/cURL assenti; Gradle/SDK assenti; browser fixture bloccato dalla policy dell'ambiente; nessun dispositivo/hosting/Start Romagna live verificato. Il controllo locale usa JDK 21 con target 17 e PHP 8.4.24 (non versione minima di sicurezza per produzione). Nessuna dichiarazione di parità completa.

## Priorità residue

Rifattorizzazione estesa di MainActivity/app.js, caricamento progressivo di planner/mappe e budget 100 KiB rimangono aperti: prima stabilire build/lint e browser QA verdi; misurare cold start e chiamate; non introdurre riscritture non verificabili. Tutti i gate in `docs/beta-gates.md`, le decisioni funzionali in `shared/contract.md`, le piste e gli endpoint in inventario/ricerca. Storico RC.15 e precedenti conservato in `docs/history.md` e changelog.
