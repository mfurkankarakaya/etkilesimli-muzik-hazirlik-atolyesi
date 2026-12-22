/* Porte motoru (SVG). Ölçeklenme kuralı: kap genişliğine göre bir "çizgi aralığı" (px) seçilir, viewBox o ölçekte
   hesaplanır; sığmayan notalar yeni satıra (sisteme) geçer. Notalar CSS ile küçültülmez.
   Semboller (anahtar, ♯ ♭ ♮, nota kafası) yol/şekil olarak çizilir; <text> yalnızca Latin harfli nota adı etiketleri içindir.

   Seçenekler:
     anahtar  'sol' | 'fa' | 'alto' | 'tenor'
     notlar   [{ pos, acc (−1|0|1), bekar (bool), renk, etiket, kafa ('dolu'|'bos'), sap (bool) }]
              Üst üste (aynı anda) notalar için bir öğe AKOR olabilir: { akor: [ {pos, acc, renk…}, … ], etiket, renk }
              (tek sap; komşu notalar standart yazıma göre sap boyunca yana kaydırılır, değiştiriciler sütunlara dizilir).
              Çift Ses, Akor/Üç Ses ve Dört Ses modülleri bunu ortak kullanır.
     hayalet  { pos, acc }             yarı saydam önizleme notası
     vurgu    { pos, renk }            vurgulanan çizgi/aralık (örn. anahtarın referans çizgisi)
     yan      [{ pos, metin, renk }]   sağ kenar etiketleri (çizgi numaraları, nota adları)
     pozAralik [min, max]              YALNIZCA küçük kartlarda: dikey kapsamı daraltır (varsayılan her zaman [-6, 14])
     ls                               çizgi aralığını (px) sabitler (küçük kartlar)
     maksYukseklik (px)                yatay telefonda yüksekliği sınırlar
     tikla(pos, olay)  /  uzerinde(pos|null)   etkileşim
     sik      true: sıkı yerleşim (dizi gibi çok notalı satırlar: nota başına daha dar boşluk, dar donanım aralığı)
     donanim  { tur: 1 (♯) | -1 (♭), adet: 0–7 }   anahtardan sonra çizilen donanım (Dizi ve Tonalite, Akor modülleri)
     hayaletImlec                      tikla varken fare altında yarı saydam nota + ek çizgiler (varsayılan açık; false kapatır) */
