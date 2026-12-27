/* Modül 07 · Ezgi Tekrarı — Keşfet → Öğren → Test
   Akış: kısa ezgi çalınır; ilk nota porte ve klavyede verilmiştir; öğrenci kalan notaları sırayla portede (hayalet nota ile) ya da klavyede girer. */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, D = M.Dizi, Z = M.Ezgi, MOD = M.modul('ezgi-tekrari');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['İlk nota verilir', '4 · 6 · 8 notalık ezgiler', 'Keşfet · Öğren · Test']);

  function sigdir() { return function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.55) : null; }; }
  var MASAUSTU = function () { return window.innerWidth >= 761 && window.innerHeight >= 521; };
  function arac(anahtarId, enstId) {
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div></div>';
  }
  /* Her çalma kendi oturumunu açar ve öncekinin zamanlayıcılarını siler; bu yüzden ezgi adımları kendi zamanlayıcısıyla yürür.
     Kullanıcı yeni bir şey çaldığında (cal) ya da iptal() çağrıldığında bekleyen adımlar iptal olur. */
  var jeton = 0, planda = false;
  function plan(fn, ms) { var j = jeton; return setTimeout(function () { if (j !== jeton) return; planda = true; try { fn(); } finally { planda = false; } }, ms); }
  function iptal() { jeton++; M.Ses.durdur(); }
  function cal(midiler, o) { if (!planda) jeton++; M.Ses.baslat(); return E.cal(midiler, o); }
  function kacis(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function pc(m) { return ((m % 12) + 12) % 12; }

  var MAV = '#5B5BD6', KOYU = '#2B2F45', YESIL = '#12A58A', KIRMIZI = '#E5566D', TURUNCU = '#D9822B';
  var HIZ = { normal: 0.62, yavas: 0.98 };
  var TURAD = { maj: 'Majör', dmin: 'Doğal Minör', hmin: 'Armonik Minör' }, TURSIRA = ['maj', 'dmin', 'hmin'];
  var TIPAD = ['Basamaklı', 'Küçük atlamalı', 'Geniş atlamalı'];
  var ACC_AD = { '-1': '♭', '0': '♮', '1': '♯' };
  function oktavAd(n) { return n.ad + (Math.floor(n.midi / 12) - 1); }
  function adimMetni(f) {
    var h = Z.hareket(f);
    return h.tur === 'sabit' ? '→ aynı ses' : h.kisa + ' ' + (h.tur === 'adim' ? 'basamak (2’li)' : h.boy + '’li atlama') + (f > 0 ? ' yukarı' : ' aşağı');
  }
  function kisaHareket(f) { var h = Z.hareket(f); return h.kisa + ' ' + (h.tur === 'sabit' ? 'aynı' : h.tur === 'adim' ? '2’li' : h.boy + '’li'); }
  function hareketSinif(f) { var a = Math.abs(f); return a === 0 ? '' : a === 1 ? 'y' : 'u'; }
  function zincirHtml(mel, aktif) {
    var o = '';
    for (var i = 1; i < mel.length; i++) {
      var f = mel[i].d - mel[i - 1].d;
      o += '<span class="' + (hareketSinif(f) + (aktif === i ? ' on' : '')).trim() + '" title="' + kacis(adimMetni(f)) + '">' + kisaHareket(f) + '</span>';
    }
    return o;
  }
  /* ezgiyi çalar. adimFn(i) her notada, bitisFn sonunda. Dönüş: toplam süre (ms) */
  function oynat(midiler, aralik, adimFn, bitisFn) {
    iptal();
    cal(midiler, { aralik: aralik, sure: aralik * 1.45 });
    midiler.forEach(function (m, i) { if (adimFn) plan(function () { adimFn(i); }, Math.round(i * aralik * 1000)); });
    if (bitisFn) plan(bitisFn, Math.round(midiler.length * aralik * 1000 + 250));
    return midiler.length * aralik * 1000;
  }
  function midiler(mel) { return mel.map(function (n) { return n.midi; }); }
  function minOktav(mel) { return Math.floor(Math.min.apply(null, midiler(mel)) / 12) - 1; }
  function porteNotlar(c, mel, renk, etiketFn) {
    return mel.map(function (n, i) { return Z.goster(c, n, renk(i, n), etiketFn ? etiketFn(i, n) : undefined); });
  }
  function ozet(mel) {
    var a = 0, t = 0;
    for (var i = 1; i < mel.length; i++) { if (Math.abs(mel[i].d - mel[i - 1].d) <= 1) a++; else t++; }
    return { adim: a, atla: t };
  }

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), porte, klavye, ctx, mel = [], mod = 'ornek', onceki = null;
    var st = { harf: M.depo.oku('ezgi-harf', 0), acc: M.depo.oku('ezgi-acc', 0), tur: M.depo.oku('ezgi-tur', 'maj'), n: M.depo.oku('ezgi-n', 6), tip: M.depo.oku('ezgi-tip', 1) };
    if (!D.ton(st.harf, st.acc, st.tur)) { st.harf = 0; st.acc = 0; st.tur = 'maj'; }
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>Ezgi kur, dinle, incele</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat" id="k-bilgi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div class="ezgi-durum"><div class="zincir zincir--dizi" id="k-zincir" aria-label="Notalar arası geçişler"></div></div>' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Ezgi notaları soldan sağa."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="bilgi-sol"><span class="tahta-ipucu ezgi-ad" id="k-ad"></span></div>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="k-cal">▶ Çal</button><button type="button" class="dugme-ince" id="k-yavas">▶ Yavaş</button>' +
        '<button type="button" class="dugme-ince" id="k-yeni">⟳ Yeni örnek</button></span></div>' +
      '</div>' +
      '<div class="ezgi-alt"><div class="ezgi-araclar"><button type="button" class="dugme-ince" id="k-geri">↶ Geri al</button><button type="button" class="dugme-ince" id="k-temiz">✕ Temizle</button>' +
        '<span class="tahta-ipucu" id="k-not">Porteye ya da klavyeye tıklayarak kendi ezgini kur.</span></div><div id="k-klavye"></div></div>' +
      '<div class="akor-secim">' +
        '<div class="akor-satir" id="k-kok" role="group" aria-label="Tonalite kökü"><span class="akor-no">1</span><span class="arac-et">Ton</span>' +
          P.ADLAR.map(function (a, h) { return '<button type="button" class="aralik-dugme" data-h="' + h + '">' + a + '</button>'; }).join('') +
          [-1, 0, 1].map(function (a) { return '<button type="button" class="aralik-dugme" data-a="' + a + '" aria-label="' + (a < 0 ? 'bemol' : a > 0 ? 'diyez' : 'bekar') + '">' + ACC_AD[a] + '</button>'; }).join('') + '</div>' +
        '<div class="akor-satir" id="k-tur" role="group" aria-label="Dizi türü"><span class="akor-no">2</span><span class="arac-et">Tür</span>' +
          TURSIRA.map(function (t) { return '<button type="button" class="aralik-dugme" data-t="' + t + '">' + TURAD[t] + '</button>'; }).join('') + '</div>' +
        '<div class="akor-satir" id="k-uz" role="group" aria-label="Uzunluk ve hareket"><span class="akor-no">3</span><span class="arac-et">Uzunluk</span>' +
          [4, 6, 8].map(function (n) { return '<button type="button" class="aralik-dugme" data-n="' + n + '">' + n + ' nota</button>'; }).join('') +
          '<span class="arac-et ezgi-ara">Hareket</span>' +
          TIPAD.map(function (a, i) { return '<button type="button" class="aralik-dugme" data-p="' + i + '">' + a + '</button>'; }).join('') + '</div>' +
      '</div></div>';
    var kapKl = M.$('#k-klavye', panel);

    function kurCtx() { ctx = Z.kur(st.harf, st.acc, st.tur, anahtar); }
    function kaydet() { M.depo.yaz('ezgi-harf', st.harf); M.depo.yaz('ezgi-acc', st.acc); M.depo.yaz('ezgi-tur', st.tur); M.depo.yaz('ezgi-n', st.n); M.depo.yaz('ezgi-tip', st.tip); }
    function yeni() {
      kurCtx();
      var s = Z.uret(ctx, { n: st.n, tip: st.tip, onceki: onceki });
      for (var t = st.tip; !s && t >= 0; t--) s = Z.uret(ctx, { n: st.n, tip: t, onceki: onceki });
      mel = (s || [0, 1, 2, 3].slice(0, st.n)).map(ctx.nota); onceki = s; mod = 'ornek';
    }
    function sec(h, a, t, n, p) {
      if (h != null) st.harf = h; if (a != null) st.acc = a; if (t) st.tur = t; if (n != null) st.n = n; if (p != null) st.tip = p;
      if (!D.ton(st.harf, st.acc, st.tur)) {
        var al = [0, 1, -1].filter(function (x) { return D.ton(st.harf, x, st.tur); })[0];
        if (al == null) { st.harf = 0; st.acc = 0; st.tur = 'maj'; } else st.acc = al;
      }
      kaydet();
    }
    function bilgi() {
      var T = ctx.ton;
      M.$$('#k-kok [data-h]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.h === st.harf); });
      M.$$('#k-kok [data-a]', panel).forEach(function (b) { var a = +b.dataset.a; b.classList.toggle('on', a === st.acc); b.disabled = !D.ton(st.harf, a, st.tur); });
      M.$$('#k-tur [data-t]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.t === st.tur); b.disabled = !D.ton(st.harf, st.acc, b.dataset.t); });
      M.$$('#k-uz [data-n]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.n === st.n && mod === 'ornek'); });
      M.$$('#k-uz [data-p]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.p === st.tip && mod === 'ornek'); });
      var o = ozet(mel);
      M.$('#k-ad', panel).textContent = mod === 'ornek' ? 'Örnek ezgi · ' + mel.length + ' nota' : (mel.length ? 'Kendi ezgin · ' + mel.length + ' nota' : 'Kendi ezgin · henüz nota yok');
      M.$('#k-bilgi', panel).innerHTML = '<p class="dizi-ust"><strong>' + kacis(T.ad) + '</strong> · ' + (T.donanim.adet ? 'porte başında ' + kacis(D.donanimMetni(T.donanim)) : 'porte başında ♯/♭ işareti yok') + ' · ilk nota <strong>' + (mel.length ? kacis(oktavAd(mel[0])) : '—') + '</strong>' +
        (mel.length > 1 ? ', son nota <strong>' + kacis(oktavAd(mel[mel.length - 1])) + '</strong> · ' + o.adim + ' basamak, ' + o.atla + ' atlama' : '') + '</p>' +
        '<p class="dizi-alt">Seslerin karışık ya da basamaklı gelmesi gibi ayarlar için piyanonun altındaki 3 seçeneği inceleyebilirsin.</p>';
      M.$('#k-zincir', panel).innerHTML = zincirHtml(mel, -1);
      M.$('#k-geri', panel).disabled = !mel.length; M.$('#k-temiz', panel).disabled = !mel.length;
      M.$('#k-cal', panel).disabled = M.$('#k-yavas', panel).disabled = mel.length < 2;
    }
    function ciz(aktif) {
      porte.guncelle({ anahtar: anahtar, notlar: porteNotlar(ctx, mel, function (i) { return aktif === i ? TURUNCU : (i === 0 ? MAV : KOYU); }), donanim: Z.donanimOpt(ctx),
        aciklama: 'Porte: ' + ctx.ton.ad + ' ezgisi, ' + mel.length + ' nota' });
      klavye.temizle();
      mel.forEach(function (n) { klavye.isaretle(n.midi, 'ref'); });
      if (aktif != null && mel[aktif]) { klavye.isaretle(mel[aktif].midi, 'cal'); klavye.gorunur(mel[aktif].midi); }
    }
    function yenile(oktav) { iptal(); bilgi(); if (oktav && mel.length) klavye.oktavAyarla(minOktav(mel)); ciz(null); }
    function cal2(hiz) {
      if (mel.length < 2) return;
      var ar = HIZ[hiz];
      oynat(midiler(mel), ar, function (i) { ciz(i); M.$('#k-zincir', panel).innerHTML = zincirHtml(mel, i); }, function () { ciz(null); M.$('#k-zincir', panel).innerHTML = zincirHtml(mel, -1); });
    }
    function ekle(n) {
      if (mod !== 'kendi') { mel = []; mod = 'kendi'; }
      if (mel.length >= 12) { M.$('#k-not', panel).textContent = 'En fazla 12 nota ekleyebilirsin. “Geri al” ya da “Temizle” kullan.'; return; }
      mel.push(n); cal(n.midi, { sure: 0.9 });
      M.$('#k-not', panel).textContent = 'Kendi ezgin: ▶ Çal ile dinle, ↶ ile son notayı sil.';
      bilgi(); ciz(null); klavye.gorunur(n.midi);
    }
    porte = M.Porte.kur(M.$('#k-porte', panel), { sik: true, anahtar: anahtar, maksYukseklik: sigdir(), tikla: function (pos) { ekle(Z.konumdan(ctx, pos)); } });
    klavye = M.Klavye.kur(kapKl, { oktav: 4, oktavDugme: true, tikla: function (m) { var n = Z.mididen(ctx, m); if (n) ekle(n); } });

    M.$('#k-kok', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.h != null) sec(+b.dataset.h, null); else sec(null, +b.dataset.a); yeni(); yenile(true); cal2('normal'); });
    M.$('#k-tur', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; sec(null, null, b.dataset.t); yeni(); yenile(true); cal2('normal'); });
    M.$('#k-uz', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.n != null) sec(null, null, null, +b.dataset.n); else sec(null, null, null, null, +b.dataset.p); yeni(); yenile(true); cal2('normal'); });
    M.$('#k-cal', panel).addEventListener('click', function () { cal2('normal'); });
    M.$('#k-yavas', panel).addEventListener('click', function () { cal2('yavas'); });
    M.$('#k-yeni', panel).addEventListener('click', function () { yeni(); yenile(true); cal2('normal'); });
    M.$('#k-geri', panel).addEventListener('click', function () { if (mod !== 'kendi') mod = 'kendi'; mel.pop(); yenile(false); });
    M.$('#k-temiz', panel).addEventListener('click', function () { mod = 'kendi'; mel = []; M.$('#k-not', panel).textContent = 'Porteye ya da klavyeye tıklayarak kendi ezgini kur.'; yenile(false); });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), { baslangic: anahtar, degisti: function (id) { anahtar = id; M.depo.yaz('anahtar', id); yeni(); yenile(true); } });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    M.$('#k-porte', panel).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); cal2('normal'); } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') iptal(); });
    yeni(); yenile(true);
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], sabitH = 0, AK = 'sol';
    var C0 = Z.kur(0, 0, 'maj', AK);                       /* Öğren örnekleri Do Majör, Sol anahtarı */
    function seri(s) { return s.map(C0.nota); }
    var ADIMLAR = [
      { baslik: 'Ezginin yönünü izle', govde: adimYon },
      { baslik: 'Basamaklı hareket ve atlamalar', govde: adimAdim },
      { baslik: 'Ezgiyi parçalara böl', govde: adimParca },
      { baslik: 'Sıradaki notayı nasıl bulursun?', govde: adimBul },
      { baslik: 'Aktarma pratiği: ilk nota verilir', govde: adimPratik }
    ];
    panel.innerHTML = arac(null, 'o-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2 id="o-baslik"></h2><span class="adim-sayac" id="o-sayac"></span></div>' +
      '<div class="yazi-alan" id="o-yazi"></div></div>' +
      '<div id="o-govde" class="govde-alan"></div>' +
      '<div class="gezinti"><button class="dugme dugme--cizgi" id="o-geri" type="button">← Önceki</button>' +
      '<div class="noktalar" id="o-nokta" aria-hidden="true"></div>' +
      '<button class="dugme dugme--kat" id="o-ileri" type="button">Sonraki →</button></div>';
    M.EnstrumanSecici.kur(M.$('#o-enst', panel), { kompakt: true });
    var govde = M.$('#o-govde', panel), yazi = M.$('#o-yazi', panel), geri = M.$('#o-geri', panel), ileri = M.$('#o-ileri', panel);

    function temizle() { canli.forEach(function (p) { p.yokEt(); }); canli = []; iptal(); }
    function metin(html) { var d = document.createElement('div'); d.className = 'anlat'; d.innerHTML = html; yazi.appendChild(d); }
    function dugme(bilgi, yaziMetni, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince'; b.textContent = yaziMetni;
      b.addEventListener('click', fn); bilgi.appendChild(b); return b;
    }
    function isaretle(grup, b) { grup.forEach(function (x) { x.classList.toggle('on', x === b); }); }
    /* o.tikla(pos) / o.klavye(midi): girdi alan adımlar için */
    function alan(g, o) {
      o = o || {};
      var kutu = document.createElement('div'); kutu.className = 'tahta'; g.appendChild(kutu);
      var kap = document.createElement('div'); kutu.appendChild(kap);
      var bilgi = document.createElement('div'); bilgi.className = 'tahta-bilgi'; kutu.appendChild(bilgi);
      var durumEl = document.createElement('div'); durumEl.className = 'ezgi-durum'; kutu.insertBefore(durumEl, kutu.firstChild);
      var yaziEl = document.createElement('p'); yaziEl.className = 'ezgi-durum-yazi'; durumEl.appendChild(yaziEl);
      var zincir = document.createElement('div'); zincir.className = 'zincir zincir--dizi'; durumEl.appendChild(zincir);
      var dugmeler = document.createElement('span'); dugmeler.className = 'bilgi-dugmeler'; bilgi.appendChild(dugmeler);
      var klKap = document.createElement('div'); g.appendChild(klKap);
      var t = { yaz: yaziEl, zincir: zincir, dugmeler: dugmeler, c: C0 };
      t.porte = M.Porte.kur(kap, { sik: true, anahtar: AK, notlar: [], maksYukseklik: sigdir(), aciklama: o.aciklama || 'Porte',
        tikla: o.tikla || null, hayaletImlec: !!o.tikla });
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (m) { (o.klavye || function (x) { cal(x, { sure: 0.9 }); })(m); } });
      canli.push(t.porte); canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      /* mel: gösterilecek notalar; aktif: yanan; renk(i): isteğe bağlı; ref: klavyede sabit nokta olacak notalar (varsayılan hepsi) */
      t.goster = function (mel, aktif, renk, ref) {
        t.mel = mel;
        t.porte.guncelle({ notlar: porteNotlar(C0, mel, function (i) { return aktif === i ? TURUNCU : (renk ? renk(i) : KOYU); }), donanim: null });
        t.klavye.temizle();
        if (mel.length) { t.klavye.oktavAyarla(minOktav(mel)); }
        (ref || mel).forEach(function (n) { t.klavye.isaretle(n.midi, 'ref'); });
        if (aktif != null && mel[aktif]) { t.klavye.isaretle(mel[aktif].midi, 'cal'); t.klavye.gorunur(mel[aktif].midi); }
      };
      t.cal = function (mel, aralik, bitis, adimEk) {
        var ar = aralik || HIZ.normal;
        oynat(midiler(mel), ar, function (i) { t.goster(mel, i); if (adimEk) adimEk(i); }, function () { t.goster(mel, null); if (bitis) bitis(); });
      };
      return t;
    }

    /* ADIM 1: yön — çıkıcı / inici / dalgalı / sabit sesli */
    function adimYon(g) {
      metin('Ezgiyi ezberlemenin ilk adımı <strong>yönünü</strong> duymaktır: sesler <strong>yükseliyor</strong> mu (↗), <strong>alçalıyor</strong> mu (↘), yoksa aynı sesi <strong>tekrar</strong> mı ediyor (→)? ' +
        'Bir örnek seç; çalarken notaları izle, çubuktaki oklar her geçişin yönünü gösterir.');
      var t = alan(g, { aciklama: 'Yön örnekleri' });
      var ORN = [
        { ad: 'Çıkıcı ↗', s: [0, 1, 2, 3, 4, 5], not: 'Her nota bir öncekinden yüksek: ezgi yukarı doğru gidiyor.' },
        { ad: 'İnici ↘', s: [5, 4, 3, 2, 1, 0], not: 'Her nota bir öncekinden alçak: ezgi aşağı doğru gidiyor.' },
        { ad: 'Dalgalı ↗↘', s: [2, 3, 4, 3, 2, 1], not: 'Önce yükselir, tepeye varınca geri döner.' },
        { ad: 'Sabit sesli →', s: [2, 2, 3, 4, 4, 3], not: 'Aynı ses art arda tekrarlanır (→); yön bu notalarda değişmez.' }
      ];
      var bt = ORN.map(function (o, i) { return dugme(t.dugmeler, o.ad, function () { sec(i); }); });
      function sec(i) {
        isaretle(bt, bt[i]); var mel = seri(ORN[i].s);
        t.yaz.textContent = ORN[i].not; t.zincir.innerHTML = zincirHtml(mel, -1);
        t.goster(mel, null);
        t.cal(mel, HIZ.normal, null, function (k) { t.zincir.innerHTML = zincirHtml(mel, k); });
      }
      t.goster(seri(ORN[0].s), null); t.yaz.textContent = 'Bir örnek seç ve dinle.'; t.zincir.innerHTML = zincirHtml(seri(ORN[0].s), -1);
    }

    /* ADIM 2: basamaklı hareket ve atlamalar */
    function adimAdim(g) {
      metin('Komşu iki ses arasındaki geçiş <strong>basamaklı</strong> (2’li: yan yana notalar) ya da <strong>atlamalı</strong> (3’lü, 4’lü, 5’li…) olabilir. ' +
        'Basamakta nota bir çizgiden bir aralığa (ya da tersi) geçer; 3’lüde bir çizgi/aralık atlanır, 5’lide dört. Çubukta her geçişin adı yazar.');
      var t = alan(g, { aciklama: 'Basamak ve atlama örnekleri' });
      var ORN = [
        { ad: 'Basamaklı', s: [0, 1, 2, 3, 2, 1], not: 'Hep yan yana notalar: yalnız 2’li hareket.' },
        { ad: 'Küçük atlamalı', s: [0, 2, 4, 3, 1, 4], not: '3’lü atlamalar (bir çizgi ya da aralık atlanır) ve bir basamak.' },
        { ad: 'Karışık', s: [0, 1, 4, 3, 5, 2], not: 'Basamaklar ve daha büyük atlamalar bir arada: 2’li, 4’lü, 2’li, 3’lü, 4’lü.' }
      ];
      var bt = ORN.map(function (o, i) { return dugme(t.dugmeler, o.ad, function () { sec(i); }); });
      function sec(i) {
        isaretle(bt, bt[i]); var mel = seri(ORN[i].s);
        t.yaz.textContent = ORN[i].not; t.zincir.innerHTML = zincirHtml(mel, -1);
        t.goster(mel, null);
        t.cal(mel, HIZ.yavas, null, function (k) { t.zincir.innerHTML = zincirHtml(mel, k); });
      }
      var m0 = seri(ORN[0].s); t.goster(m0, null); t.zincir.innerHTML = zincirHtml(m0, -1); t.yaz.textContent = 'Bir örnek seç ve dinle (yavaş çalar).';
    }

    /* ADIM 3: parçalara bölme (cümle) */
    function adimParca(g) {
      metin('Sekiz notayı tek parça ezberlemek zordur; <strong>dörder notalık iki cümleye</strong> böl. Önce birinci parçayı (<span style="color:' + MAV + '"><b>mavi</b></span>) kafanda tut, ' +
        'sonra ikinciyi (<span style="color:' + TURUNCU + '"><b>turuncu</b></span>) ekle. Cümleler arasındaki kısa nefes bölünme yerini belli eder.');
      var t = alan(g, { aciklama: 'İki cümleli ezgi' });
      var mel = seri([0, 1, 2, 4, 3, 2, 1, 0]);
      var renk = function (i) { return i < 4 ? MAV : TURUNCU; };
      var bt = [];
      function goster(a, b, aktif) { t.mel = mel; t.porte.guncelle({ notlar: porteNotlar(C0, mel, function (i) { return aktif === i ? '#000' : (i < 4 ? MAV : TURUNCU); }) }); }
      function parca(a, b, ad, dugme) {
        isaretle(bt, dugme); var alt = mel.slice(a, b);
        t.yaz.textContent = ad;
        t.klavye.temizle(); alt.forEach(function (n) { t.klavye.isaretle(n.midi, 'ref'); });
        var ar = HIZ.normal;
        oynat(midiler(alt), ar, function (i) {
          t.porte.guncelle({ notlar: porteNotlar(C0, mel, function (k) { return k === a + i ? '#000' : renk(k); }) });
          t.klavye.temizle(); alt.forEach(function (n) { t.klavye.isaretle(n.midi, 'ref'); }); t.klavye.isaretle(alt[i].midi, 'cal'); t.klavye.gorunur(alt[i].midi);
        }, function () { t.porte.guncelle({ notlar: porteNotlar(C0, mel, function (k) { return renk(k); }) }); t.klavye.temizle(); mel.forEach(function (n) { t.klavye.isaretle(n.midi, 'ref'); }); });
      }
      bt.push(dugme(t.dugmeler, '▶ 1. cümle', function () { parca(0, 4, '1. cümle (mavi): ' + mel.slice(0, 4).map(function (n) { return n.ad; }).join(' – ') + '. Yön: yukarı doğru, sonda bir atlama.', bt[0]); }));
      bt.push(dugme(t.dugmeler, '▶ 2. cümle', function () { parca(4, 8, '2. cümle (turuncu): ' + mel.slice(4).map(function (n) { return n.ad; }).join(' – ') + '. Yön: basamak basamak aşağı, toniğe iniş.', bt[1]); }));
      bt.push(dugme(t.dugmeler, '▶ Hepsi', function () { parca(0, 8, 'Tüm ezgi: önce yukarı çıkan cümle, sonra aşağı inen cümle.', bt[2]); }));
      t.porte.guncelle({ notlar: porteNotlar(C0, mel, function (i) { return renk(i); }) }); t.klavye.oktavAyarla(minOktav(mel)); mel.forEach(function (n) { t.klavye.isaretle(n.midi, 'ref'); });
      t.yaz.textContent = 'İki cümleyi tek tek, sonra birlikte dinle.';
    }

    /* ADIM 4: sıradaki notayı bulma yöntemi (adım adım gösterilir) */
    function adimBul(g) {
      metin('Ezgiyi aktarırken her yeni nota için aynı üç soruyu sor: <strong>1) önceki nota hangisi? 2) yön ne? 3) geçiş basamak mı, atlama mı?</strong> ' +
        '“Sıradaki nota ▸” düğmesi bu üç soruyu senin yerine adım adım gösterir; ezgi o ana kadar baştan çalınır.');
      var t = alan(g, { aciklama: 'Sıradaki notayı bulma yöntemi' });
      var mel = seri([4, 5, 4, 2, 3, 1]), k = 0, bt;
      function goster(ses) {
        var gor = mel.slice(0, k + 1);
        t.goster(gor, k, function (i) { return i === 0 ? MAV : KOYU; });
        if (k === 0) { t.yaz.textContent = 'İlk nota ' + oktavAd(mel[0]) + ' verilir. “Sıradaki nota ▸” ile devam et.'; t.zincir.innerHTML = ''; }
        else {
          var f = mel[k].d - mel[k - 1].d;
          t.yaz.textContent = (k + 1) + '. nota: ' + mel[k - 1].ad + ' → ' + mel[k].ad + ' · ' + adimMetni(f) + '.';
          t.zincir.innerHTML = zincirHtml(gor, k);
        }
        if (ses) { oynat(midiler(gor), HIZ.normal, function (i) { t.goster(gor, i, function (j) { return j === 0 ? MAV : KOYU; }); }, function () { t.goster(gor, k, function (j) { return j === 0 ? MAV : KOYU; }); }); }
        bt.disabled = k >= mel.length - 1;
        bt.textContent = k >= mel.length - 1 ? 'Ezgi tamamlandı' : 'Sıradaki nota ▸';
      }
      bt = dugme(t.dugmeler, 'Sıradaki nota ▸', function () { if (k < mel.length - 1) { k++; goster(true); } });
      dugme(t.dugmeler, '↺ Baştan', function () { k = 0; goster(false); });
      dugme(t.dugmeler, '▶ Tümünü çal', function () { var gor = mel.slice(0, k + 1); oynat(midiler(gor), HIZ.normal, function (i) { t.goster(gor, i, function (j) { return j === 0 ? MAV : KOYU; }); }, function () { goster(false); }); });
      goster(false);
    }

    /* ADIM 5: kılavuzlu aktarma (puansız; hatada nazik ipucu, üçüncü denemede nota gösterilir) */
    function adimPratik(g) {
      metin('Şimdi kendin dene — <strong>puan yok</strong>. Ezgi çalar, <strong>ilk nota verilir</strong> (mavi). Sıradaki notayı porteye (fareni portenin üzerine götür, hayalet nota çıkar) ya da klavyeye tıkla. ' +
        'Yanlış olursa ipucu alırsın: önce yön, sonra aralığın boyu; üçüncü denemede nota gösterilir.');
      var C = C0, mel, k, miss, bitti;
      var t = alan(g, { aciklama: 'Aktarma pratiği',
        tikla: function (pos) { gir(Z.konumdan(C, pos)); }, klavye: function (m) { var n = Z.mididen(C, m); if (n) gir(n); } });
      function yeniEzgi() {
        var havuz = [[0, 0], [4, 0], [3, 0]], h = havuz[M.rnd(havuz.length)];
        C = Z.kur(h[0], h[1], 'maj', AK); t.c = C;
        var s = Z.uret(C, { n: 4, tip: 0, onceki: mel ? mel.map(function (n) { return n.s; }) : null }) || [0, 1, 2, 3];
        mel = s.map(C.nota); k = 1; miss = 0; bitti = false;
        t.porte.guncelle({ donanim: Z.donanimOpt(C) });
        cizGir(); t.yaz.textContent = 'Ezgi çalıyor… İlk nota ' + oktavAd(mel[0]) + ' (' + C.ton.ad + '). Sıradaki notayı göster.';
        t.klavye.oktavAyarla(minOktav(mel));
        oynat(midiler(mel), HIZ.yavas, null, null);
      }
      function cizGir(yanlis) {
        var gor = mel.slice(0, k);
        var notlar = porteNotlar(C, gor, function (i) { return i === 0 ? MAV : KOYU; }, function (i) { return i === 0 ? undefined : false; });
        if (yanlis) notlar.push(Z.goster(C, yanlis, KIRMIZI, false));
        t.porte.guncelle({ notlar: notlar, donanim: Z.donanimOpt(C) });
        t.klavye.temizle(); t.klavye.isaretle(mel[0].midi, 'ref');
        if (yanlis) t.klavye.isaretle(yanlis.midi, 'yanlis');
        t.zincir.innerHTML = '';
      }
      function gir(n) {
        if (bitti) { cal(n.midi, { sure: 0.9 }); return; }
        var dogru = mel[k];
        if (n.midi === dogru.midi) {
          cal(n.midi, { sure: 0.9 }); k++; miss = 0; cizGir();
          t.klavye.isaretle(n.midi, 'cal');
          if (k >= mel.length) {
            bitti = true; t.yaz.innerHTML = 'Tamamladın! Şimdi kendi yazdığını ve ezgiyi dinle; hazırsan <strong>Yeni ezgi</strong> ile tekrar dene ya da <strong>Sonraki</strong> ile teste geç.';
            t.porte.guncelle({ notlar: porteNotlar(C, mel, function (i) { return i === 0 ? MAV : YESIL; }) });
          } else t.yaz.textContent = 'Doğru! ' + (k + 1) + '. notayı göster (' + (k) + ' / ' + (mel.length - 1) + ' girildi).';
          return;
        }
        miss++; cal(n.midi, { sure: 0.7 }); cizGir(n);
        var f = dogru.d - mel[k - 1].d, h = Z.hareket(f);
        if (miss === 1) t.yaz.textContent = 'Henüz değil — sorun değil. İpucu: ezgi ' + mel[k - 1].ad + ' notasından sonra ' + (f > 0 ? 'yukarı' : f < 0 ? 'aşağı' : 'aynı sese') + ' gidiyor. ▶ ile ezgiyi tekrar dinle.';
        else if (miss === 2) t.yaz.textContent = 'Bir ipucu daha: ' + (h.tur === 'adim' ? 'yan yana bir nota (basamak, 2’li).' : h.tur === 'sabit' ? 'aynı sesi tekrar ediyor.' : h.boy + '’li bir atlama (' + (h.boy - 2) + ' nota atlanır).');
        else {
          t.yaz.textContent = 'Bu nota ' + oktavAd(dogru) + ' idi; birlikte ekledim. Sıradakine geç.';
          k++; miss = 0; cizGir(); t.klavye.isaretle(dogru.midi, 'dogru');
          if (k >= mel.length) { bitti = true; t.yaz.innerHTML += ' Ezgi tamam — tekrar dinle ve <strong>Yeni ezgi</strong> dene.'; t.porte.guncelle({ notlar: porteNotlar(C, mel, function (i) { return i === 0 ? MAV : KOYU; }) }); }
        }
      }
      dugme(t.dugmeler, '▶ Ezgiyi çal', function () { oynat(midiler(mel), HIZ.yavas, null, null); });
      dugme(t.dugmeler, '⟳ Yeni ezgi', yeniEzgi);
      yeniEzgi();
    }

    function sabitle() {
      if (!MASAUSTU()) { govde.style.minHeight = ''; sabitH = 0; return; }
      if (!sabitH && adim === 0) sabitH = govde.offsetHeight;
      govde.style.minHeight = sabitH ? sabitH + 'px' : '';
    }
    window.addEventListener('resize', function () { sabitH = 0; govde.style.minHeight = ''; });
    function goster() {
      temizle(); govde.innerHTML = '';
      var ad = ADIMLAR[adim];
      M.$('#o-baslik', panel).textContent = ad.baslik;
      M.$('#o-sayac', panel).textContent = 'Adım ' + (adim + 1) + ' / ' + ADIMLAR.length;
      yazi.innerHTML = '';
      ad.govde(govde);
      sabitle();
      M.$('#o-nokta', panel).innerHTML = ADIMLAR.map(function (_, i) { return '<span' + (i === adim ? ' aria-current="step"' : '') + '></span>'; }).join('');
      geri.disabled = adim === 0;
      ileri.textContent = adim === ADIMLAR.length - 1 ? 'Teste geç →' : 'Sonraki →';
    }
    geri.addEventListener('click', function () { if (adim > 0) { adim--; goster(); } });
    ileri.addEventListener('click', function () {
      if (adim < ADIMLAR.length - 1) { adim++; goster(); } else document.getElementById('t-test').click();
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'ogren') iptal(); });
    goster();
  }

  /* ==========================================  SORU ÜRETİMİ (Test)  ========================================== */
  var SEVIYELER = [
    { ad: 'Temel', not: '4 nota · basamaklı · majör', n: 4, tip: 0,
      havuz: [[0, 0, 'maj'], [4, 0, 'maj'], [3, 0, 'maj']] },
    { ad: 'Orta', not: '6 nota · küçük atlamalar · majör, doğal minör', n: 6, tip: 1,
      havuz: [[0, 0, 'maj'], [4, 0, 'maj'], [1, 0, 'maj'], [3, 0, 'maj'], [6, -1, 'maj'], [5, 0, 'dmin'], [2, 0, 'dmin'], [1, 0, 'dmin'], [4, 0, 'dmin']] },
    { ad: 'İleri', not: '8 nota · geniş aralık · armonik minör · Rastgele', n: 8, tip: 2,
      havuz: [[5, 0, 'hmin'], [2, 0, 'hmin'], [1, 0, 'hmin'], [4, 0, 'hmin'], [6, 0, 'hmin'], [0, 0, 'hmin'], [3, 1, 'hmin'], [5, 0, 'maj'], [2, -1, 'maj'], [6, -1, 'maj'], [3, 0, 'maj'], [1, 0, 'dmin']] }
  ];
  var SORU = 10;
  function soruUret(seviye, anahtar, onceki) {
    var S = SEVIYELER[seviye];
    for (var deneme = 0; deneme < 300; deneme++) {
      var h = S.havuz[M.rnd(S.havuz.length)];
      if (onceki && h[0] === onceki.h[0] && h[1] === onceki.h[1] && h[2] === onceki.h[2]) continue;      /* art arda aynı tonalite gelmesin */
      var c = Z.kur(h[0], h[1], h[2], anahtar); if (!c || c.ton.donanim.adet > 3) continue;
      var s = Z.uret(c, { n: S.n, tip: S.tip, onceki: onceki ? onceki.s : null });
      if (!s) continue;
      var mel = s.map(c.nota);
      if (onceki && mel[0].midi === onceki.mel[0].midi && deneme < 200) continue;
      return { h: h, c: c, s: s, mel: mel, n: S.n };
    }
    return null;
  }

  /* ==============================================  TEST  ============================================== */
  function test(panel) {
    var porte, klavye, durum, yonerge = function (t) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(t); };
    var ayar = { seviye: M.depo.oku('ezgi-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol'), hiz: M.depo.oku('ezgi-hiz', 'normal') };

    function kurulum() {
      if (porte) { porte.yokEt(); porte = null; } if (klavye) { klavye.yokEt(); klavye = null; }
      durum = null; iptal();
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      var enBest = M.depo.oku('ezgi-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        '</div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest != null ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('ezgi-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat();
      if (ayar.seviye === 2 && E.secim === 'piyano') E.sec('rastgele');     /* İleri: her soruda farklı tını (araç çubuğundan değiştirilebilir) */
      yonerge('Ezgi çalar, ilk nota verilir. Kalan notaları sırayla portede ya da klavyede göster, sonra “Cevabı kontrol et”e bas.');
      durum = { n: 0, dogru: 0, sure: 0, tekrar: 0, soru: null, kilit: false, onceki: null, t0: 0, giren: [], notaT: 0, notaD: 0, verilen: null, hiz: ayar.hiz };
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button>' +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin ezgin</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="ezgi-kontrol"><span class="arac-et">Hız</span><div class="secici" role="radiogroup" aria-label="Çalma hızı">' +
          '<button type="button" class="cip-dugme" role="radio" data-hiz="normal">Normal</button><button type="button" class="cip-dugme" role="radio" data-hiz="yavas">Yavaş</button></div></div>' +
        '<div class="ezgi-yuvalar" id="q-yuva" aria-live="polite"></div>' +
        '<div class="ezgi-eylem"><button type="button" class="dugme-ince" id="q-geri">↶ Geri al</button><button type="button" class="dugme-ince" id="q-temiz">✕ Temizle</button>' +
        '<button type="button" class="dugme dugme--kat" id="q-kontrol" disabled>Cevabı kontrol et</button></div>' +
        '<div id="q-klavye"></div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { sik: true, anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir(),
        tikla: function (pos) { gir(function (c) { return Z.konumdan(c, pos); }); } });
      klavye = M.Klavye.kur(M.$('#q-klavye', panel), { oktav: 4, oktavDugme: true, tikla: function (m) { gir(function (c) { return Z.mididen(c, m); }); } });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (!durum || !durum.soru) return; if (!durum.kilit) durum.tekrar++; calSoru(); });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen) calMel(durum.verilen.mel, null); });
      M.$('#q-geri', panel).addEventListener('click', geriAl);
      M.$('#q-temiz', panel).addEventListener('click', function () { if (!durum || durum.kilit) return; durum.giren = []; cizSoru(); });
      M.$('#q-kontrol', panel).addEventListener('click', kontrol);
      M.$$('[data-hiz]', panel).forEach(function (b) {
        b.setAttribute('aria-checked', String(b.dataset.hiz === durum.hiz));
        b.addEventListener('click', function () {
          durum.hiz = b.dataset.hiz; ayar.hiz = durum.hiz; M.depo.yaz('ezgi-hiz', ayar.hiz);
          M.$$('[data-hiz]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        });
      });
      soru();
    }

    function calMel(mel, bitis) { oynat(midiler(mel), HIZ[durum.hiz], null, bitis); }
    function calSoru() { calMel(durum.soru.mel, null); }

    function yuvalar() {
      var q = durum.soru, k = durum.giren.length + 1, h = '';
      for (var i = 0; i < q.n; i++) h += '<span class="ezgi-yuva' + (i === 0 ? ' ilk' : durum.sonuc ? (durum.sonuc[i] ? ' dogru' : ' yanlis') : i < k ? ' dolu' : '') + '">' + (i + 1) + '</span>';
      M.$('#q-yuva', panel).innerHTML = h;
      M.$('#q-kontrol', panel).disabled = durum.kilit || k < q.n;
      M.$('#q-geri', panel).disabled = durum.kilit || !durum.giren.length; M.$('#q-temiz', panel).disabled = durum.kilit || !durum.giren.length;
    }
    /* porte ve klavyeyi o anki duruma göre baştan çizer: yalnız ilk nota (sabit) ve girilen notalar */
    function cizSoru() {
      var q = durum.soru, c = q.c;
      var gor = [q.mel[0]].concat(durum.giren);
      porte.guncelle({ anahtar: ayar.anahtar, notlar: porteNotlar(c, gor, function (i) { return i === 0 ? MAV : KOYU; }, function (i) { return i === 0 ? undefined : false; }),
        donanim: Z.donanimOpt(c), aciklama: 'Porte: ' + c.ton.ad + '. Verilen ilk nota ' + q.mel[0].ad + '; girilen nota sayısı ' + durum.giren.length });
      klavye.temizle(); klavye.isaretle(q.mel[0].midi, 'ref');
      yuvalar();
      M.$('#q-cap', panel).textContent = c.ton.ad + ' · ilk nota ' + oktavAd(q.mel[0]) + ' (verildi)';
    }
    function gir(cozum) {
      if (!durum || durum.kilit || !durum.soru) return;
      var q = durum.soru;
      if (durum.giren.length >= q.n - 1) { M.$('#q-gb', panel).className = 'geri-bildirim'; M.$('#q-gb', panel).textContent = 'Tüm notaları girdin. Değiştirmek için “Geri al”, bitirmek için “Cevabı kontrol et”.'; return; }
      var n = cozum(q.c); if (!n) return;
      durum.giren.push(n); cal(n.midi, { sure: 0.8 });
      cizSoru(); klavye.isaretle(n.midi, 'cal'); klavye.gorunur(n.midi);
      plan(function () { if (klavye) klavye.temizle('cal'); }, 650);
      var kalan = q.n - 1 - durum.giren.length;
      M.$('#q-gb', panel).className = 'geri-bildirim';
      M.$('#q-gb', panel).textContent = kalan ? 'Girilen: ' + durum.giren.length + ' / ' + (q.n - 1) + '. ' + kalan + ' nota kaldı.' : 'Tüm notaları girdin. Kontrol etmeden önce dinleyip düzeltebilirsin.';
    }
    function geriAl() { if (!durum || durum.kilit || !durum.giren.length) return; durum.giren.pop(); iptal(); cizSoru(); }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru(); iptal();
      var q = soruUret(ayar.seviye, ayar.anahtar, durum.onceki);
      if (!q) { q = soruUret(0, ayar.anahtar, null); }
      durum.soru = q; durum.onceki = q; durum.kilit = false; durum.verilen = null; durum.giren = []; durum.sonuc = null; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim';
      M.$('#q-gb', panel).textContent = 'İlk nota verildi (mavi). Ezgiyi dinle, sonraki notaları sırayla göster.';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true;
      M.$('#q-dinle', panel).textContent = '▶ Tekrar çal';
      /* her soruda klavye, girilen notalar ve geçici zamanlayıcılar sıfırlanır */
      klavye.temizle(); klavye.oktavAyarla(minOktav(q.mel));
      cizSoru();
      calSoru();
    }

    function kontrol() {
      if (!durum || durum.kilit) return;
      var q = durum.soru; if (durum.giren.length < q.n - 1) return;
      durum.kilit = true; durum.sure += (performance.now() - durum.t0) / 1000; iptal();
      var c = q.c, ogr = [q.mel[0]].concat(durum.giren), dogruSay = 0, items = [];
      q.mel.forEach(function (n, i) {
        var ok = i === 0 || ogr[i].midi === n.midi;
        if (i > 0 && ok) dogruSay++;
        if (i === 0) items.push(Z.goster(c, n, MAV, oktavAd(n)));
        else if (ok) items.push(Z.goster(c, n, YESIL, n.ad));
        else {
          var a = Z.goster(c, n, YESIL, false), b = Z.goster(c, ogr[i], KIRMIZI, false);
          items.push({ akor: [{ pos: a.pos, acc: a.acc, bekar: a.bekar, renk: YESIL }, { pos: b.pos, acc: b.acc, bekar: b.bekar, renk: KIRMIZI }], renk: KOYU, etiket: n.ad });
        }
      });
      var hep = dogruSay === q.n - 1; durum.sonuc = q.mel.map(function (n, i) { return i === 0 || ogr[i].midi === n.midi; });
      durum.notaT += q.n - 1; durum.notaD += dogruSay;
      durum.verilen = hep ? null : { mel: ogr };
      porte.guncelle({ notlar: items, donanim: Z.donanimOpt(c), aciklama: 'Porte: doğru ezgi yeşil, yanlış girilen notalar kırmızı' });
      klavye.temizle();
      q.mel.forEach(function (n) { klavye.isaretle(n.midi, 'dogru'); });
      ogr.forEach(function (n, i) { if (i && n.midi !== q.mel[i].midi && !q.mel.some(function (m) { return m.midi === n.midi; })) klavye.isaretle(n.midi, 'yanlis'); });
      var gb = M.$('#q-gb', panel);
      M.$('#q-dinle', panel).textContent = '▶ Doğru ezgi';
      yuvalar(); M.$('#q-kontrol', panel).disabled = true;
      M.$('#q-cap', panel).textContent = q.mel.map(function (n) { return n.ad; }).join(' – ');
      if (hep) {
        durum.dogru++;
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru! Ezgi: ' + q.mel.map(function (n) { return n.ad; }).join(' – ') + '.';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 3200);
        M.$('#q-ileri', panel).hidden = false;
        calMel(q.mel, null);
      } else {
        gb.className = 'geri-bildirim yanlis';
        var iy = durum.sonuc.indexOf(false), ilkYanlis = 'İlk fark ' + (iy + 1) + '. notada: ezgi ' + q.mel[iy - 1].ad + ' → ' + q.mel[iy].ad + ', ' + adimMetni(q.mel[iy].d - q.mel[iy - 1].d).replace(/^\S+ /, '') + '.';
        gb.textContent = dogruSay + ' / ' + (q.n - 1) + ' nota doğru. ' + ilkYanlis + ' Yeşil: ezgi, kırmızı: senin girdiğin.';
        M.$('#q-sen', panel).hidden = false; M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
        calMel(q.mel, null);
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
      iptal(); clearTimeout(durum.otomatik);
      var d = durum.dogru, ort = (durum.sure / SORU).toFixed(0), tk = durum.tekrar, yuz = durum.notaT ? Math.round(durum.notaD / durum.notaT * 100) : 0;
      var yildiz = d >= 9 ? 3 : d >= 7 ? 2 : d >= 5 ? 1 : 0;
      var eski = M.depo.oku('ezgi-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('ezgi-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('ezgi-tekrari', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Ezgilerin tamamı doğru: ' + d + ' · Notaların %' + yuz + '’i doğru · Soru başına ortalama ' + ort + ' sn · ' + tk + ' kez “Tekrar çal”.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Ezgileri kulağınla porteye aktarıyorsun.' : yildiz >= 1 ? 'İyi gidiyorsun. Ezgiyi cümlelere bölüp yönünü ve atlamalarını takip etmeyi Öğren sekmesinde tekrar dene.' : 'Öğren sekmesindeki adımlarla tekrar çalış; “Yavaş” hız ve “Tekrar çal” sana yardımcı olur.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Modül ' + (SONRAKI.no < 10 ? '0' : '') + SONRAKI.no + ' · ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') { e.preventDefault(); if (durum.kilit) sonraki(); else kontrol(); }
      else if (e.key === 'Backspace' && !durum.kilit) { e.preventDefault(); geriAl(); }
      else if ((e.key === 'r' || e.key === 'R') && durum.soru) { e.preventDefault(); if (!durum.kilit) durum.tekrar++; calSoru(); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; if (porte) { porte.yokEt(); porte = null; } if (klavye) { klavye.yokEt(); klavye = null; } kurulum(); } });
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'Tonu, uzunluğu ve hareketi seç; ezgiyi dinle ya da porteye tıklayıp kendi ezgini kur.',
    ogren: 'Beş adımda ezginin yönünü, basamak ve atlamaları, cümlelere bölmeyi ve aktarmayı öğren.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
