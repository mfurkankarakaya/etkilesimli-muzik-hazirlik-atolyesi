/* Modül 05 · Dizi ve Tonalite — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, D = M.Dizi, MOD = M.modul('dizi-tonalite');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Majör · 3 çeşit minör', 'Donanım ♯ ♭', 'Keşfet · Öğren · Test']);

  /* ---------- ortak yardımcılar (modül 01–04 ile aynı şablon) ---------- */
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

  var TUR = D.TUR, SIRATUR = D.SIRA;
  var MAV = '#5B5BD6', KOYU = '#2B2F45', YESIL = '#12A58A', KIRMIZI = '#E5566D', TURUNCU = '#D9822B';
  var ARALIK_SN = 0.46;
  var GECERLI = {};      /* "tur|harf|acc" → true (kök, o türde yazılabilir ve türün tüm biçimleri çift değiştiricisiz) */
  SIRATUR.forEach(function (t) { D.havuz([t], 7).forEach(function (r) { GECERLI[t + '|' + r.harf + '|' + r.acc] = true; }); });
  function gecerli(h, a, t) { return !!GECERLI[t + '|' + h + '|' + a]; }
  var ACC_AD = { '-1': '♭', '0': '♮', '1': '♯' };

  /* kökün sahnedeki diyatonik dizini: anahtarın alt çizgisinin 2 ek çizgi altından başlayarak ilk uygun harf */
  function kokD(anahtar, harf) { var d = P.ANAHTAR[anahtar].bot - 2; while (P.mod7(d) !== harf) d++; return d; }
  function sigAcc(don, harf) { return don.adet && don.harfler.indexOf(harf) >= 0 ? don.tur : 0; }
  function adimEt(ara) { return ara === 1 ? 'Y' : ara === 2 ? 'T' : '1½'; }
  function adimSinif(ara) { return ara === 1 ? 'y' : ara === 3 ? 'u' : ''; }

  /* Bir dizinin sahne bilgisi: porte notaları (donanım varsa yalnızca donanımdan farklı olanlar işaretli) + MIDI.
     yon: 1 çıkıcı, −1 inici (notalar çalma sırasına dizilir: inicide yüksekten alçağa). */
  function sahne(anahtar, t, yon, o) {
    o = o || {};
    var nl = yon > 0 ? t.cik : t.inis, d0 = kokD(anahtar, t.harf), bot = P.ANAHTAR[anahtar].bot;
    var arr = nl.map(function (x, i) {
      var sa = o.donan ? sigAcc(t.donanim, x.harf) : 0, gor = x.acc !== sa;
      return { pos: d0 + x.i - bot, acc: gor ? x.acc : 0, bekar: gor && x.acc === 0,
        renk: o.renk ? o.renk(x, i, yon) : KOYU, etiket: o.etiket === false ? undefined : D.adi(x.harf, x.acc), midi: P.d2m(d0 + x.i, x.acc), x: x };
    });
    if (yon < 0) arr.reverse();
    return { notlar: arr, midi: arr.map(function (n) { return n.midi; }), kok: arr[yon > 0 ? 0 : arr.length - 1].midi,
      adimlar: arr.slice(1).map(function (n, i) { return yon > 0 ? n.x.ara : arr[i].x.ara; }) };
  }
  function porteNota(n) { return { pos: n.pos, acc: n.acc, bekar: n.bekar, renk: n.renk, etiket: n.etiket }; }
  function donanimOpt(t) { return { tur: t.donanim.tur || 1, adet: t.donanim.adet }; }
  function zincirHtml(adimlar, aktif) {
    return adimlar.map(function (a, i) { return '<span class="' + (adimSinif(a) + (i === aktif ? ' on' : '')).trim() + '" title="' + (a === 1 ? 'Yarım ses' : a === 2 ? 'Tam ses' : '1½ ses (artık 2’li)') + '">' + adimEt(a) + '</span>'; }).join('');
  }
  /* sesleri sırayla çalar; her notada adimFn(i), sonunda bitisFn */
  function sekans(midiler, adimFn, bitisFn, aralik) {
    aralik = aralik || ARALIK_SN;
    cal(midiler, { aralik: aralik, sure: 0.75 });
    midiler.forEach(function (m, i) { M.Ses.sonra(function () { adimFn(i, m); }, Math.round(i * aralik * 1000)); });
    if (bitisFn) M.Ses.sonra(bitisFn, Math.round(midiler.length * aralik * 1000 + 350));
    return midiler.length * aralik * 1000;
  }
  /* klavyede dizinin seslerini sabit (ref) işaretler; dar klavyede (tek oktav) ses sınıfıyla */
  function klavyeKur(kl, kap, sh, aktif) {
    var dar = kap.clientWidth <= 520;
    kl.temizle();
    sh.midi.forEach(function (m) { if (dar) kl.isaretlePc(m, 'ref'); else kl.isaretle(m, 'ref'); });
    if (aktif != null) { if (dar) kl.isaretlePc(sh.midi[aktif], 'cal'); else kl.isaretle(sh.midi[aktif], 'cal'); }
  }
  function klavyeOktav(kl, sh) { kl.oktavAyarla(Math.floor(Math.min.apply(null, sh.midi) / 12) - 1); }

  /* klavyede basılan sesin yazımı: türe uygun, en az değiştiricili kök */
  function kokPc(tur, pcv, tercih) {
    if (tercih && pc(P.d2m(28 + tercih.harf, tercih.acc)) === pcv && gecerli(tercih.harf, tercih.acc, tur)) return tercih;
    var en = null;
    D.havuz([tur], 7).forEach(function (r) {
      if (pc(P.d2m(28 + r.harf, r.acc)) !== pcv) return;
      var t = D.ton(r.harf, r.acc, tur), skor = t.donanim.adet * 10 + (t.donanim.tur < 0 ? 1 : 0);
      if (!en || skor < en.skor) en = { harf: r.harf, acc: r.acc, skor: skor };
    });
    return en;
  }
  /* yanlış cevapta türün kulakta ayırt edilen yanı */
  var AYIRT = {
    maj: 'Majörü 3. sesinden tanı: kökten 2 tam ses yukarıda, parlak.',
    dmin: 'Doğal minör sona tam sesle varır; 7. ses köke çekilmez.',
    hmin: 'Armonik minörü 6. ve 7. ses arasındaki geniş adımdan tanı.',
    mmin: 'Melodik minör, minör başlar, majör gibi biter.'
  };
  var TUR_ACIKLAMA = {
    maj: 'T T Y T T T Y · 3–4 ve 7–8. sesler arası yarım ses.',
    dmin: 'T Y T T Y T T · 2–3 ve 5–6. sesler arası yarım ses.',
    hmin: 'T Y T T Y 1½ Y · doğal minörün 7. sesi yarım ses yükselir (yeden ses).',
    mmin: 'Çıkarken T Y T T T T Y (6. ve 7. ses yükselir); inerken doğal minör.'
  };

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), porte, klavye;
    var st = { harf: M.depo.oku('dizi-harf', 4), acc: M.depo.oku('dizi-acc', 0), tur: M.depo.oku('dizi-tur', 'maj'), yon: M.depo.oku('dizi-yon', 'cik') };
    if (!gecerli(st.harf, st.acc, st.tur)) { st.harf = 4; st.acc = 0; st.tur = 'maj'; }
    var gorFaz = st.yon === 'in' ? -1 : 1, aktif = null, calisiyor = false;
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>Kök sesi ve dizi türünü seç</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat" id="k-bilgi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Dizinin notaları."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="bilgi-sol"><div class="aralik-ad" id="k-ad"></div><div class="zincir zincir--dizi" id="k-zincir"></div></div>' +
        '<span class="bilgi-dugmeler">' +
          '<button type="button" class="dugme-ince" data-yon="cik">↗ Çıkıcı</button><button type="button" class="dugme-ince" data-yon="in">↘ İnici</button><button type="button" class="dugme-ince" data-yon="iki">↕ İkisi</button>' +
          '<button type="button" class="dugme-ince" id="k-cal">▶ Çal</button></span></div>' +
      '</div><div id="k-klavye"></div>' +
      '<div class="dizi-kontrol"><div class="dizi-sira" id="k-kok" role="group" aria-label="Kök ses"><span class="arac-et">Kök</span>' +
        P.ADLAR.map(function (a, h) { return '<button type="button" class="aralik-dugme" data-h="' + h + '">' + a + '</button>'; }).join('') +
        [-1, 0, 1].map(function (a) { return '<button type="button" class="aralik-dugme" data-a="' + a + '" aria-label="' + (a < 0 ? 'bemol' : a > 0 ? 'diyez' : 'bekar') + '">' + ACC_AD[a] + '</button>'; }).join('') + '</div>' +
        '<div class="dizi-sira dizi-sira--tur" id="k-tur" role="group" aria-label="Dizi türü"><span class="arac-et">Dizi</span>' +
        SIRATUR.map(function (t) { return '<button type="button" class="aralik-dugme" data-t="' + t + '">' + TUR[t].ad + '</button>'; }).join('') + '</div></div></div>';
    var kap = M.$('#k-porte', panel), kapKl = M.$('#k-klavye', panel);

    function ton() { return D.ton(st.harf, st.acc, st.tur); }
    function sec(h, a, t) {
      if (h != null) st.harf = h; if (a != null) st.acc = a; if (t) st.tur = t;
      if (!gecerli(st.harf, st.acc, st.tur)) {
        var al = [0, 1, -1].filter(function (x) { return gecerli(st.harf, x, st.tur); })[0];
        if (al == null) { st.harf = 4; st.acc = 0; } else st.acc = al;
      }
      M.depo.yaz('dizi-harf', st.harf); M.depo.yaz('dizi-acc', st.acc); M.depo.yaz('dizi-tur', st.tur);
    }
    function guncelle(calma) {
      var t = ton();
      if (calma == null) gorFaz = st.yon === 'in' ? -1 : 1;
      var sh = sahne(anahtar, t, gorFaz, { donan: true });
      sh.notlar.forEach(function (n, i) { if (calma != null && i === calma) n.renk = MAV; });
      porte.guncelle({ anahtar: anahtar, notlar: sh.notlar.map(porteNota), donanim: donanimOpt(t), aciklama: t.ad + ' dizisi' });
      klavyeKur(klavye, kapKl, sh, calma);
      M.$('#k-zincir', panel).innerHTML = zincirHtml(sh.adimlar, calma != null && calma > 0 ? calma - 1 : null);
      return { t: t, sh: sh };
    }
    function bilgi() {
      var t = ton(), T = TUR[st.tur];
      M.$('#k-ad', panel).textContent = t.ad;
      var rol = t.rolatif, par = t.paralel;
      var rolT = st.tur === 'maj' ? 'dmin' : 'maj', parT = st.tur === 'maj' ? 'dmin' : 'maj';
      var rolOk = gecerli(rol.harf, rol.acc, rolT), parOk = gecerli(par.harf, par.acc, parT);
      var link = function (tip, x, ok) { var ad = D.tonAdi(x); return ok ? '<button type="button" class="dizi-link" data-g="' + tip + '">' + ad + '</button>' : ad; };
      var ek = '';
      if (st.tur === 'hmin') ek = ' 7. ses: <strong>' + D.adi(t.cik[6].harf, t.cik[6].acc) + '</strong>.';
      if (st.tur === 'mmin') ek = ' 6. ve 7. ses: <strong>' + D.adi(t.cik[5].harf, t.cik[5].acc) + ', ' + D.adi(t.cik[6].harf, t.cik[6].acc) + '</strong> (çıkarken).';
      M.$('#k-bilgi', panel).innerHTML =
        '<p class="dizi-ust"><strong>' + kacis(t.tonAd) + '</strong> tonaliteyi kullanır · Donanım: <strong>' + kacis(D.donanimMetni(t.donanim)) + '</strong> · Rölatif: ' + link('r', rol, rolOk) + ' · Paralel: ' + link('p', par, parOk) + '</p>' +
        '<p class="dizi-alt">' + kacis(T.ad) + ': ' + kacis(TUR_ACIKLAMA[st.tur]) + ek + '</p>';
      M.$$('[data-h]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.h === st.harf); });
      M.$$('[data-a]', panel).forEach(function (b) { var a = +b.dataset.a; b.classList.toggle('on', a === st.acc); b.disabled = !gecerli(st.harf, a, st.tur); });
      M.$$('[data-t]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.t === st.tur); });
      M.$$('[data-yon]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.yon === st.yon); });
    }
    function yenile(oktav) {
      M.Ses.durdur(); calisiyor = false; gorFaz = st.yon === 'in' ? -1 : 1;
      bilgi(); var r = guncelle(null);
      if (oktav) klavyeOktav(klavye, r.sh), klavyeKur(klavye, kapKl, r.sh, null);
    }
    function oyna() {
      M.Ses.durdur(); var t = ton();
      var up = sahne(anahtar, t, 1, { donan: true }), dn = sahne(anahtar, t, -1, { donan: true });
      var seq = [];
      if (st.yon !== 'in') up.midi.forEach(function (m, i) { seq.push({ m: m, faz: 1, i: i }); });
      if (st.yon === 'in') dn.midi.forEach(function (m, i) { seq.push({ m: m, faz: -1, i: i }); });
      if (st.yon === 'iki') dn.midi.slice(1).forEach(function (m, j) { seq.push({ m: m, faz: -1, i: j + 1 }); });
      klavyeOktav(klavye, up);
      calisiyor = true;
      sekans(seq.map(function (s) { return s.m; }), function (k) {
        var s = seq[k]; gorFaz = s.faz; guncelle(s.i);
      }, function () { calisiyor = false; gorFaz = st.yon === 'in' ? -1 : 1; guncelle(null); });
    }
    porte = M.Porte.kur(M.$('#k-porte', panel), { sik: true, anahtar: anahtar, maksYukseklik: sigdir(),
      tikla: function (pos) { sec(P.mod7(P.ANAHTAR[anahtar].bot + pos), 0); yenile(true); cal(P.midi(anahtar, pos, 0), { sure: 0.9 }); } });
    klavye = M.Klavye.kur(kapKl, { oktav: 4, oktavDugme: true, tikla: function (m) {
      var r = kokPc(st.tur, pc(m), { harf: st.harf, acc: st.acc });
      if (r) { sec(r.harf, r.acc); yenile(false); }
      cal(m, { sure: 0.9 });
    } });
    M.$('#k-kok', panel).addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.h != null) sec(+b.dataset.h, null); else sec(null, +b.dataset.a);
      yenile(true); oyna();
    });
    M.$('#k-tur', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sec(null, null, b.dataset.t); yenile(true); oyna(); });
    M.$('#k-bilgi', panel).addEventListener('click', function (e) {
      var b = e.target.closest('.dizi-link'); if (!b) return; var t = ton();
      if (b.dataset.g === 'r') { var r = t.rolatif; sec(r.harf, r.acc, st.tur === 'maj' ? 'dmin' : 'maj'); } else { sec(null, null, st.tur === 'maj' ? 'dmin' : 'maj'); }
      yenile(true); oyna();
    });
    M.$$('[data-yon]', panel).forEach(function (b) { b.addEventListener('click', function () { st.yon = b.dataset.yon; M.depo.yaz('dizi-yon', st.yon); yenile(false); oyna(); }); });
    M.$('#k-cal', panel).addEventListener('click', oyna);
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), { baslangic: anahtar, degisti: function (id) { anahtar = id; M.depo.yaz('anahtar', id); yenile(true); } });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    kap.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); oyna(); } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') { M.Ses.durdur(); calisiyor = false; } });
    yenile(true);
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], sabitH = 0, AK = 'sol';
    var ADIMLAR = [
      { baslik: 'Tam ses, yarım ses ve Majör dizi', govde: adimMajor },
      { baslik: 'Doğal minör ve rölatif ton', govde: adimMinor },
      { baslik: 'Armonik minör: yeden ses', govde: adimArmonik },
      { baslik: 'Melodik minör: çıkarken yükselir', govde: adimMelodik },
      { baslik: 'Donanımdan tonu bulmak', govde: adimDonanim }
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
      var t = { yaz: yaziEl, dugmeler: dugmeler, kap: klKap };
      t.porte = M.Porte.kur(kap, { sik: true, anahtar: AK, notlar: [], maksYukseklik: sigdir(), aciklama: o.aciklama || 'Porte' });
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (m) { (o.klavye || tek)(m); } });
      canli.push(t.porte); canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      function tek(m) { cal(m, { sure: 1.0 }); }
      /* diziyi porte + klavyede göster (aktif: yanan nota; ozel: nota → renk) */
      t.goster = function (ton, yon, aktif, ozel) {
        var sh = sahne(AK, ton, yon, { donan: true, renk: ozel });
        if (aktif != null && sh.notlar[aktif]) sh.notlar[aktif].renk = MAV;
        t.porte.guncelle({ notlar: sh.notlar.map(porteNota), donanim: donanimOpt(ton), aciklama: ton.ad + ' dizisi' });
        klavyeOktav(t.klavye, sh); klavyeKur(t.klavye, klKap, sh, aktif);
        t.sh = sh; return sh;
      };
      t.cal = function (ton, yon, adimFn, bitis) {
        var sh = t.goster(ton, yon, null, null);
        return sekans(sh.midi, function (i) { t.goster(ton, yon, i, null); if (adimFn) adimFn(i, sh); }, function () { t.goster(ton, yon, null, null); if (bitis) bitis(); });
      };
      return t;
    }
    function ton(h, a, tur) { return D.ton(h, a, tur); }

    /* ADIM 1: tam / yarım ses, Majör dizi (adım adım gösterim; tahmin yok) */
    function adimMajor(g) {
      metin('<p>Klavyede <strong>komşu iki tuş</strong> (siyah-beyaz fark etmez) arası <strong>yarım ses (Y)</strong>, bir tuş atlayınca <strong>tam ses (T)</strong>dir. Majör dizi her kökte aynı kalıpla kurulur: <strong>T T Y T T T Y</strong>. Bir tuşa bas: kök olur. “Adım adım” ile kalıbı sırayla izle.</p>');
      var kok = { harf: 0, acc: 0 }, k = 0, tt;
      var t = alan(g, { altyazi: '', aciklama: 'Majör dizi kalıbı', klavye: function (m) { var r = kokPc('maj', pc(m), kok); if (r) { kok = { harf: r.harf, acc: r.acc }; k = 0; cal(m, { sure: 0.8 }); goster(); } else cal(m, { sure: 0.8 }); } });
      function T() { return ton(kok.harf, kok.acc, 'maj'); }
      function goster(aktif) {
        var tn = T(), sh = t.goster(tn, 1, aktif == null ? null : aktif, null);
        t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(sh.adimlar, aktif != null && aktif > 0 ? aktif - 1 : null) + '</span> <strong>' + kacis(tn.ad) + '</strong>';
      }
      function acikla(i) {
        var tn = T(), sh = t.sh, a = sh.adimlar[i - 1], x = sh.notlar[i - 1], y = sh.notlar[i];
        t.goster(tn, 1, i, null);
        cal([sh.midi[i - 1], sh.midi[i]], { aralik: 0.55, sure: 0.9 });
        t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(sh.adimlar, i - 1) + '</span> <strong>' + kacis(x.etiket) + ' → ' + kacis(y.etiket) + ':</strong> ' + (a === 1 ? 'komşu tuş = <strong>yarım ses (Y)</strong>' : 'bir tuş atlandı = <strong>tam ses (T)</strong>');
      }
      dugme(t.dugmeler, 'Adım adım ▸', function () { var tn = T(); k = k + 1; if (k > 7) k = 1; if (k === 1) { t.goster(tn, 1, 0, null); } acikla(k); });
      dugme(t.dugmeler, '▶ Diziyi çal', function () { k = 0; t.cal(T(), 1, function (i, sh) { t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(sh.adimlar, i > 0 ? i - 1 : null) + '</span> <strong>' + kacis(T().ad) + '</strong>'; }); });
      goster();
    }

    /* ADIM 2: doğal minör ve rölatif ton */
    function adimMinor(g) {
      metin('<p><strong>Doğal minör</strong> kalıbı <strong>T Y T T Y T T</strong>’dir. Her minörün aynı donanımı paylaşan bir <strong>rölatif majörü</strong> vardır (minörün 3. sesi). <strong>Paralel</strong> majör ise aynı kökten başlar, donanımı değişir. Bir tuşa bas: kök olur; düğmelerle üçünü karşılaştır.</p>');
      var kok = { harf: 5, acc: 0 }, mod = 'minor';
      var t = alan(g, { altyazi: '', aciklama: 'Doğal minör, rölatif ve paralel majör', klavye: function (m) { var r = kokPc('dmin', pc(m), kok); if (r) { kok = { harf: r.harf, acc: r.acc }; goster('minor'); } cal(m, { sure: 0.8 }); } });
      function goster(m, calma) {
        mod = m; var mn = ton(kok.harf, kok.acc, 'dmin'), tn = m === 'minor' ? mn : m === 'rol' ? ton(mn.rolatif.harf, mn.rolatif.acc, 'maj') : (gecerli(kok.harf, kok.acc, 'maj') ? ton(kok.harf, kok.acc, 'maj') : mn);
        var sh = t.goster(tn, 1, calma == null ? null : calma, null);
        var par = gecerli(kok.harf, kok.acc, 'maj');
        t.yaz.innerHTML = '<strong>' + kacis(tn.ad) + '</strong> · ' + kacis(D.donanimMetni(tn.donanim)) + ' · <span class="zincir zincir--dizi">' + zincirHtml(sh.adimlar, calma != null && calma > 0 ? calma - 1 : null) + '</span>';
        return tn;
      }
      function oyna(m) {
        var tn = goster(m); t.cal(tn, 1, function (i) { var s = t.sh; t.yaz.innerHTML = '<strong>' + kacis(tn.ad) + '</strong> · ' + kacis(D.donanimMetni(tn.donanim)) + ' · <span class="zincir zincir--dizi">' + zincirHtml(s.adimlar, i > 0 ? i - 1 : null) + '</span>'; });
      }
      dugme(t.dugmeler, '▶ Doğal minör', function () { oyna('minor'); });
      dugme(t.dugmeler, '▶ Rölatif majör', function () { oyna('rol'); });
      dugme(t.dugmeler, '▶ Paralel majör', function () { if (gecerli(kok.harf, kok.acc, 'maj')) oyna('par'); else t.yaz.innerHTML = 'Bu kökün paralel majörü çift değiştirici gerektirir; başka bir kök dene.'; });
      goster('minor');
    }

    /* ADIM 3: armonik minör — 7. ses yükselir; doğal ile karşılaştır */
    function adimArmonik(g) {
      metin('<p><strong>Armonik minör</strong>, doğal minörün <strong>7. sesini yarım ses yükseltir</strong> (<strong>yeden ses</strong>): bu, 7. sesi kökün altına “yarım sesle” bağlar. Sonuçta 6. ile 7. ses arası <strong>1½ ses</strong> olur. Bir tuşa bas: kök olur. “Karşılaştır” önce doğal, sonra armonik minörü çalar.</p>');
      var kok = { harf: 5, acc: 0 };
      var t = alan(g, { altyazi: '', aciklama: 'Armonik minör', klavye: function (m) { var r = kokPc('hmin', pc(m), kok); if (r) { kok = { harf: r.harf, acc: r.acc }; goster(); } cal(m, { sure: 0.8 }); } });
      function ozel(x, i) { return i === 6 ? TURUNCU : KOYU; }
      function goster(aktif) {
        var tn = ton(kok.harf, kok.acc, 'hmin'), sh = t.goster(tn, 1, aktif == null ? null : aktif, function (x) { return x.i === 6 ? TURUNCU : KOYU; });
        if (aktif != null && sh.notlar[aktif]) { t.goster(tn, 1, aktif, function (x) { return x.i === 6 ? TURUNCU : KOYU; }); }
        var d = ton(kok.harf, kok.acc, 'dmin');
        t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(sh.adimlar, aktif != null && aktif > 0 ? aktif - 1 : null) + '</span> 7. ses: <strong>' + kacis(D.adi(d.cik[6].harf, d.cik[6].acc)) + ' → ' + kacis(D.adi(tn.cik[6].harf, tn.cik[6].acc)) + '</strong>';
        return tn;
      }
      function calArm() {
        var tn = ton(kok.harf, kok.acc, 'hmin'), oz = function (x) { return x.i === 6 ? TURUNCU : KOYU; };
        var sh0 = t.goster(tn, 1, null, oz);
        sekans(sh0.midi, function (i) { t.goster(tn, 1, i, oz); t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(sh0.adimlar, i > 0 ? i - 1 : null) + '</span> ' + (i === 6 ? '<strong style="color:#8A4B00">7. ses yükseldi</strong>' : '<strong>' + kacis(tn.ad) + '</strong>'); }, function () { goster(); });
      }
      function karsilastir() {
        var d = ton(kok.harf, kok.acc, 'dmin'), h = ton(kok.harf, kok.acc, 'hmin'), oz = function (x) { return x.i === 6 ? TURUNCU : KOYU; };
        var shd = t.goster(d, 1, null, oz);
        t.yaz.innerHTML = '<strong>1 · Doğal minör</strong> — 7. ses ' + kacis(D.adi(d.cik[6].harf, d.cik[6].acc));
        sekans(shd.midi, function (i) { t.goster(d, 1, i, oz); }, function () {
          var shh = t.goster(h, 1, null, oz);
          t.yaz.innerHTML = '<strong style="color:#8A4B00">2 · Armonik minör</strong> — 7. ses ' + kacis(D.adi(h.cik[6].harf, h.cik[6].acc)) + ' (yarım ses yüksek)';
          sekans(shh.midi, function (i) { t.goster(h, 1, i, oz); }, function () { goster(); });
        });
      }
      dugme(t.dugmeler, '▶ Armonik', calArm);
      dugme(t.dugmeler, 'Karşılaştır', karsilastir);
      goster();
    }

    /* ADIM 4: melodik minör */
    function adimMelodik(g) {
      metin('<p><strong>Melodik minör</strong> çıkarken <strong>6. ve 7. sesi yükseltir</strong> (kökün üstüne akıcı bağlanır); <strong>inerken</strong> bu yükseltmeler kalkar, dizi <strong>doğal minör</strong> olur. Bir tuşa bas: kök olur. Çıkışı, inişi ya da ikisini art arda dinle.</p>');
      var kok = { harf: 5, acc: 0 }, faz = 1;
      var t = alan(g, { altyazi: '', aciklama: 'Melodik minör', klavye: function (m) { var r = kokPc('mmin', pc(m), kok); if (r) { kok = { harf: r.harf, acc: r.acc }; goster(1); } cal(m, { sure: 0.8 }); } });
      function oz(yon) { return function (x) { return yon > 0 && x.i >= 5 && x.i <= 6 ? TURUNCU : KOYU; }; }
      function bilgi(tn, yon, adimlar, aktif) {
        t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + zincirHtml(adimlar, aktif != null && aktif > 0 ? aktif - 1 : null) + '</span> ' + (yon > 0 ? '<strong style="color:#8A4B00">çıkarken: 6. ve 7. ses yüksek</strong>' : '<strong>inerken: doğal minör</strong>');
      }
      function goster(yon, aktif) {
        faz = yon; var tn = ton(kok.harf, kok.acc, 'mmin'), sh = t.goster(tn, yon, aktif == null ? null : aktif, oz(yon));
        bilgi(tn, yon, sh.adimlar, aktif); return tn;
      }
      function oyna(yon, bitis) {
        var tn = goster(yon), sh = t.sh;
        sekans(sh.midi, function (i) { goster(yon, i); }, function () { goster(yon); if (bitis) bitis(); });
      }
      dugme(t.dugmeler, '↗ Çıkış', function () { oyna(1); });
      dugme(t.dugmeler, '↘ İniş', function () { oyna(-1); });
      dugme(t.dugmeler, '↕ İkisi', function () { oyna(1, function () { M.Ses.sonra(function () { oyna(-1); }, 250); }); });
      goster(1);
    }

    /* ADIM 5: donanımdan ton bulma (kural gösterilir; tahmin yok) */
    function adimDonanim(g) {
      metin('<p><strong>Donanım</strong>, anahtardan sonraki ♯ ya da ♭ işaretleridir. <strong>♯:</strong> son diyez majörün 7. sesidir; <strong>yarım ses üstü</strong> köktür. <strong>♭:</strong> son bemol 4. sestir; <strong>sondan bir önceki</strong> köktür (tek bemolde Fa Majör). <strong>Rölatif minör</strong> majörün 6. sesinden başlar. İşaret sayısını değiştir, kuralı izle.</p>');
      var n = 2, tur = 1;
      var t = alan(g, { altyazi: '', aciklama: 'Donanım ve ton', klavye: function (m) { cal(m, { sure: 0.8 }); } });
      var SH = ['Fa', 'Do', 'Sol', 'Re', 'La', 'Mi', 'Si'], FL = ['Si', 'Mi', 'La', 'Re', 'Sol', 'Do', 'Fa'];
      function bul() {
        if (n === 0) return D.ton(0, 0, 'maj');
        var r = D.havuz(['maj'], 7).filter(function (x) { var q = D.ton(x.harf, x.acc, 'maj'); return q.donanim.adet === n && q.donanim.tur === tur; })[0];
        return r ? D.ton(r.harf, r.acc, 'maj') : null;
      }
      function goster(calma) {
        var mj = bul(); if (!mj) { n = 0; tur = 1; mj = bul(); }
        var mn = D.ton(mj.rolatif.harf, mj.rolatif.acc, 'dmin'), d0 = kokD(AK, mj.harf), dm = kokD(AK, mn.harf);
        var bot = P.ANAHTAR[AK].bot;
        var notlar = [
          { pos: d0 - bot, acc: 0, renk: MAV, etiket: D.adi(mj.harf, mj.acc) },
          { pos: dm - bot + (dm < d0 ? 7 : 0), acc: 0, renk: TURUNCU, etiket: D.adi(mn.harf, mn.acc) }
        ];
        notlar[0].acc = sigAcc(mj.donanim, mj.harf) === mj.acc ? 0 : mj.acc;
        notlar[1].pos = (d0 + 5) - bot; notlar[1].acc = 0;
        t.porte.guncelle({ notlar: notlar, donanim: n ? { tur: tur, adet: n } : null, aciklama: 'Donanım: ' + D.donanimMetni(mj.donanim) });
        t.klavye.temizle(); var m0 = P.d2m(d0, mj.acc), m1 = P.d2m(d0 + 5, mn.acc);
        var dar = t.kap.clientWidth <= 520;
        if (dar) { t.klavye.isaretlePc(m0, 'ref'); t.klavye.isaretlePc(m1, 'cal'); } else { t.klavye.oktavAyarla(Math.floor(m0 / 12) - 1); t.klavye.isaretle(m0, 'ref'); t.klavye.isaretle(m1, 'cal'); }
        var kural;
        if (n === 0) kural = 'İşaret yok → <strong>Do Majör</strong> / <strong>La Minör</strong>';
        else if (tur > 0) kural = 'Son ♯: <strong>' + SH[n - 1] + '♯</strong> → yarım ses üstü <strong>' + kacis(D.adi(mj.harf, mj.acc)) + '</strong>';
        else kural = n === 1 ? 'Tek ♭ → <strong>Fa Majör</strong>' : 'Sondan bir önceki ♭: <strong>' + FL[n - 2] + '♭</strong> → <strong>' + kacis(D.adi(mj.harf, mj.acc)) + '</strong>';
        t.yaz.innerHTML = '<strong>' + n + (tur > 0 ? '♯' : '♭') + '</strong> · ' + kural + ' Majör · rölatif minör <strong style="color:#8A4B00">' + kacis(D.tonAdi(mn.harf != null ? { harf: mn.harf, acc: mn.acc, minor: true } : mn)) + '</strong>';
        return { mj: mj, mn: mn };
      }
      function sec(yeniN, yeniTur) { M.Ses.durdur(); if (yeniN != null) n = Math.max(0, Math.min(6, yeniN)); if (yeniTur) tur = yeniTur; goster(); }
      var bN = dugme(t.dugmeler, '− ', function () { sec(n - 1); });
      bN.textContent = '−'; bN.setAttribute('aria-label', 'Bir işaret azalt');
      var bP = dugme(t.dugmeler, '+', function () { sec(n + 1); }); bP.setAttribute('aria-label', 'Bir işaret artır');
      var bS = dugme(t.dugmeler, '♯', function () { sec(null, 1); bS.classList.add('on'); bF.classList.remove('on'); });
      var bF = dugme(t.dugmeler, '♭', function () { sec(null, -1); bF.classList.add('on'); bS.classList.remove('on'); });
      bS.classList.add('on');
      dugme(t.dugmeler, '▶ Majör', function () { var r = goster(); t.cal(r.mj, 1); });
      dugme(t.dugmeler, '▶ Minör', function () { var r = goster(); t.cal(D.ton(r.mn.harf, r.mn.acc, 'dmin'), 1); });
      goster();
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

  /* ==========================================  SORU ÜRETİMİ (Test)  ========================================== */
  var SEVIYELER = [
    { ad: 'Temel', not: 'Majör mü, doğal minör mü? · ≤ 2 işaret' },
    { ad: 'Orta', not: '4 dizi türü · ≤ 4 işaret' },
    { ad: 'İleri', not: 'Donanım ya da yazılı dizi → ton + tür' }
  ];
  var SORU = 10, LIM = [2, 4, 6], TURLER = [['maj', 'dmin'], SIRATUR, SIRATUR];
  var KOLON = [2, 4, 2];
  function deger(t) { return t.donanim.adet * (t.donanim.tur || 1); }
  function anahtarla(r) { return r.harf + '|' + r.acc + '|' + r.tur; }
  function ileriSecenekler(q) {
    var cand = [], goru = {}; goru[anahtarla(q)] = 1;
    function ekle(h, a, tur) {
      var r = { harf: h, acc: a, tur: tur };
      if (!gecerli(h, a, tur) || goru[anahtarla(r)]) return false;
      var t = D.ton(h, a, tur); if (t.donanim.adet > 7) return false;
      goru[anahtarla(r)] = 1; r.ton = t; cand.push(r); return true;
    }
    /* aynı kök, başka tür */
    var diger = SIRATUR.filter(function (t) { return t !== q.tur; }).sort(function () { return Math.random() - 0.5; });
    for (var i = 0; i < diger.length && cand.length < 1; i++) ekle(q.harf, q.acc, diger[i]);
    /* rölatif (aynı donanım), başka tür */
    var r = q.ton.rolatif, rt = q.ton.minor ? 'maj' : SIRATUR.filter(function (t) { return TUR[t].minor; })[M.rnd(3)];
    ekle(r.harf, r.acc, rt);
    /* komşu donanım, aynı tür */
    var hv = D.havuz([q.tur], 6).sort(function () { return Math.random() - 0.5; }), dq = deger(q.ton);
    hv.some(function (x) { var t = D.ton(x.harf, x.acc, x.tur); return Math.abs(deger(t) - dq) === 1 && ekle(x.harf, x.acc, x.tur); });
    var tum = D.havuz(SIRATUR, 6).sort(function () { return Math.random() - 0.5; });
    for (var j = 0; j < tum.length && cand.length < 3; j++) { var x = tum[j]; if (Math.abs(deger(D.ton(x.harf, x.acc, x.tur)) - dq) <= 2) ekle(x.harf, x.acc, x.tur); }
    var secs = cand.slice(0, 3); secs.push({ harf: q.harf, acc: q.acc, tur: q.tur, ton: q.ton });
    secs.sort(function () { return Math.random() - 0.5; });
    return secs;
  }
  function soruUret(seviye, onceki) {
    for (var deneme = 0; deneme < 400; deneme++) {
      var tur = M.pick(TURLER[seviye]);
      if (onceki && deneme < 150 && tur === onceki.tur && onceki.tur2 === tur) continue;   /* aynı tür üç kez art arda gelmesin */
      var hv = D.havuz([tur], LIM[seviye]), r = M.pick(hv);
      if (onceki && r.harf === onceki.harf && r.acc === onceki.acc) continue;               /* aynı kök art arda gelmesin */
      var t = D.ton(r.harf, r.acc, tur);
      var q = { harf: r.harf, acc: r.acc, tur: tur, ton: t, seviye: seviye, tur2: onceki && onceki.tur === tur ? tur : null, mod: seviye === 2 ? (Math.random() < 0.5 ? 'don' : 'nota') : 'ses' };
      if (seviye < 2) {
        q.sec = TURLER[seviye].map(function (tt) { return { harf: r.harf, acc: r.acc, tur: tt, ton: D.ton(r.harf, r.acc, tt), etiket: TUR[tt].ad }; });
      } else {
        q.sec = ileriSecenekler(q).map(function (s) { s.etiket = s.ton.ad; return s; });
      }
      q.dogru = q.sec.map(function (s) { return s.tur + s.harf + s.acc; }).indexOf(tur + r.harf + r.acc);
      if (q.dogru < 0 || q.sec.length < (seviye === 0 ? 2 : 4)) continue;
      return q;
    }
    return null;
  }

  /* =====================================================  TEST  ===================================================== */
  function test(panel) {
    var ayar = { seviye: M.depo.oku('dizi-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol') };
    var durum = null, porte = null;
    function yonerge(m) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(m); }

    function kurulum() {
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      var enBest = M.depo.oku('dizi-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        '</div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('dizi-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat(); yonerge(ayar.seviye === 2 ? 'Donanıma ya da yazılı diziye bak, diziyi dinle; tonu ve türü seç.' : 'Diziyi dinle; türünü altındaki düğmelerden seç.');
      durum = { n: 0, dogru: 0, sure: 0, soru: null, kilit: false, onceki: null, t0: 0, verilen: null };
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button>' +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin cevabın</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="cevaplar cevaplar--aralik" id="q-cevap" role="group" aria-label="Cevaplar" style="--kol:' + KOLON[ayar.seviye] + '"></div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { sik: true, anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir() });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) dizCal(durum.soru.ton, durum.soru.harf); });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen) dizCal(durum.verilen.ton, durum.verilen.harf); });
      soru();
    }

    function dizCal(t) { var sh = sahne(ayar.anahtar, t, 1, { donan: true }); cal(sh.midi, { aralik: ARALIK_SN, sure: 0.75 }); }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var q = soruUret(ayar.seviye, durum.onceki);
      durum.soru = q; durum.onceki = q; durum.kilit = false; durum.verilen = null; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      var cv = M.$('#q-cevap', panel); cv.dataset.kilit = '0';
      cv.innerHTML = q.sec.map(function (s, i) { return '<button type="button" class="cevap" data-i="' + i + '">' + kacis(s.etiket) + '<kbd>' + (i + 1) + '</kbd></button>'; }).join('');
      M.$$('.cevap', panel).forEach(function (b) { b.addEventListener('click', function () { cevap(+b.dataset.i); }); });
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true;
      M.$('#q-gb', panel).className = 'geri-bildirim';
      M.$('#q-gb', panel).textContent = ayar.seviye === 0 ? 'Duyduğun dizi majör mü, doğal minör mü?' : ayar.seviye === 1 ? 'Duyduğun dizi hangi türde?' : (q.mod === 'don' ? 'Donanıma bak, diziyi dinle: hangi ton ve tür?' : 'Yazılı diziyi oku ve dinle: hangi ton ve tür?');
      var opt = { anahtar: ayar.anahtar, notlar: [], donanim: null, aciklama: 'Porte: dizi gizli' };
      if (q.mod === 'don') opt.donanim = donanimOpt(q.ton);
      if (q.mod === 'nota') {
        var sh = sahne(ayar.anahtar, q.ton, 1, { donan: false, etiket: false });
        opt.notlar = sh.notlar.map(porteNota); opt.aciklama = 'Porte: yazılı dizi';
      }
      porte.guncelle(opt);
      M.$('#q-cap', panel).textContent = q.mod === 'don' ? 'Donanım yazılı, dizi çalıyor' : q.mod === 'nota' ? 'Dizi yazılı ve çalıyor' : 'Dizi çıkıcı çalar';
      dizCal(q.ton);
    }

    function cevap(i) {
      if (!durum || durum.kilit || !durum.soru) return;
      var q = durum.soru, ok = i === q.dogru, s = q.sec[i];
      durum.kilit = true; durum.verilen = s; M.$('#q-cevap', panel).dataset.kilit = '1';
      durum.sure += (performance.now() - durum.t0) / 1000;
      var butonlar = M.$$('.cevap', panel), gb = M.$('#q-gb', panel);
      var sh = sahne(ayar.anahtar, q.ton, 1, { donan: true, renk: function () { return YESIL; } });
      porte.guncelle({ notlar: sh.notlar.map(porteNota), donanim: donanimOpt(q.ton), aciklama: 'Porte: ' + q.ton.ad });
      butonlar[i].classList.add(ok ? 'dogru' : 'yanlis'); butonlar[q.dogru].classList.add('dogru');
      var desen = sh.adimlar.map(adimEt).join(' ');
      if (ok) {
        durum.dogru++;
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + q.ton.ad + ' (' + desen + '; ' + D.donanimMetni(q.ton.donanim) + ').';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 1800);
        M.$('#q-ileri', panel).hidden = false;
      } else {
        gb.className = 'geri-bildirim yanlis';
        gb.textContent = 'Duyulan dizi ' + q.ton.ad + ' idi (' + desen + '); sen ' + s.ton.ad + ' dedin. ' + (q.ton.tur === s.ton.tur ? 'Tür doğru, kök farklı: donanımı yeniden say.' : AYIRT[q.ton.tur]);
        M.$('#q-sen', panel).hidden = false;
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
      }
      M.$('#q-cap', panel).textContent = q.ton.ad + ' · ' + D.donanimMetni(q.ton.donanim);
      M.Ses.sonra(function () { dizCal(q.ton); }, 200);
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
      var eski = M.depo.oku('dizi-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('dizi-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('dizi-tonalite', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Dizileri ve tonları kulağınla ve gözünle ayırıyorsun.' : yildiz >= 1 ? 'İyi gidiyorsun. Armonik ve melodik minörün yükselen seslerini Öğren sekmesinde tekrar dinle.' : 'Öğren sekmesindeki adımlarla tekrar çalış; her dizinin T-Y kalıbına bak.') + '</p>' +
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
    kesfet: 'Kök sesi ve dizi türünü seç; diziyi dinle, T-Y kalıbına ve donanıma bak.',
    ogren: 'Beş adımda majör ve üç minör dizisini, rölatif-paralel ilişkisini ve donanımdan ton bulmayı gör.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
