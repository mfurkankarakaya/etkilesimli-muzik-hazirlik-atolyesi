/* Dizi kuramı (majör ve minör dizileri, donanım, rölatif/paralel ton). M.Dizi
   Yazım kuralı: her basamak ayrı bir harf alır (Sol Majör: Sol La Si Do Re Mi Fa♯ Sol); çift değiştirici (𝄪 𝄫) gerektiren yazımlar geçersiz sayılır.
   harf: 0=Do … 6=Si; acc: −1 | 0 | +1. */
(function (M) {
  'use strict';
  var P = M.Perde, SEMI = [0, 2, 4, 5, 7, 9, 11];
  var TUR = {
    maj:  { id: 'maj',  ad: 'Majör',          kisa: 'Majör',   minor: false, cik: [2, 2, 1, 2, 2, 2, 1], in: [2, 2, 1, 2, 2, 2, 1] },
    dmin: { id: 'dmin', ad: 'Doğal Minör',    kisa: 'Doğal',   minor: true,  cik: [2, 1, 2, 2, 1, 2, 2], in: [2, 1, 2, 2, 1, 2, 2] },
    hmin: { id: 'hmin', ad: 'Armonik Minör',  kisa: 'Armonik', minor: true,  cik: [2, 1, 2, 2, 1, 3, 1], in: [2, 1, 2, 2, 1, 3, 1] },
    mmin: { id: 'mmin', ad: 'Melodik Minör',  kisa: 'Melodik', minor: true,  cik: [2, 1, 2, 2, 2, 2, 1], in: [2, 1, 2, 2, 1, 2, 2] }
  };
  var SIRA = ['maj', 'dmin', 'hmin', 'mmin'];
  function adi(harf, acc) { return P.ADLAR[harf] + P.isaret(acc); }

  /* desen: 7 adımlık yarım ses dizisi → 8 notanın yazımı. Geçersizse null. */
  function yaz(harf, acc, desen) {
    var pc = ((SEMI[harf] + acc) % 12 + 12) % 12, out = [{ i: 0, harf: harf, acc: acc, pc: pc, ara: 0 }], top = 0;
    for (var i = 1; i <= 7; i++) {
      top += desen[i - 1];
      var h = (harf + i) % 7, hedef = (SEMI[harf] + acc + top) % 12;
      var a = ((hedef - SEMI[h]) % 12 + 12) % 12; if (a > 6) a -= 12;
      if (Math.abs(a) > 1) return null;
      out.push({ i: i, harf: h, acc: a, pc: hedef, ara: desen[i - 1] });
    }
    return out;
  }
  /* Bir dizinin (tür, yön) notaları. yon: 1 çıkıcı, −1 inici (melodik minörde inici = doğal minör). */
  function dizi(harf, acc, tur, yon) {
    var T = TUR[tur], n = yaz(harf, acc, yon < 0 ? T.in : T.cik);
    return n;
  }
  /* Donanım: ana (majör ya da doğal minör) dizinin değiştiricileri. { tur: 1|−1|0, adet, harfler } ya da null */
  function donanim(harf, acc, minor) {
    var n = yaz(harf, acc, (minor ? TUR.dmin : TUR.maj).cik);
    if (!n) return null;
    var ds = 0, bs = 0, hf = [];
    n.slice(0, 7).forEach(function (x) { if (x.acc > 0) { ds++; hf.push(x.harf); } else if (x.acc < 0) { bs++; hf.push(x.harf); } });
    if (ds && bs) return null;
    return { tur: ds ? 1 : bs ? -1 : 0, adet: ds + bs, harfler: hf };
  }
  /* Bir tonaliteyi her yönüyle tanımlar; yazılamıyorsa null. */
  function ton(harf, acc, tur) {
    var T = TUR[tur];
    var c = dizi(harf, acc, tur, 1), i = dizi(harf, acc, tur, -1), don = donanim(harf, acc, T.minor);
    if (!c || !i || !don) return null;
    var r = null, par = null;
    var rhar = null;
    if (!T.minor) { var m = yaz(harf, acc, TUR.maj.cik); rhar = { harf: m[5].harf, acc: m[5].acc, minor: true }; }
    else { var d = yaz(harf, acc, TUR.dmin.cik); rhar = { harf: d[2].harf, acc: d[2].acc, minor: false }; }
    r = rhar;
    par = { harf: harf, acc: acc, minor: !T.minor };
    return { harf: harf, acc: acc, tur: tur, minor: T.minor, cik: c, inis: i, donanim: don,
      kok: adi(harf, acc), ad: adi(harf, acc) + ' ' + T.ad, tonAd: adi(harf, acc) + (T.minor ? ' Minör' : ' Majör'),
      rolatif: r, paralel: par };
  }
  function tonAdi(x) { return adi(x.harf, x.acc) + (x.minor ? ' Minör' : ' Majör'); }
  function donanimMetni(d) {
    if (!d || !d.adet) return 'Donanımda değiştirici yok';
    return d.adet + (d.tur > 0 ? '♯' : '♭') + ' (' + d.harfler.slice().sort(function (a, b) { var o = d.tur > 0 ? [3,0,4,1,5,2,6] : [6,2,5,1,4,0,3]; return o.indexOf(a) - o.indexOf(b); }).map(function (h) { return P.ADLAR[h] + (d.tur > 0 ? '♯' : '♭'); }).join(', ') + ')';
  }
  /* Tüm geçerli (harf, acc, tür) tonaliteleri; azami donanım sayısıyla sınırlanabilir. Yalnızca dört türün de yazılabildiği kökler (minörde). */
  function havuz(turler, azami) {
    var out = [];
    turler.forEach(function (tur) {
      for (var h = 0; h < 7; h++) for (var a = -1; a <= 1; a++) {
        var okTur = TUR[tur].minor ? ['dmin', 'hmin', 'mmin'] : [tur];
        var hepsi = okTur.every(function (t) { return !!ton(h, a, t); });
        var t0 = hepsi ? ton(h, a, tur) : null;
        if (t0 && t0.donanim.adet <= azami) out.push({ harf: h, acc: a, tur: tur });
      }
    });
    return out;
  }
  /* Notaların porteye / MIDI'ye çevrimi: kokD = kökün diyatonik dizini (P.dizin) */
  function midiler(notalar, kokD) { return notalar.map(function (x) { return P.d2m(kokD + x.i, x.acc); }); }

  M.Dizi = { TUR: TUR, SIRA: SIRA, yaz: yaz, dizi: dizi, donanim: donanim, ton: ton, tonAdi: tonAdi, donanimMetni: donanimMetni, havuz: havuz, midiler: midiler, adi: adi };
})(window.MHA);
