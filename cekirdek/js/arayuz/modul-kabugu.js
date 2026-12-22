/* Modül kabuğu: Keşfet / Öğren / Test sekmeleri (erişilebilir sekme deseni), ilk açılışta tembel kurulum.
   Sayfa hiçbir zaman kendiliğinden kaydırılmaz; kaydırma yalnızca kullanıcınındır. */
(function (M) {
  'use strict';
  M.ModulKabugu = {
    /* tanimlar: { kesfet: function (panel) {…}, ogren: …, test: … } */
    kur: function (tanimlar, yonergeler) {
      var sekmeler = M.$$('[role="tab"]'), kurulan = {}, etkin = null, yon = yonergeler || {};
      /* Yönerge satırı: sekme çubuğunun hemen altında, her sekmede aynı konumda (şablon: tüm modüller) */
      var ust = M.$('.mod-ust'), yonerge = document.createElement('p');
      yonerge.className = 'yonerge'; yonerge.id = 'm-yonerge'; yonerge.setAttribute('aria-live', 'polite');
      ust.parentNode.insertBefore(yonerge, ust.nextSibling);
      function yaz(ad) { yonerge.textContent = typeof yon[ad] === 'function' ? yon[ad]() : (yon[ad] || ''); }
      function git(ad, odakla) {
        if (!tanimlar[ad]) ad = 'kesfet';
        M.Ses.durdur();
        sekmeler.forEach(function (s) {
          var on = s.dataset.sekme === ad, panel = document.getElementById('p-' + s.dataset.sekme);
          s.setAttribute('aria-selected', String(on)); s.tabIndex = on ? 0 : -1; panel.hidden = !on;
        });
        var panel = document.getElementById('p-' + ad);
        if (!kurulan[ad]) { kurulan[ad] = true; tanimlar[ad](panel); }
        etkin = ad; yaz(ad);
        try { history.replaceState(null, '', '#' + ad); } catch (e) { /* file:// kısıtı olabilir */ }
        if (odakla) document.getElementById('t-' + ad).focus({ preventScroll: true });
        document.dispatchEvent(new CustomEvent('mha:sekme', { detail: { sekme: ad } }));
      }
      sekmeler.forEach(function (s, i) {
        s.addEventListener('click', function () { git(s.dataset.sekme); });
        s.addEventListener('keydown', function (e) {
          var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (e.key === 'Home') k = -i; if (e.key === 'End') k = sekmeler.length - 1 - i;
          if (!k) return;
          e.preventDefault(); git(sekmeler[(i + k + sekmeler.length) % sekmeler.length].dataset.sekme, true);
        });
      });
      git((location.hash || '').replace('#', '') || 'kesfet');
      return { git: git, yonerge: function (t) { yonerge.textContent = t; }, get etkin() { return etkin; } };
    }
  };
})(window.MHA);
