/* Sınav 02 · Karma Deneme */
(function (M) {
  'use strict';
  M.modulBaslik(['3 kurum profili', 'Kılavuz ağırlıkları', '100 üzerinden puan']);
  var host = M.$('#m-icerik'), st = { p: M.depo.oku('deneme-profil', 'gsl'), sv: null, hak: null };
  function prof() { return M.PROFILLER.filter(function (x) { return x.id === st.p; })[0] || M.PROFILLER[0]; }
  function kurulum() {
    M.Ses.durdur(); var p = prof(), sv = st.sv == null ? p.seviye : st.sv, hak = st.hak == null ? p.hak : st.hak, top = M.profilToplam(p), say = p.madde.reduce(function (t, m) { return t + m.adet; }, 0), son = M.depo.oku('deneme-son-' + p.id, null);
    host.innerHTML = '<div class="sinav-kur"><p class="yonerge">Hedef kurumunu seç. Sorular sınav sırasıyla gelir; doğru cevapları en sonda görürsün.</p><div class="profil-izgara" role="radiogroup" aria-label="Kurum profili">' +
      M.PROFILLER.map(function (x) { return '<button type="button" class="profil" role="radio" data-p="' + x.id + '" aria-checked="' + (x.id === p.id) + '"><b>' + x.ad + '</b><span>' + x.madde.reduce(function (t, m) { return t + m.adet; }, 0) + ' soru · ' + x.madde.map(function (m) { return m.ad; }).filter(function (a, i, L) { return L.indexOf(a) === i; }).length + ' bölüm</span></button>'; }).join('') + '</div>' +
      '<div class="tahta"><table class="dagilim"><thead><tr><th scope="col">Bölüm</th><th scope="col">Soru</th><th scope="col">Puan</th><th scope="col">Ağırlık</th></tr></thead><tbody>' + p.madde.map(function (m) { var t = m.adet * m.puan; return '<tr><th scope="row">' + m.ad + '</th><td>' + m.adet + '</td><td>' + t + '</td><td>%' + M.puanYaz(t / top * 100) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="kaynak">' + p.not + '<br><b>Kaynak:</b> ' + p.kaynak + '. Kurumlar kuralları her yıl değiştirebilir; başvuracağın yılın kılavuzuna mutlaka bak.</p></div>' +
      '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Zorluk</span><div class="secici" role="radiogroup" aria-label="Zorluk">' + ['Temel', 'Orta', 'İleri'].map(function (x, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === sv) + '">' + x + '</button>'; }).join('') + '</div></div>' +
      '<div class="arac-grup"><span class="arac-et">Dinleme hakkı</span><div class="secici" role="radiogroup" aria-label="Dinleme hakkı">' + [1, 2, 3].map(function (x) { return '<button type="button" class="cip-dugme" role="radio" data-h="' + x + '" aria-checked="' + (x === hak) + '">' + x + '</button>'; }).join('') + '</div></div><div class="arac-grup"><div id="s-enst" class="arac-enst"></div></div></div>' +
      '<div class="baslat-seridi"><p><b>' + say + ' soru</b> · ' + p.ad + (son ? ' · Son denemen: <b>' + son.p + ' / 100</b>' : '') + '</p><button type="button" class="dugme dugme--kat" id="s-basla">Denemeye başla →</button></div></div>';
    M.$$('[data-p]', host).forEach(function (b) { b.addEventListener('click', function () { st = { p: b.dataset.p, sv: null, hak: null }; M.depo.yaz('deneme-profil', st.p); kurulum(); }); });
    M.$$('[data-s]', host).forEach(function (b) { b.addEventListener('click', function () { st.sv = +b.dataset.s; kurulum(); }); }); M.$$('[data-h]', host).forEach(function (b) { b.addEventListener('click', function () { st.hak = +b.dataset.h; kurulum(); }); });
    M.EnstrumanSecici.kur(M.$('#s-enst', host), { kompakt: true });
    M.$('#s-basla', host).addEventListener('click', function () { var l = []; p.madde.forEach(function (m) { for (var i = 0; i < m.adet; i++) l.push({ modul: m.soru, ad: m.ad, puan: m.puan, sv: sv, ayar: m.ayar || {} }); }); M.SinavMotoru.kur(host, { sorular: l, hak: hak, puanli: true, bitti: function (r, sn) { sonuc(p, r, sn, sv); } }); });
  }
  function sonuc(p, l, sn, sv) {
    var top = M.profilToplam(p), al = 0, g = []; l.forEach(function (r) { al += r.puan * r.s.puan; var k = g.filter(function (x) { return x.ad === r.s.ad; })[0]; if (!k) { k = { ad: r.s.ad, a: 0, t: 0, m: r.s.modul }; g.push(k); } k.a += r.puan * r.s.puan; k.t += r.s.puan; });
    var yuz = Math.round(al / top * 100), z = g.slice().sort(function (a, b) { return (b.t - b.a) - (a.t - a.a); })[0], zm = M.modul(z.m);
    M.depo.yaz('deneme-son-' + p.id, { p: yuz, t: Date.now() });
    host.innerHTML = '<div class="sinav-kur"><div class="sonuc"><p class="adim-sayac">' + p.ad + ' profili · ' + ['Temel', 'Orta', 'İleri'][sv] + ' · ' + M.SinavMotoru.sureYaz(sn) + '</p><div class="buyuk">' + yuz + ' / 100</div>' + M.yildizHtml(M.yildiz(yuz / 100)) + '<p>' + M.puanYaz(al) + ' / ' + top + ' ham puan.</p><div class="alt-cubuklar">' +
      g.map(function (k) { return M.altCubuk(k.ad, k.a / k.t, M.puanYaz(k.a) + ' / ' + k.t); }).join('') + '</div><p class="sonuc-not">' + (z.t - z.a < 0.01 ? 'Hiç puan kaybetmedin; zorluğu bir düzey artır.' : 'En çok puanı <b>' + M.kacis(z.ad) + '</b> bölümünde kaybettin (' + M.puanYaz(z.t - z.a) + ' puan). Önce buraya çalış.') + ' Bu puan çalışma göstergesidir; gerçek sınavı bir jüri değerlendirir.</p>' +
      '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="r-tekrar">Yeni deneme</button><a class="dugme dugme--cizgi" href="../' + zm.kat + '/' + zm.id + '.html">' + M.kacis(zm.ad) + ' modülü</a><a class="dugme dugme--cizgi" href="zayif-alan.html">Zayıf alan raporu</a></div></div>' + M.SinavMotoru.inceleme(l) + '</div>';
    M.$('#r-tekrar', host).addEventListener('click', kurulum);
  }
  kurulum();
})(window.MHA);