(function (M) {
  'use strict';
  var LS = 24, H = 12, MUREKKEP = '#2B2F45';
  var STANDART_ARALIK = [-6, 14];   /* 3 alt + 3 üst ek çizgi */

  /* Donanım işaretlerinin porte konumları (anahtara göre): Sol anahtarındaki standart düzen; Do anahtarı −7, Fa anahtarı −14 diyatonik adım kayar. */
  var DON_DIYEZ = [38, 35, 39, 36, 33, 37, 34], DON_BEMOL = [34, 37, 33, 36, 32, 35, 31];
  function donanimPos(anahtar, tur, i) {
    var d = (tur > 0 ? DON_DIYEZ : DON_BEMOL)[i], bot = M.Perde.ANAHTAR[anahtar].bot;
    d -= anahtar === 'fa' ? 14 : anahtar === 'sol' ? 0 : 7;
    var pos = d - bot;
    while (pos > 9) pos -= 7;
    while (pos < 0) pos += 7;
    return pos;
  }
  function cizgi(x1, x2, y, kalin, renk) {
    return '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y + '" y2="' + y + '" stroke="' + (renk || MUREKKEP) + '" stroke-width="' + kalin + '" stroke-linecap="round"/>';
  }
  function kacis(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* Değiştiricileri sütunlara dizer: üstten başlayarak, 6 yarım basamaktan (bir 6'lı) yakın iki işaret aynı sütuna girmez. ns: pos'a göre artan */
  function aksDiz(ns) {
    var son = [], sut = ns.map(function () { return -1; }), adet = 1, i, c;
    for (i = ns.length - 1; i >= 0; i--) {
      if (!(ns[i].acc || ns[i].bekar)) continue;
      for (c = 0; c < son.length && son[c] - ns[i].pos < 6; c++);
      son[c] = ns[i].pos; sut[i] = c; adet = Math.max(adet, c + 1);
    }
    return { sut: sut, adet: adet };
  }

  M.Porte = {
    donanimPos: donanimPos, aksDiz: aksDiz, LS: LS, STANDART_ARALIK: STANDART_ARALIK,   /* ritim-porte.js ile paylaşılan ölçüler */
    kur: function (kap, ilk) {
      var sec = Object.assign({ anahtar: 'sol', notlar: [], hayalet: null, vurgu: null, yan: [], pozAralik: null,
        minLS: 15, maxLS: 19, genisBolen: 20, donanim: null, sik: false, maksYukseklik: null, tikla: null, uzerinde: null, aciklama: 'Porte' }, ilk || {});
      var son = null, sonGenislik = 0, sonUzerinde = null, imlec = null;
      kap.classList.add('porte');

      function ciz() {
        var cw = kap.clientWidth;
        if (cw < 40) return;
        sonGenislik = cw;
        /* "Tek müzik defteri" kuralı: dikey kapsam her zaman en az 3 alt + 3 üst ek çizgi payı kadardır
           (STANDART_ARALIK); içeriğin sığması için porte küçültülmez. pozAralik verilirse kapsam tam olarak odur (yalnızca küçük kartlar). */
        var mn, mx;
        if (sec.pozAralik) { mn = sec.pozAralik[0]; mx = sec.pozAralik[1]; }
        else { mn = STANDART_ARALIK[0]; mx = STANDART_ARALIK[1]; }
        var duz = []; sec.notlar.forEach(function (n) { (n.akor || [n]).forEach(function (x) { duz.push(x); }); });
        duz.forEach(function (n) { mn = Math.min(mn, n.pos); mx = Math.max(mx, n.pos); });
        if (sec.hayalet) { mn = Math.min(mn, sec.hayalet.pos); mx = Math.max(mx, sec.hayalet.pos); }
        /* Alt pay daha geniştir: en alttaki notanın (Sol anahtarında Fa3) altında nota başı ile etiket arasında temiz boşluk kalır. */
        var ustPoz = mx + 1.6, altPoz = mn - 4.0;
        var Hlog = (ustPoz - altPoz) * H;

        /* Çizgi aralığı yalnızca kapsayıcı GENİŞLİĞİNE bağlıdır (masaüstünde sabit = maxLS). Yükseklik sınırı sadece yatay telefon için. */
        var ls = sec.ls || M.clamp(cw / sec.genisBolen, sec.minLS, sec.maxLS);
        var mh = typeof sec.maksYukseklik === 'function' ? sec.maksYukseklik() : sec.maksYukseklik;
        if (mh) ls = Math.min(ls, mh / (Hlog / LS));
        ls = Math.max(ls, 11);
        var olcek = ls / LS, W = cw / olcek;
        var Y = function (pos) { return (ustPoz - pos) * H; };
        var ncol = sec.yan.reduce(function (m, e) { return Math.max(m, (e.sutun || 0) + 1); }, 1);
        var yanVar = sec.yan.length > 0, ilkAks = duz.some(function (n) { return n.acc || n.bekar; });
        var uzunEtiket = sec.notlar.some(function (n) { return n.etiket && String(n.etiket).length > 5; });
        var akorVar = sec.notlar.some(function (n) { return !!n.akor; });
        var aksSutun = sec.notlar.reduce(function (m, n) { return n.akor ? Math.max(m, aksDiz(n.akor.slice().sort(function (a, b) { return a.pos - b.pos; })).adet) : m; }, 1);
        var dAdet = sec.donanim && sec.donanim.adet ? sec.donanim.adet : 0, dSp = sec.sik ? 15 : 19, dGen = dAdet ? dAdet * dSp + 18 : 0;
        var X0 = (sec.sik ? 122 : 132) + dGen + (ilkAks ? 24 : 0) + (aksSutun - 1) * 22, SAG = 44 + (yanVar ? 66 + (ncol - 1) * 84 : 0), kullanilir = W - X0 - SAG, AD = (sec.sik ? 60 : 74) + (uzunEtiket ? 30 : 0) + (ilkAks ? 10 : 0) + (akorVar ? 26 : 0) + (aksSutun - 1) * 22;
        var kapasite = Math.max(1, Math.floor(kullanilir / AD));
        var XE = W - (yanVar ? SAG - 14 : 16);
        var gl = M.Glifler.anahtar[sec.anahtar], ak = M.Perde.ANAHTAR[sec.anahtar];

        /* Notaları satırlara böl */
        var gruplar = [];
        if (!sec.notlar.length) gruplar.push([]);
        for (var i = 0; i < sec.notlar.length; i += kapasite) gruplar.push(sec.notlar.slice(i, i + kapasite));

        function nota(n, x, saydam) {
          var y = Y(n.pos), col = n.renk || MUREKKEP, s = '<g' + (saydam ? ' opacity=".35"' : '') + '>', p;
          for (p = -2; p >= n.pos; p -= 2) s += cizgi(x - 26, x + 26, Y(p), 2.6);
          for (p = 10; p <= n.pos; p += 2) s += cizgi(x - 26, x + 26, Y(p), 2.6);
          if (n.acc || n.bekar) {
            s += '<g transform="translate(' + (x - 38) + ' ' + y + ')" color="' + col + '">' +
              (n.acc > 0 ? M.Glifler.diyez : n.acc < 0 ? M.Glifler.bemol : M.Glifler.bekar) + '</g>';
          }
          var bos = n.kafa === 'bos';
          s += '<ellipse cx="' + x + '" cy="' + y + '" rx="14.5" ry="10.5" transform="rotate(-22 ' + x + ' ' + y + ')" fill="' + (bos ? '#fff' : col) + '" stroke="' + col + '" stroke-width="' + (bos ? 3.6 : 0) + '"/>';
          if (n.sap !== false) {
            var yukari = n.pos < 4, sx = yukari ? x + 13 : x - 13, sy = yukari ? y - 74 : y + 74;
            s += '<line x1="' + sx + '" x2="' + sx + '" y1="' + (y + (yukari ? -3 : 3)) + '" y2="' + sy + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
          }
          if (n.etiket) s += '<text x="' + x + '" y="' + (Hlog - 7) + '" text-anchor="middle" font-size="' + (String(n.etiket).length > 5 ? 18 : 24) + '" font-weight="600" fill="' + col + '" font-family="system-ui,Segoe UI,Roboto,Noto Sans,DejaVu Sans,sans-serif">' + kacis(n.etiket) + '</text>';
          return s + '</g>';
        }

        /* Üst üste notalar (akor): tek sap, komşu notalar sapın iki yanına, değiştiriciler sütunlara */
        function akor(c, x, saydam) {
          var ns = c.akor.slice().sort(function (a, b) { return a.pos - b.pos; }), uzak = ns[0].pos, i, p, k;
          ns.forEach(function (n) { if (Math.abs(n.pos - 4) > Math.abs(uzak - 4)) uzak = n.pos; });
          var yukari = uzak < 4, kay = ns.map(function () { return 0; });
          if (yukari) { for (i = 1; i < ns.length; i++) if (ns[i].pos - ns[i - 1].pos === 1 && !kay[i - 1]) kay[i] = 1; }
          else { for (i = ns.length - 2; i >= 0; i--) if (ns[i + 1].pos - ns[i].pos === 1 && !kay[i + 1]) kay[i] = -1; }
          var solaKayan = kay.some(function (v) { return v < 0; }), ak = aksDiz(ns), col = c.renk || MUREKKEP;
          var s = '<g' + (saydam ? ' opacity=".35"' : '') + '>';
          ns.forEach(function (n, j) {
            var hx = x + kay[j] * 27;
            for (p = -2; p >= n.pos; p -= 2) s += cizgi(hx - 26, hx + 26, Y(p), 2.6);
            for (p = 10; p <= n.pos; p += 2) s += cizgi(hx - 26, hx + 26, Y(p), 2.6);
          });
          ns.forEach(function (n, j) {
            var hx = x + kay[j] * 27, y = Y(n.pos), nc = n.renk || col, bos = n.kafa === 'bos';
            if (ak.sut[j] >= 0) s += '<g transform="translate(' + (x - 38 - ak.sut[j] * 22 - (solaKayan ? 27 : 0)) + ' ' + y + ')" color="' + nc + '">' +
              (n.acc > 0 ? M.Glifler.diyez : n.acc < 0 ? M.Glifler.bemol : M.Glifler.bekar) + '</g>';
            s += '<ellipse cx="' + hx + '" cy="' + y + '" rx="14.5" ry="10.5" transform="rotate(-22 ' + hx + ' ' + y + ')" fill="' + (bos ? '#fff' : nc) + '" stroke="' + nc + '" stroke-width="' + (bos ? 3.6 : 0) + '"/>';
          });
          if (c.sap !== false) {
            var sx = yukari ? x + 13 : x - 13, ya = Y(ns[ns.length - 1].pos), yb = Y(ns[0].pos);
            s += '<line x1="' + sx + '" x2="' + sx + '" y1="' + (yukari ? yb : ya) + '" y2="' + (yukari ? ya - 74 : yb + 74) + '" stroke="' + col + '" stroke-width="3" stroke-linecap="round"/>';
          }
          var et = c.etiket != null ? c.etiket : ns.map(function (n) { return n.etiket; }).filter(Boolean).join('–');
          if (et) s += '<text x="' + x + '" y="' + (Hlog - 7) + '" text-anchor="middle" font-size="' + (String(et).length > 5 ? 18 : 24) + '" font-weight="600" fill="' + col + '" font-family="system-ui,Segoe UI,Roboto,Noto Sans,DejaVu Sans,sans-serif">' + kacis(et) + '</text>';
          return s + '</g>';
        }

        var html = gruplar.map(function (grup, gi) {
          var s = '<svg class="porte-svg" role="img" aria-label="' + kacis(sec.aciklama) + '" viewBox="0 0 ' + W.toFixed(1) + ' ' + Hlog.toFixed(1) + '" width="' + cw + '" height="' + (Hlog * olcek).toFixed(1) + '" data-sistem="' + gi + '">';
          if (sec.vurgu) s += cizgi(16, XE, Y(sec.vurgu.pos), 5, sec.vurgu.renk || '#5B5BD6');
          for (var k = 0; k < 5; k++) s += cizgi(16, XE, Y(k * 2), 2.4);
          s += '<line x1="16" x2="16" y1="' + Y(8) + '" y2="' + Y(0) + '" stroke="' + MUREKKEP + '" stroke-width="3"/>';
          s += '<line x1="' + XE + '" x2="' + XE + '" y1="' + Y(8) + '" y2="' + Y(0) + '" stroke="' + MUREKKEP + '" stroke-width="2.4"/>';
          s += '<g transform="translate(' + gl.x + ' ' + Y(ak.ref) + ') scale(24)" color="' + MUREKKEP + '">' + gl.g + '</g>';
          for (var di = 0; di < dAdet && gi >= 0; di++) {
            s += '<g transform="translate(' + (110 + di * dSp) + ' ' + Y(donanimPos(sec.anahtar, sec.donanim.tur, di)) + ')" color="' + MUREKKEP + '">' + (sec.donanim.tur > 0 ? M.Glifler.diyez : M.Glifler.bemol) + '</g>';
          }
          var n = grup.length, adim = n ? Math.min(kullanilir / n, 130) : 0, bas = X0 + (kullanilir - adim * n) / 2 + adim / 2;
          grup.forEach(function (nt, i) { s += nt.akor ? akor(nt, bas + i * adim, false) : nota(nt, bas + i * adim, false); });
          if (gi === 0 && sec.hayalet) s += nota(Object.assign({ sap: true }, sec.hayalet), X0 + kullanilir / 2, true);
          if (gi === 0) sec.yan.forEach(function (e) {
            s += '<text x="' + (XE + 14 + (e.sutun || 0) * 84) + '" y="' + (Y(e.pos) + 6.5) + '" font-size="17" font-weight="600" fill="' + (e.renk || '#55586B') + '" font-family="system-ui,Segoe UI,Roboto,Noto Sans,DejaVu Sans,sans-serif">' + kacis(e.metin) + '</text>';
          });
          return s + '</svg>';
        }).join('');

        kap.innerHTML = html;
        son = { ustPoz: ustPoz, olcek: olcek, mn: mn, mx: mx, nota: nota, x0: X0, x1: XE - 34 };
        if (imlec) hayaletGuncelle();
        kap.classList.toggle('porte--tikla', !!sec.tikla);
      }

      function konumdanPoz(e) {
        var svg = e.target.closest ? e.target.closest('svg') : null;
        if (!svg || !son) return null;
        var r = svg.getBoundingClientRect(), ylog = (e.clientY - r.top) / son.olcek;
        var pos = Math.round(son.ustPoz - ylog / H);
        return M.clamp(pos, sec.pozAralik ? sec.pozAralik[0] : son.mn, sec.pozAralik ? sec.pozAralik[1] : son.mx);
      }
      /* Fare: basınca hemen. Dokunma: parmak kalkınca ve kaydırma yapılmadıysa (sayfayı porteden kaydırmak nota eklemez). */
      var dokunus = null;
      kap.addEventListener('pointerdown', function (e) {
        if (!sec.tikla || (e.pointerType === 'mouse' && e.button !== 0)) return;
        if (e.pointerType === 'touch') { dokunus = { id: e.pointerId, x: e.clientX, y: e.clientY }; return; }
        var p = konumdanPoz(e); if (p != null) sec.tikla(p, e);
      });
      kap.addEventListener('pointerup', function (e) {
        var d = dokunus; dokunus = null;
        if (!sec.tikla || !d || d.id !== e.pointerId || Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10) return;
        var p = konumdanPoz(e); if (p != null) sec.tikla(p, e);
      });
      kap.addEventListener('pointercancel', function () { dokunus = null; });
      /* Hayalet imleç notası (ortak özellik): tıklanabilir her portede fare altındaki çizgi/aralıkta yarı saydam nota,
         gerekiyorsa ek çizgileriyle birlikte. Tüm SVG yeniden çizilmez; yalnızca tek bir <g> güncellenir.
         Kapatmak için hayaletImlec:false. */
      function hayaletSil() { M.$$('.porte-imlec', kap).forEach(function (g) { g.remove(); }); }
      function hayaletGuncelle() {
        hayaletSil();
        if (!imlec || !son || !sec.tikla || sec.hayaletImlec === false) return;
        var el = document.elementFromPoint(imlec.x, imlec.y), svg = el && el.closest ? el.closest('svg.porte-svg') : null;
        if (!svg || !kap.contains(svg)) return;
        var r = svg.getBoundingClientRect(), pos = konumdanPoz({ target: svg, clientY: imlec.y });
        if (pos == null) return;
        var x = M.clamp((imlec.x - r.left) / son.olcek, son.x0, son.x1);
        svg.insertAdjacentHTML('beforeend', '<g class="porte-imlec" pointer-events="none">' + son.nota({ pos: pos, acc: 0, renk: '#5B5BD6', sap: true }, x, true) + '</g>');
      }
      kap.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        imlec = { x: e.clientX, y: e.clientY }; hayaletGuncelle();
        if (!sec.uzerinde) return;
        var p = konumdanPoz(e); if (p !== sonUzerinde) { sonUzerinde = p; sec.uzerinde(p); }
      });
      kap.addEventListener('pointerleave', function () {
        imlec = null; hayaletSil();
        if (sec.uzerinde && sonUzerinde != null) { sonUzerinde = null; sec.uzerinde(null); }
      });

      var ro = ('ResizeObserver' in window) ? new ResizeObserver(function () { if (kap.clientWidth !== sonGenislik) ciz(); }) : null;
      if (ro) ro.observe(kap); else window.addEventListener('resize', ciz);
      ciz();
      return {
        guncelle: function (yeni) { Object.assign(sec, yeni); ciz(); },
        get secenek() { return sec; },
        yokEt: function () { if (ro) ro.disconnect(); }
      };
    }
  };
})(window.MHA);
