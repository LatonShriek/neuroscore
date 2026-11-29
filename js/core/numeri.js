// Lettura e arrotondamento dei numeri.
(function (NS) {
  // Accetta la virgola decimale. Vuoto o testo non numerico -> null (mai 0).
  function leggi(v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    const s = String(v == null ? '' : v).trim().replace(',', '.').replace('−', '-');
    return /^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(s) ? Number(s) : null;
  }
  // Metà lontano da zero. decimali null = nessun arrotondamento.
  function arrotonda(x, decimali) {
    if (decimali == null) return x;
    const f = Math.pow(10, decimali);
    return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f;
  }
  NS.core.numeri = { leggi, arrotonda };
})(globalThis.NS);
