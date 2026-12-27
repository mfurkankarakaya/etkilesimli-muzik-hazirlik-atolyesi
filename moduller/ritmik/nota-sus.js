/* Ritmik 03 · Nota ve Sus Değerleri — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, simge = M.RitimPorte.simge;
  M.modulBaslik(['Nota ve sus', 'Noktalı değerler', 'Keşfet · Öğren · Test']);
  /* bir değeri, altında dörtlük nabızla çalar */
  function degerCal(liste, bpm, adim) {
    var sn = 60 / bpm / R.TIK, o = [], t = 0, bas = [];
    liste.forEach(function (e) { if (!e.s) o.push({ t: t * sn, midi: 67, sure: R.tik(e) * sn * .92 }); bas.push(t * sn); t += R.tik(e); });
    for (var i = 0; i * 24 < t; i++) o.push({ t: i * 24 * sn, tini: i ? 'klik' : 'klikG', v: .55 });
    Z.cal(o, { sure: t * sn, kare: adim && function (x) { var k = -1; if (x != null) bas.forEach(function (b, j) { if (b <= x) k = j; }); adim(k); } });
  }
  function kesfet(panel) {
    var sus = false;
    panel.innerHTML = M.arac(null, 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Değer ağacı</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat"><p>Her satır aynı süreyi doldurur: <strong>bir birlik = 2 ikilik = 4 dörtlük = 8 sekizlik = 16 on altılık</strong>. Bir satıra dokun, dört vuruşluk nabzın üzerinde duy.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div class="agac" id="k-agac"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not">Nabız: 4 dörtlük (♩ = 72)</span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" id="k-nota">Notalar</button><button type="button" class="dugme-ince" id="k-sus">Suslar</button></span></div></div>' +
      '<div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-topla"></span></div></div><div id="k-palet"></div></div>';
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    function agac() {
      M.$('#k-agac', panel).innerHTML = R.SIRA.map(function (b) { var D = R.DEGER[b], h = ''; for (var i = 0; i < b; i++) h += '<button type="button" tabindex="' + (i ? -1 : 0) + '" aria-label="' + D.ad + (sus ? ' sus' : '') + '">' + simge({ b: b, n: 0, s: sus }) + '</button>';
        return '<div class="agac-satir"><div class="agac-ad"><b>' + D.ad + (sus ? ' sus' : '') + '</b> <small>' + D.diger + ' · ' + M.RitimYazici.kalanAd(D.tik) + '</small></div><div class="agac-bar" data-b="' + b + '">' + h + '</div></div>'; }).join('');
      M.$('#k-nota', panel).classList.toggle('on', !sus); M.$('#k-sus', panel).classList.toggle('on', sus);
    }
    M.$('#k-agac', panel).addEventListener('click', function (e) {
      var s = e.target.closest('.agac-satir'); if (!s) return; var bar = M.$('.agac-bar', s), b = +bar.dataset.b, l = [], bs = M.$$('button', bar); for (var i = 0; i < b; i++) l.push({ b: b, n: 0, s: sus });
      M.$('#k-not', panel).textContent = sus ? R.DEGER[b].ad + ' sus: ses yok, ama süre sayılır.' : b + ' × ' + R.DEGER[b].ad.toLocaleLowerCase('tr') + ' = 4 dörtlük';
      degerCal(l, 72, function (k) { bs.forEach(function (x, j) { x.classList.toggle('yan', j === k); }); });
    });
    M.$('#k-nota', panel).addEventListener('click', function () { sus = false; agac(); }); M.$('#k-sus', panel).addEventListener('click', function () { sus = true; agac(); });
    var p = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [], olcu: '4/4', sayim: true, bitis: false }), top = M.$('#k-topla', panel);
    var y = M.RitimYazici.kur(M.$('#k-palet', panel), { olcu: '4/4', say: 2, degerler: ['1', '2.', '2', '4.', '4', '8.', '8', '16', 'r2', 'r4', 'r8', 'r16'], degisti: function (o, tam) {
      p.guncelle({ olculer: o, bitis: tam, renk: null }); top.textContent = o.length ? 'Yazdığın: ' + o.map(function (x) { return M.RitimYazici.kalanAd(R.toplam(x)); }).join(' | ') : 'Paletten değer seçerek iki ölçü 4/4 kur.'; cb.disabled = !o.length; } });
    var cb = document.createElement('button'); cb.type = 'button'; cb.className = 'dugme dugme--kat'; cb.textContent = '▶ Ritmini çal'; cb.disabled = true; M.$('#k-palet .palet-eylem', panel).appendChild(cb);
    cb.addEventListener('click', function () { Z.ritimCal(y.olculer, { olcu: '4/4', bpm: 80, midi: 67, metronom: true, porte: p }); }); top.textContent = 'Paletten değer seçerek iki ölçü 4/4 kur.';
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    agac();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function ornek(t, liste, ilk) {
      var T = t.tahta(), p = t.ritim(T.kap, { olculer: [R.oku(liste[0].r)], olcu: liste[0].olcu || '4/4', sayim: true });
      liste.forEach(function (x) { T.dugme(x.ad, function () { var r = x.r.split('|').map(R.oku); p.guncelle({ olculer: r, olcu: x.olcu || '4/4', renk: null }); T.yaz(x.not); Z.ritimCal(r, { olcu: x.olcu || '4/4', bpm: x.bpm || 76, midi: 67, metronom: true, porte: p }); }, true); });
      T.yaz(ilk); return T;
    }
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Her değer bir öncekinin yarısı', metin: '<p>Birlikten başlayıp her adımda ikiye böl: <strong>birlik → ikilik → dörtlük → sekizlik → on altılık</strong>. Adındaki sayı, bir birliğe kaç tane sığdığını söyler.</p>', govde: notlu(function (g, t) {
        ornek(t, [{ ad: 'Birlik', r: '1', not: 'Bir birlik 4 dörtlük sürer.' }, { ad: 'İkilik', r: '2 2', not: 'İki ikilik.' }, { ad: 'Dörtlük', r: '4 4 4 4', not: 'Dört dörtlük: her vuruşa bir nota.' }, { ad: 'Sekizlik', r: '8 8 8 8 8 8 8 8', not: 'Her vuruşa iki sekizlik.' }, { ad: 'On altılık', r: '16 16 16 16 16 16 16 16 16 16 16 16 16 16 16 16', bpm: 66, not: 'Her vuruşa dört on altılık.' }], 'Sırayla dinle; alttaki sayılar vuruşlardır.');
      }, '<strong>Dörtlük kaç saniye sürer?</strong> Tek cevabı yok, tempoya bağlı: ♩ = 60’ta bir, ♩ = 120’de yarım saniye. Değişmeyen şey oranlardır; ikilik her tempoda dörtlüğün iki katıdır.') },
      { baslik: 'Simgeyi oku', metin: '<p>Birlik ve ikiliğin içi <strong>boştur</strong>; ikilikte sap vardır. Dörtlük doludur. Sekizlikte <strong>bir</strong>, on altılıkta <strong>iki</strong> bayrak bulunur; yan yana gelince bayrakların yerini <strong>kiriş</strong> alır.</p>', govde: notlu(function (g, t) {
        ornek(t, [{ ad: 'Bayraklı', r: '4 8 r8 r4 8 r8', not: 'Tek başına sekizlik: bir bayrak.' }, { ad: 'Kirişli', r: '8 8 16 16 16 16 8 16 16 4', not: 'Aynı vuruştaki notalar kirişle bağlanır.' }], 'Aynı değerin iki yazılışı: bayraklı ve kirişli.');
      }, 'Bayrak çoğaldıkça nota uzamaz, <strong>kısalır</strong>. Kiriş ise süreyi hiç değiştirmez; yalnızca aynı vuruşa ait notaları bir arada gösterir.') },
      { baslik: 'Suslar da sayılır', metin: '<p>Her nota değerinin bir <strong>susu</strong> vardır. Sus boyunca ses çıkmaz ama <strong>vuruş sürer</strong>. Birlik sus çizginin altına asılır, ikilik sus çizginin üstüne oturur.</p>', govde: notlu(function (g, t) {
        ornek(t, [{ ad: 'Dörtlük sus', r: '4 r4 4 r4', not: '2. ve 4. vuruş sessiz.' }, { ad: 'Sekizlik sus', r: '4 r8 8 4 r8 8', not: 'Vuruşun başı sessiz, ses ikinci yarıda.' }, { ad: 'İkilik sus', r: '2 r2', not: 'İki vuruş ses, iki vuruş sessizlik.' }, { ad: 'Birlik sus', r: '4 4 2|r1', not: 'İkinci ölçü tümüyle sessiz.' }], 'Sus gelince içinden saymayı bırakma.');
      }, 'Sus “hiçbir şey yok” demek değildir, ölçüde yer kaplar. Müzik dururken de sayman bu yüzden gerekir; saymayan, sonraki notaya erken girer.') },
      { baslik: 'Nokta süreyi yarısı kadar uzatır', metin: '<p>Notanın yanındaki <strong>nokta</strong>, değerin yarısını ekler: noktalı ikilik 2 + 1 = 3 dörtlük; noktalı dörtlük 1 + ½ = 1½ dörtlük, yani <strong>üç sekizlik</strong>.</p>', govde: notlu(function (g, t) {
        ornek(t, [{ ad: 'Noktalı ikilik', r: '2. 4', not: '3 vuruş + 1 vuruş.' }, { ad: 'Noktalı dörtlük', r: '4. 8 4 4', not: '1½ vuruş + ½ vuruş = 2 vuruş.' }, { ad: 'Noktalı sekizlik', r: '8. 16 8. 16 4 4', bpm: 66, not: '¾ vuruş + ¼ vuruş = 1 vuruş.' }], 'Noktalı notayı tamamlayan küçük değere dikkat et.');
      }, 'Nokta her notaya aynı süreyi eklemez. İkiliğe bir dörtlük, dörtlüğe bir sekizlik ekler; çünkü eklediği şey notanın <strong>kendi</strong> yarısıdır.') },
      { baslik: 'Ölçüyü tamamla', metin: '<p>Eksik ölçüde önce <strong>var olanı topla</strong>, sonra ölçü sayısından çıkar. Kalan süreye denk gelen değeri seç. Burada puan yok; istediğin kadar dene.</p>', govde: function (g, t) {
        var T = t.tahta(), p = t.ritim(T.kap, { olculer: [], olcu: '4/4', bitis: false, sayim: true }), eks, kal, id, d = t.blok('<div class="palet">' + ['2.', '2', '4.', '4', '8.', '8', '16', 'r2', 'r4', 'r8'].map(function (x) { return '<button type="button" class="palet-dugme" data-d="' + x + '" aria-label="' + R.ad(R.oku(x)[0]) + '">' + simge(R.oku(x)[0]) + '</button>'; }).join('') + '</div>');
        function yeni() { var r; id = M.pick(['2/4', '3/4', '4/4']); do { r = R.uret({ olcu: id, hucre: M.pick(['temel', 'orta', 'noktali']), say: 1, kapanis: false, enAz: 2 })[0]; } while (r.length < 3); eks = r.slice(0, -1); kal = R.OLCU[id].tik - R.toplam(eks); p.guncelle({ olculer: [eks], olcu: id, bitis: false, renk: null }); T.yaz(id + '’lük ölçüyü bir değerle tamamla.'); }
        d.addEventListener('click', function (e) { var b = e.target.closest('[data-d]'); if (!b) return; var ev = R.oku(b.dataset.d)[0], f = R.tik(ev) - kal; if (!f) { p.guncelle({ olculer: [eks.concat([ev])], bitis: true, renk: function (k) { return k === eks.length ? M.RENK.yesil : null; } }); T.yaz('Tamam! ' + R.ad(ev) + ' = ' + M.RitimYazici.kalanAd(kal) + '. Aynı süreyi veren başka bir simge de olabilir.'); } else T.yaz(R.ad(ev) + (f > 0 ? ' fazla uzun' : ' kısa kalıyor') + '. Kalan süre: ' + M.RitimYazici.kalanAd(kal) + '.'); });
        T.dugme('⟳ Yeni ölçü', yeni); yeni();
      } }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'deger', modul: 'nota-sus', enst: false, kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: 'Birlikten sekizliğe' }, { ad: 'Orta', not: 'On altılık, suslar, noktalı' }, { ad: 'İleri', not: 'Noktalı nota ve suslar' }],
      yonerge: { test: 'Simgeyi oku, süreleri topla, doğru değeri seç.' },
      mesaj: ['Harika! Değerleri ezberden değil, hesaplayarak kullanıyorsun.', 'İyi gidiyorsun. Noktalı değerlerde “yarısını ekle” kuralını yüksek sesle söyle.', 'Keşfet sekmesindeki değer ağacıyla başla; her satırı dinle.'] });
  } }, { kesfet: 'Değer ağacına dokunup dinle; paletle iki ölçülük kendi ritmini kur.', ogren: 'Beş adımda nota, sus, nokta ve ölçü tamamlamayı öğren.' });
})(window.MHA);
