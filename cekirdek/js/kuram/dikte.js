/* Tek sesli dikte üretimi: ritim (M.Ritim) + tonal ezgi (M.Ezgi) birleşimi. M.Dikte
   Sonuç tonikte biter; her başlangıç bir perde alır; perdeler donanıma göre yazılır. */
(function (M) {
  'use strict';
  var R = M.Ritim, Z = M.Ezgi;
  /* o: { harf, acc, tur, anahtar, olcu, say, hucre, tip, enAz, enCok } → { c, olcu, r, mel: [nota…], perde: [k → porte notası | null] } */
  function uret(o) {
    var c = Z.kur(o.harf, o.acc, o.tur, o.anahtar); if (!c) return null;
    for (var d = 0; d < 60; d++) {
      var r = R.uret({ olcu: o.olcu, hucre: o.hucre, say: o.say, enAz: o.enAz, enCok: o.enCok, uzun: 35 }); if (!r) continue;
      if (r[r.length - 1][r[r.length - 1].length - 1].s) continue;
      var n = R.baslangiclar(r).length;
      for (var e = 0; e < 40; e++) {
        var s = Z.uret(c, { n: n, tip: o.tip });
        if (!s || ((s[n - 1] % 7) + 7) % 7 !== 0) continue;
        return { c: c, olcu: o.olcu, r: r, s: s, mel: s.map(c.nota), perde: perdeler(c, r, s.map(c.nota)) };
      }
    }
    return null;
  }
  /* başlangıç notalarını olay sırasına (k) dağıtır; bağla uzayan nota aynı perdeyi sürdürür */
  function perdeler(c, r, mel) {
    var out = [], i = -1, bagli = false;
    R.duz(r).forEach(function (x) {
      if (x.e.s) { out[x.k] = null; bagli = false; return; }
      if (!bagli) i++;
      out[x.k] = mel[i] ? Z.goster(c, mel[i], undefined, false) : null; bagli = !!x.e.bag;
    });
    return out;
  }
  /* Karşılaştırma: aynı yer (harf + oktav) ve aynı değiştirici = 1; aynı ses, farklı yazım = 0,5 */
  function karsilastir(dogru, verilen) {
    return dogru.map(function (n, i) { var v = verilen[i]; return !v ? 0 : v.d === n.d && v.acc === n.acc ? 1 : v.midi === n.midi ? 0.5 : 0; });
  }
  M.Dikte = { uret: uret, perdeler: perdeler, karsilastir: karsilastir };
})(window.MHA);
