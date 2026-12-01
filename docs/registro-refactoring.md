# Registro del refactoring
Documento vivo: cosa si fa, perché, cosa è andato storto, quale regola ne deriva.
Segue il modello di buone pratiche usato per TracciaN.

## Scelte
| Scelta | Motivo |
|---|---|
| Contenitore nuovo invece di spostare il vecchio codice | Il vecchio codice contiene norme errate o non verificate |
| Script classici, niente moduli ES | L'app deve aprirsi da `file://` |
| Norme in fogli CSV, file `.js` generati | Fogli controllabili; un test automatico segnala se divergono |
| Totale con prove mancanti = N/D | Una prova non compilata non vale zero |
| Vecchia app in un ramo separato | Resta recuperabile |

Differenza rispetto al modello: non c'è una baseline dei risultati vecchi, perché non sono un riferimento affidabile.

## Passi (29/11/2026)
1. Contenitore: motore, scheda, output provvisori, fogli, convertitore, test.
2. Funzioni della vecchia scheda: NE, report, Cancella tutto, ricerca, filtri, derivate, soglie da formula.
3. `main` sostituito con il contenitore, dopo aver creato `vecchia-app`.
4. Singole prove, totali, azzera test. Controlli: 32 superati; togliendo la regola sulle prove
   incomplete ne falliscono 3; prova in Chromium con dati fittizi senza errori JavaScript.
5. TMT inserito dai fogli, come primo test reale, non verificato.

## Passi (30/11/2026)
1. Motore: gli indici possono usare una singola prova (`misura#prova`), solo con tutte le prove valide; un dato di partenza non valido blocca l'indice (prima un grezzo fuori intervallo poteva entrare in una derivata).
2. Inseriti MoCA, Stroop, FCSRT-16, RAVLT. Controlli: 132 superati; alterando un valore per test, almeno un controllo fallisce.
3. Stroop: nelle griglie con scolarità la differenza tra due righe è costante entro 0,01 su tutte le età.
4. Seconda lettura con OCR solo parziale (immagini a bassa risoluzione): non sostituisce il controllo di Rodrigo.

5. Ricerca delle fonti originali: trovata la correzione 2026 alla tabella 5 del MoCA (valori già giusti);
   aggiunti massimi e limiti del campione MoCA; sospesi gli ES di E2/E3 dello Stroop; inserite le Matrici
   (solo punti stampati). Controlli: 148 superati.
   01/12: dalla RAVLT rimosse 9 voci non usate (vedi anomalie). Controlli: 139 superati.

## Cosa è andato storto
| Fatto | Regola |
|---|---|
| "Carica su GitHub" inteso prima come zip, poi come ramo separato | Dire subito dove finirà il lavoro (quale ramo, cosa si vede nella pagina principale) e chiedere se non è chiaro |
| Uno script di modifica si è fermato a metà | Ripristinare i file toccati e rieseguire per intero |

Regola aggiunta: prima di dichiarare pronto un test, cercare correzioni pubblicate all'articolo.

## Checklist per ogni passo
- [ ] Stato reale del repository verificato.
- [ ] `node tests/run.js` prima e dopo.
- [ ] Valore o regola alterati di proposito: un test fallisce; ripristino verificato.
- [ ] Pagina aperta in un browser vero.
- [ ] Commit leggibile; copia riscaricata e confrontata.
- [ ] Regole di lavoro e questo registro aggiornati.
