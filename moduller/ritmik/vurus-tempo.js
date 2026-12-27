/* Ritmik 01 · Vuruş ve Tempo — Keşfet → Öğren → Test */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim;
  M.modulBaslik(['Metronom 40–200', 'Sapma ölçümü', 'Keşfet · Öğren · Test']);
  function terim(b) { var T = M.TEMPO; for (var i = T.length - 1; i >= 0; i--) if (b >= T[i].a) return b > T[i].b ? T[i].ad + ' ile ' + (T[i + 1] ? T[i + 1].ad : '') + ' arası' : T[i].ad; return T[0].ad; }
  function lambaHtml(n) { return '<div class="metro-lamba" aria-hidden="true">' + Array.apply(null, Array(n)).map(function (_, i) { return '<i class="' + (i ? '' : 'guclu') + '"></i>'; }).join('') + '</div>'; }
  function yak(kap, i) { M.$$('.metro-lamba i', kap).forEach(function (l, j, L) { l.classList.toggle('yan', i >= 0 && i % L.length === j); }); }

  /* ---------------- KEŞFET ---------------- */
  function kesfet(panel) {
    var bpm = M.clamp(M.depo.oku('metro-bpm', 80), 40, 200), vurus = M.depo.oku('metro-vurus', 4), metro = null, vuruslar = [];
    panel.innerHTML = '<div class="ust-alan"><div class="adim-baslik"><h2>Metronomu kur, vuruşu hisset</h2><span class="adim-sayac">Keşfet</span></div>' +
      '<div class="yazi-alan"><div class="anlat"><p><strong>Vuruş</strong>, müziğin eşit aralıklarla süren nabzıdır. <strong>Tempo</strong> bu nabzın hızıdır: ♩ = 60, dakikada 60 vuruş demektir.</p></div></div></div>' +
      '<div class="govde-alan"><div class="tahta"><div class="metro"><div class="metro-sayi"><span id="k-bpm"></span><small>vuruş / dakika</small></div><div class="metro-ad" id="k-ad"></div><div id="k-lamba"></div>' +
      '<input type="range" class="kaydirgac" id="k-kay" min="40" max="200" step="1" aria-label="Tempo">' +
      '<div class="ezgi-eylem"><button type="button" class="dugme-ince" data-d="-5">−5</button><button type="button" class="dugme-ince" data-d="-1">−1</button><button type="button" class="dugme dugme--kat" id="k-bas">▶ Başlat</button><button type="button" class="dugme-ince" data-d="1">+1</button><button type="button" class="dugme-ince" data-d="5">+5</button></div></div></div>' +
      '<div class="ayar-satir"><div class="arac-grup"><span class="arac-et">Vurgu</span><div class="secici" role="radiogroup" aria-label="Kaç vuruşta bir vurgu">' +
      [1, 2, 3, 4].map(function (n) { return '<button type="button" class="cip-dugme" role="radio" data-v="' + n + '">' + (n === 1 ? 'Vurgusuz' : n + ' vuruşta bir') + '</button>'; }).join('') + '</div></div></div>' +
      '<div class="tempo-tablo">' + M.TEMPO.map(function (t, i) { return '<button type="button" class="tempo-kart" data-t="' + i + '"><b>' + t.ad + '</b><small>' + t.a + '–' + t.b + ' · ' + t.anlam + '</small></button>'; }).join('') + '</div>' +
      '<p class="ipucu">Terimlerin sınırları kaynaktan kaynağa biraz değişir; buradaki aralıklar metronomların üzerindeki yaygın ölçektir.</p>' +
      '<div id="k-tap"></div></div>';
    var kay = M.$('#k-kay', panel), bas = M.$('#k-bas', panel);
    function yaz() {
      M.$('#k-bpm', panel).textContent = bpm; M.$('#k-ad', panel).textContent = terim(bpm); kay.value = bpm; M.depo.yaz('metro-bpm', bpm);
      M.$$('.tempo-kart', panel).forEach(function (b, i) { b.classList.toggle('on', bpm >= M.TEMPO[i].a && bpm <= M.TEMPO[i].b); });
      M.$$('[data-v]', panel).forEach(function (b) { b.setAttribute('aria-checked', String(+b.dataset.v === vurus)); });
      if (metro && metro.calisiyor) metro.hiz(bpm);
    }
    function lamba() { M.$('#k-lamba', panel).innerHTML = lambaHtml(vurus); }
    function vurguDizi() { var v = [vurus === 1 ? 1 : 3]; while (v.length < vurus) v.push(1); return v; }
    function basla() { metro = Z.metronom({ bpm: bpm, vurgu: vurguDizi(), kare: function (i) { yak(panel, i); }, durdu: function () { bas.textContent = '▶ Başlat'; yak(panel, -1); } }); if (metro) bas.textContent = '■ Durdur'; }
    function hiz(b) { bpm = M.clamp(Math.round(b), 40, 200); yaz(); }
    bas.addEventListener('click', function () { if (metro && metro.calisiyor) metro.durdur(); else basla(); });
    kay.addEventListener('input', function () { hiz(+kay.value); });
    M.$$('[data-d]', panel).forEach(function (b) { b.addEventListener('click', function () { hiz(bpm + +b.dataset.d); }); });
    M.$$('[data-v]', panel).forEach(function (b) { b.addEventListener('click', function () { vurus = +b.dataset.v; M.depo.yaz('metro-vurus', vurus); lamba(); yaz(); if (metro && metro.calisiyor) basla(); }); });
    M.$$('[data-t]', panel).forEach(function (b) { b.addEventListener('click', function () { var t = M.TEMPO[+b.dataset.t]; hiz((t.a + t.b) / 2); if (!(metro && metro.calisiyor)) basla(); }); });
    var alan = M.VurusAlani.kur(M.$('#k-tap', panel), { etiket: 'Kendi tempon', alt: 'Art arda vur: hızın yukarıdaki sayıya yazılır (Boşluk tuşu da olur)', vur: function (t) {
      if (vuruslar.length && t - vuruslar[vuruslar.length - 1] > 2) vuruslar = [];
      vuruslar.push(t); vuruslar = vuruslar.slice(-6);
      if (vuruslar.length >= 3) { var o = (vuruslar[vuruslar.length - 1] - vuruslar[0]) / (vuruslar.length - 1); if (metro && metro.calisiyor) metro.durdur(); hiz(60 / o); alan.yaz('♩ = ' + bpm, 'vurmaya devam et ya da ▶ ile dinle'); }
    } });
    document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'kesfet' && metro) metro.durdur(); });
    lamba(); yaz();
  }

  /* ---------------- ÖĞREN ---------------- */
  /* adımın altına kısa bir “neden / dikkat” notu ekler */
  function notlu(govde, not) { return function (g, t) { govde(g, t); t.blok('<p class="ipucu">' + not + '</p>'); }; }
  function ogren(panel) {
    function metroAlan(t, dugmeler, o) {
      var T = t.tahta(); T.kap.innerHTML = '<div class="metro"><div class="metro-sayi"><span>♩</span></div>' + lambaHtml(4) + '</div>';
      var say = M.$('.metro-sayi span', T.kap);
      dugmeler.forEach(function (d) { T.dugme(d.ad, function () {
        say.textContent = d.bpm; T.yaz(d.not);
        Z.metronom({ bpm: d.bpm, vurgu: [3, 1, 1, 1], alt: d.alt || 1, adet: d.adet || 12, sessiz: d.sessiz, kare: function (i) { yak(T.kap, d.sessiz && i >= 0 && d.sessiz(i) ? -1 : i); if (d.kare) d.kare(i, T); }, durdu: function () { yak(T.kap, -1); if (d.son) T.yaz(d.son); } });
      }, true); });
      T.yaz(o); return T;
    }
    M.OgrenAkisi.kur(panel, { enst: false, adimlar: [
      { baslik: 'Vuruş nedir?', metin: '<p>Saatin tik takı gibi, vuruşların <strong>arası hep eşittir</strong>. Müzik hızlansa da yavaşlasa da vuruş kendi içinde düzenli kalır.</p>', govde: notlu(function (g, t) {
        metroAlan(t, [{ ad: '▶ Düzenli vuruş', bpm: 72, not: 'Her ışık eşit aralıkla yanıyor. Ayağınla eşlik et.' }], 'Dinle ve ayağınla vur.');
        var T = t.tahta(); T.kap.innerHTML = '<div class="q-gizli"><span>Bu bir vuruş dizisi mi?</span></div>';
        T.dugme('▶ Düzensiz vuruş', function () { var x = 0; Z.cal([0, .55, 1.6, 1.95, 3.0, 3.4, 4.5].map(function (y) { x = y; return { t: y, tini: 'klik' }; }), { sure: x + .5 }); T.yaz('Aralar eşit değil: buna ayağınla eşlik edemezsin.'); });
        T.yaz('Karşılaştır: aralar eşit değilse vuruş duygusu oluşmaz.');
      }, '<strong>Vuruş ile ritim aynı şey değildir.</strong> Bir şarkı söylerken ayağın vuruşu, hecelerin ritmi verir. Heceler sıklaşır, seyrekleşir; ayağın hep aynı hızda gider.') },
      { baslik: 'Tempo: vuruşun hızı', metin: '<p>Tempo sayısı büyüdükçe vuruşlar <strong>sıklaşır</strong>. ♩ = 60 saniyede bir vuruştur; ♩ = 120 bunun iki katı hızlıdır.</p>', govde: notlu(function (g, t) {
        metroAlan(t, [{ ad: '♩ = 60', bpm: 60, adet: 8, not: 'Saniyede bir vuruş.' }, { ad: '♩ = 90', bpm: 90, not: 'Bir buçuk kat hızlı.' }, { ad: '♩ = 120', bpm: 120, adet: 16, not: 'Saniyede iki vuruş: 60’ın iki katı.' }], 'Sırayla dinle: 60, 90, 120.');
      }, 'Tempo, sesin yüksekliğini de gürlüğünü de değiştirmez. Hızlı çalan bir parça daha tiz ya da daha gür olmak zorunda değildir.') },
      { baslik: 'Tempo terimleri', metin: '<p>Notaların başında tempo İtalyanca bir sözcükle de yazılabilir: <strong>Adagio</strong> ağır, <strong>Andante</strong> yürüyüş hızında, <strong>Allegro</strong> çabuk demektir.</p>', govde: function (g, t) {
        metroAlan(t, M.TEMPO.map(function (x) { var b = Math.round((x.a + x.b) / 2); return { ad: x.ad, bpm: b, adet: Math.round(b / 9), not: '<strong>' + x.ad + '</strong>: ' + x.anlam + ', yaklaşık ' + x.a + '–' + x.b + '.' }; }), 'Bir terime dokun, hızını duy.');
      } },
      { baslik: 'Vuruşu içinden sürdür', metin: '<p>Sınavda metronom yoktur; <strong>vuruşu içinden</strong> saymalısın. Metronom bir süre susacak: saymayı bırakma, geri geldiğinde onunla aynı anda olup olmadığına bak.</p>', govde: notlu(function (g, t) {
        function s(b, n) { return { ad: '♩ = ' + b + ' · ' + n + ' vuruş sessiz', bpm: b, adet: 8 + n + 4, sessiz: function (i) { return i >= 8 && i < 8 + n; }, not: '8 vuruş sesli, ' + n + ' vuruş sessiz, sonra yeniden sesli.', son: 'Metronom döndüğünde saydığın vuruşla çakıştı mı?' }; }
        metroAlan(t, [s(80, 4), s(80, 8), s(66, 8)], 'Önce 4 vuruşluk sessizlikle başla.');
      }, '<strong>Yavaş olan daha zordur:</strong> boşluk uzadıkça tahminin kayar. 66’da zorlanırsan her vuruşu içinden ikiye böl: “bir-ve, iki-ve”.') },
      { baslik: 'Birlikte vur ve gecikme ayarı', metin: '<p>Metronomla birlikte vur. Hep aynı miktarda geç görünüyorsan bunun nedeni <strong>cihazının ses gecikmesi</strong> olabilir (özellikle kablosuz kulaklıkta). “Gecikmeyi ayarla” bunu testlerden düşer.</p>', govde: function (g, t) {
        var T = t.tahta(); T.kap.innerHTML = '<div class="metro"><div class="metro-sayi"><span>♩ = 80</span></div>' + lambaHtml(4) + '</div>'; T.yaz('▶ ile başlat, ışıkla birlikte vur.');
        var metro = null, vur = [], d = t.blok(''), bilgi = t.blok('', 'q-serit'), son = null;
        var alan = t.canli(M.VurusAlani.kur(d, { etiket: 'Metronomla birlikte vur', sesli: false, vur: function (x) { if (metro && metro.calisiyor) { vur.push(x); alan.yaz(String(vur.length), 'vuruş'); } } }));
        T.dugme('▶ Başlat', function () { vur = []; son = null; ay.disabled = true; bilgi.textContent = ''; metro = Z.metronom({ bpm: 80, vurgu: [3, 1, 1, 1], adet: 17, kare: function (i) { yak(T.kap, i); }, durdu: olc }); });
        var ay = T.dugme('Gecikmeyi ayarla', function () { var e = M.depo.oku('vurus-gecikme', 0) || 0, y = M.clamp(Math.round(e + son), -80, 350); M.depo.yaz('vurus-gecikme', y); T.yaz('Gecikme payı ' + y + ' ms olarak kaydedildi. Bir kez daha deneyip denetle.'); ay.disabled = true; });
        T.dugme('Ayarı sıfırla', function () { M.depo.yaz('vurus-gecikme', 0); T.yaz('Gecikme payı sıfırlandı.'); }); ay.disabled = true;
        function olc() {
          yak(T.kap, -1); if (vur.length < 6 || !metro) { T.yaz('En az 6 vuruş gerekli; bir kez daha dene.'); return; }
          var z = metro.zamanlar.map(function (x) { return x.t; }), fark = vur.map(function (v) { var en = 9; z.forEach(function (q) { if (Math.abs(v - q) < Math.abs(en)) en = v - q; }); return en * 1000; }).sort(function (a, b) { return a - b; });
          son = fark[Math.floor(fark.length / 2)]; ay.disabled = Math.abs(son) < 15;
          T.yaz('Ortanca farkın: <strong>' + Math.abs(Math.round(son)) + ' ms ' + (son < 0 ? 'erken' : 'geç') + '</strong>.' + (Math.abs(son) < 15 ? ' Ayara gerek yok.' : ' Vuruşun düzenliyse bu farkı “Gecikmeyi ayarla” ile düşebilirsin.')); alan.yaz('Metronomla birlikte vur', 'Boşluk tuşu, fare ya da parmak');
        }
      } }
    ] });
  }

  var kabuk = M.ModulKabugu.kur({ kesfet: kesfet, ogren: ogren, test: function (panel) {
    M.TestAkisi.kur(panel, { on: 'vurus', modul: 'vurus-tempo', enst: false, kabuk: function () { return kabuk; },
      seviyeler: [{ ad: 'Temel', not: 'Metronom hep duyulur' }, { ad: 'Orta', not: 'Metronom yarıda susar' }, { ad: 'İleri', not: 'Vuruş tümüyle sende' }],
      yonerge: { test: 'Bazı sorularda vuruşa eşlik eder, bazılarında tempoyu dinleyip seçersin.' },
      mesaj: ['Harika! Vuruşu sağlam tutuyor, hızları kulağınla ayırıyorsun.', 'İyi gidiyorsun. Kaçırdığın vuruşlarda ayağınla nabzı tutmayı dene.', 'Öğren sekmesindeki “Vuruşu içinden sürdür” adımını birkaç kez tekrarla.'] });
  } }, { kesfet: 'Tempoyu ayarla, dinle; istersen kendi vuruşundan tempoyu ölç.', ogren: 'Beş adımda vuruşu, tempoyu, terimleri ve içinden saymayı öğren.' });
  void R;
})(window.MHA);
