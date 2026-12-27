/* Ritmik 04 · Ritim Tekrarı — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, C = M.RENK;
  M.modulBaslik(['1–4 ölçülük kalıplar', 'Zamanlama puanı', 'Keşfet · Öğren · Test']);
  /* Serbest vuruş kaydı + değerlendirme (puansız alıştırma) */
  function vurTekrar(t, r, o) {
    var ol = R.OLCU[o.olcu], sn = 60 / o.bpm / R.TIK, bek = R.baslangiclar(r).map(function (x) { return x.t * sn; }), v = [], zam = null, d = t.blok('<div></div><div class="q-serit"></div>'), alan;
    alan = t.canli(M.VurusAlani.kur(d.firstChild, { etiket: 'Önce dinle', vur: function (x) { v.push(x); alan.yaz(String(v.length), 'vuruş'); clearTimeout(zam); zam = setTimeout(bitir, Math.max(1500, 2.2 * ol.grup[0] * sn * 1000)); } }));
    function bitir() { var s = R.puanla(bek, v, { birim: ol.grup[0] * sn }); d.lastChild.innerHTML = M.VurusSerit(bek, s); alan.yaz('%' + Math.round(s.puan * 100), 'yeniden denemek için vur'); v = []; if (o.sonuc) o.sonuc(s); }
    t.canli({ yokEt: function () { clearTimeout(zam); } });
    return { hazir: function () { alan.ac(true); alan.yaz('Sıra sende', 'Aynı ritmi vur'); }, bekle: function () { clearTimeout(zam); v = []; d.lastChild.innerHTML = ''; alan.ac(false); alan.yaz('Dinle…', 'Ön sayım, sonra ritim'); },
      yeni: function (yr, yo) { r = yr; o.olcu = yo; ol = R.OLCU[yo]; bek = R.baslangiclar(r).map(function (x) { return x.t * sn; }); d.lastChild.innerHTML = ''; } };
  }
  function kesfet(panel) {
    var st = { olcu: '2/4', h: 'temel', say: 2 }, r, bpm = 84, porte, canli = [], vt, goster = true;
    panel.innerHTML = '<div class="ust-alan"><div class="adim-baslik"><h2>Kalıbı dinle, vur, karşılaştır</h2><span class="adim-sayac">Keşfet</span></div><div class="yazi-alan"><div class="anlat"><p>Ritim çalınır, sen aynısını vurursun. Üstteki noktalar kalıbın, alttakiler <strong>senin vuruşların</strong>: yeşil yerinde, turuncu yakın, kırmızı uzak.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div id="k-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu" id="k-not"></span><span class="bilgi-dugmeler"><button type="button" class="dugme-ince" data-c="cal">▶ Dinle</button><button type="button" class="dugme-ince" data-c="gizle">Notayı gizle</button><button type="button" class="dugme-ince" data-c="yeni">⟳ Yeni kalıp</button></span></div></div><div id="k-vur"></div>' +
      '<div class="akor-secim"><div class="akor-satir"><span class="akor-no">1</span><span class="arac-et">Ölçü</span>' + ['2/4', '3/4', '4/4'].map(function (x) { return '<button type="button" class="aralik-dugme" data-o="' + x + '">' + x + '</button>'; }).join('') + '<span class="arac-et ezgi-ara">Uzunluk</span>' + [1, 2, 4].map(function (x) { return '<button type="button" class="aralik-dugme" data-s="' + x + '">' + x + ' ölçü</button>'; }).join('') + '</div>' +
      '<div class="akor-satir"><span class="akor-no">2</span><span class="arac-et">Değer</span>' + [['temel', 'Dörtlük, sekizlik'], ['orta', 'On altılık, sus'], ['noktali', 'Noktalı']].map(function (x) { return '<button type="button" class="aralik-dugme" data-h="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div></div></div>';
    porte = M.RitimPorte.kur(M.$('#k-porte', panel), { olculer: [], olcu: st.olcu, sayim: true });
    var kutu = M.$('#k-vur', panel), sahte = { blok: function (h) { var d = document.createElement('div'); d.className = 'q-blok'; d.innerHTML = h; kutu.appendChild(d); return d; }, canli: function (x) { canli.push(x); return x; } };
    function kur() {
      canli.forEach(function (x) { x.yokEt(); }); canli = []; kutu.innerHTML = '';
      r = R.uret({ olcu: st.olcu, hucre: st.h, say: st.say, enAz: st.say * 2 + 1, onceki: r && r.o === st.olcu ? r : null }) || R.uret({ olcu: st.olcu, hucre: st.h, say: st.say }); r.o = st.olcu;
      vt = vurTekrar(sahte, r, { olcu: st.olcu, bpm: bpm, sonuc: function (s) { ciz(); M.$('#k-not', panel).textContent = s.puan >= .95 ? 'Tam isabet!' : s.fazla ? s.fazla + ' fazla vuruş var.' : 'Kırmızı noktaları dinleyip yeniden dene.'; } }); ciz();
      M.$('#k-not', panel).textContent = st.olcu + ' · ' + st.say + ' ölçü';
    }
    function ciz() { M.$('#k-porte', panel).style.visibility = goster ? '' : 'hidden'; porte.guncelle({ olculer: r, olcu: st.olcu, renk: null, aciklama: 'Ritim: ' + r.map(R.yaz).join(' | ') });
      M.$$('[data-o]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.o === st.olcu); }); M.$$('[data-s]', panel).forEach(function (b) { b.classList.toggle('on', +b.dataset.s === st.say); }); M.$$('[data-h]', panel).forEach(function (b) { b.classList.toggle('on', b.dataset.h === st.h); }); M.$('[data-c="gizle"]', panel).textContent = goster ? 'Notayı gizle' : 'Notayı göster'; }
    function cal() { vt.bekle(); Z.ritimCal(r, { olcu: st.olcu, bpm: bpm, tini: 'tahta', sayim: 1, porte: porte, bitti: vt.hazir }); }
    panel.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var d = b.dataset; if (d.c === 'cal') cal(); else if (d.c === 'gizle') { goster = !goster; ciz(); } else if (d.c === 'yeni') { kur(); cal(); } else if (d.o || d.s || d.h) { if (d.o) st.olcu = d.o; if (d.s) st.say = +d.s; if (d.h) st.h = d.h; M.Ses.durdur(); kur(); } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet') M.Ses.durdur(); });
    kur();
  }
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function ornekAdim(ritim, olcu, ilk, ek) { return function (g, t) {
      var r = ritim.split('|').map(R.oku), T = t.tahta(), p = t.ritim(T.kap, { olculer: r, olcu: olcu, sayim: true, etiket: ek && ek.hece ? function (k) { return ek.hece[k]; } : null }), vt = vurTekrar(t, r, { olcu: olcu, bpm: 80 });
      T.dugme('▶ Dinle', function () { vt.bekle(); Z.ritimCal(r, { olcu: olcu, bpm: 80, tini: 'tahta', sayim: 1, metronom: !(ek && ek.metrosuz), porte: p, bitti: vt.hazir }); }); if (ek && ek.kur) ek.kur(T, p, r, vt); T.yaz(ilk);
    }; }
    M.OgrenAkisi.kur(panel, { enst: false, adimlar: [
      { baslik: 'Önce nabzı bul', metin: '<p>Ritim çalınmaya başlar başlamaz <strong>ayağınla vuruşu</strong> tut. Notalar bu nabza göre yer alır: vuruşun tam üstünde mi, arasında mı?</p>', govde: notlu(ornekAdim('4 4 8 8 4', '4/4', 'Altındaki sayılar nabızdır. Dinle, sonra vur.'), 'Ayağını durdurursan elin tutunacak yer bulamaz: arası uzun olan notalar kısalır, sık olanlar hızlanır. Ayak sesi duyulmasın, topuğunu hafifçe indirmen yeter.') },
      { baslik: 'Heceleyerek ezberle', metin: '<p>Kalıbı hecelerle söylemek akılda tutmayı kolaylaştırır: dörtlüğe <strong>“ta”</strong>, iki sekizliğe <strong>“ti-ti”</strong>, dört on altılığa <strong>“ti-ri-ti-ri”</strong> de.</p>', govde: ornekAdim('4 8 8 16 16 16 16 4', '4/4', 'İçinden söyle: ta, ti-ti, ti-ri-ti-ri, ta.', { hece: ['ta', 'ti', 'ti', 'ti', 'ri', 'ti', 'ri', 'ta'] }) },
      { baslik: 'Uzun kalıbı böl', metin: '<p>Dört ölçüyü tek parça ezberleme. <strong>İkişer ölçülük iki cümle</strong> gibi düşün; çoğu kalıpta ikinci cümle birincinin benzeri ya da cevabıdır.</p>', govde: notlu(ornekAdim('4 8 8|4 4|8 8 8 8|2', '2/4', 'Önce parçaları, sonra tümünü dinle.', { kur: function (T, p, r, vt) {
        [[0, 2, '1. cümle'], [2, 4, '2. cümle']].forEach(function (x) { T.dugme('▶ ' + x[2], function () { vt.bekle(); var bas = 0; for (var i = 0; i < x[0]; i++) bas += r[i].length; p.guncelle({ renk: function (k) { return k >= bas && k < bas + r[x[0]].length + r[x[0] + 1].length ? C.turuncu : null; } }); Z.ritimCal(r.slice(x[0], x[1]), { olcu: '2/4', bpm: 80, tini: 'tahta', sayim: 1, metronom: true, bitti: vt.hazir }); }); }); } }), 'On bir haneli telefon numarasını da tek nefeste ezberlemezsin; parçalara ayırırsın. Belleğin tek tek vuruşları değil, <strong>grupları</strong> tutar.') },
      { baslik: 'Suslarda acele etme', metin: '<p>En sık yapılan hata susu <strong>kısaltmaktır</strong>. Susta elini kaldır ve vuruşu içinden say; bir sonraki nota tam yerinde gelsin.</p>', govde: ornekAdim('4 r4 8 8 4|4 r4 4 4', '4/4', '2. vuruştaki sessizliği tam say.') },
      { baslik: 'Metronomsuz dene', metin: '<p>Sınavda ritim bir kez, sana eşlik eden bir metronom olmadan vurulur. Tempoyu ön sayımdan al ve <strong>baştan sona aynı hızda</strong> kal. Biraz ağır ya da hızlı olabilir; önemli olan oranların korunmasıdır.</p>', govde: notlu(ornekAdim('8 8 4 4 8 8|4 4 2', '4/4', 'Yalnız ön sayım var; sonrası sende.', { metrosuz: true }), 'Bir vuruşu kaçırırsan durup baştan alma. Nabız sürüyor; bir sonraki vuruşta yeniden katıl. Tek hata tek hata olarak kalsın.') }
    ] });
  }
  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'ritimtekrar', modul: 'ritim-tekrari', enst: false, kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: '1–2 ölçü · dörtlük, sekizlik' }, { ad: 'Orta', not: '2–4 ölçü · on altılık, sus' }, { ad: 'İleri', not: '4 ölçü · noktalı, senkoplu' }],
      yonerge: { test: 'Ritmi dinle; sıra sana gelince aynısını vur (Boşluk tuşu, fare ya da parmak).' },
      mesaj: ['Harika! Kalıpları eksiksiz ve yerinde vuruyorsun.', 'İyi gidiyorsun. Kaçan vuruşların olduğu ölçüyü heceleyerek tekrar dinle.', 'Öğren sekmesindeki ilk iki adımla başla; kısa kalıpları hecele.'] });
  } }, { kesfet: 'Bir kalıp seç, dinle ve aynısını vur; zamanlamanı şeritte gör.', ogren: 'Beş adımda nabız, heceleme, bölme ve susları çalış.' });
})(window.MHA);
