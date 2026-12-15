# Installazione web/PWA — 0.1.0-beta.1-rc.3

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
