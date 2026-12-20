/* Modül 01 · Porte ve Anahtar Okuma — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, MOD = M.modul('porte-anahtar');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Sol · Fa · Do', '7 enstrüman', 'Keşfet · Öğren · Test']);

  /* ---------- ortak yardımcılar ---------- */
  /* "Tek müzik defteri" kuralı: porte ölçeği içeriğe göre değişmez. Yükseklik sınırı yalnızca yatay telefonda
     (ekran < 520 px yüksek) uygulanır; masaüstü ve dikey telefonda çizgi aralığı yalnızca genişliğe bağlıdır. */
  function sigdir() {
    return function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.55) : null; };
  }
  var MASAUSTU = function () { return window.innerWidth >= 761 && window.innerHeight >= 521; };
  function arac(anahtarId, enstId, ekstra) {
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div>' + (ekstra || '') + '</div>';
  }
  function cal(midiler, o) { M.Ses.baslat(); return E.cal(midiler, o); }
  function kacis(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function isaretSvg(acc) {
    var g = acc > 0 ? M.Glifler.diyez : acc < 0 ? M.Glifler.bemol : M.Glifler.bekar;
    return '<svg class="isaret-ikon" viewBox="-15 -34 30 66" width="14" height="30" aria-hidden="true" style="color:currentColor">' + g + '</svg>';
  }
  function adAcc(anahtar, pos, acc) { return P.ad(P.dizin(anahtar, pos)) + (acc > 0 ? ' diyez' : acc < 0 ? ' bemol' : ''); }
  var KISA_AD = function (ad, acc, bekar) { return ad + (acc > 0 ? ' diyez' : acc < 0 ? ' bemol' : bekar ? ' bekar' : ''); };

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), secili = null, hayalet = null, porte;
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2 id="k-baslik"></h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat" id="k-ipucu"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Yukarı ve aşağı ok tuşlarıyla nota seçin, Enter ile dinleyin."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="nota-oku nota-oku--bos" id="k-ad">Bir çizgiye ya da aralığa dokunun</div><div class="zincir" id="k-zincir"></div></div>' +
      '</div></div>';
    var ad = M.$('#k-ad', panel), zincir = M.$('#k-zincir', panel), ipucu = M.$('#k-ipucu', panel), kbaslik = M.$('#k-baslik', panel), kap = M.$('#k-porte', panel);

    function yaz() {
      var a = P.ANAHTAR[anahtar];
      kbaslik.textContent = a.ad;
      ipucu.innerHTML = '<p>Renkli çizgi: ' + a.cizgi + ' <strong>' + a.refAd + '</strong> notasını gösterir. Diğer notaları o çizgiden sayarak bulursunuz.</p>';
    }
    function ciz() {
      var a = P.ANAHTAR[anahtar];
      porte.guncelle({
        anahtar: anahtar,
        notlar: secili == null ? [] : [{ pos: secili, renk: '#5B5BD6' }],
        hayalet: hayalet != null && hayalet !== secili ? { pos: hayalet } : null,
        vurgu: { pos: a.ref, renk: 'rgba(91,91,214,.35)' },
        aciklama: a.ad
      });
    }
    function sec(pos) {
      secili = M.clamp(pos, -6, 14);
      var d = P.dizin(anahtar, secili);
      ad.classList.remove('nota-oku--bos'); ad.innerHTML = P.ad(d) + '<small>' + P.yerAdi(secili) + '</small>';
      var z = P.zincir(anahtar, secili);
      zincir.innerHTML = z.length > 1 ? z.map(function (n) { return '<span>' + n.ad + '</span>'; }).join('<i>›</i>') : '<span>' + z[0].ad + '</span>';
      cal(P.midi(anahtar, secili, 0), { sure: 1.1 });
      ciz();
    }
    porte = M.Porte.kur(kap, {
      anahtar: anahtar, maksYukseklik: sigdir(),
      yan: [0, 2, 4, 6, 8].map(function (p) { return { pos: p, metin: (p / 2 + 1) + '. çizgi', renk: '#8A8DA3' }; }),
      tikla: sec,
      uzerinde: function (p) { hayalet = p; ciz(); }
    });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), {
      baslangic: anahtar,
      degisti: function (id) { anahtar = id; M.depo.yaz('anahtar', id); secili = null; ad.classList.add('nota-oku--bos'); ad.textContent = 'Bir çizgiye ya da aralığa dokunun'; zincir.innerHTML = ''; yaz(); ciz(); }
    });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    kap.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (k) { e.preventDefault(); sec(secili == null ? P.ANAHTAR[anahtar].ref : secili + k); }
      else if (e.key === 'Enter' && secili != null) { e.preventDefault(); sec(secili); }
    });
    yaz(); ciz();
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [];
    var ADIMLAR = [
      { baslik: 'Porte: 5 çizgi, 4 aralık', govde: adimCizgi },
      { baslik: 'Anahtar: porteye ad veren işaret', govde: adimAnahtar },
      { baslik: 'Notaları sayarak bulmak', govde: adimAlfabe },
      { baslik: 'Ek çizgiler', govde: adimEk },
      { baslik: 'Diyez, bemol, bekar', govde: adimIsaret }
    ];
    panel.innerHTML = arac(null, 'o-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2 id="o-baslik"></h2><span class="adim-sayac" id="o-sayac"></span></div>' +
      '<div class="yazi-alan" id="o-yazi"></div></div>' +
      '<div id="o-govde" class="govde-alan"></div>' +
      '<div class="gezinti"><button class="dugme dugme--cizgi" id="o-geri" type="button">← Önceki</button>' +
      '<div class="noktalar" id="o-nokta" aria-hidden="true"></div>' +
      '<button class="dugme dugme--kat" id="o-ileri" type="button">Sonraki →</button></div>';
    M.EnstrumanSecici.kur(M.$('#o-enst', panel), { kompakt: true });
    var govde = M.$('#o-govde', panel), yazi = M.$('#o-yazi', panel), geri = M.$('#o-geri', panel), ileri = M.$('#o-ileri', panel);

    function temizle() { canli.forEach(function (p) { p.yokEt(); }); canli = []; M.Ses.durdur(); }
    function tahta(parca, o) {
      var kutu = document.createElement('div'); kutu.className = 'tahta'; parca.appendChild(kutu);
      var kap = document.createElement('div'); kutu.appendChild(kap);
      var bilgi = document.createElement('div'); bilgi.className = 'tahta-bilgi'; kutu.appendChild(bilgi);
      if (o.altyazi) { var a = document.createElement('span'); a.className = 'tahta-ipucu'; a.innerHTML = o.altyazi; bilgi.appendChild(a); }
      var p = M.Porte.kur(kap, Object.assign({ maksYukseklik: sigdir() }, o)); canli.push(p); return { kutu: kutu, kap: kap, bilgi: bilgi, porte: p };
    }
    function metin(parca, html, sinif) { var d = document.createElement('div'); d.className = sinif || 'anlat'; d.innerHTML = html; yazi.appendChild(d); return d; }
    function dugme(parca, yazi, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme dugme--kat'; b.textContent = yazi; b.addEventListener('click', fn); parca.appendChild(b); return b;
    }

    function adimCizgi(g) {
      metin(g, '<p>Porte <strong>beş çizgiden</strong> oluşur; çizgiler <strong>aşağıdan yukarıya</strong> sayılır. Çizgilerin arasındaki dört boşluğa <strong>aralık</strong> denir ve onlar da aşağıdan yukarıya sayılır. Soldaki sütun çizgileri, sağdaki sütun aralıkları gösterir.</p>');
      var yan = [];
      for (var p = 0; p <= 8; p++) yan.push(p % 2 === 0 ? { pos: p, metin: (p / 2 + 1) + '. çizgi', renk: '#2B2F45', sutun: 0 } : { pos: p, metin: ((p + 1) / 2) + '. aralık', renk: '#2E2E8F', sutun: 1 });
      tahta(g, { anahtar: 'sol', notlar: [{ pos: 2, renk: '#5B5BD6' }, { pos: 5, renk: '#E5566D' }], yan: yan, altyazi: '<span style="color:#5B5BD6;font-weight:700">Mavi nota 2. çizgide</span>, <span style="color:#E5566D;font-weight:700">kırmızı nota 3. aralıkta</span>.', aciklama: 'Çizgiler ve aralıklar' });
    }
    function adimAnahtar(g) {
      metin(g, '<p><strong>Anahtar</strong>, portede hangi notanın nerede olduğunu söyler: gösterdiği çizgideki notanın adını belirler. Üç ailesi vardır: <strong>Sol</strong>, <strong>Fa</strong> ve <strong>Do</strong> (Alto, Tenor). Renkli çizgi anahtarın çizgisidir; <em>Dinle</em> ile duyun.</p>');
      var ic = document.createElement('div'); ic.className = 'iki-sutun'; g.appendChild(ic);
      [['sol', 'Sol anahtarı', '2. çizgi Sol'], ['fa', 'Fa anahtarı', '4. çizgi Fa'], ['alto', 'Do anahtarı · Alto', '3. çizgi Do'], ['tenor', 'Do anahtarı · Tenor', '4. çizgi Do']].forEach(function (a) {
        var k = document.createElement('div'); k.className = 'mini-tahta'; ic.appendChild(k);
        k.innerHTML = '<h3>' + a[1] + '</h3><p>' + a[2] + '</p>';
        var ref = P.ANAHTAR[a[0]].ref, kap = document.createElement('div'); k.appendChild(kap);
        var p = M.Porte.kur(kap, { anahtar: a[0], notlar: [{ pos: ref, renk: '#5B5BD6' }], vurgu: { pos: ref, renk: 'rgba(91,91,214,.35)' }, pozAralik: [-1, 9], genisBolen: 14, ls: MASAUSTU() ? 19 : undefined, maksYukseklik: sigdir(), aciklama: a[1] });
        canli.push(p);
        var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince'; b.textContent = '▶ Dinle'; k.appendChild(b);
        b.addEventListener('click', function () { cal(P.midi(a[0], ref, 0), { sure: 1.2 }); });
      });
    }
    function adimAlfabe(g) {
      metin(g, '<p>Alfabe yedi harflidir: <strong>Do Re Mi Fa Sol La Si</strong>. Çizgiden aralığa, aralıktan çizgiye geçtikçe <strong>bir harf</strong> ilerlersiniz: yukarı çıkarken ileri, inerken geri sayılır; Si’den sonra yine Do gelir. Notayı bulmak için anahtarın çizgisinden başlayıp ona kadar sayın.</p>');
      var nl = [];
      for (var i = 0; i < 8; i++) nl.push({ pos: -2 + i, etiket: P.ad(P.dizin('sol', -2 + i)), renk: '#2B2F45' });
      var t = tahta(g, { anahtar: 'sol', notlar: nl, aciklama: 'Do’dan Do’ya diziyi gösteren porte' });
      var b = dugme(t.bilgi, '▶ Diziyi dinle', function () {
        M.Ses.durdur();
        var r = cal(nl.map(function (n) { return P.midi('sol', n.pos, 0); }), { aralik: 0.55, sure: 0.8 });
        nl.forEach(function (n, i) {
          M.Ses.sonra(function () {
            t.porte.guncelle({ notlar: nl.map(function (x, j) { return Object.assign({}, x, { renk: j === i ? '#5B5BD6' : '#2B2F45' }); }) });
          }, 60 + i * 550);
        });
        M.Ses.sonra(function () { t.porte.guncelle({ notlar: nl }); }, 60 + nl.length * 550 + 400);
        void r;
      });
      b.style.marginTop = '.2rem';
    }
    function adimEk(g) {
      metin(g, '<p>Porte yetmediğinde notanın çizgisi <strong>ek çizgi</strong> olarak kısa kısa çizilir. Porteden aşağı doğru <em>alt ek çizgiler</em>, yukarı doğru <em>üst ek çizgiler</em> gelir; sayma kuralı değişmez. Notaya dokunarak dinleyin: Sol anahtarındaki <strong>Do</strong> (orta Do) porteden bir alt ek çizgi aşağıdadır.</p>');
      var nl = [{ pos: -4, etiket: 'La' }, { pos: -2, etiket: 'Do' }, { pos: 10, etiket: 'La' }, { pos: 12, etiket: 'Do' }].map(function (n) { return Object.assign(n, { renk: '#2B2F45' }); });
      tahta(g, {
        anahtar: 'sol', notlar: nl, altyazi: 'Notalara dokunarak sesini dinleyin.', aciklama: 'Ek çizgili notalar',
        tikla: function (p) { cal(P.midi('sol', p, 0), { sure: 1 }); }
      });
    }
    function adimIsaret(g) {
      metin(g, '<p><strong>Diyez (♯)</strong> notayı yarım ses <em>yükseltir</em>, <strong>bemol (♭)</strong> yarım ses <em>alçaltır</em>, <strong>bekar (♮)</strong> daha önce konan işareti iptal eder. İşaret her zaman notanın <strong>önüne</strong> yazılır. Dinleyin: Fa, Fa diyez, Fa bekar; Si, Si bemol, Si bekar.</p>');
      var seri = [
        { pos: 1, acc: 0, etiket: 'Fa' }, { pos: 1, acc: 1, etiket: 'Fa diyez' }, { pos: 1, acc: 0, bekar: true, etiket: 'Fa bekar' },
        { pos: 4, acc: 0, etiket: 'Si' }, { pos: 4, acc: -1, etiket: 'Si bemol' }, { pos: 4, acc: 0, bekar: true, etiket: 'Si bekar' }
      ].map(function (n) { return Object.assign(n, { renk: '#2B2F45' }); });
      var t = tahta(g, { anahtar: 'sol', notlar: seri, aciklama: 'Diyez, bemol ve bekar örnekleri' });
      var b = dugme(t.bilgi, '▶ Hepsini dinle', function () {
        M.Ses.durdur();
        cal(seri.map(function (n) { return P.midi('sol', n.pos, n.acc); }), { aralik: 0.7, sure: 0.8 });
        seri.forEach(function (n, i) {
          M.Ses.sonra(function () { t.porte.guncelle({ notlar: seri.map(function (x, j) { return Object.assign({}, x, { renk: j === i ? '#5B5BD6' : '#2B2F45' }); }) }); }, 60 + i * 700);
        });
        M.Ses.sonra(function () { t.porte.guncelle({ notlar: seri }); }, 60 + seri.length * 700 + 500);
      });
      b.style.marginTop = '.2rem';
    }

    /* Masaüstünde adım içeriği alanı ilk adımdaki (standart porte kartı) yüksekliğe sabitlenir: gezinti hiç oynamaz. */
    var sabitH = 0;
    function sabitle() {
      if (!MASAUSTU()) { govde.style.minHeight = ''; sabitH = 0; return; }
      if (!sabitH && adim === 0) sabitH = govde.offsetHeight;
      govde.style.minHeight = sabitH ? sabitH + 'px' : '';
    }
    window.addEventListener('resize', function () { sabitH = 0; govde.style.minHeight = ''; });
    function goster() {
      temizle(); govde.innerHTML = '';
      var a = ADIMLAR[adim];
      M.$('#o-baslik', panel).textContent = a.baslik;
      M.$('#o-sayac', panel).textContent = 'Adım ' + (adim + 1) + ' / ' + ADIMLAR.length;
      yazi.innerHTML = '';
      a.govde(govde);
      sabitle();
      M.$('#o-nokta', panel).innerHTML = ADIMLAR.map(function (_, i) { return '<span' + (i === adim ? ' aria-current="step"' : '') + '></span>'; }).join('');
      geri.disabled = adim === 0;
      ileri.textContent = adim === ADIMLAR.length - 1 ? 'Teste geç →' : 'Sonraki →';
    }
    geri.addEventListener('click', function () { if (adim > 0) { adim--; goster(); } });
    ileri.addEventListener('click', function () {
      if (adim < ADIMLAR.length - 1) { adim++; goster(); } else document.getElementById('t-test').click();
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'ogren') M.Ses.durdur(); });
    goster();
  }

  /* =====================================================  TEST  ===================================================== */
  var SEVIYELER = [{ ad: 'Temel', not: 'Porte içi' }, { ad: 'Orta', not: '2 ek çizgiye kadar' }, { ad: 'İleri', not: 'Ek çizgi + ♯ ♭' }];
  var SORU = 10;

  function test(panel) {
    var ayar = { seviye: M.depo.oku('porte-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol'), ses: M.depo.oku('porte-test-ses', true) };
    var durum = null, porte = null, kapat = null;

    function kurulum() {
      if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      var enBest = M.depo.oku('porte-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        '<div class="arac-grup"><span class="arac-et">Ses</span><div class="secici"><button type="button" class="cip-dugme" role="switch" id="t-ses" aria-checked="' + ayar.ses + '">Notayı çal</button></div></div></div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucunuz: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('porte-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      var s = M.$('#t-ses', panel);
      s.addEventListener('click', function () { ayar.ses = !ayar.ses; M.depo.yaz('porte-test-ses', ayar.ses); s.setAttribute('aria-checked', String(ayar.ses)); });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat(); if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge('Portedeki notanın adını bul ve altındaki düğmelerden seç.');
      durum = { n: 0, dogru: 0, sure: 0, soru: null, kilit: false, acc: 0, onceki: null, t0: 0 };
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div>' +
        '<div class="isaret-satiri" id="q-isaret" role="radiogroup" aria-label="Değiştirme işareti" hidden>' +
        [[0, 'Yok'], [1, ''], [-1, '']].map(function (a) { return '<button type="button" class="cip-dugme" role="radio" data-acc="' + a[0] + '" aria-checked="' + (a[0] === 0) + '" aria-label="' + (a[0] > 0 ? 'Diyez' : a[0] < 0 ? 'Bemol' : 'İşaretsiz') + '">' + (a[1] || isaretSvg(a[0])) + '</button>'; }).join('') + '</div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button></div></div></div>' +
        '<div class="quiz-sag"><div class="cevaplar" id="q-cevap" role="group" aria-label="Notanın adı">' +
        P.ADLAR.map(function (a, i) { return '<button type="button" class="cevap" data-ad="' + i + '">' + a + '<kbd>' + (i + 1) + '</kbd></button>'; }).join('') + '</div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir() });
      M.$('#q-isaret', panel).hidden = ayar.seviye < 2;
      M.$$('[data-acc]', panel).forEach(function (b) {
        b.addEventListener('click', function () {
          if (durum.kilit) return; durum.acc = +b.dataset.acc;
          M.$$('[data-acc]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        });
      });
      M.$$('.cevap', panel).forEach(function (b) { b.addEventListener('click', function () { cevap(+b.dataset.ad); }); });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) cal(durum.soru.midi, { sure: 1.1 }); });
      soru();
      if (window.innerHeight < 520) M.$('.test-ust', panel).scrollIntoView({ block: 'start' });
    }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var s = M.Uretici.porteNotasi(ayar.anahtar, ayar.seviye, durum.onceki);
      durum.soru = s; durum.onceki = s; durum.kilit = false; durum.acc = 0; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim'; M.$('#q-gb', panel).textContent = 'Bu notanın adı nedir?';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-cevap', panel).dataset.kilit = '0';
      M.$$('.cevap', panel).forEach(function (b) { b.className = 'cevap'; });
      M.$$('[data-acc]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.acc === '0')); });
      porte.guncelle({ anahtar: ayar.anahtar, notlar: [{ pos: s.pos, acc: s.acc, renk: '#2B2F45' }], vurgu: null, aciklama: 'Porte üzerinde bir nota' });
      if (ayar.ses) cal(s.midi, { sure: 1.1 });
    }

    function cevap(i) {
      if (!durum || durum.kilit) return;
      var s = durum.soru, dogruAd = P.mod7(P.dizin(ayar.anahtar, s.pos)), ok = i === dogruAd && (ayar.seviye < 2 || durum.acc === s.acc);
      durum.kilit = true; M.$('#q-cevap', panel).dataset.kilit = '1';
      durum.sure += (performance.now() - durum.t0) / 1000;
      var butonlar = M.$$('.cevap', panel), gb = M.$('#q-gb', panel);
      var dogruAdMetin = adAcc(ayar.anahtar, s.pos, s.acc);
      if (ok) {
        durum.dogru++; butonlar[i].classList.add('dogru');
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + dogruAdMetin + '.';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 1000);
        M.$('#q-ileri', panel).hidden = false;
      } else {
        butonlar[i].classList.add('yanlis'); butonlar[dogruAd].classList.add('dogru');
        var z = P.zincir(ayar.anahtar, s.pos).map(function (n) { return n.ad; }).join(' → ');
        gb.className = 'geri-bildirim yanlis';
        gb.textContent = 'Doğrusu ' + dogruAdMetin + '. Anahtarın çizgisinden sayın: ' + z + (s.acc && ayar.seviye === 2 ? ' (' + (s.acc > 0 ? 'diyez' : 'bemol') + ' işaretine dikkat)' : '') + '.';
        porte.guncelle({ vurgu: { pos: P.ANAHTAR[ayar.anahtar].ref, renk: 'rgba(91,91,214,.35)' } });
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus();
      }
    }

    function sonraki() {
      if (!durum || !durum.kilit) return;
      clearTimeout(durum.otomatik);
      durum.n++;
      if (durum.n >= SORU) return bitir();
      soru();
    }

    function bitir() {
      M.Ses.durdur(); clearTimeout(durum.otomatik);
      var d = durum.dogru, ort = (durum.sure / SORU).toFixed(1), yildiz = d >= 9 ? 3 : d >= 7 ? 2 : d >= 5 ? 1 : 0;
      var eski = M.depo.oku('porte-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('porte-en-iyi-' + ayar.seviye, d);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn.' + (yeniRekor ? ' Yeni en iyi sonucunuz!' : '') + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Bir sonraki adıma hazırsınız.' : yildiz >= 1 ? 'İyi gidiyorsunuz. Anahtarın çizgisinden sayma alışkanlığını pekiştirin.' : 'Öğren sekmesindeki adımlara bir göz atıp tekrar deneyin.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Sonraki: ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '7' && !durum.kilit) { e.preventDefault(); cevap(+e.key - 1); }
      else if ((e.key === '+' || e.key === '#') && ayar.seviye === 2 && !durum.kilit) { M.$('[data-acc="1"]', panel).click(); }
      else if (e.key === '-' && ayar.seviye === 2 && !durum.kilit) { M.$('[data-acc="-1"]', panel).click(); }
      else if (e.key === 'Enter' && durum.kilit && e.target.tagName !== 'BUTTON') { e.preventDefault(); sonraki(); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; if (porte) { porte.yokEt(); porte = null; } kurulum(); } });
    void kapat;
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'Portedeki çizgi ve aralıklara dokun: notayı dinle, adını öğren.',
    ogren: 'Beş kısa adımda porteyi ve anahtarları öğren; örneklere dokunup dinle.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
