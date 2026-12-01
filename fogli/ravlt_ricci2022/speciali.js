// Indici del Box 1 (Ricci et al., 2022), calcolati dai punteggi grezzi.
// A1 e A5 vengono dalle prove: servono tutte le cinque prove.
const indice = (id, da, calcola) => { scheda.misure.find((m) => m.id === id).derivata = { da, calcola }; };
const div = (a, b) => (b > 0 ? a / b : NaN);
indice('lot', ['tot', 'tot#a1'], (tot, a1) => tot - a1 * 5);
indice('pi', ['b', 'tot#a1'], (b, a1) => div(b, a1) * 100);
indice('ri', ['ab', 'tot#a5'], (ab, a5) => div(ab, a5) * 100);
