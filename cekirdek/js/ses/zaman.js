/* Zamanlı çalma: ritim, metronom, vurmalı tınılar ve vuruş zamanı ölçümü. M.Zaman
   Tüm sesler M.Ses oturumuna bağlanır (tek durdurma noktası) ve AudioContext saatine göre önceden zamanlanır;
   kare() geri çağrısı yalnızca görsel ışık içindir. Ezgili sesler M.Enstruman’daki tınılarla çalınır. */
(function (M) {
  'use strict';
  var Ses = M.Ses;

  function gz(v) { var g = Ses.ctx.createGain(); g.gain.value = v; return g; }
  /* tek vurmalı darbe: sönümlü sinüs + kısa gürültü */
  function darbe(t, o) {
    var c = Ses.cikis(); if (!c) return;
    var os = Ses.ctx.createOscillator(), g = gz(0.0001);
    os.type = o.dalga || 'sine'; os.frequency.setValueAtTime(o.f * (o.dusus || 1), t); if (o.dusus) os.frequency.exponentialRampToValueAtTime(o.f, t + 0.05);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + o.s);
    os.connect(g); g.connect(c); os.start(t); os.stop(t + o.s + 0.02); Ses.izle(os);
    if (o.gur) {
      var n = Ses.gurultu(), b = Ses.ctx.createBiquadFilter(), ng = gz(0.0001);
      b.type = 'bandpass'; b.frequency.value = o.gf; b.Q.value = 0.8;
      ng.gain.setValueAtTime(0.0001, t); ng.gain.linearRampToValueAtTime(o.gur, t + 0.002); ng.gain.exponentialRampToValueAtTime(0.0001, t + (o.gs || 0.05));
      n.connect(b); b.connect(ng); ng.connect(c); n.start(t); n.stop(t + 0.2); Ses.izle(n);
    }
  }
  var TINI = {
    klikG: function (t, v) { darbe(t, { f: 1560, v: 0.3 * v, s: 0.07, dalga: 'triangle', gur: 0.05 * v, gf: 3500 }); },
    klik:  function (t, v) { darbe(t, { f: 1040, v: 0.22 * v, s: 0.055, dalga: 'triangle', gur: 0.03 * v, gf: 3000 }); },
    klikO: function (t, v) { darbe(t, { f: 1240, v: 0.25 * v, s: 0.06, dalga: 'triangle', gur: 0.04 * v, gf: 3200 }); },
    tahta: function (t, v) { darbe(t, { f: 720, dusus: 1.25, v: 0.5 * v, s: 0.1, gur: 0.22 * v, gf: 1700, gs: 0.03 }); },
    dum:   function (t, v) { darbe(t, { f: 92, dusus: 1.7, v: 0.85 * v, s: 0.32, gur: 0.1 * v, gf: 400, gs: 0.04 }); },
    tek:   function (t, v) { darbe(t, { f: 410, dusus: 1.3, v: 0.32 * v, s: 0.1, gur: 0.34 * v, gf: 2600, gs: 0.05 }); }
  };
  function vurgudan(v) { return v === 3 ? 'klikG' : v === 2 ? 'klikO' : 'klik'; }

  var etkin = null;
  function dur() { if (etkin) { cancelAnimationFrame(etkin.raf); clearInterval(etkin.iv); etkin = null; } }

  var Z = {
    TINI: TINI, vurgudan: vurgudan,
    /* olaylar: [{ t (sn), tini: 'tahta'… | midi: 67, sure, v }]; o: { sure (sn), kare(tSn), bitti(), gecikme } → { t0 } */
    cal: function (olaylar, o) {
      o = o || {};
      Ses.baslat(); dur();
      if (!Ses.oturumAc(function () { dur(); })) return null;
      var e = o.enstruman || M.Enstruman.etkin, t0 = Ses.simdi + (o.gecikme == null ? 0.12 : o.gecikme), cikis = Ses.cikis(), son = 0;
      var ezgili = olaylar.filter(function (x) { return x.midi != null; }), ms = ezgili.length ? M.Enstruman.uyarla(ezgili.map(function (x) { return x.midi; }), e) : [];
      ezgili.forEach(function (x, i) { e.sentez(ms[i], t0 + x.t, x.sure, x.v == null ? 0.8 : x.v, cikis); });
      olaylar.forEach(function (x) { if (x.tini) TINI[x.tini](t0 + x.t, x.v == null ? 0.8 : x.v); son = Math.max(son, x.t + (x.sure || 0.1)); });
      var sure = o.sure == null ? son : o.sure, ben = { raf: 0, iv: 0 };
      etkin = ben;
      (function kare() {
        if (etkin !== ben) return;
        if (o.kare) o.kare(Ses.simdi - t0);
        ben.raf = requestAnimationFrame(kare);
      })();
      Ses.sonra(function () { if (etkin === ben) dur(); if (o.kare) o.kare(null); if (o.bitti) o.bitti(); }, (sure + (o.gecikme == null ? 0.12 : o.gecikme)) * 1000 + 60);
      return { t0: t0 };
    },
    /* Sürekli metronom. o: { bpm, vurgu: [3,1,1,1], alt (vuruş başına ek klik, 1 = yok), sessiz(i) → bool, kare(i, faz), adet } */
    metronom: function (o) {
      Ses.baslat(); dur();
      if (!Ses.oturumAc(function () { dur(); if (o.durdu) o.durdu(); })) return null;
      var ben = { raf: 0, iv: 0 }, sonraki = Ses.simdi + 0.15, i = 0, zaman = [];
      etkin = ben;
      function planla() {
        while (sonraki < Ses.simdi + 0.16 && (!o.adet || i < o.adet)) {
          var per = 60 / o.bpm, v = o.vurgu[i % o.vurgu.length];
          if (!(o.sessiz && o.sessiz(i))) {
            TINI[vurgudan(v)](sonraki, 0.95);
            for (var a = 1; a < (o.alt || 1); a++) TINI.klik(sonraki + a * per / o.alt, 0.4);
          }
          zaman.push({ i: i, t: sonraki, per: per }); if (zaman.length > 64) zaman.shift();
          sonraki += per; i++;
        }
      }
      planla(); ben.iv = setInterval(planla, 25);
      (function kare() {
        if (etkin !== ben) return;
        var t = Ses.simdi, z = null, k;
        for (k = zaman.length - 1; k >= 0; k--) if (zaman[k].t <= t) { z = zaman[k]; break; }
        if (o.kare) o.kare(z ? z.i : -1, z ? (t - z.t) / z.per : 0);
        if (o.adet && z && z.i === o.adet - 1 && t > z.t + z.per) { Ses.durdur(); return; }
        ben.raf = requestAnimationFrame(kare);
      })();
      return {
        get bpm() { return o.bpm; }, hiz: function (b) { o.bpm = b; }, durdur: function () { if (etkin === ben) Ses.durdur(); },
        get zamanlar() { return zaman.slice(); }, get calisiyor() { return etkin === ben; }
      };
    },
    /* Bir dokunuşun duyulan sese göre zamanı (AudioContext saniyesi). Çıkış gecikmesi ve kişisel gecikme ayarı düşülür. */
    an: function (olay) {
      var c = Ses.ctx, gec = (performance.now() - (olay && olay.timeStamp ? olay.timeStamp : performance.now())) / 1000;
      if (!(gec >= 0 && gec < 0.5)) gec = 0;
      var cik = c.outputLatency || c.baseLatency || 0;
      return c.currentTime - gec - Math.min(cik, 0.4) - (M.depo.oku('vurus-gecikme', 0) || 0) / 1000;
    },
    /* Ritmi (M.Ritim ölçüleri) olaylara çevirir. o: { bpm (dörtlük), tini | midi, olcu, sayim: ölçü sayısı (ön sayım), metronom: bool, notalar: [midi…] (başlangıç başına) } */
    ritimOlaylari: function (olculer, o) {
      var R = M.Ritim, ol = R.OLCU[o.olcu], sn = 60 / o.bpm / R.TIK, on = (o.sayim || 0) * ol.tik, out = [], t, k;
      for (k = 0; k < (o.sayim || 0) + (o.metronom ? olculer.length : 0); k++) {
        t = k * ol.tik;
        ol.grup.forEach(function (g, i) { out.push({ t: t * sn, tini: vurgudan(ol.vurgu[i]), v: k < (o.sayim || 0) ? 0.9 : 0.5, sayim: k < (o.sayim || 0) }); t += g; });
      }
      var bas = R.baslangiclar(olculer);
      bas.forEach(function (x, i) {
        var y = { t: (on + x.t) * sn, sure: Math.max(0.09, x.sure * sn * 0.92), k: x.k };
        if (o.tini) { y.tini = o.tini; y.v = x.t % ol.tik === 0 ? 1 : 0.8; } else y.midi = o.notalar ? o.notalar[i] : (o.midi || 67);
        out.push(y);
      });
      return { olaylar: out, bas: on * sn, sure: (on + olculer.length * ol.tik) * sn, sn: sn, vuruslar: bas.map(function (x) { return (on + x.t) * sn; }) };
    }
  };
  /* Ritmi çalar ve çalınan notayı portede yakar. o: { olcu, bpm, porte (RitimPorte), renk(k,e), tini|midi|notalar, sayim, metronom, bitti, onSayim(kalan) } */
  Z.ritimCal = function (olculer, o) {
    var P = Z.ritimOlaylari(olculer, o), sonK = -2, bas = M.Ritim.baslangiclar(olculer), renk = o.renk || function () { return null; };
    function boya(k) { if (o.porte) o.porte.guncelle({ renk: function (x, e) { return x === k ? M.RENK.turuncu : renk(x, e); } }); }
    return Z.cal(P.olaylar, { sure: P.sure, enstruman: o.enstruman, kare: function (t) {
      if (t == null) { if (sonK !== -1) boya(-1); return; }
      var k = -1; for (var i = 0; i < bas.length; i++) if (P.vuruslar[i] <= t && t < P.vuruslar[i] + bas[i].sure * P.sn) k = bas[i].k;
      if (k !== sonK) { sonK = k; boya(k); }
      if (o.kare) o.kare(t - P.bas, P);
    }, bitti: o.bitti });
  };
  M.Zaman = Z;
})(window.MHA);
