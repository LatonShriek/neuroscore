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
    let daProve = false;
    if (m.derivata) {
      // derivata.usa = 'corretto' -> parte dai punteggi corretti già calcolati
      // un dato di partenza non valido (fuori intervallo, non numerico) blocca l'indice
      const errato = m.derivata.da.find((id) => !id.includes('#') && fatti[id] && fatti[id].stato === 'nd' && !fatti[id].daProve && fatti[id].grezzo == null);
      if (errato && m.derivata.usa !== 'corretto') return nd('dato di partenza non valido o incompleto: ' + errato);
      const parti = m.derivata.da.map((id) => {
        if (id.includes('#')) { // singola prova: solo se tutte le prove di quella misura sono valide
          const f = fatti[id.split('#')[0]];
          return f && f.daProve && f.grezzo != null ? numeri.leggi(grezzi[id]) : null;
        }
        if (m.derivata.usa === 'corretto') return fatti[id] && fatti[id].stato === 'ok' ? fatti[id].valore : null;
        // totale ottenuto dalle prove, se c'è; altrimenti il valore scritto
        return fatti[id] && fatti[id].daProve ? fatti[id].grezzo ?? null : numeri.leggi(grezzi[id]);
      });
      if (parti.some((p) => p == null)) return { stato: 'vuoto', esiti: [] };
      g = m.derivata.calcola(...parti);
      if (!Number.isFinite(g)) return nd('valore derivato non calcolabile');
    } else {
      const p = m.prove ? NS.core.prove.totale(m, grezzi) : null;
      if (p && p.errore) return Object.assign(nd(p.errore), { daProve: true });
      if (p && p.fatte && (m.min != null && p.valore < m.min || m.max != null && p.valore > m.max)) return Object.assign(nd('totale fuori intervallo'), { daProve: true });
      // con almeno una prova compilata vale il totale; altrimenti il totale scritto a mano
      const testo = String((p && p.fatte ? p.valore : grezzi[m.id]) ?? '').trim();
      daProve = !!(p && p.fatte);
      if (!testo) return { stato: 'vuoto', esiti: [] };
      g = numeri.leggi(testo);
      if (g == null) return nd('valore non numerico');
      if ((m.min != null && g < m.min) || (m.max != null && g > m.max)) return nd('grezzo fuori intervallo');
    }
    for (const campo of m.richiede || []) {
      if (d[campo] == null || d[campo] === '') return Object.assign(nd('dato anagrafico mancante: ' + campo), { grezzo: g, daProve });
    }
    const t = TRASFORMAZIONI[m.trasformazione];
    if (!t) return nd('trasformazione sconosciuta');
    const r = t(g, d, m);
    if (r.errore) return Object.assign(nd(r.errore), { grezzo: g, daProve });
    const valore = numeri.arrotonda(r.valore, m.decimali);
    // il grezzo di un indice calcolato si mostra con un decimale in più; il calcolo usa il valore intero
    const mostrato = m.derivata ? numeri.arrotonda(g, (m.decimali ?? 2) + 1) : g;
    return { stato: 'ok', grezzo: mostrato, daProve, valore, esiti: converti(m, valore, d) };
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
