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
  const tolti = {};    // test compilati che NON vanno nel referto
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
        const rep = el('input', { type: 'checkbox', class: 'nel-report' });
        rep.checked = true;
        ne.onchange = () => { esclusi[t.id] = ne.checked; aggiorna(); };
        rep.onchange = () => { tolti[t.id] = !rep.checked; aggiorna(); };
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
            el('label', {}, ne, ' non eseguito'), el('label', {}, rep, ' nel report')),
          el('p', { class: 'fonte' }, t.fonte),
          el('table', {}, el('thead', {}, el('tr', {}, ...['Misura', 'Grezzo', 'Corretto', 'Esito', 'Interpretazione'].map((x) => el('th', {}, x)))), corpo)));
      });
    });
    if (solo) { $('tutti').hidden = false; $('filtri').hidden = true; }
    domini.forEach((x) => $('f-dominio').append(el('option', {}, x)));
    aggiorna();
  }

  const calcola = (t) => NS.core.motore.calcolaTest(t, grezzi[t.id], anagrafica());

  function stato() {
    const a = anagrafica();
    const mancanti = [['eta', 'età'], ['scol', 'scolarità'], ['sesso', 'sesso']].filter(([k]) => a[k] == null).map((x) => x[1]);
    $('anagrafica').textContent = mancanti.length ? 'Mancano: ' + mancanti.join(', ') : 'Dati anagrafici completi';
    const b = blocchi();
    const n = b.filter((x) => NS.ui.output.righe([x]).length).length;
    $('contatore').textContent = n + ' test nel report';
    $('copia-elenco').disabled = $('copia-tabella').disabled = !n;
  }

  // Ricerca e filtri: nascondono le schede, non cambiano il report
  function filtra() {
    const q = $('cerca').value.trim().toLowerCase();
    const dom = $('f-dominio').value, st = $('f-stato').value;
    visibili.forEach((t) => {
      $('t-' + t.id).hidden = !((!q || [t.nome, t.autori, t.dominio, t.fonte].join(' ').toLowerCase().includes(q)) &&
        (!dom || t.dominio === dom) && (!st || t.stato === st));
    });
    document.querySelectorAll('#test h2').forEach((h) => {
      h.hidden = !visibili.some((t) => t.dominio === h.textContent && !$('t-' + t.id).hidden);
    });
  }

  // Azzera punteggi, spunte e anagrafica
  function cancella() {
    if (!confirm('Cancellare tutti i dati inseriti, anagrafica compresa?')) return;
    document.querySelectorAll('input, select, textarea').forEach((n) => {
      if (n.type === 'checkbox') n.checked = n.classList.contains('nel-report'); else n.value = '';
    });
    [grezzi, esclusi, tolti].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
    visibili.forEach((t) => { grezzi[t.id] = {}; });
    $('messaggio').textContent = '';
    filtra();
    aggiorna();
  }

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
        tr.querySelector('.v').title = '';
        if (!vuoto && r.stato === 'ok' && r.misura.trasformazione === 'nessuna' && !r.misura.derivata) tr.querySelector('.v').textContent = '—';
        tr.dataset.livello = vuoto ? '' : (r.stato === 'nd' || livelli.includes(undefined)) ? '' : ['alterato', 'limite', 'norma'].find((l) => livelli.includes(l)) || '';
      });
    });
    stato();
  }

  // Nel report: tutti i test compilati o segnati "non eseguito", salvo quelli tolti
  const blocchi = () => visibili.filter((t) => !tolti[t.id])
    .map((test) => ({ test, ne: !!esclusi[test.id], risultati: esclusi[test.id] ? [] : calcola(test) }));

  async function esporta(modo) {
    const b = blocchi();
    const o = NS.ui.output;
    if (!o.righe(b).length) return;
    const testo = modo === 'elenco' ? o.elenco(b) : o.tabellaTesto(b);
    $('anteprima').value = testo;
    const ok = await NS.ui.appunti.copia(testo, modo === 'tabella' ? o.tabellaHTML(b) : null);
    $('messaggio').textContent = ok ? 'Copiato.' : 'Copia non riuscita: usa il testo qui sotto.';
  }

  document.addEventListener('DOMContentLoaded', () => {
    ['eta', 'scol', 'sesso'].forEach((id) => $(id).addEventListener('input', aggiorna));
    $('copia-elenco').onclick = () => esporta('elenco');
    $('copia-tabella').onclick = () => esporta('tabella');
    $('cancella').onclick = cancella;
    $('cerca').oninput = $('f-dominio').onchange = $('f-stato').onchange = filtra;
    disegna();
  });
})(globalThis.NS);
