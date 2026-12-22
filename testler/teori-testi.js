/* Müzik teorisi ve soru üreticileri otomatik denetimi.  Çalıştırma:  node testler/teori-testi.js [tekrar sayısı]
   Dış bağımlılık yoktur; site bu dosyayı yüklemez. Denetleyici, uygulamadaki kuram kodunu kullanmadan kendi iki katmanlı
   hesabını yapar: harf (diyatonik basamak) farkı + yarım ses farkı. */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), KOK = path.join(__dirname, '..'), N = +process.argv[2] || 400;
var hata = 0, sayi = 0, bolumler = [];
function bolum(ad, fn) { var h0 = hata, s0 = sayi; fn(); bolumler.push([ad, sayi - s0, hata - h0]); }
var gorulen = {};
function ok(kosul, mesaj) { sayi++; if (!kosul) { hata++; if (!gorulen[mesaj]) { gorulen[mesaj] = 1; if (Object.keys(gorulen).length < 60) console.log('  ✗ ' + mesaj); } } }

/* ---- sahte tarayıcı ---- */
function sahte() { var e = { textContent: '', innerHTML: '', className: '', style: {}, dataset: {}, classList: { add: function () {}, remove: function () {}, toggle: function () {} }, appendChild: function (x) { return x; }, insertBefore: function (x) { return x; }, addEventListener: function () {}, setAttribute: function () {}, querySelector: function () { return null; }, querySelectorAll: function () { return []; } }; e.parentNode = { insertBefore: function () {} }; return e; }
var depo = {}, doc = { body: { dataset: { kok: '', mod: 'aralik' } }, querySelector: function () { return sahte(); }, querySelectorAll: function () { return []; }, getElementById: function () { return sahte(); }, createElement: sahte, addEventListener: function () {}, dispatchEvent: function () {} };
var g = { document: doc, localStorage: { getItem: function (k) { return k in depo ? depo[k] : null; }, setItem: function (k, v) { depo[k] = String(v); } }, addEventListener: function () {}, matchMedia: function () { return { matches: false }; }, CustomEvent: function () {}, performance: { now: function () { return 0; } }, location: { hash: '' }, console: console, setTimeout: setTimeout, clearTimeout: clearTimeout, setInterval: setInterval, clearInterval: clearInterval, Set: Set };
g.window = g; vm.createContext(g);
function yukle(f) { vm.runInContext(fs.readFileSync(path.join(KOK, f), 'utf8'), g, { filename: f }); }
['util', '../veri/moduller', '../veri/profiller', 'ses/motor', 'ses/enstrumanlar', 'ses/zaman', 'kuram/perde', 'kuram/uretici', 'kuram/aralik', 'kuram/dizi', 'kuram/ezgi', 'kuram/akor', 'kuram/yedili', 'kuram/ritim', 'kuram/dikte', 'arayuz/soru-alani', 'sorular/melodik', 'sorular/ritmik'].forEach(function (f) { yukle(path.join('cekirdek/js', f + '.js')); });
var M = g.MHA, ANAHTARLAR = ['sol', 'fa', 'alto', 'tenor'];

