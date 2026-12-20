/* Ses motoru çekirdeği (Web Audio): tek AudioContext, ses oturumu kilidi, yankı, sıkıştırıcı.
   Eski projedeki Audio motorunun sadeleştirilmiş uyarlaması. Notalar MIDI numarasıyla verilir (Do4 = 60).
   Kullanım: MHA.Ses.baslat() (kullanıcı etkileşiminde) → MHA.Ses.oturumAc() → enstrüman sesleri Ses.cikis()'a bağlanır. */
(function (M) {
  'use strict';
  var ctx = null, master = null, revIn = null, gurultuTamponu = null, oturum = null;
  var Ses = {};

  function darbe(sn, azalma) {
    var oran = ctx.sampleRate, uz = Math.floor(oran * sn), tampon = ctx.createBuffer(2, uz, oran);
    for (var c = 0; c < 2; c++) {
      var d = tampon.getChannelData(c), lp = 0;
      for (var i = 0; i < uz; i++) {
        var t = i / uz;
        lp += ((Math.random() * 2 - 1) - lp) * 0.35;
        d[i] = lp * Math.pow(1 - t, azalma) * (i < oran * 0.012 ? i / (oran * 0.012) : 1);
      }
    }
    return tampon;
  }

  /* Bağlamı kurar. Sınama için dışarıdan OfflineAudioContext de verilebilir. */
  Ses.kur = function (c) {
    ctx = c;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 20; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.2;
    master = ctx.createGain(); master.gain.value = 0.9;
    master.connect(comp); comp.connect(ctx.destination);
    var conv = ctx.createConvolver(); conv.buffer = darbe(1.6, 3.0);
    var ton = ctx.createBiquadFilter(); ton.type = 'lowpass'; ton.frequency.value = 4800;
    var islak = ctx.createGain(); islak.gain.value = 0.2;
    revIn = ctx.createGain(); revIn.connect(conv); conv.connect(ton); ton.connect(islak); islak.connect(master);
    gurultuTamponu = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    var nd = gurultuTamponu.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  };

  Ses.baslat = function () {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      Ses.kur(new AC({ latencyHint: 'interactive' }));
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  Object.defineProperty(Ses, 'ctx', { get: function () { return Ses.baslat(); } });
  Object.defineProperty(Ses, 'simdi', { get: function () { return Ses.baslat().currentTime; } });
  Object.defineProperty(Ses, 'caliyor', { get: function () { return !!oturum; } });

  Ses.hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  /* Her çalma bir "oturum"dur: yeni oturum açılınca öncekinin sesi kesilir (tek durdurma noktası). */
  Ses.oturumAc = function (durunca) {
    Ses.durdur();
    if (!Ses.baslat()) return null;
    var bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
    var send = ctx.createGain(); send.gain.value = 0.55; bus.connect(send); send.connect(revIn);
    oturum = { bus: bus, send: send, kaynaklar: [], zamanlayici: new Set(), durunca: durunca || null };
    return oturum;
  };
  Ses.cikis = function () {
    if (!oturum) Ses.oturumAc();
    return oturum ? oturum.bus : null;
  };
  Ses.izle = function () {
    if (!oturum) return;
    for (var i = 0; i < arguments.length; i++) oturum.kaynaklar.push(arguments[i]);
  };
  Ses.sonra = function (fn, ms) {
    if (!oturum) return null;
    var o = oturum, id = setTimeout(function () { o.zamanlayici.delete(id); if (oturum === o) fn(); }, ms);
    o.zamanlayici.add(id);
    return id;
  };
  Ses.durdur = function () {
    var o = oturum;
    if (!o) return;
    oturum = null;
    o.zamanlayici.forEach(clearTimeout);
    try {
      var t = ctx.currentTime;
      o.bus.gain.cancelScheduledValues(t);
      o.bus.gain.setValueAtTime(o.bus.gain.value, t);
      o.bus.gain.linearRampToValueAtTime(0, t + 0.04);
    } catch (e) { /* yoksay */ }
    setTimeout(function () {
      o.kaynaklar.forEach(function (n) { try { n.stop(); } catch (e) { /* başlamamış olabilir */ } });
      try { o.bus.disconnect(); o.send.disconnect(); } catch (e) { /* yoksay */ }
    }, 90);
    if (o.durunca) o.durunca();
  };

  Ses.gurultu = function () {
    Ses.baslat();
    var s = ctx.createBufferSource();
    s.buffer = gurultuTamponu; s.loop = true;
    return s;
  };

  /* Genlik zarfı: üstel atak, tutma, üstel bırakma. */
  Ses.zarf = function (g, t, tepe, atak, sure, birak) {
    var son = t + Math.max(atak, sure);
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(tepe, t + atak);
    g.gain.setValueAtTime(tepe, son);
    g.gain.exponentialRampToValueAtTime(0.0001, son + birak);
    return son + birak;
  };

  /* Titreşim (vibrato): gecikmeli başlayan, cent cinsinden derinlik. */
  Ses.titresim = function (osc, t, hizHz, cent, gecikme, buyume) {
    var lfo = ctx.createOscillator(), kz = ctx.createGain();
    lfo.type = 'sine'; lfo.frequency.value = hizHz;
    kz.gain.setValueAtTime(0, t);
    kz.gain.setValueAtTime(0, t + gecikme);
    kz.gain.linearRampToValueAtTime(cent, t + gecikme + buyume);
    lfo.connect(kz); kz.connect(osc.detune);
    return lfo;            // başlatma ve durdurma çağıranın işi (bitir)
  };

  /* Harmonik dizisinden PeriodicWave (dizi[0] DC, dizi[n] n. harmoniğin genliği). */
  var dalgaOnbellek = {};
  Ses.dalga = function (ad, genlikler) {
    Ses.baslat();
    if (!dalgaOnbellek[ad] || dalgaOnbellek[ad].ctx !== ctx) {
      var re = new Float32Array(genlikler.length), im = new Float32Array(genlikler.length);
      for (var i = 0; i < genlikler.length; i++) im[i] = genlikler[i];
      dalgaOnbellek[ad] = { ctx: ctx, w: ctx.createPeriodicWave(re, im) };
    }
    return dalgaOnbellek[ad].w;
  };

  /* Sayfa gizlenince veya terk edilince ses kesilir. */
  document.addEventListener('visibilitychange', function () { if (document.hidden) Ses.durdur(); });
  window.addEventListener('pagehide', function () { Ses.durdur(); });
  window.addEventListener('keydown', function (e) { if (e.key === 'Escape') Ses.durdur(); });

  M.Ses = Ses;
})(window.MHA);
