/* Kategori sayfası: solda flash card, sağda "nasıl çalışır / neyi geliştirir" açıklaması.
   Sayfa body[data-kat] ile hangi kategori olduğunu bildirir. */
(function (M) {
  'use strict';
  var kat = document.body.dataset.kat, k = M.kategori(kat), host = document.getElementById('moduller');
  if (!k || !host) return;
  var kok = M.kok(), liste = M.kategoriModulleri(kat);

  var ad = document.getElementById('k-ad'), acik = document.getElementById('k-aciklama'), say = document.getElementById('k-sayi');
  if (ad) ad.textContent = k.ad;
  if (acik) acik.textContent = k.aciklama;
  if (say) say.innerHTML = '<li>' + liste.length + ' modül</li>' + (kat === 'sinav' ? '<li>Kılavuzlara dayalı ağırlıklar</li><li>Ayrıntılı sonuç</li>' : '<li>Kolaydan zora sıralı</li><li>Keşfet · Öğren · Test</li>');

  host.innerHTML = liste.map(function (m) {
    var no = (m.no < 10 ? '0' : '') + m.no;
    return '<article class="satir k-' + kat + '">' +
      '<div class="kart-kolon">' + M.kart(m, kok, { yigin: true }) + '</div>' +
      '<div class="satir-metin">' +
      '<p class="satir-sira"><b>' + no + '</b> · ' + m.seviye + ' <span class="durum' + (m.hazir ? ' durum--hazir' : '') + '">' + (m.hazir ? 'Hazır' : 'Yakında') + '</span></p>' +
      '<h2>' + m.ad + '</h2>' +
      '<p class="ozet">' + m.nasil + '</p>' +
      (kat === 'sinav' ? '' : '<ol class="asamalar" aria-label="Modül aşamaları"><li><b>Keşfet</b><span>Dokun, dinle, dene</span></li><li><b>Öğren</b><span>Kuralı adım adım gör</span></li><li><b>Test et</b><span>Puan ve hata analizi</span></li></ol>') +
      '<div><h3 class="mini-baslik">Neyi geliştirir?</h3><ul class="cipler">' +
      m.gelistirir.map(function (g) { return '<li class="cip">' + g + '</li>'; }).join('') + '</ul></div>' +
      '<p class="sinavda"><b>Sınavda:</b> ' + m.sinavda + '</p>' +
      '<a class="dugme-ince" href="' + kok + 'moduller/' + m.kat + '/' + m.id + '.html">' + (m.hazir ? 'Modüle git' : 'Önizle') + '</a>' +
      '</div></article>';
  }).join('');
})(window.MHA);
