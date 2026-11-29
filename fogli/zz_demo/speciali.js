// Facoltativo: formule e misure derivate. 'scheda' è il test in costruzione.
scheda.misure.find((m) => m.id === 'diff').derivata = { da: ['a', 'b'], calcola: (a, b) => a - b };
