/* Perde kuramı: diyatonik dizin (d), MIDI, anahtarlar, porte konumları.
   d = oktav * 7 + basamak (Do=0 … Si=6); Do4 → d=28 → MIDI 60. Porte konumu (pos): alt çizgi = 0, her adım yarım aralık. */
(function (M) {
  'use strict';
  var ADLAR = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  var SEMI = [0, 2, 4, 5, 7, 9, 11];
  function mod7(d) { return ((d % 7) + 7) % 7; }

  /* bot: alt çizginin diyatonik sesi, ref: anahtarın belirlediği çizginin konumu, refAd/refOktav: o çizginin sesi */
  var ANAHTAR = {
    sol:   { id: 'sol',   ad: 'Sol Anahtarı',         kisa: 'Sol',  bot: 30, ref: 2, cizgi: '2. çizgi', refAd: 'Sol' },
    fa:    { id: 'fa',    ad: 'Fa Anahtarı',          kisa: 'Fa',   bot: 18, ref: 6, cizgi: '4. çizgi', refAd: 'Fa' },
    alto:  { id: 'alto',  ad: 'Do Anahtarı (Alto)',   kisa: 'Do · Alto',  bot: 24, ref: 4, cizgi: '3. çizgi', refAd: 'Do' },
    tenor: { id: 'tenor', ad: 'Do Anahtarı (Tenor)',  kisa: 'Do · Tenor', bot: 22, ref: 6, cizgi: '4. çizgi', refAd: 'Do' }
  };

  var P = {
    ADLAR: ADLAR, ANAHTAR: ANAHTAR,
    mod7: mod7,
    d2m: function (d, acc) { return 12 * (Math.floor(d / 7) + 1) + SEMI[mod7(d)] + (acc || 0); },
    ad: function (d) { return ADLAR[mod7(d)]; },
    oktav: function (d) { return Math.floor(d / 7); },
    isaret: function (acc) { return acc > 0 ? '♯' : acc < 0 ? '♭' : ''; },
    /* Anahtar + porte konumu → diyatonik dizin / MIDI */
    dizin: function (anahtar, pos) { return ANAHTAR[anahtar].bot + pos; },
    midi: function (anahtar, pos, acc) { return P.d2m(ANAHTAR[anahtar].bot + pos, acc); },
    notaAdi: function (anahtar, pos, acc) { return P.ad(ANAHTAR[anahtar].bot + pos) + P.isaret(acc); },
    /* Konumun porte üzerindeki adı: "2. çizgi", "3. aralık", "1. alt ek çizgi" … */
    yerAdi: function (pos) {
      if (pos >= 0 && pos <= 8) return pos % 2 === 0 ? (pos / 2 + 1) + '. çizgi' : ((pos + 1) / 2) + '. aralık';
      if (pos < 0) return pos % 2 === 0 ? (-pos / 2) + '. alt ek çizgi' : ((-pos + 1) / 2) + '. alt ek aralık';
      return pos % 2 === 0 ? ((pos - 8) / 2) + '. üst ek çizgi' : ((pos - 7) / 2) + '. üst ek aralık';
    },
    /* Referans konumundan hedef konuma sayarak giden nota adları (her iki uç dahil). */
    zincir: function (anahtar, hedefPos) {
      var a = ANAHTAR[anahtar], yon = hedefPos >= a.ref ? 1 : -1, liste = [];
      for (var p = a.ref; p !== hedefPos + yon; p += yon) liste.push({ pos: p, ad: P.ad(a.bot + p) });
      return liste;
    }
  };
  M.Perde = P;
})(window.MHA);
