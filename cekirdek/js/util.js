/* MHA ad alanı ve küçük yardımcılar. Önce bu dosya yüklenir. */
window.MHA = window.MHA || {};
(function (M) {
  'use strict';
  M.$ = function (s, r) { return (r || document).querySelector(s); };
  M.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  M.kok = function () { return document.body.dataset.kok || ''; };
  M.rnd = function (n) { return Math.floor(Math.random() * n); };
  M.pick = function (a) { return a[M.rnd(a.length)]; };
  M.shuffle = function (a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = M.rnd(i + 1); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  M.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* Modül başlığının sağ tarafına açıklamanın altına bilgi rozetleri ekler (tüm modüller ortak). */
  M.heroRozet = function (liste) {
    var hero = M.$('.hero'), p = hero && M.$('.giris', hero);
    if (!p || M.$('.hero-sag', hero)) return;
    var sag = document.createElement('div'); sag.className = 'hero-sag';
    p.parentNode.insertBefore(sag, p); sag.appendChild(p);
    var u = document.createElement('ul'); u.className = 'rozetler';
    u.innerHTML = liste.map(function (r) { return '<li>' + r + '</li>'; }).join('');
    sag.appendChild(u);
  };

  M.kacis = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  /* Porte üzerindeki anlam renkleri (tüm modüllerde aynı) */
  M.RENK = { koyu: '#2B2F45', mavi: '#5B5BD6', yesil: '#12A58A', kirmizi: '#E5566D', turuncu: '#D9822B', soluk: '#A9A5BD' };

  /* Depolama: tarayıcı kısıtlarına karşı her zaman try/catch */
  M.depo = {
    oku: function (anahtar, varsayilan) {
      try { var v = localStorage.getItem('mha:' + anahtar); return v == null ? varsayilan : JSON.parse(v); }
      catch (e) { return varsayilan; }
    },
    yaz: function (anahtar, deger) {
      try { localStorage.setItem('mha:' + anahtar, JSON.stringify(deger)); return true; }
      catch (e) { return false; }
    }
  };

  /* Test istatistiği: Zayıf Alan Raporu buradan beslenir. Modül başına son 12 test ve alt beceri toplamları.
     yaz(modulId, dogru, toplam, { altBeceri: [dogru, toplam] }) — dogru kesirli olabilir (kısmi puan). */
  M.Istatistik = {
    oku: function () { var v = M.depo.oku('istatistik', {}); return v && typeof v === 'object' ? v : {}; },
    yaz: function (id, dogru, toplam, alt) {
      if (!toplam) return;
      var v = M.Istatistik.oku(), k = v[id] || { son: [], alt: {} };
      k.son = (k.son || []).concat([{ d: Math.round(dogru * 100) / 100, n: toplam, t: Date.now() }]).slice(-12);
      k.alt = k.alt || {};
      Object.keys(alt || {}).forEach(function (a) { var x = k.alt[a] || [0, 0]; k.alt[a] = [Math.round((x[0] + alt[a][0]) * 100) / 100, x[1] + alt[a][1]]; });
      v[id] = k; M.depo.yaz('istatistik', v);
    },
    /* Yakın tarihli testler daha ağırlıklı: son test 1, öncekiler 0.8, 0.64 … */
    basari: function (k) {
      if (!k || !k.son || !k.son.length) return null;
      var a = 0, b = 0, w = 1;
      for (var i = k.son.length - 1; i >= 0; i--) { a += w * k.son[i].d; b += w * k.son[i].n; w *= 0.8; }
      return b ? a / b : null;
    },
    adet: function (k) { return k && k.son ? k.son.reduce(function (s, x) { return s + x.n; }, 0) : 0; },
    sil: function () { M.depo.yaz('istatistik', {}); }
  };
})(window.MHA);
