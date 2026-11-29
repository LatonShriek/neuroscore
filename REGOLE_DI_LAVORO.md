# NeuroScore — regole di lavoro
Leggere a inizio sessione, aggiornare a fine passo.

## Contesto
Uso clinico: un errore di calcolo è un errore clinico. Interfaccia e commenti in italiano.
Deve aprirsi con un doppio clic su `index.html`, senza installazioni: **script classici, niente moduli ES**.

## Regole
1. Ogni numero normativo viene dalla tabella della fonte. Niente invenzioni, niente correzioni silenziose.
2. Le tabelle hanno priorità sulle formule.
3. Cella vuota, dato mancante, fuori fascia o righe sovrapposte -> N/D.
4. Si modificano i fogli, non i file generati in `norme/`.
5. Nessun valore clinico in `js/`.
6. Un passo = un commit leggibile, app funzionante e `node tests/run.js` senza errori.
7. Provare che i test vedono le modifiche: alterare un valore, vedere il test fallire, ripristinare.
8. Dopo ogni modifica, aprire la pagina in un browser vero (file://).
9. Verificare lo stato reale del repository prima di lavorare.
10. Nessun dato di pazienti nei file; nessun invio a servizi esterni.
11. Uno stato diventa "verificato" solo con l'approvazione di Rodrigo.
12. Pubblicare, o sostituire ciò che è online, solo su richiesta di Rodrigo.
13. Spiegare in italiano, in modo semplice, breve e in passi ordinati.
14. Ogni valore sospetto di una fonte si usa come stampato e si segnala.
15. I commit sono a nome di Rodrigo (identità GitHub LatonShriek), senza righe di coautore o di sessione.

## Piano
- [x] 1. Contenitori e struttura, con test fittizio
- [x] 1b. Funzioni di base della vecchia scheda: NE nel referto, report automatico, Cancella tutto, contatore, ricerca e filtri, formato degli output, derivate dai corretti, soglie da formula
- [x] 1c. Punteggi per singola prova (pulsanti, menu, pesi, regole di arresto), totali, azzera test
- [x] 2. Struttura approvata (i modelli di output restano provvisori)
- [ ] 3. Primo test reale (pilota), poi un secondo più complesso
- [ ] 4. Altri test, a piccoli lotti
- [ ] 5. Rimozione del test fittizio, controllo sul PC di lavoro, pubblicazione

## Convenzioni PROVVISORIE (da confermare)
- Età: anni compiuti. Estremi delle fasce di età e scolarità inclusi.
- Arrotondamento: metà lontano da zero, ai decimali dichiarati per misura, prima delle conversioni.
- Scolarità non intera che cade tra due fasce: N/D.

## Stato attuale (29/11/2026)
- `main`: nuovo contenitore con il TMT (Siciliano 2018, **non verificato**) e il test fittizio. **Non pronto per l'uso clinico.**
- `vecchia-app`: copia della vecchia app (ultimo commit del 26/05/2026). Punteggi da ricontrollare a mano.
- `rifattorizzazione`: ramo di passaggio, superato da `main`.
- Le ricostruzioni di ottobre 2026 non sono in questi rami: i test si reinseriscono dalle fonti.
- Pagine dei singoli test: esaminate per campi e comandi, e alcune nel codice; ogni test va ricontrollato quando lo si inserisce.
- Non riprodotti: tavole normative a schermo, stimoli e istruzioni delle vecchie pagine.
- Da provare: incollaggio di elenco e tabella nel programma dei referti; uso sul PC di lavoro.
- Non controllato: cosa mostra GitHub Pages.
- Ordine: contenitore funzionante, poi test, poi grafica.

## Prossimo passo
Prova del contenitore e verifica del TMT da parte di Rodrigo (casi calcolati a mano, decimali, asterischi, etichette).
