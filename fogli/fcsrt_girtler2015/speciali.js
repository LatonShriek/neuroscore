// ISC = (ITR - IFR) / (48 - IFR), dai punteggi grezzi.
scheda.misure.find((m) => m.id === 'isc').derivata = { da: ['ifr', 'itr'], calcola: (l, t) => (l < 48 && t >= l ? (t - l) / (48 - l) : NaN) };
