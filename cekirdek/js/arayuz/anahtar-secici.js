/* Anahtar seçici: Sol (varsayılan), Fa, Do. Do seçilince Alto (varsayılan) / Tenor alt seçimi görünür. */
(function (M) {
  'use strict';
  var IKON = {
    sol: { vb: '-1.5 -4.5 2.8 7.8', g: 'sol' },
    fa: { vb: '-1.2 -1.2 2.9 4.1', g: 'fa' },
    do: { vb: '-1.2 -2.2 2.9 4.4', g: 'alto' }
  };
  function ikon(k) { return '<svg class="anahtar-ikon" viewBox="' + IKON[k].vb + '" aria-hidden="true" focusable="false">' + M.Glifler.anahtar[IKON[k].g].g + '</svg>'; }

  M.AnahtarSecici = {
    /* secenek: { baslangic: 'sol'|'fa'|'alto'|'tenor', degisti(id) } */
    kur: function (kap, secenek) {
      var o = secenek || {}, deger = o.baslangic || 'sol', doTur = deger === 'tenor' ? 'tenor' : 'alto';
      kap.innerHTML =
        '<div class="secici" role="radiogroup" aria-label="Anahtar">' +
        ['sol', 'fa', 'do'].map(function (k) {
          return '<button type="button" class="cip-dugme cip-dugme--anahtar" role="radio" data-k="' + k + '" aria-checked="false">' + ikon(k) + '<span>' + (k === 'do' ? 'Do' : k === 'sol' ? 'Sol' : 'Fa') + '</span></button>';
        }).join('') + '</div>' +
        '<div class="secici secici--alt" role="radiogroup" aria-label="Do anahtarı türü" hidden>' +
        '<button type="button" class="cip-dugme cip-dugme--kucuk" role="radio" data-t="alto" aria-checked="false">Alto</button>' +
        '<button type="button" class="cip-dugme cip-dugme--kucuk" role="radio" data-t="tenor" aria-checked="false">Tenor <small>ileri</small></button></div>';
      var ana = M.$$('[data-k]', kap), alt = M.$$('[data-t]', kap), altKutu = M.$('.secici--alt', kap);

      function ciz() {
        var k = deger === 'sol' ? 'sol' : deger === 'fa' ? 'fa' : 'do';
        ana.forEach(function (d) { var on = d.dataset.k === k; d.setAttribute('aria-checked', String(on)); d.tabIndex = on ? 0 : -1; });
        alt.forEach(function (d) { var on = d.dataset.t === doTur; d.setAttribute('aria-checked', String(on)); d.tabIndex = on ? 0 : -1; });
        altKutu.hidden = k !== 'do';
      }
      function ayarla(id, sessiz) {
        deger = id; if (id === 'alto' || id === 'tenor') doTur = id;
        ciz(); if (!sessiz && o.degisti) o.degisti(deger);
      }
      ana.forEach(function (d) {
        d.addEventListener('click', function () { ayarla(d.dataset.k === 'do' ? doTur : d.dataset.k); });
      });
      alt.forEach(function (d) { d.addEventListener('click', function () { ayarla(d.dataset.t); }); });
      kap.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!k || !e.target.matches('[data-k],[data-t]')) return;
        e.preventDefault();
        var grup = e.target.matches('[data-k]') ? ana : alt, i = grup.indexOf(e.target), h = grup[(i + k + grup.length) % grup.length];
        h.focus({ preventScroll: true }); h.click();
      });
      ciz();
      return { get deger() { return deger; }, ayarla: function (id) { ayarla(id, true); } };
    }
  };
})(window.MHA);
