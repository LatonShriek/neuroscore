// Tutti i controlli, senza installare pacchetti.   Uso: node tests/run.js
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const radice = path.join(__dirname, '..');
['namespace', 'numeri', 'regole', 'prove', 'motore', 'registro'].forEach((f) => require(`../js/core/${f}.js`));
require('../js/ui/output.js');
const { csv, num, genera, cartelle } = require('../tools/converti.js');
const NS = globalThis.NS;
let ok = 0, ko = 0;
const prova = (nome, f) => { try { f(); ok++; } catch (e) { ko++; console.log('FALLITO:', nome, '\n ', e.message); } };

// 1. Motore
const { leggi, arrotonda } = NS.core.numeri;
prova('lettura numeri', () => { assert.equal(leggi('1,5'), 1.5); assert.equal(leggi('−2'), -2); assert.equal(leggi(''), null); assert.equal(leggi('12a'), null); });
prova('arrotondamento', () => { assert.equal(arrotonda(1.005, 2), 1.01); assert.equal(arrotonda(-2.5, 0), -3); assert.equal(arrotonda(1.2345, null), 1.2345); });
const T = { sesso: '*', eta_min: '*', eta_max: '*', scol_min: '*', scol_max: '*' };
const calc = (m, g, d = {}) => NS.core.motore.calcolaMisura(Object.assign({ id: 'x', trasformazione: 'nessuna', decimali: null }, m), { x: g }, d);
prova('vuoto non diventa zero', () => assert.equal(calc({}, '').stato, 'vuoto'));
prova('non numerico e fuori intervallo', () => { assert.equal(calc({}, 'abc').stato, 'nd'); assert.equal(calc({ max: 10 }, '11').stato, 'nd'); });
prova('righe sovrapposte -> N/D', () => assert.equal(calc({ trasformazione: 'additiva', correzioni: [{ ...T, correzione: 1 }, { ...T, correzione: 2 }] }, '5').motivo, 'righe sovrapposte nella tabella'));
prova('fascia per sesso ed età compiuta', () => {
  const r = { ...T, sesso: 'F', eta_min: 20, eta_max: 29 };
  assert.ok(NS.core.regole.fascia(r, { sesso: 'F', eta: 29.9 }));
  assert.ok(!NS.core.regole.fascia(r, { sesso: 'M', eta: 25 }));
  assert.ok(!NS.core.regole.fascia(r, { sesso: 'F', eta: null }));
});
prova('buco nella conversione -> N/D', () => assert.equal(calc({ conversioni: [{ ...T, tipo: 'ES', op1: '<', val1: 1, risultato: '0' }] }, '3').esiti[0].risultato, null));
prova('formula', () => assert.equal(calc({ trasformazione: 'formula', formula: (g, d) => g + d.eta }, '1', { eta: 2 }).valore, 3));

// 2. Norme: allineate ai fogli, valide, collegate alla pagina
const html = fs.readFileSync(path.join(radice, 'index.html'), 'utf8');
cartelle().forEach((c) => {
  prova(c + ': file allineato ai fogli', () => assert.equal(fs.readFileSync(path.join(radice, 'norme', c + '.js'), 'utf8'), genera(c)));
  prova(c + ': presente in index.html', () => assert.ok(html.includes(`norme/${c}.js`)));
  prova(c + ': scheda valida', () => require(`../norme/${c}.js`));
});
prova('nessun file in norme/ senza fogli', () => assert.deepEqual(fs.readdirSync(path.join(radice, 'norme')).map((f) => f.replace('.js', '')).sort(), cartelle()));

