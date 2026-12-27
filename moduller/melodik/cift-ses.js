/* Modül 04 · Çift Ses — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, A = M.Aralik, MOD = M.modul('cift-ses');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Aynı anda iki ses', '7 enstrüman', 'Keşfet · Öğren · Test']);

  /* ---------- ortak yardımcılar (modül 01–03 ile aynı şablon) ---------- */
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

  var REF_MIDI = { sol: 60, fa: 48, alto: 60, tenor: 60 };
  var DO4 = 60;
  var UYUMLU = { 3: 1, 4: 1, 5: 1, 7: 1, 8: 1, 9: 1, 12: 1 };   /* 3’lü, 4’lü, 5’li, 6’lı, 8’li */
  var PC_AD = ['Do', 'Do♯/Re♭', 'Re', 'Re♯/Mi♭', 'Mi', 'Fa', 'Fa♯/Sol♭', 'Sol', 'Sol♯/La♭', 'La', 'La♯/Si♭', 'Si'];

  /* ---------- çift ses ↔ porte ---------- */
  function yazim(anahtar, lo, hi) { return A.ciftYazim(anahtar, lo, hi); }
  function adNota(k) { return k.ad + k.oktav; }
  /* iki notayı üst üste (akor) olarak çizilecek nesneye çevirir */
  function akorNesne(y, r1, r2, etiket) {
    if (!y || !y.k1 || !y.k2) return null;
    return { akor: [{ pos: y.k1.pos, acc: y.k1.acc, renk: r1 }, { pos: y.k2.pos, acc: y.k2.acc, renk: r2 }], renk: '#2B2F45',
      etiket: etiket != null ? etiket : adNota(y.k1) + '–' + adNota(y.k2) };
  }
  function tekNota(anahtar, midi, renk) {
    var k = A.konum(anahtar, midi, false);
    return k ? { pos: k.pos, acc: k.acc, renk: renk, etiket: adNota(k) } : null;
  }
  /* Birlikte çalar; ayri = önce pes, sonra tiz ayrı ayrı, sonra birlikte (kulağı alıştıran ipucu) */
  function ciftCal(lo, hi, ayri) {
    if (!ayri) return cal([lo, hi], { es: true, sure: 1.9 });
    cal([lo, hi], { aralik: 0.95, sure: 1.1 });
    M.Ses.sonra(function () { cal([lo, hi], { es: true, sure: 1.9 }); }, 2400);
  }
  function ilkOktav(anahtar) { return Math.floor(REF_MIDI[anahtar] / 12) - 1; }

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), a = null, b = null, y = null, ayri = M.depo.oku('cift-ayri', false), porte, klavye;
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>İki sesi aynı anda dinle</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat"><p>Klavyeden ya da portedeki çizgi ve aralıklardan <strong>iki ses</strong> seç; ya da aşağıdan hazır bir çift ses seç. Notalar portede <strong>üst üste</strong> yazılır: alttaki <strong>pes</strong>, üstteki <strong>tiz</strong> sestir.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Ok tuşlarıyla ses seç, Enter ile dinle."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="bilgi-sol"><div class="aralik-ad nota-oku--bos" id="k-ad">Önce bir ses seç</div><div class="zincir" id="k-zincir"></div></div>' +
        '<span class="bilgi-dugmeler"><span class="secici secici--mini" role="radiogroup" aria-label="Çalma biçimi"><button type="button" class="cip-dugme" role="radio" data-m="0" aria-checked="' + !ayri + '">Birlikte</button><button type="button" class="cip-dugme" role="radio" data-m="1" aria-checked="' + ayri + '">Ayrı → birlikte</button></span>' +
        '<button type="button" class="dugme-ince" id="k-cal">▶ Çal</button></span></div>' +
      '</div><div id="k-klavye"></div><div class="aralik-sirasi" id="k-aralik" role="group" aria-label="Hazır çift sesler"></div></div>';
    var ad = M.$('#k-ad', panel), zincir = M.$('#k-zincir', panel), kap = M.$('#k-porte', panel), sirasi = M.$('#k-aralik', panel);
    var INTL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (s) { return { s: s, ad: A.ad(A.STD_N[s], s), kisa: A.ad(A.STD_N[s], s) }; });
    sirasi.innerHTML = INTL.map(function (I) { return '<button type="button" class="aralik-dugme" data-s="' + I.s + '" title="' + kacis(I.ad) + '">' + kacis(I.kisa) + '</button>'; }).join('');

    function ciz() {
      var notlar = [];
      if (a != null && b == null) { var n = tekNota(anahtar, a, '#2B2F45'); if (n) notlar.push(n); }
      if (a != null && b != null) { var ak = akorNesne(y, '#2B2F45', '#5B5BD6'); if (ak) notlar.push(ak); }
      porte.guncelle({ anahtar: anahtar, notlar: notlar, aciklama: P.ANAHTAR[anahtar].ad });
      klavye.temizle();
      if (a != null) klavye.isaretle(a, 'cal');
      if (b != null) klavye.isaretle(b, 'cal');
    }
    function bilgi() {
      zincir.innerHTML = '';
      if (a == null) { ad.className = 'aralik-ad nota-oku--bos'; ad.textContent = 'Önce bir ses seç'; return; }
      if (b == null) { ad.className = 'aralik-ad nota-oku--bos'; var k = A.konum(anahtar, a, false); ad.textContent = (k ? adNota(k) : '') + ' — şimdi ikinci sesi seç'; return; }
      var s = b - a;
      ad.className = 'aralik-ad'; ad.textContent = y.ad;
      zincir.innerHTML = '<span>Pes ' + (y.k1 ? adNota(y.k1) : '') + ' · Tiz ' + (y.k2 ? adNota(y.k2) : '') + '</span><span>' + s + ' yarım ses</span><span>' + (UYUMLU[s] ? 'uyumlu' : 'uyumsuz') + '</span>';
    }
    function calCift() { if (a != null && b != null) ciftCal(a, b, ayri); }
    function ikiliKur(m1, m2) { a = Math.min(m1, m2); b = Math.max(m1, m2); y = yazim(anahtar, a, b); }
    function sec(midi) {
      if (a == null || b != null) { a = midi; b = null; y = null; cal(midi, { sure: 1.0 }); klavye.gorunur(midi); }
      else if (midi === a) { cal(midi, { sure: 1.0 }); return; }
      else { var ikinci = midi; ikiliKur(a, midi); cal(ikinci, { sure: 0.9 }); M.Ses.sonra(function () { cal([a, b], { es: true, sure: 1.9 }); }, 1000); klavye.gorunur(Math.min(a, b)); }   /* yalnızca basılan 2. ses, kısa arayla ikisi birlikte */
      M.$$('.aralik-dugme', sirasi).forEach(function (x) { x.classList.remove('on'); });
      bilgi(); ciz();
    }
    function hazir(s) {
      var lo = a != null ? a : REF_MIDI[anahtar];
      ikiliKur(lo, lo + s);
      M.$$('.aralik-dugme', sirasi).forEach(function (x) { x.classList.toggle('on', +x.dataset.s === s); });
      bilgi(); ciz(); calCift();
    }
    porte = M.Porte.kur(kap, { anahtar: anahtar, maksYukseklik: sigdir(), tikla: function (pos) { sec(P.midi(anahtar, pos, 0)); } });
    klavye = M.Klavye.kur(M.$('#k-klavye', panel), { oktav: ilkOktav(anahtar), oktavDugme: true, tikla: sec });
    sirasi.addEventListener('click', function (e) { var d = e.target.closest('.aralik-dugme'); if (d) hazir(+d.dataset.s); });
    M.$('#k-cal', panel).addEventListener('click', calCift);
    M.$$('[data-m]', panel).forEach(function (d) {
      d.addEventListener('click', function () {
        ayri = d.dataset.m === '1'; M.depo.yaz('cift-ayri', ayri);
        M.$$('[data-m]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === d)); });
        calCift();
      });
    });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), {
      baslangic: anahtar,
      degisti: function (id) {
        anahtar = id; M.depo.yaz('anahtar', id); klavye.oktavAyarla(ilkOktav(id));
        a = null; b = null; y = null; M.$$('.aralik-dugme', sirasi).forEach(function (x) { x.classList.remove('on'); }); bilgi(); ciz();
      }
    });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    kap.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (k) { e.preventDefault(); sec((b != null ? b : a != null ? a : REF_MIDI[anahtar]) + k); }
      else if (e.key === 'Enter') { e.preventDefault(); calCift(); }
    });
    bilgi(); ciz();
  }

  /* ==========================================  SORU ÜRETİMİ (Öğren + Test)  ========================================== */
  var SEVIYELER = [
    { ad: 'Temel', not: 'Uyumlu çift sesler · 3’lü–8’li' },
    { ad: 'Orta', not: '2’li ve 7’li dahil · geniş alan' },
    { ad: 'İleri', not: '♯ ♭ değiştiricili · tüm aralıklar' }
  ];
  var HAVUZ = [[3, 4, 5, 7, 8, 9, 12], [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]];
  var SORU = 10;
  function gecerliNota(adim, acc) { return !((acc === 1 && (adim === 2 || adim === 6)) || (acc === -1 && (adim === 0 || adim === 3))); }

  /* Rastgele çift ses: pes nota + yukarıdaki üst nota, yazım aralığın basamağına göre doğru (Sol–Si♭ gibi) */
  function soruUret(anahtar, seviye, onceki) {
    var bot = P.ANAHTAR[anahtar].bot, deneme = 0, pozAr = seviye === 0 ? [-2, 8] : [-6, 12];
    while (deneme++ < 600) {
      var s = M.pick(HAVUZ[seviye]); if (onceki && s === onceki.s && deneme < 200) continue;
      var n = A.STD_N[s], pos = pozAr[0] + M.rnd(pozAr[1] - pozAr[0] + 1);
      var acc1 = seviye === 2 && Math.random() < 0.6 ? (Math.random() < 0.5 ? 1 : -1) : 0;
      if (!gecerliNota(P.mod7(bot + pos), acc1)) continue;
      var k1 = { pos: pos, acc: acc1, ad: P.ADLAR[P.mod7(bot + pos)] + P.isaret(acc1), oktav: P.oktav(bot + pos) };
      var k2 = A.ikinci(anahtar, k1, s, n, 1);
      if (!k2 || k2.pos > (seviye === 0 ? 10 : 14)) continue;
      if (seviye < 2 && k2.acc !== 0) continue;
      if (seviye === 2 && !acc1 && !k2.acc && Math.random() < 0.8) continue;   /* İleri: çoğunlukla değiştiricili */
      var lo = P.midi(anahtar, k1.pos, k1.acc), hi = P.midi(anahtar, k2.pos, k2.acc);
      if (onceki && onceki.lo === lo && onceki.hi === hi) continue;
      return { s: s, lo: lo, hi: hi, k1: k1, k2: k2, ad: A.adlandir(anahtar, k1, k2), uyumlu: !!UYUMLU[s] };
    }
    return null;
  }
  /* öğrencinin seçtiği iki ses sınıfını, duyulan sese en yakın oktavda MIDI'ye çevirir */
  function secilenCift(q, pc1, pc2) {
    var lo = q.lo + ((pc1 - pc(q.lo) + 18) % 12) - 6, hi = lo + (((pc2 - pc1) % 12 + 12) % 12 || 12);
    return { lo: lo, hi: hi };
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], sabitH = 0;
    var ADIMLAR = [
      { baslik: 'Çift ses: iki ses aynı anda', govde: adimNedir },
      { baslik: 'Önce pes sesi sabitle', govde: adimPes },
      { baslik: 'Sonra tiz sesi ara', govde: adimTiz },
      { baslik: 'Uyumlu mu, uyumsuz mu?', govde: adimUyum },
      { baslik: 'Hepsini birleştir: sınav sırası', govde: adimHepsi }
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
      var t = { yaz: yaziEl, dugmeler: dugmeler, notlar: [] };
      t.porte = M.Porte.kur(kap, { anahtar: 'sol', notlar: [], maksYukseklik: sigdir(), aciklama: o.aciklama || 'Porte' });
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (m) { (o.klavye || t.tek)(m, t); } });
      canli.push(t.porte); canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      t.tek = function (midi) { cal(midi, { sure: 1.1 }); t.klavye.temizle('cal'); t.klavye.isaretle(midi, 'cal'); t.klavye.gorunur(midi); };
      /* iki sesi üst üste çiz; ek: tek tek tuş sınıfı */
      t.cift = function (lo, hi, r1, r2) {
        var yz = yazim('sol', lo, hi), ak = akorNesne(yz, r1 || '#2B2F45', r2 || '#5B5BD6');
        t.klavye.temizle(); t.klavye.isaretle(lo, 'cal'); t.klavye.isaretle(hi, 'cal'); t.klavye.gorunur(lo);
        t.porte.guncelle({ notlar: ak ? [ak] : [] }); return yz;
      };
      return t;
    }
    function bos(t) { t.klavye.temizle(); t.porte.guncelle({ notlar: [] }); }
    function yeni(onceki) { return soruUret('sol', 0, onceki); }
    var ISIM = { 3: 'Küçük 3’lü', 4: 'Büyük 3’lü', 5: 'Tam 4’lü', 7: 'Tam 5’li', 9: 'Büyük 6’lı', 12: 'Tam 8’li' };
    function sigdir88(lo, s) { while (lo + s > 86) lo -= 12; return lo; }
    /* pes sesi sabit göster: portede tek nota, klavyede "ref" rengi */
    function pesGoster(t, lo) {
      t.klavye.temizle(); t.klavye.isaretle(lo, 'ref');
      var n = tekNota('sol', lo, '#2B2F45'); t.porte.guncelle({ notlar: n ? [n] : [] });
    }
    /* Önce pes ses (tek), sonra tiz eklenir, sonra ikisi birlikte: rehberli gösterim */
    function pesSonraTiz(t, lo, s, metinFn) {
      lo = sigdir88(lo, s); var hi = lo + s, yz = yazim('sol', lo, hi);
      pesGoster(t, lo); cal(lo, { sure: 1.2 });
      t.yaz.innerHTML = '<strong>1 · Pes ses sabit:</strong> ' + kacis(yz && yz.k1 ? adNota(yz.k1) : '');
      M.Ses.sonra(function () {
        t.cift(lo, hi);
        t.yaz.innerHTML = '<strong>2 · Tiz ses eklendi:</strong> ' + kacis(yz && yz.k2 ? adNota(yz.k2) : '') + ' (' + kacis(yz ? yz.ad : '') + ')';
        cal([lo, hi], { es: true, sure: 1.9 });
      }, 1300);
      M.Ses.sonra(function () { t.yaz.innerHTML = metinFn(yz, lo, hi); }, 1500);
      return { lo: lo, hi: hi, yz: yz };
    }
    /* aralığı sayarak göster: Do (1) – Re (2) – Mi (3) */
    function sayim(yz) {
      if (!yz || !yz.k1 || !yz.k2) return '';
      var d1 = P.ANAHTAR.sol.bot + yz.k1.pos, out = [];
      for (var i = 0; i <= yz.n; i++) out.push(P.ADLAR[P.mod7(d1 + i)] + ' (' + (i + 1) + ')');
      return out.join(' – ');
    }

    /* ADIM 1: herhangi bir tuş = pes ses; üstüne Büyük 3’lü eklenir */
    function adimNedir(g) {
      metin('<p>Çift ses, <strong>iki sesin aynı anda</strong> çalınmasıdır. Portede notalar <strong>üst üste</strong> yazılır: alttaki <strong>pes</strong>, üstteki <strong>tiz</strong>. <strong>Herhangi bir tuşa bas</strong>: o tuş pes ses olur, üstüne bir <strong>Büyük 3’lü</strong> eklenip ikisi çalınır.</p>');
      var son = { lo: DO4, hi: DO4 + 4 };
      var t = alan(g, { altyazi: 'Do4 (pes) ve Mi4 (tiz) = <strong>Büyük 3’lü</strong>', aciklama: 'Pes ses ve üstündeki Büyük 3’lü',
        klavye: function (m, t0) {
          var lo = sigdir88(m, 4), yz = t.cift(lo, lo + 4); son = { lo: lo, hi: lo + 4 }; ciftCal(lo, lo + 4, false);
          t.yaz.innerHTML = 'Pes <strong>' + kacis(yz && yz.k1 ? adNota(yz.k1) : '') + '</strong> + tiz <strong>' + kacis(yz && yz.k2 ? adNota(yz.k2) : '') + '</strong> = ' + kacis(yz ? yz.ad : '');
        } });
      t.cift(DO4, DO4 + 4);
      dugme(t.dugmeler, '▶ Pes', function () { t.tek(son.lo); t.cift(son.lo, son.hi); });
      dugme(t.dugmeler, '▶ Tiz', function () { t.tek(son.hi); t.cift(son.lo, son.hi); });
      dugme(t.dugmeler, '▶ Birlikte', function () { t.cift(son.lo, son.hi); ciftCal(son.lo, son.hi, false); });
    }

    /* ADIM 2: pes sesi sabitle → tiz eklenir → birlikte */
    function adimPes(g) {
      metin('<p>Çift sesi çözerken <strong>önce pes sesi sabitlersin</strong>: kalındır, kolay yakalanır. Bir tuşa bas: pes ses <strong>tek başına</strong> çalıp portede sabitlenir, sonra <strong>tiz ses eklenir</strong> ve ikisi birlikte duyulur. Aşağıdan aralığı değiştirebilirsin.</p>');
      var s = 7, son = null;
      var t = alan(g, { altyazi: 'Bir tuşa bas: önce <strong>pes ses</strong>, sonra <strong>tiz ses</strong> eklenir.', aciklama: 'Pes sesi sabitle, tiz sesi ekle',
        klavye: function (m) { oyna(m); } });
      function oyna(m) {
        son = pesSonraTiz(t, m, s, function (yz) { return 'Pes <strong>' + kacis(yz.k1 ? adNota(yz.k1) : '') + '</strong> sabit, üstüne <strong>' + kacis(ISIM[s]) + '</strong> eklendi → <strong>' + kacis(yz.k2 ? adNota(yz.k2) : '') + '</strong>'; });
      }
      var btn = [];
      [[4, 'Büyük 3’lü'], [7, 'Tam 5’li'], [12, 'Tam 8’li']].forEach(function (p) {
        var b = dugme(t.dugmeler, p[1], function () { s = p[0]; btn.forEach(function (x) { x.classList.toggle('on', x === b); }); oyna(son ? son.lo : DO4); });
        b.classList.toggle('on', p[0] === s); btn.push(b);
      });
      son = { lo: DO4 }; t.cift(DO4, DO4 + s);
    }

    /* ADIM 3: pes ses sabit; üstündeki tiz sesi sayarak / deneyerek bul (tahmin yok, her tuş anında açıklanır) */
    function adimTiz(g) {
      metin('<p><strong>Pes ses sabit ve portede görünüyor.</strong> Tiz sesi <strong>aralığı sayarak</strong> bulursun: pes sesten başlayıp basamakları say. Bir aralık düğmesine bas ya da üstündeki bir tuşa bas; oluşan çift sesi gör ve dinle. Tuş pes sesin altındaysa yeni pes ses olur.</p>');
      var lo = DO4;
      var t = alan(g, { altyazi: 'Pes ses <strong>Do4</strong> sabit. Üstündeki bir tuşa bas.', aciklama: 'Sabit pes ses ve tiz ses arama',
        klavye: function (m) {
          if (m <= lo) { lo = m; pesGoster(t, lo); cal(lo, { sure: 1.1 }); t.yaz.innerHTML = 'Yeni pes ses: <strong>' + kacis(adNota(A.konum('sol', lo, false) || { ad: '', oktav: '' })) + '</strong>. Üstündeki bir tuşa bas.'; return; }
          goster(m - lo);
        } });
      function goster(s) {
        var hi = lo + s, yz = yazim('sol', lo, hi); t.cift(lo, hi); ciftCal(lo, hi, false);
        t.yaz.innerHTML = '<strong>' + kacis(yz ? yz.ad : '') + '</strong> · ' + (yz && yz.k1 ? kacis(sayim(yz)) : '') + ' · ' + (UYUMLU[s] ? '<span style="color:#0F5B3C">uyumlu</span>' : '<span style="color:#8A1F32">uyumsuz</span>');
      }
      pesGoster(t, lo);
      dugme(t.dugmeler, '▶ Pes', function () { t.tek(lo); });
      [[4, '3’lü'], [5, '4’lü'], [7, '5’li'], [9, '6’lı'], [12, '8’li']].forEach(function (p) { dugme(t.dugmeler, p[1], function () { goster(p[0]); }); });
    }

    /* ADIM 4: uyumlu / uyumsuz — pes ses seçilebilir, aralıklar karşılaştırılır */
    function adimUyum(g) {
      metin('<p>Çift sesin <strong>tınısı</strong> aralığı sezdirir. <strong>Uyumlu</strong> sesler (3’lü, 4’lü, 5’li, 6’lı, 8’li) yumuşak, durgun duyulur. <strong>Uyumsuz</strong> olanlar (2’li, 7’li, Artık 4’lü) sürtünür, çözülmek ister. Düğmelerle karşılaştır; bir tuşa basarak pes sesi değiştirebilirsin.</p>');
      var lo = DO4, s = 4;
      var t = alan(g, { altyazi: 'Bir çift ses seç; <strong>tınıyı</strong> dinle.', aciklama: 'Uyumlu ve uyumsuz çift sesler',
        klavye: function (m) { lo = m; cal(lo, { sure: 0.6 }); M.Ses.sonra(function () { oyna(s); }, 700); } });
      function oyna(sn) {
        s = sn; var l = sigdir88(lo, s), yz = t.cift(l, l + s); ciftCal(l, l + s, false);
        t.yaz.innerHTML = '<strong>' + kacis(yz ? yz.ad : '') + '</strong> · ' + (UYUMLU[s] ? '<span style="color:#0F5B3C">uyumlu</span>: yumuşak, durgun' : '<span style="color:#8A1F32">uyumsuz</span>: sürtünür, çözülmek ister');
      }
      [[4, 'Büyük 3’lü'], [7, 'Tam 5’li'], [12, 'Tam 8’li'], [2, 'Büyük 2’li'], [11, 'Büyük 7’li'], [6, 'Artık 4’lü']].forEach(function (p) { dugme(t.dugmeler, p[1], function () { oyna(p[0]); }); });
      t.cift(DO4, DO4 + 4);
    }

    /* ADIM 5: sınav sırası — pes ses portede sabit, öğrenci yalnız üstteki sesi arar (puansız, tekrar denenebilir) */
    function adimHepsi(g) {
      metin('<p>Sınavda sıra hep aynı: <strong>1.</strong> çift sesi dinle, <strong>2.</strong> pes sesi sabitle, <strong>3.</strong> tiz sesi ara (aralığı say, tınıya bak), <strong>4.</strong> kontrol et. Burada pes ses <strong>görünür ve sabit</strong>; sen yalnızca <strong>tiz sesi</strong> klavyeden ara. Olmazsa tekrar dene ya da “Göster”e bas.</p>');
      var h = null, bitti = true, deneme = 0;
      var t = alan(g, { altyazi: '“Yeni çift ses”e bas; pes ses verilir, <strong>tiz sesi</strong> ara.', aciklama: 'Pes ses sabit, tiz sesi ara',
        klavye: function (m) { yanit(m); } });
      function goster(ok) {
        bitti = true; t.cift(h.lo, h.hi, ok ? '#12A58A' : '#2B2F45', ok ? '#12A58A' : '#5B5BD6'); t.klavye.isaretle(h.hi, 'dogru');
        ciftCal(h.lo, h.hi, false);
      }
      function yanit(m) {
        if (!h || bitti) { t.tek(m); return; }
        cal([h.lo, m], { es: true, sure: 1.3 }); deneme++;
        var ok = pc(m) === pc(h.hi);
        if (ok) { goster(true); t.yaz.innerHTML = '<strong style="color:#0F5B3C">Doğru!</strong> ' + kacis(adNota(h.k1)) + ' pes, ' + kacis(adNota(h.k2)) + ' tiz = ' + kacis(h.ad) + '.'; return; }
        var s = (m > h.lo ? m - h.lo : 0), yz = s ? yazim('sol', h.lo, m) : null;
        t.klavye.temizle('yanlis'); t.klavye.isaretle(m, 'yanlis');
        t.yaz.innerHTML = '<strong>Henüz değil.</strong> ' + (yz ? 'Bastığın ses ' + kacis(yz.ad) + ' verdi; ' : '') + (s <= 0 ? 'pes sesin üstünde bir ses ara.' : 'pes sesten ' + (s < h.s ? 'biraz daha yukarı' : 'daha aşağı') + ' dene.');
      }
      dugme(t.dugmeler, '▶ Yeni çift ses', function () {
        h = yeni(h); bitti = false; deneme = 0;
        pesGoster(t, h.lo); ciftCal(h.lo, h.hi, false);
        t.yaz.innerHTML = '<strong>Pes ses ' + kacis(adNota(h.k1)) + '</strong> portede sabit. Tiz sesi klavyeden ara.';
      });
      dugme(t.dugmeler, '▶ Ayrı çal', function () { if (h) ciftCal(h.lo, h.hi, true); });
      dugme(t.dugmeler, 'Göster', function () { if (h && !bitti) { goster(false); t.yaz.innerHTML = 'Tiz ses <strong>' + kacis(adNota(h.k2)) + '</strong> idi (' + kacis(h.ad) + '). ' + kacis(sayim({ k1: h.k1, k2: h.k2, n: A.STD_N[h.s] })); } });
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
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'ogren') M.Ses.durdur(); });
    goster();
  }

  /* =====================================================  TEST  ===================================================== */
  function test(panel) {
    var ayar = { seviye: M.depo.oku('cift-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol') };
    var durum = null, porte = null, klavye = null;
    function yonerge(m) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(m); }

    function kurulum() {
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      var enBest = M.depo.oku('cift-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        '</div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('cift-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat(); yonerge('İki ses birlikte verilir; verilen pes sesten yola çıkarak duyduğun tiz sesi portede ya da klavyede göster.');
      durum = { n: 0, dogru: 0, sure: 0, ipucu: 0, soru: null, kilit: false, onceki: null, t0: 0, sec: [], midi: [] };
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button>' +
        '<button type="button" class="dugme-ince" id="q-ayri">▶ Ayrı çal</button>' +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin cevabın</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="cift-secim" id="q-secim"><div class="cift-yuva dolu" data-y="0"></div><div class="cift-yuva" data-y="1"></div></div>' +
        '<div id="q-klavye"></div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      /* Temel/Orta: tiz ses portede de işaretlenebilir (hayalet nota önizlemesiyle); İleri: değiştiricili sesler için yalnız klavye */
      porte = M.Porte.kur(M.$('#q-porte', panel), { anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir(),
        tikla: ayar.seviye < 2 ? function (pos) { tus(P.midi(ayar.anahtar, pos, 0)); } : null, hayaletImlec: ayar.seviye < 2 });
      klavye = M.Klavye.kur(M.$('#q-klavye', panel), { oktav: 4, tikla: tus });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) ciftCal(durum.soru.lo, durum.soru.hi, false); });
      M.$('#q-ayri', panel).addEventListener('click', function () { if (durum.soru) { if (!durum.kilit) durum.ipucu++; ciftCal(durum.soru.lo, durum.soru.hi, true); } });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen) ciftCal(durum.verilen.lo, durum.verilen.hi, false); });
      if (ayar.seviye === 2) {
        var rb = document.createElement('button'); rb.type = 'button'; rb.className = 'dugme-ince'; rb.id = 'q-ref'; rb.textContent = '♪ Referans La';
        rb.addEventListener('click', function () { cal(69, { sure: 1.4 }); }); M.$('#q-dinle', panel).parentNode.appendChild(rb);
      }
      soru();
    }

    /* Pes ses her soruda portede ve klavyede sabit/görünür; öğrenci yalnız tiz sesi gösterir */
    function secimGoster() {
      var q = durum.soru, yu = M.$$('.cift-yuva', panel), dolu = durum.sec[1] != null;
      yu[0].innerHTML = '<small>1 · Pes ses (verildi)</small><b>' + kacis(adNota(q.k1)) + '</b>';
      yu[1].className = 'cift-yuva' + (dolu ? ' dolu' : ' sira');
      yu[1].innerHTML = '<small>2 · Tiz ses (sen göster)</small><b>' + (dolu ? kacis(PC_AD[durum.sec[1]]) : '—') + '</b>';
    }
    function pesVer() {
      var q = durum.soru;
      klavye.temizle(); klavye.isaretle(q.lo, 'ref'); klavye.gorunur(q.lo);
      var n = tekNota(ayar.anahtar, q.lo, '#2B2F45');
      porte.guncelle({ anahtar: ayar.anahtar, notlar: n ? [n] : [], aciklama: 'Porte: verilen pes ses ' + adNota(q.k1) });
    }

    function tus(midi) {
      if (!durum || durum.kilit || !durum.soru) return;
      cal([durum.soru.lo, midi], { es: true, sure: 1.3 });
      durum.sec = [pc(durum.soru.lo), pc(midi)]; durum.midi = [durum.soru.lo, midi]; secimGoster();
      degerlendir();
    }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var q = soruUret(ayar.anahtar, ayar.seviye, durum.onceki);
      durum.soru = q; durum.onceki = q; durum.kilit = false; durum.verilen = null; durum.sec = []; durum.midi = []; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim'; M.$('#q-gb', panel).textContent = 'Pes ses verildi. Duyduğun tiz sesi portede ya da klavyede göster.';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true;
      M.$('#q-cap', panel).textContent = ayar.seviye < 2 ? 'Pes ses verildi · tiz sesi göster' : 'Pes ses verildi · tiz sesi klavyede göster';
      pesVer();
      secimGoster();
      ciftCal(q.lo, q.hi, false);
    }

    function degerlendir() {
      var q = durum.soru, ok = durum.sec[0] === pc(q.lo) && durum.sec[1] === pc(q.hi);
      durum.kilit = true; durum.sure += (performance.now() - durum.t0) / 1000;
      var sc = secilenCift(q, durum.sec[0], durum.sec[1]); durum.verilen = sc;
      var gb = M.$('#q-gb', panel), dogruAk = akorNesne({ k1: q.k1, k2: q.k2 }, ok ? '#12A58A' : '#2B2F45', ok ? '#12A58A' : '#2B2F45', adNota(q.k1) + '–' + adNota(q.k2));
      if (dogruAk) { dogruAk.renk = '#12A58A'; dogruAk.akor.forEach(function (n) { n.renk = '#12A58A'; }); }
      var notlar = dogruAk ? [dogruAk] : [];
      if (!ok) {
        var yz = yazim(ayar.anahtar, sc.lo, sc.hi), sen = akorNesne(yz, '#E5566D', '#E5566D', yz && yz.k1 && yz.k2 ? adNota(yz.k1) + '–' + adNota(yz.k2) : '');
        if (sen) { sen.renk = '#E5566D'; notlar.push(sen); }
      }
      porte.guncelle({ notlar: notlar, aciklama: 'Porte: ' + q.ad });
      klavye.temizle(); klavye.isaretle(q.lo, 'dogru'); klavye.isaretle(q.hi, 'dogru');
      if (!ok) klavye.isaretlePc(durum.sec[1], 'yanlis');
      if (ok) {
        durum.dogru++;
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + adNota(q.k1) + ' ve ' + adNota(q.k2) + ' (' + q.ad + ', ' + (q.uyumlu ? 'uyumlu' : 'uyumsuz') + ').';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 1500);
        M.$('#q-ileri', panel).hidden = false;
        M.Ses.sonra(function () {}, 1);
        ciftCal(q.lo, q.hi, false);
      } else {
        gb.className = 'geri-bildirim yanlis';
        gb.textContent = 'Duyulan (yeşil) ' + adNota(q.k1) + ' (pes) ve ' + adNota(q.k2) + ' (tiz) idi (' + q.ad + '). Sen tiz ses olarak ' + PC_AD[durum.sec[1]] + ' dedin; ' + Math.abs(sc.hi - q.hi) + ' yarım ses fazla ' + (sc.hi < q.hi ? 'pes' : 'tiz') + '. İkisini de dinle.';
        M.$('#q-sen', panel).hidden = false;
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
        ciftCal(q.lo, q.hi, false);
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
      var d = durum.dogru, ort = (durum.sure / SORU).toFixed(1), ip = durum.ipucu, yildiz = d >= 9 ? 3 : d >= 7 ? 2 : d >= 5 ? 1 : 0;
      var eski = M.depo.oku('cift-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('cift-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('cift-ses', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn' + (ip ? ' · ' + ip + ' kez “Ayrı çal” ipucu' : '') + '.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Çift sesleri kulağınla çözüyorsun.' : yildiz >= 1 ? 'İyi gidiyorsun. Önce pes sesi sabitleyip sonra tiz sesi aramayı Öğren sekmesinde tekrar dene.' : 'Öğren sekmesindeki adımlarla tekrar çalış; “Ayrı çal” sana yol gösterir.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Modül ' + (SONRAKI.no < 10 ? '0' : '') + SONRAKI.no + ' · ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && durum.kilit && e.target.tagName !== 'BUTTON') { e.preventDefault(); sonraki(); }
      
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; kurulum(); } });
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'İki ses seç ya da hazır bir çift sese bas; pes ve tiz sesi gör.',
    ogren: 'Beş adımda çift sesi gör ve dinle; önce pes, sonra tiz sesi bul.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
