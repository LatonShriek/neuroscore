// Copia negli appunti, con ripiego se l'API moderna non è disponibile.
(function (NS) {
  function ripiego(testo, html) {
    const h = (e) => {
      e.clipboardData.setData('text/plain', testo);
      if (html) e.clipboardData.setData('text/html', html);
      e.preventDefault();
    };
    document.addEventListener('copy', h);
    const ok = document.execCommand('copy');
    document.removeEventListener('copy', h);
    return ok;
  }
  async function copia(testo, html) {
    try {
      if (html) {
        await navigator.clipboard.write([new ClipboardItem({
          'text/plain': new Blob([testo], { type: 'text/plain' }),
          'text/html': new Blob([html], { type: 'text/html' }),
        })]);
      } else await navigator.clipboard.writeText(testo);
      return true;
    } catch (e) { return ripiego(testo, html); }
  }
  NS.ui.appunti = { copia };
})(globalThis.NS);
