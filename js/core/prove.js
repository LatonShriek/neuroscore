// Punteggi per singola prova -> totale grezzo.
// chiave di una prova nei grezzi: idMisura#idProva
(function (NS) {
  const chiave = (m, p) => m.id + '#' + p.id;
  function totale(m, grezzi) {
    const { leggi, arrotonda } = NS.core.numeri;
    const testi = m.prove.elementi.map((p) => String(grezzi[chiave(m, p)] ?? '').trim());
    const fatte = testi.filter(Boolean).length;
    const conta = { fatte, tutte: testi.length };
    if (!fatte) return conta;
    let errore = null;
    const valori = testi.map((t, i) => {
      if (!t) return null;
      const p = m.prove.elementi[i];
      const v = leggi(t);
      const ammesso = v != null && (p.opzioni ? p.opzioni.some((o) => o.valore === v)
        : (p.min == null || v >= p.min) && (p.max == null || v <= p.max));
      if (!ammesso) errore = 'valore non ammesso nella prova ' + p.nome;
      return v;
    });
    if (errore) return Object.assign(conta, { errore });
    // Senza una regola propria del test, un totale incompleto NON si calcola
    if (fatte < testi.length && !m.prove.parziale) return Object.assign(conta, { errore: `prove incomplete: ${fatte} di ${testi.length}` });
    // La regola propria (es. criterio di arresto) riceve null per le prove vuote
    const x = m.prove.regola ? m.prove.regola(valori) : valori.reduce((a, b) => a + (b ?? 0), 0);
    if (!Number.isFinite(x)) return Object.assign(conta, { errore: 'totale non calcolabile' });
    return Object.assign(conta, { valore: arrotonda(x, 6) });
  }
  NS.core.prove = { totale, chiave };
})(globalThis.NS);
