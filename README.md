# NeuroScore
Aprire `index.html`. Pagina di un solo test: clic sul suo nome.
**In costruzione: MoCA, TMT, Stroop, FCSRT-16, RAVLT e Matrici attentive non verificati, più un test fittizio. Non usare in clinica.**

| Cartella | Contenuto |
|---|---|
| `js/core/` | motore di calcolo |
| `js/ui/` | scheda, due modelli di output (`output.js`), appunti |
| `fogli/<test>/` | fogli di ogni test (fonte modificabile); `_modello/` è quello vuoto |
| `norme/` | file generati dai fogli |
| `tools/` | convertitore fogli -> norme |
| `tests/` | controlli (richiedono Node, non serve per usare l'app) |
| `docs/` | come compilare i fogli, registro del refactoring |

Nuovo test: copiare `fogli/_modello`, compilare, `node tools/converti.js`,
aggiungere la riga in `index.html`, `node tests/run.js`.

Documenti: [regole, piano e stato](REGOLE_DI_LAVORO.md) · [compilare i fogli](docs/fogli.md) ·
[registro del refactoring](docs/registro-refactoring.md) · [anomalie delle fonti](docs/anomalie.md)

La vecchia app è nel ramo `vecchia-app`.
