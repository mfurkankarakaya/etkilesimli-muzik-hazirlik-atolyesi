/* Geçici modül sayfası iskeleti: gerçek modül yazıldığında ilgili sayfa kendi betiğiyle bunun yerini alır. */
(function (M) {
  'use strict';
  var m = M.modul(document.body.dataset.mod), host = document.getElementById('m-icerik');
  if (!m || !host) return;
  var k = M.kategori(m.kat), kok = M.kok(), liste = M.kategoriModulleri(m.kat), i = liste.indexOf(m);

  document.getElementById('m-kicker').textContent = k.ad + ' · Modül ' + (m.no < 10 ? '0' : '') + m.no;

  M.heroRozet([m.seviye + ' seviye', '7 enstrüman', 'Keşfet · Öğren · Test']);
  var onceki = liste[i - 1], sonraki = liste[i + 1];
  host.innerHTML =
    '<div class="mod-panel">' +
    '<section class="mod-mod"><h3>Keşfet</h3><p>Konuyu dinleyerek ve dokunarak tanıyın; örnekler ve ipuçları burada olacak.</p></section>' +
    '<section class="mod-mod"><h3>Öğren</h3><p>Kuralı adım adım, sizin seçtiğiniz enstrümanla duyarak pekiştirin.</p></section>' +
    '<section class="mod-mod"><h3>Test Et</h3><p>Sınav düzenine yakın sorular, anında puan ve hata analizi.</p></section></div>' +
    '<p class="mod-bilgi">Bu modülün etkileşimli içeriği yapım aşamasında.</p>' +
    '<div class="mod-gezin">' +
    '<a class="dugme-ince" href="' + kok + 'kategoriler/' + m.kat + '.html">← ' + k.ad + '</a>' +
    (sonraki ? '<a class="dugme-ince" href="' + sonraki.id + '.html">Sonraki: ' + sonraki.ad + ' →</a>' : '') +
    '</div>';
  void onceki;
})(window.MHA);
