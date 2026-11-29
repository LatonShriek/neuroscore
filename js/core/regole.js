// Ricerca delle righe normative. Nessun valore clinico in questo file.
(function (NS) {
  const OPERATORI = {
    '<': (a, b) => a < b, '<=': (a, b) => a <= b,
    '>': (a, b) => a > b, '>=': (a, b) => a >= b, '=': (a, b) => a === b,
  };
  // La riga vale per questi dati? '*' = qualsiasi (va scritto esplicitamente).
  function fascia(riga, d) {
    const dentro = (x, min, max) =>
      (min === '*' || (x != null && x >= min)) && (max === '*' || (x != null && x <= max));
    return (riga.sesso === '*' || riga.sesso === d.sesso) &&
      dentro(d.eta == null ? null : Math.floor(d.eta), riga.eta_min, riga.eta_max) &&
      dentro(d.scol, riga.scol_min, riga.scol_max);
  }
  // Un limite può essere una funzione dei dati anagrafici (soglia da formula, in speciali.js)
  const soglia = (v, d) => (typeof v === 'function' ? v(d) : v);
  function limiti(riga, x, d) {
    return [[riga.op1, riga.val1], [riga.op2, riga.val2]].every(([op, v]) => {
      if (!op) return true;
      const s = soglia(v, d);
      return Number.isFinite(s) && OPERATORI[op](x, s);
    });
  }
  // Deve esistere UNA sola riga: zero -> N/D, più di una -> tabella sovrapposta.
  function unica(righe) {
    if (righe.length === 1) return { riga: righe[0] };
    return { errore: righe.length ? 'righe sovrapposte nella tabella' : 'nessuna riga applicabile' };
  }
  NS.core.regole = { OPERATORI, fascia, limiti, unica };
})(globalThis.NS);
