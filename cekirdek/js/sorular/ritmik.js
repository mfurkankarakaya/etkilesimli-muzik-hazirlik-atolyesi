/* Ritmik modüllerin soru türleri (modül testleri ve Sınav Simülasyonu ortak kullanır). Bkz. arayuz/soru-alani.js */
(function (M) {
  'use strict';
  var R = M.Ritim, Z = M.Zaman, C = M.RENK, S = M.Soru;
  function pick(a) { return M.pick(a); }
  function bpmSec(a, b) { return a + M.rnd(Math.floor((b - a) / 2) + 1) * 2; }
  /* şıkları karıştırır; ilk öğe doğrudur → { ops, dogru } */
  function karistir(dogruOp, digerleri) { var l = M.shuffle([dogruOp].concat(digerleri)); return { ops: l, dogru: l.indexOf(dogruOp) }; }
  /* türü art arda ikiden fazla getirmez, soruları dengeli dağıtır */
  function turSec(turler, onceki) {
    var t, d = 0; do { t = pick(turler); d++; } while (onceki && onceki.tip === t && turler.length > 1 && d < 6);
    return t;
  }
  M.RitmikOrtak = {
    /* Vurgulu ölçü sesi: kuvvetli = düm, yarı kuvvetli = tek, zayıf = hafif tık. bpm dörtlüğe göredir. */
    vurguOlaylari: function (olcu, say, bpm, sekizlik) {
      var ol = R.OLCU[olcu], sn = 60 / bpm / R.TIK, out = [];
      for (var i = 0; i < say; i++) {
        var t = i * ol.tik;
        ol.grup.forEach(function (g, j) {
          var v = ol.vurgu[j];
          out.push({ t: t * sn, tini: v === 3 ? 'dum' : v === 2 ? 'tek' : 'klik', v: v === 3 ? 1 : v === 2 ? 0.85 : 0.75, vurus: i * ol.grup.length + j });
          if (sekizlik) for (var k = 12; k < g; k += 12) out.push({ t: (t + k) * sn, tini: 'klik', v: 0.45 });
          t += g;
        });
      }
      return { olaylar: out, sure: say * ol.tik * sn, sn: sn };
    },
    karistir: karistir
  };

  /* Metronom ölçeğindeki yaygın terim aralıkları (mekanik metronomların üzerindeki ölçek). Aralıklar kaynaklara göre biraz değişir. */
  M.TEMPO = [
    { ad: 'Largo', a: 40, b: 60, anlam: 'çok ağır, geniş' }, { ad: 'Adagio', a: 66, b: 76, anlam: 'ağır' }, { ad: 'Andante', a: 76, b: 108, anlam: 'yürüyüş hızında' },
    { ad: 'Moderato', a: 108, b: 120, anlam: 'orta hızda' }, { ad: 'Allegro', a: 120, b: 168, anlam: 'çabuk, neşeli' }, { ad: 'Presto', a: 168, b: 200, anlam: 'çok çabuk' }
  ];

  /* ================= R01 · Vuruş ve Tempo ================= */
  S['vurus-tempo'] = {
    uret: function (sv, onceki) {
      var tip = turSec(['uyum', 'uyum', 'karsilastir', 'terim'], onceki), q = { tip: tip };
      if (tip === 'uyum') { q.alt = sv === 2 ? 'Sessiz vuruş' : 'Vuruşa uyum'; q.bpm = bpmSec([60, 54, 50][sv], [96, 126, 144][sv]); q.sesli = [12, 8, 4][sv]; }
      else if (tip === 'karsilastir') {
        q.alt = 'Tempo karşılaştırma'; q.b1 = bpmSec(66, 116);
        q.fark = pick([-1, 0, 1]); q.oran = [1.35, 1.2, 1.12][sv]; q.b2 = q.fark > 0 ? Math.round(q.b1 * q.oran) : q.fark < 0 ? Math.round(q.b1 / q.oran) : q.b1;
      } else {
        q.alt = 'Tempo terimleri'; var T = M.TEMPO, i = M.rnd(T.length); if (onceki && onceki.i === i) i = (i + 1) % T.length;
        q.i = i; q.bpm = Math.round((T[i].a + T[i].b) / 2);
        /* bitişik aralıklar kulakla ayırt edilemeyeceğinden şıklarda en az bir basamak uzakta terimler bulunur */
        var uz = T.filter(function (_, j) { return Math.abs(j - i) >= 2; }), k = karistir(T[i], M.shuffle(uz).slice(0, 2)); q.ops = k.ops; q.dogru = k.dogru;
      }
      return q;
    },
    goster: function (q, a) {
      if (q.tip === 'uyum') return uyum(q, a);
      if (q.tip === 'karsilastir') {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>1 · 2</b><span>İki tempo art arda çalınır</span></div>';
        a.gb('İkinci tempo birinciye göre nasıl?');
        a.dinle(function () {
          var o = [], t = 0, i; for (i = 0; i < 5; i++) { o.push({ t: t, tini: i ? 'klik' : 'klikG' }); t += 60 / q.b1; }
          t += 0.9; for (i = 0; i < 5; i++) { o.push({ t: t, tini: i ? 'klik' : 'klikG' }); t += 60 / q.b2; }
          Z.cal(o, { sure: t });
        });
        a.secenekler([{ ad: 'Daha yavaş' }, { ad: 'Aynı' }, { ad: 'Daha hızlı' }], q.fark + 1, { kol: 3, sonra: function (i, ok) { return (ok ? 'Doğru. ' : 'Doğrusu: ' + ['daha yavaş', 'aynı', 'daha hızlı'][q.fark + 1] + '. ') + 'Birinci ♩ = ' + q.b1 + ', ikinci ♩ = ' + q.b2 + '.'; } });
        return;
      }
      a.porteKap.innerHTML = '<div class="q-gizli"><b>♩ = ' + q.bpm + '</b><span>Bu hıza hangi terim uyar?</span></div>'; a.gb('Tempoyu dinle, uygun terimi seç.');
      a.dinle(function () { var o = []; for (var i = 0; i < 8; i++) o.push({ t: i * 60 / q.bpm, tini: i % 4 ? 'klik' : 'klikG' }); Z.cal(o, { sure: 8 * 60 / q.bpm }); });
      a.secenekler(q.ops.map(function (t) { return { ad: t.ad, alt: t.anlam }; }), q.dogru, { kol: 3, sonra: function (i, ok) { var t = M.TEMPO[q.i]; return (ok ? 'Doğru: ' : 'Doğrusu: ') + t.ad + ' (yaklaşık ' + t.a + '–' + t.b + '), ' + t.anlam + '.'; } });
    }
  };
  function uyum(q, a) {
    var ON = 4, N = 8, birim = 60 / q.bpm, vur = [], bek = null, metro = null, alan;
    a.porteKap.innerHTML = '<div class="q-gizli"><b>♩ = ' + q.bpm + '</b><span>4 vuruş dinle, sonra 8 vuruş boyunca birlikte vur</span><div class="metro-lamba"><i class="guclu"></i><i></i><i></i><i></i></div><small>' + (q.sesli < 12 ? 'Metronom ' + (q.sesli - 4 ? q.sesli - 4 + ' vuruş sonra' : 'ön sayımdan sonra') + ' susar; vuruşu içinden sürdür.' : 'Metronom baştan sona duyulur.') + '</small></div>';
    var lam = M.$$('.metro-lamba i', a.porteKap), d = a.ekle('<div class="q-vurus"></div><div class="q-serit"></div>');
    a.gb('Hazır olunca “Başlat”a bas; 5. vuruşta sen de başla.');
    alan = a.canli(M.VurusAlani.kur(M.$('.q-vurus', d), { etiket: 'Önce “Başlat”', alt: '', sesli: false, vur: function (t) { if (bek && t > bek[0] - birim * 0.5) { vur.push(t); alan.yaz(String(Math.min(vur.length, N)) + ' / ' + N, 'vuruş'); } } }));
    alan.ac(false);
    var bs = a.dugme('▶ Başlat', function () {
      bs.disabled = true; vur = []; bek = null; alan.ac(true); alan.yaz('Dinle…', '5. vuruşta başla');
      metro = Z.metronom({ bpm: q.bpm, vurgu: [3, 1, 1, 1], adet: ON + N + 1, sessiz: function (i) { return i >= q.sesli; },
        kare: function (i) {
          if (!bek && metro) { var z = metro.zamanlar[0]; bek = []; for (var k = 0; k < N; k++) bek.push(z.t + (ON + k) * birim); }
          lam.forEach(function (l, j) { l.classList.toggle('yan', i >= 0 && i % 4 === j && i < q.sesli); });
        }, durdu: function () { if (!a.kilit && bek) degerlendir(); } });
    });
    function degerlendir() {
      alan.ac(false); lam.forEach(function (l) { l.classList.remove('yan'); });
      if (!vur.length) { bs.disabled = false; alan.yaz('Vuruş duyulmadı', '“Başlat” ile yeniden dene'); return; }
      /* cihaz gecikmesi için en çok 40 ms’lik sabit kayma bağışlanır */
      var ham = R.puanla(bek, vur, { birim: birim, serbest: false }), kay = M.clamp(ham.ort, -0.04, 0.04), s = R.puanla(bek, vur.map(function (v) { return v - kay; }), { birim: birim, serbest: false });
      var ms = Math.round(ham.ort * 1000);
      alan.yaz(a.sinav ? 'Kaydedildi' : '%' + Math.round(s.puan * 100), a.sinav ? '' : 'vuruşa uyum');
      if (!a.sinav) M.$('.q-serit', d).innerHTML = M.VurusSerit(bek, s);
      a.sonuc({ puan: s.puan, metin: s.durum.filter(function (x) { return x !== 'kacti'; }).length + ' / ' + N + ' vuruş yerinde. Ortalama ' + (Math.abs(ms) < 8 ? 'tam zamanında' : Math.abs(ms) + ' ms ' + (ms < 0 ? 'erken' : 'geç')) + '; dağılım ±' + Math.round(ham.yayilma * 1000) + ' ms.' });
    }
    a.onay(function () { if (!bs.disabled) bs.click(); });
  }

  /* ================= Ayraç yerleştirme (ölçü çizgisi / vuruş grubu) ================= */
  function ayracSoru(a, o) {
    /* o: { olaylar (tek dizi), olcu, dogru: [k…], kirissiz, ad, kontrolMetni } */
    var sec = {}, D = {}; o.dogru.forEach(function (k) { D[k] = 1; });
    var p = a.ritim({ olculer: [o.olaylar], olcu: o.olcu, cizgisiz: true, kirissiz: !!o.kirissiz, bitis: o.bitis !== false, aciklama: 'Ritim: ' + R.yaz(o.olaylar),
      tikla: function (b) { if (a.kilit || b.ara === 0) return; if (sec[b.ara]) delete sec[b.ara]; else sec[b.ara] = C.mavi; ciz(); } });
    var d = a.ekle('<div class="ezgi-eylem"><button type="button" class="dugme-ince" data-is="sil">✕ Temizle</button><button type="button" class="dugme dugme--kat" data-is="onay" disabled>Cevabı onayla</button><span class="tahta-ipucu"></span></div>');
    function ciz() { p.guncelle({ ayraclar: sec }); var n = Object.keys(sec).length; M.$('[data-is="onay"]', d).disabled = a.kilit || !n; M.$('.tahta-ipucu', d).textContent = n ? n + ' ' + o.ad + ' koydun.' : 'İki notanın arasına dokun; yeniden dokununca kalkar.'; }
    function onay() {
      if (a.kilit || !Object.keys(sec).length) return;
      var ok = 0, yan = 0, r = {};
      Object.keys(sec).forEach(function (k) { if (D[k]) { ok++; r[k] = C.yesil; } else { yan++; r[k] = C.kirmizi; } });
      if (!a.sinav) { o.dogru.forEach(function (k) { if (!r[k]) r[k] = C.turuncu; }); p.guncelle({ ayraclar: r }); }
      a.sonuc({ puan: M.clamp((ok - yan) / o.dogru.length, 0, 1), metin: (ok === o.dogru.length && !yan ? 'Doğru! ' : ok + ' / ' + o.dogru.length + ' ' + o.ad + ' yerinde' + (yan ? ', ' + yan + ' yanlış yerde' : '') + '. Turuncu: koymadığın yer. ') + (o.son || ''), otomatik: 2600 });
      M.$$('button', d).forEach(function (b) { b.disabled = true; });
    }
    M.$('[data-is="sil"]', d).addEventListener('click', function () { if (!a.kilit) { sec = {}; ciz(); } });
    M.$('[data-is="onay"]', d).addEventListener('click', onay); a.onay(onay); ciz();
  }
  M.RitmikOrtak.ayracSoru = ayracSoru;
  /* ölçülerin birleşme noktaları (düz sıra) */
  function olcuSinirlari(r) { var k = 0, out = []; r.forEach(function (o, i) { k += o.length; if (i < r.length - 1) out.push(k); }); return out; }
  M.RitmikOrtak.olcuSinirlari = olcuSinirlari;

  /* ================= R02 · Ölçü ve Usul Algısı ================= */
  var DARP = { '2/4': ['Nim Sofyan', 'düm – tek'], '3/4': ['Semai', 'düm – tek – tek'], '4/4': ['Sofyan', 'düm – te – ke (2 + 1 + 1)'] };
  M.RitmikOrtak.DARP = DARP;
  /* Ölçüyü ezgiyle duyurur: kuvvetli zamanda pes temel ses, ötekilerde akor sesleri */
  M.RitmikOrtak.eslik = function (olcu, say, bpm) {
    var ol = R.OLCU[olcu], sn = 60 / bpm / R.TIK, out = [];
    for (var i = 0; i < say; i++) { var t = i * ol.tik; ol.grup.forEach(function (g, j) {
      var v = ol.vurgu[j], m = v === 3 ? [48] : v === 2 ? [55, 64] : [64, 67];
      m.forEach(function (x) { out.push({ t: t * sn, midi: x, sure: g * sn * 0.7, v: v === 3 ? 1 : v === 2 ? 0.7 : 0.45 }); }); t += g; }); }
    return { olaylar: out, sure: say * ol.tik * sn };
  };
  S['olcu-usul'] = {
    uret: function (sv, onceki) {
      var tip = turSec(sv === 0 ? ['duy', 'duy', 'cizgi'] : ['duy', 'cizgi', 'cizgi', 'bilgi'], onceki), q = { tip: tip }, ids = ['2/4', '3/4', '4/4'];
      q.olcu = pick(onceki && onceki.tip === tip && onceki.olcu ? ids.filter(function (x) { return x !== onceki.olcu; }) : ids);
      if (tip === 'duy') { q.alt = 'Ölçüyü duyma'; q.bpm = bpmSec(84, [104, 120, 132][sv]); q.bic = sv === 0 ? 'vurgu' : sv === 1 ? pick(['vurgu', 'eslik']) : 'eslik'; }
      else if (tip === 'cizgi') {
        q.alt = 'Ölçü çizgisi yerleştirme'; q.say = q.olcu === '4/4' ? [2, 3, 3][sv] : [3, 4, 4][sv];
        q.r = R.uret({ olcu: q.olcu, hucre: ['temel', 'orta', 'noktali'][sv], say: q.say, uzun: 45 });
      } else {
        q.alt = 'Usul ve vurgu bilgisi'; var b = pick(['usul', 'vurgu', 'pay', 'zaman']), D = DARP[q.olcu], ol = R.OLCU[q.olcu], k;
        if (b === 'usul') { q.soru = D[0] + ' usulü kaç zamanlıdır?'; k = karistir(ol.ust + ' zamanlı', ['2 zamanlı', '3 zamanlı', '4 zamanlı', '5 zamanlı'].filter(function (x) { return x !== ol.ust + ' zamanlı'; }).slice(0, 3)); q.ac = D[0] + ' ' + ol.ust + ' zamanlıdır; darpları ' + D[1] + '.'; }
        else if (b === 'vurgu') { q.olcu = '4/4'; q.soru = '4/4’lük ölçüde yarı kuvvetli zaman hangisidir?'; k = karistir('3. zaman', ['1. zaman', '2. zaman', '4. zaman']); q.ac = '1. zaman kuvvetli, 3. zaman yarı kuvvetli, 2. ve 4. zamanlar zayıftır.'; }
        else if (b === 'pay') { q.soru = ol.ad + '’lük ölçüde alttaki 4 neyi gösterir?'; k = karistir('Birim notanın dörtlük olduğunu', ['Ölçüde dört vuruş olduğunu', 'Dört ölçü çalınacağını', 'Temponun 4 olduğunu']); q.ac = 'Alttaki sayı birim notayı (4 = dörtlük), üstteki sayı bir ölçüde kaç birim olduğunu gösterir.'; }
        else { q.soru = ol.ad + '’lük bir ölçü en çok kaç sekizlik alır?'; k = karistir(String(ol.ust * 2), M.shuffle(['3', '4', '6', '8', '12'].filter(function (x) { return x !== String(ol.ust * 2); })).slice(0, 3)); q.ac = ol.ust + ' dörtlük = ' + ol.ust * 2 + ' sekizlik.'; }
        q.ops = k.ops; q.dogru = k.dogru;
      }
      return q;
    },
    goster: function (q, a) {
      var ol = R.OLCU[q.olcu];
      if (q.tip === 'duy') {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>?</b><span>Kuvvetli zaman kaç vuruşta bir geliyor?</span></div>'; a.gb('4 ölçü çalınır. Ölçü hangisi?');
        a.dinle(function () { var e = q.bic === 'eslik' ? M.RitmikOrtak.eslik(q.olcu, 4, q.bpm) : M.RitmikOrtak.vurguOlaylari(q.olcu, 4, q.bpm); Z.cal(e.olaylar, { sure: e.sure }); });
        a.secenekler(['2/4', '3/4', '4/4'].map(function (x) { return { ad: x, alt: R.OLCU[x].kisa }; }), ['2/4', '3/4', '4/4'].indexOf(q.olcu), { kol: 3, sonra: function (i, ok) {
          if (!a.sinav) { a.porteKap.innerHTML = ''; a.ritim({ olculer: [ol.grup.map(function () { return { b: 4, n: 0 }; }), ol.grup.map(function () { return { b: 4, n: 0 }; })], olcu: q.olcu, etiket: function (k) { return { 3: 'K', 2: 'yk', 1: 'z' }[ol.vurgu[k % ol.grup.length]]; } }); a.cap('K: kuvvetli · yk: yarı kuvvetli · z: zayıf'); }
          return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.olcu + '. Kuvvetli zaman ' + ol.ust + ' vuruşta bir' + (q.olcu === '4/4' ? ', arada 3. vuruşta yarı kuvvetli zaman' : '') + ' duyuldu.'; } });
      } else if (q.tip === 'cizgi') {
        a.gb('Ölçü ' + ol.ad + '. Ölçü çizgilerini yerine koy (' + (q.say - 1) + ' çizgi).');
        ayracSoru(a, { olaylar: [].concat.apply([], q.r), olcu: q.olcu, dogru: olcuSinirlari(q.r), ad: 'çizgi', son: 'Her ölçünün toplamı ' + ol.ust + ' dörtlük olmalı.' });
        a.cap('Toplamı say: her ' + ol.ust + ' dörtlükte bir çizgi');
      } else {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>' + ol.ad + '</b><span>' + q.soru + '</span></div>'; a.gb(q.soru);
        a.secenekler(q.ops.map(function (x) { return { ad: x }; }), q.dogru, { kol: 2, sonra: function (i, ok) { return (ok ? 'Doğru. ' : 'Doğrusu: ' + q.ops[q.dogru] + '. ') + q.ac; } });
      }
    }
  };

  /* ================= R03 · Nota ve Sus Değerleri ================= */
  var DEG = { 0: ['1', '2', '4', '8', 'r2', 'r4', 'r8'], 1: ['1', '2', '4', '8', '16', 'r1', 'r2', 'r4', 'r8', 'r16', '2.', '4.'], 2: ['16', '2.', '4.', '8.', 'r1', 'r2', 'r4', 'r8', 'r16', 'r4.', 'r8.'] };
  S['nota-sus'] = {
    uret: function (sv, onceki) {
      var tip = turSec(['ad', 'denk', 'tamamla', 'tamamla'], onceki), q = { tip: tip }, d, k, i;
      if (tip === 'ad') {
        q.alt = 'Simge tanıma'; d = DEG[sv].filter(function (x) { return !onceki || x !== onceki.d; }); q.d = pick(d); var e = R.oku(q.d)[0];
        var ben = R.ad(e), dig = M.shuffle(['1', '2', '4', '8', '16', 'r1', 'r2', 'r4', 'r8', 'r16', '2.', '4.', '8.', 'r4.'].filter(function (x) { var y = R.oku(x)[0]; return x !== q.d && (y.s === e.s || y.b === e.b); })).slice(0, 3);
        k = karistir(ben, dig.map(function (x) { return R.ad(R.oku(x)[0]); }));
      } else if (tip === 'denk') {
        q.alt = 'Süre denkliği'; var aday = [];
        (sv === 0 ? ['1', '2', '4'] : sv === 1 ? ['1', '2', '2.', '4', '4.'] : ['1', '2.', '4.', '8.', 'r2', 'r4.']).forEach(function (x) { [2, 4, 8, 16].forEach(function (b) { var t = R.tik(R.oku(x)[0]) / R.DEGER[b].tik; if (t >= 2 && t === Math.round(t) && !(sv === 0 && b === 16)) aday.push([x, b, t]); }); });
        do { i = pick(aday); } while (onceki && onceki.aday && onceki.aday[0] === i[0] && onceki.aday[1] === i[1]);
        q.aday = i; q.d = i[0];
        k = karistir(String(i[2]), M.shuffle([2, 3, 4, 6, 8, 12, 16].filter(function (x) { return x !== i[2]; })).slice(0, 3).map(String));
      } else {
        q.alt = 'Ölçü tamamlama'; q.olcu = pick(sv === 0 ? ['2/4', '3/4', '4/4'] : ['3/4', '4/4']);
        var izin = sv === 0 ? ['2', '4', '8', 'r4', 'r2'] : sv === 1 ? ['2', '4', '8', '4.', '16', 'r4', 'r8', '2.'] : ['4.', '8.', '8', '16', 'r8', 'r4', 'r16', 'r8.'];
        for (var n = 0; n < 300; n++) {
          var r = R.uret({ olcu: q.olcu, hucre: ['temel', 'orta', 'noktali'][sv], say: 1, kapanis: false, enAz: 2 })[0], j = r.length - 1, son = r[j], kod = R.yaz([son]);
          if (r.length < 3) continue;
          var tt = R.tik(son), uy = izin.filter(function (x) { return R.tik(R.oku(x)[0]) === tt; }); if (!uy.length) continue;
          q.eksik = r.slice(0, j); q.d = pick(uy); void kod;
          var ce = M.shuffle(izin.concat(['2.', '16']).filter(function (x) { return R.tik(R.oku(x)[0]) !== tt; })), kul = {}, sec2 = [];
          ce.forEach(function (x) { var y = R.tik(R.oku(x)[0]); if (!kul[y] && sec2.length < 3) { kul[y] = 1; sec2.push(x); } });
          if (sec2.length < 3) continue;
          k = karistir(q.d, sec2); break;
        }
        if (!k) return S['nota-sus'].uret(sv, onceki);
      }
      q.ops = k.ops; q.dogru = k.dogru; return q;
    },
    goster: function (q, a) {
      var e = R.oku(q.d)[0], ad = R.ad(e);
      if (q.tip === 'tamamla') {
        var ol = R.OLCU[q.olcu], kalan = ol.tik - R.toplam(q.eksik);
        var p = a.ritim({ olculer: [q.eksik], olcu: q.olcu, cizgisiz: true, bitis: false, aciklama: 'Eksik ölçü: ' + R.yaz(q.eksik) }); a.gb('Ölçü ' + ol.ad + '. Ölçüyü hangi değer tamamlar?'); a.cap('Sonda boşluk var: toplamı ' + ol.ust + ' dörtlüğe tamamla');
        a.secenekler(q.ops.map(function (x) { var y = R.oku(x)[0]; return { ad: R.ad(y), html: '<span class="sec-simge">' + M.RitimPorte.simge(y) + '</span><small>' + R.ad(y) + '</small>' }; }), q.dogru, { kol: 4, sonra: function (i, ok) {
          if (!a.sinav) { p.guncelle({ olculer: [q.eksik.concat([e])], bitis: true, renk: function (k) { return k === q.eksik.length ? (ok ? C.yesil : C.turuncu) : null; } }); }
          return (ok ? 'Doğru: ' : 'Doğrusu: ') + ad + '. Eksik süre ' + M.RitimYazici.kalanAd(kalan) + ' idi.'; } });
        return;
      }
      a.porteKap.innerHTML = '<div class="q-gizli q-simge">' + M.RitimPorte.simge(e) + (q.tip === 'denk' ? '<span>' + ad + ' = kaç ' + R.DEGER[q.aday[1]].ad.toLocaleLowerCase('tr') + '?</span>' : '') + '</div>';
      a.gb(q.tip === 'ad' ? 'Bu simgenin adı nedir?' : ad + ' süresi kaç ' + R.DEGER[q.aday[1]].ad.toLocaleLowerCase('tr') + ' eder?');
      a.secenekler(q.ops.map(function (x) { return { ad: x }; }), q.dogru, { kol: q.tip === 'ad' ? 2 : 4, sonra: function (i, ok) {
        return (ok ? 'Doğru: ' : 'Doğrusu: ') + (q.tip === 'ad' ? ad + '.' : ad + ' = ' + q.aday[2] + ' ' + R.DEGER[q.aday[1]].ad.toLocaleLowerCase('tr') + '.') + (e.n ? ' Nokta, süreyi yarısı kadar uzatır.' : ''); } });
    }
  };

  /* ================= R04 · Ritim Tekrarı ================= */
  var TEKRAR = [
    [['2/4', 'temel', 2], ['4/4', 'temel', 1], ['3/4', 'temel', 1], ['3/4', 'temel', 2]],
    [['4/4', 'orta', 2], ['3/4', 'orta', 2], ['2/4', 'orta', 4]],
    [['4/4', 'noktali', 2], ['2/4', 'noktali', 4], ['4/4', 'orta', 4], ['3/4', 'noktali', 4]]
  ];
  S['ritim-tekrari'] = {
    uret: function (sv, onceki, ayar) {
      var t; if (ayar && ayar.kalip) t = ayar.kalip; else do { t = pick(TEKRAR[sv]); } while (onceki && onceki.t === t);
      return { t: t, olcu: t[0], alt: t[2] <= 1 ? '1 ölçülük kalıp' : t[2] + ' ölçülük kalıp', bpm: bpmSec([76, 72, 72][sv], [92, 92, 88][sv]), r: R.uret({ olcu: t[0], hucre: t[1], say: t[2], enAz: t[2] < 2 ? 4 : 6, enCok: sv === 0 ? 9 : 18 }) };
    },
    goster: function (q, a) { a.gb('Ritmi dinle, sonra aynısını vur.'); a.vurus(q); }
  };

  /* Yanlış seçilen yazılışta iki ritmin ilk ayrıldığı vuruşu söyler (basit ölçüler: vuruş = dörtlük) */
  function ritimFarki(q) {
    return function (i, ok) {
      if (ok) return '';
      var ol = R.OLCU[q.olcu], b = ol.grup[0], A = R.baslangiclar(q.r), B = R.baslangiclar(q.ops[i]);
      function vurusta(l, v) { return l.filter(function (x) { return Math.floor(x.t / b) === v; }).map(function (x) { return x.t + ':' + x.sure; }); }
      function say(n) { return n ? n + ' ses başlıyor' : 'yeni ses başlamıyor'; }
      for (var v = 0; v < ol.grup.length * q.r.length; v++) {
        var x = vurusta(A, v), y = vurusta(B, v);
        if (x.join() === y.join()) continue;
        return 'Duyduğun ritim yeşil çerçeveli. İlk fark ' + (Math.floor(v / ol.grup.length) + 1) + '. ölçü, ' + (v % ol.grup.length + 1) + '. vuruş: ' +
          (x.length === y.length ? 'ses sayısı aynı ama süreleri farklı.' : 'duyduğunda ' + say(x.length) + ', seçtiğinde ' + say(y.length) + '.');
      }
      return '';
    };
  }

  /* ================= R05 · Ritim Dikte ================= */
  var DIKTE = [
    { say: { '2/4': 2, '3/4': 1, '4/4': 1 }, h: 'temel', deg: ['2', '4', '8'] },
    { say: { '2/4': 2, '3/4': 2, '4/4': 2 }, h: 'orta', deg: ['2', '4', '8', '16', 'r4', 'r8'] },
    { say: { '2/4': 4, '3/4': 2, '4/4': 2 }, h: 'noktali', deg: ['2', '4.', '4', '8.', '8', '16', 'r4', 'r8'] }
  ];
  M.RitmikOrtak.DIKTE = DIKTE;
  function dikteCal(q, porte, renk) { return function () { Z.ritimCal(q.r, { olcu: q.olcu, bpm: q.bpm, midi: 67, sayim: 1, metronom: true, porte: porte && porte(), renk: renk && renk() }); }; }
  S['ritim-dikte'] = {
    uret: function (sv, onceki) {
      var d = DIKTE[sv], tip = turSec(['sec', 'yaz', 'yaz'], onceki), olcu = pick(['2/4', '3/4', '4/4']), q = { tip: tip, olcu: olcu, bpm: bpmSec(66, 84), deg: d.deg };
      for (var n = 0; n < 50; n++) {
        q.r = R.uret({ olcu: olcu, hucre: d.h, say: d.say[olcu], onceki: onceki && onceki.olcu === olcu ? onceki.r : null, enAz: 3 });
        if (tip === 'yaz') break;
        var c = R.celdiriciler(q.r, R.OLCU[olcu], d.h, 3); if (!c) continue;
        q.ops = M.shuffle([q.r].concat(c)); q.dogru = q.ops.indexOf(q.r); break;
      }
      q.alt = tip === 'sec' ? 'Doğru yazılışı seçme' : 'Ritmi yazma'; return q;
    },
    goster: function (q, a) {
      var ol = R.OLCU[q.olcu];
      if (q.tip === 'sec') {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>' + ol.ad + '</b><span>' + q.r.length + ' ölçü çalınır; doğru yazılışı seç</span></div>'; a.gb('Bir ölçü sayımdan sonra ritim başlar.');
        a.dinle(dikteCal(q)); a.ritimSecenekler(q.ops, q.olcu, q.dogru, { sonra: ritimFarki(q) }); return;
      }
      var p = a.ritim({ olculer: [], olcu: q.olcu, sayim: true, bitis: false, aciklama: 'Yazdığın ritim' }), renk = null, d = a.ekle('');
      var y = M.RitimYazici.kur(d, { olcu: q.olcu, say: q.r.length, degerler: q.deg, degisti: function (o, tam) { p.guncelle({ olculer: o, bitis: tam }); on.disabled = !tam; } });
      var on = document.createElement('button'); on.type = 'button'; on.className = 'dugme dugme--kat'; on.textContent = 'Cevabı onayla'; on.disabled = true; M.$('.palet-eylem', d).appendChild(on);
      a.gb(ol.ad + ', ' + q.r.length + ' ölçü. Bir ölçü sayımdan sonra başlar; duyduğunu yaz.');
      a.dinle(dikteCal(q, function () { return a.kilit && !a.sinav ? p : null; }, function () { return renk; }));
      function onay() {
        if (a.kilit || !y.tam) return;
        var ben = R.baslangiclar(y.olculer), dog = R.baslangiclar(q.r), H = {}; ben.forEach(function (x) { H[x.t] = x.sure; });
        var ok = dog.filter(function (x) { return H[x.t] === x.sure; }).length, puan = ok / Math.max(dog.length, ben.length), hep = R.esit(y.olculer, q.r);
        if (hep) puan = 1;
        if (!a.sinav) {
          var kd = {}; dog.forEach(function (x) { kd[x.k] = H[x.t] === x.sure; });
          renk = function (k, e) { return e.s ? null : kd[k] === undefined ? null : kd[k] ? C.yesil : C.turuncu; };
          var yazdigin = y.olculer; p.guncelle({ olculer: q.r, bitis: true, renk: renk });
          if (!hep) { var k = a.ekle('<p class="q-yan">Senin yazdığın:</p><div class="tahta tahta--ince"><div></div></div>'); a.ritim({ olculer: yazdigin, olcu: q.olcu }, M.$('.tahta div', k)); }
        }
        y.kilitle(true); on.disabled = true;
        a.sonuc({ puan: puan, metin: hep ? 'Doğru! Ritmi eksiksiz yazdın.' : ok + ' / ' + dog.length + ' nota yeri ve süresiyle doğru. Üstte doğru ritim var; turuncu notaları yeniden dinle.' });
      }
      on.addEventListener('click', onay); a.onay(onay);
      a.canli({ yokEt: function () {} });
    }
  };

  /* ================= R06 · Noktalı Ritim ve Senkop ================= */
  function noktaVar(r) { return r.some(function (o) { return o.some(function (e) { return e.n; }); }); }
  S['noktali-senkop'] = {
    uret: function (sv, onceki) {
      var tip = turSec(['oku', 'bul', 'cal'], onceki), olcu = pick(sv === 0 ? ['2/4', '4/4'] : ['2/4', '3/4', '4/4']), say = olcu === '4/4' ? [1, 2, 2][sv] : [2, 2, 4][sv], ol = R.OLCU[olcu], q = { tip: tip, olcu: olcu, bpm: bpmSec([60, 66, 72][sv], [72, 80, 92][sv]) };
      for (var n = 0; n < 80; n++) {
        q.r = R.uret({ olcu: olcu, hucre: 'noktali', say: say, uzun: 65, enAz: 4, onceki: onceki && onceki.olcu === olcu ? onceki.r : null,
          sart: function (r) { var s = R.senkoplar(r, ol).length; return tip === 'bul' ? s === 1 : s > 0 || noktaVar(r); } });
        if (!q.r) continue;
        if (tip !== 'oku') break;
        var c = R.celdiriciler(q.r, ol, 'noktali', 3); if (!c) continue;
        q.ops = M.shuffle([q.r].concat(c)); q.dogru = q.ops.indexOf(q.r); break;
      }
      q.alt = tip === 'oku' ? 'Noktalı ritmi tanıma' : tip === 'bul' ? 'Senkobu bulma' : 'Okuyarak vurma'; return q;
    },
    goster: function (q, a) {
      var ol = R.OLCU[q.olcu];
      if (q.tip === 'oku') {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>' + ol.ad + '</b><span>Hangi yazılış çalındı?</span></div>'; a.gb('Bir ölçü sayımdan sonra ritim başlar.');
        a.dinle(dikteCal(q)); a.ritimSecenekler(q.ops, q.olcu, q.dogru, { sonra: ritimFarki(q) }); return;
      }
      if (q.tip === 'cal') { a.gb('Ritim yazılı. Dinle, sonra okuyarak vur.'); a.vurus(q, { gorunur: true }); return; }
      var hedef = R.senkoplar(q.r, ol)[0], sec = null, p = a.ritim({ olculer: q.r, olcu: q.olcu, sayim: true, aciklama: 'Ritim: ' + q.r.map(R.yaz).join(' | '), tikla: function (b) {
        if (a.kilit) return; var e = R.duz(q.r)[b.k].e; if (e.s) return; sec = b.k; p.guncelle({ renk: function (k) { return k === sec ? C.mavi : null; } }); on.disabled = false; } });
      a.gb('Senkoplu notaya dokun: vuruş arasında başlayıp sonraki vuruşun üzerinden uzayan nota.');
      var d = a.ekle('<div class="ezgi-eylem"><button type="button" class="dugme dugme--kat" disabled>Cevabı onayla</button></div>'), on = M.$('button', d), renk = null;
      a.dinle(function () { Z.ritimCal(q.r, { olcu: q.olcu, bpm: q.bpm, midi: 67, sayim: 1, metronom: true, porte: a.kilit ? p : null, renk: renk }); });
      function onay() {
        if (a.kilit || sec == null) return; var ok = sec === hedef; on.disabled = true;
        if (!a.sinav) { renk = function (k) { return k === hedef ? C.yesil : k === sec ? C.kirmizi : null; }; p.guncelle({ renk: renk }); }
        a.sonuc({ puan: ok ? 1 : 0, metin: (ok ? 'Doğru! ' : 'Senkop yeşil notada. ') + 'Bu nota vuruş arasında başlıyor ve bir sonraki vuruşun üzerinden uzuyor; vurgu yer değiştiriyor.' });
      }
      on.addEventListener('click', onay); a.onay(onay);
    }
  };

  /* ================= R07 · Bileşik ve Aksak Usuller ================= */
  var USUL = [['5/8', '6/8', '7/8'], ['5/8', '6/8', '7/8', '7/8t', '9/8'], ['5/8', '5/8t', '7/8', '7/8t', '9/8', '9/8b', '6/8']];
  function usulAd(id) { var o = R.OLCU[id]; return o.ad + ' (' + o.kisa + ')'; }
  S['bilesik-aksak'] = {
    uret: function (sv, onceki) {
      var tip = turSec(['duy', 'duy', 'grup', 'sinif', 'cal'], onceki), hav = USUL[sv].filter(function (x) { return !onceki || x !== onceki.olcu; }), q = { tip: tip, olcu: pick(hav) }, k;
      q.bpm = bpmSec([92, 100, 108][sv], [108, 126, 144][sv]);
      if (tip === 'duy') {
        q.alt = 'Usulü duyma';
        k = karistir(q.olcu, M.shuffle(USUL[sv].filter(function (x) { return x !== q.olcu; })).slice(0, sv === 0 ? 2 : 3)); q.ops = k.ops; q.dogru = k.dogru;
      } else if (tip === 'grup') { q.alt = 'Vuruş gruplama'; if (R.OLCU[q.olcu].grup.length < 2) q.olcu = '7/8'; }
      else if (tip === 'sinif') { q.alt = 'Ölçü sınıfı'; var id = pick(['2/4', '3/4', '4/4', '6/8', '9/8b', '12/8', '5/8', '7/8', '9/8']); if (onceki && onceki.olcu === id) id = '12/8'; q.olcu = id; q.dogru = ['basit', 'bilesik', 'aksak'].indexOf(R.OLCU[id].tur); }
      else { q.alt = 'Aksak ritmi vurma'; if (q.olcu === '9/8b') q.olcu = '9/8'; q.r = R.uret({ olcu: q.olcu, hucre: sv === 2 ? 'aksakIleri' : 'aksak', say: 2, enAz: 5, enCok: 14 }); }
      return q;
    },
    goster: function (q, a) {
      var ol = R.OLCU[q.olcu];
      function duyur(n) { return function () { var e = M.RitmikOrtak.vurguOlaylari(q.olcu, n || 4, q.bpm, true); Z.cal(e.olaylar, { sure: e.sure }); }; }
      function yazili() { a.porteKap.innerHTML = ''; var e8 = []; for (var i = 0; i < ol.tik / 12; i++) e8.push({ b: 8, n: 0 }); return a.ritim({ olculer: [e8, e8], olcu: q.olcu, gruplar: true }); }
      if (q.tip === 'duy') {
        a.porteKap.innerHTML = '<div class="q-gizli"><b>?</b><span>Kuvvetli vuruşların (düm, tek) arasını say: 2’li mi, 3’lü mü?</span></div>'; a.gb('4 ölçü çalınır. Hangi usul?'); a.dinle(duyur());
        a.secenekler(q.ops.map(function (x) { return { ad: R.OLCU[x].ad, alt: R.OLCU[x].kisa }; }), q.dogru, { kol: q.ops.length, sonra: function (i, ok) { if (!a.sinav) yazili(); return (ok ? 'Doğru: ' : 'Doğrusu: ') + usulAd(q.olcu) + (ol.usul ? ' · ' + ol.usul : '') + (ok ? '.' : '; sen ' + usulAd(q.ops[i]) + ' dedin.'); } });
      } else if (q.tip === 'grup') {
        var e8 = [], t = 0, dog = [], i; for (i = 0; i < ol.ust; i++) e8.push({ b: 8, n: 0 }); ol.grup.forEach(function (g, j) { t += g / 12; if (j < ol.grup.length - 1) dog.push(t); });
        a.gb('Dinle: vurgular nerede? Sekizlikleri vuruş gruplarına ayır.');
        a.dinle(duyur(4)); ayracSoru(a, { olaylar: e8, olcu: q.olcu, dogru: dog, kirissiz: true, ad: 'ayraç', son: 'Gruplama: ' + ol.kisa + (ol.usul ? ' (' + ol.usul + ')' : '') + '.' });
      } else if (q.tip === 'sinif') {
        var e = yazili(); void e; a.gb(ol.ad + ' (' + ol.kisa + ') hangi ölçü sınıfındadır?'); a.dinle(duyur(3), '▶ Dinle');
        a.secenekler([{ ad: 'Basit', alt: 'vuruşlar ikiye bölünür' }, { ad: 'Bileşik', alt: 'vuruşlar üçe bölünür' }, { ad: 'Aksak', alt: '2’li ve 3’lü vuruş karışık' }], q.dogru, { kol: 3, sonra: function (j, ok) {
          return (ok ? 'Doğru: ' : 'Doğrusu: ') + R.TURAD[ol.tur] + '. ' + ({ basit: 'Birim vuruş dörtlüktür ve ikiye bölünür.', bilesik: 'Her vuruş noktalı dörtlüktür ve üç sekizliğe bölünür.', aksak: 'Ölçüde hem 2’li hem 3’lü vuruş var (' + ol.kisa + ').' })[ol.tur]; } });
      } else { a.gb('Ritim yazılı. Grupları hissederek dinle, sonra vur.'); a.vurus(q, { gorunur: true }); }
    }
  };
})(window.MHA);
