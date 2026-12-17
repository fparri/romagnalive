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
