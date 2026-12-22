/* Ritim kuramı: nota/sus değerleri, ölçüler, gruplama (kiriş), kalıp üretimi, vuruş puanlama. M.Ritim
   Süre birimi "tik"tir: dörtlük = 24 tik (on altılık 6, noktalı sekizlik 18). Kesirli süre oluşmaz.
   Bir olay: { b: 1|2|4|8|16 (değer), n: 0|1 (nokta), s: bool (sus), bag: bool (sonraki notaya bağlı) }.
   Kısa yazım (oku): "4 8 8 4. r8 2~ 4" → r = sus, . = nokta, ~ = uzatma bağı.
   Ölçü sınıfları (Tuğcular 2017 ve MEB ders kitapları): basit = birim vuruş ikiye bölünür; bileşik = birim vuruş noktalı dörtlük,
   üçe bölünür; aksak = 2’li ve 3’lü vuruşlar bir arada. */
(function (M) {
  'use strict';
  var TIK = 24;
  var DEGER = {
    1:  { b: 1,  tik: 96, ad: 'Birlik',    diger: 'bütün', payda: 1 },
    2:  { b: 2,  tik: 48, ad: 'İkilik',    diger: 'yarım', payda: 2 },
    4:  { b: 4,  tik: 24, ad: 'Dörtlük',   diger: 'çeyrek', payda: 4 },
    8:  { b: 8,  tik: 12, ad: 'Sekizlik',  diger: 'sekizde bir', payda: 8 },
    16: { b: 16, tik: 6,  ad: 'On altılık', diger: 'on altıda bir', payda: 16 }
  };
  var SIRA = [1, 2, 4, 8, 16];

  function tik(e) { return DEGER[e.b].tik * (e.n ? 3 : 2) / 2; }
  function ad(e) { return (e.n ? 'Noktalı ' + DEGER[e.b].ad.toLocaleLowerCase('tr') : DEGER[e.b].ad) + (e.s ? ' sus' : ''); }
  function toplam(liste) { return liste.reduce(function (t, e) { return t + tik(e); }, 0); }
  function oku(metin) {
    return metin.trim().split(/\s+/).filter(Boolean).map(function (p) {
      var m = /^(r?)(16|1|2|4|8)(\.?)(~?)$/.exec(p);
      if (!m) throw new Error('Ritim yazımı: ' + p);
      return { b: +m[2], n: m[3] ? 1 : 0, s: !!m[1], bag: !!m[4] };
    });
  }
  function yaz(liste) { return liste.map(function (e) { return (e.s ? 'r' : '') + e.b + (e.n ? '.' : '') + (e.bag ? '~' : ''); }).join(' '); }
  function kopya(liste) { return liste.map(function (e) { return { b: e.b, n: e.n, s: e.s, bag: e.bag }; }); }

  /* ---- Ölçüler ----  grup: vuruşların tik uzunlukları · vurgu: 3 kuvvetli, 2 yarı kuvvetli, 1 zayıf */
  var OLCU = {
    '2/4':   { id: '2/4', ust: 2, alt: 4, tur: 'basit',   grup: [24, 24],         vurgu: [3, 1],       kisa: '2 vuruş', usul: 'Nim Sofyan' },
    '3/4':   { id: '3/4', ust: 3, alt: 4, tur: 'basit',   grup: [24, 24, 24],     vurgu: [3, 1, 1],    kisa: '3 vuruş', usul: 'Semai' },
    '4/4':   { id: '4/4', ust: 4, alt: 4, tur: 'basit',   grup: [24, 24, 24, 24], vurgu: [3, 1, 2, 1], kisa: '4 vuruş', usul: 'Sofyan' },
    '6/8':   { id: '6/8', ust: 6, alt: 8, tur: 'bilesik', grup: [36, 36],         vurgu: [3, 2],       kisa: '3+3', usul: 'Yürük Semai' },
    '9/8b':  { id: '9/8b', ust: 9, alt: 8, tur: 'bilesik', grup: [36, 36, 36],    vurgu: [3, 2, 2],    kisa: '3+3+3', usul: null },
    '12/8':  { id: '12/8', ust: 12, alt: 8, tur: 'bilesik', grup: [36, 36, 36, 36], vurgu: [3, 1, 2, 1], kisa: '3+3+3+3', usul: null },
    '5/8':   { id: '5/8', ust: 5, alt: 8, tur: 'aksak',   grup: [24, 36],         vurgu: [3, 2],       kisa: '2+3', usul: 'Türk Aksağı' },
    '5/8t':  { id: '5/8t', ust: 5, alt: 8, tur: 'aksak',  grup: [36, 24],         vurgu: [3, 2],       kisa: '3+2', usul: null },
    '7/8':   { id: '7/8', ust: 7, alt: 8, tur: 'aksak',   grup: [36, 24, 24],     vurgu: [3, 2, 2],    kisa: '3+2+2', usul: 'Devr-i Hindî' },
    '7/8t':  { id: '7/8t', ust: 7, alt: 8, tur: 'aksak',  grup: [24, 24, 36],     vurgu: [3, 2, 2],    kisa: '2+2+3', usul: 'Devr-i Turan' },
    '9/8':   { id: '9/8', ust: 9, alt: 8, tur: 'aksak',   grup: [24, 24, 24, 36], vurgu: [3, 2, 2, 2], kisa: '2+2+2+3', usul: 'Aksak' }
  };
  Object.keys(OLCU).forEach(function (k) {
    var o = OLCU[k];
    o.ad = o.ust + '/' + o.alt; o.tik = o.ust * 96 / o.alt;
  });
  var TURAD = { basit: 'Basit', bilesik: 'Bileşik', aksak: 'Aksak' };

  /* ---- Olay zamanları ---- */
  /* olculer: [[olay…], …] → düz liste: { e, i (ölçü), j (ölçü içi sıra), t (tik, baştan), k (düz sıra) } */
  function duz(olculer) {
    var t = 0, k = 0, out = [];
    olculer.forEach(function (ol, i) { ol.forEach(function (e, j) { out.push({ e: e, i: i, j: j, t: t, k: k++ }); t += tik(e); }); });
    return out;
  }
  /* Duyulan başlangıçlar: sus ve bağla uzayan notalar yeni vuruş değildir. { t, sure } (tik), k: ilk olayın sırası */
  function baslangiclar(olculer) {
    var d = duz(olculer), out = [];
    d.forEach(function (x, i) {
      if (x.e.s) return;
      var once = d[i - 1];
      if (once && once.e.bag && !once.e.s && out.length) { out[out.length - 1].sure += tik(x.e); return; }
      out.push({ t: x.t, sure: tik(x.e), k: x.k });
    });
    return out;
  }
  /* İki ritim kulağa aynı mı? (başlangıç ve süreleri birebir) */
  function esit(a, b) {
    var x = baslangiclar(a), y = baslangiclar(b);
    return x.length === y.length && x.every(function (v, i) { return v.t === y[i].t && v.sure === y[i].sure; });
  }

  /* ---- Kiriş grupları ---- Sekizlik ve on altılıklar yalnızca aynı vuruş içinde birleştirilir; sus kirişi böler. */
  function kirisler(olcu, ol, t0) {
    var sinir = [0], t = t0 || 0, out = [], son = [];
    ol.grup.forEach(function (g) { sinir.push(sinir[sinir.length - 1] + g); });
    function vurus(x) { var o = Math.floor(x / ol.tik), y = x - o * ol.tik; for (var i = 0; i < sinir.length - 1; i++) if (y >= sinir[i] && y < sinir[i + 1]) return o * 100 + i; return -1; }   /* çizgisiz uzun dizilerde ölçü ölçü sayar */
    function kapat() { if (son.length > 1) out.push(son); son = []; }
    var v0 = -1;
    olcu.forEach(function (e, j) {
      var v = vurus(t), kirisli = !e.s && e.b >= 8 && vurus(t + tik(e) - 1) === v;
      if (!kirisli) kapat();
      else { if (son.length && v !== v0) kapat(); son.push(j); v0 = v; }
      t += tik(e);
    });
    kapat();
    return out;
  }
  /* Kuram denetimi: her ölçü tam dolu mu, on altılıktan küçük süre yok mu, ölçü sonunda açık bağ kalmış mı */
  function denetle(olculer, ol) {
    var h = [];
    olculer.forEach(function (o, i) {
      if (toplam(o) !== ol.tik) h.push('Ölçü ' + (i + 1) + ': ' + toplam(o) + ' tik, olması gereken ' + ol.tik);
      o.forEach(function (e, j) {
        if (e.s && e.bag) h.push('Sus bağlanamaz');
        if (e.b === 16 && e.n) h.push('Noktalı on altılık kullanılmaz');
        if (e.bag && i === olculer.length - 1 && j === o.length - 1) h.push('Sonda açık bağ');
      });
    });
    return h;
  }

  /* ---- Kalıp hücreleri ---- anahtar: tik uzunluğu */
  var HUCRE = {
    temel:  { 24: ['4', '4', '8 8'], 48: ['2'] },
    orta:   { 24: ['4', '4', '8 8', '8 8', '16 16 16 16', '8 16 16', '16 16 8', 'r4'], 48: ['2'] },
    noktali:{ 24: ['4', '8 8', '8. 16', '8. 16', '8 16 16'], 48: ['4. 8', '4. 8', '8 4 8', '8 4 8', '2'] },
    aksak:  { 24: ['4', '4', '8 8', '8 8'], 36: ['4.', '4 8', '8 4', '8 8 8', '8 8 8'] },
    aksakIleri: { 24: ['4', '8 8', '8 16 16', '16 16 8'], 36: ['4.', '4 8', '8 4', '8 8 8', '8. 16 8', '8 16 16 8'] }
  };
  function sec(a, rnd) { return a[rnd(a.length)]; }
  /* Bir ölçü üretir: vuruş gruplarını hücrelerle doldurur. 48 tiklik hücre yalnız 1–2. ya da 3–4. vuruşa (basit ölçü) konur. */
  function olcuUret(ol, hucre, rnd, o) {
    var H = HUCRE[hucre], out = [], i = 0;
    while (i < ol.grup.length) {
      var g = ol.grup[i], ikili = ol.tur === 'basit' && H[48] && i % 2 === 0 && i + 1 < ol.grup.length;
      if (ikili && rnd(100) < (o && o.uzun != null ? o.uzun : 30)) { out = out.concat(oku(sec(H[48], rnd))); i += 2; continue; }
      out = out.concat(oku(sec(H[g], rnd))); i++;
    }
    return out;
  }
  /* olcuSay ölçülük ritim. Son ölçü uzun ve net biter; ilk vuruş sus olmaz; baştan sona aynı değer olmaz. */
  function uret(o) {
    var ol = OLCU[o.olcu], rnd = o.rnd || M.rnd, say = o.say || 1;
    for (var d = 0; d < 400; d++) {
      var r = [], i;
      for (i = 0; i < say; i++) r.push(olcuUret(ol, o.hucre, rnd, o));
      if (r[0][0].s) continue;
      var son = r[say - 1], se = son[son.length - 1];
      if (o.kapanis !== false && (se.s || tik(se) < Math.min(24, ol.grup[ol.grup.length - 1]))) continue;
      var hep = [].concat.apply([], r), turler = {};
      hep.forEach(function (e) { turler[(e.s ? 'r' : '') + e.b + e.n] = 1; });
      if (Object.keys(turler).length < (o.cesit || 2)) continue;
      if (o.enAz && baslangiclar(r).length < o.enAz) continue;
      if (o.enCok && baslangiclar(r).length > o.enCok) continue;
      if (o.sart && !o.sart(r)) continue;
      if (o.onceki && esit(o.onceki, r)) continue;
      if (denetle(r, ol).length) continue;
      return r;
    }
    return null;
  }
  /* Çeldirici: bir ya da iki vuruş grubunu, toplamı aynı olan başka bir hücreyle değiştirir; kulakça farklıdır. */
  function celdirici(r, ol, hucre, rnd, yasak) {
    rnd = rnd || M.rnd;
    var H = HUCRE[hucre];
    for (var d = 0; d < 300; d++) {
      var i = rnd(r.length), kop = r.map(kopya), o = kop[i], sinir = [0], t = 0, g;
      ol.grup.forEach(function (x) { sinir.push(sinir[sinir.length - 1] + x); });
      g = rnd(ol.grup.length);
      var a = sinir[g], b = sinir[g + 1], once = [], ic = [], sonra = [], tasma = false;
      o.forEach(function (e) {
        var t1 = t + tik(e);
        if (t1 <= a) once.push(e); else if (t >= b) sonra.push(e); else if (t >= a && t1 <= b) ic.push(e); else tasma = true;
        t = t1;
      });
      if (tasma) {                                        /* iki vuruşa yayılan nota: 48’lik bloğu birlikte değiştir */
        if (!H[48]) continue;
        var g2 = g - (g % 2); if (g2 + 1 >= ol.grup.length) continue;
        a = sinir[g2]; b = sinir[g2 + 2]; once = []; sonra = []; t = 0; tasma = false;
        o.forEach(function (e) { var t1 = t + tik(e); if (t1 <= a) once.push(e); else if (t >= b) sonra.push(e); else if (t < a || t1 > b) tasma = true; t = t1; });
        if (tasma) continue;
        ic = oku(rnd(2) ? sec(H[48], rnd) : sec(H[24], rnd) + ' ' + sec(H[24], rnd));
      } else ic = oku(sec(H[ol.grup[g]], rnd));
      kop[i] = once.concat(ic, sonra);
      if (denetle(kop, ol).length || kop[0][0].s) continue;
      if ((yasak || [r]).some(function (y) { return esit(y, kop); })) continue;
      return kop;
    }
    return null;
  }
  function celdiriciler(r, ol, hucre, adet, rnd) {
    var y = [r], out = [];
    while (out.length < adet) { var c = celdirici(out.length && (rnd || M.rnd)(2) ? out[0] : r, ol, hucre, rnd, y); if (!c) c = celdirici(r, ol, hucre, rnd, y); if (!c) return null; out.push(c); y.push(c); }
    return out;
  }

  /* ---- Vuruş puanlama ----
     beklenen / vurulan: saniye listeleri (kendi başlangıçlarına göre olabilir). o.birim: bir vuruşun saniyesi.
     o.serbest (varsayılan): ilk vuruşa hizalanır, tempo farkı %18’e kadar düzeltilir (sınavda tekrar biraz hızlı/yavaş olabilir).
     o.serbest === false: metronomla mutlak karşılaştırma. */
  function puanla(beklenen, vurulan, o) {
    var B = beklenen.slice(), V = vurulan.slice().sort(function (a, b) { return a - b; }), birim = o.birim, serbest = o.serbest !== false, i, j;
    var enKisa = birim; for (i = 1; i < B.length; i++) enKisa = Math.min(enKisa, B[i] - B[i - 1]);
    var tol = Math.max(0.065, Math.min(0.22 * birim, 0.42 * enKisa));
    var bos = { puan: 0, durum: B.map(function () { return 'kacti'; }), sapma: B.map(function () { return null; }), fazla: V.length, ort: 0, yayilma: 0, oran: 1, tol: tol };
    if (!V.length || !B.length) return bos;
    var olcek = 1, kay = 0;
    if (serbest) { var b0 = B[0], v0 = V[0]; B = B.map(function (x) { return x - b0; }); V = V.map(function (x) { return x - v0; }); }

    /* en ucuz sıralı eşleme (dinamik programlama): atlama bedeli sabit */
    function esle(W) {
      var n = B.length, m = W.length, C = [], ATLA = Math.max(tol * 1.6, 0.6 * enKisa);
      for (i = 0; i <= n; i++) { C.push([]); for (j = 0; j <= m; j++) C[i].push(i === 0 ? j * ATLA : j === 0 ? i * ATLA : 0); }
      for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) C[i][j] = Math.min(C[i - 1][j - 1] + Math.abs(B[i - 1] - W[j - 1]), C[i - 1][j] + ATLA, C[i][j - 1] + ATLA);
      var es = B.map(function () { return -1; });
      i = n; j = m;
      while (i > 0 && j > 0) {
        if (Math.abs(C[i][j] - (C[i - 1][j - 1] + Math.abs(B[i - 1] - W[j - 1]))) < 1e-9) { es[i - 1] = j - 1; i--; j--; }
        else if (Math.abs(C[i][j] - (C[i - 1][j] + ATLA)) < 1e-9) i--; else j--;
      }
      return es;
    }
    function uygula() { return V.map(function (v) { return v * olcek + kay; }); }
    var es;
    if (serbest) {
      if (V.length === B.length && B.length > 2) {         /* sayılar tutuyorsa toplam süreden ilk tempo tahmini */
        var or = B[B.length - 1] / (V[V.length - 1] || 1);
        if (or > 0.82 && or < 1.22) olcek = or;
      }
      for (var tur = 0; tur < 3; tur++) {
        es = esle(uygula());
        var X = [], Y = []; es.forEach(function (e, k) { if (e >= 0) { X.push(V[e]); Y.push(B[k]); } });
        if (X.length < 2) break;
        var mx = X.reduce(function (a, b) { return a + b; }, 0) / X.length, my = Y.reduce(function (a, b) { return a + b; }, 0) / Y.length, sxy = 0, sxx = 0;
        X.forEach(function (x, k) { sxy += (x - mx) * (Y[k] - my); sxx += (x - mx) * (x - mx); });
        olcek = X.length > 2 && sxx ? M.clamp(sxy / sxx, 0.82, 1.22) : olcek;
        kay = my - olcek * mx;
      }
    }
    var W = uygula(); es = esle(W);
    var durum = [], sapma = [], top = 0, dev = [];
    es.forEach(function (e, k) {
      if (e < 0) { durum.push('kacti'); sapma.push(null); return; }
      var d = W[e] - B[k]; sapma.push(d); dev.push(d);
      if (Math.abs(d) <= tol * 0.6) { durum.push('tam'); top += 1; }
      else if (Math.abs(d) <= tol) { durum.push('yakin'); top += 0.75; }
      else { durum.push('kacti'); }
    });
    var eslesen = es.filter(function (e) { return e >= 0; }).length, fazla = V.length - eslesen;
    var ort = dev.length ? dev.reduce(function (a, b) { return a + b; }, 0) / dev.length : 0;
    var yay = dev.length ? Math.sqrt(dev.reduce(function (a, b) { return a + (b - ort) * (b - ort); }, 0) / dev.length) : 0;
    return { puan: M.clamp((top - fazla * 0.5) / B.length, 0, 1), durum: durum, sapma: sapma, fazla: fazla, ort: ort, yayilma: yay, oran: 1 / olcek, tol: tol };
  }

  /* Senkop: (1) vuruş arasında başlayıp sonraki vuruşun üzerinden uzayan nota; (2) zayıf vuruşta başlayıp kendisinden daha
     kuvvetli bir vuruşun üzerinden uzayan (çoğunlukla bağlı) nota. Dönüş: ilk olay sıraları. */
  function senkoplar(olculer, ol) {
    var son = olculer.length * ol.tik, izgara = {}, i;
    for (i = 0; i <= olculer.length; i++) { var t = i * ol.tik; ol.grup.forEach(function (g, j) { if (t < son) izgara[t] = ol.vurgu[j]; t += g; }); }
    return baslangiclar(olculer).filter(function (x) {
      var kendi = izgara[x.t] || 0;
      return Object.keys(izgara).some(function (v) { return +v > x.t && +v < x.t + x.sure && izgara[v] > kendi; });
    }).map(function (x) { return x.k; });
  }

  M.Ritim = { TIK: TIK, DEGER: DEGER, SIRA: SIRA, OLCU: OLCU, TURAD: TURAD, HUCRE: HUCRE, tik: tik, ad: ad, toplam: toplam, oku: oku, yaz: yaz, kopya: kopya,
    duz: duz, baslangiclar: baslangiclar, esit: esit, kirisler: kirisler, denetle: denetle, uret: uret, celdirici: celdirici, celdiriciler: celdiriciler,
    puanla: puanla, senkoplar: senkoplar };
})(window.MHA);
