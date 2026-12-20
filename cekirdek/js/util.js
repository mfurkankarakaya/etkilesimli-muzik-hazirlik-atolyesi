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
})(window.MHA);
