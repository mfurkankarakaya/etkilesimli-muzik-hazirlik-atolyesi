/* Dört sesli akorlar: yedili akorlar ve kökü katlanmış üç sesliler. M.Yedili
   Yazım: kök, 3’lü, 5’li, 7’li ardışık üçlü harflerdir (Do–Mi–Sol–Si♭; “La♯” asla). Her aralık harf farkı + yarım ses ile denetlenir.
   Adlar ve kuruluşlar: Ankara Üniversitesi Açık Ders “dört sesli akorlar” notları (M7: B3+K3+B3, m7: K3+B3+K3, D7: B3+K3+K3,
   yarı eksik: K3+K3+B3, eksik: K3+K3+K3). Çevrim şifreleri: 7 · 6/5 · 4/3 · 2. */
(function (M) {
  'use strict';
  var P = M.Perde, SEMI = [0, 2, 4, 5, 7, 9, 11];
  var TUR = {
    maj8: { id: 'maj8', ad: 'Majör + oktav', kisa: 'B3 + K3 + T4', harf: [0, 2, 4, 7], ses: [0, 4, 7, 12], ust: 'Tam 8’li', tini: 'parlak ve dingin; kök iki kez duyulur' },
    min8: { id: 'min8', ad: 'Minör + oktav', kisa: 'K3 + B3 + T4', harf: [0, 2, 4, 7], ses: [0, 3, 7, 12], ust: 'Tam 8’li', tini: 'durgun ve dingin; kök iki kez duyulur' },
    dom7: { id: 'dom7', ad: 'Dominant yedili', kisa: 'B3 + K3 + K3', harf: [0, 2, 4, 6], ses: [0, 4, 7, 10], ust: 'Küçük 7’li', tini: 'parlak ama gergin; toniğe çözülmek ister' },
    maj7: { id: 'maj7', ad: 'Majör yedili', kisa: 'B3 + K3 + B3', harf: [0, 2, 4, 6], ses: [0, 4, 7, 11], ust: 'Büyük 7’li', tini: 'yumuşak, içinde ince bir sürtünme var' },
    min7: { id: 'min7', ad: 'Minör yedili', kisa: 'K3 + B3 + K3', harf: [0, 2, 4, 6], ses: [0, 3, 7, 10], ust: 'Küçük 7’li', tini: 'koyu ve yumuşak' },
    yek7: { id: 'yek7', ad: 'Yarı eksik yedili', kisa: 'K3 + K3 + B3', harf: [0, 2, 4, 6], ses: [0, 3, 6, 10], ust: 'Küçük 7’li', tini: 'gergin, hüzünlü' },
    eks7: { id: 'eks7', ad: 'Eksik yedili', kisa: 'K3 + K3 + K3', harf: [0, 2, 4, 6], ses: [0, 3, 6, 9], ust: 'Eksik 7’li', tini: 'çok gergin; bütün aralıkları eşit' }
  };
  var SIRA = ['maj8', 'min8', 'dom7', 'maj7', 'min7', 'yek7', 'eks7'];
  var CEVRIM = [{ id: 0, ad: 'Kök durum', sayi: '7', bas: 'kök' }, { id: 1, ad: '1. çevrim', sayi: '6/5', bas: '3’lü' }, { id: 2, ad: '2. çevrim', sayi: '4/3', bas: '5’li' }, { id: 3, ad: '3. çevrim', sayi: '2', bas: '7’li' }];
  var ROL = ['kök', '3’lü', '5’li', '7’li'];
  function gecerli(h, a) { return Math.abs(a) <= 1 && !((a === 1 && (h === 2 || h === 6)) || (a === -1 && (h === 0 || h === 3))); }   /* Mi♯ Si♯ Do♭ Fa♭ ve çift işaret yok */
  function kur(harf, acc, tur) {
    if (!gecerli(harf, acc)) return null;
    var T = TUR[tur], n = [];
    for (var i = 0; i < 4; i++) {
      var h = (harf + T.harf[i]) % 7, hedef = SEMI[harf] + acc + T.ses[i], dogal = SEMI[h] + 12 * Math.floor((harf + T.harf[i]) / 7), a = hedef - dogal;
      if (!gecerli(h, a)) return null;
      n.push({ harf: h, acc: a, rol: T.harf[i] === 7 ? 'oktav' : ROL[i], ad: P.ADLAR[h] + P.isaret(a) });
    }
    return { harf: harf, acc: acc, tur: tur, notlar: n, kok: n[0].ad, ad: n[0].ad + ' ' + T.ad, isaret: n.reduce(function (s, x) { return s + Math.abs(x.acc); }, 0) };
  }
  /* Porteye yerleştirme: alttan üste dört ses. Katlanmış üç seslide çevrim yapılmaz. */
  function sesler(ak, cev, anahtar) {
    var T = TUR[ak.tur], bot = P.ANAHTAR[anahtar].bot, kat = T.harf[3] === 7;
    if (kat && cev) return null;
    var sira = [0, 1, 2, 3].map(function (i) { return (i + cev) % 4; }), ofs = sira.map(function (r, i) { return T.harf[r] + (r < cev ? 7 : 0); }), en = null;
    for (var d0 = bot - 16; d0 < bot + 12; d0++) {
      if (P.mod7(d0) !== ak.harf) continue;
      var lo = d0 + ofs[0] - bot, hi = d0 + ofs[3] - bot; if (lo < -4 || hi > 12) continue;
      var uz = Math.abs((lo + hi) / 2 - 4); if (!en || uz < en.uz) en = { d0: d0, uz: uz };
    }
    if (!en) return null;
    return sira.map(function (r, i) { var n = ak.notlar[r], d = en.d0 + ofs[i]; return { d: d, pos: d - bot, acc: n.acc, harf: n.harf, rol: n.rol, ad: n.ad, midi: P.d2m(d, n.acc) }; });
  }
  function havuz(turler, azami) {
    var out = [];
    turler.forEach(function (t) { for (var h = 0; h < 7; h++) for (var a = -1; a <= 1; a++) { var k = kur(h, a, t); if (k && k.isaret <= azami) out.push({ harf: h, acc: a, tur: t }); } });
    return out;
  }
  M.Yedili = { TUR: TUR, SIRA: SIRA, CEVRIM: CEVRIM, kur: kur, sesler: sesler, havuz: havuz };
})(window.MHA);