// Sovrapposizioni: stessa fascia anagrafica e stesso valore coperti da due righe
function sovrapposizioni(test) {
  const incrocio = (a, b, k) => {
    const min = (r) => (r[k + '_min'] === '*' ? -Infinity : r[k + '_min']);
    const max = (r) => (r[k + '_max'] === '*' ? Infinity : r[k + '_max']);
    return min(a) <= max(b) && min(b) <= max(a);
  };
  const fasce = (a, b) => (a.sesso === '*' || b.sesso === '*' || a.sesso === b.sesso) && incrocio(a, b, 'eta') && incrocio(a, b, 'scol');
  const trovate = [];
  test.misure.forEach((m) => {
    ['correzioni', 'statistiche', 'conversioni'].forEach((nome) => (m[nome] || []).forEach((a, i, tutte) => tutte.slice(i + 1).forEach((b) => {
      if (!fasce(a, b)) return;
      if (nome !== 'conversioni') return trovate.push(`${m.id}: ${nome}`);
      if (a.tipo !== b.tipo) return;
      const passo = m.decimali == null ? 0.001 : Math.pow(10, -m.decimali);
      const punti = [a.val1, a.val2, b.val1, b.val2].filter((v) => typeof v === 'number')
        .flatMap((v) => [v - passo, v, v + passo].map((x) => arrotonda(x, m.decimali)));
      const x = punti.find((p) => NS.core.regole.limiti(a, p, {}) && NS.core.regole.limiti(b, p, {}));
      if (x !== undefined) trovate.push(`${m.id}: ${a.tipo} al valore ${x}`);
    })));
  });
  return [...new Set(trovate)];
}
prova('il controllo trova le sovrapposizioni', () => {
  const r = (op1, val1) => ({ ...T, tipo: 'ES', op1, val1, op2: '', val2: null });
  assert.equal(sovrapposizioni({ misure: [{ id: 'x', decimali: 0, conversioni: [r('<=', 5), r('>=', 5)] }] }).length, 1);
  assert.equal(sovrapposizioni({ misure: [{ id: 'x', decimali: 0, conversioni: [r('<', 5), r('>=', 5)] }] }).length, 0);
});
cartelle().forEach((c) => prova(c + ': nessuna sovrapposizione', () => {
  const id = csv(path.join(radice, 'fogli', c, 'test.csv')).find((r) => r.chiave === 'id').valore;
  assert.deepEqual(sovrapposizioni(NS.tests.find((t) => t.id === id)), []);
}));

// 3. Casi di prova di ciascun test
cartelle().forEach((c) => {
  const id = csv(path.join(radice, 'fogli', c, 'test.csv')).find((r) => r.chiave === 'id').valore;
  const test = NS.tests.find((t) => t.id === id);
  const casi = csv(path.join(radice, 'fogli', c, 'casi_prova.csv'));
  prova(c + ': ha casi di prova', () => assert.ok(casi.length));
  casi.forEach((k) => prova(`${c}: ${k.caso}`, () => {
    const m = test.misure.find((x) => x.id === k.misura);
    // con prove il grezzo si scrive "v1|v2|v3"; per le derivate "id=valore&id=valore"
    const dati = {};
    (k.grezzo.includes('=') ? k.grezzo.split('&').map((x) => x.split('=')) : [[k.misura, k.grezzo]]).forEach(([id, v]) => {
      const f = test.misure.find((x) => x.id === id);
      assert.ok(f, 'misura sconosciuta nel caso: ' + id);
      if (f.prove && v.includes('|')) v.split('|').forEach((y, i) => { dati[NS.core.prove.chiave(f, f.prove.elementi[i])] = y; });
      else dati[id] = v;
    });
    const d = { eta: num(k.eta), scol: num(k.scol), sesso: k.sesso || null };
    const r = NS.core.motore.calcolaTest(test, dati, d).find((x) => x.misura === m);
    if (k.atteso_corretto === 'N/D') return assert.equal(r.stato, 'nd');
    assert.equal(r.valore, num(k.atteso_corretto));
    if (k.tipo) assert.equal(r.esiti.find((e) => e.tipo === k.tipo).risultato, k.atteso_risultato);
  }));
});

// 4. Funzioni del contenitore
prova('derivata dai corretti', () => {
  const ct = [{ ...T, correzione: 2 }];
  const r = NS.core.motore.calcolaTest({ misure: [
    { id: 'a', trasformazione: 'additiva', correzioni: ct, decimali: 0 },
    { id: 'q', trasformazione: 'nessuna', decimali: 0, derivata: { da: ['a'], usa: 'corretto', calcola: (a) => a * 10 } }] }, { a: '1' }, {});
  assert.equal(r[1].valore, 30);
});
prova('soglia da formula', () => {
  const m = { conversioni: [{ ...T, tipo: 'cut-off', op1: '<=', val1: (d) => d.eta * 2, risultato: 'entro' }] };
  assert.equal(calc(m, '10', { eta: 5 }).esiti[0].risultato, 'entro');
  assert.equal(calc(m, '11', { eta: 5 }).esiti[0].risultato, null);
  assert.equal(calc(m, '1', {}).esiti[0].risultato, null);
});

// Prove e totali
const si = [{ testo: 'no', valore: 0 }, { testo: 'sì', valore: 1 }];
const conProve = (extra = {}) => ({ id: 'x', trasformazione: 'nessuna', decimali: 0,
  prove: { elementi: ['1', '2', '3'].map((id) => ({ id, nome: id, opzioni: si })), ...extra } });
