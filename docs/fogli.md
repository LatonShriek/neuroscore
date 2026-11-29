# Come compilare i fogli
CSV con separatore `;` e virgola decimale. Da Excel salvare come **CSV UTF-8**.

| Foglio | Colonne principali | Serve |
|---|---|---|
| `test.csv` | id, nome, dominio, fonte, stato | sempre |
| `misure.csv` | id, nome, trasformazione, decimali, min, max, richiede, verso | sempre |
| `correzioni.csv` | misura, fascia, correzione | trasformazione `additiva` |
| `statistiche.csv` | misura, fascia, media, ds | trasformazione `z` |
| `conversioni.csv` | misura, tipo, fascia, operatori e limiti, risultato, interpretazione, livello | cut-off, z, ponderati, centili, equivalenti |
| `casi_prova.csv` | dati fittizi e risultato atteso, calcolato a mano | sempre |
| `speciali.js` | formule e misure derivate | solo se serve |

- **trasformazione**: `nessuna` (conversione diretta del grezzo), `additiva`, `formula`, `z`.
- **decimali**: numero oppure `nessuno`.
- **richiede**: dati anagrafici obbligatori, es. `eta,scol,sesso`.
- **verso** (solo z): `1`, oppure `-1` se un grezzo alto è peggiore.
- **fascia**: `sesso;eta_min;eta_max;scol_min;scol_max`. `*` = vale per tutti. Vuoto = errore.
- **operatori**: `<  <=  >  >=  uguale`, come stampati. Es. `>=;10;<;15`.
- **correzione, media, ds** vuote = cella non disponibile -> N/D.
- **tipo**: nome dell'esito (ES, cut-off, z, PP, centile). Una misura può averne più di uno.
- **livello** (colore): `norma`, `limite`, `alterato`, oppure vuoto.
- Le misure derivate partono dai grezzi; con `usa: 'corretto'` in `speciali.js` dai corretti.
- Una soglia calcolata si scrive in `speciali.js` sostituendo `val1` o `val2` con una funzione dei dati anagrafici.
- In `test.csv`, `autori` è il testo breve usato nei referti.
- I test automatici cercano le sovrapposizioni, ma non i buchi: per quelli l'app dà N/D.
  Le soglie da formula non rientrano nel controllo automatico.
