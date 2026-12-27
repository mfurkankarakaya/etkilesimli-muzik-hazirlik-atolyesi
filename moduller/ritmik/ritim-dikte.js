/* Ritmik 05 · Ritim Dikte — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, C = M.RENK;
  M.modulBaslik(['Paletle yazma', 'Nota ve suslar', 'Keşfet · Öğren · Test']);
  /* yazma alanı: porte + palet; hedefle karşılaştırma */
  function yaziAlani(T, blok, o) {
    var y, p = o.ritim(T.kap, { olculer: [], olcu: o.olcu, sayim: true, bitis: false });
    y = M.RitimYazici.kur(blok, { olcu: o.olcu, say: o.say, degerler: o.deg, degisti: function (x, tam) { p.guncelle({ olculer: x, bitis: tam, renk: null }); if (o.degisti) o.degisti(x, tam); } });
    return { p: p, y: y };
  }
  function kesfet(panel) {
    var olcu = '4/4', p, y;
    panel.innerHTML = M.arac(null, 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Yaz ve dinle</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat"><p>Diktenin tersinden başla: paletten değer seçip <strong>kendi ritmini yaz</strong>, sonra çal. Yazdığın her simgenin nasıl duyulduğunu kulağına yerleştir.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not">İki ölçü yaz.</span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="cal" disabled>▶ Çal</button><button type="button" class="dugme-ince" data-c="ornek">⟳ Örnek yaz</button></span></div></div><div id="k-palet"></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="arac-et">Ölçü</span>' + ['2/4', '3/4', '4/4'].map(function (x) { return '<button type="button" class="aralik-dugme" data-o="' + x + '">' + x + '</button>'; }).join('') + '</div></div></div>';
    M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    function kur() {
      if (p) p.yokEt(); M.$('#k-porte', panel).innerHTML = ''; M.$('#k-palet', panel).innerHTML = '';
      var kut = document.createElement('div'); M.$('#k-palet', panel).appendChild(kut);
      var a = yaziAlani({ kap: M.$('#k-porte', panel) }, kut, { olcu: olcu, say: 2, deg: ['2.', '2', '4.', '4', '8.', '8', '16', 'r2', 'r4', 'r8', 'r16'].filter(function (d) { return R.tik(R.oku(d)[0]) <= R.OLCU[olcu].tik; }), ritim: function (k, o) { return M.RitimPorte.kur(k, o); }, degisti: function (x) { M.$('[data-c="cal"]', panel).disabled = !x.length; } });
      p = a.p; y = a.y; M.$$('[data-o]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.o === olcu); });
    }
    function cal() { Z.ritimCal(y.olculer, { olcu: olcu, bpm: 80, midi: 67, metronom: true, sayim: 1, porte: p }); }
    panel.addEventListener('click', function (e) { var d = (e.target.closest('button') || { dataset: {} }).dataset; if (d.o) { olcu = d.o; M.Ses.durdur(); kur(); } else if (d.c === 'cal') cal(); else if (d.c === 'ornek') { y.ayarla(R.uret({ olcu: olcu, hucre: M.pick(['temel', 'orta', 'noktali']), say: 2 })); cal(); } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    kur();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function dikteAdim(ritim, olcu, deg, ilk, ek) { return function (g, t) {
      var r = ritim.split('|').map(R.oku), T = t.tahta(), a = yaziAlani(T, t.blok(''), { olcu: olcu, say: r.length, deg: deg, ritim: t.ritim, degisti: function (x, tam) { dg.disabled = !tam; } });
      T.dugme('▶ Dinle', function () { Z.ritimCal(r, { olcu: olcu, bpm: 72, midi: 67, sayim: 1, metronom: true }); });
      if (ek) ek(T, a, r);
      var dg = T.dugme('Denetle', function () { var H = {}; R.baslangiclar(a.y.olculer).forEach(function (x) { H[x.k] = x; }); var D = {}; R.baslangiclar(r).forEach(function (x) { D[x.t] = x.sure; });
        a.p.guncelle({ renk: function (k, e) { return e.s || !H[k] ? null : D[H[k].t] === H[k].sure ? C.yesil : C.kirmizi; } }); T.yaz(R.esit(a.y.olculer, r) ? 'Tamam, birebir aynı!' : 'Yeşiller doğru. Kırmızı olan yeri tekrar dinle, “Geri al” ile düzelt.'); }); dg.disabled = true;
      T.dugme('Göster', function () { a.y.ayarla(r); T.yaz('Doğru yazılışı bu.'); }); T.yaz(ilk);
    }; }
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Önce vuruşları say', metin: '<p>İlk dinleyişte yazma. Ön sayımı izle ve <strong>her vuruşta kaç ses</strong> duyduğunu parmağınla say: 1 ses = dörtlük, 2 eşit ses = iki sekizlik.</p>', govde: notlu(dikteAdim('4 8 8 4 4', '4/4', ['4', '8'], 'Hangi vuruşta iki ses var?'), 'Neden hemen yazmıyoruz? Gözün kâğıttayken kulağın sonraki vuruşu kaçırır. Bir dinleyişi yalnızca duymaya ayırmak, sonrakileri kısaltır.') },
      { baslik: 'Uzayan sesi yakala', metin: '<p>Vuruş geldiği hâlde yeni ses duyulmuyorsa ya nota <strong>uzuyordur</strong> ya da <strong>sus</strong> vardır. Ses sürüyorsa ikilik, kesildiyse dörtlük ve sus yaz.</p>', govde: notlu(dikteAdim('2 4 4|4 r4 2', '4/4', ['2', '4', 'r4'], '2. vuruşta ses sürüyor mu, kesiliyor mu?'), 'Piyanoda uzun nota yavaş yavaş söner; sönmesini sus sanma. Kuşkuya düşersen çalgıyı yan flüt ya da keman yap: ses sürüyorsa açıkça duyulur.') },
      { baslik: 'İskelet, sonra ayrıntı', metin: '<p>İkinci dinleyişte yalnızca <strong>vuruş başlarını</strong> kesinleştir, üçüncüde hızlı notaları yaz. Bir vuruşta dört eşit ses on altılıktır; “uzun-kısa-kısa” ise sekizlik + iki on altılık.</p>', govde: dikteAdim('4 16 16 16 16 8 16 16 4', '4/4', ['4', '8', '16'], '2. ve 3. vuruşlar farklı: ikisini karşılaştır.', function (T, a) { T.dugme('İskeleti göster', function () { a.y.ayarla([R.oku('4 4 4 4')]); T.yaz('Dört vuruşun başları bunlar. “Temizle” deyip ayrıntılarıyla yaz.'); }); }) },
      { baslik: 'Yazdığını geri oku', metin: '<p>Son dinleyişte yazmayı bırak, kalemini notaların üzerinde gezdirerek <strong>yazdığını izle</strong>. Her ölçünün toplamı ölçü sayısını tutmalı; tutmuyorsa hata oradadır.</p>', govde: notlu(dikteAdim('4 8 8 r4|8 8 4 4', '3/4', ['2', '4', '8', 'r4', 'r8'], '3/4: her ölçü üç dörtlük.'), 'Toplam tutuyorsa ritim kesin doğru demek değildir: “dörtlük – iki sekizlik” ile “iki sekizlik – dörtlük” aynı süreyi doldurur. Toplam yanlışı gösterir, doğruyu kulağın onaylar.') },
      { baslik: 'Kendi başına', metin: '<p>Sıra sende: her basışta yeni bir ritim gelir. Dinlemeyi <strong>üçle sınırla</strong>; sınavda da sayılı dinleme hakkın olacak.</p>', govde: function (g, t) {
        var r, n = 0, T = t.tahta(), a, dn;
        function yeni() { r = R.uret({ olcu: '4/4', hucre: 'orta', say: 1, enAz: 3 }); n = 0; dn.textContent = '▶ Dinle (3 hak)'; dn.disabled = false; a.y.temizle(); T.yaz('Bir ölçü 4/4.'); }
        a = yaziAlani(T, t.blok(''), { olcu: '4/4', say: 1, deg: ['2', '4', '8', '16', 'r4'], ritim: t.ritim });
        dn = T.dugme('▶ Dinle', function () { n++; dn.textContent = '▶ Dinle (' + (3 - n) + ' hak)'; dn.disabled = n >= 3; Z.ritimCal(r, { olcu: '4/4', bpm: 72, midi: 67, sayim: 1, metronom: true }); });
        T.dugme('Denetle', function () { T.yaz(R.esit(a.y.olculer, r) ? 'Tamam, birebir aynı!' : 'Henüz değil. “Göster” ile karşılaştır ya da yeniden dene.'); }); T.dugme('Göster', function () { a.y.ayarla(r); }); T.dugme('⟳ Yeni', yeni); yeni();
      } }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'ritimdikte', modul: 'ritim-dikte', kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: '1–2 ölçü · ikilik, dörtlük, sekizlik' }, { ad: 'Orta', not: '2 ölçü · on altılık, suslar' }, { ad: 'İleri', not: '2–4 ölçü · noktalı, senkoplu' }],
      yonerge: { test: 'Bir ölçü sayımdan sonra ritim başlar. Doğru yazılışı seç ya da paletle yaz.' },
      mesaj: ['Harika! Duyduğunu eksiksiz yazıya döküyorsun.', 'İyi gidiyorsun. Turuncu kalan notalarda “kaç ses, ne kadar uzun?” diye sor.', 'Öğren sekmesinde vuruş sayarak dinlemeyi tekrar et; önce Temel seviyeyi bitir.'] });
  } }, { kesfet: 'Paletten değer seçip kendi ritmini yaz ve dinle.', ogren: 'Beş adımda saymayı, uzayan sesi, susu ve denetlemeyi öğren.' });
})(window.MHA);
