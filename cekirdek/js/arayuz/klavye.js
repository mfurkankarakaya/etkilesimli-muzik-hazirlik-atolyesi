/* Piyano klavyesi (dokunmatik uyumlu, düğme tabanlı). Bir ya da iki oktav gösterir; genişliğe göre kendi seçer.
   MHA.Klavye.kur(kap, { oktav: 4, oktavDugme: true, tikla(midi) }) → { isaretle(midi, sinif), isaretlePc(pc, sinif), temizle(sinif),
   gorunur(midi), oktavAyarla(n), yokEt() }
   Sınıflar: cal (mavi) · dogru · yanlis · ref (nokta). Etiket: beyaz tuşlarda nota adı, Do tuşlarında oktav numarası. */
(function (M) {
  'use strict';
  var BEYAZ = [0, 2, 4, 5, 7, 9, 11], AD = ['Do', 'Re', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
  var SIYAH_ARDINDAN = { 0: 1, 1: 3, 3: 6, 4: 8, 5: 10 };
  var SIYAH_AD = { 1: 'Do diyez ya da Re bemol', 3: 'Re diyez ya da Mi bemol', 6: 'Fa diyez ya da Sol bemol', 8: 'Sol diyez ya da La bemol', 10: 'La diyez ya da Si bemol' };

  M.Klavye = {
    kur: function (kap, secenek) {
      var o = Object.assign({ oktav: 4, oktavDugme: false, tikla: null, kucukGenislik: 520 }, secenek || {});
      var sayi = 2, oktav = o.oktav, isaretler = [], tusAlani, ro;
      kap.classList.add('klavye-sarma');
      kap.innerHTML = (o.oktavDugme ? '<button type="button" class="klavye-ok" data-y="-1" aria-label="Bir oktav aşağı">◀</button>' : '') +
        '<div class="klavye" role="group" aria-label="Piyano klavyesi"></div>' +
        (o.oktavDugme ? '<button type="button" class="klavye-ok" data-y="1" aria-label="Bir oktav yukarı">▶</button>' : '');
      tusAlani = M.$('.klavye', kap);

      function sinirla() { oktav = M.clamp(oktav, 1, 7 - sayi); }
      function ciz() {
        sinirla();
        var n = 7 * sayi, w = 100 / n, h = '', i, k;
        for (k = 0; k < sayi; k++) for (i = 0; i < 7; i++) {
          var midi = 12 * (oktav + k + 1) + BEYAZ[i], x = (k * 7 + i) * w;
          h += '<button type="button" class="tus tus--beyaz" data-midi="' + midi + '" aria-label="' + AD[i] + ' ' + (oktav + k) + '" style="left:' + x + '%;width:' + w + '%"><span>' + AD[i] + (i === 0 ? '<small>' + (oktav + k) + '</small>' : '') + '</span></button>';
        }
        for (k = 0; k < sayi; k++) for (i = 0; i < 7; i++) if (SIYAH_ARDINDAN[i] != null) {
          var sm = 12 * (oktav + k + 1) + SIYAH_ARDINDAN[i], bw = w * 0.62, bx = (k * 7 + i + 1) * w - bw / 2;
          h += '<button type="button" class="tus tus--siyah" data-midi="' + sm + '" aria-label="' + SIYAH_AD[SIYAH_ARDINDAN[i]] + ' ' + (oktav + k) + '" style="left:' + bx + '%;width:' + bw + '%"></button>';
        }
        tusAlani.innerHTML = h;
        uygula();
      }
      function uygula() {
        M.$$('.tus', tusAlani).forEach(function (t) {
          var m = +t.dataset.midi;
          ['cal', 'dogru', 'yanlis', 'ref'].forEach(function (c) { t.classList.remove(c); });
          isaretler.forEach(function (x) { if ((x.midi != null && x.midi === m) || (x.pc != null && x.pc === m % 12)) t.classList.add(x.sinif); });
        });
      }
      tusAlani.addEventListener('click', function (e) {
        var t = e.target.closest('.tus'); if (!t || !o.tikla) return;
        o.tikla(+t.dataset.midi, t);
      });
      M.$$('.klavye-ok', kap).forEach(function (b) {
        b.addEventListener('click', function () { oktav += +b.dataset.y; ciz(); });
      });
      function boyut() {
        var s = kap.clientWidth > o.kucukGenislik ? 2 : 1;
        if (s !== sayi) { sayi = s; ciz(); }
      }
      if (window.ResizeObserver) { ro = new ResizeObserver(boyut); ro.observe(kap); }
      sayi = kap.clientWidth && kap.clientWidth <= o.kucukGenislik ? 1 : 2;
      ciz();

      return {
        isaretle: function (midi, sinif) { isaretler.push({ midi: midi, sinif: sinif }); uygula(); },
        isaretlePc: function (pc, sinif) { isaretler.push({ pc: pc, sinif: sinif }); uygula(); },
        temizle: function (sinif) { isaretler = sinif ? isaretler.filter(function (x) { return x.sinif !== sinif; }) : []; uygula(); },
        /* midi görünür oktav penceresinde değilse pencereyi kaydırır */
        gorunur: function (midi) {
          var ok = Math.floor(midi / 12) - 1;
          if (ok < oktav || ok > oktav + sayi - 1) { oktav = ok; ciz(); }
        },
        oktavAyarla: function (n) { oktav = n; ciz(); },
        yokEt: function () { if (ro) ro.disconnect(); }
      };
    }
  };
})(window.MHA);