/* ---- bağımsız denetleyici ---- */
var HARF = { Do: 0, Re: 1, Mi: 2, Fa: 3, Sol: 4, La: 5, Si: 6 }, YS = [0, 2, 4, 5, 7, 9, 11], EK = { '♯': 1, '♭': -1, '': 0 };
function coz(ad) { var m = /^(Sol|Do|Re|Mi|Fa|La|Si)([♯♭]?)$/.exec(ad); return m ? { h: HARF[m[1]], a: EK[m[2]], pc: ((YS[HARF[m[1]]] + EK[m[2]]) % 12 + 12) % 12 } : null; }
var SAYI = ['1’li', '2’li', '3’lü', '4’lü', '5’li', '6’lı', '7’li', '8’li'];
/* (harf farkı, yarım ses) → ad */
function aralikAdi(n, s) { var tam = { 0: 0, 3: 5, 4: 7, 7: 12 }, buyuk = { 1: 2, 2: 4, 5: 9, 6: 11 }, f, q; if (n in tam) { f = s - tam[n]; q = { '-1': 'Eksik', 0: 'Tam', 1: 'Artık' }[f]; } else { f = s - buyuk[n]; q = { '-2': 'Eksik', '-1': 'Küçük', 0: 'Büyük', 1: 'Artık' }[f]; } return q ? q + ' ' + SAYI[n] : null; }
function dMidi(d, a) { var o = Math.floor(d / 7), h = ((d % 7) + 7) % 7; return 12 * (o + 1) + YS[h] + a; }
var BOT = { sol: 30, fa: 18, alto: 24, tenor: 22 };      /* alt çizgi: Mi4, Sol2, Fa3, Re3 */
function notaTutarli(n, an, yer) { var d = BOT[an] + n.pos, c = coz(n.ad); ok(c && c.h === ((d % 7) + 7) % 7 && c.a === n.acc, yer + ': ' + n.ad + ' portede yanlış yerde/işarette'); ok(dMidi(d, n.acc) === n.midi, yer + ': ' + n.ad + ' MIDI uyuşmuyor'); }

