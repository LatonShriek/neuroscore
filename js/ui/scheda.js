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

  // Campo di inserimento: menu se ci sono opzioni, altrimenti numero
  function controllo(t, chiave, nome, def) {
    const attr = { 'data-chiave': t.id + '.' + chiave, 'aria-label': nome };
    const n = def.opzioni
      ? el('select', attr, el('option', { value: '' }, '—'), ...def.opzioni.map((o) => el('option', { value: o.valore }, o.testo)))
      : el('input', Object.assign({ inputmode: 'decimal' }, attr));
    n.addEventListener(def.opzioni ? 'change' : 'input', () => { grezzi[t.id][chiave] = n.value; aggiorna(); });
    return n;
  }

  // Una prova con poche opzioni usa pulsanti; con molte, un menu. Secondo clic = annulla.
  function comando(t, m, p) {
    const chiave = NS.core.prove.chiave(m, p);
    if (!p.opzioni || p.opzioni.length > 6) return controllo(t, chiave, m.nome + ' ' + p.nome, p);
    const gruppo = el('span', { class: 'scelte', role: 'group', 'aria-label': m.nome + ' ' + p.nome });
    p.opzioni.forEach((o) => {
      const b = el('button', { type: 'button', 'aria-pressed': 'false', 'data-chiave': t.id + '.' + chiave, 'data-valore': o.valore }, o.testo);
      b.onclick = () => {
        const attivo = b.getAttribute('aria-pressed') === 'true';
        gruppo.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', String(!attivo));
        grezzi[t.id][chiave] = attivo ? '' : String(o.valore);
        aggiorna();
      };
      gruppo.append(b);
    });
    return gruppo;
  }

  function rigaProve(t, m) {
    const griglia = el('div', { class: 'griglia' }, ...m.prove.elementi.map((p) =>
      el('div', { class: 'prova' }, el('span', {}, p.nome), comando(t, m, p))));
    return el('tr', { class: 'riga-prove' }, el('td', { colspan: '5' },
      el('details', { id: 'p-' + t.id + '-' + m.id }, el('summary', {}, 'Prove'), griglia)));
  }

  function vuota(radice) {
    radice.querySelectorAll('input, select, textarea').forEach((n) => {
      if (n.type === 'checkbox') n.checked = n.classList.contains('nel-report'); else n.value = '';
    });
    radice.querySelectorAll('[aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }

  function azzeraTest(t) {
    if (!confirm('Azzerare i dati di ' + t.nome + '?')) return;
    vuota($('t-' + t.id));
    grezzi[t.id] = {};
    delete esclusi[t.id];
    delete tolti[t.id];
    $('messaggio').textContent = '';
    $('anteprima').value = '';
    aggiorna();
  }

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
          const campo = m.derivata ? el('span', { class: 'auto' }, '∫ auto') : controllo(t, m.id, m.nome, m);
          corpo.append(el('tr', { id: 'r-' + t.id + '-' + m.id }, el('td', {}, m.nome), el('td', { class: 'g' }, campo),
            el('td', { class: 'v' }), el('td', { class: 'e' }), el('td', { class: 'i' })));
          if (m.prove) corpo.append(rigaProve(t, m));
        });
        const azzera = el('button', { type: 'button', class: 'azzera' }, 'Azzera test');
        azzera.onclick = () => azzeraTest(t);
        box.append(el('section', { id: 't-' + t.id },
          el('header', {},
            el('h3', {}, el('a', { href: '?test=' + encodeURIComponent(t.id) }, t.nome)),
            el('span', { class: 'stato ' + t.stato.replace(' ', '-') }, t.stato),
            el('label', {}, ne, ' non eseguito'), el('label', {}, rep, ' nel report'), azzera),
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
    vuota(document);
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
        const m = r.misura;
        if (m.derivata) { // un totale poi corretto resta visibile nella colonna del grezzo
          tr.querySelector('.auto').textContent = !vuoto && m.trasformazione !== 'nessuna' && r.grezzo != null
            ? '∫ ' + String(r.grezzo).replace('.', ',') : '∫ auto';
        }
        if (m.prove) {
          const p = NS.core.prove.totale(m, grezzi[t.id]);
          const campo = tr.querySelector('.g input, .g select');
          campo.disabled = p.fatte > 0; // con le prove compilate il totale è automatico
          if (p.fatte) campo.value = p.valore === undefined ? '' : String(p.valore).replace('.', ',');
          else if (campo.dataset.auto) campo.value = grezzi[t.id][m.id] || '';
          campo.dataset.auto = p.fatte ? '1' : '';
          $('p-' + t.id + '-' + m.id).querySelector('summary').textContent = `Prove: ${p.fatte} di ${p.tutte}`;
        }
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
