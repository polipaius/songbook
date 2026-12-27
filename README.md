# Songbook

Le mie canzoni: testo, accordi, scorrimento automatico, scalette. https://polipaius.github.io/songbook/

Una pagina sola, `index.html`. Ogni push su `main` pubblica da solo (`.github/workflows/pages.yml`); la cache dura circa 10 minuti.

## Accordi

- Nell'editor stanno su una riga loro, sopra le parole. Tocchi una parola e poi un accordo in alto: si mette lì; di nuovo lo stesso = si toglie. Si possono anche scrivere a mano, allineati con gli spazi. Sigle inglesi: `Am`, `F#m7`, `C/E`.
- Si salvano in ChordPro (`[Am]parola`): `inRighe()` li mette sopra per l'editor, `inChordPro()` li riporta com'erano. Una riga non toccata resta identica.
- iPhone: due spazi diventano «. », la riga degli accordi lo corregge da sola; con la tastiera aperta l'editor segue la parte visibile (`adattaEditor`).

## Archivio

- «Archivia» nella pagina della canzone: esce dall'elenco e da «Aggiungi canzoni», non si cancella niente. In fondo all'elenco c'è «Archivio» (`#/archivio`), con «Ripristina» su ogni canzone.
- La ricerca trova anche le archiviate, in fondo. Nelle scalette che la usano già resta al suo posto, con scritto «archiviata».
- È il campo `archiviata` della canzone, uguale su tutti i dispositivi collegati.

## Dove stanno le canzoni

- **Dispositivo collegato:** nell'archivio online di App Studio (repo privata `Polipaius/handpan`, sezione «Canzoni del Songbook» del README), uguale su tutti i dispositivi. Senza rete si scrive lo stesso, parte tutto appena torna.
- **Dispositivo non collegato:** legge `data.json` e le modifiche restano lì. Al primo collegamento salgono; se la stessa canzone è cambiata anche online, diventa «(altra versione)».
- **Collegare:** da un dispositivo già collegato «Collega un altro» dà un codice (15 minuti, una volta sola), sull'altro «Collega» e si scrive. Il primo Mac: `scripts/canzoni.sh collega` in `Polipaius/handpan`.
- **Modificare una canzone da Claude:** `scripts/canzoni.sh leggi` e poi `manda`, MAI alzando `dataVersion` di `data.json`: sui dispositivi non collegati cancellerebbe le modifiche fatte lì.

## Prove

`node --test test/*.mjs` (prende le funzioni dalla pagina). In locale: `python3 -m http.server 9000` qui e App Studio su `localhost:8788` (vedi il suo README).
