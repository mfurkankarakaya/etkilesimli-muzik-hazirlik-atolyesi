/* Modül 02 · Tek Ses Tanıma — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, MOD = M.modul('tek-ses');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Klavye + porte', '7 enstrüman', 'Keşfet · Öğren · Test']);

  /* ---------- ortak yardımcılar (modül 01 ile aynı şablon) ---------- */
  function sigdir() { return function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.55) : null; }; }
  var MASAUSTU = function () { return window.innerWidth >= 761 && window.innerHeight >= 521; };
  function arac(anahtarId, enstId) {
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div></div>';
  }
  function cal(midiler, o) { M.Ses.baslat(); return E.cal(midiler, o); }
  function kacis(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function isaretSvg(acc) {
    var g = acc > 0 ? M.Glifler.diyez : acc < 0 ? M.Glifler.bemol : M.Glifler.bekar;
    return '<svg class="isaret-ikon" viewBox="-15 -34 30 66" width="14" height="30" aria-hidden="true" style="color:currentColor">' + g + '</svg>';
  }

  /* ---------- perde yardımcıları: MIDI ↔ porte ---------- */
  var SEMI = [0, 2, 4, 5, 7, 9, 11];
  var DIYEZLI = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
  var BEMOLLU = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  var SIYAH_PC = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };
  var REF_MIDI = { sol: 60, fa: 48, alto: 60, tenor: 60 };   /* referans: anahtara göre portenin ortasına yakın Do */
  function pc(m) { return ((m % 12) + 12) % 12; }
  function yazim(midi, bemol) {
    var t = (bemol ? BEMOLLU : DIYEZLI)[pc(midi)], oktav = Math.floor(midi / 12) - 1;
    return { adim: t[0], acc: t[1], oktav: oktav, ad: P.ADLAR[t[0]] + P.isaret(t[1]), d: oktav * 7 + t[0] };
  }
  /* MIDI → porte konumu (anahtara göre); porte alanı dışındaysa null */
  function konum(anahtar, midi, bemol) {
    var y = yazim(midi, bemol), pos = y.d - P.ANAHTAR[anahtar].bot;
    if (pos < -6 || pos > 14) return null;
    return { pos: pos, acc: y.acc, ad: y.ad, oktav: y.oktav };
  }
  function tamAd(midi) {
    var a = yazim(midi, false);
    if (!SIYAH_PC[pc(midi)]) return a.ad + a.oktav;
    var b = yazim(midi, true);
    return a.ad + a.oktav + ' / ' + b.ad + b.oktav;
  }
  function kisaAd(midi, bemol) { var y = yazim(midi, bemol); return y.ad + y.oktav; }
  function nota(anahtar, midi, renk, ekstra) {
    var k = konum(anahtar, midi, false);
    return k ? Object.assign({ pos: k.pos, acc: k.acc, renk: renk, etiket: k.ad + k.oktav }, ekstra || {}) : null;
  }
  function refNotasi(anahtar) {
    var m = REF_MIDI[anahtar], k = konum(anahtar, m, false);
    return { pos: k.pos, acc: 0, renk: '#5B5BD6', kafa: 'bos', etiket: 'Do' };
  }
  function ilkOktav(anahtar) { return Math.floor(REF_MIDI[anahtar] / 12) - 1; }

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), secili = null, hayalet = null, porte, klavye;
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>Sesi dinle, yerini gör</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat"><p>Klavyedeki bir tuşa ya da portedeki bir çizgiye veya aralığa dokun. Sesin <strong>adı</strong>, <strong>oktavı</strong> ve portedeki yeri kartın altında yazar. Orta Do, <strong>Do4</strong>’tür.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Yukarı ve aşağı ok tuşlarıyla ses seç, Enter ile dinle."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="nota-oku nota-oku--bos" id="k-ad">Bir tuşa ya da çizgiye dokun</div><div class="zincir" id="k-zincir"></div></div>' +
      '</div><div id="k-klavye"></div></div>';
    var ad = M.$('#k-ad', panel), zincir = M.$('#k-zincir', panel), kap = M.$('#k-porte', panel);

    function ciz() {
      var notlar = [], vurgu = null;
      if (secili != null) { var n = nota(anahtar, secili, '#5B5BD6'); if (n) notlar.push(n); }
      porte.guncelle({
        anahtar: anahtar, notlar: notlar,
        hayalet: hayalet != null ? { pos: hayalet } : null,
        vurgu: vurgu, aciklama: P.ANAHTAR[anahtar].ad
      });
    }
    function sec(midi) {
      secili = midi;
      var k = konum(anahtar, midi, false), oktav = Math.floor(midi / 12) - 1;
      ad.classList.remove('nota-oku--bos'); ad.innerHTML = tamAd(midi);
      var yer = k ? P.yerAdi(k.pos) : 'porte alanı dışında';
      zincir.innerHTML = '<span>' + oktav + '. oktav</span><span>' + yer + '</span>' + (midi === 60 ? '<span>orta Do</span>' : '');
      klavye.temizle('cal'); klavye.isaretle(midi, 'cal'); klavye.gorunur(midi);
      cal(midi, { sure: 1.1 });
      ciz();
    }
    porte = M.Porte.kur(kap, {
      anahtar: anahtar, maksYukseklik: sigdir(),
      tikla: function (pos) { sec(P.midi(anahtar, pos, 0)); },
      uzerinde: function (p) { hayalet = p; ciz(); }
    });
    klavye = M.Klavye.kur(M.$('#k-klavye', panel), { oktav: ilkOktav(anahtar), oktavDugme: true, tikla: sec });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), {
      baslangic: anahtar,
      degisti: function (id) {
        anahtar = id; M.depo.yaz('anahtar', id);
        klavye.oktavAyarla(ilkOktav(id));
        if (secili != null) sec(secili); else ciz();
      }
    });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    kap.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
      if (k) { e.preventDefault(); sec(secili == null ? REF_MIDI[anahtar] : secili + k); }
      else if (e.key === 'Enter' && secili != null) { e.preventDefault(); sec(secili); }
    });
    ciz();
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], ZM = null;
    var DO4 = 60, REF_POS = -2;
    var ADIMLAR = [
      { baslik: 'Ses yükselir, nota yukarı çıkar', govde: adimYuksek },
      { baslik: 'Oktav: aynı ad, başka yükseklik', govde: adimOktav },
      { baslik: 'Referans: tanıdık bir sesten başla', govde: adimReferans },
      { baslik: 'Dene: kulağınla yerini bul', govde: adimKulak },
      { baslik: 'Dene: sesi porteye yaz', govde: adimYaz }
    ];
    panel.innerHTML = arac(null, 'o-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2 id="o-baslik"></h2><span class="adim-sayac" id="o-sayac"></span></div>' +
      '<div class="yazi-alan" id="o-yazi"></div></div>' +
      '<div id="o-govde" class="govde-alan"></div>' +
      '<div class="gezinti"><button class="dugme dugme--cizgi" id="o-geri" type="button">← Önceki</button>' +
      '<div class="noktalar" id="o-nokta" aria-hidden="true"></div>' +
      '<button class="dugme dugme--kat" id="o-ileri" type="button">Sonraki →</button></div>';
    M.EnstrumanSecici.kur(M.$('#o-enst', panel), { kompakt: true });
    var govde = M.$('#o-govde', panel), yazi = M.$('#o-yazi', panel), geri = M.$('#o-geri', panel), ileri = M.$('#o-ileri', panel);

    function temizle() {
      canli.forEach(function (p) { p.yokEt(); }); canli = []; M.Ses.durdur();
      if (ZM) { ZM.klavye = null; }
    }
    function metin(html) { var d = document.createElement('div'); d.className = 'anlat'; d.innerHTML = html; yazi.appendChild(d); }
    function dugme(bilgi, yaziMetni, fn) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince'; b.textContent = yaziMetni;
      b.addEventListener('click', fn); bilgi.appendChild(b); return b;
    }

    /* Her adımın ortak iskeleti: porte kartı + klavye (modül 01 ile aynı kart, 19 px sabit ölçek) */
    function alan(g, o) {
      var kutu = document.createElement('div'); kutu.className = 'tahta'; g.appendChild(kutu);
      var kap = document.createElement('div'); kutu.appendChild(kap);
      var bilgi = document.createElement('div'); bilgi.className = 'tahta-bilgi'; kutu.appendChild(bilgi);
      var yaziEl = document.createElement('span'); yaziEl.className = 'tahta-ipucu'; yaziEl.innerHTML = o.altyazi || ''; bilgi.appendChild(yaziEl);
      var dugmeler = document.createElement('span'); dugmeler.className = 'bilgi-dugmeler'; bilgi.appendChild(dugmeler);
      var klKap = document.createElement('div'); g.appendChild(klKap);
      var t = { notlar: o.notlar || [], ekstra: [], yaz: yaziEl, dugmeler: dugmeler, porte: null, klavye: null };
      function ciz() { t.porte.guncelle({ notlar: t.notlar.concat(t.ekstra) }); }
      t.ciz = ciz;
      t.porte = M.Porte.kur(kap, { anahtar: 'sol', notlar: t.notlar, maksYukseklik: sigdir(), tikla: o.tikla ? function (pos) { o.tikla(pos, t); } : null, aciklama: o.aciklama || 'Porte' });
      canli.push(t.porte);
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (midi) { o.klavye ? o.klavye(midi, t) : dinle(midi, t); } });
      canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      return t;
    }
    /* Klavye ya da porteden çalınan sesi gösterir (mavi nota + mavi tuş) */
    function dinle(midi, t) {
      cal(midi, { sure: 1.1 });
      t.klavye.temizle('cal'); t.klavye.isaretle(midi, 'cal'); t.klavye.gorunur(midi);
      var n = nota('sol', midi, '#5B5BD6');
      t.ekstra = n ? [n] : []; t.ciz();
    }
    function seri(t, midiler, aralik) {
      M.Ses.durdur();
      cal(midiler, { aralik: aralik, sure: aralik + 0.25 });
      midiler.forEach(function (m, i) {
        M.Ses.sonra(function () { t.klavye.temizle('cal'); t.klavye.isaretle(m, 'cal'); var n = nota('sol', m, '#5B5BD6'); t.ekstra = n ? [n] : []; t.ciz(); }, 60 + i * aralik * 1000);
      });
      M.Ses.sonra(function () { t.klavye.temizle('cal'); t.ekstra = []; t.ciz(); }, 60 + midiler.length * aralik * 1000 + 400);
    }

    /* 1 */
    function adimYuksek(g) {
      metin('<p>Sesin <strong>yüksekliği</strong> notanın portedeki yerini belirler. Ses yükseldikçe nota <strong>yukarı</strong> çıkar: aşağıdakiler <strong>pes</strong> (kalın), yukarıdakiler <strong>tiz</strong> (ince) sestir. Notalara dokunup dinle.</p>');
      var midiler = [60, 65, 69, 74];
      var nl = midiler.map(function (m) { return nota('sol', m, '#2B2F45'); });
      var t = alan(g, { notlar: nl, altyazi: 'Aşağı: pes ses · Yukarı: tiz ses', aciklama: 'Yükselen dört nota', tikla: function (pos, t) { dinle(P.midi('sol', pos, 0), t); } });
      dugme(t.dugmeler, '▶ Aşağıdan yukarı çal', function () { seri(t, midiler, 0.7); });
    }
    /* 2 */
    function adimOktav(g) {
      metin('<p>Aynı adı taşıyan sesler <strong>7 basamak</strong> arayla yinelenir; aralarına <strong>oktav</strong> denir. Adın yanındaki sayı hangi oktav olduğunu söyler: <strong>Do4</strong> orta Do’dur, Do5 ondan bir oktav tizdir.</p>');
      var midiler = [60, 72, 84];
      var nl = midiler.map(function (m) { return nota('sol', m, '#2B2F45'); });
      var t = alan(g, { notlar: nl, altyazi: 'Üç Do: aynı ad, her biri öncekinden daha tiz', aciklama: 'Üç farklı oktavda Do', tikla: function (pos, t) { dinle(P.midi('sol', pos, 0), t); } });
      dugme(t.dugmeler, '▶ Üç Do’yu çal', function () { seri(t, midiler, 0.9); });
    }
    /* 3 */
    function adimReferans(g) {
      metin('<p>Bir sesi tek başına tanımak zordur; önce <strong>tanıdık bir ses</strong> duyup (referans) yeni sesi ona göre konumlandırırız. Referansımız orta <strong>Do</strong>. Gam, Do’dan başlayıp basamak basamak yükselir.</p>');
      var midiler = [60, 62, 64, 65, 67, 69, 71, 72];
      var nl = midiler.map(function (m, i) { return nota('sol', m, i === 0 ? '#5B5BD6' : '#2B2F45', i === 0 ? { kafa: 'bos' } : null); });
      var t = alan(g, { notlar: nl, altyazi: 'Mavi nota: referans Do · her nota bir basamak daha tiz', aciklama: 'Do’dan Do’ya gam', tikla: function (pos, t) { dinle(P.midi('sol', pos, 0), t); } });
      t.klavye.isaretlePc(0, 'ref');
      dugme(t.dugmeler, '▶ Gamı çal', function () { seri(t, midiler, 0.6); });
    }
    /* 4 ve 5: puansız alıştırmalar. Referans Do çalınır, sonra rastgele bir ses. */
    var onceki = null;
    function hedefSec() {
      var pos; do { pos = -1 + M.rnd(7); } while (onceki != null && pos === onceki);
      onceki = pos; return { pos: pos, midi: P.midi('sol', pos, 0) };
    }
    function farkMetni(fark) { return fark === 0 ? 'referansla aynı' : 'Do’dan ' + Math.abs(fark) + ' basamak ' + (fark > 0 ? 'yukarıda' : 'aşağıda'); }
    function adimKulak(g) {
      metin('<p>Önce <strong>referans Do</strong> çalınır, sonra yeni bir ses. Yeni ses Do’dan <strong>yukarıda</strong> mı, kaç basamak? Tahmin edip <strong>klavyeden</strong> bas. Puan yok; istediğin kadar dene.</p>');
      var h = null, kilit = true;
      var ref = Object.assign(refNotasi('sol'), {});
      var t = alan(g, {
        notlar: [ref], altyazi: 'Önce “Yeni ses çal”a bas.', aciklama: 'Referans Do ve gizli ses',
        klavye: function (midi, t) {
          if (!h) { dinle(midi, t); return; }
          if (kilit) { dinle(midi, t); return; }
          kilit = true;
          var ok = pc(midi) === pc(h.midi);
          t.klavye.temizle(); t.klavye.isaretlePc(0, 'ref');
          t.klavye.isaretle(h.midi, 'dogru'); if (!ok) t.klavye.isaretle(midi, 'yanlis');
          cal(h.midi, { sure: 1.1 });
          var k = nota('sol', h.midi, ok ? '#12A58A' : '#E5566D');
          t.ekstra = [k]; t.ciz();
          t.yaz.innerHTML = '<strong style="color:' + (ok ? '#0F5B3C' : '#8A1F32') + '">' + (ok ? 'Doğru! ' : 'Bu ' ) + kisaAd(h.midi) + (ok ? '' : ' idi') + '</strong> · ' + farkMetni(h.pos - REF_POS);
        }
      });
      t.klavye.isaretlePc(0, 'ref');
      function yeni() {
        h = hedefSec(); kilit = false;
        t.klavye.temizle(); t.klavye.isaretlePc(0, 'ref'); t.ekstra = []; t.ciz();
        cal([DO4, h.midi], { aralik: 1.0, sure: 1.0 });
        t.yaz.textContent = 'Duyduğun ses Do’dan kaç basamak uzakta? Klavyeden bas.';
      }
      dugme(t.dugmeler, '▶ Yeni ses çal', yeni);
      dugme(t.dugmeler, '↻ Tekrar', function () { if (h) cal([DO4, h.midi], { aralik: 1.0, sure: 1.0 }); });
    }
    function adimYaz(g) {
      metin('<p>Şimdi <strong>porteye yaz</strong>: referans Do’yu duy, yeni sesi dinle ve sesin yerini <strong>portede</strong> işaretle. Mavi boş nota referans Do’dur; her basamak bir çizgi ya da aralıktır.</p>');
      var h = null, kilit = true, ref = refNotasi('sol');
      var t = alan(g, {
        notlar: [ref], altyazi: 'Önce “Yeni ses çal”a bas.', aciklama: 'Referans Do ve gizli ses',
        tikla: function (pos, t) {
          if (!h || kilit) { dinle(P.midi('sol', pos, 0), t); return; }
          kilit = true;
          var ok = pos === h.pos, tahmin = pos - h.pos;
          cal(h.midi, { sure: 1.1 });
          var hn = nota('sol', h.midi, '#12A58A'); t.ekstra = [hn];
          if (!ok) t.ekstra.push(Object.assign(nota('sol', P.midi('sol', pos, 0), '#E5566D'), { etiket: '' }));
          t.ciz(); t.klavye.temizle(); t.klavye.isaretle(h.midi, 'dogru');
          t.yaz.innerHTML = ok ? '<strong style="color:#0F5B3C">Doğru!</strong> ' + kisaAd(h.midi) + ' · ' + farkMetni(h.pos - REF_POS)
            : '<strong style="color:#8A1F32">Yaklaştın:</strong> ses ' + kisaAd(h.midi) + ' idi; sen ' + Math.abs(tahmin) + ' basamak ' + (tahmin > 0 ? 'yukarı' : 'aşağı') + ' işaretledin.';
        }
      });
      function yeni() {
        h = hedefSec(); kilit = false;
        t.klavye.temizle(); t.klavye.isaretlePc(0, 'ref'); t.ekstra = []; t.ciz();
        cal([DO4, h.midi], { aralik: 1.0, sure: 1.0 });
        t.yaz.textContent = 'Sesin yerini portede bir çizgiye ya da aralığa dokunarak işaretle.';
      }
      t.klavye.isaretlePc(0, 'ref');
      dugme(t.dugmeler, '▶ Yeni ses çal', yeni);
      dugme(t.dugmeler, '↻ Tekrar', function () { if (h) cal([DO4, h.midi], { aralik: 1.0, sure: 1.0 }); });
    }

    /* Masaüstünde adım içeriği alanı ilk adımdaki yüksekliğe sabitlenir: gezinti hiç oynamaz. */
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
  var SEVIYELER = [{ ad: 'Temel', not: 'Referanslı · porte içi' }, { ad: 'Orta', not: 'İsteğe bağlı referans' }, { ad: 'İleri', not: 'Referanssız · ♯ ♭' }];
  var SORU = 10;

  function test(panel) {
    var ayar = { seviye: M.depo.oku('tekses-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol') };
    var durum = null, porte = null, klavye = null;

    function yonerge(m) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(m); }

    function kurulum() {
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      var enBest = M.depo.oku('tekses-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div></div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('tekses-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat(); yonerge('Sesi dinle; adını altındaki düğmelerden ya da klavyeden seç.');
      durum = { n: 0, dogru: 0, sure: 0, soru: null, kilit: false, acc: 0, onceki: null, t0: 0 };
      var refVar = ayar.seviye < 2;
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div>' +
        '<div class="isaret-satiri" id="q-isaret" role="radiogroup" aria-label="Değiştirme işareti" hidden>' +
        [[0, 'Yok'], [1, ''], [-1, '']].map(function (a) { return '<button type="button" class="cip-dugme" role="radio" data-acc="' + a[0] + '" aria-checked="' + (a[0] === 0) + '" aria-label="' + (a[0] > 0 ? 'Diyez' : a[0] < 0 ? 'Bemol' : 'İşaretsiz') + '">' + (a[1] || isaretSvg(a[0])) + '</button>'; }).join('') + '</div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Sesi çal</button>' +
        (refVar ? '<button type="button" class="dugme-ince" id="q-ref">◆ Referans Do</button>' : '') +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin cevabın</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="cevaplar" id="q-cevap" role="group" aria-label="Sesin adı">' +
        P.ADLAR.map(function (a, i) { return '<button type="button" class="cevap" data-ad="' + i + '">' + a + '<kbd>' + (i + 1) + '</kbd></button>'; }).join('') + '</div>' +
        '<div id="q-klavye"></div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir() });
      klavye = M.Klavye.kur(M.$('#q-klavye', panel), { oktav: 4, tikla: function (midi) { cevapPc(pc(midi), midi); } });
      M.$('#q-isaret', panel).hidden = ayar.seviye < 2;
      M.$$('[data-acc]', panel).forEach(function (b) {
        b.addEventListener('click', function () {
          if (durum.kilit) return; durum.acc = +b.dataset.acc;
          M.$$('[data-acc]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        });
      });
      M.$$('.cevap', panel).forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.ad; cevapPc(pc(SEMI[i] + (ayar.seviye === 2 ? durum.acc : 0)), null, i); }); });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) hedefCal(true); });
      var rb = M.$('#q-ref', panel); if (rb) rb.addEventListener('click', function () { cal(REF_MIDI[ayar.anahtar], { sure: 1.1 }); });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen != null) cal(yakin(durum.verilen, durum.soru.midi), { sure: 1.1 }); });
      soru();
    }

    /* verilen ses sınıfını, hedefe en yakın oktavda çal */
    /* fark: cevap − doğru (yarım ses) */
    function farkMetni(fark) { return 'Aradığın ses, bastığından ' + Math.abs(fark) + ' yarım ses daha ' + (fark < 0 ? 'tiz' : 'pes') + '. İkisini de dinle.'; }
    function yakin(pcDeger, hedef) {
      var m = hedef - pc(hedef) + pcDeger; if (m - hedef > 6) m -= 12; if (hedef - m > 6) m += 12; return m;
    }
    function hedefCal(tekrar) {
      var s = durum.soru, refM = REF_MIDI[ayar.anahtar];
      if (ayar.seviye === 0) cal([refM, s.midi], { aralik: 1.0, sure: 1.0 });
      else cal(s.midi, { sure: 1.2 });
      void tekrar;
    }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var s = M.Uretici.porteNotasi(ayar.anahtar, ayar.seviye, durum.onceki);
      durum.soru = s; durum.onceki = s; durum.kilit = false; durum.acc = 0; durum.verilen = null; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim'; M.$('#q-gb', panel).textContent = 'Duyduğun sesin adı nedir?';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true; M.$('#q-cevap', panel).dataset.kilit = '0';
      M.$('#q-cap', panel).textContent = ayar.seviye === 2 ? 'Referans yok: yalnızca kulağına güven.' : 'Mavi boş nota: referans Do';
      M.$$('.cevap', panel).forEach(function (b) { b.className = 'cevap'; });
      M.$$('[data-acc]', panel).forEach(function (x) { x.setAttribute('aria-checked', String(x.dataset.acc === '0')); });
      klavye.temizle(); if (ayar.seviye < 2) klavye.isaretlePc(0, 'ref');
      porte.guncelle({ anahtar: ayar.anahtar, notlar: ayar.seviye < 2 ? [refNotasi(ayar.anahtar)] : [], vurgu: null, aciklama: 'Porte: ses gizli' });
      hedefCal();
    }

    function cevapPc(verilenPc, klavyeMidi, dugmeIndex) {
      if (!durum || durum.kilit || !durum.soru) return;
      var s = durum.soru, dogruPc = pc(s.midi), ok = verilenPc === dogruPc;
      durum.kilit = true; durum.verilen = verilenPc; M.$('#q-cevap', panel).dataset.kilit = '1';
      durum.sure += (performance.now() - durum.t0) / 1000;
      var butonlar = M.$$('.cevap', panel), gb = M.$('#q-gb', panel);
      var dogruAd = kisaAd(s.midi, s.acc < 0);
      var dogruBtn = DIYEZ_ADIM(s);
      klavye.temizle('ref'); klavye.isaretle(s.midi, 'dogru'); klavye.isaretlePc(dogruPc, 'dogru');
      if (dugmeIndex == null) { var ix = adimBul(verilenPc); if (ix != null && !SIYAH_PC[verilenPc]) dugmeIndex = ix; }
      var notl = (ayar.seviye < 2 ? [refNotasi(ayar.anahtar)] : []);
      var n = { pos: s.pos, acc: s.acc, renk: ok ? '#12A58A' : '#E5566D', etiket: dogruAd };
      if (n) notl.push(n);
      porte.guncelle({ notlar: notl, aciklama: 'Porte: duyulan ses ' + dogruAd });
      if (ok) {
        durum.dogru++;
        if (dugmeIndex != null) butonlar[dugmeIndex].classList.add('dogru');
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + dogruAd + ' (' + P.yerAdi(s.pos) + ').';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 1100);
        M.$('#q-ileri', panel).hidden = false;
      } else {
        klavye.isaretlePc(verilenPc, 'yanlis'); klavye.isaretlePc(dogruPc, 'dogru');
        if (dugmeIndex != null) butonlar[dugmeIndex].classList.add('yanlis');
        if (dogruBtn != null) butonlar[dogruBtn].classList.add('dogru');
        gb.className = 'geri-bildirim yanlis';
        var ver = yazim(yakin(verilenPc, s.midi), false).ad;
        gb.textContent = 'Duyduğun ses ' + dogruAd + ' idi (' + P.yerAdi(s.pos) + '); sen ' + ver + ' dedin. ' + farkMetni(yakin(verilenPc, s.midi) - s.midi);
        M.$('#q-sen', panel).hidden = false;
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
      }
    }
    function adimBul(p) { for (var i = 0; i < 7; i++) if (SEMI[i] === p) return i; return null; }
    function DIYEZ_ADIM(s) { var a = adimBul(pc(s.midi)); return a; }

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
      var eski = M.depo.oku('tekses-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('tekses-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('tek-ses', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Kulağın referanssız da yerini buluyor.' : yildiz >= 1 ? 'İyi gidiyorsun. Her seste önce referans Do’ya göre yukarı mı aşağı mı diye düşün.' : 'Öğren sekmesindeki alıştırmaları deneyip tekrar çalış.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Modül ' + (SONRAKI.no < 10 ? '0' : '') + SONRAKI.no + ' · ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '7' && !durum.kilit) { e.preventDefault(); M.$$('.cevap', panel)[+e.key - 1].click(); }
      else if ((e.key === '+' || e.key === '#') && ayar.seviye === 2 && !durum.kilit) { M.$('[data-acc="1"]', panel).click(); }
      else if (e.key === '-' && ayar.seviye === 2 && !durum.kilit) { M.$('[data-acc="-1"]', panel).click(); }
      else if (e.key === 'Enter' && durum.kilit && e.target.tagName !== 'BUTTON') { e.preventDefault(); sonraki(); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; if (porte) { porte.yokEt(); porte = null; } if (klavye) { klavye.yokEt(); klavye = null; } kurulum(); } });
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'Klavyeye ya da portedeki çizgi ve aralıklara dokun: sesi dinle, adını ve oktavını gör.',
    ogren: 'Beş kısa adımda sesin yüksekliğini, oktavı ve referanstan konumlamayı öğren.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