const p3 = (...v) => Object.fromEntries(v.map((x, i) => ['x#' + (i + 1), x]));
const mis = (m, g) => NS.core.motore.calcolaMisura(m, g, {});
prova('totale delle prove, zero compreso', () => { assert.equal(mis(conProve(), p3('1', '0', '1')).valore, 2); assert.equal(mis(conProve(), p3('0', '0', '0')).valore, 0); });
prova('totale incompleto -> N/D, anche con totale scritto', () => {
  const r = mis(conProve(), { x: '3', ...p3('1', '1', '') });
  assert.equal(r.stato, 'nd'); assert.equal(r.motivo, 'prove incomplete: 2 di 3');
});
prova('totale scritto a mano se non ci sono prove', () => { assert.equal(mis(conProve(), { x: '3' }).valore, 3); assert.equal(mis(conProve(), {}).stato, 'vuoto'); });
prova('valore di prova non ammesso', () => assert.equal(mis(conProve(), p3('1', '7', '0')).stato, 'nd'));
prova('regola di arresto', () => assert.equal(mis(conProve({ parziale: true, regola: (v) => (v[0] === 0 && v[1] === 0 ? 0 : NaN) }), p3('0', '0', '')).valore, 0));
prova('pesi decimali', () => {
  const m = conProve(); m.decimali = 2; m.prove.elementi.forEach((e) => { e.opzioni = [{ testo: 'a', valore: 0.53 }]; });
  assert.equal(mis(m, p3('0.53', '0.53', '0.53')).valore, 1.59);
});
prova('indice e totale corretto da prove: mai da un totale parziale; grezzo nel referto', () => {
  const t = { nome: 'T', stato: 'fittizio', misure: [{ ...conProve(), nome: 'p' },
    { id: 'tot', nome: 't', trasformazione: 'additiva', decimali: 0, correzioni: [{ ...T, correzione: 1 }], derivata: { da: ['x'], calcola: (a) => a * 2 } }] };
  const calc2 = (g) => NS.core.motore.calcolaTest(t, g, {});
  assert.equal(calc2({ x: '3', ...p3('1', '', '') })[1].stato, 'vuoto');
  const r = calc2(p3('1', '1', '1'));
  assert.equal(r[1].valore, 7);
  assert.match(NS.ui.output.elenco([{ test: t, risultati: r }]), /T — t \[FITTIZIO\]: 6 → 7/);
});

prova('derivata: dato di partenza fuori intervallo -> N/D; singola prova solo con tutte valide', () => {
  const t = { misure: [
    { id: 'a', trasformazione: 'nessuna', decimali: 0, min: 0, max: 10 },
    { id: 'q', trasformazione: 'nessuna', decimali: 0, derivata: { da: ['a'], calcola: (a) => a } },
    conProve({}),
    { id: 'u', trasformazione: 'nessuna', decimali: 0, derivata: { da: ['x#1'], calcola: (a) => a } }] };
  const c = (g) => NS.core.motore.calcolaTest(t, g, {});
  assert.equal(c({ a: '11' })[1].stato, 'nd');
  assert.equal(c(p3('1', '', ''))[3].stato, 'vuoto');
  assert.equal(c(p3('1', '0', '9'))[3].stato, 'vuoto');
  assert.equal(c(p3('1', '0', '0'))[3].valore, 1);
});

// 5. Output
prova('i due modelli di output, con NE', () => {
  const test = { nome: 'P<', autori: 'X', stato: 'fittizio', misure: [{}] };
  const misura = { nome: 'm', trasformazione: 'additiva' };
  const b = [{ test, risultati: [{ stato: 'ok', misura, grezzo: 1.5, valore: 2, esiti: [{ tipo: 'ES', risultato: 0, interpretazione: 'bassa', livello: 'alterato' }] }] },
    { test, ne: true, risultati: [] }];
  assert.equal(NS.ui.output.elenco(b), 'P< (X) [FITTIZIO]: 1,5 → 2* (ES 0 — bassa)\nP< (X) [FITTIZIO]: NE');
  assert.match(NS.ui.output.tabellaHTML(b), /P&lt;/);
  assert.match(NS.ui.output.tabellaTesto(b), /\tNE\t/);
});

console.log(`${ok} controlli superati, ${ko} falliti`);
process.exit(ko ? 1 : 0);
