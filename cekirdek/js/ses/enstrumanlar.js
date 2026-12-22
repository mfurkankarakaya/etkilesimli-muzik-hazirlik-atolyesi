/* Enstrüman kaydı: Piyano (varsayılan), Keman, Viyolonsel, Yan Flüt, Klarnet, Ney + Rastgele.
   Hepsi aynı arayüzü uygular: sentez(m, t, sure, siddet, cikis). Sesler sentezdir (örnek ses değil).
   Her enstrümanın doğal ses sahası vardır; diziler tek parça olarak oktav kaydırılır. */
(function (M) {
  'use strict';
  var Ses = M.Ses;

  function filtre(tur, f, q) { var b = Ses.ctx.createBiquadFilter(); b.type = tur; b.frequency.value = f; if (q != null) b.Q.value = q; return b; }
  function kazanc(v) { var g = Ses.ctx.createGain(); g.gain.value = v; return g; }
  function osc(tur, f, detune) { var o = Ses.ctx.createOscillator(); o.type = tur; o.frequency.value = f; if (detune) o.detune.value = detune; return o; }
  function bitir(t, ses, kaynaklar) {
    kaynaklar.forEach(function (k) { k.start(t); k.stop(ses + 0.05); });
    Ses.izle.apply(Ses, kaynaklar);
  }

  /* ---------------- Piyano ---------------- */
  function piyano(m, t, sure, vel, cikis) {
    var ctx = Ses.ctx, f = Ses.hz(m), kay = [];
    var tc = Math.max(0.25, Math.min(1.1, 0.95 - (m - 48) * 0.012));      // temel perdenin sönüm zaman sabiti
    var g = [1, 0.55, 0.3, 0.17, 0.09, 0.05], tepe = 0.16 * (0.4 + vel * 0.8);
    var lp = filtre('lowpass', Math.min(12000, f * (4 + vel * 8)), 0.7);
    var ana = kazanc(1); lp.connect(ana); ana.connect(cikis);
    var son = t + sure + 0.7;
    for (var n = 1; n <= 6; n++) {
      var fn = n * f * Math.sqrt(1 + 0.0004 * n * n);
      if (fn > 14000) break;
      var o = osc('sine', fn, n === 1 ? 0 : (n % 2 ? 1.2 : -1.2)), ge = kazanc(0.0001), tn = tc / (1 + 0.55 * (n - 1));
      ge.gain.setValueAtTime(0.0001, t);
      ge.gain.linearRampToValueAtTime(tepe * g[n - 1], t + 0.003);
      ge.gain.setTargetAtTime(0, t + 0.003, tn);
      ge.gain.setTargetAtTime(0, t + sure, 0.07);             // damper: tuş kalkınca kısa sönüm
      o.connect(ge); ge.connect(lp); kay.push(o);
      if (n === 1) {                                           // hafif titreşim zenginliği
        var o2 = osc('sine', fn, 1.8), g2 = kazanc(0.0001);
        g2.gain.setValueAtTime(0.0001, t); g2.gain.linearRampToValueAtTime(tepe * 0.5, t + 0.003);
        g2.gain.setTargetAtTime(0, t + 0.003, tn); g2.gain.setTargetAtTime(0, t + sure, 0.07);
        o2.connect(g2); g2.connect(lp); kay.push(o2);
      }
    }
    var nz = Ses.gurultu(), bp = filtre('lowpass', 1300, 0.7), ng = kazanc(0.0001);   // çekiç vuruşu
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(0.05 * vel, t + 0.002); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    nz.connect(bp); bp.connect(ng); ng.connect(cikis); kay.push(nz);
    bitir(t, son, kay);
  }

  /* ---------------- Yaylılar ---------------- */
  function yayli(m, t, sure, vel, cikis, p) {
    var f = Ses.hz(m), kay = [], atak = p.atak;
    var o1 = osc('sawtooth', f, 0), o2 = osc('sawtooth', f, p.ayar);
    var oz = p.kare ? osc('square', f, -3) : null;
    var kar = kazanc(0.5), kz = kazanc(1);
    var lp = filtre('lowpass', Math.min(p.tavan, f * p.carpan + 500), 0.8);
    var hp = filtre('highpass', p.alcak, 0.7);
    o1.connect(kar); o2.connect(kar);
    if (oz) { var gz = kazanc(0.18); oz.connect(gz); gz.connect(kar); kay.push(oz); }
    kar.connect(lp); lp.connect(hp);
    var onceki = hp;
    p.govde.forEach(function (b) { var pk = filtre('peaking', b[0], b[2]); pk.gain.value = b[1]; onceki.connect(pk); onceki = pk; });
    onceki.connect(kz); kz.connect(cikis);
    var son = Ses.zarf(kz, t, p.seviye * (0.5 + vel * 0.6), atak, sure, p.birak);
    kay.push(o1, o2, Ses.titresim(o1, t, p.vibHiz, p.vibCent, p.vibGecik, 0.35));
    var lfo2 = Ses.titresim(o2, t, p.vibHiz, p.vibCent, p.vibGecik, 0.35); kay.push(lfo2);
    var nz = Ses.gurultu(), bp = filtre('bandpass', p.gurultuF, 0.9), ng = kazanc(0.0001);   // yay sürtünmesi
    ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(p.gurultu * vel, t + atak * 0.6);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + atak + 0.25);
    nz.connect(bp); bp.connect(ng); ng.connect(cikis); kay.push(nz);
    bitir(t, son, kay);
  }
  /* Keman: hızlı atak, parlak 2–4 kHz köprü/gövde vurgusu, ince ve hızlı vibrato */
  function keman(m, t, s, v, c) {
    yayli(m, t, s, v, c, { atak: 0.035, birak: 0.12, ayar: 5, kare: false, carpan: 11, tavan: 11000, alcak: 200,
      govde: [[300, 1.5, 1], [2400, 6, 1.1], [3400, 5, 1.4], [5200, 2, 1]], seviye: 0.19, vibHiz: 5.8, vibCent: 9, vibGecik: 0.18,
      gurultuF: 4200, gurultu: 0.028 });
  }
  /* Viyolonsel: ağır ve yumuşak atak, koyu gövde (180–350 Hz vurgu), düşük kesim, yavaş ve derin vibrato */
  function viyolonsel(m, t, s, v, c) {
    yayli(m, t, s, v, c, { atak: 0.17, birak: 0.24, ayar: 4, kare: true, carpan: 3.2, tavan: 2800, alcak: 45,
      govde: [[180, 5, 1], [300, 4.5, 1.1], [700, 1, 1], [2400, -4, 0.9]], seviye: 0.24, vibHiz: 4.6, vibCent: 15, vibGecik: 0.38,
      gurultuF: 700, gurultu: 0.03 });
  }

  /* ---------------- Üflemeliler ---------------- */
  function ufleme(m, t, sure, vel, cikis, p) {
    var f = Ses.hz(m), kay = [];
    var o = Ses.ctx.createOscillator(); o.setPeriodicWave(Ses.dalga(p.ad, p.harm)); o.frequency.setValueAtTime(f * (p.kayma || 1), t);
    if (p.kayma) o.frequency.linearRampToValueAtTime(f, t + p.kaymaSure);
    var lp = filtre('lowpass', Math.min(p.tavan, f * p.carpan + 400), 0.7), g = kazanc(1);
    o.connect(lp); lp.connect(g); g.connect(cikis);
    var son = Ses.zarf(g, t, p.seviye * (0.5 + vel * 0.6), p.atak, sure, p.birak);
    kay.push(o);
    if (p.vibCent) kay.push(Ses.titresim(o, t, p.vibHiz, p.vibCent, p.vibGecik, 0.4));
    var nz = Ses.gurultu(), bp = filtre('bandpass', Math.max(p.nefesMin, f * p.nefesCarpan), p.nefesQ), ng = kazanc(0.0001);   // nefes dokusu
    var zirve = p.nefes * (0.5 + vel * 0.6);
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.linearRampToValueAtTime(zirve * 1.6, t + p.atak * 0.8);
    ng.gain.linearRampToValueAtTime(zirve, t + p.atak * 2.2);
    ng.gain.setValueAtTime(zirve, t + Math.max(p.atak, sure));
    ng.gain.linearRampToValueAtTime(0.0001, t + Math.max(p.atak, sure) + p.birak);
    nz.connect(bp); bp.connect(ng); ng.connect(cikis); kay.push(nz);
    bitir(t, son, kay);
  }
  function yanflut(m, t, s, v, c) {
    ufleme(m, t, s, v, c, { ad: 'flut', harm: [0, 1, 0.28, 0.07, 0.02], tavan: 9000, carpan: 6, atak: 0.06, birak: 0.1, seviye: 0.2,
      vibHiz: 5, vibCent: 7, vibGecik: 0.3, nefes: 0.035, nefesMin: 1400, nefesCarpan: 3, nefesQ: 0.9 });
  }
  function klarnet(m, t, s, v, c) {
    ufleme(m, t, s, v, c, { ad: 'klarnet', harm: [0, 1, 0.02, 0.55, 0.02, 0.3, 0.01, 0.18, 0, 0.1, 0, 0.05], tavan: 6500, carpan: 7, atak: 0.035, birak: 0.08,
      seviye: 0.17, vibHiz: 4.8, vibCent: 2, vibGecik: 0.5, nefes: 0.011, nefesMin: 1800, nefesCarpan: 2, nefesQ: 0.8 });
  }
  function ney(m, t, s, v, c) {
    ufleme(m, t, s, v, c, { ad: 'ney', harm: [0, 1, 0.32, 0.12, 0.05, 0.02], tavan: 4500, carpan: 4.5, atak: 0.1, birak: 0.16, seviye: 0.2,
      vibHiz: 4.6, vibCent: 9, vibGecik: 0.35, kayma: 0.985, kaymaSure: 0.1,
      nefes: 0.06, nefesMin: 700, nefesCarpan: 2, nefesQ: 0.6 });
  }

  var LISTE = [
    { id: 'piyano', ad: 'Piyano', alt: 36, ust: 96, sentez: piyano },
    { id: 'keman', ad: 'Keman', alt: 55, ust: 96, sentez: keman },
    { id: 'viyolonsel', ad: 'Viyolonsel', alt: 36, ust: 81, sentez: viyolonsel },
    { id: 'yanflut', ad: 'Yan Flüt', alt: 60, ust: 96, sentez: yanflut },
    { id: 'klarnet', ad: 'Klarnet', alt: 50, ust: 92, sentez: klarnet },
    { id: 'ney', ad: 'Ney', alt: 55, ust: 91, sentez: ney }
  ];

  var secim = M.depo.oku('enstruman', 'piyano'), cozulen = null, sonSecilen = null;
  if (secim !== 'rastgele' && !LISTE.some(function (e) { return e.id === secim; })) secim = 'piyano';

  function al(id) { return LISTE.filter(function (e) { return e.id === id; })[0] || null; }

  function kaydir(l, k, e) { return l.every(function (m) { return m + k >= e.alt && m + k <= e.ust; }) ? l.map(function (m) { return m + k; }) : E.uyarla(l, e); }

  var E = {
    liste: LISTE,
    al: al,
    get secim() { return secim; },
    /* Çalacak enstrüman: Rastgele seçiliyse son yeniSoru() çağrısındaki tını. */
    get etkin() {
      if (secim !== 'rastgele') return al(secim);
      if (!cozulen) E.yeniSoru();
      return cozulen;
    },
    sec: function (id) {
      if (id !== 'rastgele' && !al(id)) return;
      secim = id; cozulen = null; M.depo.yaz('enstruman', id);
      if (id === 'rastgele') E.yeniSoru();
      document.dispatchEvent(new CustomEvent('mha:enstruman', { detail: { id: id } }));
    },
    /* Her yeni soruda çağrılır: Rastgele ise bir öncekinden farklı tını seçer. */
    yeniSoru: function () {
      if (secim !== 'rastgele') return E.etkin;
      var adaylar = LISTE.filter(function (e) { return e.id !== sonSecilen; });
      cozulen = M.pick(adaylar); sonSecilen = cozulen.id;
      document.dispatchEvent(new CustomEvent('mha:tini', { detail: { id: cozulen.id } }));
      return cozulen;
    },
    /* Bir dizinin tamamını enstrümanın sahasına, bütün oktav kaydırarak sığdırır. */
    uyarla: function (midiler, e) {
      e = e || E.etkin;
      var mn = Math.min.apply(null, midiler), mx = Math.max.apply(null, midiler), en = null, k;
      for (k = -6; k <= 6; k++) {
        if (mn + 12 * k >= e.alt && mx + 12 * k <= e.ust && (en === null || Math.abs(k) < Math.abs(en))) en = k;
      }
      if (en === null) {                       // saha yetmiyorsa tek tek kat
        return midiler.map(function (m) { while (m < e.alt) m += 12; while (m > e.ust) m -= 12; return m; });
      }
      return midiler.map(function (m) { return m + 12 * en; });
    },
    /* Tek ses ya da ses grubu çalar. secenek: { aralik (sn), sure (sn), es (aynı anda), siddet, enstruman, gibi }
       gibi: [midi…] → oktav kaydırması bu sesler çalınırken yapılanla aynı olur (soruyla cevap aynı oktavda duyulsun). */
    cal: function (midiler, secenek) {
      var o = secenek || {};
      if (typeof midiler === 'number') midiler = [midiler];
      var e = o.enstruman || E.etkin, ms = o.gibi ? kaydir(midiler, E.uyarla(o.gibi, e)[0] - o.gibi[0], e) : E.uyarla(midiler, e), vel = o.siddet == null ? 0.8 : o.siddet;
      var aralik = o.aralik == null ? 0.6 : o.aralik, sure = o.sure == null ? (o.es ? 1.6 : 0.9) : o.sure;
      Ses.oturumAc();
      var cikis = Ses.cikis(), t0 = Ses.simdi + 0.06;
      ms.forEach(function (m, i) { e.sentez(m, o.es ? t0 : t0 + i * aralik, sure, vel, cikis); });
      return { baslangic: t0, aralik: aralik, adet: ms.length, enstruman: e, midiler: ms };
    }
  };
  M.Enstruman = E;
})(window.MHA);
