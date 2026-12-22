/* Ritim yazma paleti: nota ve sus değerlerini sırayla ölçülere yerleştirir. Taşan değer kabul edilmez; kalan süre söylenir.
   M.RitimYazici.kur(kap, { olcu, say, degerler: ['4','8','8.','r4'…], degisti(olculer, tamMi), uyari(metin) }) */
(function (M) {
  'use strict';
  var R = M.Ritim;
  function kalanAd(tik) {
    var q = tik / R.TIK, t = Math.floor(q), k = q - t, KES = { 0.25: '¼', 0.5: '½', 0.75: '¾' };
    return (t || !k ? t : '') + (k ? (KES[k] || '') : '') + ' dörtlük';
  }
  M.RitimYazici = {
    kalanAd: kalanAd,
    kur: function (kap, o) {
      var liste = [], kilit = false, ol = R.OLCU[o.olcu];
      kap.innerHTML = '<div class="palet" role="group" aria-label="Nota ve sus değerleri">' + o.degerler.map(function (d) {
        var e = R.oku(d)[0];
        return '<button type="button" class="palet-dugme" data-d="' + d + '" aria-label="' + R.ad(e) + '" title="' + R.ad(e) + '">' + M.RitimPorte.simge(e) + '</button>';
      }).join('') + '</div><div class="ezgi-eylem palet-eylem"><button type="button" class="dugme-ince" data-is="geri">↶ Geri al</button><button type="button" class="dugme-ince" data-is="sil">✕ Temizle</button><span class="tahta-ipucu" data-kalan aria-live="polite"></span></div>';
      function bol() {
        var out = [], c = [], t = 0;
        liste.forEach(function (e) { c.push(e); t += R.tik(e); if (t === ol.tik) { out.push(c); c = []; t = 0; } });
        if (c.length) out.push(c);
        return out;
      }
      function dolu() { return R.toplam(liste); }
      function tam() { return dolu() === ol.tik * o.say; }
      function kalan() { var d = dolu(); return tam() ? 0 : ol.tik - (d % ol.tik); }
      function yenile(sessiz) {
        var k = kalan(), top = dolu();
        M.$$('.palet-dugme', kap).forEach(function (b) { b.disabled = kilit || R.tik(R.oku(b.dataset.d)[0]) > k; });
        M.$('[data-is="geri"]', kap).disabled = M.$('[data-is="sil"]', kap).disabled = kilit || !liste.length;
        M.$('[data-kalan]', kap).textContent = tam() ? 'Tüm ölçüler doldu.' : (Math.floor(top / ol.tik) + 1) + '. ölçüde kalan: ' + kalanAd(k);
        if (!sessiz && o.degisti) o.degisti(bol(), tam());
      }
      kap.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || b.disabled || kilit) return;
        if (b.dataset.is === 'geri') liste.pop(); else if (b.dataset.is === 'sil') liste = [];
        else if (b.dataset.d) liste.push(R.oku(b.dataset.d)[0]);
        yenile();
      });
      yenile(true);
      return {
        get olculer() { return bol(); }, get tam() { return tam(); },
        geri: function () { if (!kilit && liste.length) { liste.pop(); yenile(); } },
        temizle: function () { liste = []; yenile(); }, ayarla: function (olculer) { liste = [].concat.apply([], olculer.map(R.kopya)); yenile(); },
        kilitle: function (v) { kilit = v; yenile(true); }
      };
    }
  };
})(window.MHA);