bolum('Aralık adları (harf + yarım ses)', function () {
  for (var n = 0; n < 8; n++) for (var s = 0; s <= 13; s++) ok(M.Aralik.ad(n, s) === aralikAdi(n, s), 'Aralık ' + (n + 1) + ' harf, ' + s + ' yarım ses: ' + M.Aralik.ad(n, s) + ' ≠ ' + aralikAdi(n, s));
  [['Do', 'Re♯', 'Artık 2’li'], ['Do', 'Mi♭', 'Küçük 3’lü'], ['Sol', 'La♯', 'Artık 2’li'], ['Sol', 'Si♭', 'Küçük 3’lü'], ['Fa', 'Si', 'Artık 4’lü'], ['Si', 'Fa', 'Eksik 5’li'], ['La♭', 'Si', 'Artık 2’li'], ['Si', 'La♭', 'Eksik 7’li'], ['Do', 'Sol♯', 'Artık 5’li'], ['Do', 'La♭', 'Küçük 6’lı'], ['Fa', 'Re♯', 'Artık 6’lı']].forEach(function (x) {
    var a = coz(x[0]), b = coz(x[1]), nn = (b.h - a.h + 7) % 7, ss = (b.pc - a.pc + 12) % 12; ok(M.Aralik.ad(nn, ss) === x[2], x[0] + '–' + x[1] + ' = ' + M.Aralik.ad(nn, ss) + ', beklenen ' + x[2]); });
  for (var t = 0; t < N; t++) { var an = ANAHTARLAR[t % 4], a0 = 50 + Math.floor(Math.random() * 20), b0 = a0 + Math.floor(Math.random() * 13), c = M.Aralik.ciftYazim(an, a0, b0); if (!c.k1 || !c.k2) continue; ok(c.ad === (aralikAdi(c.k2.pos - c.k1.pos, b0 - a0) || c.ad), 'Çift yazım ' + c.k1.ad + '–' + c.k2.ad + ' → ' + c.ad); }
});
bolum('Diziler, donanımlar, ilgili tonlar', function () {
  var D = M.Dizi, DES = { maj: [2, 2, 1, 2, 2, 2, 1], dmin: [2, 1, 2, 2, 1, 2, 2], hmin: [2, 1, 2, 2, 1, 3, 1], mmin: [2, 1, 2, 2, 2, 2, 1] };
  /* beşli çemberi: Fa=-1, Do=0, Sol=1 … minör 3 geride */
  function besli(h, a) { return [0, 2, 4, -1, 1, 3, 5][h] + 7 * a; }
  D.SIRA.forEach(function (tur) { D.havuz([tur], 7).forEach(function (r) {
    var t = D.ton(r.harf, r.acc, tur), c = t.cik; ok(c.length === 8, t.ad + ' 8 nota değil');
    for (var i = 1; i < 8; i++) { ok(c[i].harf === (c[i - 1].harf + 1) % 7, t.ad + ': harf atlanmış'); ok((c[i].pc - c[i - 1].pc + 12) % 12 === DES[tur][i - 1], t.ad + ': ' + i + '. adım yanlış'); }
    var b = besli(r.harf, r.acc) - (tur === 'maj' ? 0 : 3); ok(t.donanim.adet * (t.donanim.tur || 1) === b || (b === 0 && t.donanim.adet === 0), t.ad + ' donanımı ' + t.donanim.adet * t.donanim.tur + ', beklenen ' + b);
    var rb = besli(t.rolatif.harf, t.rolatif.acc) - (t.rolatif.minor ? 3 : 0); ok(rb === b, t.ad + ' ilgili tonu yanlış: ' + D.tonAdi(t.rolatif));
  }); });
});
bolum('Üç ve dört sesli akorlar, çevrimler', function () {
  var U = { maj: [[2, 4], [4, 7]], min: [[2, 3], [4, 7]], dim: [[2, 3], [4, 6]], aug: [[2, 4], [4, 8]] };
  var Q = { maj8: [[2, 4], [4, 7], [7, 12]], min8: [[2, 3], [4, 7], [7, 12]], dom7: [[2, 4], [4, 7], [6, 10]], maj7: [[2, 4], [4, 7], [6, 11]], min7: [[2, 3], [4, 7], [6, 10]], yek7: [[2, 3], [4, 6], [6, 10]], eks7: [[2, 3], [4, 6], [6, 9]] };
  function denet(ak, tablo) { ak.notlar.forEach(function (n, i) { var c = coz(n.ad), k = coz(ak.notlar[0].ad); ok(!!c, ak.ad + ': ad çözülemedi ' + n.ad); if (!i || !c) return; var e = tablo[i - 1]; ok((c.h - k.h + 7) % 7 === e[0] % 7, ak.ad + ': ' + n.ad + ' yanlış harf'); ok((c.pc - k.pc + 12) % 12 === e[1] % 12, ak.ad + ': ' + n.ad + ' yanlış yarım ses'); ok(!!aralikAdi(e[0], e[1]), 'tablo'); }); }
  Object.keys(U).forEach(function (t) { M.Akor.havuz([t], 3).forEach(function (r) { var ak = M.Akor.kur(r.harf, r.acc, t); denet(ak, U[t]); ANAHTARLAR.forEach(function (an) { [0, 1, 2].forEach(function (cv) { var s = M.Akor.sesler(ak, cv, an); if (!s) return; s.forEach(function (n, i) { notaTutarli(n, an, ak.ad); if (i) ok(n.midi > s[i - 1].midi, ak.ad + ' sesler sırasız'); }); ok(s[0].rol === ['kök', '3’lü', '5’li'][cv], ak.ad + ' çevrim bası'); }); }); }); });
  Object.keys(Q).forEach(function (t) { var h = M.Yedili.havuz([t], 4); ok(h.length >= 3, t + ' havuzu boş'); h.forEach(function (r) { var ak = M.Yedili.kur(r.harf, r.acc, t); denet(ak, Q[t]); ANAHTARLAR.forEach(function (an) { [0, 1, 2, 3].forEach(function (cv) { var s = M.Yedili.sesler(ak, cv, an); if (!s) { ok(t.slice(-1) === '8' && cv > 0, ak.ad + ' yerleşmedi: ' + an + ' ' + cv); return; } s.forEach(function (n, i) { notaTutarli(n, an, ak.ad); if (i) ok(n.midi > s[i - 1].midi, ak.ad + ' sesler sırasız'); }); ok(s[3].midi - s[0].midi <= 12, ak.ad + ' kapalı konumda değil'); ok(s[0].rol === ['kök', '3’lü', '5’li', '7’li'][cv], ak.ad + ' çevrim bası'); }); }); }); });
});
bolum('Ritim: ölçüler, kiriş, üretim, çeldirici, senkop', function () {
  var R = M.Ritim, SURE = { 1: 96, 2: 48, 4: 24, 8: 12, 16: 6 };
  Object.keys(R.OLCU).forEach(function (k) { var o = R.OLCU[k], top = o.grup.reduce(function (a, b) { return a + b; }, 0); ok(top === o.ust * 96 / o.alt, k + ' grupları ölçüyü doldurmuyor'); ok(o.vurgu.length === o.grup.length, k + ' vurgu sayısı'); var iki = o.grup.indexOf(24) >= 0, uc = o.grup.indexOf(36) >= 0; ok(o.tur === (iki && uc ? 'aksak' : uc ? 'bilesik' : 'basit'), k + ' sınıfı yanlış: ' + o.tur); if (o.alt === 8) ok(o.kisa === o.grup.map(function (g) { return g / 12; }).join('+'), k + ' kısa adı'); });
  [['2/4', 'temel'], ['3/4', 'temel'], ['4/4', 'temel'], ['2/4', 'orta'], ['3/4', 'orta'], ['4/4', 'orta'], ['2/4', 'noktali'], ['3/4', 'noktali'], ['4/4', 'noktali'], ['5/8', 'aksak'], ['5/8t', 'aksak'], ['6/8', 'aksak'], ['7/8', 'aksakIleri'], ['7/8t', 'aksakIleri'], ['9/8', 'aksakIleri'], ['9/8b', 'aksakIleri']].forEach(function (x) {
    var ol = R.OLCU[x[0]]; for (var i = 0; i < N / 4; i++) {
      var r = R.uret({ olcu: x[0], hucre: x[1], say: 2 }); ok(!!r, x + ' üretilemedi'); if (!r) continue;
      r.forEach(function (b) { var t = 0; b.forEach(function (e) { t += SURE[e.b] * (e.n ? 1.5 : 1); }); ok(t === ol.tik, x + ' ölçü toplamı ' + t); R.kirisler(b, ol).forEach(function (gr) { var bas = 0, sin = [], q = 0; ol.grup.forEach(function (v) { sin.push([q, q += v]); }); var ts = b.map(function (e) { var z = bas; bas += R.tik(e); return z; }), v0 = sin.filter(function (s) { return ts[gr[0]] >= s[0] && ts[gr[0]] < s[1]; })[0]; gr.forEach(function (j) { ok(ts[j] >= v0[0] && ts[j] + R.tik(b[j]) <= v0[1], 'kiriş vuruşu aşıyor'); ok(b[j].b >= 8 && !b[j].s, 'kirişte uygunsuz değer'); }); }); });
      var c = R.celdiriciler(r, ol, x[1], 3); if (c) { var hep = [r].concat(c); hep.forEach(function (a, p) { hep.forEach(function (b, q) { if (p < q) ok(!R.esit(a, b), 'iki seçenek kulağa aynı'); }); }); }
    } });
  function sk(y, o) { return R.senkoplar(y.split('|').map(R.oku), R.OLCU[o]).length; }
  ok(sk('8 4 8 4 4', '4/4') === 1, 'kısa-uzun-kısa senkop'); ok(sk('4. 8 4 4', '4/4') === 0, 'noktalı dörtlük senkop değildir'); ok(sk('8 8 8 8 2', '4/4') === 0, 'düz sekizlik'); ok(sk('4 4 4 4~|4 4 2', '4/4') === 1, 'bağla kurulan senkop'); ok(sk('4 2 4', '4/4') === 1, 'zayıf vuruşta başlayan ikilik'); ok(sk('4 2', '3/4') === 0, '3/4’te 2. vuruşta ikilik senkop sayılmaz'); ok(sk('4. 4. 4.', '9/8b') === 0, 'bileşik ölçüde düz vuruşlar'); ok(sk('8. 16 4', '2/4') === 0, 'noktalı sekizlik senkop değildir');
  ok(R.tik(R.oku('2.')[0]) === 72 && R.tik(R.oku('4.')[0]) === 36 && R.tik(R.oku('8.')[0]) === 18, 'noktalı değerler');
});
bolum('Zamanlama puanı', function () {
  var R = M.Ritim, B = [0, 0.75, 1.125, 1.5, 2.25, 3];
  for (var i = 0; i < N; i++) { var hz = 0.88 + Math.random() * 0.26, v = B.map(function (x) { return 7 + x * hz + (Math.random() - 0.5) * 0.03; }); ok(R.puanla(B, v, { birim: 0.75 }).puan >= 0.95, 'düzgün vuruş düşük puan aldı (hız ' + hz.toFixed(2) + ')'); }
  ok(R.puanla(B, B.slice(0, 5), { birim: 0.75 }).puan < 0.9, 'eksik vuruş'); ok(R.puanla(B, B.concat([3.4, 3.8]), { birim: 0.75 }).puan < 0.9, 'fazla vuruş'); ok(R.puanla([0, 0.5625, 0.75, 1.5], [0, 0.375, 0.75, 1.5], { birim: 0.75 }).puan < 0.8, 'noktalı yerine düz çalmak'); ok(R.puanla(B, [], { birim: 0.75 }).puan === 0, 'boş');
});
bolum('Ezgi ve dikte üretimi', function () {
  for (var i = 0; i < N; i++) [0, 1, 2].forEach(function (sv) {
    var an = ANAHTARLAR[i % 4], q = M.MelodikOrtak.dikteUret(sv, an); ok(!!q, 'dikte üretilemedi ' + sv + ' ' + an); if (!q) return;
    ok(M.Ritim.baslangiclar(q.r).length === q.mel.length, 'nota sayısı ritimle uyuşmuyor'); ok(((q.s[q.s.length - 1] % 7) + 7) % 7 === 0, 'tonikte bitmiyor'); ok(M.Ritim.denetle(q.r, M.Ritim.OLCU[q.olcu]).length === 0, 'ölçü dolmuyor');
    var dz = q.c.ton.cik.map(function (x) { return M.Dizi.adi(x.harf, x.acc); }), don = q.c.ton.donanim;
    q.mel.forEach(function (n) { notaTutarli(n, an, q.c.ton.ad); ok(dz.indexOf(n.ad) >= 0, q.c.ton.ad + ' dışında ses: ' + n.ad); var gs = M.Ezgi.goster(q.c, n), sig = don.adet && don.harfler.indexOf(n.harf) >= 0 ? don.tur : 0, gercek = gs.bekar ? 0 : gs.acc || sig; ok(gercek === n.acc, q.c.ton.ad + ': ' + n.ad + ' donanımla birlikte yanlış okunuyor'); ok(n.pos >= -5 && n.pos <= 13, 'porte dışı nota'); });
  });
  var c = M.Ezgi.kur(5, 0, 'hmin', 'sol'), y = c.nota(6); ok(y.ad === 'Sol♯', 'La armonik minör yedeni Sol♯ olmalı, ' + y.ad); ok(M.Dikte.karsilastir([y], [{ d: y.d + 1, acc: -1, midi: y.midi }])[0] === 0.5, 'enharmonik yazım yarım puan'); ok(M.Dikte.karsilastir([y], [y])[0] === 1, 'doğru yazım tam puan');
});

