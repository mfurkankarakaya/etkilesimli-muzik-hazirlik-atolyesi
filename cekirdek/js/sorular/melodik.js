/* Melodik modüllerin soru türleri. 01–07’nin kendi testleri kendi dosyalarındadır; buradaki sürümleri Sınav Simülasyonu kullanır.
   08 Sanal Dikte ve 09 Dört Ses için hem modül testi hem sınav bu dosyayı kullanır. Bkz. arayuz/soru-alani.js */
(function (M) {
  'use strict';
  var P = M.Perde, A = M.Aralik, D = M.Dizi, K = M.Akor, Y = M.Yedili, Z = M.Ezgi, R = M.Ritim, E = M.Enstruman, C = M.RENK, S = M.Soru;
  function pick(a) { return M.pick(a); }
  function karistir(d, l) { var o = M.shuffle([d].concat(l)); return { ops: o, dogru: o.indexOf(d) }; }
  function turSec(t, onceki, ayar) { if (ayar && ayar.tip) return ayar.tip; var x, n = 0; do { x = pick(t); n++; } while (onceki && onceki.tip === x && t.length > 1 && n < 6); return x; }
  function oktavAd(n) { return n.ad + P.oktav(n.d); }
  function gizli(b, s, k) { return '<div class="q-gizli"><b>' + b + '</b><span>' + s + '</span>' + (k ? '<small>' + k + '</small>' : '') + '</div>'; }
  function akorCiz(a, ns, renk, etiket) { a.porteKap.innerHTML = ''; return a.porte({ anahtar: a.ayar.anahtar || 'sol', notlar: [{ akor: ns.map(function (n, i) { return { pos: n.pos, acc: n.acc, renk: renk ? renk(i, n) : C.koyu }; }), etiket: etiket }], aciklama: 'Porte: ' + ns.map(function (n) { return n.ad; }).join(', ') }); }
  M.MelodikOrtak = { oktavAd: oktavAd, akorCiz: akorCiz };

  /* Klavyede 1–4 ses bulma: ortak gösterim. ns: pesten tize { pos, acc, ad, midi, d } */
  function bul(a, ns, o) {
    var m = ns.map(function (n) { return n.midi; }), adet = ns.length, SAY = ['', 'Tek ses', 'İki ses', 'Üç ses', 'Dört ses'][adet];
    a.porteKap.innerHTML = gizli(SAY, adet === 1 ? 'Çalınan sesi klavyede bul' : 'Aynı anda çalınan ' + adet + ' sesi klavyede bul', 'Tuşlar ses verir: duyduğunla karşılaştırarak ara.');
    a.gb(o.soru || (adet === 1 ? 'Sesi dinle, tuşa basarak tekrarla.' : 'Önce en pes, sonra en tiz sesi bul.'));
    a.dinle(function () { E.cal(m, adet === 1 ? { sure: 1.3 } : { es: true, sure: 2.2 }); });
    a.tuslar(m, { verilen: o.verilen, sinifla: adet === 1, sonra: function (sec, dogru) {
      if (!a.sinav) akorCiz(a, ns, function (i) { return sec.indexOf(m[i]) >= 0 || (adet === 1 && dogru) ? C.yesil : C.turuncu; });
      return (dogru === adet ? 'Doğru! ' : dogru + ' / ' + adet + ' ses doğru. ') + (adet === 1 ? 'Duyduğun ses ' : 'Sesler (pesten tize): ') + ns.map(oktavAd).join(' – ') + (o.ad ? ' · ' + o.ad : '') + '.'; } });
  }

  /* ================= 01 Porte ================= */
  S['porte-anahtar'] = {
    uret: function (sv, onceki, ayar) {
      var an = ayar.anahtar || 'sol', n = M.Uretici.porteNotasi(an, sv, onceki && onceki.n), ad = P.notaAdi(an, n.pos, n.acc), d = P.mod7(P.dizin(an, n.pos));
      var dig = [1, 2, 6, 5, 3].map(function (k) { return P.ADLAR[(d + k) % 7] + P.isaret(n.acc); });
      if (n.acc) dig = [P.ADLAR[d], P.ADLAR[d] + P.isaret(-n.acc)].concat(dig);
      dig = dig.filter(function (x) { return ['Mi♯', 'Si♯', 'Do♭', 'Fa♭'].indexOf(x) < 0; });
      var k = karistir(ad, dig.slice(0, 3)); return { n: n, ad: ad, an: an, ops: k.ops, dogru: k.dogru, alt: P.ANAHTAR[an].ad };
    },
    goster: function (q, a) {
      a.porte({ anahtar: q.an, notlar: [{ pos: q.n.pos, acc: q.n.acc }], aciklama: 'Porte üzerinde bir nota' }); a.gb('Bu notanın adı nedir?'); a.cap(P.ANAHTAR[q.an].ad);
      a.secenekler(q.ops.map(function (x) { return { ad: x }; }), q.dogru, { kol: 4, sonra: function (i, ok) { E.cal(q.n.midi); return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.ad + ' (' + P.yerAdi(q.n.pos) + ').'; } });
    }
  };
  /* ================= 02 Tek ses ================= */
  S['tek-ses'] = {
    uret: function (sv, onceki, ayar) { var an = ayar.anahtar || 'sol', n = M.Uretici.porteNotasi(an, sv, onceki && onceki.n), d = P.dizin(an, n.pos); return { n: n, ns: [{ pos: n.pos, acc: n.acc, ad: n.ad + P.isaret(n.acc), midi: n.midi, d: d }], alt: 'Tek ses' }; },
    goster: function (q, a) { bul(a, q.ns, { verilen: a.seviye === 0 && !a.sinav ? [60] : null }); }
  };
  /* ================= 03 Aralık ================= */
  /* n: basamak farkı, s: yarım ses — ad her zaman ikisinden birlikte çıkar */
  var ARALIK = [[[2, 4], [3, 5], [4, 7], [7, 12]], [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 7], [5, 8], [5, 9], [7, 12]], [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 7], [5, 8], [5, 9], [6, 10], [6, 11], [7, 12]]];
  var YAZILI = [[1, 3], [2, 3], [3, 6], [4, 6], [4, 8], [5, 8], [2, 4], [6, 9], [5, 9], [1, 2], [6, 10]];
  var IKIZ = { '1,3': [2, 3], '2,3': [1, 3], '3,6': [4, 6], '4,6': [3, 6], '4,8': [5, 8], '5,8': [4, 8], '6,9': [5, 9], '5,9': [6, 9], '5,10': [6, 10], '6,10': [5, 10], '1,2': [2, 2], '2,4': [3, 4] };
  function aralikNota(an, n, s) {
    for (var d = 0; d < 400; d++) {
      var pos = -3 + M.rnd(12), h = P.mod7(P.dizin(an, pos)), acc = Math.random() < 0.3 ? pick([-1, 1]) : 0, k1 = { pos: pos, acc: acc, ad: P.ADLAR[h] + P.isaret(acc), d: P.dizin(an, pos) };
      if ((acc === 1 && (h === 2 || h === 6)) || (acc === -1 && (h === 0 || h === 3))) continue;
      var k2 = A.ikinci(an, k1, s, n, 1); if (!k2 || k2.pos > 12) continue;
      k2.d = P.dizin(an, k2.pos); [k1, k2].forEach(function (k) { k.midi = P.d2m(k.d, k.acc); });
      return [k1, k2];
    }
    return null;
  }
  S.aralik = {
    uret: function (sv, onceki, ayar) {
      var tip = turSec(sv === 0 ? ['duy'] : ['duy', 'duy', 'yazili'], onceki, ayar), an = ayar.anahtar || 'sol', hv = tip === 'duy' ? ARALIK[sv] : YAZILI, x, ns, n = 0;
      do { x = pick(hv); ns = aralikNota(an, x[0], x[1]); n++; } while ((!ns || (onceki && onceki.x && onceki.x + '' === x + '')) && n < 40);
      var ad = A.ad(x[0], x[1]), dig;
      if (tip === 'duy') dig = M.shuffle(hv.filter(function (y) { return y !== x; })).slice(0, 3).map(function (y) { return A.ad(y[0], y[1]); });
      else { var iz = IKIZ[x + ''], izAd = iz && A.ad(iz[0], iz[1]); dig = M.shuffle(YAZILI.filter(function (y) { return A.ad(y[0], y[1]) !== ad && A.ad(y[0], y[1]) !== izAd; })).slice(0, izAd ? 2 : 3).map(function (y) { return A.ad(y[0], y[1]); }); if (izAd) dig.unshift(izAd); }
      var k = karistir(ad, dig); return { tip: tip, x: x, ns: ns, ad: ad, ops: k.ops, dogru: k.dogru, melodik: Math.random() < 0.6, alt: tip === 'duy' ? 'Aralık duyma' : 'Yazılı aralık adı' };
    },
    goster: function (q, a) {
      var m = q.ns.map(function (n) { return n.midi; }), an = a.ayar.anahtar || 'sol';
      function yaz() { a.porteKap.innerHTML = ''; a.porte({ anahtar: an, notlar: q.ns.map(function (n) { return { pos: n.pos, acc: n.acc, etiket: q.tip === 'duy' ? n.ad : undefined }; }) }); }
      if (q.tip === 'yazili') { yaz(); a.gb('Yazılı aralığın adı nedir? Harfleri say, sonra yarım sesleri.'); }
      else { a.porteKap.innerHTML = gizli('?', q.melodik ? 'İki ses sırayla' : 'İki ses birlikte'); a.gb('Duyduğun aralık hangisi?'); a.dinle(function () { E.cal(m, q.melodik ? { aralik: 0.8, sure: 1.1 } : { es: true, sure: 1.9 }); }); }
      a.secenekler(q.ops.map(function (x) { return { ad: x }; }), q.dogru, { kol: 4, sonra: function (i, ok) { if (!a.sinav && q.tip === 'duy') yaz(); if (q.tip === 'yazili') E.cal(m, { aralik: 0.7 }); return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.ad + '. ' + q.ns[0].ad + '–' + q.ns[1].ad + ': ' + (q.x[0] + 1) + ' harf, ' + q.x[1] + ' yarım ses.'; } });
    }
  };
  /* ================= 04 Çift ses ================= */
  var CIFT = [[[2, 3], [2, 4], [3, 5], [4, 7], [5, 8], [5, 9], [7, 12]], [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 7], [5, 8], [5, 9], [6, 10], [6, 11]], [[1, 1], [1, 2], [2, 3], [2, 4], [3, 5], [3, 6], [4, 6], [4, 7], [5, 8], [5, 9], [6, 10], [6, 11]]];
  S['cift-ses'] = {
    uret: function (sv, onceki, ayar) { var x, ns, n = 0; do { x = pick(CIFT[sv]); ns = aralikNota(ayar.anahtar || 'sol', x[0], x[1]); n++; } while ((!ns || (onceki && onceki.x + '' === x + '')) && n < 60); return { x: x, ns: ns, ad: A.ad(x[0], x[1]), alt: 'İki sesi bulma' }; },
    goster: function (q, a) { bul(a, q.ns, { ad: q.ad }); }
  };
  /* ================= 05 Dizi ve tonalite ================= */
  S['dizi-tonalite'] = {
    uret: function (sv, onceki, ayar) {
      var tip = turSec(['tur', 'tur', 'donanim'], onceki, ayar), lim = [2, 4, 5][sv], q = { tip: tip }, k;
      if (tip === 'tur') { var tl = sv === 0 ? ['maj', 'dmin'] : D.SIRA, t, h, n = 0; do { t = pick(tl); h = pick(D.havuz([t], lim)); n++; } while (onceki && onceki.h && onceki.h.harf === h.harf && n < 20); q.h = h; q.ton = D.ton(h.harf, h.acc, t); q.ops = tl.map(function (x) { return D.TUR[x].ad; }); q.dogru = tl.indexOf(t); q.alt = 'Dizi türü duyma'; }
      else { var mj = D.havuz(['maj'], lim).filter(function (x) { return D.ton(x.harf, x.acc, 'maj').donanim.adet > 0; }), r, mi = Math.random() < 0.5; do { r = pick(mj); } while (onceki && onceki.r && onceki.r.harf === r.harf && onceki.r.acc === r.acc); q.r = r; q.minor = mi; q.ton = D.ton(r.harf, r.acc, 'maj');
        var ad = mi ? D.tonAdi(q.ton.rolatif) : q.ton.tonAd; k = karistir(ad, M.shuffle(D.havuz(['maj'], lim + 1).map(function (x) { var t2 = D.ton(x.harf, x.acc, 'maj'); return mi ? D.tonAdi(t2.rolatif) : t2.tonAd; }).filter(function (x) { return x !== ad; })).slice(0, 3)); q.ops = k.ops; q.dogru = k.dogru; q.alt = 'Donanımdan ton bulma'; }
      return q;
    },
    goster: function (q, a) {
      var an = a.ayar.anahtar || 'sol', don = q.ton.donanim, op = q.ops.map(function (x) { return { ad: x }; });
      if (q.tip === 'donanim') { a.porte({ anahtar: an, notlar: [], donanim: don }); a.gb('Bu donanımın ' + (q.minor ? 'minör' : 'majör') + ' tonu hangisidir?'); a.secenekler(op, q.dogru, { kol: 4, sonra: function (i, ok) { return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.ops[q.dogru] + '. ' + D.donanimMetni(don) + (q.minor ? '; ilgili majörü ' + q.ton.tonAd : '') + '.'; } }); return; }
      var bot = P.ANAHTAR[an].bot, d0 = bot - 2; while (P.mod7(d0) !== q.h.harf) d0++; var m = D.midiler(q.ton.cik, d0);
      a.porteKap.innerHTML = gizli('Dizi', 'Sekiz ses, çıkıcı'); a.gb('Çalınan dizinin türü hangisi?'); a.dinle(function () { E.cal(m, { aralik: 0.42, sure: 0.6 }); });
      a.secenekler(op, q.dogru, { kol: q.ops.length, sonra: function (i, ok) { if (!a.sinav) { a.porteKap.innerHTML = ''; a.porte({ anahtar: an, sik: true, notlar: q.ton.cik.map(function (x, j) { return { pos: d0 + j - bot, acc: x.acc, etiket: P.ADLAR[x.harf] + P.isaret(x.acc) }; }) }); } return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.ton.ad + '.'; } });
    }
  };
  /* ================= 06 Akor ve üç ses ================= */
  S['akor-uc-ses'] = {
    uret: function (sv, onceki, ayar) {
      var tip = turSec(['tur', 'bul'], onceki, ayar), tl = sv === 0 ? ['maj', 'min'] : K.SIRA, q = { tip: tip }, n = 0, r, ak, sv2;
      do { var t = pick(tl); r = pick(K.havuz([t], [1, 2, 2][sv], false)); q.cev = sv === 2 && t !== 'aug' ? M.rnd(3) : 0; ak = K.kur(r.harf, r.acc, t); sv2 = K.sesler(ak, q.cev, ayar.anahtar || 'sol'); n++; } while ((!sv2 || (onceki && onceki.ak && onceki.ak.ad === ak.ad)) && n < 60);
      q.ak = ak; q.ns = sv2; q.tl = tl; q.dogru = tl.indexOf(ak.tur); q.alt = tip === 'tur' ? 'Akor türü' : 'Üç sesi bulma'; return q;
    },
    goster: function (q, a) {
      if (q.tip === 'bul') { bul(a, q.ns, { ad: q.ak.ad + (q.cev ? ', ' + K.CEVRIM[q.cev].ad : '') }); return; }
      var m = q.ns.map(function (n) { return n.midi; }); a.porteKap.innerHTML = gizli('Akor', 'Üç ses birlikte'); a.gb('Akorun türü hangisi?'); a.dinle(function () { E.cal(m, { es: true, sure: 2.1 }); });
      a.secenekler(q.tl.map(function (t) { return { ad: K.TUR[t].ad, alt: K.TUR[t].kisa }; }), q.dogru, { kol: q.tl.length, sonra: function (i, ok) { if (!a.sinav) akorCiz(a, q.ns); return (ok ? 'Doğru: ' : 'Doğrusu: ') + q.ak.ad + ' (' + q.ak.notlar.map(function (x) { return x.ad; }).join('–') + ').'; } });
    }
  };
  /* ================= 07 Ezgi tekrarı ================= */
  var EZGI = [{ n: 4, tip: 0, h: [[0, 0, 'maj'], [4, 0, 'maj'], [3, 0, 'maj']] }, { n: 6, tip: 1, h: [[0, 0, 'maj'], [4, 0, 'maj'], [1, 0, 'maj'], [5, 0, 'dmin'], [2, 0, 'dmin'], [1, 0, 'dmin']] }, { n: 8, tip: 1, h: [[5, 0, 'hmin'], [2, 0, 'hmin'], [1, 0, 'hmin'], [6, -1, 'maj'], [1, 0, 'maj']] }];
  S['ezgi-tekrari'] = {
    uret: function (sv, onceki, ayar) { var L = EZGI[sv], n = 0, h, c, s; do { h = pick(L.h); c = Z.kur(h[0], h[1], h[2], ayar.anahtar || 'sol'); s = Z.uret(c, { n: L.n, tip: L.tip }); n++; } while (!s && n < 50); return { c: c, mel: s.map(c.nota), alt: L.n + ' notalık ezgi' }; },
    goster: function (q, a) {
      var c = q.c, gir = [], N = q.mel.length, m = q.mel.map(function (n) { return n.midi; }), kl;
      function not(l, renk) { return l.map(function (n, i) { return Z.goster(c, n, renk(i), i === 0 ? undefined : false); }); }
      var p = a.porte({ anahtar: c.anahtar, sik: true, notlar: not([q.mel[0]], function () { return C.mavi; }), donanim: Z.donanimOpt(c), tikla: function (pos) { ekle(Z.konumdan(c, pos)); } });
      var d = a.ekle('<div class="ezgi-eylem"><button type="button" class="dugme-ince" data-is="geri">↶ Geri al</button><button type="button" class="dugme dugme--kat" data-is="onay">Cevabı onayla</button><span class="tahta-ipucu"></span></div><div></div>');
      kl = a.canli(M.Klavye.kur(d.lastChild, { oktav: Math.floor(Math.min.apply(null, m) / 12) - 1, oktavDugme: true, tikla: function (x) { var n = Z.mididen(c, x); if (n) ekle(n); } }));
      function ciz() { p.guncelle({ notlar: not([q.mel[0]].concat(gir), function (i) { return i ? C.koyu : C.mavi; }) }); kl.temizle(); kl.isaretle(m[0], 'ref'); M.$('[data-is="onay"]', d).disabled = a.kilit || gir.length < N - 1; M.$('[data-is="geri"]', d).disabled = a.kilit || !gir.length; M.$('.tahta-ipucu', d).textContent = gir.length + 1 + ' / ' + N + ' nota'; }
      function ekle(n) { E.cal(n.midi, { sure: 0.8, gibi: m }); if (a.kilit || gir.length >= N - 1) return; gir.push(n); ciz(); }
      function onay() {
        if (a.kilit || gir.length < N - 1) return; var ok = q.mel.map(function (n, i) { return !i || gir[i - 1].midi === n.midi; }), t = ok.filter(Boolean).length - 1;
        if (!a.sinav) p.guncelle({ notlar: q.mel.map(function (n, i) { return Z.goster(c, n, !i ? C.mavi : ok[i] ? C.yesil : C.turuncu, n.ad); }) });
        a.sonuc({ puan: t / (N - 1), metin: (t === N - 1 ? 'Doğru! ' : t + ' / ' + (N - 1) + ' nota doğru. ') + 'Ezgi: ' + q.mel.map(function (n) { return n.ad; }).join(' – ') + '.' }); M.$$('[data-is]', d).forEach(function (b) { b.disabled = true; });
      }
      M.$('[data-is="geri"]', d).addEventListener('click', function () { gir.pop(); ciz(); }); M.$('[data-is="onay"]', d).addEventListener('click', onay); a.onay(onay);
      a.gb('İlk nota verildi (' + oktavAd(q.mel[0]) + '). Ezgiyi dinle, kalanını porteye ya da klavyeye gir.'); a.cap(c.ton.ad); ciz(); a.dinle(function () { E.cal(m, { aralik: 0.62, sure: 0.9 }); });
    }
  };

  /* ================= 08 Sanal Dikte ================= */
  var DIKTE = [
    { say: 2, olcu: ['2/4', '3/4', '4/4'], hucre: 'temel', tip: 0, enAz: 4, enCok: 8, h: [[0, 0, 'maj'], [4, 0, 'maj'], [3, 0, 'maj']], bpm: 72 },
    { say: 2, olcu: ['3/4', '4/4'], hucre: 'temel', tip: 1, enAz: 5, enCok: 9, h: [[0, 0, 'maj'], [4, 0, 'maj'], [3, 0, 'maj'], [5, 0, 'dmin'], [2, 0, 'dmin'], [1, 0, 'dmin']], bpm: 72 },
    { say: 4, olcu: ['2/4', '3/4'], hucre: 'noktali', tip: 1, enAz: 8, enCok: 13, h: [[5, 0, 'hmin'], [2, 0, 'hmin'], [1, 0, 'hmin'], [1, 0, 'maj'], [6, -1, 'maj']], bpm: 76 }
  ];
  var DEG = [['2', '4', '8'], ['2', '4', '8'], ['2', '4.', '4', '8.', '8', '16']];
  function dikteUret(sv, anahtar, o) { var L = Object.assign({}, DIKTE[sv], o || {}), n = 0, q = null; while (!q && n < 30) { var h = pick(L.h); q = M.Dikte.uret({ harf: h[0], acc: h[1], tur: h[2], anahtar: anahtar, olcu: pick(L.olcu), say: L.say, hucre: L.hucre, tip: L.tip, enAz: L.enAz, enCok: L.enCok }); n++; } if (q) q.bpm = L.bpm; return q; }
  M.MelodikOrtak.dikteUret = dikteUret;
  /* Perde yazma alanı: porte üzerinde sütuna tıkla = o notanın perdesi. Dönüş: { yaz, tam, verilen } */
  M.MelodikOrtak.perdeYazici = function (o) {
    /* o: { porte, blok, q, degisti(tam), kilit() } — q: M.Dikte.uret sonucu */
    var q = o.q, c = q.c, dz = R.duz(q.r), bas = R.baslangiclar(q.r), v = q.mel.map(function (n, i) { return i === 0 ? n : null; }), sec = Math.min(1, bas.length - 1), sira = {}, son = -1, HEP = q.mel.map(function (n) { return n.midi; });
    dz.forEach(function (x) { if (!x.e.s) { if (bas.some(function (b) { return b.k === x.k; })) son++; sira[x.k] = son; } });
    o.blok.innerHTML = '<div class="ezgi-eylem"><button type="button" class="dugme-ince" data-y="-1">◀ Önceki nota</button><button type="button" class="dugme-ince" data-y="1">Sonraki nota ▶</button><span class="secici secici--mini" role="group" aria-label="Seçili notanın değiştiricisi">' +
      [[-1, '♭'], [0, '♮'], [1, '♯']].map(function (x) { return '<button type="button" class="cip-dugme" data-acc="' + x[0] + '" aria-label="' + (x[0] < 0 ? 'Bemol' : x[0] ? 'Diyez' : 'Bekar') + '">' + x[1] + '</button>'; }).join('') + '</span><span class="tahta-ipucu"></span></div>';
    function renk(k) { var i = sira[k]; return i == null ? null : i === 0 ? C.mavi : i === sec && !o.kilit() ? C.turuncu : null; }
    function ciz() {
      var p = M.Dikte.perdeler(c, q.r, v);
      o.porte.guncelle({ olculer: q.r, olcu: q.olcu, perde: p, renk: renk }); var n = v[sec], t = v.every(Boolean);
      M.$('.tahta-ipucu', o.blok).textContent = (sec + 1) + '. nota' + (n ? ': ' + oktavAd(n) : ' seçili: porteye dokun');
      M.$$('[data-acc]', o.blok).forEach(function (b) { b.disabled = o.kilit() || !n || !sec; b.setAttribute('aria-checked', String(!!n && n.acc === +b.dataset.acc)); }); o.degisti(t);
    }
    function koy(i, n) { if (!i || o.kilit()) return; v[i] = n; E.cal(n.midi, { sure: 0.7, gibi: HEP }); sec = i; var j = v.indexOf(null); if (j > 0) sec = j; ciz(); }
    o.porte.guncelle({ tikla: function (b) { if (o.kilit()) return; var i = sira[b.k]; if (i == null) return; if (i === 0) return; koy(i, Z.konumdan(c, b.pos)); }, hayalet: true });
    o.blok.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled || o.kilit()) return;
      if (b.dataset.y) { sec = M.clamp(sec + +b.dataset.y, 1, v.length - 1); ciz(); }
      else if (v[sec]) { var n = v[sec], acc = +b.dataset.acc; v[sec] = { d: n.d, pos: n.pos, harf: n.harf, acc: acc, midi: P.d2m(n.d, acc), ad: P.ADLAR[n.harf] + P.isaret(acc) }; E.cal(v[sec].midi, { sure: 0.7, gibi: HEP }); ciz(); }
    });
    function tus(e) { if (o.kilit() || !o.blok.offsetParent || !v[sec] || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') || /^(SELECT|INPUT)$/.test(e.target.tagName) || (e.target.getAttribute && e.target.getAttribute('role') === 'radio')) return; e.preventDefault(); var i = sec, n = Z.konumdan(c, M.clamp(v[i].pos + (e.key === 'ArrowUp' ? 1 : -1), -5, 13)); v[i] = n; E.cal(n.midi, { sure: 0.6, gibi: HEP }); ciz(); }
    document.addEventListener('keydown', tus); ciz();
    return { klavye: function (m) { var n = Z.mididen(c, m); if (n && n.pos >= -5 && n.pos <= 13) koy(sec, n); }, get verilen() { return v.slice(); }, ciz: ciz, yokEt: function () { document.removeEventListener('keydown', tus); } };
  };
  S['sanal-dikte'] = {
    uret: function (sv, onceki, ayar) { var q = dikteUret(sv, ayar.anahtar || 'sol'); q.deg = DEG[sv]; q.ritimVar = sv === 0; q.alt = sv === 0 ? 'Perde yazma' : 'Ritim ve perde yazma'; return q; },
    goster: function (q, a) {
      var c = q.c, ol = R.OLCU[q.olcu], ritimP = 1, porte, y, pasif = q.ritimVar || a.sinav, m = q.mel.map(function (n) { return n.midi; }), d;
      function cal(renk) { return function () { M.Zaman.ritimCal(q.r, { olcu: q.olcu, bpm: q.bpm, notalar: m, sayim: 1, porte: a.kilit && !a.sinav ? porte : null, renk: renk }); }; }
      var son = null; a.cap('<strong>' + c.ton.ad + '</strong> · ilk nota ' + oktavAd(q.mel[0]));
      porte = a.ritim({ olculer: pasif ? q.r : [], olcu: q.olcu, cizgi: 5, anahtar: c.anahtar, donanim: Z.donanimOpt(c), perde: [], bitis: pasif, aciklama: 'Dikte portesi' });
      if (pasif) perdeAsama(); else ritimAsama();
      a.dinle(function () { cal(son)(); }, '▶ Tekrar çal');
      function ritimAsama() {
        a.gb('1. aşama · Ritim iskeletini yaz (' + ol.ad + ', ' + q.r.length + ' ölçü). Bir ölçü sayımdan sonra başlar.'); d = a.ekle('');
        y = M.RitimYazici.kur(d, { olcu: q.olcu, say: q.r.length, degerler: q.deg, degisti: function (o, tam) { porte.guncelle({ olculer: o, bitis: tam }); b.disabled = !tam; } });
        var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme dugme--kat'; b.textContent = 'Perdelere geç →'; b.disabled = true; M.$('.palet-eylem', d).appendChild(b);
        function gec() {
          if (!y.tam) return; var ben = R.baslangiclar(y.olculer), dog = R.baslangiclar(q.r), H = {}; ben.forEach(function (x) { H[x.t] = x.sure; });
          var ok = dog.filter(function (x) { return H[x.t] === x.sure; }).length; ritimP = R.esit(y.olculer, q.r) ? 1 : ok / Math.max(ben.length, dog.length); d.remove();
          perdeAsama(ritimP === 1 ? 'Ritim tamam! ' : 'Ritimde ' + ok + ' / ' + dog.length + ' nota doğruydu; iskelet düzeltildi. ');
        }
        b.addEventListener('click', gec); a.onay(gec);
      }
      function perdeAsama(on) {
        a.gb((on || '') + (pasif ? 'Ritim verildi. ' : '2. aşama · ') + 'Notaların perdelerini yaz: sütuna dokun ya da klavyeyi kullan.');
        d = a.ekle('<div></div><div></div><div class="ezgi-eylem"><button type="button" class="dugme-ince" data-is="cal">▶ Yazdığımı çal</button><button type="button" class="dugme dugme--kat" data-is="onay" disabled>Cevabı onayla</button></div>');
        var on2 = M.$('[data-is="onay"]', d), w = a.canli(M.MelodikOrtak.perdeYazici({ porte: porte, blok: d.children[0], q: q, kilit: function () { return a.kilit; }, degisti: function (t) { on2.disabled = !t || a.kilit; } }));
        a.canli(M.Klavye.kur(d.children[1], { oktav: Math.floor(Math.min.apply(null, m) / 12) - 1, oktavDugme: true, tikla: function (x) { if (a.kilit) E.cal(x); else w.klavye(x); } }));
        var bc = M.$('[data-is="cal"]', d); if (a.sinav) bc.hidden = true;
        bc.addEventListener('click', function () { var v = w.verilen, l = 0; while (l < v.length && v[l]) l++; if (l) E.cal(v.slice(0, l).map(function (n) { return n.midi; }), { aralik: 0.5, sure: 0.7, gibi: m }); });
        function onay() {
          var v = w.verilen; if (a.kilit || !v.every(Boolean)) return;
          var s = M.Dikte.karsilastir(q.mel, v).slice(1), top = s.reduce(function (x, z) { return x + z; }, 0), pp = top / s.length, tam = s.filter(function (x) { return x === 1; }).length, es = s.filter(function (x) { return x === 0.5; }).length;
          on2.disabled = true;
          if (!a.sinav) {
            var bas = R.baslangiclar(q.r), kr = {}; bas.forEach(function (x, i) { kr[x.k] = i === 0 ? C.mavi : s[i - 1] === 1 ? C.yesil : C.turuncu; }); son = function (k) { return kr[k] || null; };
            porte.guncelle({ perde: q.perde, renk: son, tikla: null, etiket: function (k) { for (var i = 0; i < bas.length; i++) if (bas[i].k === k) return q.mel[i].ad; } });
            if (pp < 1) { var z = a.ekle('<p class="q-yan">Senin yazdığın:</p><div class="tahta tahta--ince"><div></div></div>'); a.ritim({ olculer: q.r, olcu: q.olcu, cizgi: 5, anahtar: c.anahtar, donanim: Z.donanimOpt(c), perde: M.Dikte.perdeler(c, q.r, v), renk: son }, M.$('.tahta div', z)); }
          }
          a.sonuc({ puan: pasif ? pp : 0.4 * ritimP + 0.6 * pp, otomatik: false, metin: (pasif ? '' : 'Ritim %' + Math.round(ritimP * 100) + ' · ') + tam + ' / ' + s.length + ' perde doğru' + (es ? '; ' + es + ' notada ses doğru, yazım farklı (yarım puan)' : '') + '.' });
        }
        on2.addEventListener('click', onay); a.onay(onay);
      }
    }
  };

  /* ================= 09 Dört Ses ================= */
  var DORT = [['maj8', 'min8', 'dom7'], ['maj8', 'min8', 'dom7', 'maj7', 'min7'], ['dom7', 'maj7', 'min7', 'yek7', 'eks7']];
  S['dort-ses'] = {
    uret: function (sv, onceki, ayar) {
      var tip = turSec(sv === 2 ? ['tur', 'bul', 'bul', 'cevrim'] : ['tur', 'bul'], onceki, ayar), tl = DORT[sv], q = { tip: tip }, n = 0, r, t, ns;
      do {
        t = pick(tip === 'cevrim' ? ['dom7', 'maj7', 'min7'] : tl); r = pick(Y.havuz([t], [1, 2, 3][sv]));
        q.cev = tip === 'cevrim' ? M.rnd(4) : sv === 2 && t !== 'eks7' ? M.rnd(4) : 0;          /* eksik yedili simetriktir: çevrimleri kulakla ayırt edilmez */
        q.ak = Y.kur(r.harf, r.acc, t); ns = Y.sesler(q.ak, q.cev, ayar.anahtar || 'sol'); n++;
      } while ((!ns || (onceki && onceki.ak && onceki.ak.ad === q.ak.ad)) && n < 80);
      q.ns = ns; q.tl = tl; q.dogru = tl.indexOf(t); q.alt = tip === 'tur' ? 'Dört sesli akor türü' : tip === 'bul' ? 'Dört sesi bulma' : 'Yedili akor çevrimi'; return q;
    },
    goster: function (q, a) {
      var m = q.ns.map(function (n) { return n.midi; }), T = Y.TUR[q.ak.tur], CV = Y.CEVRIM[q.cev], kat = T.harf[3] === 7, tamAd = q.ak.ad + (kat ? '' : ' · ' + CV.ad + (q.cev ? ' (' + CV.sayi + ')' : ''));
      if (q.tip === 'bul') { bul(a, q.ns, { ad: tamAd, verilen: a.seviye === 0 && !a.sinav ? [m[0]] : null, soru: a.seviye === 0 && !a.sinav ? 'En pes ses noktayla işaretli. Dört sesi seç: önce tiz, sonra içtekiler.' : 'Sıra: en pes, en tiz, sonra iç sesler.' }); return; }
      a.porteKap.innerHTML = gizli(q.tip === 'cevrim' ? T.ad : 'Dört ses', q.tip === 'cevrim' ? 'Basta hangi ses var?' : 'Dört ses birlikte'); a.gb(q.tip === 'cevrim' ? 'Akor ' + T.ad.toLocaleLowerCase('tr') + '. Hangi durumda çalınıyor?' : 'Akorun türü hangisi?');
      a.dinle(function () { E.cal(m, { es: true, sure: 2.5 }); }); a.dugme('▶ Pesten tize', function () { if (!a.sinav) E.cal(m, { aralik: 0.55, sure: 0.9 }); }).hidden = a.sinav;
      var op = q.tip === 'cevrim' ? Y.CEVRIM.map(function (x) { return { ad: x.ad, alt: x.sayi + ' · basta ' + x.bas }; }) : q.tl.map(function (t) { return { ad: Y.TUR[t].ad, alt: Y.TUR[t].kisa }; });
      a.secenekler(op, q.tip === 'cevrim' ? q.cev : q.dogru, { kol: op.length, sonra: function (i, ok) { if (!a.sinav) akorCiz(a, q.ns, function (j, n) { return n.rol === 'kök' ? C.mavi : C.koyu; }); return (ok ? 'Doğru: ' : 'Doğrusu: ') + tamAd + ' (' + q.ns.map(function (x) { return x.ad; }).join('–') + ').'; } });
    }
  };
})(window.MHA);
