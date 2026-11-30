// Indici del Box 1 (Ricci et al., 2022), calcolati dai punteggi grezzi.
// A1 e A5 vengono dalle prove: servono tutte le cinque prove.
const indice = (id, da, calcola) => { scheda.misure.find((m) => m.id === id).derivata = { da, calcola }; };
const div = (a, b) => (b > 0 ? a / b : NaN);
const rapporto = (hits, fp) => hits / 15 - fp / 30;
indice('lot', ['tot', 'tot#a1'], (tot, a1) => tot - a1 * 5);
indice('pi', ['b', 'tot#a1'], (b, a1) => div(b, a1) * 100);
indice('ri', ['ab', 'tot#a5'], (ab, a5) => div(ab, a5) * 100);
indice('mei15', ['dr15', 'tot', 'h15', 'fp15'], (dr, tot, h, fp) => div(dr / 15, tot / 75) + rapporto(h, fp));
// Il Box 1 non scrive "1 settimana" accanto al richiamo: assunto il richiamo a 1 settimana.
indice('mei1w', ['dr1w', 'tot', 'h1w', 'fp1w'], (dr, tot, h, fp) => div(dr / 15, tot / 75) + rapporto(h, fp));
indice('hfp15', ['h15', 'fp15'], rapporto);
indice('hfp1w', ['h1w', 'fp1w'], rapporto);
indice('alfr', ['dr15', 'dr1w'], (a, b) => div(a - b, a) * 100);
indice('alfh', ['h15', 'fp15', 'h1w', 'fp1w'], (h, f, h7, f7) => (rapporto(h, f) - rapporto(h7, f7)) * 100);
