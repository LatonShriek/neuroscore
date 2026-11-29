// Percorso unico: grezzo -> trasformazione -> arrotondamento -> conversioni.
(function (NS) {
  const { numeri, regole } = NS.core;
  const nd = (motivo) => ({ stato: 'nd', motivo, valore: null, esiti: [] });

  const TRASFORMAZIONI = {
    nessuna: (g) => ({ valore: g }),
    // corretto = grezzo + correzione stampata
    additiva: (g, d, m) => {
      const r = regole.unica((m.correzioni || []).filter((x) => regole.fascia(x, d)));
      if (r.errore) return r;
      return r.riga.correzione == null ? { errore: 'cella non disponibile' } : { valore: g + r.riga.correzione };
    },
    // formula della fonte, scritta nel file del test
    formula: (g, d, m) => {
      const v = m.formula(g, d);
      return Number.isFinite(v) ? { valore: v } : { errore: 'formula non applicabile' };
    },
    // z = (grezzo - media) / ds ; verso -1 se un grezzo alto indica prestazione peggiore
    z: (g, d, m) => {
      const r = regole.unica((m.statistiche || []).filter((x) => regole.fascia(x, d)));
      if (r.errore) return r;
      const { media, ds } = r.riga;
      if (media == null || !(ds > 0)) return { errore: 'media o DS non disponibile' };
      if (m.verso !== 1 && m.verso !== -1) return { errore: 'verso del punteggio z non definito' };
      return { valore: m.verso * (g - media) / ds };
    },
  };

  function converti(m, x, d) {
    const tipi = [...new Set((m.conversioni || []).map((c) => c.tipo))];
    return tipi.map((tipo) => {
      const r = regole.unica(m.conversioni.filter(
        (c) => c.tipo === tipo && regole.fascia(c, d) && regole.limiti(c, x, d)));
      return r.errore ? { tipo, risultato: null, interpretazione: 'N/D', motivo: r.errore }
        : { tipo, risultato: r.riga.risultato, interpretazione: r.riga.interpretazione, livello: r.riga.livello };
    });
  }

  function calcolaMisura(m, grezzi, d, fatti = {}) {
    let g;
    if (m.derivata) {
      // derivata.usa = 'corretto' -> parte dai punteggi corretti già calcolati
      const parti = m.derivata.da.map((id) => (m.derivata.usa === 'corretto'
        ? (fatti[id] && fatti[id].stato === 'ok' ? fatti[id].valore : null)
        : numeri.leggi(grezzi[id])));
      if (parti.some((p) => p == null)) return { stato: 'vuoto', esiti: [] };
      g = m.derivata.calcola(...parti);
      if (!Number.isFinite(g)) return nd('valore derivato non calcolabile');
    } else {
      const testo = String(grezzi[m.id] == null ? '' : grezzi[m.id]).trim();
      if (!testo) return { stato: 'vuoto', esiti: [] };
      g = numeri.leggi(testo);
      if (g == null) return nd('valore non numerico');
      if ((m.min != null && g < m.min) || (m.max != null && g > m.max)) return nd('grezzo fuori intervallo');
    }
    for (const campo of m.richiede || []) {
      if (d[campo] == null || d[campo] === '') return Object.assign(nd('dato anagrafico mancante: ' + campo), { grezzo: g });
    }
    const t = TRASFORMAZIONI[m.trasformazione];
    if (!t) return nd('trasformazione sconosciuta');
    const r = t(g, d, m);
    if (r.errore) return Object.assign(nd(r.errore), { grezzo: g });
    const valore = numeri.arrotonda(r.valore, m.decimali);
    return { stato: 'ok', grezzo: g, valore, esiti: converti(m, valore, d) };
  }

  function calcolaTest(test, grezzi, d) {
    const fatti = {};
    return test.misure.map((m) => {
      fatti[m.id] = calcolaMisura(m, grezzi, d, fatti);
      return Object.assign({ misura: m }, fatti[m.id]);
    });
  }
  NS.core.motore = { calcolaMisura, calcolaTest, TRASFORMAZIONI };
})(globalThis.NS);
