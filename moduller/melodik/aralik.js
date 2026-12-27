/* Modül 03 · Aralık Tanıma — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, MOD = M.modul('aralik');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Melodik · armonik', '7 enstrüman', 'Keşfet · Öğren · Test']);

  /* ---------- ortak yardımcılar (modül 01/02 ile aynı şablon) ---------- */
  function sigdir() { return function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.55) : null; }; }
  var MASAUSTU = function () { return window.innerWidth >= 761 && window.innerHeight >= 521; };
  function arac(anahtarId, enstId) {
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div></div>';
  }
  function cal(midiler, o) { M.Ses.baslat(); return E.cal(midiler, o); }
  function kacis(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function pc(m) { return ((m % 12) + 12) % 12; }

  /* ---------- aralık verisi: s = yarım ses, n = basamak (adlandırma sayısı − 1) ---------- */
  var INT = [
    { s: 0, n: 0, ad: 'Tam 1’li', kisa: 'Tam 1’li', ipucu: 'Aynı ses iki kez: aralarında hiç uzaklık yok.' },
    { s: 1, n: 1, ad: 'Küçük 2’li', kisa: 'Küçük 2’li', ipucu: 'Köpekbalığı (Jaws) temasının iki sesi: Mi–Fa', ezgi: [0, 1, 0, 1, 0, 1], tempo: 0.34, ezgiAd: 'Jaws (Köpekbalığı)', ipucuAsagi: 'Für Elise’in ilk iki sesi: Mi–Re♯' },
    { s: 2, n: 1, ad: 'Büyük 2’li', kisa: 'Büyük 2’li', ipucu: '“Mutlu yıllar sana”: “mut–lu yıl” derken Sol–Sol–La', ezgi: [0, 0, 2, 0, 5, 4], ezgiAd: 'Mutlu Yıllar Sana', ipucuAsagi: 'Neşeye Övgü’nün inişi: Sol–Fa' },
    { s: 3, n: 2, ad: 'Küçük 3’lü', kisa: 'Küçük 3’lü', ipucu: 'Minör akorun ilk iki sesi: La–Do. “Greensleeves” ezgisi böyle başlar', ezgi: [0, 3, 5, 7, 8, 7], ezgiAd: 'Greensleeves' },
    { s: 4, n: 2, ad: 'Büyük 3’lü', kisa: 'Büyük 3’lü', ipucu: 'Majör akorun ilk iki sesi: Do–Mi. İnerken Beethoven’ın 5. Senfoni’sinin girişi: Sol–Mi♭', ezgi: [0, 4, 5, 7, 0, 4], ezgiAd: 'When the Saints Go Marching In' },
    { s: 5, n: 3, ad: 'Tam 4’lü', kisa: 'Tam 4’lü', ipucu: 'Gelin marşının başı: Do–Fa. “Mutlu yıllar sana”da “-lar sa-” derken de duyulur', ezgi: [0, 5, 5, 5, 7, 5], ezgiAd: 'Gelin Marşı' },
    { s: 6, n: 3, ad: 'Artık 4’lü / Eksik 5’li', kisa: 'Artık 4’lü', alt: 'Eksik 5’li', ipucu: 'Simpsonlar dizisinin müziği: Do–Fa♯–Sol. Üçüncü ses gelince gerginlik çözülür', ezgi: [0, 6, 7, 0, 6, 7], ezgiAd: 'Simpsonlar' },
    { s: 7, n: 4, ad: 'Tam 5’li', kisa: 'Tam 5’li', ipucu: '“Daha Dün Annemizin”: “da–ha dün an–” derken Do–Do–Sol–Sol', ezgi: [0, 0, 7, 7, 9, 9], ezgiAd: 'Daha Dün Annemizin' },
    { s: 8, n: 5, ad: 'Küçük 6’lı', kisa: 'Küçük 6’lı', ipucu: 'Tam 5’liden bir yarım ses geniş; önce Do–Sol’ü söyle, sonra bir yarım ses çık.' },
    { s: 9, n: 5, ad: 'Büyük 6’lı', kisa: 'Büyük 6’lı', ipucu: '“Jingle Bells” şarkısının sözlü bölümü böyle sıçrar: Sol–Mi', ezgi: [0, 9, 7, 5, 0], ezgiAd: 'Jingle Bells' },
    { s: 10, n: 6, ad: 'Küçük 7’li', kisa: 'Küçük 7’li', ipucu: 'Oktavdan 2 yarım ses eksik: içinden oktavı söyle, bir tam ses geri gel.' },
    { s: 11, n: 6, ad: 'Büyük 7’li', kisa: 'Büyük 7’li', ipucu: 'Oktavdan yalnızca 1 yarım ses eksik: Si, üstündeki Do’ya çekilir.' },
    { s: 12, n: 7, ad: 'Tam 8’li', kisa: 'Tam 8’li', ipucu: '“Mutlu yıllar sana”nın üçüncü dizesi: “mut–lu yıl–” derken Sol–Sol–Sol’', ezgi: [0, 0, 12, 9, 5, 4, 2], ezgiAd: 'Mutlu Yıllar Sana, üçüncü dize' }
  ];
  function adS(s) { return s >= 0 && s <= 12 ? INT[s] : null; }
  function adlandir(s) { s = Math.abs(s); return s <= 12 ? INT[s].ad : 'Oktavdan geniş aralık'; }

  /* ---------- MIDI ↔ porte ---------- */
  var DIYEZLI = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
  var BEMOLLU = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  var REF_MIDI = { sol: 60, fa: 48, alto: 60, tenor: 60 };
  function yazim(midi, bemol) {
    var t = (bemol ? BEMOLLU : DIYEZLI)[pc(midi)], oktav = Math.floor(midi / 12) - 1;
    return { adim: t[0], acc: t[1], oktav: oktav, ad: P.ADLAR[t[0]] + P.isaret(t[1]), d: oktav * 7 + t[0] };
  }
  function konum(anahtar, midi, bemol) {
    var y = yazim(midi, bemol), pos = y.d - P.ANAHTAR[anahtar].bot;
    if (pos < -6 || pos > 14) return null;
    return { pos: pos, acc: y.acc, ad: y.ad, oktav: y.oktav };
  }
  function kisaAd(midi, bemol) { var y = yazim(midi, bemol); return y.ad + y.oktav; }
  /* İkinci notanın doğru yazımı çekirdekteki M.Aralik'tan gelir (Sol + küçük 3'lü = Si♭) */
  function ikinci(anahtar, aMidi, s, n, yon) {
    var k2 = M.Aralik.ikinci(anahtar, konum(anahtar, aMidi, false), s, n, yon);
    return k2 || konum(anahtar, aMidi + yon * s, yon < 0);
  }
  function notaNesnesi(k, renk, ekstra) { return k ? Object.assign({ pos: k.pos, acc: k.acc, renk: renk, etiket: k.ad + k.oktav }, ekstra || {}) : null; }
  function ilkOktav(anahtar) { return Math.floor(REF_MIDI[anahtar] / 12) - 1; }
  function aralikCal(a, b, melodik, sure) {
    if (melodik) return cal([a, b], { aralik: 0.95, sure: sure || 1.0 });
    return cal([a, b], { es: true, sure: 1.8 });
  }

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), a = null, b = null, melodik = M.depo.oku('aralik-melodik', true), yon = 1, ka = null, kb = null, porte, klavye;
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>İki sesi dinle, aralığı bul</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat"><p>Klavyeden ya da portedeki çizgi ve aralıklardan <strong>iki ses</strong> seç; ya da aşağıdan hazır bir aralık seç. Aralığın <strong>adı</strong>, <strong>yarım ses</strong> sayısı ve iki notanın yeri kartın altında yazar.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Ok tuşlarıyla ses seç, Enter ile dinle."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="bilgi-sol"><div class="aralik-ad nota-oku--bos" id="k-ad">Önce bir ses seç</div><div class="zincir" id="k-zincir"></div></div>' +
        '<span class="bilgi-dugmeler"><span class="secici secici--mini" role="radiogroup" aria-label="Yön"><button type="button" class="cip-dugme" role="radio" data-y="1" aria-checked="true">↑ Çıkıcı</button><button type="button" class="cip-dugme" role="radio" data-y="-1" aria-checked="false">↓ İnici</button></span>' +
        '<span class="secici secici--mini" role="radiogroup" aria-label="Çalma biçimi"><button type="button" class="cip-dugme" role="radio" data-m="1" aria-checked="' + melodik + '">Melodik</button><button type="button" class="cip-dugme" role="radio" data-m="0" aria-checked="' + !melodik + '">Armonik</button></span></span></div>' +
      '</div><div id="k-klavye"></div><div class="aralik-sirasi" id="k-aralik" role="group" aria-label="Hazır aralıklar"></div></div>';
    var ad = M.$('#k-ad', panel), zincir = M.$('#k-zincir', panel), kap = M.$('#k-porte', panel);
    var sirasi = M.$('#k-aralik', panel);
    sirasi.innerHTML = INT.slice(1).map(function (I) { return '<button type="button" class="aralik-dugme" data-s="' + I.s + '" title="' + kacis(I.ad) + '">' + kacis(I.kisa) + '</button>'; }).join('');

    function ciz() {
      var notlar = [];
      if (a != null) { var n1 = notaNesnesi(ka || konum(anahtar, a, false), '#2B2F45'); if (n1) notlar.push(n1); }
      if (b != null) { var n2 = notaNesnesi(kb || konum(anahtar, b, b < a), '#5B5BD6'); if (n2) notlar.push(Object.assign({}, n2, { renk: '#5B5BD6' })); }
      porte.guncelle({ anahtar: anahtar, notlar: notlar, aciklama: P.ANAHTAR[anahtar].ad });
      klavye.temizle();
      if (a != null) klavye.isaretle(a, 'cal');
      if (b != null) klavye.isaretle(b, 'cal');
    }
    function bilgi() {
      zincir.innerHTML = '';
      if (a == null) { ad.className = 'aralik-ad nota-oku--bos'; ad.textContent = 'Önce bir ses seç'; return; }
      if (b == null) { ad.className = 'aralik-ad nota-oku--bos'; ad.textContent = kisaAd(a, false) + ' — şimdi ikinci sesi seç'; return; }
      var s = Math.abs(b - a);
      ad.className = 'aralik-ad'; ad.textContent = ka && kb ? M.Aralik.adlandir(anahtar, ka, kb) : adlandir(s);
      zincir.innerHTML = '<span>' + s + ' yarım ses</span><span>' + (b >= a ? 'çıkıcı' : 'inici') + '</span><span>' + (ka ? ka.ad + ka.oktav : kisaAd(a, false)) + ' → ' + (kb ? kb.ad + kb.oktav : kisaAd(b, b < a)) + '</span>' + (melodik ? '' : '<span>birlikte</span>');
    }
    function calAralik() { if (a != null && b != null) aralikCal(a, b, melodik); }
    /* iki ses belli olunca yazım aralığa göre seçilir (siyah tuş: Sol→Si♭, La♯ değil) */
    function yazimBelirle() {
      var y = M.Aralik.ciftYazim(anahtar, a, b); ka = y.k1; kb = y.k2;
    }
    function sec(midi) {
      if (a == null || b != null) { a = midi; b = null; ka = null; kb = null; cal(midi, { sure: 1.0 }); klavye.gorunur(midi); }
      else { b = midi; yazimBelirle(); cal(midi, { sure: 0.9 }); M.Ses.sonra(function () { cal([a, b], { es: true, sure: 1.9 }); }, 1000); klavye.gorunur(midi); }   /* yalnızca basılan 2. ses, kısa arayla ikisi birlikte (armonik) */
      bilgi(); ciz();
    }
    function hazir(s) {
      if (a == null) a = REF_MIDI[anahtar];
      b = a + yon * s; yazimBelirle();
      M.$$('.aralik-dugme', sirasi).forEach(function (x) { x.classList.toggle('on', +x.dataset.s === s); });
      bilgi(); ciz(); calAralik();
    }
    porte = M.Porte.kur(kap, { anahtar: anahtar, maksYukseklik: sigdir(), tikla: function (pos) { sec(P.midi(anahtar, pos, 0)); } });
    klavye = M.Klavye.kur(M.$('#k-klavye', panel), { oktav: ilkOktav(anahtar), oktavDugme: true, tikla: sec });
    sirasi.addEventListener('click', function (e) { var d = e.target.closest('.aralik-dugme'); if (d) hazir(+d.dataset.s); });
    M.$$('[data-y]', panel).forEach(function (d) {
      d.addEventListener('click', function () {
        yon = +d.dataset.y; M.$$('[data-y]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === d)); });
      });
    });
    M.$$('[data-m]', panel).forEach(function (d) {
      d.addEventListener('click', function () {
        melodik = d.dataset.m === '1'; M.depo.yaz('aralik-melodik', melodik);
        M.$$('[data-m]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === d)); });
        bilgi(); calAralik();
      });
    });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), {
      baslangic: anahtar,
      degisti: function (id) {
        anahtar = id; M.depo.yaz('anahtar', id); klavye.oktavAyarla(ilkOktav(id));
        a = null; b = null; ka = null; kb = null; M.$$('.aralik-dugme', sirasi).forEach(function (x) { x.classList.remove('on'); }); bilgi(); ciz();
      }
    });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    kap.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (k) { e.preventDefault(); sec((b != null ? b : a != null ? a : REF_MIDI[anahtar]) + k); }
      else if (e.key === 'Enter') { e.preventDefault(); calAralik(); }
    });
    bilgi(); ciz();
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], DO4 = 60;
    var ADIMLAR = [
      { baslik: 'Aralık: iki ses arasındaki uzaklık', govde: adimNedir },
      { baslik: 'Tam aralıklar: 1’li, 4’lü, 5’li, 8’li', govde: function (g) { listeAdimi(g, [0, 5, 7, 12], '<p>Tam aralıklar <strong>duru ve sağlam</strong> duyulur, çünkü iki sesin titreşimleri birbirine kolay oturur. Her birini bildiğin bir ezgiye bağla; düğmeye bas, ezgiyi içinden söyle.</p>'); } },
      { baslik: 'Büyük ve küçük: 2’li ve 3’lü', govde: function (g) { listeAdimi(g, [1, 2, 3, 4], '<p>İkililer ve üçlüler iki boydur: <strong>büyük</strong> aralık, küçüğünden <strong>bir yarım ses</strong> daha geniştir. Üçlüde farkı <strong>renginden</strong> tanırsın: küçüğü koyu, büyüğü parlaktır. İkilide renge değil genişliğe bak: Küçük 2’li dar, Büyük 2’li rahat bir adımdır.</p>'); } },
      { baslik: '6’lı ve 7’liler, bir de Artık 4’lü', govde: function (g) { listeAdimi(g, [8, 9, 10, 11, 6], '<p>6’lı ve 7’liler geniştir; 7’lileri <strong>oktavdan geri sayarak</strong> bul. Ortada <strong>Artık 4’lü</strong> (Tritonos, 6 yarım ses) var: tam oktavın yarısı.</p>'); } },
      { baslik: 'Çıkıcı mı, inici mi?', govde: adimYon }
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
    function metin(html) { var d = document.createElement('div'); d.className = 'anlat'; d.innerHTML = html; yazi.appendChild(d); }
    function dugme(bilgi, yaziMetni, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince'; b.textContent = yaziMetni;
      b.addEventListener('click', fn); bilgi.appendChild(b); return b;
    }
    function alan(g, o) {
      var kutu = document.createElement('div'); kutu.className = 'tahta'; g.appendChild(kutu);
      var kap = document.createElement('div'); kutu.appendChild(kap);
      var bilgi = document.createElement('div'); bilgi.className = 'tahta-bilgi'; kutu.appendChild(bilgi);
      var yaziEl = document.createElement('span'); yaziEl.className = 'tahta-ipucu'; yaziEl.innerHTML = o.altyazi || ''; bilgi.appendChild(yaziEl);
      var dugmeler = document.createElement('span'); dugmeler.className = 'bilgi-dugmeler'; bilgi.appendChild(dugmeler);
      var klKap = document.createElement('div'); g.appendChild(klKap);
      var t = { yaz: yaziEl, dugmeler: dugmeler };
      t.porte = M.Porte.kur(kap, { anahtar: 'sol', notlar: [], maksYukseklik: sigdir(), aciklama: o.aciklama || 'Porte', tikla: function (pos) { t.tek(P.midi('sol', pos, 0)); } });
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (m) { t.tek(m); } });
      canli.push(t.porte); canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      t.tek = function (midi) {
        cal(midi, { sure: 1.1 });
        t.klavye.temizle(); t.klavye.isaretle(midi, 'cal'); t.klavye.gorunur(midi);
        var n = notaNesnesi(konum('sol', midi, false), '#5B5BD6'); t.porte.guncelle({ notlar: n ? [n] : [] });
      };
      /* iki notayı portede ve klavyede göster */
      t.cift = function (aM, bM, k2) {
        t.klavye.temizle(); t.klavye.isaretle(aM, 'cal'); t.klavye.isaretle(bM, 'cal'); t.klavye.gorunur(Math.min(aM, bM));
        var nl = [notaNesnesi(konum('sol', aM, false), '#2B2F45'), Object.assign({}, k2 || notaNesnesi(konum('sol', bM, bM < aM), '#5B5BD6'), { renk: '#5B5BD6' })].filter(Boolean);
        t.porte.guncelle({ notlar: nl });
      };
      return t;
    }
    function adimNedir(g) {
      metin('<p>Buradaki <strong>aralık</strong>, portedeki boşluk değil, iki sesin <strong>uzaklığıdır</strong>. Sayarak bulunur: Do <strong>1</strong>, Re 2, Mi 3; demek ki Do–Mi bir <strong>3’lüdür</strong>. En sık yanlış, saymaya ilk notadan değil ikinciden başlamaktır.</p>');
      var t = alan(g, { altyazi: 'Do (1) – Re (2) – Mi (3) = <strong>3’lü</strong>', aciklama: 'Do ile Mi arasındaki aralık' });
      t.cift(DO4, DO4 + 4, notaNesnesi(ikinci('sol', DO4, 4, 2, 1), '#5B5BD6'));
      dugme(t.dugmeler, '▶ Sırayla (melodik)', function () { aralikCal(DO4, DO4 + 4, true); });
      dugme(t.dugmeler, '▶ Birlikte (armonik)', function () { aralikCal(DO4, DO4 + 4, false); });
    }
    /* Düğmelerle aralık tanıtımı: kök her zaman orta Do */
    function listeAdimi(g, liste, html) {
      metin(html);
      var t = alan(g, { altyazi: 'Bir aralık düğmesine bas.', aciklama: 'Do’dan başlayan aralık' });
      liste.forEach(function (s) {
        var I = adS(s);
        dugme(t.dugmeler, I.kisa, function () {
          var k2 = notaNesnesi(ikinci('sol', DO4, I.s, I.n, 1), '#5B5BD6');
          t.cift(DO4, DO4 + s, k2); aralikCal(DO4, DO4 + s, true);
          t.yaz.innerHTML = '<strong>' + kacis(I.ad) + '</strong> · ' + s + ' yarım ses · ' + kacis(I.ipucu);
          /* hatırlatıcı ezgi: önce hedef aralık (vurgulu), kısa bir aradan sonra ezginin ilk 4–6 sesi */
          if (I.ezgi) {
            var ar = I.tempo || 0.5, ms = I.ezgi.map(function (o) { return DO4 + o; });
            M.Ses.sonra(function () {
              cal(ms, { aralik: ar, sure: ar * 1.2 });
              t.yaz.innerHTML = '<strong>♫ ' + kacis(I.ezgiAd) + '</strong> · ilk sesleri dinle; aralık: ' + kacis(I.kisa);
              ms.forEach(function (m, i) {
                M.Ses.sonra(function () { t.klavye.temizle(); t.klavye.isaretle(m, 'cal'); }, 60 + i * ar * 1000);
              });
              M.Ses.sonra(function () { t.cift(DO4, DO4 + s, k2); t.yaz.innerHTML = '<strong>' + kacis(I.ad) + '</strong> · ' + s + ' yarım ses · ' + kacis(I.ipucu); }, 60 + ms.length * ar * 1000 + 300);
            }, 2300);
          }
        });
      });
    }
    /* Yön: demo + puansız alıştırma */
    function adimYon(g) {
      metin('<p><strong>Çıkıcı</strong> aralıkta ikinci ses daha <strong>tiz</strong> (portede yukarı), <strong>inici</strong> aralıkta daha <strong>pes</strong> (aşağı) olur. “Yeni aralık”a bas, sesin yönünü bul; düğmeler önce örnek çalar.</p>');
      var t = alan(g, { altyazi: 'Önce örneği dinle: Do → Sol.', aciklama: 'Çıkıcı ve inici aralık örneği' });
      var h = null, kilit = true;
      function goster(aM, bM, renk, k2) {
        var n1 = notaNesnesi(konum('sol', aM, false), '#2B2F45'), n2 = notaNesnesi(k2 || konum('sol', bM, bM < aM), renk);
        t.klavye.temizle(); t.klavye.isaretle(aM, 'cal'); t.klavye.isaretle(bM, 'cal');
        t.porte.guncelle({ notlar: [n1, n2].filter(Boolean) });
      }
      function demo(yon) {
        var aM = yon > 0 ? DO4 : DO4 + 7, bM = yon > 0 ? DO4 + 7 : DO4;
        goster(aM, bM, '#5B5BD6', ikinci('sol', aM, 7, 4, yon)); aralikCal(aM, bM, true);
        t.yaz.innerHTML = yon > 0 ? '<strong>Çıkıcı:</strong> Do → Sol, ikinci nota yukarıda.' : '<strong>İnici:</strong> Sol → Do, ikinci nota aşağıda.';
      }
      function cevap(yon) {
        if (!h || kilit) { demo(yon); return; }
        kilit = true; var ok = yon === h.yon;
        goster(h.a, h.b, ok ? '#12A58A' : '#E5566D', h.k2); aralikCal(h.a, h.b, true);
        t.yaz.innerHTML = '<strong style="color:' + (ok ? '#0F5B3C' : '#8A1F32') + '">' + (ok ? 'Doğru!' : 'Bu aralık ' + (h.yon > 0 ? 'çıkıcıydı' : 'iniciydi') + '.') + '</strong> ' + kacis(adS(h.s).ad) + ': ' + kisaAd(h.a, false) + ' → ' + (h.k2 ? h.k2.ad + h.k2.oktav : kisaAd(h.b, h.b < h.a));
      }
      dugme(t.dugmeler, '▶ Yeni aralık', function () {
        var kok = [60, 62, 64, 65, 67, 69][M.rnd(6)], S = [3, 4, 5, 7][M.rnd(4)], y = M.rnd(2) ? 1 : -1;
        var a2 = y > 0 ? kok : kok + S, b2 = y > 0 ? kok + S : kok;
        h = { a: a2, b: b2, yon: y, s: S, k2: ikinci('sol', a2, S, adS(S).n, y) }; kilit = false;
        t.klavye.temizle(); t.porte.guncelle({ notlar: [] });
        aralikCal(a2, b2, true);
        t.yaz.textContent = 'İkinci ses daha tiz mi, daha pes mi? Aşağıdan seç.';
      });
      dugme(t.dugmeler, '↑ Çıkıcı', function () { cevap(1); });
      dugme(t.dugmeler, '↓ İnici', function () { cevap(-1); });
    }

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
  var SEVIYELER = [{ ad: 'Temel', not: 'Çıkıcı · melodik · 5 aralık' }, { ad: 'Orta', not: 'Çıkıcı + inici · 9 aralık' }, { ad: 'İleri', not: 'Tüm aralıklar · melodik/armonik' }];
  var HAVUZ = [[2, 4, 5, 7, 12], [1, 2, 3, 4, 5, 7, 8, 9, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]];
  var KOLON = [5, 5, 6];
  var SORU = 10;

  /* Rastgele kök notalı aralık sorusu: iki nota da portenin 2 ek çizgi sınırı içinde, yazım kuramsal olarak doğru */
  function soruUret(anahtar, seviye, mod, onceki) {
    var havuz = HAVUZ[seviye], bot = P.ANAHTAR[anahtar].bot, deneme = 0;
    while (deneme++ < 400) {
      var s = M.pick(havuz); if (onceki && s === onceki.s && deneme < 100) continue;
      var I = adS(s), melodik = mod === 'melodik' ? true : mod === 'armonik' ? false : Math.random() < 0.5;
      var yon = (seviye === 0 || !melodik) ? 1 : (Math.random() < 0.5 ? 1 : -1);
      var pos = -4 + M.rnd(17), d = bot + pos, kok = P.midi(anahtar, pos, 0);
      var pos2 = pos + yon * I.n; if (pos2 < -4 || pos2 > 12) continue;
      var d2 = d + yon * I.n, hedef = kok + yon * I.s, acc2 = hedef - P.d2m(d2, 0), adim = P.mod7(d2);
      if (Math.abs(acc2) > 1) continue;
      if ((acc2 === 1 && (adim === 2 || adim === 6)) || (acc2 === -1 && (adim === 0 || adim === 3))) continue;
      /* güvence: yazılan iki notanın (basamak + yarım ses) adı soruyla birebir uyuşmalı */
      var k1 = { pos: pos, acc: 0 }, k2 = { pos: pos2, acc: acc2 };
      if (s !== 6 && M.Aralik.adlandir(anahtar, k1, k2) !== I.ad) continue;
      return { s: s, I: I, yon: yon, melodik: melodik, pos1: pos, pos2: pos2, acc2: acc2, midi1: kok, midi2: hedef };
    }
    return null;
  }

  function test(panel) {
    var ayar = { seviye: M.depo.oku('aralik-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol'), mod: M.depo.oku('aralik-test-mod', 'karisik') };
    var durum = null, porte = null;
    function yonerge(m) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(m); }
    function modEfektif() { return ayar.seviye === 2 ? ayar.mod : 'melodik'; }

    function kurulum() {
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      var enBest = M.depo.oku('aralik-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        (ayar.seviye === 2 ? '<div class="arac-grup"><span class="arac-et">Çalma</span><div class="secici" role="radiogroup" aria-label="Çalma biçimi">' +
          [['melodik', 'Melodik'], ['armonik', 'Armonik'], ['karisik', 'Karışık']].map(function (m) { return '<button type="button" class="cip-dugme" role="radio" data-mod="' + m[0] + '" aria-checked="' + (m[0] === ayar.mod) + '">' + m[1] + '</button>'; }).join('') + '</div></div>' : '') +
        '</div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('aralik-test-seviye', ayar.seviye); kurulum(); });
      });
      M.$$('[data-mod]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.mod = b.dataset.mod; M.depo.yaz('aralik-test-mod', ayar.mod); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat(); yonerge('İki sesi dinle; aralığın adını altındaki düğmelerden seç.');
      durum = { n: 0, dogru: 0, sure: 0, soru: null, kilit: false, onceki: null, t0: 0 };
      var havuz = HAVUZ[ayar.seviye];
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button>' +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin cevabın</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="cevaplar cevaplar--aralik" id="q-cevap" role="group" aria-label="Aralığın adı" style="--kol:' + KOLON[ayar.seviye] + '">' +
        havuz.map(function (s, i) { var I = adS(s); return '<button type="button" class="cevap" data-s="' + s + '">' + kacis(I.kisa) + (I.alt ? '<small>' + kacis(I.alt) + '</small>' : '') + '<kbd>' + (i < 9 ? i + 1 : '') + '</kbd></button>'; }).join('') + '</div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir() });
      M.$$('.cevap', panel).forEach(function (b) { b.addEventListener('click', function () { cevap(+b.dataset.s); }); });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) soruCal(durum.soru, durum.soru.s); });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen != null) soruCal(durum.soru, durum.verilen); });
      soru();
    }

    /* aynı kök ve yönle, istenen aralığı çalar */
    function soruCal(q, s) {
      var b = q.midi1 + q.yon * s;
      if (q.yon > 0) aralikCal(q.midi1, b, q.melodik); else aralikCal(q.midi1, b, q.melodik);
    }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var q = soruUret(ayar.anahtar, ayar.seviye, modEfektif(), durum.onceki);
      durum.soru = q; durum.onceki = q; durum.kilit = false; durum.verilen = null; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim'; M.$('#q-gb', panel).textContent = 'Duyduğun aralık hangisi?';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true; M.$('#q-cevap', panel).dataset.kilit = '0';
      M.$('#q-cap', panel).textContent = q.melodik ? 'Melodik: sesler sırayla' : 'Armonik: sesler birlikte';
      M.$$('.cevap', panel).forEach(function (b) { b.className = 'cevap'; });
      porte.guncelle({ anahtar: ayar.anahtar, notlar: [], vurgu: null, aciklama: 'Porte: notalar gizli' });
      soruCal(q, q.s);
    }

    function cevap(s) {
      if (!durum || durum.kilit || !durum.soru) return;
      var q = durum.soru, ok = s === q.s;
      durum.kilit = true; durum.verilen = s; M.$('#q-cevap', panel).dataset.kilit = '1';
      durum.sure += (performance.now() - durum.t0) / 1000;
      var butonlar = M.$$('.cevap', panel), gb = M.$('#q-gb', panel);
      var n1 = { pos: q.pos1, acc: 0, renk: '#2B2F45', etiket: P.notaAdi(ayar.anahtar, q.pos1, 0) };
      var n2 = { pos: q.pos2, acc: q.acc2, renk: ok ? '#12A58A' : '#E5566D', etiket: P.ADLAR[P.mod7(P.ANAHTAR[ayar.anahtar].bot + q.pos2)] + P.isaret(q.acc2) };
      porte.guncelle({ notlar: [n1, n2], aciklama: 'Porte: ' + q.I.ad });
      var bs = butonlar.filter(function (b) { return +b.dataset.s === s; })[0], dogruB = butonlar.filter(function (b) { return +b.dataset.s === q.s; })[0];
      if (ok) {
        durum.dogru++; bs.classList.add('dogru');
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + q.I.ad + ' (' + q.s + ' yarım ses, ' + (q.yon > 0 ? 'çıkıcı' : 'inici') + ').';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 1300);
        M.$('#q-ileri', panel).hidden = false;
      } else {
        bs.classList.add('yanlis'); dogruB.classList.add('dogru');
        gb.className = 'geri-bildirim yanlis';
        gb.textContent = 'Duyduğun aralık ' + q.I.ad + ' idi (' + q.s + ' yarım ses); sen ' + adS(s).ad + ' dedin. Duyduğun ' + Math.abs(q.s - s) + ' yarım ses daha ' + (q.s > s ? 'geniş' : 'dar') + '; ikisini de dinle.';
        M.$('#q-sen', panel).hidden = false;
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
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
      var eski = M.depo.oku('aralik-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('aralik-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('aralik', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Aralıkları kulağınla ayırıyorsun.' : yildiz >= 1 ? 'İyi gidiyorsun. Zorlandığın aralıkların ezgi ipuçlarını Öğren sekmesinde tekrar dinle.' : 'Öğren sekmesindeki ezgi ipuçlarıyla tekrar çalış.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Modül ' + (SONRAKI.no < 10 ? '0' : '') + SONRAKI.no + ' · ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      var bl = M.$$('.cevap', panel);
      if (e.key >= '1' && e.key <= '9' && !durum.kilit && bl[+e.key - 1]) { e.preventDefault(); bl[+e.key - 1].click(); }
      else if (e.key === 'Enter' && durum.kilit && e.target.tagName !== 'BUTTON') { e.preventDefault(); sonraki(); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; if (porte) { porte.yokEt(); porte = null; } kurulum(); } });
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'İki ses seç ya da hazır bir aralığa bas; adını ve yerini gör.',
    ogren: 'Beş kısa adımda aralıkları sayarak ve ezgi ipuçlarıyla tanı; çıkıcı ile inici farkını dene.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
