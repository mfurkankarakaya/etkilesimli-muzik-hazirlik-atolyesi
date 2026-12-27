/* Ritmik 06 · Noktalı Ritim ve Senkop — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, C = M.RENK;
  M.modulBaslik(['Noktalı değerler', 'Vuruş dışı vurgu', 'Keşfet · Öğren · Test']);
  var ORN = [
    { ad: 'Noktalı dörtlük', r: '4. 8 4. 8', olcu: '4/4', not: 'Uzun–kısa: 1½ vuruş + ½ vuruş.', duz: '4 4 4 4' },
    { ad: 'Noktalı sekizlik', r: '8. 16 8. 16 8. 16 4', olcu: '4/4', not: 'Aynı uzun–kısa, bir vuruşun içinde: ¾ + ¼.', duz: '8 8 8 8 8 8 4' },
    { ad: 'Senkop', r: '8 4 8 8 4 8', olcu: '4/4', not: 'Dörtlük vuruş arasında başlar, sonraki vuruşun üzerinden uzar.', duz: '4 4 4 4' },
    { ad: 'Bağlı senkop', r: '4 4 4 4~|4 4 2', olcu: '4/4', not: 'Uzatma bağı 2. ölçünün kuvvetli zamanını yutar.', duz: '4 4 4 4|4 4 2' }
  ];
  function rr(m) { return m.split('|').map(R.oku); }
  function boya(r, ol) { var s = R.senkoplar(r, ol); return function (k, e) { return s.indexOf(k) >= 0 ? C.mavi : e.n ? C.yesil : null; }; }
  function kesfet(panel) {
    var i = 0, bpm = 66, p;
    panel.innerHTML = M.arac(null, 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Düzünü ve noktalısını karşılaştır</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat"><p>Bir kalıp seç, önce <strong>düz</strong>, sonra <strong>noktalı ya da senkoplu</strong> hâlini dinle. <span style="color:' + C.yesil + '"><b>Yeşil</b></span> noktalı notayı, <span style="color:' + C.mavi + '"><b>mavi</b></span> senkoplu notayı gösterir.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="duz">▶ Düz hâli</button><button type="button" class="dugme-ince" data-c="cal">▶ Çal</button><button type="button" class="dugme-ince" data-c="metro">▶ Metronomla</button></span></div></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="akor-no">1</span><span class="arac-et">Kalıp</span>' + ORN.map(function (o, j) { return '<button type="button" class="aralik-dugme" data-i="' + j + '">' + o.ad + '</button>'; }).join('') + '<button type="button" class="aralik-dugme" data-i="yeni">⟳ Karışık</button></div>' +
      '<div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Tempo</span>' + [54, 66, 84, 104].map(function (b) { return '<button type="button" class="aralik-dugme" data-b="' + b + '">♩ = ' + b + '</button>'; }).join('') + '</div></div></div>';
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    var o = ORN[0]; p = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [], olcu: '4/4', sayim: true });
    function ciz(r) { r = r || rr(o.r); p.guncelle({ olculer: r, olcu: o.olcu, renk: boya(r, R.OLCU[o.olcu]) }); M.$('#k-not', panel).textContent = o.not; M.$$('[data-i]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.i === String(i)); }); M.$$('[data-b]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.b === bpm); }); M.$('[data-c="duz"]', panel).disabled = !o.duz; }
    function cal(m, r) { r = r || rr(o.r); Z.ritimCal(r, { olcu: o.olcu, bpm: bpm, midi: 67, metronom: m, sayim: m ? 1 : 0, porte: p, renk: boya(r, R.OLCU[o.olcu]) }); }
    panel.addEventListener('click', function (e) {
      var d = (e.target.closest('button') || { dataset: {} }).dataset;
      if (d.i === 'yeni') { i = 'yeni'; var y = R.uret({ olcu: '4/4', hucre: 'noktali', say: 2, uzun: 70, sart: function (r) { return R.senkoplar(r, R.OLCU['4/4']).length > 0; } }); o = { r: y.map(R.yaz).join('|'), olcu: '4/4', not: 'Karışık kalıp: mavi notayı kulağınla yakala.' }; ciz(); cal(true); }
      else if (d.i) { i = +d.i; o = ORN[i]; ciz(); cal(true); } else if (d.b) { bpm = +d.b; ciz(); }
      else if (d.c === 'duz') { var r = rr(o.duz); ciz(r); cal(true, r); } else if (d.c) { ciz(); cal(d.c === 'metro'); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    ciz();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function ornek(l, ilk) { return function (g, t) {
      var T = t.tahta(), r0 = rr(l[0].r), p = t.ritim(T.kap, { olculer: r0, olcu: '4/4', sayim: !l[0].h, etiket: l[0].h ? function (k) { return l[0].h[k]; } : null, renk: boya(r0, R.OLCU['4/4']) });
      l.forEach(function (x) { T.dugme(x.ad, function () { var r = rr(x.r), b = boya(r, R.OLCU['4/4']); p.guncelle({ olculer: r, sayim: !x.h, etiket: x.h ? function (k) { return x.h[k]; } : null, renk: b }); T.yaz(x.not); Z.ritimCal(r, { olcu: '4/4', bpm: x.bpm || 60, midi: 67, metronom: true, sayim: 1, porte: p, renk: b }); }, true); }); T.yaz(ilk);
    }; }
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Noktalı dörtlüğü sekizlikle say', metin: '<p>Noktalı dörtlük <strong>üç sekizliktir</strong>. İçinden “bir-ve-iki-ve” diye say: nota “bir”de başlar, “ve” ile “iki”yi içine alır, kısa sekizlik ikinci “ve”de gelir.</p>', govde: ornek([{ ad: 'Sekizlikler', r: '8 8 8 8 8 8 8 8', h: ['1', 've', '2', 've', '3', 've', '4', 've'], not: 'Önce tüm sekizlikleri say.' }, { ad: 'Bağlı', r: '4~ 8 8 4~ 8 8', h: ['1', '2', 've', '3', '4', 've'], not: 'İlk üç sekizlik birleşti (4 + 8 bağlı).' }, { ad: 'Noktalı', r: '4. 8 4. 8', h: ['1', 've', '3', 've'], not: 'Aynı ses, noktalı yazılışla.' }], 'Üçünü sırayla dinle: duyduğun üçüncüde aynı kalır, yazılış kısalır.') },
      { baslik: 'Noktalı sekizlik + on altılık', metin: '<p>Bir vuruşu dörde böl: noktalı sekizlik ilk <strong>üç</strong> parçayı, on altılık <strong>son</strong> parçayı alır. Kısa nota bir sonraki vuruşa <strong>yaslanır</strong>; iki eşit sekizlikle karıştırma.</p>', govde: notlu(ornek([{ ad: 'On altılıklar', r: '16 16 16 16 16 16 16 16 4 4', not: 'Her vuruş dört eşit parça.' }, { ad: 'Noktalı', r: '8. 16 8. 16 4 4', not: 'Üç parça uzun, bir parça kısa.' }, { ad: 'Eşit sekizlik', r: '8 8 8 8 4 4', not: 'Karşılaştır: burada iki ses eşit.' }], 'Noktalı ile eşit sekizliği art arda dinle.'), 'En sık yanlış, kısa notayı erken getirmektir; o zaman ritim yumuşayıp üçlemeye benzer. Kısa nota önceki uzuna değil, <strong>sonraki vuruşa</strong> aittir.') },
      { baslik: 'Senkop nedir?', metin: '<p>Vuruşun <strong>zayıf yerinde</strong> başlayıp bir sonraki vuruşun üzerinden uzayan nota vurguyu yerinden oynatır; buna <strong>senkop</strong> denir. En yaygın kalıp: kısa–<strong>uzun</strong>–kısa.</p>', govde: notlu(ornek([{ ad: 'Senkop', r: '8 4 8 4 4', not: 'Dörtlük “ve”de başlar, 2. vuruşun üzerinden geçer.' }, { ad: 'Senkopsuz', r: '8 8 8 8 4 4', not: 'Her vuruşun başında ses var: senkop yok.' }, { ad: 'Çift senkop', r: '8 4 8 8 4 8', not: 'Aynı kalıp iki kez.' }], 'Mavi nota senkoplu olandır; 2. vuruşta yeni ses duymazsın.'), 'Merdiven inerken bir basamağı atlamak gibidir: ayağın yeri bekler, yer biraz geç gelir. Bu his ancak nabız sürüyorsa doğar; ayağını senkopla birlikte kaydırırsan senkop <strong>kaybolur</strong>.') },
      { baslik: 'Bağla kurulan senkop', metin: '<p>Senkop yalnız “8 4 8” ile olmaz. <strong>Uzatma bağı</strong> zayıf zamandaki notayı sonraki ölçünün kuvvetli zamanına taşırsa orada yeni vuruş duyulmaz.</p>', govde: ornek([{ ad: 'Bağsız', r: '4 4 4 4|4 4 2', not: '2. ölçünün başında yeni ses var.' }, { ad: 'Bağlı', r: '4 4 4 4~|4 4 2', not: '4. vuruştaki nota uzar, kuvvetli zaman sessizce geçer.' }], 'İki örnekte 2. ölçünün başını karşılaştır.') },
      { baslik: 'Oku ve vur', metin: '<p>Ayağın vuruşu, elin ritmi tutsun. Senkopta <strong>elin iki ayak vuruşunun arasına</strong> düşer. Yavaş başla.</p>', govde: notlu(function (g, t) {
        var T = t.tahta(), r = rr('8 4 8 4. 8'), bpm = 60, p = t.ritim(T.kap, { olculer: r, olcu: '4/4', sayim: true, renk: boya(r, R.OLCU['4/4']) }), d = t.blok('<div></div><div class="q-serit"></div>'), v = [], z = null;
        var alan = t.canli(M.VurusAlani.kur(d.firstChild, { etiket: 'Oku ve vur', vur: function (x) { v.push(x); alan.yaz(String(v.length), 'vuruş'); clearTimeout(z); z = setTimeout(function () { var bek = R.baslangiclar(r).map(function (q) { return q.t * 60 / bpm / 24; }), s = R.puanla(bek, v, { birim: 60 / bpm }); d.lastChild.innerHTML = M.VurusSerit(bek, s); alan.yaz('%' + Math.round(s.puan * 100), 'yeniden denemek için vur'); v = []; }, 2200); } }));
        t.canli({ yokEt: function () { clearTimeout(z); } });
        function cal() { v = []; clearTimeout(z); Z.ritimCal(r, { olcu: '4/4', bpm: bpm, tini: 'tahta', sayim: 1, metronom: true, porte: p, renk: boya(r, R.OLCU['4/4']) }); }
        T.dugme('▶ Yavaş', function () { bpm = 60; cal(); }, true); T.dugme('▶ Normal', function () { bpm = 80; cal(); }, true);
        T.dugme('⟳ Yeni kalıp', function () { r = R.uret({ olcu: '4/4', hucre: 'noktali', say: 1, uzun: 75, enAz: 4 }); p.guncelle({ olculer: r, renk: boya(r, R.OLCU['4/4']) }); cal(); }); T.yaz('Dinle, sonra aynı kalıbı okuyarak vur.');
      }, 'Zor geliyorsa önce ritmi bırak, yalnız ayağını yürüt. Sonra senkoplu notayı “ve” diye <strong>söyle</strong>, en son vur. Elin, ağzının bildiği yeri daha kolay bulur.') }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'noktali', modul: 'noktali-senkop', kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: 'Ağır tempo · 1–2 ölçü' }, { ad: 'Orta', not: '2 ölçü · 3/4 dahil' }, { ad: 'İleri', not: 'Daha hızlı · uzun kalıplar' }],
      yonerge: { test: 'Duyduğun yazılışı seç, senkobu bul ya da yazılı ritmi vur.' },
      mesaj: ['Harika! Noktalı ve senkoplu kalıplar artık seni şaşırtmıyor.', 'İyi gidiyorsun. Yanıldığın kalıbı “bir-ve-iki-ve” sayarak tekrar dinle.', 'Öğren sekmesinde noktalı dörtlüğü sekizliklere bölerek başla.'] });
  } }, { kesfet: 'Kalıbın düz ve noktalı hâlini art arda dinle, farkı yakala.', ogren: 'Beş adımda noktayı saymayı, senkobu ve bağı öğren.' });
})(window.MHA);
