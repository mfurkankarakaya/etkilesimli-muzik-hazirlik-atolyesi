/* Kabuk: üst bilgi (başlık + imza + gezinme) ve alt bilgi tüm sayfalara tek kaynaktan eklenir. */
(function (M) {
  'use strict';
  var GEZ = [['melodik', 'Melodik', 'Eğitimler'], ['ritmik', 'Ritmik', 'Eğitimler'], ['sinav', 'Sınav', 'Simülasyonu']];

  function kur() {
    var kok = M.kok(), kat = document.body.dataset.kat || '';
    var ust = document.getElementById('ust');
    if (ust) {
      ust.innerHTML =
        '<div class="kap ust-ic">' +
        '<a class="marka" href="' + kok + 'index.html" aria-label="Etkileşimli Müzik Hazırlık Atölyesi, ana sayfa">' +
        '<span class="marka-ust">Etkileşimli</span><span class="marka-ad">Müzik Hazırlık Atölyesi</span></a>' +
        '<nav class="gezinme" aria-label="Kategoriler"><ul>' +
        GEZ.map(function (g) {
          return '<li><a href="' + kok + 'kategoriler/' + g[0] + '.html"' + (g[0] === kat ? ' aria-current="page"' : '') + '>' + g[1] + '<span class="gez-ek">&nbsp;' + g[2] + '</span></a></li>';
        }).join('') + '</ul></nav>' +
        '<div class="imza"><b>Mahmut Furkan KARAKAYA</b><span>Müzik Öğretmeni</span></div></div>';
    }
    var alt = document.getElementById('alt');
    if (alt) alt.innerHTML = '<p class="kap">Mahmut Furkan KARAKAYA tarafından eğitim amaçlı hazırlanmıştır.</p>';
  }
  kur();
})(window.MHA);
