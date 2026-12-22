/* Enstrüman seçici: Piyano, Keman, Viyolonsel, Yan Flüt, Klarnet, Ney ve Rastgele.
   Seçince kısa bir Do-Mi-Sol duyurur. Rastgele seçiliyse o anki tını yazılır. */
(function (M) {
  'use strict';
  M.EnstrumanSecici = {
    kur: function (kap, secenek) {
      var kompakt = !!(secenek && secenek.kompakt);
      var E = M.Enstruman;
      var ogeler = E.liste.map(function (e) { return { id: e.id, ad: e.ad }; }).concat([{ id: 'rastgele', ad: 'Rastgele' }]);
      if (kompakt) {
        kap.innerHTML = '<label class="acilir"><span class="acilir-ad">Enstrüman</span><select aria-label="Enstrüman">' +
          ogeler.map(function (o) { return '<option value="' + o.id + '">' + o.ad + '</option>'; }).join('') +
          '</select></label><span class="secici-not" aria-live="polite"></span>';
        var sel = M.$('select', kap), nt = M.$('.secici-not', kap);
        var gunc = function () { sel.value = E.secim; nt.textContent = E.secim === 'rastgele' ? 'şimdi: ' + E.etkin.ad : ''; };
        sel.addEventListener('change', function () { M.Ses.baslat(); E.sec(sel.value); E.cal([60, 64, 67], { aralik: 0.26, sure: 0.5 }); });
        document.addEventListener('mha:tini', gunc); document.addEventListener('mha:enstruman', gunc);
        gunc(); return;
      }
      kap.innerHTML = '<div class="secici" role="radiogroup" aria-label="Enstrüman">' +
        ogeler.map(function (o) {
          return '<button type="button" class="cip-dugme" role="radio" data-id="' + o.id + '" aria-checked="false">' + o.ad + '</button>';
        }).join('') + '</div><p class="secici-not" aria-live="polite"></p>';
      var dugmeler = M.$$('.cip-dugme', kap), not = M.$('.secici-not', kap);

      function guncelle() {
        dugmeler.forEach(function (d) {
          var on = d.dataset.id === E.secim;
          d.setAttribute('aria-checked', String(on)); d.tabIndex = on ? 0 : -1;
        });
        not.textContent = E.secim === 'rastgele' ? 'Her soruda farklı bir tını: şimdi ' + E.etkin.ad : '';
      }
      dugmeler.forEach(function (d, i) {
        d.addEventListener('click', function () {
          M.Ses.baslat(); E.sec(d.dataset.id);
          E.cal([60, 64, 67], { aralik: 0.26, sure: 0.5 });
        });
        d.addEventListener('keydown', function (e) {
          var k = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (!k) return;
          e.preventDefault();
          var h = dugmeler[(i + k + dugmeler.length) % dugmeler.length]; h.focus({ preventScroll: true }); h.click();
        });
      });
      document.addEventListener('mha:tini', guncelle);
      document.addEventListener('mha:enstruman', guncelle);
      guncelle();
    }
  };
})(window.MHA);
