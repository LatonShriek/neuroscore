// I DUE MODELLI DI OUTPUT. Per cambiare il referto si modifica solo questo file.
// Modelli PROVVISORI, in attesa del modello condiviso.
(function (NS) {
  const fmt = (x) => (x == null ? '' : String(x).replace('.', ','));
  const esito = (e) => (e.risultato == null ? 'N/D' : e.tipo + ' ' + fmt(e.risultato));
  const alterato = (r) => r.esiti.some((e) => e.livello === 'alterato');
  // Conversione diretta del grezzo: non esiste un punteggio corretto
  const diretto = (m) => m.trasformazione === 'nessuna' && !m.derivata;
  // blocchi: [{test, risultati, ne}] -> righe comuni ai due modelli
  function righe(blocchi) {
    return blocchi.flatMap(({ test, risultati, ne }) => {
      const base = { autori: test.autori || '', avviso: test.stato === 'verificato' ? '' : test.stato.toUpperCase() };
      if (ne) return [Object.assign({ ne: true, nome: test.nome }, base)];
      return risultati.filter((r) => r.stato !== 'vuoto').map((r) => {
        const ast = alterato(r) ? '*' : '';
        const corretto = r.stato !== 'ok' ? 'N/D' : diretto(r.misura) ? '—' : fmt(r.valore) + ast;
        return Object.assign({
          nome: test.misure.length > 1 ? test.nome + ' — ' + r.misura.nome : test.nome,
          // indice senza correzione: non ha un grezzo proprio. Un totale poi corretto lo mostra.
          derivata: !!r.misura.derivata && r.misura.trasformazione === 'nessuna',
          grezzo: r.misura.derivata && r.misura.trasformazione === 'nessuna' ? '—' : (fmt(r.grezzo) || 'N/D') + (diretto(r.misura) ? ast : ''),
          corretto,
          esito: r.esiti.map(esito).join('; ') || '—',
          interpretazione: r.stato === 'ok' ? [...new Set(r.esiti.map((e) => e.interpretazione).filter(Boolean))].join('; ') || '—' : 'N/D',
        }, base);
      });
    });
  }
  const conAutori = (r) => r.nome + (r.autori ? ` (${r.autori})` : '') + (r.avviso ? ` [${r.avviso}]` : '');
  function elenco(blocchi) {
    return righe(blocchi).map((r) => {
      if (r.ne) return `${conAutori(r)}: NE`;
      const interp = [r.esito, r.interpretazione].filter((x) => x !== '—').join(' — ');
      const coda = (r.corretto === '—' ? '' : ` → ${r.corretto}`) + (interp ? ` (${interp})` : '');
      return r.derivata
        ? `    ↳ ${r.nome}${r.avviso ? ` [${r.avviso}]` : ''}:${coda.replace(' →', '')}`
        : `${conAutori(r)}: ${r.grezzo}${coda}`;
    }).join('\n');
  }
  const COLONNE = ['Test', 'Grezzo', 'Corretto', 'Punteggio equivalente / ponderato / z / centile', 'Esito'];
  const celle = (r) => (r.ne ? [conAutori(r), 'NE', '', '', ''] : [conAutori(r), r.grezzo, r.corretto, r.esito, r.interpretazione]);
  const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function tabellaHTML(blocchi) {
    const st = 'border:1px solid #000;padding:3px 6px';
    const riga = (tag, c) => '<tr>' + c.map((x) => `<${tag} style="${st}">${html(x)}</${tag}>`).join('') + '</tr>';
    return '<table style="border-collapse:collapse">' + riga('th', COLONNE) + righe(blocchi).map((r) => riga('td', celle(r))).join('') + '</table>';
  }
  function tabellaTesto(blocchi) {
    return [COLONNE, ...righe(blocchi).map(celle)].map((c) => c.join('\t')).join('\n');
  }
  NS.ui.output = { righe, elenco, tabellaHTML, tabellaTesto };
})(globalThis.NS);
