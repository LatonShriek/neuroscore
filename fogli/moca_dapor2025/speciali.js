// Equazioni della tabella 4 (Dapor et al., 2025), come stampate.
const eta = (d) => Math.log(100 - Math.floor(d.eta)) - 3.608;
const scol = (d) => Math.sqrt(d.scol) - 3.602;
const perSesso = (d, f, m) => (d.sesso === 'F' ? f : d.sesso === 'M' ? m : NaN);
const formule = {
  tot: (g, d) => g - 3.485 * eta(d) - 1.914 * scol(d),
  mis: (g, d) => g - 2.681 * eta(d) - 0.594 * scol(d) + perSesso(d, -0.687, 0.687),
  v: (g, d) => g - 0.576 * eta(d) - 0.215 * scol(d),
  a: (g, d) => g - 0.459 * eta(d) - 0.352 * scol(d) + perSesso(d, 0.198, -0.198),
  l: (g, d) => g - 0.344 * eta(d) - 0.297 * scol(d),
  e: (g, d) => g - 0.462 * eta(d) - 0.737 * scol(d),
  dr: (g, d) => g + 0.043 * (Math.floor(d.eta) - 56.355) - 0.212 * scol(d),
  o: (g, d) => g - 0.298 * eta(d),
};
// Fuori dal campione normativo (18-99 anni, scolarità 1-30): N/D.
const coperto = (d) => Math.floor(d.eta) >= 18 && Math.floor(d.eta) <= 99 && d.scol >= 1 && d.scol <= 30;
scheda.misure.forEach((m) => { m.formula = (g, d) => (coperto(d) ? formule[m.id](g, d) : NaN); });
