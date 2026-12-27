/* Ritmik 07 · Bileşik ve Aksak Usuller — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, O = M.RitmikOrtak, C = M.RENK;
  M.modulBaslik(['5/8 · 6/8 · 7/8 · 9/8', '2’li ve 3’lü vuruş', 'Keşfet · Öğren · Test']);
  var IDS = ['6/8', '9/8b', '12/8', '5/8', '5/8t', '7/8', '7/8t', '9/8'];
  function sekizlikler(id) { var l = []; for (var i = 0; i < R.OLCU[id].tik / 12; i++) l.push({ b: 8, n: 0 }); return l; }
  function gruplar(id) { return R.OLCU[id].grup.map(function (g) { return g === 36 ? { b: 4, n: 1 } : { b: 4, n: 0 }; }); }
  function cal(id, bpm, say, porte, sekiz, bic) {
    var ol = R.OLCU[id], e = O.vurguOlaylari(id, say, bpm, sekiz !== false), sn = e.sn, son = -2, sin = [], t = 0;
    (bic === 'grup' ? gruplar(id) : sekizlikler(id)).forEach(function (x) { sin.push(t * sn); t += R.tik(x); });
    Z.cal(e.olaylar, { sure: e.sure, kare: function (z) { if (!porte) return; var k = -1; if (z != null && z >= 0) { var ic = z % (ol.tik * sn); sin.forEach(function (s, i) { if (s <= ic) k = i; }); } if (k !== son) { son = k; porte.guncelle({ renk: function (x) { return x === k ? C.turuncu : null; } }); } } });
  }
  function kesfet(panel) {
    var id = M.depo.oku('aksak-id', '7/8'), bpm = 112, bic = 'sekiz', p; if (IDS.indexOf(id) < 0) id = '7/8';
    panel.innerHTML = '<div class="ust-alan"><div class="adim-baslik"><h2>Vuruşlar eşit mi?</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat" id="k-yazi"></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="sekiz">▶ Sekizliklerle</button><button type="button" class="dugme-ince" data-c="grup">▶ Yalnız vuruşlar</button></span></div></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="akor-no">1</span><span class="arac-et">Bileşik</span>' + IDS.slice(0, 3).map(dg).join('') + '</div><div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Aksak</span>' + IDS.slice(3).map(dg).join('') + '</div>' +
      '<div class="akor-satir"><span class="akor-no">3</span><span class="arac-et">Tempo</span>' + [84, 112, 144].map(function (b, i) { return '<button type="button" class="aralik-dugme" data-b="' + b + '">' + ['Ağır', 'Orta', 'Çabuk'][i] + '</button>'; }).join('') + '</div></div></div>';
    function dg(x) { return '<button type="button" class="aralik-dugme" data-o="' + x + '">' + R.OLCU[x].ad + ' · ' + R.OLCU[x].kisa + '</button>'; }
    p = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [sekizlikler(id)], olcu: id, gruplar: true });
    function ciz() {
      var ol = R.OLCU[id];
      p.guncelle({ olculer: [bic === 'grup' ? gruplar(id) : sekizlikler(id)], olcu: id, renk: null, aciklama: ol.ad + ', gruplama ' + ol.kisa });
      M.$('#k-yazi', panel).innerHTML = '<p>' + (ol.tur === 'bilesik' ? '<strong>Bileşik ölçü:</strong> her vuruş bir noktalı dörtlüktür ve <strong>üç sekizliğe</strong> bölünür; vuruşlar eşittir. ' + ol.ad + ' = ' + ol.grup.length + ' vuruş.' : '<strong>Aksak ölçü:</strong> 2’li ve 3’lü vuruşlar yan yana gelir; vuruşlar <strong>eşit değildir</strong>, uzun olan “aksar”. ' + ol.ad + ' = ' + ol.grup.length + ' vuruş.') + '</p>';
      M.$('#k-not', panel).innerHTML = ol.usul ? 'Bu gruplama <strong>' + ol.usul + '</strong> usulünde kullanılır.' : 'Gruplama: <strong>' + ol.kisa + '</strong>';
      M.$$('[data-o]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.o === id); }); M.$$('[data-b]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.b === bpm); });
    }
    panel.addEventListener('click', function (e) { var d = (e.target.closest('button') || { dataset: {} }).dataset; if (d.o) { id = d.o; M.depo.yaz('aksak-id', id); } else if (d.b) bpm = +d.b; else if (d.c) bic = d.c; else return; ciz(); cal(id, bpm, 4, p, bic === 'sekiz', bic); });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    ciz();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function karsi(l, ilk, bpm) { return function (g, t) { var T = t.tahta(), p = t.ritim(T.kap, { olculer: [sekizlikler(l[0].id)], olcu: l[0].id, gruplar: true }); l.forEach(function (x) { T.dugme('▶ ' + x.ad, function () { p.guncelle({ olculer: [sekizlikler(x.id)], olcu: x.id, renk: null }); T.yaz(x.not); cal(x.id, bpm || 112, 4, p); }, true); }); T.yaz(ilk); }; }
    M.OgrenAkisi.kur(panel, { enst: false, adimlar: [
      { baslik: 'Üçe bölünen vuruş: 6/8', metin: '<p>6/8’lik ölçüde altı sekizlik vardır ama altı vuruş hissedilmez: sekizlikler <strong>üçer üçer</strong> gruplanır, ölçü <strong>iki vuruşludur</strong>. Her vuruş bir noktalı dörtlüktür.</p>', govde: notlu(karsi([{ ad: '6/8', id: '6/8', not: 'BİR-iki-üç İKİ-iki-üç: iki eşit, büyük vuruş.' }, { ad: '3/4', id: '3/4', not: 'Aynı sayıda sekizlik, ama ikişerli üç vuruş.' }], '6/8 ile 3/4’te altışar sekizlik var; gruplama farklı.'), 'Matematikte 6/8 ile 3/4 eşittir, müzikte değildir. İkisi de altı sekizlik sürer ama biri iki büyük adım, öteki üç küçük adım atar.') },
      { baslik: 'Basit, bileşik, aksak', metin: '<p><strong>Basit</strong> ölçüde vuruşlar ikiye, <strong>bileşik</strong> ölçüde üçe bölünür. <strong>Aksak</strong> ölçüde ikisi karışıktır: kısa (2) ve uzun (3) vuruşlar yan yana gelir.</p>', govde: notlu(karsi([{ ad: 'Basit 2/4', id: '2/4', not: '2 + 2: eşit vuruşlar.' }, { ad: 'Bileşik 6/8', id: '6/8', not: '3 + 3: eşit vuruşlar.' }, { ad: 'Aksak 5/8', id: '5/8', not: '2 + 3: ikinci vuruş daha uzun.' }], 'Üçünü dinle; ayağının adımı 5/8’de aksayacak.'), 'Aksak adını aksayan yürüyüşten alır. Bozuk ya da düzensiz değildir: kısa ve uzun adımlar her ölçüde <strong>aynı sırayla</strong> gelir.') },
      { baslik: '5/8 ve 7/8’i grupla', metin: '<p>Uzun vuruşun <strong>yeri</strong> ölçünün karakterini belirler. 7/8’de uzun vuruş başta (3+2+2, Devr-i Hindî) ya da sonda (2+2+3, Devr-i Turan) olabilir.</p>', govde: notlu(karsi([{ ad: '5/8 · 2+3', id: '5/8', not: 'Türk Aksağı: kısa – uzun.' }, { ad: '7/8 · 3+2+2', id: '7/8', not: 'Devr-i Hindî: uzun – kısa – kısa.' }, { ad: '7/8 · 2+2+3', id: '7/8t', not: 'Devr-i Turan: kısa – kısa – uzun.' }], 'Turuncu ayraç 3’lü, mavi ayraç 2’li vuruştur.'), 'Karadeniz horonlarında sık duyduğun hızlı “kısa – kısa – uzun” adım, 7 zamanlı bir ölçünün 2+2+3 gruplamasıdır.') },
      { baslik: 'İki farklı 9/8', metin: '<p>9/8 yazısı iki ayrı ölçüyü gösterebilir. <strong>3+3+3</strong> bileşiktir, üç eşit vuruş vardır. <strong>2+2+2+3</strong> aksaktır, dört vuruşun sonuncusu uzundur. Ayrımı <strong>gruplama</strong> yapar.</p>', govde: notlu(karsi([{ ad: 'Bileşik 3+3+3', id: '9/8b', not: 'Üç eşit vuruş: sallanan bir üçlü.' }, { ad: 'Aksak 2+2+2+3', id: '9/8', not: 'Kısa – kısa – kısa – uzun: Aksak usulü.' }], 'Sayı aynı, yürüyüş farklı.', 126), '2+2+2+3 sana yabancı değil: Roman havalarında çok duyarsın, uzun vuruş sondadır. Zeybekler de 9 zamanlıdır ama uzun vuruş bazılarında başa gelir (3+2+2+2).') },
      { baslik: 'Say ve vur', metin: '<p>Aksak ritmi vururken sekizlikleri tek tek değil, <strong>grupları</strong> say: 2’li için “ta-ka”, 3’lü için “ta-ki-ta”. Vuruşu grup başlarına yerleştir.</p>', govde: function (g, t) {
        var T = t.tahta(), id = '7/8', bpm = 100, r, p = t.ritim(T.kap, { olculer: [], olcu: id, gruplar: true }), d = t.blok('<div></div><div class="q-serit"></div>'), v = [], z = null;
        function hece() { var h = []; R.OLCU[id].grup.forEach(function (x) { h = h.concat(x === 36 ? ['ta', 'ki', 'ta'] : ['ta', 'ka']); }); return h; }
        var alan = t.canli(M.VurusAlani.kur(d.firstChild, { etiket: 'Grup başlarını vur', vur: function (x) { v.push(x); alan.yaz(String(v.length), 'vuruş'); clearTimeout(z); z = setTimeout(function () { var bek = R.baslangiclar(r).map(function (q) { return q.t * 60 / bpm / 24; }), s = R.puanla(bek, v, { birim: 60 / bpm }); d.lastChild.innerHTML = M.VurusSerit(bek, s); alan.yaz('%' + Math.round(s.puan * 100), 'yeniden denemek için vur'); v = []; }, 1800); } }));
        t.canli({ yokEt: function () { clearTimeout(z); } });
        function sec(x) { id = x; r = [gruplar(id), gruplar(id)]; p.guncelle({ olculer: [sekizlikler(id)], olcu: id, etiket: function (k) { return hece()[k]; }, renk: null }); T.yaz(R.OLCU[id].kisa + ': iki ölçü boyunca grup başlarını vur (' + r[0].length * 2 + ' vuruş).'); }
        ['5/8', '7/8', '7/8t', '9/8'].forEach(function (x) { T.dugme('▶ ' + R.OLCU[x].kisa, function () { sec(x); v = []; clearTimeout(z); cal(x, bpm, 3, p); }, true); }); sec(id);
      } }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'aksak', modul: 'bilesik-aksak', enst: false, kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: '5/8 · 6/8 · 7/8' }, { ad: 'Orta', not: '9/8 ve iki 7/8 türü' }, { ad: 'İleri', not: 'Tüm gruplamalar · daha hızlı' }],
      yonerge: { test: 'Vurguları dinle; 2’li ve 3’lü vuruşları ayır.' },
      mesaj: ['Harika! Aksak ölçülerde ayağın hiç takılmıyor.', 'İyi gidiyorsun. Karıştırdığın usulde uzun vuruşun yerini bul: başta mı, sonda mı?', 'Keşfet sekmesinde “Yalnız vuruşlar”ı dinleyip kısa ve uzunları say.'] });
  } }, { kesfet: 'Bir usul seç; kısa (2) ve uzun (3) vuruşların sırasını duy.', ogren: 'Beş adımda bileşik ve aksak ölçüleri gruplayarak öğren.' });
})(window.MHA);
