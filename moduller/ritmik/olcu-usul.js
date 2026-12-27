/* Ritmik 02 · Ölçü ve Usul Algısı — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, O = M.RitmikOrtak;
  M.modulBaslik(['2/4 · 3/4 · 4/4', 'Ölçü çizgisi yerleştirme', 'Keşfet · Öğren · Test']);
  var IDS = ['2/4', '3/4', '4/4'], KIS = { 3: 'kuvvetli', 2: 'yarı kuv.', 1: 'zayıf' };
  function dortluk(id) { return R.OLCU[id].grup.map(function () { return { b: 4, n: 0 }; }); }
  function cal(id, say, bpm, bic, porte) {
    var e = bic === 'eslik' ? O.eslik(id, say, bpm) : O.vurguOlaylari(id, say, bpm), n = R.OLCU[id].grup.length, per = 60 / bpm, son = -2;
    Z.cal(e.olaylar, { sure: e.sure, kare: function (t) { if (!porte) return; var k = t == null || t < 0 ? -1 : Math.floor(t / per) % (n * 2); if (k !== son) { son = k; porte.guncelle({ renk: function (x) { return x === k ? M.RENK.turuncu : null; } }); } } });
  }
  function kesfet(panel) {
    var id = M.depo.oku('olcu-id', '3/4'), bpm = 96, bic = 'vurgu', porte;
    panel.innerHTML = M.arac(null, 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Kuvvetli zamanı duy</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat" id="k-yazi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-darp"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="vurgu">▶ Vurmalı</button><button type="button" class="dugme-ince" data-c="eslik">▶ Çalgıyla</button></span></div></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="akor-no">1</span><span class="arac-et">Ölçü</span>' + IDS.map(function (x) { return '<button type="button" class="aralik-dugme" data-o="' + x + '">' + x + ' · ' + O.DARP[x][0] + '</button>'; }).join('') + '</div>' +
      '<div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Tempo</span>' + [72, 96, 126].map(function (b, i) { return '<button type="button" class="aralik-dugme" data-b="' + b + '">' + ['Ağır', 'Orta', 'Çabuk'][i] + '</button>'; }).join('') + '</div></div></div>';
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    porte = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [dortluk(id), dortluk(id)], olcu: id });
    function yaz() {
      var ol = R.OLCU[id], D = O.DARP[id];
      porte.guncelle({ olculer: [dortluk(id), dortluk(id)], olcu: id, renk: null, etiket: function (k) { return KIS[ol.vurgu[k % ol.grup.length]]; }, aciklama: id + ' ölçüsü, iki ölçü dörtlük' });
      M.$('#k-yazi', panel).innerHTML = '<p>Üstteki sayı bir ölçüde <strong>kaç vuruş</strong>, alttaki 4 <strong>birim notanın dörtlük</strong> olduğunu söyler. ' + id + '’lük ölçüde kuvvetli zaman ' + ol.ust + ' vuruşta bir gelir' + (id === '4/4' ? '; 3. vuruş yarı kuvvetlidir' : '') + '.</p>';
      M.$('#k-darp', panel).innerHTML = 'Türk müziğinde karşılığı: <strong>' + D[0] + '</strong> usulü · ' + D[1];
      M.$$('[data-o]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.o === id); }); M.$$('[data-b]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.b === bpm); });
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.o) { id = b.dataset.o; M.depo.yaz('olcu-id', id); } else if (b.dataset.b) bpm = +b.dataset.b; else if (b.dataset.c) bic = b.dataset.c; else return;
      yaz(); cal(id, 4, bpm, bic, porte);
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    yaz();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Kuvvetli ve zayıf zaman', metin: '<p>Vuruşların hepsi aynı güçte değildir. Düzenli aralıkla gelen <strong>kuvvetli zaman</strong>, vuruşları gruplara ayırır; bu gruplara <strong>ölçü</strong> denir.</p>', govde: notlu(function (g, t) {
        var T = t.tahta(), p = t.ritim(T.kap, { olculer: [dortluk('2/4'), dortluk('2/4')], olcu: '2/4' });
        T.dugme('▶ Vurgusuz', function () { var o = []; for (var i = 0; i < 8; i++) o.push({ t: i * .6, tini: 'klik' }); Z.cal(o); T.yaz('Hepsi aynı: gruplar belli değil.'); }, true);
        T.dugme('▶ 2’li vurgu', function () { p.guncelle({ olculer: [dortluk('2/4'), dortluk('2/4')], olcu: '2/4' }); T.yaz('Kuvvetli – zayıf: ikişer ikişer.'); cal('2/4', 4, 100, 'vurgu', p); }, true);
        T.dugme('▶ 3’lü vurgu', function () { p.guncelle({ olculer: [dortluk('3/4'), dortluk('3/4')], olcu: '3/4' }); T.yaz('Kuvvetli – zayıf – zayıf: üçer üçer.'); cal('3/4', 4, 100, 'vurgu', p); }, true); T.yaz('Üçünü sırayla dinle.');
      }, 'Yürürken de bunu yaparsın: “sol, sağ” derken bir ayağın daha ağır basar. Kuvvetli zaman bir nota değil bir <strong>yerdir</strong>; orada sus bile olsa ölçünün başı odur.') },
      { baslik: 'Ölçü sayısı ne anlatır?', metin: '<p><strong>Üstteki sayı</strong> bir ölçüde kaç birim olduğunu, <strong>alttaki sayı</strong> birimin hangi nota olduğunu gösterir: 4 = dörtlük, 8 = sekizlik. Ölçüler dikey <strong>ölçü çizgisiyle</strong> ayrılır.</p>', govde: notlu(function (g, t) {
        var T = t.tahta(), p = t.ritim(T.kap, { olculer: [], olcu: '3/4', sayim: true });
        IDS.forEach(function (id) { T.dugme(id, function () { var r = { '2/4': ['4 8 8', '2'], '3/4': ['4 4 8 8', '2 4'], '4/4': ['4 4 8 8 4', '2 4 4'] }[id].map(R.oku); p.guncelle({ olculer: r, olcu: id, renk: null }); T.yaz('Her ölçünün toplamı ' + R.OLCU[id].ust + ' dörtlük.'); Z.ritimCal(r, { olcu: id, bpm: 92, midi: 67, metronom: true, porte: p }); }, true); });
        p.guncelle({ olculer: ['4 4 8 8', '2 4'].map(R.oku) }); T.yaz('Bir ölçü seç; içindeki değerleri topla.');
      }, '<strong>Bu bir kesir değildir.</strong> 3/4’lük ölçü 4/4’ün eksiği sayılmaz, kendi başına tamdır. 2/4 de sadeleşip 1/2 olmaz.') },
      { baslik: '2/4 ile 4/4’ü ayır', metin: '<p>4/4’lük ölçüde <strong>3. vuruş yarı kuvvetlidir</strong>: birincisi kadar güçlü değil, ama ikinci ve dördüncüden belirgindir. 2/4’te ise her iki vuruşta bir <strong>aynı güçte</strong> kuvvetli zaman gelir.</p>', govde: function (g, t) {
        var T = t.tahta(), p = t.ritim(T.kap, { olculer: [dortluk('4/4'), dortluk('4/4')], olcu: '4/4', etiket: function (k) { return KIS[R.OLCU['4/4'].vurgu[k % 4]]; } });
        ['2/4', '4/4'].forEach(function (id) { T.dugme('▶ ' + id, function () { var v = R.OLCU[id].vurgu; p.guncelle({ olculer: [dortluk(id), dortluk(id)], olcu: id, etiket: function (k) { return KIS[v[k % v.length]]; } }); T.yaz(id === '2/4' ? 'DÜM tık DÜM tık: güçlü vuruşlar eşit.' : 'DÜM tık TEK tık: üçüncü vuruş daha hafif.'); cal(id, id === '2/4' ? 4 : 2, 96, 'vurgu', p); }, true); }); T.yaz('Art arda dinle, 3. vuruşu karşılaştır.');
      } },
      { baslik: 'Usul: Türk müziğinde ölçü', metin: '<p>Türk müziğinde ölçü kalıplarına <strong>usul</strong> denir. Usul ellerle dize vurulur: <strong>düm</strong> kuvvetli vuruştur, sağ elle; <strong>tek</strong> daha hafiftir, sol elle. Bu vuruşların her birine <strong>darp</strong> denir.</p>', govde: notlu(function (g, t) {
        var T = t.tahta(), p = t.ritim(T.kap, { olculer: [R.oku('2 4 4')], olcu: '4/4' });
        var K = { '2/4': ['4 4', ['düm', 'tek'], ['dum', 'tek']], '3/4': ['4 4 4', ['düm', 'tek', 'tek'], ['dum', 'tek', 'tek']], '4/4': ['2 4 4', ['düm', 'te', 'ke'], ['dum', 'tek', 'tek']] };
        function goster(id, ses) { var k = K[id], r = R.oku(k[0]); p.guncelle({ olculer: [r, r], olcu: id, etiket: function (x) { return k[1][x % r.length]; }, renk: null }); T.yaz('<strong>' + O.DARP[id][0] + '</strong>: ' + id + ', ' + O.DARP[id][1] + '.');
          if (ses) { var o = [], sn = 60 / 88 / R.TIK; for (var i = 0; i < 4; i++) { var tk = 0; r.forEach(function (e, j) { o.push({ t: (i * R.OLCU[id].tik + tk) * sn, tini: k[2][j], v: j ? .8 : 1 }); tk += R.tik(e); }); } Z.cal(o, { sure: 4 * R.OLCU[id].tik * sn }); } }
        IDS.forEach(function (id) { T.dugme('▶ ' + O.DARP[id][0], function () { goster(id, true); }, true); }); goster('4/4', false);
      }, 'Usulü yalnızca vuruş sayısı belirlemez; düm ve teklerin <strong>geliş sırası</strong> da önemlidir. “Düm – tek – tek” yerine “düm – düm – tek” vurursan sayı yine üçtür ama yürüyüş değişir. Okurken değil vururken öğrenilir: söyleyerek dizine vur.') },
      { baslik: 'Ölçü çizgisini kendin koy', metin: '<p>Çizgisi olmayan bir ritimde baştan başlayıp değerleri topla; toplam ölçü sayısına ulaşınca <strong>çizgiyi çek</strong> ve yeniden saymaya başla.</p>', govde: notlu(function (g, t) {
        var T = t.tahta(), r, id, sec = {}, p = t.ritim(T.kap, { olculer: [[]], olcu: '3/4', cizgisiz: true, tikla: function (b) { if (!b.ara) return; if (sec[b.ara]) delete sec[b.ara]; else sec[b.ara] = M.RENK.mavi; p.guncelle({ ayraclar: sec }); } });
        function yeni() { id = M.pick(IDS); r = R.uret({ olcu: id, hucre: 'temel', say: 3, uzun: 45 }); sec = {}; p.guncelle({ olculer: [[].concat.apply([], r)], olcu: id, ayraclar: sec }); T.yaz(id + '’lük ölçü: 2 çizgi koy. İki notanın arasına dokun.'); }
        T.dugme('Denetle', function () { var d = O.olcuSinirlari(r), n = 0, c = {}; Object.keys(sec).forEach(function (k) { var ok = d.indexOf(+k) >= 0; if (ok) n++; c[k] = ok ? M.RENK.yesil : M.RENK.kirmizi; }); p.guncelle({ ayraclar: c }); T.yaz(n === d.length && Object.keys(sec).length === d.length ? 'Tamam! Her ölçü ' + R.OLCU[id].ust + ' dörtlük.' : 'Yeşil çizgiler doğru, kırmızılar yanlış yerde. Baştan toplayarak yeniden dene.'); });
        T.dugme('Göster', function () { var c = {}; O.olcuSinirlari(r).forEach(function (k) { c[k] = M.RENK.yesil; }); p.guncelle({ ayraclar: c }); }); T.dugme('⟳ Yeni', yeni); yeni();
      }, 'Çizgi, notaların sayısına göre değil <strong>sürelerinin toplamına</strong> göre çekilir. Bu yüzden bir ölçüde iki, ötekinde altı nota olabilir.') }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'olcu', modul: 'olcu-usul', kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: 'Vurmalı vurgu · yalın değerler' }, { ad: 'Orta', not: 'Çalgı eşliği · on altılık ve sus' }, { ad: 'İleri', not: 'Yalnız çalgı · noktalı değerler' }],
      yonerge: { test: 'Kuvvetli zamanı bul; bazı sorularda ölçü çizgisini sen koyarsın.' },
      mesaj: ['Harika! Ölçüyü hem duyuyor hem yazıda görüyorsun.', 'İyi gidiyorsun. Karıştırdığın ölçülerde “kuvvetli zaman kaçta bir geliyor?” diye say.', 'Keşfet sekmesinde üç ölçüyü art arda dinleyip ayağınla kuvvetli zamana vur.'] });
  } }, { kesfet: 'Bir ölçü seç, kuvvetli zamanın kaç vuruşta bir geldiğini dinle.', ogren: 'Beş adımda vurguyu, ölçü sayısını, usulü ve ölçü çizgisini öğren.' });
})(window.MHA);
