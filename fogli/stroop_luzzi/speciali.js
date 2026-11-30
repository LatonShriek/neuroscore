// Differenze calcolate dai punteggi grezzi, poi corrette con la propria griglia.
scheda.misure.find((m) => m.id === 't4t3').derivata = { da: ['t3', 't4'], calcola: (x, y) => y - x };
scheda.misure.find((m) => m.id === 'e4e3').derivata = { da: ['e3', 'e4'], calcola: (x, y) => y - x };
scheda.misure.find((m) => m.id === 't4t2').derivata = { da: ['t2', 't4'], calcola: (x, y) => y - x };
scheda.misure.find((m) => m.id === 'e4e2').derivata = { da: ['e2', 'e4'], calcola: (x, y) => y - x };
scheda.misure.find((m) => m.id === 't3t1').derivata = { da: ['t1', 't3'], calcola: (x, y) => y - x };