bolum('Soru bankası: seçenekler ve cevap anahtarları', function () {
  function secenek(q, id) { if (!q.ops || q.dogru == null) return; ok(q.dogru >= 0 && q.dogru < q.ops.length, id + ': doğru şık dizini'); var m = q.ops.map(function (x) { return typeof x === 'string' ? x : x.ad || x.map(M.Ritim.yaz).join('|'); }); ok(m.every(function (x, i) { return m.indexOf(x) === i; }), id + ': yinelenen şık ' + m.join(' / ')); ok(m.every(Boolean), id + ': boş şık'); }
  Object.keys(M.Soru).forEach(function (id) { [0, 1, 2].forEach(function (sv) { var once = null; for (var i = 0; i < N; i++) {
    var an = ANAHTARLAR[i % 4], q; try { q = M.Soru[id].uret(sv, once, { anahtar: an }); } catch (e) { ok(false, id + ' ' + sv + ': ' + e.message); continue; } once = q; ok(!!q && !!q.alt, id + ': alt beceri yok'); secenek(q, id);
    if (q.ns) q.ns.forEach(function (n) { notaTutarli(n, an, id); ok(n.pos >= -6 && n.pos <= 14, id + ': porte dışı'); });
    if (id === 'aralik' || id === 'cift-ses') { var a = q.ns[0], b = q.ns[1], ad = aralikAdi(b.d - a.d, b.midi - a.midi); ok(ad === q.ad, id + ': ' + a.ad + '–' + b.ad + ' ' + q.ad + ' denmiş, doğrusu ' + ad); if (q.ops) ok(q.ops[q.dogru] === ad, id + ': cevap anahtarı'); if (q.tip === 'duy') ok(q.ops.filter(function (o) { for (var n = 0; n < 8; n++) if (aralikAdi(n, q.x[1]) === o) return true; return false; }).length === 1, id + ': kulakla ayırt edilemeyen iki şık: ' + q.ops); }
    if (id === 'porte-anahtar') { var d = BOT[an] + q.n.pos, c = coz(q.ops[q.dogru]); ok(c.h === ((d % 7) + 7) % 7 && c.a === q.n.acc, 'porte: cevap yanlış'); }
    if (id === 'akor-uc-ses') ok(q.tl[q.dogru] === q.ak.tur, 'akor: anahtar'); if (id === 'dort-ses') { ok(q.tl.indexOf(q.ak.tur) >= 0 || q.tip === 'cevrim', 'dört ses: anahtar'); ok(!(q.ak.tur === 'eks7' && q.cev), 'eksik yedilide çevrim sorulmaz'); }
    if (id === 'dizi-tonalite' && q.tip === 'donanim') { var ka = coz(q.ops[q.dogru].split(' ')[0]), be = [0, 2, 4, -1, 1, 3, 5][ka.h] + 7 * ka.a - (q.minor ? 3 : 0); ok(be === q.ton.donanim.adet * q.ton.donanim.tur, 'donanım: ' + q.ops[q.dogru]); }
    if (Array.isArray(q.r)) { ok(M.Ritim.denetle(q.r, M.Ritim.OLCU[q.olcu]).length === 0, id + ': ölçü dolmuyor'); if (q.ops) ok(M.Ritim.esit(q.ops[q.dogru], q.r), id + ': doğru şık çalınan ritim değil'); }
    if (id === 'nota-sus' && q.tip === 'tamamla') { var ol = M.Ritim.OLCU[q.olcu], kal = ol.tik - M.Ritim.toplam(q.eksik); q.ops.forEach(function (o, j) { ok((M.Ritim.tik(M.Ritim.oku(o)[0]) === kal) === (j === q.dogru), 'ölçü tamamlama: birden çok/yanlış doğru şık'); }); }
    if (id === 'nota-sus' && q.tip === 'denk') ok(M.Ritim.tik(M.Ritim.oku(q.d)[0]) === +q.ops[q.dogru] * M.Ritim.DEGER[q.aday[1]].tik, 'süre denkliği');
    if (id === 'noktali-senkop' && q.tip === 'bul') ok(M.Ritim.senkoplar(q.r, M.Ritim.OLCU[q.olcu]).length === 1, 'tek senkop olmalı');
    if (id === 'bilesik-aksak' && q.tip === 'sinif') ok(['basit', 'bilesik', 'aksak'][q.dogru] === M.Ritim.OLCU[q.olcu].tur, 'ölçü sınıfı');
    if (id === 'vurus-tempo' && q.tip === 'terim') { var t = M.TEMPO[q.i]; ok(q.bpm >= t.a && q.bpm <= t.b && q.ops.filter(function (x) { return q.bpm >= x.a && q.bpm <= x.b; }).length === 1, 'tempo terimi belirsiz'); }
  } }); });
});

