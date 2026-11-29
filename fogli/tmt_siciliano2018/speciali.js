// Punteggi derivati, calcolati dai tempi grezzi.
scheda.misure.find((m) => m.id === 'bma').derivata = { da: ['a', 'b'], calcola: (a, b) => b - a };
scheda.misure.find((m) => m.id === 'bsa').derivata = { da: ['a', 'b'], calcola: (a, b) => (a > 0 ? b / a : NaN) };
