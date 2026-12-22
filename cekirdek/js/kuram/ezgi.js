/* Ezgi kuramı: tonalite içinde kısa ezgi üretimi ve yazımı. M.Ezgi
   Bir ezgi, tonalitenin basamak numaralarıyla (s: 0 = tonik, 7 = bir oktav üst tonik, −1 = yedinci basamak alt oktavda) kurulur.
   Yazım diyatoniktir (her basamak kendi harfini alır); armonik minörün yükseltilmiş 7’si dizinin kendisinden gelir.
   Gerekli: M.Perde, M.Dizi. */
(function (M) {
  'use strict';
  var P = M.Perde, D = M.Dizi;

  /* Bağlam: tonalite + anahtar. d0 = toniğin diyatonik dizini (anahtarın alt çizgisinin 2 ek çizgi altından başlayarak ilk uygun harf). */
  function kur(harf, acc, tur, anahtar) {
    var ton = D.ton(harf, acc, tur);
    if (!ton) return null;
    var bot = P.ANAHTAR[anahtar].bot, d0 = bot - 2;
    while (P.mod7(d0) !== harf) d0++;
    var c = { ton: ton, anahtar: anahtar, bot: bot, d0: d0, harf: harf, acc: acc, tur: tur };
    c.nota = function (s) { return nota(c, s); };
    return c;
  }
  function nota(c, s) {
    var oct = Math.floor(s / 7), i = s - oct * 7, x = c.ton.cik[i], d = c.d0 + oct * 7 + i;
    return { s: s, d: d, acc: x.acc, harf: x.harf, midi: P.d2m(d, x.acc), pos: d - c.bot, ad: D.adi(x.harf, x.acc) };
  }
  /* donanımdaki değiştirici (harfe göre) */
  function sigAcc(ton, harf) { return ton.donanim.adet && ton.donanim.harfler.indexOf(harf) >= 0 ? ton.donanim.tur : 0; }
  /* porte için nota: donanımda olan değiştirici yazılmaz; donanımdan farklıysa değiştirici (gerekirse bekar) yazılır */
  function goster(c, n, renk, etiket) {
    var sa = sigAcc(c.ton, P.mod7(n.d)), gor = n.acc !== sa;
    return { pos: n.pos, acc: gor ? n.acc : 0, bekar: gor && n.acc === 0, renk: renk, etiket: etiket === false ? undefined : (etiket != null ? etiket : n.ad + (Math.floor(n.midi / 12) - 1)) };
  }
  function donanimOpt(c) { return c.ton.donanim.adet ? { tur: c.ton.donanim.tur, adet: c.ton.donanim.adet } : null; }

  /* Dizek üzerinde tıklanan konumun (pos) notası: donanıma göre yazılır. */
  function konumdan(c, pos) {
    var d = c.bot + pos, acc = sigAcc(c.ton, P.mod7(d));
    return { d: d, acc: acc, harf: P.mod7(d), midi: P.d2m(d, acc), pos: pos, ad: D.adi(P.mod7(d), acc) };
  }
  /* Klavyeden gelen MIDI’nin yazımı: dizideki sesse dizinin yazımı; değilse donanım yönünde, en yakın diyatonik yazım. */
  function mididen(c, midi) {
    var en = null, mn = c.bot - 9, mx = c.bot + 20;
    for (var d = mn; d <= mx; d++) for (var a = -1; a <= 1; a++) {
      if (P.d2m(d, a) !== midi) continue;
      var h = P.mod7(d), sa = sigAcc(c.ton, h), skor;
      var dizide = false;
      c.ton.cik.slice(0, 7).forEach(function (x) { if (x.harf === h && x.acc === a) dizide = true; });
      skor = (dizide ? 0 : 10) + (a === 0 ? 0 : 2) + (a === (c.ton.donanim.tur >= 0 ? 1 : -1) ? 0 : 1);
      if (!en || skor < en.skor) en = { d: d, acc: a, harf: h, midi: midi, pos: d - c.bot, ad: D.adi(h, a), skor: skor };
    }
    return en;
  }

  /* ---- ezgi üretimi ----
     tip 0: basamaklı (yalnız 2’li hareket) · 1: küçük atlamalar (3’lü–5’li) · 2: geniş (en az iki atlama, biri 5’li ya da daha büyük)
     Basamak sayısı bir kez seçilir; sınırlar: s ∈ [−2, 8], porte konumu −5..13, tekrar eden ses yok. */
  var AGIRLIK = [
    [[1, 1]],
    [[1, 5], [2, 3], [3, 2], [4, 1]],
    [[1, 3], [2, 3], [3, 2], [4, 2], [5, 1]]
  ];
  function agirlikli(tip, rnd) {
    var t = AGIRLIK[tip], top = t.reduce(function (s, x) { return s + x[1]; }, 0), r = rnd(top * 100) / 100, k = 0;
    for (var i = 0; i < t.length; i++) { k += t[i][1]; if (r < k) return t[i][0]; }
    return t[0][0];
  }
  function uret(c, o) {
    var n = o.n, tip = o.tip, rnd = o.rnd || function (k) { return Math.floor(Math.random() * k); }, onceki = o.onceki ? o.onceki.join(',') : null;
    var baslar = [0, 2, 4];
    for (var deneme = 0; deneme < 600; deneme++) {
      var s = [baslar[rnd(baslar.length)]], yon = rnd(2) ? 1 : -1, ok = true;
      for (var i = 1; i < n; i++) {
        var b = agirlikli(tip, rnd);
        if (tip === 0) { if (rnd(100) < 20) yon = -yon; }
        else if (rnd(100) < 45) yon = -yon;
        var yeni = s[i - 1] + b * yon;
        if (yeni < -2 || yeni > 8) { yeni = s[i - 1] - b * yon; }
        s.push(yeni);
      }
      if (s.some(function (x, i) { return x < -2 || x > 8 || (i && x === s[i - 1]); })) continue;
      var ap = s.map(function (x) { return nota(c, x).pos; });
      if (ap.some(function (p) { return p < -5 || p > 13; })) continue;
      var geri = 0; for (i = 2; i < n; i++) if (s[i] === s[i - 2]) geri++;
      if (geri > (tip === 0 ? 0 : 1)) continue;                              /* Mi–Fa–Mi–Fa gibi ileri-geri sallanma olmasın */
      var adim = 0, atla = 0, buyuk = 0;
      for (i = 1; i < n; i++) { var f = Math.abs(s[i] - s[i - 1]); if (f === 1) adim++; else { atla++; if (f >= 4) buyuk++; } }
      if (tip === 0 && atla) continue;
      if (tip === 1 && (!atla || !adim || buyuk > 1)) continue;
      if (tip === 2 && (atla < 2 || !buyuk)) continue;
      var son = ((s[n - 1] % 7) + 7) % 7;
      if (son !== 0 && son !== 2 && son !== 4 && rnd(100) < 60) continue;       /* çoğu ezgi tonik üçlüsünün sesinde biter */
      if (s.join(',') === onceki) continue;
      return s;
    }
    return null;
  }
  /* Basamak farkına göre hareket adı (yön: 1 yukarı, −1 aşağı, 0 aynı) */
  function hareket(f) {
    var a = Math.abs(f), yon = f > 0 ? 'yukarı' : f < 0 ? 'aşağı' : '';
    if (a === 0) return { ad: 'Aynı ses', kisa: '→', tur: 'sabit', yon: 0 };
    if (a === 1) return { ad: 'Basamaklı (2’li) ' + yon, kisa: f > 0 ? '↗' : '↘', tur: 'adim', yon: f > 0 ? 1 : -1 };
    return { ad: (a + 1) + '’li atlama ' + yon, kisa: f > 0 ? '⤴' : '⤵', tur: 'atla', yon: f > 0 ? 1 : -1, boy: a + 1 };
  }

  M.Ezgi = { kur: kur, nota: nota, goster: goster, donanimOpt: donanimOpt, konumdan: konumdan, mididen: mididen, uret: uret, hareket: hareket, sigAcc: sigAcc };
})(window.MHA);
