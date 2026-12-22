/* Üç sesli akorlar (triad): diyatonik yazım, çevrimler, tonalite dereceleri. M.Akor
   Kural: kök, 3’lü ve 5’li ayrı harflerdir (Do Minör = Do–Mi♭–Sol, “Re♯” asla). Çift değiştirici gerektiren akorlar geçersiz sayılır. */
(function (M) {
  'use strict';
  var P = M.Perde, SEMI = [0, 2, 4, 5, 7, 9, 11];
  var TUR = {
    maj: { id: 'maj', ad: 'Majör', yapi: [4, 3], iki: ['Büyük 3’lü', 'Küçük 3’lü'], kisa: 'B3 + K3', bes: 'Tam 5’li', tini: 'parlak, açık' },
    min: { id: 'min', ad: 'Minör', yapi: [3, 4], iki: ['Küçük 3’lü', 'Büyük 3’lü'], kisa: 'K3 + B3', bes: 'Tam 5’li', tini: 'durgun, hüzünlü' },
    dim: { id: 'dim', ad: 'Eksik', yapi: [3, 3], iki: ['Küçük 3’lü', 'Küçük 3’lü'], kisa: 'K3 + K3', bes: 'Eksik 5’li', tini: 'gergin, çözülmek ister' },
    aug: { id: 'aug', ad: 'Artık', yapi: [4, 4], iki: ['Büyük 3’lü', 'Büyük 3’lü'], kisa: 'B3 + B3', bes: 'Artık 5’li', tini: 'belirsiz, havada' }
  };
  var SIRA = ['maj', 'min', 'dim', 'aug'];
  var CEVRIM = [
    { id: 0, ad: 'Kök durum', kisa: 'Kök', sayi: '5/3', bas: 'kök' },
    { id: 1, ad: '1. çevrim', kisa: '1. çevrim', sayi: '6', bas: '3’lü', ek: '6’lı akor' },
    { id: 2, ad: '2. çevrim', kisa: '2. çevrim', sayi: '6/4', bas: '5’li', ek: '4-6’lık akor' }
  ];
  function adi(h, a) { return P.ADLAR[h] + P.isaret(a); }

  /* akoru kurar; yazılamıyorsa null */
  function kur(harf, acc, tur) {
    var Y = TUR[tur].yapi, top = [0, Y[0], Y[0] + Y[1]], rol = ['kök', '3’lü', '5’li'], n = [];
    for (var i = 0; i < 3; i++) {
      var h = (harf + 2 * i) % 7, hedef = (SEMI[harf] + acc + top[i]) % 12;
      var a = ((hedef - SEMI[h]) % 12 + 12) % 12; if (a > 6) a -= 12;
      if (Math.abs(a) > 1) return null;
      n.push({ harf: h, acc: a, rol: rol[i], pc: hedef, ad: adi(h, a) });
    }
    return { harf: harf, acc: acc, tur: tur, notlar: n, kok: adi(harf, acc), ad: adi(harf, acc) + ' ' + TUR[tur].ad,
      isaret: n.reduce(function (s, x) { return s + Math.abs(x.acc); }, 0) };
  }
  /* Tüm dört türü yazılabilen kökler (testte yanlış seçenek de çizilebilsin); azami değiştirici sayısı akor başına */
  function havuz(turler, azami, hepsi) {
    var out = [];
    for (var h = 0; h < 7; h++) for (var a = -1; a <= 1; a++) {
      if (hepsi && !SIRA.every(function (t) { return !!kur(h, a, t); })) continue;
      turler.forEach(function (t) { var k = kur(h, a, t); if (k && k.isaret <= azami) out.push({ harf: h, acc: a, tur: t }); });
    }
    return out;
  }
  /* Sahne yerleşimi: alttan üste 3 ses. cev: 0 kök, 1 (3’lü basta), 2 (5’li basta). anahtar: porte anahtarı */
  function sesler(ak, cev, anahtar) {
    var bot = P.ANAHTAR[anahtar].bot, ofs = [[0, 2, 4], [2, 4, 7], [4, 7, 9]][cev], rol = [[0, 1, 2], [1, 2, 0], [2, 0, 1]][cev];
    for (var d0 = bot - 4; d0 < bot + 10; d0++) {
      if (P.mod7(d0) !== ak.harf) continue;
      var ok = ofs[0] + d0 >= bot - 4 && ofs[2] + d0 <= bot + 12;
      if (!ok) continue;
      return ofs.map(function (o, i) { var n = ak.notlar[rol[i]]; return { d: d0 + o, pos: d0 + o - bot, acc: n.acc, harf: n.harf, rol: n.rol, ad: n.ad, midi: P.d2m(d0 + o, n.acc) }; });
    }
    return null;
  }
  /* Majör tonun dereceleri üzerindeki üç sesler */
  var DERECE_TUR = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'];
  var ROMEN = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'];
  function dereceler(tonObj) {
    return tonObj.cik.slice(0, 7).map(function (x, i) { return kur(x.harf, x.acc, DERECE_TUR[i]); });
  }
  M.Akor = { TUR: TUR, SIRA: SIRA, CEVRIM: CEVRIM, kur: kur, havuz: havuz, sesler: sesler, dereceler: dereceler, ROMEN: ROMEN, DERECE_TUR: DERECE_TUR, adi: adi };
})(window.MHA);
