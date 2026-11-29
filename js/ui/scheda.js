// Scheda: unificata (tutti i test) oppure singola con ?test=id. Stesso codice.
(function (NS) {
  const $ = (id) => document.getElementById(id);
  function el(tag, attr, ...figli) {
    const n = document.createElement(tag);
    Object.entries(attr || {}).forEach(([k, v]) => n.setAttribute(k, v));
    n.append(...figli);
    return n;
  }
  const grezzi = {};   // per test: grezzi[testId][misuraId]
  const esclusi = {};  // "non eseguito"
  const richiesti = {}; // test spuntati per il referto
  let visibili = [];

  const anagrafica = () => ({
    eta: NS.core.numeri.leggi($('eta').value),
    scol: NS.core.numeri.leggi($('scol').value),
    sesso: $('sesso').value || null,
  });

  function disegna() {
    const solo = new URLSearchParams(location.search).get('test');
    visibili = NS.tests.filter((t) => !solo || t.id === solo);
    const box = $('test');
    if (!visibili.length) box.append(el('p', {}, 'Nessun test disponibile.'));
    const domini = [...new Set(visibili.map((t) => t.dominio))];
    domini.forEach((dom) => {
      box.append(el('h2', {}, dom));
      visibili.filter((t) => t.dominio === dom).forEach((t) => {
        grezzi[t.id] = {};
        const ne = el('input', { type: 'checkbox' });
        const rep = el('input', { type: 'checkbox' });
        ne.onchange = () => { esclusi[t.id] = ne.checked; aggiorna(); };
        rep.onchange = () => { richiesti[t.id] = rep.checked; };
        const corpo = el('tbody', {});
        t.misure.forEach((m) => {
          let campo = el('span', { class: 'auto' }, '∫ auto');
          if (!m.derivata) {
            campo = el('input', { inputmode: 'decimal', 'data-chiave': t.id + '.' + m.id, 'aria-label': m.nome });
            campo.oninput = () => { grezzi[t.id][m.id] = campo.value; aggiorna(); };
          }
          corpo.append(el('tr', { id: 'r-' + t.id + '-' + m.id }, el('td', {}, m.nome), el('td', {}, campo),
            el('td', { class: 'v' }), el('td', { class: 'e' }), el('td', { class: 'i' })));
        });
        box.append(el('section', { id: 't-' + t.id },
          el('header', {},
            el('h3', {}, el('a', { href: '?test=' + encodeURIComponent(t.id) }, t.nome)),
            el('span', { class: 'stato ' + t.stato.replace(' ', '-') }, t.stato),
            el('label', {}, ne, ' non eseguito'), el('label', {}, rep, ' Aggiungi al report')),
          el('p', { class: 'fonte' }, t.fonte),
          el('table', {}, el('thead', {}, el('tr', {}, ...['Misura', 'Grezzo', 'Corretto', 'Esito', 'Interpretazione'].map((x) => el('th', {}, x)))), corpo)));
      });
    });
    if (solo) $('tutti').hidden = false;
    aggiorna();
  }

  const calcola = (t) => NS.core.motore.calcolaTest(t, grezzi[t.id], anagrafica());

  function aggiorna() {
    visibili.forEach((t) => {
      $('t-' + t.id).classList.toggle('escluso', !!esclusi[t.id]);
      calcola(t).forEach((r) => {
        const tr = $('r-' + t.id + '-' + r.misura.id);
        const vuoto = r.stato === 'vuoto' || esclusi[t.id];
        tr.querySelector('.v').textContent = vuoto ? '' : r.stato === 'ok' ? String(r.valore).replace('.', ',') : 'N/D';
        tr.querySelector('.e').textContent = vuoto ? '' : r.esiti.map((e) => e.risultato == null ? 'N/D' : e.tipo + ' ' + e.risultato).join('; ');
        const i = tr.querySelector('.i');
        i.textContent = vuoto ? '' : r.stato === 'nd' ? r.motivo : r.esiti.map((e) => e.interpretazione + (e.motivo ? ' (' + e.motivo + ')' : '')).join('; ');
        const livelli = r.esiti.map((e) => e.livello);
        tr.dataset.livello = vuoto ? '' : (r.stato === 'nd' || livelli.includes(undefined)) ? '' : ['alterato', 'limite', 'norma'].find((l) => livelli.includes(l)) || '';
      });
    });
  }

  const blocchi = () => visibili.filter((t) => richiesti[t.id] && !esclusi[t.id])
    .map((test) => ({ test, risultati: calcola(test) }));

  async function esporta(modo) {
    const b = blocchi();
    const o = NS.ui.output;
    if (!o.righe(b).length) { $('messaggio').textContent = 'Spunta "Aggiungi al report" su almeno un test compilato.'; return; }
    const testo = modo === 'elenco' ? o.elenco(b) : o.tabellaTesto(b);
    $('anteprima').value = testo;
    const ok = await NS.ui.appunti.copia(testo, modo === 'tabella' ? o.tabellaHTML(b) : null);
    $('messaggio').textContent = ok ? 'Copiato.' : 'Copia non riuscita: usa il testo qui sotto.';
  }

  document.addEventListener('DOMContentLoaded', () => {
    ['eta', 'scol', 'sesso'].forEach((id) => $(id).addEventListener('input', aggiorna));
    $('copia-elenco').onclick = () => esporta('elenco');
    $('copia-tabella').onclick = () => esporta('tabella');
    disegna();
  });
})(globalThis.NS);
