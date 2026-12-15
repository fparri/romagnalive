# Romagna Live — 0.1.0-alpha.1

Progetto indipendente personale Android nativo + PWA PHP, No Libs runtime. Non è Start Romagna ufficiale. Sorgente alpha: non è una release stabile né collaudata su smartphone/hosting. Conserva `master_prompt.md` e `docs/api-inventory.md` per riprendere in qualsiasi chat/LLM.

## Android — build su GitHub Actions

Non serve installare Java, Gradle o Android SDK sul tuo PC. Crea un repository privato su GitHub, carica il contenuto dello ZIP full alla radice (inclusa `.github/workflows/build.yml`, non dentro una cartella aggiuntiva). Se l'interfaccia web non carica directory nascoste, crea il file workflow con **Add file → Create new file** e incolla il contenuto del file incluso. Nel repository vai in **Actions → Build Romagna Live → Run workflow → main**. Il workflow parte anche su push main/tag v* e PR; esegue lint/test PHP/JS, installa SDK 35, compila debug/release, verifica firma debug e produce ZIP web/checksum. Dopo un run riuscito apri il run e scarica artifact `romagna-live-0.1.0-alpha.1` dalla sezione Artifacts. Estrai l'APK debug e installalo autorizzando il sideload sul telefono. Non è ancora stato eseguito alcun run GitHub in questa sessione.

Versione: applicationId `it.romagnalive.app`, minSdk 26, targetSdk 34, compileSdk 35, AGP 8.7.3, Gradle 8.9, JDK 17, versionCode 1. Debug firmato con chiave del runner, non garantita uguale tra build: upgrade può richiedere disinstallazione e perdere preferiti. Per firma personale stabile, usa un keystore controllato dall'utente e inserisci i repository Actions secrets `ANDROID_KEYSTORE_BASE64` (file keystore in Base64), `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Mai inserire questi valori nel codice o commit. La firma release è opzionale e gira solo su main/tag non PR. Verifica il certificato e SHA256; conserva backup sicuro della chiave. Non viene creata una chiave release automaticamente. Il workflow non pubblica su Play Store o GitHub Releases. Per build locale, con SDK/JDK/Gradle installati: `cd android`, `gradle assembleDebug assembleRelease lintDebug`. Nessun wrapper incluso: CI installa Gradle; non confondere sorgente con APK.

## Web/PWA

Estrarre `romagna-live-0.1.0-alpha.1-web-deploy.zip` nella cartella hosting; seguire `install.md`. PHP 8.4, DOM, cURL, lock e directory privata. La configurazione è volutamente disabilitata fino a protezione HTTPS/auth e verifica delle condizioni d'uso. Non è necessario alcun backend per l'APK. P2 disattivato per default in entrambe le versioni. Il progetto non include dati reali dell'operatore da ridistribuire.

## Verifiche e limiti

`php tests/run.php`, `node tests/run.js`, lint PHP e `node --check` per JS. `tests/browser.py` (Playwright/Chromium opzionali solo per QA) usa fixture, non traffico live. `docs/tests.md` descrive prove, limiti e matrice. Test live autorizzato sul proprio hosting/dispositivo prima di uso regolare. Gli endpoint empirici possono cambiare; non usare l'app come unica fonte di informazioni essenziali. Il master conserva tutte le API, incluse quelle non attive. Nessun provider alternativo attivo, nessuna licenza del codice dichiarata senza decisione esplicita.

## Evidenza P2 aggiuntiva (15/12/2026)

Probe utente nei tre bacini: 21/21 controlli riusciti; vedere `docs/evidence/p2-*-20261215.json`, master §12 e `docs/tests.md`. Due schede `.news_list` rilevate per Cesena linea 1; campi e validità non ancora collaudati. Avvisi bacino tutti vuoti. Non costituisce collaudo applicativo; build GitHub, PWA e test funzionali P2 restano aperti. Il pacchetto full con suffisso `p2-all-basins-evidence` aggiorna solo documentazione/evidenze; versione software invariata.
