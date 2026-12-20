/* Modül kabuğu: Keşfet / Öğren / Test sekmeleri (erişilebilir sekme deseni), ilk açılışta tembel kurulum. */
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
      /* Masaüstünde modüle girişte ve sekme geçişinde çalışma alanının başına yumuşak iner; sonra kullanıcıya karışmaz. */
      function calismaya(ilk) {
        if (window.innerWidth < 761 || window.innerHeight < 521) return;
        var azalt = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        var git = function () { ust.scrollIntoView({ behavior: azalt ? 'auto' : 'smooth', block: 'start' }); };
        if (ilk) setTimeout(git, 80); else git();
      }
      function git(ad, odakla, ilk) {
        if (!tanimlar[ad]) ad = 'kesfet';
        M.Ses.durdur();
        sekmeler.forEach(function (s) {
          var on = s.dataset.sekme === ad, panel = document.getElementById('p-' + s.dataset.sekme);
          s.setAttribute('aria-selected', String(on)); s.tabIndex = on ? 0 : -1; panel.hidden = !on;
        });
        var panel = document.getElementById('p-' + ad);
        if (!kurulan[ad]) { kurulan[ad] = true; tanimlar[ad](panel); }
        etkin = ad; yaz(ad);
        if (ilk !== undefined) calismaya(ilk);
        try { history.replaceState(null, '', '#' + ad); } catch (e) { /* file:// kısıtı olabilir */ }
        if (odakla) document.getElementById('t-' + ad).focus();
        document.dispatchEvent(new CustomEvent('mha:sekme', { detail: { sekme: ad } }));
      }
      sekmeler.forEach(function (s, i) {
        s.addEventListener('click', function () { git(s.dataset.sekme, false, false); });
        s.addEventListener('keydown', function (e) {
          var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (e.key === 'Home') k = -i; if (e.key === 'End') k = sekmeler.length - 1 - i;
          if (!k) return;
          e.preventDefault(); git(sekmeler[(i + k + sekmeler.length) % sekmeler.length].dataset.sekme, true, false);
        });
      });
      git((location.hash || '').replace('#', '') || 'kesfet', false, true);
      return { git: git, yonerge: function (t) { yonerge.textContent = t; }, get etkin() { return etkin; } };
    }
  };
})(window.MHA);
