/* Ana sayfa modül şeridi: kendiliğinden hareket etmez. Tarayıcının yerel yatay kaydırmasıyla (dokunma, izleme paneli,
   Shift + tekerlek, klavye) gezilir; ok düğmeleri fare kullananlar içindir ve yalnızca tıklanınca bir ekran ilerletir. */
(function (M) {
  'use strict';
  var bolum = document.querySelector('[data-serit]');
  if (!bolum) return;
  var pencere = M.$('.serit-pencere', bolum), ray = M.$('.serit-ray', bolum), oklar = M.$$('.serit-ok', bolum), kok = M.kok();
  ray.innerHTML = M.MODULLER.map(function (m) { return M.kart(m, kok); }).join('');
  var azalt = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function durum() {
    var son = pencere.scrollWidth - pencere.clientWidth;
    oklar.forEach(function (b) { b.disabled = +b.dataset.y < 0 ? pencere.scrollLeft < 4 : pencere.scrollLeft > son - 4; });
  }
  oklar.forEach(function (b) {
    b.addEventListener('click', function () {
      pencere.scrollBy({ left: +b.dataset.y * pencere.clientWidth * 0.8, behavior: azalt ? 'auto' : 'smooth' });
    });
  });
  pencere.addEventListener('scroll', durum, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(durum).observe(pencere); else window.addEventListener('resize', durum);
  durum();
})(window.MHA);
