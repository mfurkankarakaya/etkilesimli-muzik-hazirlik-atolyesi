/* Aralık kuramı: bir aralık yalnızca yarım ses sayısıyla değil, (basamak sayısı n + yarım ses s) ikilisiyle adlandırılır.
   Sol–Si♭ = 3 basamak (3’lü) + 3 yarım ses → Küçük 3’lü;  Sol–La♯ = 2 basamak + 3 yarım ses → Artık 2’li.
   Tüm modüller (Aralık, Çift Ses, Dizi, Akor …) yazımı buradan almalıdır.
   Nota nesnesi: { pos, acc, ad, oktav }  (pos: porte konumu, acc: -1/0/+1). */
(function (M) {
  'use strict';
  var P = M.Perde;
  var SON = ['1’li', '2’li', '3’lü', '4’lü', '5’li', '6’lı', '7’li', '8’li'];
  var TAM_TABAN = { 0: 0, 3: 5, 4: 7, 7: 12 };            /* tam aralıklar: n → yarım ses */
  var BUYUK_TABAN = { 1: 2, 2: 4, 5: 9, 6: 11 };          /* büyük/küçük: n → büyük aralığın yarım sesi */
  var STD_N = [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7];    /* s yarım sesin olağan basamak sayısı */
  var DIYEZLI = [[0, 0], [0, 1], [1, 0], [1, 1], [2, 0], [3, 0], [3, 1], [4, 0], [4, 1], [5, 0], [5, 1], [6, 0]];
  var BEMOLLU = [[0, 0], [1, -1], [1, 0], [2, -1], [2, 0], [3, 0], [4, -1], [4, 0], [5, -1], [5, 0], [6, -1], [6, 0]];
  function pc(m) { return ((m % 12) + 12) % 12; }
  var SIYAH = { 1: 1, 3: 1, 6: 1, 8: 1, 10: 1 };

  /* (basamak, yarım ses) → ad; geçersiz birleşimde null */
  function ad(n, s) {
    if (n < 0 || n > 7 || s < 0 || s > 14) return null;
    var f, q;
    if (TAM_TABAN.hasOwnProperty(n)) { f = s - TAM_TABAN[n]; q = f === 0 ? 'Tam' : f === 1 ? 'Artık' : f === -1 ? 'Eksik' : null; }
    else { f = s - BUYUK_TABAN[n]; q = f === 0 ? 'Büyük' : f === -1 ? 'Küçük' : f === 1 ? 'Artık' : f === -2 ? 'Eksik' : null; }
    return q ? q + ' ' + SON[n] : null;
  }
  function konum(anahtar, midi, bemol) {
    var t = (bemol ? BEMOLLU : DIYEZLI)[pc(midi)], oktav = Math.floor(midi / 12) - 1, d = oktav * 7 + t[0], pos = d - P.ANAHTAR[anahtar].bot;
    if (pos < -6 || pos > 14) return null;
    return { pos: pos, acc: t[1], ad: P.ADLAR[t[0]] + P.isaret(t[1]), oktav: oktav };
  }
  function midiOf(anahtar, k) { return P.midi(anahtar, k.pos, k.acc); }
  function gecerli(adim, acc) {   /* Mi♯, Si♯, Do♭, Fa♭ yazılmaz; çift işaret yok */
    return Math.abs(acc) <= 1 && !((acc === 1 && (adim === 2 || adim === 6)) || (acc === -1 && (adim === 0 || adim === 3)));
  }
  /* k1 notasından n basamak, s yarım ses (yön: +1/-1) uzaklıktaki notayı doğru yazımla verir; olmazsa null */
  function ikinci(anahtar, k1, s, n, yon) {
    if (!k1) return null;
    var bot = P.ANAHTAR[anahtar].bot, d2 = bot + k1.pos + yon * n, pos = d2 - bot;
    var acc = midiOf(anahtar, k1) + yon * s - P.d2m(d2, 0), adim = P.mod7(d2);
    if (!gecerli(adim, acc) || pos < -6 || pos > 14) return null;
    return { pos: pos, acc: acc, ad: P.ADLAR[adim] + P.isaret(acc), oktav: P.oktav(d2) };
  }
  /* İki nota nesnesinin aralık adı (yazıma göre) */
  function adlandir(anahtar, k1, k2) {
    var s = Math.abs(midiOf(anahtar, k2) - midiOf(anahtar, k1)), n = Math.abs(k2.pos - k1.pos);
    return ad(n, s) || (s > 12 ? 'Oktavdan geniş aralık' : ad(STD_N[s], s));
  }
  /* Yalnız MIDI numaraları biliniyorsa (klavye): iki notayı olağan aralık adına uyan yazımla döndürür.
     Siyah tuşta ♯/♭ aralığa göre seçilir (Sol→La♯/Si♭ tuşu = Küçük 3’lü için Si♭). */
  function ciftYazim(anahtar, a, b) {
    var s = Math.abs(b - a), yon = b >= a ? 1 : -1, n = STD_N[Math.min(s, 12)], en = null;
    var adaylar = SIYAH[pc(a)] ? (yon > 0 ? [false, true] : [true, false]) : [false];
    adaylar.forEach(function (bemol, i) {
      var k1 = konum(anahtar, a, bemol), k2 = ikinci(anahtar, k1, s, n, yon);
      if (!k1 || !k2) return;
      var puan = Math.abs(k1.acc) + Math.abs(k2.acc) + i * 0.1;
      if (!en || puan < en.puan) en = { k1: k1, k2: k2, puan: puan };
    });
    if (!en) { var x = konum(anahtar, a, false), y = konum(anahtar, b, b < a); return { k1: x, k2: y, ad: ad(n, s) || 'Oktavdan geniş aralık', s: s, n: n }; }
    return { k1: en.k1, k2: en.k2, ad: adlandir(anahtar, en.k1, en.k2), s: s, n: n };
  }
  M.Aralik = { ad: ad, konum: konum, ikinci: ikinci, adlandir: adlandir, ciftYazim: ciftYazim, STD_N: STD_N };
})(window.MHA);
