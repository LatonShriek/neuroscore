// Tutti i controlli, senza installare pacchetti.   Uso: node tests/run.js
const fs = require('fs');
const path = require('path');
const assert = require('assert/strict');
const radice = path.join(__dirname, '..');
['namespace', 'numeri', 'regole', 'motore', 'registro'].forEach((f) => require(`../js/core/${f}.js`));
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

// 3. Casi di prova di ciascun test
cartelle().forEach((c) => {
  const id = csv(path.join(radice, 'fogli', c, 'test.csv')).find((r) => r.chiave === 'id').valore;
  const test = NS.tests.find((t) => t.id === id);
  const casi = csv(path.join(radice, 'fogli', c, 'casi_prova.csv'));
  prova(c + ': ha casi di prova', () => assert.ok(casi.length));
  casi.forEach((k) => prova(`${c}: ${k.caso}`, () => {
    const m = test.misure.find((x) => x.id === k.misura);
    const r = NS.core.motore.calcolaMisura(m, { [m.id]: k.grezzo }, { eta: num(k.eta), scol: num(k.scol), sesso: k.sesso || null });
    if (k.atteso_corretto === 'N/D') return assert.equal(r.stato, 'nd');
    assert.equal(r.valore, num(k.atteso_corretto));
    if (k.tipo) assert.equal(r.esiti.find((e) => e.tipo === k.tipo).risultato, k.atteso_risultato);
  }));
});

// 4. Output
prova('i due modelli di output', () => {
  const test = { nome: 'P<', stato: 'fittizio', misure: [] };
  const b = [{ test, risultati: [{ stato: 'ok', misura: { nome: 'm' }, grezzo: 1.5, valore: 2, esiti: [] }] }];
  assert.match(NS.ui.output.elenco(b), /grezzo 1,5, corretto 2 \[FITTIZIO\]/);
  assert.match(NS.ui.output.tabellaHTML(b), /P&lt;/);
});

console.log(`${ok} controlli superati, ${ko} falliti`);
process.exit(ko ? 1 : 0);
