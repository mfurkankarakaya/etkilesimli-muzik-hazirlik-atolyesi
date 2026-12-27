/* Modül 06 · Akor ve Üç Ses — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, E = M.Enstruman, A = M.Akor, D = M.Dizi, MOD = M.modul('akor-uc-ses');
  var K = M.kategori(MOD.kat), SIRA = M.kategoriModulleri(MOD.kat), SONRAKI = SIRA[SIRA.indexOf(MOD) + 1];
  M.$('#m-kicker').textContent = K.ad + ' · Modül ' + (MOD.no < 10 ? '0' : '') + MOD.no;
  M.heroRozet(['Üç ses üst üste', '4 tür · 3 çevrim', 'Keşfet · Öğren · Test']);

  function sigdir() { return function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.55) : null; }; }
  var MASAUSTU = function () { return window.innerWidth >= 761 && window.innerHeight >= 521; };
  function arac(anahtarId, enstId) {
    return '<div class="arac-cubugu arac-cubugu--sag">' +
      (anahtarId ? '<div class="arac-grup"><span class="arac-et">Anahtar</span><div id="' + anahtarId + '"></div></div>' : '') +
      '<div class="arac-grup"><span class="arac-et arac-et--gizli">Enstrüman</span><div id="' + enstId + '" class="arac-enst"></div></div></div>';
  }
  /* her çalma kendi oturumunu açıp öncekinin zamanlayıcılarını sildiği için, art arda çalmalar kendi zamanlayıcısıyla yürür */
  var jeton = 0;
  var planda = false;
  function plan(fn, ms) { var j = jeton; return setTimeout(function () { if (j !== jeton) return; planda = true; try { fn(); } finally { planda = false; } }, ms); }
  function iptal() { jeton++; M.Ses.durdur(); }
  function cal(midiler, o) { if (!planda) jeton++; M.Ses.baslat(); return E.cal(midiler, o); }
  function kacis(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function pc(m) { return ((m % 12) + 12) % 12; }

  var TUR = A.TUR, SIRATUR = A.SIRA, CEV = A.CEVRIM;
  var MAV = '#5B5BD6', KOYU = '#2B2F45', YESIL = '#12A58A', KIRMIZI = '#E5566D', TURUNCU = '#D9822B';
  /* yanlış cevapta türün kulakta ayırt edilen yanı */
  var AYIRT = { maj: 'Majörde 3’lü büyük, 5’li tamdır: parlak ve oturmuş.', min: 'Minörde 3’lü küçük, 5’li tamdır: koyu ama oturmuş.', dim: 'Eksikte 3’lü küçük, 5’li dardır: sıkışık duyulur.', aug: 'Artıkta 3’lü büyük, 5’li geniştir: havada kalır.' };
  var ACC_AD = { '-1': '♭', '0': '♮', '1': '♯' };

  /* ---------- akor ↔ porte / klavye ---------- */
  function sigAcc(don, harf) { return don && don.adet && don.harfler.indexOf(harf) >= 0 ? don.tur : 0; }
  /* sv: alttan üste 3 ses. o: { renk(i,n), etiket, don } → porte öğesi (üst üste akor) */
  function akorNesne(sv, o) {
    o = o || {};
    return { akor: sv.map(function (n, i) {
      var sa = o.don ? sigAcc(o.don, n.harf) : 0, gor = n.acc !== sa;
      return { pos: n.pos, acc: gor ? n.acc : 0, bekar: gor && n.acc === 0, renk: o.renk ? o.renk(i, n) : KOYU };
    }), renk: KOYU, etiket: o.etiket === false ? undefined : (o.etiket || sv.map(function (n) { return n.ad; }).join('–')) };
  }
  function midiler(sv) { return sv.map(function (n) { return n.midi; }); }
  /* klavye: akor sesleri; aktif: yanan ses dizini ya da 'hepsi'. Dar klavyede (tek oktav) ses sınıfıyla. */
  function klavyeKur(kl, kap, sv, aktif, sinif) {
    var dar = kap.clientWidth <= 520, mk = function (m, s) { if (dar) kl.isaretlePc(m, s); else kl.isaretle(m, s); };
    kl.temizle();
    if (sv) sv.forEach(function (n, i) { mk(n.midi, aktif === 'hepsi' || aktif === i ? (sinif || 'cal') : 'ref'); });
  }
  function klavyeOktav(kl, sv) { kl.oktavAyarla(Math.floor(sv[0].midi / 12) - 1); }
  /* sesleri tek tek (arpej), isteğe bağlı sonra birlikte çalar */
  function arpej(sv, adimFn, bitis, birlikte) {
    var ar = 0.55, ms = midiler(sv);
    cal(ms, { aralik: ar, sure: 1.0 });
    ms.forEach(function (m, i) { plan(function () { adimFn(i); }, Math.round(i * ar * 1000)); });
    var t = Math.round(ms.length * ar * 1000 + 150);
    if (birlikte) { plan(function () { cal(ms, { es: true, sure: 1.9 }); adimFn('hepsi'); }, t); t += 1900; }
    if (bitis) plan(bitis, t);
  }
  function birlikteCal(sv) { cal(midiler(sv), { es: true, sure: 1.9 }); }

  /* klavyeden basılan sesin yazımı: verilen türlerin hepsi yazılabilen, en az değiştiricili kök */
  function kokPc(turler, pcv, tercih) {
    var en = null;
    for (var h = 0; h < 7; h++) for (var a = -1; a <= 1; a++) {
      if (pc(P.d2m(28 + h, a)) !== pcv) continue;
      var ks = turler.map(function (t) { return A.kur(h, a, t); });
      if (ks.some(function (k) { return !k; })) continue;
      var skor = ks.reduce(function (s, k) { return Math.max(s, k.isaret); }, 0) * 10 + (a < 0 ? 1 : 0) + (tercih && tercih.harf === h && tercih.acc === a ? -100 : 0);
      if (!en || skor < en.skor) en = { harf: h, acc: a, skor: skor };
    }
    return en;
  }
  function yapiMetni(tur, cev) {
    var Y = TUR[tur].yapi, f = function (y) { return y === 4 ? 'B3' : y === 3 ? 'K3' : y === 5 ? 'T4' : y === 6 ? 'A4' : y; };
    var kalan = 12 - Y[0] - Y[1];
    return cev === 0 ? f(Y[0]) + ' + ' + f(Y[1]) : cev === 1 ? f(Y[1]) + ' + ' + f(kalan) : f(kalan) + ' + ' + f(Y[0]);
  }

  /* =====================================================  KEŞFET  ===================================================== */
  function kesfet(panel) {
    var anahtar = M.depo.oku('anahtar', 'sol'), porte, klavye, calma = false;
    var st = { harf: M.depo.oku('akor-harf', 0), acc: M.depo.oku('akor-acc', 0), tur: M.depo.oku('akor-tur', 'maj'), cev: M.depo.oku('akor-cev', 0) };
    if (!A.kur(st.harf, st.acc, st.tur)) { st.harf = 0; st.acc = 0; st.tur = 'maj'; }
    panel.innerHTML =
      arac('k-anahtar', 'k-enst') +
      '<div class="ust-alan"><div class="adim-baslik"><h2>Akoru kur, sesleri incele</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat" id="k-bilgi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta">' +
        '<div id="k-porte" tabindex="0" role="application" aria-label="Porte. Akorun üç sesi üst üste."></div>' +
        '<div class="tahta-bilgi" aria-live="polite"><div class="bilgi-sol"><div class="aralik-ad" id="k-ad"></div></div>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="k-har">▶ Armonik</button><button type="button" class="dugme-ince" id="k-arp">▶ Arpej</button></span></div>' +
      '</div>' +
      '<div class="akor-alt"><div class="akor-yigin" id="k-yigin" aria-label="Akorun yapısı"></div><div id="k-klavye"></div></div>' +
      '<div class="akor-secim">' +
        '<div class="akor-satir" id="k-kok" role="group" aria-label="Kök ses"><span class="akor-no">1</span><span class="arac-et">Kök</span>' +
          P.ADLAR.map(function (a, h) { return '<button type="button" class="aralik-dugme" data-h="' + h + '">' + a + '</button>'; }).join('') +
          [-1, 0, 1].map(function (a) { return '<button type="button" class="aralik-dugme" data-a="' + a + '" aria-label="' + (a < 0 ? 'bemol' : a > 0 ? 'diyez' : 'bekar') + '">' + ACC_AD[a] + '</button>'; }).join('') + '</div>' +
        '<div class="akor-satir" id="k-tur" role="group" aria-label="Akor türü"><span class="akor-no">2</span><span class="arac-et">Tür</span>' +
          SIRATUR.map(function (t) { return '<button type="button" class="aralik-dugme" data-t="' + t + '">' + TUR[t].ad + '</button>'; }).join('') + '</div>' +
        '<div class="akor-satir" id="k-cev" role="group" aria-label="Çevrim"><span class="akor-no">3</span><span class="arac-et">Çevrim</span>' +
          CEV.map(function (c) { return '<button type="button" class="aralik-dugme" data-c="' + c.id + '">' + c.ad + (c.ek ? ' · ' + c.sayi : '') + '</button>'; }).join('') + '</div>' +
      '</div></div>';
    var kapKl = M.$('#k-klavye', panel);

    function akor() { return A.kur(st.harf, st.acc, st.tur); }
    function sv() { return A.sesler(akor(), st.cev, anahtar); }
    function sec(h, a, t, c) {
      if (h != null) st.harf = h; if (a != null) st.acc = a; if (t) st.tur = t; if (c != null) st.cev = c;
      if (!A.kur(st.harf, st.acc, st.tur)) { var al = [0, 1, -1].filter(function (x) { return A.kur(st.harf, x, st.tur); })[0]; if (al == null) { st.harf = 0; st.acc = 0; } else st.acc = al; }
      ['harf', 'acc', 'tur', 'cev'].forEach(function (k) { M.depo.yaz('akor-' + k, st[k]); });
    }
    function bilgi() {
      var ak = akor(), T = TUR[st.tur], s = sv(), bas = s[0], C = CEV[st.cev];
      M.$('#k-ad', panel).textContent = ak.ad + (st.cev ? ' · ' + C.ad : '');
      M.$('#k-bilgi', panel).innerHTML =
        '<p class="dizi-ust"><strong>' + kacis(ak.ad) + '</strong> · ' + C.ad + ' (' + C.sayi + ') · Notalar: <strong>' + kacis(ak.notlar.map(function (n) { return n.ad; }).join(' – ')) + '</strong></p>' +
        '<p class="dizi-alt">Yapı: ' + kacis(T.iki[0]) + ' + ' + kacis(T.iki[1]) + ' (' + T.kisa + ') · Bas sesi: <strong>' + kacis(bas.ad) + '</strong> (' + (st.cev ? C.bas : 'kök') + ') · Tını: ' + T.tini + '</p>';
      var rol = ak.notlar;
      var slab = function (i, ad) { return '<div class="yg' + (bas.rol === rol[i].rol ? ' bas' : '') + '"><span>' + kacis(rol[i].ad) + '</span><small>' + ad + (bas.rol === rol[i].rol ? ' · BAS' : '') + '</small></div>'; };
      M.$('#k-yigin', panel).innerHTML = slab(2, '5’li') + '<div class="yg-ara">↑ ' + kacis(T.iki[1]) + '</div>' + slab(1, '3’lü') + '<div class="yg-ara">↑ ' + kacis(T.iki[0]) + '</div>' + slab(0, 'kök');
      M.$$('#k-kok [data-h]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.h === st.harf); });
      M.$$('#k-kok [data-a]', panel).forEach(function (b) { var a = +b.dataset.a; b.classList.toggle('on', a === st.acc); b.disabled = !A.kur(st.harf, a, st.tur); });
      M.$$('#k-tur [data-t]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.t === st.tur); b.disabled = !A.kur(st.harf, st.acc, b.dataset.t); });
      M.$$('[data-c]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.c === st.cev); });
    }
    function ciz(aktif) {
      var s = sv();
      porte.guncelle({ anahtar: anahtar, notlar: [akorNesne(s, { renk: function (i) { return aktif === 'hepsi' ? MAV : aktif === i ? TURUNCU : (i === 0 ? MAV : KOYU); } })], aciklama: akor().ad + ', ' + CEV[st.cev].ad });
      klavyeKur(klavye, kapKl, s, aktif);
    }
    function yenile(oktav) { iptal(); calma = false; bilgi(); ciz(null); if (oktav) { klavyeOktav(klavye, sv()); ciz(null); } }
    function har() { iptal(); var s = sv(); klavyeOktav(klavye, s); ciz('hepsi'); birlikteCal(s); plan(function () { ciz(null); }, 2000); }
    function arp() { iptal(); var s = sv(); klavyeOktav(klavye, s); arpej(s, function (i) { ciz(i); }, function () { ciz(null); }, true); }
    porte = M.Porte.kur(M.$('#k-porte', panel), { anahtar: anahtar, maksYukseklik: sigdir(), hayaletImlec: false });
    klavye = M.Klavye.kur(kapKl, { oktav: 4, oktavDugme: true, tikla: function (m) {
      var r = kokPc([st.tur], pc(m), { harf: st.harf, acc: st.acc });
      if (r) { sec(r.harf, r.acc); yenile(true); }
      cal(m, { sure: 0.9 });
    } });
    M.$('#k-kok', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.h != null) sec(+b.dataset.h, null); else sec(null, +b.dataset.a); yenile(true); arp(); });
    M.$('#k-tur', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; sec(null, null, b.dataset.t); yenile(true); har(); });
    M.$('#k-cev', panel).addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; sec(null, null, null, +b.dataset.c); yenile(true); arp(); });
    M.$('#k-har', panel).addEventListener('click', har);
    M.$('#k-arp', panel).addEventListener('click', arp);
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), { baslangic: anahtar, degisti: function (id) { anahtar = id; M.depo.yaz('anahtar', id); yenile(true); } });
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    M.$('#k-porte', panel).addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); arp(); } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') iptal(); });
    yenile(true);
  }

  /* =====================================================  ÖĞREN  ===================================================== */
  function ogren(panel) {
    var adim = 0, canli = [], sabitH = 0, AK = 'sol';
    var ADIMLAR = [
      { baslik: 'Üç sesi kur: kök, 3’lü, 5’li', govde: adimKur },
      { baslik: 'Majör ve minör: 3’lü yarım ses oynar', govde: adimTini },
      { baslik: 'Eksik ve artık üç sesler', govde: adimEksikArtik },
      { baslik: 'Çevrimler: bas ses değişir', govde: adimCevrim },
      { baslik: 'Tonalite dereceleri üzerindeki üç sesler', govde: adimDerece }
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
    function alan(g, o) {
      var kutu = document.createElement('div'); kutu.className = 'tahta'; g.appendChild(kutu);
      var kap = document.createElement('div'); kutu.appendChild(kap);
      var bilgi = document.createElement('div'); bilgi.className = 'tahta-bilgi'; kutu.appendChild(bilgi);
      var yaziEl = document.createElement('span'); yaziEl.className = 'tahta-ipucu'; bilgi.appendChild(yaziEl);
      var dugmeler = document.createElement('span'); dugmeler.className = 'bilgi-dugmeler'; bilgi.appendChild(dugmeler);
      var klKap = document.createElement('div'); g.appendChild(klKap);
      var t = { yaz: yaziEl, dugmeler: dugmeler };
      t.porte = M.Porte.kur(kap, { anahtar: AK, notlar: [], maksYukseklik: sigdir(), aciklama: o.aciklama || 'Porte', hayaletImlec: false });
      t.klavye = M.Klavye.kur(klKap, { oktav: 4, oktavDugme: true, tikla: function (m) { (o.klavye || function (x) { cal(x, { sure: 1.0 }); })(m); } });
      canli.push(t.porte); canli.push({ yokEt: function () { t.klavye.yokEt(); } });
      /* sv: gösterilecek sesler (1–3), aktif: yanan, ozel(i,n): renk */
      t.goster = function (sv, aktif, ozel, don, etiket) {
        if (!sv.length) { t.porte.guncelle({ notlar: [] }); t.klavye.temizle(); return; }
        t.porte.guncelle({ notlar: [akorNesne(sv, { don: don, etiket: etiket, renk: function (i, n) { return aktif === i ? TURUNCU : ozel ? ozel(i, n) : KOYU; } })], donanim: don && don.adet ? { tur: don.tur, adet: don.adet } : null });
        klavyeOktav(t.klavye, sv); klavyeKur(t.klavye, klKap, sv, aktif);
        t.sv = sv;
      };
      t.kap = klKap;
      return t;
    }
    function akorSv(h, a, tur, cev) { var ak = A.kur(h, a, tur); return ak ? A.sesler(ak, cev || 0, AK) : null; }
    var kokKey = function (turler, kok) { return function (m) { var r = kokPc(turler, pc(m), kok); cal(m, { sure: 0.8 }); return r; }; };

    /* ADIM 1: kök → 3’lü → 5’li (harf atlayarak sayma; her tıkta bir ses eklenir) */
    function adimKur(g) {
      metin('<p>Üç ses, bir <strong>kök</strong> notanın üstüne <strong>harf atlayarak</strong> (1 – 3 – 5) eklenir: kök, <strong>3’lü</strong>, <strong>5’li</strong>. Bir tuşa bas: kök olur. “Sıradaki ses” ile 3’lü ve 5’liyi sırayla ekle; sayıma bak.</p>');
      var kok = { harf: 0, acc: 0 }, k = 1;
      var t = alan(g, { aciklama: 'Üç sesin kurulması', klavye: function (m) { var r = kokKey(['maj'], kok)(m); if (r) { kok = { harf: r.harf, acc: r.acc }; k = 1; goster(); } } });
      function sayim(n) {
        var out = []; for (var i = 0; i < 5; i++) { var h = (kok.harf + i) % 7, ad = P.ADLAR[h] + (i === 0 ? P.isaret(kok.acc) : ''); out.push(i % 2 === 0 && i / 2 < n ? '<strong>' + ad + ' (' + (i + 1) + ')</strong>' : ad + ' (' + (i + 1) + ')'); }
        return out.join(' – ');
      }
      function goster() {
        var s = akorSv(kok.harf, kok.acc, 'maj', 0), parca = s.slice(0, k);
        t.goster(parca, k - 1, function () { return KOYU; }, null, k === 3 ? undefined : parca.map(function (n) { return n.ad; }).join('–'));
        t.yaz.innerHTML = sayim(k) + (k === 3 ? ' · <strong>' + kacis(A.kur(kok.harf, kok.acc, 'maj').ad) + '</strong>' : '');
        return parca;
      }
      function ekle() { k = k >= 3 ? 1 : k + 1; var p = goster(); if (k === 1) cal(p[0].midi, { sure: 0.9 }); else birlikteCal(p); }
      dugme(t.dugmeler, 'Sıradaki ses ▸', ekle);
      dugme(t.dugmeler, '▶ Dinle', function () { var s = goster(); if (s.length === 1) cal(s[0].midi, { sure: 1 }); else arpej(s, function (i) { t.goster(s, i, null, null, s.map(function (n) { return n.ad; }).join('–')); }, function () { goster(); }, true); });
      goster();
    }

    /* ADIM 2: majör ↔ minör, yalnız 3’lü yarım ses oynar */
    function adimTini(g) {
      metin('<p><strong>Majör</strong> ve <strong>minör</strong> üç ses aynı kökü ve aynı 5’liyi paylaşır; fark <strong>yalnız 3’lüdedir</strong>. Majörde 3’lü bir <strong>yarım ses yüksek</strong> (B3 + K3, parlak), minörde bir <strong>yarım ses alçak</strong> (K3 + B3, durgun). Bir tuşa bas: kök olur; düğmelerle dinle.</p>');
      var kok = { harf: 0, acc: 0 }, tur = 'maj';
      var t = alan(g, { aciklama: 'Majör ve minör', klavye: function (m) { var r = kokKey(['maj', 'min'], kok)(m); if (r) { kok = { harf: r.harf, acc: r.acc }; goster(tur); } } });
      function goster(tr, oz) {
        tur = tr; var s = akorSv(kok.harf, kok.acc, tr, 0), T = TUR[tr];
        t.goster(s, null, oz || function (i) { return i === 1 ? TURUNCU : KOYU; }, null);
        t.yaz.innerHTML = '<strong>' + kacis(A.kur(kok.harf, kok.acc, tr).ad) + '</strong> · ' + kacis(T.iki[0]) + ' + ' + kacis(T.iki[1]) + ' · ' + T.tini + ' · 3’lü: <strong>' + kacis(s[1].ad) + '</strong>';
        return s;
      }
      function oyna(tr) { var s = goster(tr); birlikteCal(s); }
      function indir() {
        var m = goster('maj'); birlikteCal(m);
        plan(function () { var n = goster('min'); t.yaz.innerHTML = '3’lü yarım ses alçaldı: <strong>' + kacis(m[1].ad) + ' → ' + kacis(n[1].ad) + '</strong> · B3 + K3 → K3 + B3'; birlikteCal(n); }, 2100);
      }
      dugme(t.dugmeler, '▶ Majör', function () { oyna('maj'); });
      dugme(t.dugmeler, '▶ Minör', function () { oyna('min'); });
      dugme(t.dugmeler, '3’lüyü indir ▾', indir);
      goster('maj');
    }

    /* ADIM 3: eksik ve artık */
    function adimEksikArtik(g) {
      metin('<p>Majörden hareketle: <strong>eksik</strong> üç seste 3’lü <em>ve</em> 5’li birer yarım ses alçalır (K3 + K3, 5’li <strong>eksik</strong>); <strong>artık</strong> üç seste 5’li bir yarım ses yükselir (B3 + B3, 5’li <strong>artık</strong>). Turuncu notalar, majöre göre <strong>değişen</strong> seslerdir. Tuşla kök seç, düğmelerle dinle.</p>');
      var kok = { harf: 0, acc: 0 }, tur = 'maj';
      var t = alan(g, { aciklama: 'Majör, minör, eksik, artık', klavye: function (m) { var r = kokKey(SIRATUR, kok)(m); if (r) { kok = { harf: r.harf, acc: r.acc }; goster(tur); } } });
      function goster(tr) {
        tur = tr; var s = akorSv(kok.harf, kok.acc, tr, 0), mj = akorSv(kok.harf, kok.acc, 'maj', 0), T = TUR[tr];
        t.goster(s, null, function (i) { return s[i].midi !== mj[i].midi ? TURUNCU : KOYU; }, null);
        t.yaz.innerHTML = '<strong>' + kacis(A.kur(kok.harf, kok.acc, tr).ad) + '</strong> · ' + T.kisa + ' · 5’li: <strong>' + T.bes + '</strong>' + (tr === 'maj' ? '' : ' · değişen: ' + s.filter(function (n, i) { return n.midi !== mj[i].midi; }).map(function (n) { return n.ad; }).join(', '));
        return s;
      }
      var bt = [];
      SIRATUR.forEach(function (tr) { var b = dugme(t.dugmeler, TUR[tr].ad, function () { isaretle(bt, b); birlikteCal(goster(tr)); }); b.classList.toggle('on', tr === 'maj'); bt.push(b); });
      goster('maj');
    }

    /* ADIM 4: çevrimler */
    function adimCevrim(g) {
      metin('<p>Akorun sesleri aynı kalır, <strong>bas ses</strong> değişir. <strong>Kök durum</strong>: bas = kök. <strong>1. çevrim (6’lı akor)</strong>: bas = 3’lü. <strong>2. çevrim (4-6’lık akor)</strong>: bas = 5’li. Aşağıdaki ses (mavi) bas sestir. Bir tuşa bas: kök olur; “Çevir ▸” akoru adım adım çevirir.</p>');
      var kok = { harf: 0, acc: 0 }, tur = 'maj', cev = 0;
      var t = alan(g, { aciklama: 'Çevrimler', klavye: function (m) { var r = kokKey([tur], kok)(m); if (r) { kok = { harf: r.harf, acc: r.acc }; goster(cev); } } });
      function goster(c) {
        cev = c; var ak = A.kur(kok.harf, kok.acc, tur), s = A.sesler(ak, c, AK);
        t.goster(s, null, function (i) { return i === 0 ? MAV : KOYU; }, null);
        t.yaz.innerHTML = '<strong>' + kacis(ak.ad) + ' · ' + CEV[c].ad + ' (' + CEV[c].sayi + ')</strong> · bas: <strong>' + kacis(s[0].ad) + '</strong> (' + (c ? CEV[c].bas : 'kök') + ') · ' + yapiMetni(tur, c);
        return s;
      }
      function oyna(c) { birlikteCal(goster(c)); }
      var bt = [];
      CEV.forEach(function (C, i) { var b = dugme(t.dugmeler, C.kisa, function () { isaretle(bt, b); oyna(i); }); b.classList.toggle('on', i === 0); bt.push(b); });
      dugme(t.dugmeler, 'Çevir ▸', function () { var c = (cev + 1) % 3; isaretle(bt, bt[c]); oyna(c); });
      var bm = dugme(t.dugmeler, 'Minör', function () { tur = tur === 'maj' ? 'min' : 'maj'; bm.textContent = tur === 'maj' ? 'Minör' : 'Majör'; goster(cev); });
      goster(0);
    }

    /* ADIM 5: tonalite dereceleri */
    function adimDerece(g) {
      metin('<p>Bir majör dizinin her basamağı üzerine, <strong>sadece dizideki seslerle</strong> bir üç ses kurulur. <strong>I – IV – V</strong> majör, <strong>ii – iii – vi</strong> minör, <strong>vii°</strong> eksiktir. Bir tuşa bas: ton olur. Dereceleri tek tek ya da hepsini art arda dinle.</p>');
      var kok = { harf: 0, acc: 0 }, d = 0;
      var t = alan(g, { aciklama: 'Derece akorları', klavye: function (m) { var r = kokKey(['maj'], kok)(m); if (r && D.ton(r.harf, r.acc, 'maj')) { kok = { harf: r.harf, acc: r.acc }; goster(d); } } });
      function goster(i, calan) {
        d = i; var ton = D.ton(kok.harf, kok.acc, 'maj'), der = A.dereceler(ton), ak = der[i], s = A.sesler(ak, 0, AK);
        t.goster(s, calan ? 'hepsi' : null, function (j) { return calan ? TURUNCU : KOYU; }, ton.donanim, s.map(function (n) { return n.ad; }).join('–'));
        var tr = A.DERECE_TUR[i];
        t.yaz.innerHTML = '<span class="zincir zincir--dizi">' + A.ROMEN.map(function (r, j) { return '<span class="' + (A.DERECE_TUR[j] === 'min' ? '' : A.DERECE_TUR[j] === 'dim' ? 'u' : 'y') + (j === i ? ' on' : '') + '">' + r + '</span>'; }).join('') + '</span> <strong>' + kacis(ton.ad) + '</strong> · ' + A.ROMEN[i] + ' = <strong>' + kacis(ak.ad) + '</strong>';
        return s;
      }
      var bt = [];
      A.ROMEN.forEach(function (r, i) { var b = dugme(t.dugmeler, r, function () { isaretle(bt, b); birlikteCal(goster(i, true)); plan(function () { if (d === i) goster(i); }, 1900); }); b.classList.toggle('on', i === 0); bt.push(b); });
      function dizi(liste) {
        iptal(); var ton = D.ton(kok.harf, kok.acc, 'maj'), der = A.dereceler(ton);
        liste.forEach(function (i, k) { plan(function () { isaretle(bt, bt[i]); var s = goster(i, true); cal(midiler(s), { es: true, sure: 1.2 }); }, k * 1300); });
        plan(function () { goster(d); }, liste.length * 1300 + 100);
      }
      dugme(t.dugmeler, '▶ I–IV–V–I', function () { dizi([0, 3, 4, 0]); });
      dugme(t.dugmeler, '▶ Hepsi', function () { dizi([0, 1, 2, 3, 4, 5, 6]); });
      goster(0);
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
    { ad: 'Temel', not: 'Majör mü, minör mü? · kök durum' },
    { ad: 'Orta', not: '4 tür: + eksik, artık' },
    { ad: 'İleri', not: 'Tür + çevrim · Rastgele enstrüman' }
  ];
  var SORU = 10, AKS = [1, 2, 3], TURLER = [['maj', 'min'], SIRATUR, SIRATUR];
  function soruUret(seviye, anahtar, onceki) {
    for (var deneme = 0; deneme < 500; deneme++) {
      var tur = M.pick(TURLER[seviye]);
      if (onceki && deneme < 200 && tur === onceki.tur && (onceki.tekrarTur || seviye > 0)) continue;     /* aynı tür üç kez art arda gelmesin */
      var r = M.pick(A.havuz([tur], AKS[seviye], false));
      if (onceki && (r.harf === onceki.harf && r.acc === onceki.acc || (A.kur(r.harf, r.acc, tur).notlar[0].pc + 12) % 12 === (onceki.ak.notlar[0].pc + 12) % 12)) continue;               /* aynı kök art arda gelmesin */
      var cev = seviye === 2 && tur !== 'aug' ? M.rnd(3) : 0;   /* artık 3’lü simetriktir: çevrimleri kulakla ayırt edilmez */
      if (onceki && seviye === 2 && deneme < 200 && cev === onceki.cev && tur === onceki.tur) continue;
      var ak = A.kur(r.harf, r.acc, tur), sv = ak && A.sesler(ak, cev, anahtar);
      if (!sv) continue;
      return { harf: r.harf, acc: r.acc, tur: tur, cev: cev, ak: ak, sv: sv, tekrarTur: !!(onceki && onceki.tur === tur) };
    }
    return null;
  }

  /* =====================================================  TEST  ===================================================== */
  function test(panel) {
    var ayar = { seviye: M.depo.oku('akor-test-seviye', 0), anahtar: M.depo.oku('anahtar', 'sol') };
    var durum = null, porte = null, klavye = null;
    function yonerge(m) { if (typeof kabuk !== 'undefined' && kabuk) kabuk.yonerge(m); }

    function kurulum() {
      yonerge('Seviyeni seç, sonra “Teste başla” düğmesine bas.');
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      var enBest = M.depo.oku('akor-en-iyi-' + ayar.seviye, null);
      panel.innerHTML =
        arac('t-anahtar', 't-enst') +
        '<div class="ust-alan ayar-alan"><div class="adim-baslik"><h2>Test ayarları</h2><span class="adim-sayac">' + SORU + ' soru</span></div>' +
        '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Seviye</span><div class="secici" role="radiogroup" aria-label="Seviye">' +
        SEVIYELER.map(function (s, i) { return '<button type="button" class="cip-dugme" role="radio" data-s="' + i + '" aria-checked="' + (i === ayar.seviye) + '">' + s.ad + ' <small>' + s.not + '</small></button>'; }).join('') + '</div></div>' +
        '</div></div>' +
        '<div class="baslat-seridi"><p><b>' + SORU + ' soru</b> · ' + SEVIYELER[ayar.seviye].ad + ' seviye' + (enBest ? ' · En iyi sonucun: <b>' + enBest + ' / ' + SORU + '</b>' : '') + '</p>' +
        '<button type="button" class="dugme dugme--kat" id="t-basla">Teste başla →</button></div>';
      M.$$('[data-s]', panel).forEach(function (b) {
        b.addEventListener('click', function () { ayar.seviye = +b.dataset.s; M.depo.yaz('akor-test-seviye', ayar.seviye); kurulum(); });
      });
      M.AnahtarSecici.kur(M.$('#t-anahtar', panel), { baslangic: ayar.anahtar, degisti: function (id) { ayar.anahtar = id; M.depo.yaz('anahtar', id); } });
      M.EnstrumanSecici.kur(M.$('#t-enst', panel), { kompakt: true });
      M.$('#t-basla', panel).addEventListener('click', basla);
    }

    function basla() {
      M.Ses.baslat();
      if (ayar.seviye === 2 && E.secim === 'piyano') E.sec('rastgele');     /* İleri: her soruda farklı tını (araç çubuğundan değiştirilebilir) */
      yonerge(ayar.seviye === 2 ? 'Akor birlikte çalar, bas ses verilir; akorun türünü ve çevrimini seç.' : 'Akor birlikte çalar, bas ses (kök) verilir; akorun türünü seç.');
      durum = { n: 0, dogru: 0, sure: 0, ipucu: 0, soru: null, kilit: false, onceki: null, t0: 0, sec: { t: null, c: null }, verilen: null };
      var cvT = SIRATUR.filter(function (t) { return TURLER[ayar.seviye].indexOf(t) >= 0; });
      panel.innerHTML = arac(null, 'q-enst') + '<div class="quiz"><div class="quiz-sol"><div class="ust-alan">' +
        '<div class="test-ust"><span class="adim-sayac" id="q-sayac"></span><div class="ilerleme" aria-hidden="true"><i id="q-bar" style="width:0"></i></div></div>' +
        '<div class="geri-satir"><div class="geri-bildirim" id="q-gb" aria-live="polite"></div>' +
        '<button type="button" class="dugme dugme--kat" id="q-ileri" hidden>Sonraki →</button></div></div>' +
        '<div class="tahta"><div id="q-porte" role="img"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="q-cap"></span>' +
        '<span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="q-dinle">▶ Tekrar çal</button>' +
        '<button type="button" class="dugme-ince" id="q-arp">▶ Arpej ipucu</button>' +
        '<button type="button" class="dugme-ince" id="q-sen" hidden>▶ Senin cevabın</button></span></div></div></div>' +
        '<div class="quiz-sag"><div class="cevaplar cevaplar--aralik cevaplar--cift" id="q-tur" role="group" aria-label="Akor türü" style="--kol:' + cvT.length + '">' +
        cvT.map(function (t, i) { return '<button type="button" class="cevap" data-t="' + t + '">' + TUR[t].ad + '<kbd>' + (i + 1) + '</kbd></button>'; }).join('') + '</div>' +
        (ayar.seviye === 2 ? '<div class="cevaplar cevaplar--aralik cevaplar--cift" id="q-cev" role="group" aria-label="Çevrim" style="--kol:3">' +
          CEV.map(function (c, i) { return '<button type="button" class="cevap" data-c="' + c.id + '">' + c.kisa + (c.sayi ? '<small>' + c.sayi + '</small>' : '') + '<kbd>' + (i + 4) + '</kbd></button>'; }).join('') + '</div>' : '') +
        '<div id="q-klavye"></div></div></div>';
      M.EnstrumanSecici.kur(M.$('#q-enst', panel), { kompakt: true });
      porte = M.Porte.kur(M.$('#q-porte', panel), { anahtar: ayar.anahtar, notlar: [], maksYukseklik: sigdir(), hayaletImlec: false });
      klavye = M.Klavye.kur(M.$('#q-klavye', panel), { oktav: 4, tikla: function (m) { cal(m, { sure: 0.8 }); } });
      M.$('#q-ileri', panel).addEventListener('click', sonraki);
      M.$('#q-dinle', panel).addEventListener('click', function () { if (durum.soru) birlikteCal(durum.kilit ? durum.soru.sv : durum.soru.sv); });
      M.$('#q-arp', panel).addEventListener('click', function () { if (!durum.soru) return; if (!durum.kilit) durum.ipucu++; arpej(durum.soru.sv, function () {}, null, true); });
      M.$('#q-sen', panel).addEventListener('click', function () { if (durum && durum.verilen) arpej(durum.verilen.sv, function () {}, null, true); });
      M.$$('[data-t]', panel).forEach(function (b) { b.addEventListener('click', function () { sec('t', b.dataset.t); }); });
      M.$$('[data-c]', panel).forEach(function (b) { b.addEventListener('click', function () { sec('c', +b.dataset.c); }); });
      soru();
    }

    function sec(tip, deger) {
      if (!durum || durum.kilit || !durum.soru) return;
      durum.sec[tip] = deger;
      M.$$('[data-t]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.t === durum.sec.t); });
      M.$$('[data-c]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.c === durum.sec.c); });
      if (durum.sec.t != null && (ayar.seviye < 2 || durum.sec.c != null)) degerlendir();
    }

    function soru() {
      clearTimeout(durum.otomatik);
      E.yeniSoru();
      var q = soruUret(ayar.seviye, ayar.anahtar, durum.onceki);
      durum.soru = q; durum.onceki = q; durum.kilit = false; durum.verilen = null; durum.sec = { t: null, c: null }; durum.t0 = performance.now();
      M.$('#q-sayac', panel).textContent = 'Soru ' + (durum.n + 1) + ' / ' + SORU;
      M.$('#q-bar', panel).style.width = (durum.n / SORU * 100) + '%';
      M.$('#q-gb', panel).className = 'geri-bildirim';
      M.$('#q-gb', panel).textContent = ayar.seviye === 2 ? 'Bas ses verildi. Akorun türünü ve çevrimini seç.' : 'Bas ses (kök) verildi. Akorun türünü seç.';
      M.$('#q-ileri', panel).hidden = true; M.$('#q-sen', panel).hidden = true;
      M.$$('.cevap', panel).forEach(function (b) { b.className = 'cevap'; });
      M.$$('.cevaplar', panel).forEach(function (c) { c.dataset.kilit = '0'; });
      /* her soruda klavye ve geçici vurgular sıfırlanır; yalnız bas ses sabit görünür */
      var bas = q.sv[0];
      klavye.temizle(); klavyeOktav(klavye, q.sv); klavye.isaretle(bas.midi, 'ref');
      porte.guncelle({ anahtar: ayar.anahtar, notlar: [{ pos: bas.pos, acc: bas.acc, renk: MAV, etiket: bas.ad }], aciklama: 'Porte: verilen bas ses ' + bas.ad });
      M.$('#q-cap', panel).textContent = 'Bas ses: ' + bas.ad + ' (verildi)';
      birlikteCal(q.sv);
    }

    function degerlendir() {
      var q = durum.soru, ok = durum.sec.t === q.tur && (ayar.seviye < 2 || durum.sec.c === q.cev);
      durum.kilit = true; durum.sure += (performance.now() - durum.t0) / 1000;
      M.$$('.cevaplar', panel).forEach(function (c) { c.dataset.kilit = '1'; });
      var gb = M.$('#q-gb', panel), sCev = ayar.seviye === 2 ? durum.sec.c : 0;
      var verAk = A.kur(q.harf, q.acc, durum.sec.t), verSv = verAk && A.sesler(verAk, sCev, ayar.anahtar);
      durum.verilen = verSv && !ok ? { sv: verSv } : null;
      var dogruN = akorNesne(q.sv, { renk: function () { return YESIL; } }), notlar = [dogruN];
      if (!ok && verSv) notlar.push(akorNesne(verSv, { renk: function () { return KIRMIZI; } }));
      porte.guncelle({ notlar: notlar, aciklama: 'Porte: ' + q.ak.ad });
      klavye.temizle(); klavyeOktav(klavye, q.sv);
      var dp = {}; q.sv.forEach(function (n) { dp[pc(n.midi)] = 1; klavye.isaretle(n.midi, 'dogru'); });
      if (!ok && verSv) verSv.forEach(function (n) { if (!dp[pc(n.midi)]) klavye.isaretlePc(n.midi, 'yanlis'); });
      var ad = q.ak.ad + (ayar.seviye === 2 ? ', ' + CEV[q.cev].ad + ' (' + CEV[q.cev].sayi + ')' : '');
      M.$$('[data-t]', panel).forEach(function (b) { b.classList.remove('on'); if (b.dataset.t === q.tur) b.classList.add('dogru'); else if (!ok && b.dataset.t === durum.sec.t) b.classList.add('yanlis'); });
      M.$$('[data-c]', panel).forEach(function (b) { b.classList.remove('on'); if (+b.dataset.c === q.cev) b.classList.add('dogru'); else if (!ok && +b.dataset.c === durum.sec.c) b.classList.add('yanlis'); });
      M.$('#q-cap', panel).textContent = q.ak.notlar.map(function (n) { return n.ad; }).join(' – ') + ' · ' + yapiMetni(q.tur, q.cev);
      if (ok) {
        durum.dogru++;
        gb.className = 'geri-bildirim dogru'; gb.textContent = 'Doğru: ' + ad + ' (' + TUR[q.tur].iki[0] + ' + ' + TUR[q.tur].iki[1] + ').';
        var no = durum.n; durum.otomatik = setTimeout(function () { if (durum && durum.n === no && durum.kilit) sonraki(); }, 2200);
        M.$('#q-ileri', panel).hidden = false;
        arpej(q.sv, function () {}, null, true);
      } else {
        var sAd = (verAk ? verAk.ad : TUR[durum.sec.t].ad) + (ayar.seviye === 2 ? ', ' + CEV[sCev].ad : '');
        gb.className = 'geri-bildirim yanlis';
        gb.textContent = 'Duyulan (yeşil): ' + ad + '. Sen ' + (ayar.seviye === 2 ? TUR[durum.sec.t].ad + ', ' + CEV[sCev].ad : TUR[durum.sec.t].ad) + ' dedin' + (verSv ? ' (kırmızı)' : '') + '. ' + (durum.sec.t === q.tur ? 'Tür doğru; bastaki ses akorun ' + ['kökü', '3’lüsü', '5’lisi'][q.cev] + '.' : AYIRT[q.tur]);
        if (verSv) M.$('#q-sen', panel).hidden = false;
        M.$('#q-ileri', panel).hidden = false; M.$('#q-ileri', panel).focus({ preventScroll: true });
        arpej(q.sv, function () {}, null, true);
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
      var d = durum.dogru, ort = (durum.sure / SORU).toFixed(1), ip = durum.ipucu, yildiz = d >= 9 ? 3 : d >= 7 ? 2 : d >= 5 ? 1 : 0;
      var eski = M.depo.oku('akor-en-iyi-' + ayar.seviye, 0), yeniRekor = d > eski;
      if (yeniRekor) M.depo.yaz('akor-en-iyi-' + ayar.seviye, d);
      M.Istatistik.yaz('akor-uc-ses', d, SORU);
      durum = null;
      if (porte) { porte.yokEt(); porte = null; }
      if (klavye) { klavye.yokEt(); klavye = null; }
      yonerge('Sonucunu gör; tekrar dene ya da sıradaki modüle geç.');
      panel.innerHTML =
        '<div class="sonuc"><p class="adim-sayac">' + SEVIYELER[ayar.seviye].ad + ' seviye · ' + kacis(P.ANAHTAR[ayar.anahtar].ad) + '</p>' +
        '<div class="buyuk">' + d + ' / ' + SORU + '</div>' +
        '<div class="yildizlar" aria-label="' + yildiz + ' yıldız">' + '★'.repeat(yildiz) + '<span style="color:#D9D5E3">' + '★'.repeat(3 - yildiz) + '</span></div>' +
        '<p>Soru başına ortalama ' + ort + ' sn' + (ip ? ' · ' + ip + ' kez “Arpej ipucu”' : '') + '.' + (yeniRekor ? ' Yeni en iyi sonucun!' : (eski ? ' En iyi sonucun: ' + eski + ' / ' + SORU + '.' : '')) + '</p>' +
        '<p style="color:var(--muted)">' + (yildiz === 3 ? 'Harika! Üç sesli akorları kulağınla ayırıyorsun.' : yildiz >= 1 ? 'İyi gidiyorsun. 3’lünün ve 5’linin yarım ses oynamasını Öğren sekmesinde tekrar dinle.' : 'Öğren sekmesindeki adımlarla tekrar çalış; “Arpej ipucu” sesleri ayırır.') + '</p>' +
        '<div class="sonuc-eylem"><button type="button" class="dugme dugme--kat" id="s-tekrar">Tekrar dene</button>' +
        '<button type="button" class="dugme dugme--cizgi" id="s-ogren">Öğren’e dön</button>' +
        (SONRAKI ? '<a class="dugme dugme--cizgi" href="' + SONRAKI.id + '.html">Modül ' + (SONRAKI.no < 10 ? '0' : '') + SONRAKI.no + ' · ' + kacis(SONRAKI.ad) + ' →</a>' : '') + '</div></div>';
      M.$('#s-tekrar', panel).addEventListener('click', kurulum);
      M.$('#s-ogren', panel).addEventListener('click', function () { document.getElementById('t-ogren').click(); });
    }

    document.addEventListener('keydown', function (e) {
      if (!durum || document.getElementById('p-test').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
      var bt = M.$$('[data-t]', panel), bc = M.$$('[data-c]', panel);
      if (!durum.kilit && e.key >= '1' && e.key <= '9') {
        var k = +e.key - 1;
        if (k < bt.length) { e.preventDefault(); bt[k].click(); } else if (bc[k - 3]) { e.preventDefault(); bc[k - 3].click(); }
      } else if (e.key === 'Enter' && durum.kilit && e.target.tagName !== 'BUTTON') { e.preventDefault(); sonraki(); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'test' && durum) { durum = null; if (porte) { porte.yokEt(); porte = null; } if (klavye) { klavye.yokEt(); klavye = null; } kurulum(); } });
    kurulum();
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: test }, {
    kesfet: 'Kökü, akor türünü ve çevrimi seç; armonik ve arpej dinle, aralık yapısına bak.',
    ogren: 'Beş adımda üç sesi kur; majör-minör, eksik-artık, çevrim ve derece akorlarını gör ve dinle.',
    test: 'Seviyeni seç, sonra “Teste başla” düğmesine bas.'
  });
})(window.MHA);
