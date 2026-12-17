# Romagna Live — Design System UX/UI (RC.13)

Direzione approvata: **B — restyling moderno ed equilibrato**. Il progetto conserva il brand esistente e rende coerenti Web/PWA e Android senza imporre componenti identici alle due piattaforme.

## 1. Principi

- Professionale, semplice, piacevole e immediato.
- Mobile First; progettare prima il compito più frequente, non la quantità di dati che si può mostrare.
- Un obiettivo primario visibile per schermata; comandi secondari progressivamente rivelati.
- Scroll verticale solo quando il contenuto è realmente esteso. Non comprimere font, target touch o spazi necessari alla leggibilità per raggiungere uno scroll zero artificiale.
- Nessuno scroll orizzontale, nessuna card o margine che costringa a scorrere per raggiungere una CTA evitabilmente nascosta.
- Stessa terminologia, semantica, gerarchia e feedback su Android e Web; componenti nativi dove migliorano usabilità/accessibilità.
- Dati e stati reali sempre distinguibili da cache, orari programmati e indisponibilità.

## 2. Token cromatici

| Token | Light | Dark | Uso |
|---|---|---|---|
| `--sidebar` | `#172F40` | `#172F40` | Sidebar desktop e brand |
| `--ink` | `#173244` | `#F1F6F8` | Testo principale |
| `--muted` | `#667B8B` | `#B1C2CE` | Testo secondario |
| `--accent` | `#087F79` | `#70D1C4` | Azioni primarie, direzione, focus |
| `--accent-soft` | `#E5F2F0` | `#213F43` | Selezioni e superfici attenuate |
| `--bg` | `#F3F6F9` | `#101B28` | Fondo applicazione |
| `--panel` | `#FFFFFF` | `#1B2B3A` | Card e superfici |
| `--line` | `#DCE5EB` | `#344957` | Bordi e separatori |
| `--badge` | `#E7EFF3` | `#2A414F` | Badge linea e dati sintetici |

I colori sono riferimenti di prodotto, non attestazioni automatiche di conformità WCAG. Verificare contrasto per testo normale, testo piccolo, badge, stati e controlli in entrambi i temi.

## 3. Tipografia, spazi e forme

- Font di sistema: Roboto/Android e system-ui/Web; nessun font remoto.
- Titolo pagina: 25–32 px in base al contesto; testo corpo 14–16 px; secondario non sotto 12 px salvo metadati indispensabili.
- Numeri di attesa, orari e conteggi con cifre tabulari dove disponibile.
- Scala spaziatura multipli di 4 px/dp; card con padding 12–16; separazione tra sezioni 12–20.
- Raggi coerenti: controlli 10–12, card 12–14. Ombre leggere o assenti; bordi sottili.
- Tap target obiettivo 48 dp Android e 44 CSS px Web. Non ridurre i controlli per adattare un layout.

## 4. Gerarchia dei controlli

1. Primario: una sola CTA dominante per il compito principale (es. Cerca collegamenti, Aggiorna, Esporta backup quando è l'azione richiesta).
2. Secondario: azioni utili ma non necessarie a ogni consultazione.
3. Terziario: link, dettagli e azioni contestuali, senza competere con la CTA.
4. Per operazioni distruttive o importazioni che modificano dati, chiedere conferma; fornire esito e possibilità di recupero.
5. Ogni azione deve avere stato di caricamento, successo, errore o indisponibilità comprensibile; evitare messaggi tecnici non utili.

## 5. Layout e responsive

| Viewport | Comportamento |
|---|---|
| 320–559 px | Header compatto, bottom navigation, contenuti a colonna, controlli compatti, nessun overflow orizzontale |
| 560–699 px | Più spazio per card e griglie, bottom navigation |
| 700–999 px | Navigazione orizzontale, contenuti più larghi, griglie multi-colonna |
| ≥1000 px | Sidebar navy persistente, workspace ampio, griglie adattive e preview laterali quando utili |

Viewport di audit: 320×640, 360×800, 390×844, 430×932, 768×1024, 1024×768 e 1440×900. Considerare altezza ridotta, tastiera aperta, safe-area, zoom 200% e font scaling. La navigazione inferiore non deve coprire contenuti.

## 6. Obiettivi per schermata

- **Preferiti:** recenti collassabili; card compatte; arrivi principali subito leggibili; filtri e gestione non dominano la vista.
- **Esplora:** bacino, ricerca e posizione su richiesta visibili; risultati leggibili, codice e linee secondari; la lista lunga può scorrere.
- **Dettaglio fermata:** nome/codice, aggiornamento, prossimi arrivi e direzione live se nota; comandi secondari in «Altre informazioni».
- **Pianifica:** partenza/destinazione, inversione, data/ora, criterio e CTA nel primo viewport ove possibile. Suggerimenti di paline vicine non devono spingere via il modulo; possono aprirsi in disclosure/overlay.
- **Metromare:** timeline completa su desktop/tablet; selettore stazione su telefono; una volta scelta la stazione, direzioni e primo arrivo in evidenza.
- **Altro:** griglia compatta a due colonne su smartphone quando la larghezza lo consente; descrizioni brevi.
- **Impostazioni:** backup esporta/importa affiancati; tema come selettore visuale; offline e gestione dati in una sezione; niente input file nativo esposto come controllo primario.

## 7. Direzione della linea e capolinea

Il capolinea va mostrato soltanto quando chiarisce quale autobus prendere:

- Arrivo live: il campo `destination` di Infobus è il capolinea della corsa; UI «Verso [destinazione]» se valorizzato. Se vuoto, non aggiungere una riga di placeholder.
- Orari/varianti: ricavare origine e terminale da prima/ultima fermata della sequenza ufficiale ordinata. Mostrare «Verso [terminale]»; se più varianti hanno lo stesso terminale, aggiungere «da [origine]».
- Circolari, endpoints assenti o ambigui: mantenere la label sorgente o non mostrare una direzione presunta.
- Planner: mostrare il terminale del singolo trip nella sezione di dettaglio della tratta, non confonderlo con la fermata di discesa scelta dall'utente.
- Non mostrare capolinea nei badge generici delle fermate: la stessa linea può avere più direzioni.
- Non usare campi Open Data nulli `NOMEASCENDENTE/NOMEDISCENDENTE`.

## 8. Gate UX di accettazione

Una schermata non è completa solo perché la funzione è operativa. Per ogni vista registrare:

- Screenshot reale prima/dopo su smartphone e desktop.
- Primo viewport: titolo, informazione principale e CTA; cosa resta sotto la piega e perché.
- Necessità di scroll verticale e causa; nessun overflow orizzontale.
- Interazione con tastiera, focus, lettore schermo, font ingranditi, zoom e tema chiaro/scuro.
- Stati caricamento, dati vuoti, offline, errore, dati obsoleti e direzione non disponibile.
- Nessuna regressione funzionale, semantica o di navigazione.

Se il browser o dispositivo di test non è disponibile, registrare il gate come aperto: il codice CSS/markup non costituisce prova visiva.
