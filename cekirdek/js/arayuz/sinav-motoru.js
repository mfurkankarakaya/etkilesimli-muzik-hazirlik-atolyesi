/* Sınav motoru: soru listesini sınav düzeninde sorar (doğru cevap gösterilmez), sonunda puanlar ve istatistiğe yazar.
   M.SinavMotoru.kur(host, { ad, sorular: [{ modul, ad, puan, sv, ayar }], hak, sure (sn, 0 = yok), geri(), bitti(sonuclar) }) */
(function (M) {
  'use strict';
  function sureYaz(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + s % 60; }
  M.SinavMotoru = {
    kur: function (host, o) {
      var n = 0, sonuclar = [], alan = null, onceki = {}, t0 = performance.now(), saat = null, bitti = false, q = null;
      M.Ses.baslat();
      host.innerHTML = '<div class="sinav-ust"><div><b id="x-ad"></b><span id="x-sira"></span></div><div class="ilerleme" aria-hidden="true"><i id="x-bar"></i></div><span class="sinav-saat" id="x-saat" role="timer"></span><button type="button" class="dugme-ince" id="x-cik">Sınavı bitir</button></div>' +
        '<div class="quiz"><div class="quiz-sol"><div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div><button type="button" class="dugme dugme--cizgi" id="x-bos">Boş bırak</button><button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div><div class="tahta" id="q-tahta"></div></div><div class="quiz-sag" id="q-sag"></div></div>';
      var gbEl = M.$('#q-gb', host), ileri = M.$('#q-ileri', host), bos = M.$('#x-bos', host), cik = M.$('#x-cik', host), cikOnay = null;
      function gb(t) { gbEl.className = 'geri-bildirim'; gbEl.innerHTML = t; }
      function soru() {
        if (alan) alan.yokEt(); var s = o.sorular[n], ayar = Object.assign({ anahtar: M.depo.oku('anahtar', 'sol') }, s.ayar || {}), T = M.Soru[s.modul];
        M.Enstruman.yeniSoru(); q = T.uret(s.sv, onceki[s.modul], ayar); onceki[s.modul] = q;
        M.$('#x-ad', host).textContent = s.ad; M.$('#x-sira', host).textContent = 'Soru ' + (n + 1) + ' / ' + o.sorular.length + (o.puanli ? ' · ' + s.puan + ' puan' : ''); M.$('#x-bar', host).style.width = n / o.sorular.length * 100 + '%';
        ileri.hidden = true; bos.hidden = false; gb('');
        alan = M.SoruAlani.kur({ tahta: M.$('#q-tahta', host), sag: M.$('#q-sag', host), gb: gb, ayar: ayar, seviye: s.sv, sinav: true, hak: o.hak, sonuc: function (r) { kaydet(r.puan, r.metin); } });
        T.goster(q, alan);
      }
      function kaydet(p, metin) {
        var s = o.sorular[n]; sonuclar.push({ s: s, puan: p, metin: metin, alt: q.alt || s.ad });
        gb('Cevabın kaydedildi.'); gbEl.classList.add('kayit'); bos.hidden = true; ileri.hidden = false; ileri.textContent = n + 1 >= o.sorular.length ? 'Sınavı tamamla →' : 'Sonraki →'; ileri.focus({ preventScroll: true });
      }
      function sonraki() { n++; if (n >= o.sorular.length) bitir(); else soru(); }
      function bitir() {
        if (bitti) return; bitti = true; clearInterval(saat); document.removeEventListener('keydown', tus); if (alan) alan.yokEt(); M.Ses.durdur();
        while (sonuclar.length < o.sorular.length) { var s = o.sorular[sonuclar.length]; sonuclar.push({ s: s, puan: 0, bos: true, sorulmadi: true, metin: 'Yanıtlanmadı.', alt: s.ad }); }
        var g = {}; sonuclar.forEach(function (r) { if (r.sorulmadi) return; var k = g[r.s.modul] = g[r.s.modul] || { d: 0, n: 0, alt: {} }, a = k.alt[r.alt] || [0, 0]; k.d += r.puan; k.n++; k.alt[r.alt] = [a[0] + r.puan, a[1] + 1]; });
        Object.keys(g).forEach(function (m) { M.Istatistik.yaz(m, g[m].d, g[m].n, g[m].alt); });
        o.bitti(sonuclar, (performance.now() - t0) / 1000);
      }
      bos.addEventListener('click', function () { if (alan.kilit) return; alan.sonuc({ puan: 0, metin: 'Boş bırakıldı.' }); sonuclar[sonuclar.length - 1].bos = true; });
      ileri.addEventListener('click', sonraki);
      cik.addEventListener('click', function () { if (cikOnay) { clearTimeout(cikOnay); bitir(); return; } cik.textContent = 'Emin misin? Bitir'; cikOnay = setTimeout(function () { cikOnay = null; cik.textContent = 'Sınavı bitir'; }, 3500); });
      function tus(e) { if (e.ctrlKey || e.metaKey || e.altKey || !alan) return; if (alan.kilit) { if (e.key === 'Enter' && !/^(BUTTON|A)$/.test(e.target.tagName)) { e.preventDefault(); sonraki(); } return; } alan.klavyeOlayi(e); }
      document.addEventListener('keydown', tus);
      function saatYaz() { var g = (performance.now() - t0) / 1000, el = M.$('#x-saat', host); if (!el) return; el.textContent = o.sure ? 'Kalan ' + sureYaz(o.sure - g) : 'Süre ' + sureYaz(g); el.classList.toggle('az', !!o.sure && o.sure - g < 60); if (o.sure && g >= o.sure) bitir(); }
      saat = setInterval(saatYaz, 500); saatYaz(); soru();
    },
    sureYaz: sureYaz,
    /* Soru soru inceleme listesi */
    inceleme: function (l) {
      return '<details class="inceleme"><summary>Cevaplarını tek tek incele</summary><ol>' + l.map(function (r) { var y = Math.round(r.puan * 100); return '<li class="' + (y >= 80 ? 'iyi' : y >= 40 ? 'orta' : 'zayif') + '"><b>' + M.kacis(r.s.ad) + '</b><em>' + (r.bos ? 'boş' : '%' + y) + '</em><p>' + r.metin + '</p></li>'; }).join('') + '</ol></details>';
    }
  };
})(window.MHA);