/* ---- 01–07 modüllerinin kendi üreticileri (dosyadan çıkarılarak) ---- */
bolum('01–07 modüllerinin soru üreticileri', function () {
  function cikar(id) { var s = fs.readFileSync(path.join(KOK, 'moduller/melodik/' + id + '.js'), 'utf8'), i = s.lastIndexOf('var kabuk = M.ModulKabugu.kur('); g.MHA.__t = null; vm.runInContext(s.slice(0, i) + 'M.__t = { soruUret: soruUret }; })(window.MHA);', g, { filename: id }); return g.MHA.__t.soruUret; }
  var ar = cikar('aralik'), cf = cikar('cift-ses'), ak = cikar('akor-uc-ses'), dz = cikar('dizi-tonalite'), ez = cikar('ezgi-tekrari');
  for (var i = 0; i < N; i++) [0, 1, 2].forEach(function (sv) { var an = ANAHTARLAR[i % 4], q;
    q = ar(an, sv, 'karisik', null); ok(!!q, '03 üretilemedi'); if (q && q.s !== 6) ok(aralikAdi(Math.abs(q.pos2 - q.pos1), Math.abs(q.midi2 - q.midi1)) === q.I.ad, '03 aralık adı: ' + q.I.ad); if (q) ok(dMidi(BOT[an] + q.pos2, q.acc2) === q.midi2, '03 yazım/ses');
    q = cf(an, sv, null); ok(!!q, '04 üretilemedi'); if (q) { ok(aralikAdi(q.k2.pos - q.k1.pos, q.hi - q.lo) === q.ad, '04 aralık adı: ' + q.k1.ad + '–' + q.k2.ad + ' ' + q.ad); }
    q = ak(sv, an, null); ok(!!q, '06 üretilemedi'); if (q) q.sv.forEach(function (n) { notaTutarli(n, an, '06 ' + q.ak.ad); });
    q = dz(sv, null); ok(!!q, '05 üretilemedi'); if (q) { var e = q.sec.map(function (x) { return x.etiket; }); ok(e.every(function (x, j) { return e.indexOf(x) === j; }), '05 yinelenen şık'); ok(q.sec[q.dogru].tur === q.tur && q.sec[q.dogru].harf === q.harf, '05 anahtar'); }
    q = ez(sv, an, null); ok(!!q, '07 üretilemedi'); if (q) q.mel.forEach(function (n) { notaTutarli(n, an, '07 ' + q.c.ton.ad); });
  });
});
bolum('Sınav profilleri ve site bütünlüğü', function () {
  var T = { gsl: 74, konservatuvar: 100, egitim: 45 }; M.PROFILLER.forEach(function (p) { ok(M.profilToplam(p) === T[p.id], p.id + ' toplamı ' + M.profilToplam(p)); p.madde.forEach(function (m) { ok(!!M.Soru[m.soru], 'soru türü yok: ' + m.soru); }); });
  M.MODULLER.forEach(function (m) { ok(m.hazir, m.id + ' hazır değil'); var f = path.join(KOK, 'moduller', m.kat, m.id + '.html'); ok(fs.existsSync(f), f); if (m.kat !== 'sinav') ok(!!M.Soru[m.id], 'soru bankasında yok: ' + m.id); });
  (function gez(k) { fs.readdirSync(k).forEach(function (f) { var y = path.join(k, f); if (f === '.git' || f === 'testler') return; if (fs.statSync(y).isDirectory()) return gez(y); if (!/\.(js|css|html)$/.test(f)) return; var s = fs.readFileSync(y, 'utf8'), ad = path.relative(KOK, y);
    ok(!/scrollIntoView|scrollTo\(|(^|[^r])scroll-behavior/.test(s), ad + ': kendiliğinden kaydırma kodu'); ok(!/\.focus\(\)/.test(s), ad + ': kaydıran focus()'); ok(!/(src|href)="https?:|@import|url\("?https?:|fetch\(/.test(s), ad + ': dış bağımlılık');
    if (/\.html$/.test(f)) (s.match(/(?:src|href)="([^"#]+)"/g) || []).forEach(function (x) { var u = x.replace(/^.*?="|"$/g, ''); if (/^(data|mailto)/.test(u)) return; ok(fs.existsSync(path.join(path.dirname(y), u)), ad + ': kırık bağlantı ' + u); }); }); })(KOK);
});

console.log('\nBölüm'.padEnd(58) + 'Denetim   Hata'); bolumler.forEach(function (b) { console.log(b[0].padEnd(57) + String(b[1]).padStart(7) + String(b[2]).padStart(7)); });
console.log((hata ? '\n✗ ' + hata + ' hata' : '\n✓ Hata yok') + ' · ' + sayi + ' denetim'); process.exit(hata ? 1 : 0);
