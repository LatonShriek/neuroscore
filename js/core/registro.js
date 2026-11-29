// Registro dei test: controlla la scheda quando viene caricata.
(function (NS) {
  const STATI = ['verificato', 'non verificato', 'fittizio'];
  function controlla(t) {
    const err = [];
    ['id', 'nome', 'dominio', 'fonte', 'stato'].forEach((k) => { if (!t[k]) err.push('manca ' + k); });
    if (t.stato && !STATI.includes(t.stato)) err.push('stato non ammesso');
    if (!Array.isArray(t.misure) || !t.misure.length) err.push('nessuna misura');
    const ids = new Set();
    (t.misure || []).forEach((m) => {
      if (!m.id || ids.has(m.id)) err.push('id misura mancante o doppio: ' + m.id);
      if (m.derivata) m.derivata.da.forEach((x) => {
        if (!(t.misure.some((y) => y.id === x))) err.push(m.id + ': derivata da misura sconosciuta ' + x);
        else if (m.derivata.usa === 'corretto' && !ids.has(x)) err.push(m.id + ': ' + x + ' deve venire prima');
      });
      ids.add(m.id);
      if (!NS.core.motore.TRASFORMAZIONI[m.trasformazione]) err.push(m.id + ': trasformazione sconosciuta');
      if (m.decimali === undefined) err.push(m.id + ': decimali da dichiarare (numero o null)');
      (m.conversioni || []).forEach((c) => [c.op1, c.op2].forEach((op) => {
        if (op && !NS.core.regole.OPERATORI[op]) err.push(m.id + ': operatore ' + op);
      }));
    });
    return err;
  }
  function registra(t) {
    const err = controlla(t);
    if (NS.tests.some((x) => x.id === t.id)) err.push('id test doppio');
    if (err.length) throw new Error('Test ' + (t.id || '?') + ': ' + err.join('; '));
    NS.tests.push(t);
  }
  NS.core.registro = { registra, controlla };
})(globalThis.NS);
