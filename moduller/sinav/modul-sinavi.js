/* Sınav 01 · Modül Mini Sınavı */
(function (M) {
  'use strict';
  M.modulBaslik(['8 soru', 'Sınav düzeni', 'Alt beceri analizi']);
  var host = M.$('#m-icerik'), ADET = 8, SURE = { 'sanal-dikte': 150, 'ritim-dikte': 75, 'ezgi-tekrari': 75, 'ritim-tekrari': 60, 'dort-ses': 60 };
  var ad0 = (location.hash || '').slice(1), st = { modul: M.Soru[ad0] ? ad0 : M.depo.oku('mini-modul', 'aralik'), sv: M.depo.oku('mini-seviye', 0), sure: M.depo.oku('mini-sure', false) };
  if (!M.Soru[st.modul]) st.modul = 'aralik';
  function adet() { return st.modul === 'sanal-dikte' ? 4 : ADET; }
  function dugmeler(kat) { return '<div class="sinav-sec"><h2 class="mini-baslik">' + M.kategori(kat).ad + '</h2><div class="sinav-izgara k-' + kat + '" role="radiogroup" aria-label="' + M.kategori(kat).ad + '">' + M.kategoriModulleri(kat).map(function (m) { return '<button type="button" class="sinav-mod" role="radio" data-m="' + m.id + '" aria-checked="' + (m.id === st.modul) + '"><small>' + (m.no < 10 ? '0' : '') + m.no + '</small>' + M.kacis(m.ad) + '</button>'; }).join('') + '</div></div>'; }
  function kurulum() {
    M.Ses.durdur();
    host.innerHTML = '<div class="sinav-kur"><p class="yonerge">Bir modül ve düzey seç. Sınavda doğru cevaplar sonunda gösterilir; her soruda en çok iki dinleme hakkın var.</p>' + dugmeler('melodik') + dugmeler('ritmik') +
      '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Düzey</span><div class="secici" role="radiogroup" aria-label="Düzey">' + ['Temel', 'Orta', 'İleri'].map(function (x, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === st.sv) + '">' + x + '</button>'; }).join('') + '</div></div>' +
      '<div class="arac-grup"><span class="arac-et">Süre</span><div class="secici"><button type="button" class="cip-dugme" role="switch" id="s-sure" aria-checked="' + !!st.sure + '">Süre sınırı</button></div></div><div class="arac-grup"><span class="arac-et arac-et--gizli">Anahtar</span><div id="s-anahtar"></div></div><div class="arac-grup"><div id="s-enst" class="arac-enst"></div></div></div>' +
      '<div class="baslat-seridi"><p><b>' + adet() + ' soru</b> · ' + M.kacis(M.modul(st.modul).ad) + ' · ' + ['Temel', 'Orta', 'İleri'][st.sv] + (st.sure ? ' · ' + M.SinavMotoru.sureYaz(adet() * (SURE[st.modul] || 40)) + ' süre' : '') + '</p><button type="button" class="dugme dugme--kat" id="s-basla">Sınava başla →</button></div></div>';
    M.$$('[data-m]', host).forEach(function (b) { b.addEventListener('click', function () { st.modul = b.dataset.m; M.depo.yaz('mini-modul', st.modul); kurulum(); }); });
    M.$$('[data-s]', host).forEach(function (b) { b.addEventListener('click', function () { st.sv = +b.dataset.s; M.depo.yaz('mini-seviye', st.sv); kurulum(); }); });
    M.$('#s-sure', host).addEventListener('click', function () { st.sure = !st.sure; M.depo.yaz('mini-sure', st.sure); kurulum(); });
    M.AnahtarSecici.kur(M.$('#s-anahtar', host), { baslangic: M.depo.oku('anahtar', 'sol'), degisti: function (id) { M.depo.yaz('anahtar', id); } }); M.EnstrumanSecici.kur(M.$('#s-enst', host), { kompakt: true });
    M.$('#s-basla', host).addEventListener('click', basla);
  }
  function basla() {
    var m = M.modul(st.modul), l = []; for (var i = 0; i < adet(); i++) l.push({ modul: st.modul, ad: m.ad, puan: 1, sv: st.sv, ayar: {} });
    M.SinavMotoru.kur(host, { sorular: l, hak: st.modul === 'sanal-dikte' ? 6 : 2, sure: st.sure ? adet() * (SURE[st.modul] || 40) : 0, bitti: sonuc });
  }
  function sonuc(l, sn) {
    var top = l.reduce(function (t, r) { return t + r.puan; }, 0), oran = top / l.length, alt = {}, m = M.modul(st.modul); l.forEach(function (r) { if (r.sorulmadi) return; var a = alt[r.alt] || [0, 0]; alt[r.alt] = [a[0] + r.puan, a[1] + 1]; });
    var ks = Object.keys(alt).sort(function (a, b) { return alt[a][0] / alt[a][1] - alt[b][0] / alt[b][1]; }), z = ks[0], yol = '../' + m.kat + '/' + m.id + '.html';
    host.innerHTML = '<div class="sinav-kur"><div class="sonuc"><p class="adim-sayac">' + M.kacis(m.ad) + ' · ' + ['Temel', 'Orta', 'İleri'][st.sv] + ' · ' + M.SinavMotoru.sureYaz(sn) + '</p><div class="buyuk">%' + Math.round(oran * 100) + '</div>' + M.yildizHtml(M.yildiz(oran)) +
      '<p>' + M.puanYaz(top) + ' / ' + l.length + ' soru.</p>' + (z ? '<div class="alt-cubuklar">' + ks.map(function (k) { return M.altCubuk(k, alt[k][0] / alt[k][1], M.puanYaz(alt[k][0]) + ' / ' + alt[k][1]); }).join('') + '</div><p class="sonuc-not">' + (alt[z][0] / alt[z][1] >= 0.8 ? 'Belirgin bir zayıf nokta yok; bir üst düzeyi deneyebilirsin.' : 'En çok çalışman gereken: <b>' + M.kacis(z) + '</b>.') + '</p>' : '') +
      '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="r-tekrar">Yeni sınav</button><a class="dugme dugme--cizgi" href="' + yol + '#ogren">Modülü çalış</a><a class="dugme dugme--cizgi" href="zayif-alan.html">Zayıf alan raporu</a></div></div>' + M.SinavMotoru.inceleme(l) + '</div>';
    M.$('#r-tekrar', host).addEventListener('click', kurulum);
  }
  kurulum();
})(window.MHA);
