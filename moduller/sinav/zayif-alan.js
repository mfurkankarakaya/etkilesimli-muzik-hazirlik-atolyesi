/* Sınav 03 · Zayıf Alan Raporu */
(function (M) {
  'use strict';
  M.modulBaslik(['Bu cihazda saklanır', 'Son testler ağırlıklı', 'Çalışma önerisi']);
  var host = M.$('#m-icerik'), ESKI = { 'porte-anahtar': 'porte', 'tek-ses': 'tekses', aralik: 'aralik', 'cift-ses': 'cift', 'dizi-tonalite': 'dizi', 'akor-uc-ses': 'akor', 'ezgi-tekrari': 'ezgi' }, emin = null;
  /* Yeni istatistik yoksa 01–07’nin eski “en iyi sonuç” kaydından yararlanılır */
  function veri(m) {
    var k = M.Istatistik.oku()[m.id], b = M.Istatistik.basari(k); if (b != null) return { m: m, b: b, n: M.Istatistik.adet(k), alt: k.alt || {}, son: k.son };
    var on = ESKI[m.id], en = null; if (on) [0, 1, 2].forEach(function (s) { var v = M.depo.oku(on + '-en-iyi-' + s, null); if (v != null) en = Math.max(en || 0, v / 10); });
    return { m: m, b: en, n: 0, alt: {}, eski: en != null };
  }
  function yol(m, s) { return '../' + m.kat + '/' + m.id + '.html' + (s ? '#' + s : ''); }
  function ciz() {
    var hep = M.MODULLER.filter(function (m) { return m.kat !== 'sinav'; }).map(veri), var2 = hep.filter(function (x) { return x.b != null; }), yok = hep.filter(function (x) { return x.b == null; });
    if (!var2.length) { host.innerHTML = '<div class="sinav-kur"><div class="sonuc"><h2>Henüz test sonucun yok</h2><p class="sonuc-not">Bir modülün testini ya da bir deneme çözdüğünde burada hangi alanda güçlü, hangisinde zayıf olduğunu göreceksin.</p><div class="sonuc-eylem"><a class="dugme dugme--kat" href="karma-deneme.html">Karma denemeye git</a><a class="dugme dugme--cizgi" href="modul-sinavi.html">Modül mini sınavı</a></div></div></div>'; return; }
    var sira = var2.slice().sort(function (a, b) { return a.b - b.b; }), z = sira[0], ort = var2.reduce(function (t, x) { return t + x.b; }, 0) / var2.length;
    var altlar = []; var2.forEach(function (x) { Object.keys(x.alt).forEach(function (a) { var v = x.alt[a]; if (v[1] >= 2) altlar.push({ ad: a, m: x.m, o: v[0] / v[1], n: v[1] }); }); }); altlar.sort(function (a, b) { return a.o - b.o; });
    function bolum(kat) { var l = hep.filter(function (x) { return x.m.kat === kat; }); return '<section class="tahta rapor k-' + kat + '"><h2>' + M.kategori(kat).ad + '</h2><div class="alt-cubuklar">' + l.map(function (x) { return x.b == null ? '<div class="alt-cubuk yok"><span>' + M.kacis(x.m.ad) + '</span><i></i><em>denenmedi</em></div>' : M.altCubuk(x.m.ad, x.b, '%' + Math.round(x.b * 100)); }).join('') + '</div></section>'; }
    var iyi = z.b >= 0.85;
    host.innerHTML = '<div class="sinav-kur"><div class="oneri k-' + z.m.kat + '"><div><p class="adim-sayac">' + (iyi ? 'Genel başarın %' + Math.round(ort * 100) : 'En çok zorlandığın modül') + '</p><h2>' + (iyi ? 'Bütün alanlarda güçlüsün' : M.kacis(z.m.ad)) + '</h2><p>' + (iyi ? 'Denediğin modüllerin hepsinde %85 ve üzerindesin. Bir üst düzeye geç ya da karma deneme çöz.' : 'Ağırlıklı başarın <b>%' + Math.round(z.b * 100) + '</b>' + (z.n ? ', ' + z.n + ' soru üzerinden' : ' (en iyi test sonucuna göre)') + '. Önce Öğren adımlarını tekrarla, sonra Temel düzeyde bir mini sınav çöz.') + '</p></div>' +
      '<div class="sonuc-eylem">' + (iyi ? '<a class="dugme dugme--kat" href="karma-deneme.html">Karma deneme →</a>' : '<a class="dugme dugme--kat" href="' + yol(z.m, 'ogren') + '">Modüle git →</a><a class="dugme dugme--cizgi" href="modul-sinavi.html#' + z.m.id + '">Mini sınav</a>') + '</div></div>' +
      '<div class="rapor-izgara">' + bolum('melodik') + bolum('ritmik') + '</div>' +
      '<div class="rapor-izgara"><section class="tahta rapor"><h2>Zayıf alt beceriler</h2>' + (altlar.length ? '<div class="alt-cubuklar">' + altlar.slice(0, 5).map(function (a) { return M.altCubuk(a.ad + ' · ' + a.m.ad, a.o, '%' + Math.round(a.o * 100)); }).join('') + '</div>' : '<p class="sonuc-not">Alt beceri dökümü için en az iki benzer soru çözmen gerekir.</p>') + '</section>' +
      '<section class="tahta rapor"><h2>Bu haftanın planı</h2><ol class="plan">' + sira.filter(function (x) { return x.b < 0.85; }).slice(0, 3).map(function (x) { return '<li><a href="' + yol(x.m, 'ogren') + '">' + M.kacis(x.m.ad) + '</a>: ' + (x.b < 0.5 ? 'Öğren adımlarını baştan bitir, sonra Temel test.' : x.b < 0.7 ? 'Zorlandığın soruları yavaş tempoda tekrarla, testi yinele.' : 'Bir üst düzeyde bir test çöz.') + '</li>'; }).join('') + (yok.length ? '<li>Henüz denemediğin: <a href="' + yol(yok[0].m, 'kesfet') + '">' + M.kacis(yok[0].m.ad) + '</a> ile tanış.</li>' : '') + '<li>Haftanın sonunda bir <a href="karma-deneme.html">karma deneme</a> çöz.</li></ol></section></div>' +
      '<p class="kaynak">Rapor yalnız bu tarayıcıda saklanan sonuçlardan hesaplanır; son testler daha ağırlıklıdır. <button type="button" class="dizi-link" id="r-sil">Sonuçları sıfırla</button></p></div>';
    M.$('#r-sil', host).addEventListener('click', function () { var b = this; if (emin) { clearTimeout(emin); emin = null; M.Istatistik.sil(); ciz(); return; } b.textContent = 'Emin misin? Tümü silinecek, geri alınamaz'; emin = setTimeout(function () { emin = null; b.textContent = 'Sonuçları sıfırla'; }, 4000); });
  }
  ciz();
})(window.MHA);
