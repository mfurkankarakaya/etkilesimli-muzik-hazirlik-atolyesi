/* Melodik 09 · Dört Ses — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var P = M.Perde, Y = M.Yedili, E = M.Enstruman, C = M.RENK, O = M.MelodikOrtak, Z = M.Zaman;
  M.modulBaslik(['Yedili akorlar', 'Dört sesi ayrıştırma', 'Keşfet · Öğren · Test']);
  var RENKLER = [C.mavi, C.yesil, C.turuncu, C.kirmizi], ACC = { '-1': '♭', '0': '♮', '1': '♯' };
  function akor(ns, renk) { return [{ akor: ns.map(function (n, i) { return { pos: n.pos, acc: n.acc, renk: renk ? renk(i) : RENKLER[i] }; }), etiket: '' }]; }
  function m(ns) { return ns.map(function (n) { return n.midi; }); }
  /* sesleri sırayla ekleyerek çalar (pesten tize birikir) */
  function biriktir(ns, adim) {
    var o = [], t = 0; ns.forEach(function (n, i) { ns.slice(0, i + 1).forEach(function (x) { o.push({ t: t, midi: x.midi, sure: 1.0 }); }); t += 1.15; });
    Z.cal(o, { sure: t, kare: function (x) { adim(x == null ? -1 : Math.min(ns.length - 1, Math.floor(Math.max(0, x) / 1.15))); } });
  }
  function kesfet(panel) {
    var an = M.depo.oku('anahtar', 'sol'), st = { harf: 0, acc: 0, tur: 'dom7', cev: 0 }, p, kl, ak, ns;
    panel.innerHTML = M.arac('k-anahtar', 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Dört sesi kur ve ayır</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat" id="k-yazi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="hep">▶ Birlikte</button><button type="button" class="dugme-ince" data-c="sira">▶ Pesten tize</button><button type="button" class="dugme-ince" data-c="birik">▶ Biriktirerek</button></span></div></div>' +
      '<div class="ses-dugmeler" id="k-ses" role="group" aria-label="Sesleri tek tek dinle"></div><div id="k-klavye"></div>' +
      '<div class="akor-secim"><div class="akor-satir" ><span class="akor-no">1</span><span class="arac-et">Kök</span>' + P.ADLAR.map(function (a, h) { return '<button type="button" class="aralik-dugme" data-h="' + h + '">' + a + '</button>'; }).join('') + [-1, 0, 1].map(function (a) { return '<button type="button" class="aralik-dugme" data-a="' + a + '">' + ACC[a] + '</button>'; }).join('') + '</div>' +
      '<div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Tür</span>' + Y.SIRA.map(function (t) { return '<button type="button" class="aralik-dugme" data-t="' + t + '">' + Y.TUR[t].ad + '</button>'; }).join('') + '</div>' +
      '<div class="akor-satir"><span class="akor-no">3</span><span class="arac-et">Durum</span>' + Y.CEVRIM.map(function (c) { return '<button type="button" class="aralik-dugme" data-v="' + c.id + '">' + c.ad + ' · ' + c.sayi + '</button>'; }).join('') + '</div></div></div>';
    p = M.Porte.kur(M.$('#k-porte', panel), { anahtar: an, maksYukseklik: function () { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.5) : null; } }); kl = M.Klavye.kur(M.$('#k-klavye', panel), { oktav: 4, oktavDugme: true, tikla: function (x) { E.cal(x); } });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), { baslangic: an, degisti: function (id) { an = id; M.depo.yaz('anahtar', id); ciz(); } }); M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    function ciz(yan) {
      var T = Y.TUR[st.tur], kat = T.harf[3] === 7; if (kat) st.cev = 0;
      if (!Y.kur(st.harf, st.acc, st.tur)) { var al = [0, 1, -1].filter(function (a) { return Y.kur(st.harf, a, st.tur); })[0]; if (al == null) { st.harf = 0; st.acc = 0; if (!Y.kur(0, 0, st.tur)) st.harf = 6; } else st.acc = al; }
      ak = Y.kur(st.harf, st.acc, st.tur); ns = Y.sesler(ak, st.cev, an);
      p.guncelle({ anahtar: an, notlar: akor(ns, function (i) { return yan == null || yan < 0 || i <= yan ? RENKLER[i] : '#D9D5E3'; }), aciklama: ak.ad + ': ' + ns.map(function (n) { return n.ad; }).join(', ') });
      kl.temizle(); ns.forEach(function (n, i) { if (yan == null || yan < 0 || i <= yan) kl.isaretle(n.midi, 'cal'); }); kl.gorunur(ns[0].midi);
      M.$('#k-yazi', panel).innerHTML = '<p><strong>' + ak.ad + '</strong>: ' + ak.notlar.map(function (n) { return n.ad; }).join(' – ') + '. Üst üste ' + T.kisa + ' (B: büyük, K: küçük' + (kat ? ', T: tam' : '') + '). Kökten en üste ' + T.ust + '. Tınısı: ' + T.tini + '.</p>';
      M.$('#k-not', panel).innerHTML = kat ? 'Kök, 3’lü, 5’li ve oktav' : Y.CEVRIM[st.cev].ad + ': basta <strong>' + Y.CEVRIM[st.cev].bas + '</strong> · şifre ' + Y.CEVRIM[st.cev].sayi;
      M.$('#k-ses', panel).innerHTML = ns.map(function (n, i) { return '<button type="button" class="ses-dugme" data-n="' + i + '" style="--ses:' + RENKLER[i] + '"><b>' + n.ad + '</b><small>' + ['en pes', '2. ses', '3. ses', 'en tiz'][i] + ' · ' + n.rol + '</small></button>'; }).join('');
      M.$$('[data-h]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.h === st.harf); }); M.$$('[data-a]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.a === st.acc); b.disabled = !Y.kur(st.harf, +b.dataset.a, st.tur); });
      M.$$('.akor-secim [data-t]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.t === st.tur); }); M.$$('[data-v]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.v === st.cev); b.disabled = kat && +b.dataset.v > 0; });
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled || b.closest('.arac-cubugu')) return; var d = b.dataset;
      if (d.c === 'hep') { ciz(); E.cal(m(ns), { es: true, sure: 2.4 }); } else if (d.c === 'sira') { ciz(); E.cal(m(ns), { aralik: 0.6, sure: 0.9 }); } else if (d.c === 'birik') { var s = -2; biriktir(ns, function (i) { if (i !== s) { s = i; ciz(i); } }); } else if (d.n) E.cal(ns[+d.n].midi, { sure: 1.4 });
      else if (d.h || d.a || d.t || d.v) { if (d.h) st.harf = +d.h; if (d.a) st.acc = +d.a; if (d.t) st.tur = d.t; if (d.v) st.cev = +d.v; ciz(); E.cal(m(ns), { es: true, sure: 2.2 }); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    ciz();
  }
  function ogren(panel) {
    function ornek(l, ilk, birik) { return function (g, t) {
      function yap(x) { return Y.sesler(Y.kur(x.k[0], x.k[1], x.t), x.c || 0, 'sol'); }
      var T = t.tahta(), ns = yap(l[0]), p = t.porte(T.kap, { notlar: akor(ns) }), kl = t.klavye({ tikla: function (x) { E.cal(x); } });
      function ciz(yan) { p.guncelle({ notlar: akor(ns, function (i) { return yan == null || yan < 0 || i <= yan ? RENKLER[i] : '#D9D5E3'; }) }); kl.temizle(); ns.forEach(function (n) { kl.isaretle(n.midi, 'cal'); }); }
      l.forEach(function (x) { T.dugme('▶ ' + x.ad, function () { ns = yap(x); ciz(); T.yaz(x.not); if (birik) { var s = -2; biriktir(ns, function (i) { if (i !== s) { s = i; ciz(i); } }); } else E.cal(m(ns), { es: true, sure: 2.4 }); }, true); });
      T.dugme('▶ Tek tek', function () { E.cal(m(ns), { aralik: 0.6, sure: 0.9 }); }); T.yaz(ilk); ciz();
    }; }
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Üç sese bir ses daha', metin: '<p>Dört sesli yapının en yalın hâli, üç sesli akorun <strong>kökünün oktavda katlanmasıdır</strong>. Köke bir <strong>7’li</strong> eklenirse <strong>yedili akor</strong> doğar ve tını hemen gerilir.</p>', govde: ornek([{ ad: 'Do Majör + oktav', k: [0, 0], t: 'maj8', not: 'Do–Mi–Sol–Do: en üstte kök yineleniyor.' }, { ad: 'Do Dominant 7', k: [0, 0], t: 'dom7', not: 'Do–Mi–Sol–Si♭: üst ses oktavın bir tam ses altında.' }], 'İkisini karşılaştır: en tiz ses değişince ne oluyor?') },
      { baslik: 'Önce dış sesleri yakala', metin: '<p>Dört sesi bir anda arama. Önce <strong>en pesi</strong>, sonra <strong>en tizi</strong> mırıldan; kulak dıştaki sesleri daha kolay ayırır. İç sesler en sona kalır.</p>', govde: function (g, t) {
        var T = t.tahta(), ns, p = t.porte(T.kap, { notlar: [] });
        function yeni() { var r; do { r = M.pick(Y.havuz(['dom7', 'min7', 'maj8'], 1)); ns = Y.sesler(Y.kur(r.harf, r.acc, r.tur), 0, 'sol'); } while (!ns); p.guncelle({ notlar: [] }); T.yaz('Dinle; en pes ve en tiz sesi mırıldan.'); }
        function goster(f) { p.guncelle({ notlar: akor(ns, function (i) { return f(i) ? RENKLER[i] : '#E5E1EC'; }) }); }
        T.dugme('▶ Birlikte', function () { E.cal(m(ns), { es: true, sure: 2.4 }); }); T.dugme('Dış sesler', function () { goster(function (i) { return i === 0 || i === 3; }); E.cal([ns[0].midi, ns[3].midi], { aralik: 0.8, sure: 1 }); T.yaz('Dış sesler: ' + O.oktavAd(ns[0]) + ' ve ' + O.oktavAd(ns[3]) + '.'); }); T.dugme('İç sesler', function () { goster(function () { return true; }); E.cal([ns[1].midi, ns[2].midi], { aralik: 0.8, sure: 1 }); T.yaz('İç sesler: ' + O.oktavAd(ns[1]) + ' ve ' + O.oktavAd(ns[2]) + '.'); }); T.dugme('⟳ Yeni', yeni); yeni();
      } },
      { baslik: 'Üçlüleri üst üste koy', metin: '<p>Yedili akor üç tane <strong>3’lünün</strong> üst üste dizilmesidir. Sesleri bir çizgi–bir çizgi (ya da aralık–aralık) yazarsın: Sol–Si–Re–Fa. Harf atlamak ya da <strong>Fa yerine Mi♯</strong> yazmak akorun adını bozar.</p>', govde: ornek([{ ad: 'Sol Dominant 7', k: [4, 0], t: 'dom7', not: 'Sol–Si–Re–Fa: B3 + K3 + K3.' }, { ad: 'Do Majör 7', k: [0, 0], t: 'maj7', not: 'Do–Mi–Sol–Si: B3 + K3 + B3.' }, { ad: 'La Minör 7', k: [5, 0], t: 'min7', not: 'La–Do–Mi–Sol: K3 + B3 + K3.' }], 'Sesler birikerek çalar; her yeni sesin altındakiyle aralığını duy.', true) },
      { baslik: 'Eksik 5’li olan yedililer', metin: '<p>5’lisi eksik olan iki yedili vardır. <strong>Yarı eksik</strong> yedilide üstteki 7’li küçüktür (K3+K3+B3); <strong>eksik</strong> yedilide 7’li de eksiktir (K3+K3+K3) ve bütün 3’lüler birbirine eşittir.</p>', govde: ornek([{ ad: 'Si Yarı eksik 7', k: [6, 0], t: 'yek7', not: 'Si–Re–Fa–La: Do majörün 7. derecesi.' }, { ad: 'Si Eksik 7', k: [6, 0], t: 'eks7', not: 'Si–Re–Fa–La♭: Do minörün (armonik) 7. derecesi. Si–La♭ eksik 7’lidir, büyük 6’lı değil.' }], 'Tek fark en tiz ses: La mı, La♭ mü?') },
      { baslik: 'Çevrimler: basta kim var?', metin: '<p>Dört sesli akorun üç çevrimi vardır. Bastaki ses <strong>3’lü</strong> ise 6/5, <strong>5’li</strong> ise 4/3, <strong>7’li</strong> ise 2 şifresiyle gösterilir. Akorun adı <strong>değişmez</strong>, yalnız dizilişi değişir.</p>', govde: ornek(Y.CEVRIM.map(function (c) { return { ad: c.sayi, k: [4, 0], t: 'dom7', c: c.id, not: 'Sol Dominant 7, ' + c.ad.toLocaleLowerCase('tr') + ': basta ' + c.bas + ' (' + ['Sol', 'Si', 'Re', 'Fa'][c.id] + ').' }; }), 'Aynı dört ses, dört farklı bas.') }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'dortses', modul: 'dort-ses', anahtar: true, kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: 'Katlı üç sesli, dominant 7 · pes ses verilir' }, { ad: 'Orta', not: 'Majör, minör, dominant 7' }, { ad: 'İleri', not: 'Eksik yedililer · çevrimler' }],
      yonerge: { test: 'Akorun türünü seç ya da dört sesi klavyede bul.' },
      mesaj: ['Harika! Dört sesi tek tek ayırabiliyorsun.', 'İyi gidiyorsun. Önce dış sesleri, sonra iç sesleri aramayı sürdür.', 'Keşfet sekmesinde “Biriktirerek” dinleyip her sesi mırıldan; sonra Temel seviyeye dön.'] });
  } }, { kesfet: 'Akoru kur; dört sesi birlikte, sırayla ve tek tek dinle.', ogren: 'Beş adımda yedili akorları, dış sesleri ve çevrimleri öğren.' });
})(window.MHA);
