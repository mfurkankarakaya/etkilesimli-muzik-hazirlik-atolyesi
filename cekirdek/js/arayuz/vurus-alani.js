/* Vuruş girişi: büyük dokunma alanı (fare, parmak, Boşluk tuşu) ve zamanlama şeridi.
   M.VurusAlani.kur(kap, { etiket, vur(zaman) }) → { ac(bool), yaz(metin), yokEt() }
   M.VurusSerit(beklenen, vurulan, sonuc) → beklenen ve vurulan anları alt alta gösteren SVG metni */
(function (M) {
  'use strict';
  M.VurusAlani = {
    kur: function (kap, o) {
      kap.innerHTML = '<button type="button" class="vurus-alan"><span class="vurus-halka" aria-hidden="true"></span><b></b><small></small></button>';
      var d = M.$('.vurus-alan', kap), b = M.$('b', d), s = M.$('small', d), acik = true, sonra = null;
      b.textContent = o.etiket || 'Dokun'; s.textContent = o.alt || 'Boşluk tuşu, fare ya da parmak';
      function vur(e) {
        if (!acik) return;
        var t = M.Zaman.an(e);
        d.classList.remove('vuruldu'); void d.offsetWidth; d.classList.add('vuruldu');
        clearTimeout(sonra); sonra = setTimeout(function () { d.classList.remove('vuruldu'); }, 160);
        if (o.sesli !== false) { if (!M.Ses.caliyor) M.Ses.oturumAc(); M.Zaman.TINI.tahta(M.Ses.simdi, 0.7); }
        o.vur(t);
      }
      d.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; e.preventDefault(); vur(e); });
      d.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      function tus(e) {
        if (e.code !== 'Space' || e.ctrlKey || e.metaKey || e.altKey || !d.offsetParent) return;
        if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
        if (e.target.tagName === 'BUTTON' && e.target !== d && !acik) return;
        e.preventDefault(); if (!e.repeat) vur(e);
      }
      function birak(e) { if (e.code === 'Space' && d.offsetParent && acik) e.preventDefault(); }
      document.addEventListener('keydown', tus); document.addEventListener('keyup', birak);
      return {
        ac: function (v) { acik = v; d.classList.toggle('kapali', !v); d.setAttribute('aria-disabled', String(!v)); },
        yaz: function (t, alt) { b.textContent = t; if (alt != null) s.textContent = alt; },
        yokEt: function () { document.removeEventListener('keydown', tus); document.removeEventListener('keyup', birak); clearTimeout(sonra); }
      };
    }
  };

  /* beklenen: sn; vurulan: sn; sonuc: M.Ritim.puanla çıktısı (vurulanlar beklenen zamana çevrilerek çizilir) */
  M.VurusSerit = function (beklenen, sonuc) {
    var son = beklenen[beklenen.length - 1] - beklenen[0] || 1, X = function (t) { return 14 + 572 * (t - beklenen[0]) / son; }, C = M.RENK;
    var h = '<svg class="vurus-serit" viewBox="0 0 600 62" role="img" aria-label="Zamanlama: üstte beklenen, altta senin vuruşların"><line x1="8" x2="592" y1="31" y2="31" stroke="#D9D5E3" stroke-width="2"/>';
    beklenen.forEach(function (b, i) {
      h += '<circle cx="' + X(b).toFixed(1) + '" cy="18" r="6" fill="#2B2F45"/>';
      var d = sonuc.sapma[i]; if (d == null) { h += '<path d="M' + (X(b) - 5).toFixed(1) + ' 40l10 10m0-10l-10 10" stroke="' + C.kirmizi + '" stroke-width="3" stroke-linecap="round"/>'; return; }
      h += '<circle cx="' + M.clamp(X(b + d), 7, 593).toFixed(1) + '" cy="45" r="6" fill="' + (sonuc.durum[i] === 'tam' ? C.yesil : sonuc.durum[i] === 'yakin' ? C.turuncu : C.kirmizi) + '"/>';
    });
    return h + '</svg>';
  };
})(window.MHA);
