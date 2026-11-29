// Fogli CSV -> norme/<cartella>.js    Uso: node tools/converti.js [cartella ...]
const fs = require('fs');
const path = require('path');
const radice = path.join(__dirname, '..');
require('../js/core/namespace.js');
require('../js/core/numeri.js');
const { leggi } = globalThis.NS.core.numeri;

// CSV con ; o tabulazione (il separatore si ricava dall'intestazione), virgolette ammesse
function csv(file) {
  if (!fs.existsSync(file)) return [];
  if (fs.readFileSync(file, 'utf8').includes('\uFFFD')) throw new Error(`${file}: salvare come "CSV UTF-8"`);
  const s = fs.readFileSync(file, 'utf8').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const sep = s.split('\n')[0].includes('\t') ? '\t' : ';';
  const righe = []; let riga = [], campo = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { campo += '"'; i++; } else if (c === '"') q = false; else campo += c; }
    else if (c === '"' && !campo) q = true;
    else if (c === sep) { riga.push(campo); campo = ''; }
    else if (c === '\n') { riga.push(campo); righe.push(riga); riga = []; campo = ''; }
    else campo += c;
  }
  if (campo || riga.length) { riga.push(campo); righe.push(riga); }
  const [h, ...dati] = righe;
  return dati.map((r, i) => {
    if (r.slice(h.length).some((x) => x.trim())) throw new Error(`${file}, riga ${i + 2}: troppe colonne`);
    return { r, n: i + 2 };
  }).filter(({ r }) => r.some((x) => x.trim()))
    .map(({ r, n }) => Object.assign(Object.fromEntries(h.map((k, j) => [k.trim(), (r[j] || '').trim()])), { _dove: `${path.basename(file)} riga ${n}` }));
}
// vuoto -> null; testo non numerico -> errore (mai ignorato)
function num(v, dove) {
  if (v === '' || v === undefined) return null;
  const x = leggi(v);
  if (x == null) throw new Error(`${dove}: "${v}" non è un numero`);
  return x;
}
const operatore = (x) => (x === 'uguale' ? '=' : x);
function fascia(r) {
  const o = {};
  ['sesso', 'eta_min', 'eta_max', 'scol_min', 'scol_max'].forEach((k) => {
    if (!r[k]) throw new Error(`${r._dove}: ${k} vuoto (scrivere * se vale per tutti)`);
    o[k] = r[k] === '*' || k === 'sesso' ? r[k] : num(r[k], r._dove);
  });
  if (!['*', 'M', 'F'].includes(o.sesso)) throw new Error(`${r._dove}: sesso deve essere M, F o *`);
  return o;
}

function scheda(cartella) {
  const dir = path.join(radice, 'fogli', cartella);
  const t = Object.fromEntries(csv(path.join(dir, 'test.csv')).map((r) => [r.chiave, r.valore]));
  const leggiFoglio = (n) => csv(path.join(dir, n + '.csv'));
  const corr = leggiFoglio('correzioni'), stat = leggiFoglio('statistiche'), conv = leggiFoglio('conversioni');
  const misure = leggiFoglio('misure');
  const noti = new Set(misure.map((m) => m.id));
  const prove = leggiFoglio('prove');
  [...corr, ...stat, ...conv, ...prove].forEach((r) => { if (!noti.has(r.misura)) throw new Error(`${r._dove}: misura sconosciuta "${r.misura}"`); });
  t.misure = misure.map((m) => {
    const o = { id: m.id, nome: m.nome, trasformazione: m.trasformazione };
    if (!m.decimali) throw new Error(`${m._dove}: decimali vuoto (numero, oppure "nessuno")`);
    o.decimali = m.decimali === 'nessuno' ? null : num(m.decimali, m._dove);
    ['min', 'max', 'verso'].forEach((k) => { if (m[k]) o[k] = num(m[k], m._dove); });
    if (m.richiede) o.richiede = m.richiede.split(',').map((x) => x.trim());
    const di = (l) => l.filter((r) => r.misura === m.id);
    if (di(corr).length) o.correzioni = di(corr).map((r) => Object.assign(fascia(r), { correzione: num(r.correzione, r._dove) }));
    if (di(stat).length) o.statistiche = di(stat).map((r) => Object.assign(fascia(r), { media: num(r.media, r._dove), ds: num(r.ds, r._dove) }));
    // opzioni: "0|1|2" oppure "testo=valore|testo=valore"
    const opzioni = (s, dove) => s.split('|').map((x) => {
      const i = x.lastIndexOf('=');
      const testo = (i < 0 ? x : x.slice(0, i)).trim();
      const valore = num((i < 0 ? x : x.slice(i + 1)).trim(), dove);
      if (!testo || valore == null) throw new Error(`${dove}: opzione non valida "${x}"`);
      return { testo, valore };
    });
    if (m.opzioni) o.opzioni = opzioni(m.opzioni, m._dove);
    if (di(prove).length) {
      o.prove = { elementi: di(prove).map((r) => {
        const e = { id: r.prova, nome: r.nome || r.prova };
        if (r.opzioni) e.opzioni = opzioni(r.opzioni, r._dove);
        ['min', 'max'].forEach((k) => { if (r[k]) e[k] = num(r[k], r._dove); });
        return e;
      }) };
    }
    o.conversioni = di(conv).map((r) => {
      if (!r.tipo || !r.risultato || !r.op1) throw new Error(`${r._dove}: tipo, op1 e risultato sono obbligatori`);
      const c = Object.assign({ tipo: r.tipo }, fascia(r), { op1: operatore(r.op1), val1: num(r.val1, r._dove), op2: operatore(r.op2), val2: num(r.val2, r._dove), risultato: r.risultato, interpretazione: r.interpretazione });
      if (c.val1 == null || (c.op2 && c.val2 == null)) throw new Error(`${r._dove}: limite mancante`);
      if (r.livello) {
        if (!['norma', 'limite', 'alterato'].includes(r.livello)) throw new Error(`${r._dove}: livello non ammesso`);
        c.livello = r.livello;
      }
      return c;
    });
    return o;
  });
  return t;
}

function genera(cartella) {
  const speciali = path.join(radice, 'fogli', cartella, 'speciali.js');
  return `// GENERATO da fogli/${cartella}/ con tools/converti.js: non modificare a mano.
(function (NS) {
const scheda = ${JSON.stringify(scheda(cartella), null, 1)};
${fs.existsSync(speciali) ? fs.readFileSync(speciali, 'utf8').trim() + '\n' : ''}NS.core.registro.registra(scheda);
})(globalThis.NS);
`;
}
const cartelle = () => fs.readdirSync(path.join(radice, 'fogli')).filter((x) => !x.startsWith('_')).sort();
module.exports = { csv, num, genera, cartelle };

if (require.main === module) {
  (process.argv.slice(2).length ? process.argv.slice(2) : cartelle()).forEach((c) => {
    fs.writeFileSync(path.join(radice, 'norme', c + '.js'), genera(c));
    console.log('Generato norme/' + c + '.js (aggiungere la riga in index.html se è nuovo)');
  });
}
