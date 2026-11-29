// I DUE MODELLI DI OUTPUT. Per cambiare il referto si modifica solo questo file.
// Modelli PROVVISORI, in attesa del modello condiviso.
(function (NS) {
  const fmt = (x) => (x == null ? '' : String(x).replace('.', ','));
  const esito = (e) => (e.risultato == null ? 'N/D' : e.tipo + ' ' + fmt(e.risultato));
  // blocchi: [{test, risultati}] -> righe comuni ai due modelli
  function righe(blocchi) {
    return blocchi.flatMap(({ test, risultati }) => risultati
      .filter((r) => r.stato !== 'vuoto')
      .map((r) => ({
        test: test.nome,
        misura: r.misura.nome,
        grezzo: fmt(r.grezzo),
        corretto: r.stato === 'ok' ? fmt(r.valore) : 'N/D',
        esito: r.esiti.map(esito).join('; '),
        interpretazione: r.stato === 'ok' ? [...new Set(r.esiti.map((e) => e.interpretazione).filter(Boolean))].join('; ') : 'N/D',
        avviso: test.stato === 'verificato' ? '' : test.stato.toUpperCase(),
      })));
  }
  function elenco(blocchi) {
    return righe(blocchi).map((r) =>
      `- ${r.test}, ${r.misura}: grezzo ${r.grezzo || 'N/D'}, corretto ${r.corretto}` +
      (r.esito ? `, ${r.esito}` : '') + (r.interpretazione ? ` (${r.interpretazione})` : '') +
      (r.avviso ? ` [${r.avviso}]` : '')).join('\n');
  }
  const COLONNE = [['test', 'Test'], ['misura', 'Misura'], ['grezzo', 'Grezzo'], ['corretto', 'Corretto'], ['esito', 'Esito'], ['interpretazione', 'Interpretazione']];
  const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const cella = (r, k) => r[k] + (k === 'test' && r.avviso ? ` [${r.avviso}]` : '');
  function tabellaHTML(blocchi) {
    const st = 'border:1px solid #000;padding:3px 6px';
    return '<table style="border-collapse:collapse"><tr>' + COLONNE.map((c) => `<th style="${st}">${c[1]}</th>`).join('') + '</tr>' +
      righe(blocchi).map((r) => '<tr>' + COLONNE.map((c) => `<td style="${st}">${html(cella(r, c[0]))}</td>`).join('') + '</tr>').join('') + '</table>';
  }
  function tabellaTesto(blocchi) {
    return [COLONNE.map((c) => c[1]).join('\t'), ...righe(blocchi).map((r) => COLONNE.map((c) => cella(r, c[0])).join('\t'))].join('\n');
  }
  NS.ui.output = { righe, elenco, tabellaHTML, tabellaTesto };
})(globalThis.NS);
