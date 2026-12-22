/* Melodik 08 · Sanal Dikte — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Zm = M.Zaman, Z = M.Ezgi, R = M.Ritim, P = M.Perde, E = M.Enstruman, O = M.MelodikOrtak, C = M.RENK;
  M.modulBaslik(['Önce ritim, sonra perde', 'Sınırlı dinleme hakkı', 'Keşfet · Öğren · Test']);
  function midi(q) { return q.mel.map(function (n) { return n.midi; }); }
  function cal(q, o) { Zm.ritimCal(q.r, Object.assign({ olcu: q.olcu, bpm: q.bpm || 76, notalar: midi(q), sayim: 1 }, o)); }
  function adlar(q) { var b = R.baslangiclar(q.r); return function (k) { for (var i = 0; i < b.length; i++) if (b[i].k === k) return q.mel[i].ad; }; }
  function kur(yazi, s, c, olcu) { var r = yazi.split('|').map(R.oku), mel = s.map(c.nota); return { c: c, olcu: olcu, r: r, s: s, mel: mel, perde: M.Dikte.perdeler(c, r, mel), bpm: 72 }; }

  function kesfet(panel) {
    var an = M.depo.oku('anahtar', 'sol'), sv = 0, q, p, katman = 2;
    panel.innerHTML = M.arac('k-anahtar', 'k-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2>Bir ezginin iki katmanı</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat"><p>Dikte yazmak, duyduğun ezgiyi iki soruya ayırmaktır: <strong>ne zaman?</strong> (ritim) ve <strong>hangi ses?</strong> (perde). Aynı ezginin katmanlarını ayrı ayrı dinle.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="0">▶ Yalnız ritim</button><button type="button" class="dugme-ince" data-c="1">▶ Yalnız perdeler</button><button type="button" class="dugme-ince" data-c="2">▶ İkisi birlikte</button></span></div></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="akor-no">1</span><span class="arac-et">Düzey</span>' + ['Basamaklı, majör', 'Atlamalı, majör ve minör', 'Noktalı, armonik minör'].map(function (x, i) { return '<button type="button" class="aralik-dugme" data-s="' + i + '">' + x + '</button>'; }).join('') + '</div><div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Ezgi</span><button type="button" class="aralik-dugme" data-c="yeni">⟳ Yeni ezgi</button><button type="button" class="aralik-dugme" data-c="ad">Nota adları</button></div></div></div>';
    var ad = true; p = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [], cizgi: 5 });
    M.AnahtarSecici.kur(M.$('#k-anahtar', panel), { baslangic: an, degisti: function (id) { an = id; M.depo.yaz('anahtar', id); yeni(); } }); M.EnstrumanSecici.kur(M.$('#k-enst', panel), { kompakt: true });
    function yeni() { M.Ses.durdur(); q = O.dikteUret(sv, an, { say: sv === 2 ? 4 : 2 }); katman = 2; ciz(); }
    function ciz() { p.guncelle({ olculer: q.r, olcu: q.olcu, anahtar: an, donanim: Z.donanimOpt(q.c), perde: katman === 0 ? [] : q.perde, renk: null, etiket: ad && katman ? adlar(q) : null, aciklama: q.c.ton.ad + ' ezgi: ' + q.mel.map(function (n) { return n.ad; }).join(' ') }); M.$('#k-not', panel).innerHTML = '<strong>' + q.c.ton.ad + '</strong> · ' + R.OLCU[q.olcu].ad + ' · ' + q.mel.length + ' nota'; M.$$('[data-s]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.s === sv); }); M.$('[data-c="ad"]', panel).classList.toggle('on', ad); }
    panel.addEventListener('click', function (e) {
      var d = (e.target.closest('button') || { dataset: {} }).dataset;
      if (d.s) { sv = +d.s; yeni(); cal(q, { porte: p }); } else if (d.c === 'yeni') { yeni(); cal(q, { porte: p }); } else if (d.c === 'ad') { ad = !ad; ciz(); }
      else if (d.c === '0') { katman = 0; ciz(); Zm.ritimCal(q.r, { olcu: q.olcu, bpm: q.bpm, tini: 'tahta', sayim: 1, porte: p }); }
      else if (d.c === '1') { katman = 1; ciz(); E.cal(midi(q), { aralik: 0.6, sure: 0.8 }); } else if (d.c === '2') { katman = 2; ciz(); cal(q, { porte: p }); }
    });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    yeni();
  }

  function ogren(panel) {
    var C0 = Z.kur(0, 0, 'maj', 'sol');
    function tahta(t, q, o) { var T = t.tahta(), p = t.ritim(T.kap, Object.assign({ olculer: q.r, olcu: q.olcu, cizgi: 5, anahtar: q.c.anahtar, donanim: Z.donanimOpt(q.c), perde: q.perde }, o)); return { T: T, p: p }; }
    M.OgrenAkisi.kur(panel, { adimlar: [
      { baslik: 'Dinleme planı', metin: '<p>Her dinleyişin bir görevi olsun: <strong>1.</strong> yalnız dinle, vuruşu bul · <strong>2.</strong> ritmi yaz · <strong>3.</strong> başlangıç, bitiş ve yönü yaz · <strong>4.</strong> kalan perdeleri tamamla · <strong>5.</strong> denetle.</p>', govde: function (g, t) {
        var q = kur('4 8 8 4 4|2 2', [0, 1, 2, 3, 4, 2, 0], C0, '4/4'), x = tahta(t, q, { perde: [] , olculer: [] });
        [['1 · Vuruş', 'Yazma; ayağınla vuruşu tut, kaç ölçü olduğunu say.', { olculer: [], bitis: false }], ['2 · Ritim', 'Notaların yerini ve süresini yaz; perdeler henüz yok.', { olculer: q.r, perde: [], bitis: true }], ['3 · Köşeler', 'İlk nota Do verildi; son nota da Do. En yüksek ses 4. vuruşta.', { olculer: q.r, perde: q.perde.map(function (p, i) { return i === 0 || i === 4 || i === 6 ? p : null; }), bitis: true }], ['4 · Tamam', 'Önce basamakları doldur, sonra Sol–Mi–Do inişini yaz.', { olculer: q.r, perde: q.perde, bitis: true }]].forEach(function (a) { x.T.dugme(a[0], function () { x.p.guncelle(Object.assign({ renk: null }, a[2])); x.T.yaz(a[1]); cal(q, a[2].olculer.length ? { porte: x.p } : {}); }, true); }); x.T.yaz('Dört dinleyişi sırayla izle.');
      } },
      { baslik: 'Ritim iskeleti', metin: '<p>Perdeleri düşünme; ezgiyi tek ses üzerinde <strong>“ta, ti-ti”</strong> diye söyle ve değerleri yaz. İskelet doğruysa her perdenin yazılacağı yer hazır demektir.</p>', govde: function (g, t) {
        var q = kur('4 4 8 8|2 4', [2, 1, 2, 3, 4, 0], C0, '3/4'), x = tahta(t, q, { olculer: [], bitis: false }), y = M.RitimYazici.kur(t.blok(''), { olcu: '3/4', say: 2, degerler: ['2', '4', '8'], degisti: function (o, tam) { x.p.guncelle({ olculer: o, perde: [], bitis: tam }); if (tam) x.T.yaz(R.esit(o, q.r) ? 'Tamam! İskelet hazır.' : 'Toplam tutuyor ama ritim farklı; tekrar dinle.'); } });
        x.T.dugme('▶ Ezgi', function () { cal(q, {}); }); x.T.dugme('▶ Yalnız ritim', function () { Zm.ritimCal(q.r, { olcu: '3/4', bpm: 72, tini: 'tahta', sayim: 1, metronom: true }); }); x.T.dugme('Göster', function () { y.ayarla(q.r); }); x.T.yaz('3/4, iki ölçü.');
      } },
      { baslik: 'Köşe sesler: ilk, son, en yüksek', metin: '<p>Önce <strong>son sesi</strong> yaz: dikteler çoğunlukla <strong>tonikte</strong> biter. Sonra en yüksek ve en alçak sesi bul. Bu üç nokta ezginin haritasını çizer.</p>', govde: function (g, t) {
        var q = kur('4 4 4 4|4 4 2', [0, 2, 4, 5, 4, 1, 0], C0, '4/4'), x = tahta(t, q, { perde: q.perde.map(function (p, i) { return i ? null : p; }), renk: function (k) { return k ? null : C.mavi; } }), n = 0, SIRA = [[6, 'Son ses Do: ezgi tonikte dinleniyor.'], [3, 'En yüksek ses La: 1. ölçünün sonunda.'], [1, 'Do’dan sonra bir 3’lü atlama: Mi.'], [2, 'Sonra yine bir 3’lü: Sol. İlk üç nota Do majör akoru.'], [4, 'Tepeden bir basamak iniş: Sol.'], [5, 'Re: tonikten bir basamak yukarıda; Do’ya çözülür.']], ac = { 0: 1 };
        x.T.dugme('▶ Ezgi', function () { cal(q, { porte: x.p }); }); var b = x.T.dugme('Sıradaki ipucu ▸', function () { if (n >= SIRA.length) return; ac[SIRA[n][0]] = 1; x.T.yaz(SIRA[n][1]); var yeni = SIRA[n][0]; n++; x.p.guncelle({ perde: q.perde.map(function (p, i) { return ac[i] ? p : null; }), renk: function (k) { return k === yeni ? C.turuncu : k === 0 ? C.mavi : null; } }); E.cal(q.mel[yeni].midi); if (n >= SIRA.length) b.disabled = true; }); x.T.yaz('Mavi nota verildi. Dinle, sonra ipuçlarını sırayla aç.');
      } },
      { baslik: 'Yazım: donanım ve değiştirici', metin: '<p>Donanımdaki işareti notanın yanında <strong>yeniden yazma</strong>. Minör ezgide yükseltilmiş 7. sesi (yeden) ise <strong>her zaman yaz</strong>: La minörde Sol♯, Re minörde Do♯. Sol♯ yerine La♭ yazmak yanlıştır.</p>', govde: function (g, t) {
        var c1 = Z.kur(4, 0, 'maj', 'sol'), c2 = Z.kur(5, 0, 'hmin', 'sol'), L = [kur('4 4 4 4|2 2', [0, 2, 6, 4, 6, 7], c1, '4/4'), kur('4 4 4 4|2 2', [4, 5, 6, 7, 6, 7], c2, '4/4')], x = tahta(t, L[0], { etiket: adlar(L[0]) });
        L.forEach(function (q, i) { x.T.dugme('▶ ' + q.c.ton.ad, function () { x.p.guncelle({ olculer: q.r, donanim: Z.donanimOpt(q.c), perde: q.perde, etiket: adlar(q), renk: null }); x.T.yaz(i ? 'Sol♯ donanımda yoktur, notanın önüne yazılır (yeden → La).' : 'Fa♯ donanımdadır; notanın önüne ayrıca yazılmaz.'); cal(q, { porte: x.p }); }, true); }); x.T.yaz('İki tonu karşılaştır: işaret nerede yazılı?');
      } },
      { baslik: 'Kısa dikte: kendin yaz', metin: '<p>Ritim hazır, ilk nota verildi. Bir sütuna dokunup notayı yerleştir; <strong>◀ ▶</strong> ile gez, klavyede ↑ ↓ ile taşı. Bu alıştırmada puan yok.</p>', govde: function (g, t) {
        var q, w, bitti, T = t.tahta(), p = t.ritim(T.kap, { olculer: [], olcu: '4/4', cizgi: 5 }), blok = t.blok('');
        function yeni() { if (w) w.yokEt(); bitti = false; q = O.dikteUret(0, 'sol', { olcu: ['4/4'], enCok: 6 }); p.guncelle({ olculer: q.r, olcu: q.olcu, donanim: Z.donanimOpt(q.c), perde: [], etiket: null }); w = M.MelodikOrtak.perdeYazici({ porte: p, blok: blok, q: q, kilit: function () { return bitti; }, degisti: function (tam) { dn.disabled = !tam; } }); T.yaz(q.c.ton.ad + ' · ilk nota ' + O.oktavAd(q.mel[0])); }
        T.dugme('▶ Dinle', function () { cal(q, {}); }); var dn = T.dugme('Denetle', function () { var s = M.Dikte.karsilastir(q.mel, w.verilen), b = R.baslangiclar(q.r), kr = {}; b.forEach(function (x, i) { kr[x.k] = i === 0 ? C.mavi : s[i] === 1 ? C.yesil : C.kirmizi; }); p.guncelle({ renk: function (k) { return kr[k] || null; } }); T.yaz(s.every(function (x) { return x === 1; }) ? 'Tamam! Birebir aynı.' : 'Kırmızı notaları tekrar dinle: basamak mı, atlama mı?'); }); dn.disabled = true; T.dugme('⟳ Yeni', yeni); t.canli({ yokEt: function () { if (w) w.yokEt(); } }); yeni();
      } }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'dikte', modul: 'sanal-dikte', soru: 5, anahtar: true, beklet: true, hak: [6, 6, 8], kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: '2 ölçü · ritim verilir' }, { ad: 'Orta', not: '2 ölçü · ritim + perde' }, { ad: 'İleri', not: '4 ölçü · noktalı, armonik minör' }],
      yonerge: { ayar: 'Beş kısa dikte. Dinleme hakkın sınırlı; seviyeni seçip başla.', test: 'Dinle; önce ritmi, sonra perdeleri yaz. İlk nota mavi ve hazır.' },
      mesaj: ['Harika! Duyduğunu hem ritmiyle hem perdesiyle yazıya döküyorsun.', 'İyi gidiyorsun. Önce köşe sesleri yazmayı alışkanlık edin; yanlışların çoğu atlamalarda olur.', 'Temel seviyede ritim hazır gelir; perdeleri basamak basamak izleyerek oradan başla.'] });
  } }, { kesfet: 'Aynı ezginin ritmini ve perdelerini ayrı ayrı dinle.', ogren: 'Beş adımda dinleme planını, iskeleti, köşe sesleri ve doğru yazımı öğren.' });
  void P;
})(window.MHA);
