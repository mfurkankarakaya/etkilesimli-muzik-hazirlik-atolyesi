/* Soru üreticileri (Math.random tabanlı). Porte okuma: anahtar + seviye → nota. */
(function (M) {
  'use strict';
  var P = M.Perde;

  /* seviye: 0 Temel (porte içi) · 1 Orta (2 ek çizgiye kadar) · 2 İleri (3 ek çizgi + değiştirme işaretleri) */
  var ARALIK = [[0, 8], [-4, 12], [-6, 14]];
  /* Kuramsal olarak sorunlu notalar (Mi♯, Si♯, Do♭, Fa♭) üretilmez. */
  var DIYEZ_OLUR = { 0: 1, 1: 1, 2: 0, 3: 1, 4: 1, 5: 1, 6: 0 };
  var BEMOL_OLUR = { 0: 0, 1: 1, 2: 1, 3: 0, 4: 1, 5: 1, 6: 1 };

  M.Uretici = {
    pozAralik: function (seviye) { return ARALIK[seviye].slice(); },
    porteNotasi: function (anahtar, seviye, onceki) {
      var ar = ARALIK[seviye], pos, acc = 0, adim, n = 0;
      do {
        pos = ar[0] + M.rnd(ar[1] - ar[0] + 1);
        n++;
      } while (onceki && pos === onceki.pos && n < 20);
      if (seviye === 2 && Math.random() < 0.4) {
        adim = P.mod7(P.dizin(anahtar, pos));
        var secenek = [];
        if (DIYEZ_OLUR[adim]) secenek.push(1);
        if (BEMOL_OLUR[adim]) secenek.push(-1);
        if (secenek.length) acc = M.pick(secenek);
      }
      return { pos: pos, acc: acc, ad: P.notaAdi(anahtar, pos, 0), midi: P.midi(anahtar, pos, acc), anahtar: anahtar };
    }
  };
})(window.MHA);
