/* Test akışı (08 ve sonrası modüller): ayarlar → 10 soru → sonuç. 01–07 ile aynı düzen ve sınıflar; soru çizimi M.Soru kaydından gelir.
   M.TestAkisi.kur(panel, { on: 'depo-öneki', modul: id, seviyeler: [{ ad, not }], kabuk: () → kabuk, soru, anahtar, enst (false: gizle),
     ekAyar(ayar) → html, ekBagla(panel, ayar, yenile), mesaj: [3★, 1–2★, 0★], yonerge: { ayar, test } }) */
(function (M) {
  'use strict';
  var E = M.Enstruman;
  M.arac = function (anahtarId, enstId) {
    if (!anahtarId && !enstId) return '';
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      (enstId ? '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div>' : '') + '</div>';
  };
  M.yildiz = function (oran) { return oran >= 0.9 ? 3 : oran >= 0.7 ? 2 : oran >= 0.5 ? 1 : 0; };
  M.yildizHtml = function (y) { return '<div class="yildizlar" role="img" aria-label="' + y + ' yıldız">' + '★'.repeat(y) + '<span class="bos">' + '★'.repeat(3 - y) + '</span></div>'; };
  /* yarım puanlar için: 7 → "7", 7.25 → "7,3" */
  M.puanYaz = function (p) { var r = Math.round(p * 10) / 10; return String(r).replace('.', ','); };
  M.modulBaslik = function (rozetler) {
    var m = M.modul(document.body.dataset.mod), k = M.kategori(m.kat);
    M.$('#m-kicker').textContent = k.ad + ' · Modül ' + (m.no < 10 ? '0' : '') + m.no;
    M.heroRozet(rozetler);
    return m;
  };

  M.TestAkisi = {
    kur: function (panel, c) {
      var SORU = c.soru || 10, TUR = M.Soru[c.modul], MOD = M.modul(c.modul), SIRA = M.MODULLER, SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
      var ayar = { seviye: M.clamp(M.depo.oku(c.on + '-test-seviye', 0), 0, c.seviyeler.length - 1), anahtar: M.depo.oku('anahtar', 'sol') }, durum = null, alan = null;
      function yonerge(t) { var k = c.kabuk(); if (k) k.yonerge(t); }
      function kapat() { if (alan) { alan.yokEt(); alan = null; } if (durum) clearTimeout(durum.otomatik); }

      function kurulum() {
        kapat(); durum = null; M.Ses.durdur();
        yonerge((c.yonerge && c.yonerge.ayar) || 'Seviyeni seç, sonra “Teste başla” düğmesine bas.');
        var en = M.depo.oku(c.on + '-en-iyi-' + ayar.seviye, null);
        panel.innerHTML = M.arac(c.anahtar ? 't-anahtar' : null, c.enst === false ? null : 't-enst') +
          '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
          '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
          c.seviyeler.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
          (c.ekAyar ? c.ekAyar(ayar) : '') + '</div></div>' +
          '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + c.seviyeler[ayar.seviye].ad + ' seviye' + (en != null ? ' · En iyi sonucunuz: <b>' + M.puanYaz(en) + ' / ' + SORU + '</b>' : '') + '</p>' +
          '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
        M.$$('[data-s]', panel).forEach(function (b) { b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz(c.on + '-test-seviye', ayar.seviye); kurulum(); }); });
        if (c.anahtar) M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
        if (c.enst !== false) M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
        if (c.ekBagla) c.ekBagla(panel, ayar, kurulum);
        M.$('#t-basla', panel).addEventListener('click', basla);
      }

      function basla() {
        M.Ses.baslat(); yonerge((c.yonerge && c.yonerge.test) || 'Dinle, cevabını ver.');
        durum = { n: 0, dogru: 0, puan: 0, sure: 0, tekrar: 0, alt: {}, onceki: null, t0: 0 };
        panel.innerHTML = M.arac(null, c.enst === false ? null : 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
          '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
          '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div><button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
          '<div class="tahta" id="q-tahta"></div></div><div class="quiz-sag" id="q-sag"></div></div>';
        if (c.enst !== false) M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
        M.$('#q-ileri', panel).addEventListener('click', sonraki);
        soru();
      }
      function gb(t, tur) { var g = M.$('#q-gb', panel); if (!g) return; g.className = 'geri-bildirim' + (tur ? ' ' + tur : ''); g.innerHTML = t; }

      function soru() {
        kapat(); E.yeniSoru();
        var q = TUR.uret(ayar.seviye, durum.onceki, ayar);
        durum.onceki = q; durum.soru = q; durum.t0 = performance.now();
        M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
        M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
        M.$('#q-ileri', panel).hidden = true; gb('');
        alan = M.SoruAlani.kur({ tahta: M.$('#q-tahta', panel), sag: M.$('#q-sag', panel), gb: gb, ayar: ayar, seviye: ayar.seviye, sinav: false, hak: c.hak ? c.hak[ayar.seviye] : 0,
          tekrarlandi: function () { durum.tekrar++; }, sonuc: sonuc });
        TUR.goster(q, alan);
      }
      function sonuc(s) {
        var ok = s.puan >= 0.8, ileri = M.$('#q-ileri', panel), a = durum.soru.alt || MOD.ad, x = durum.alt[a] || [0, 0];
        durum.sure += (performance.now() - durum.t0) / 1000; durum.puan += s.puan; if (ok) durum.dogru++;
        durum.alt[a] = [x[0] + s.puan, x[1] + 1];
        gb(s.metin, ok ? 'dogru' : 'yanlis');
        ileri.hidden = false; ileri.textContent = durum.n + 1 >= SORU ? 'Sonucu gör →' : 'Sonraki →';
        if (ok && s.puan >= 0.999 && s.otomatik !== false && !c.beklet) { var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no) sonraki(); }, s.otomatik || 1700); }
        else ileri.focus({ preventScroll: true });
      }
      function sonraki() {
        if (!durum || !alan || !alan.kilit) return;
        clearTimeout(durum.otomatik); durum.n++;
        if (durum.n >= SORU) bitir(); else soru();
      }
      function bitir() {
        var d = Math.round(durum.puan * 10) / 10, y = M.yildiz(durum.puan / SORU), eski = M.depo.oku(c.on + '-en-iyi-' + ayar.seviye, 0), rekor = d > eski, alt = durum.alt, ort = (durum.sure / SORU).toFixed(0), tk = durum.tekrar;
        if (rekor) M.depo.yaz(c.on + '-en-iyi-' + ayar.seviye, d);
        M.Istatistik.yaz(c.modul, d, SORU, alt);
        kapat(); durum = null; M.Ses.durdur();
        yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
        var ks = Object.keys(alt);
        panel.innerHTML = '<div class="sonuc"><p class="adim-sayac">' + c.seviyeler[ayar.seviye].ad + ' seviye' + (c.anahtar ? ' · ' + M.kacis(M.Perde.ANAHTAR[ayar.anahtar].ad) : '') + '</p>' +
          '<div class="buyuk">' + M.puanYaz(d) + ' / ' + SORU + '</div>' + M.yildizHtml(y) +
          '<p>Soru başına ortalama ' + ort + ' sn' + (tk ? ' · ' + tk + ' kez tekrar dinlendi' : '') + '.' + (rekor ? ' Yeni en iyi sonucunuz!' : (eski ? ' En iyi sonucunuz: ' + M.puanYaz(eski) + ' / ' + SORU + '.' : '')) + '</p>' +
          '<p class="sonuc-not">' + c.mesaj[y === 3 ? 0 : y >= 1 ? 1 : 2] + '</p>' +
          (ks.length > 1 ? '<div class="alt-cubuklar">' + ks.map(function (k) { return M.altCubuk(k, alt[k][0] / alt[k][1], M.puanYaz(alt[k][0]) + ' / ' + alt[k][1]); }).join('') + '</div>' : '') +
          '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
          '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
          (SONRAKI ? '<a class="dugme dugme--cizgi" href="../' + SONRAKI.kat + '/' + SONRAKI.id + '.html">Sıradaki: ' + M.kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
        M.$('#s-tekrar', panel).addEventListener('click', kurulum);
        M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
      }

      document.addEventListener('keydown', function (e) {
        if (!durum || !alan || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
        if (alan.kilit) { if (e.key === 'Enter' && !/^(BUTTON|A)$/.test(e.target.tagName)) { e.preventDefault(); sonraki(); } else if (e.key === 'r' || e.key === 'R') alan.klavyeOlayi(e); return; }
        alan.klavyeOlayi(e);
      });
      document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) kurulum(); });
      kurulum();
    }
  };
  M.altCubuk = function (ad, oran, yazi) {
    var r = oran >= 0.8 ? 'iyi' : oran >= 0.55 ? 'orta' : 'zayif';
    return '<div class="alt-cubuk ' + r + '"><span>' + M.kacis(ad) + '</span><i role="img" aria-label="%' + Math.round(oran * 100) + '"><b style="width:' + Math.max(3, Math.round(oran * 100)) + '%"></b></i><em>' + yazi + '</em></div>';
  };
})(window.MHA);
