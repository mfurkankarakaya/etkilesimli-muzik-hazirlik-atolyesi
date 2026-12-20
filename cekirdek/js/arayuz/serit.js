/* Ana sayfa modül şeridi: kendiliğinden kayar; fare/odak/dokunma ile durur; sürüklenebilir;
   duraklat düğmesi (WCAG 2.2.2) vardır; "hareketi azalt" tercihinde yerel kaydırmaya döner. */
(function (M) {
  'use strict';
  function baslat() {
    var bolum = document.querySelector('[data-serit]');
    if (!bolum) return;
    var pencere = bolum.querySelector('.serit-pencere'), ray = bolum.querySelector('.serit-ray'), dugme = bolum.querySelector('.serit-duraklat');
    var kok = M.kok();
    ray.innerHTML = M.MODULLER.filter(function (m) { return m.kat !== 'sinav'; }).map(function (m) { return M.kart(m, kok); }).join('');

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      bolum.classList.add('serit--elle');
      if (dugme) dugme.hidden = true;
      return;
    }

    var ilkler = Array.prototype.slice.call(ray.children);
    ilkler.forEach(function (k) {
      var c = k.cloneNode(true);
      c.setAttribute('aria-hidden', 'true'); c.tabIndex = -1;
      ray.appendChild(c);
    });

    var x = 0, yarim = 1, hiz = 34, kullaniciDurdu = false, fare = false, odakta = false, surukle = false, tasindi = false;
    var gorunur = true, bekle = 0, basX = 0, baslaX = 0, id = null, son = performance.now(), sonYazilan = null;

    function olc() { yarim = ray.children[ilkler.length].offsetLeft - ray.children[0].offsetLeft || 1; }
    function sar() { while (x <= -yarim) x += yarim; while (x > 0) x -= yarim; }
    function dongu(t) {
      var dt = Math.min(0.05, (t - son) / 1000); son = t;
      if (!(kullaniciDurdu || fare || odakta || surukle || document.hidden || !gorunur || t < bekle)) x -= hiz * dt;
      sar();
      if (x !== sonYazilan) { ray.style.transform = 'translate3d(' + x + 'px,0,0)'; sonYazilan = x; }
      requestAnimationFrame(dongu);
    }

    pencere.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      basX = e.clientX; baslaX = x; surukle = true; tasindi = false; id = e.pointerId;
    });
    pencere.addEventListener('pointermove', function (e) {
      if (!surukle || e.pointerId !== id) return;
      var d = e.clientX - basX;
      if (!tasindi && Math.abs(d) > 6) { tasindi = true; try { pencere.setPointerCapture(id); } catch (er) {} pencere.classList.add('surukleniyor'); }
      if (tasindi) x = baslaX + d;
    });
    function bitir(e) {
      if (!surukle || e.pointerId !== id) return;
      surukle = false; pencere.classList.remove('surukleniyor'); bekle = performance.now() + 1600;
      setTimeout(function () { tasindi = false; }, 0);
    }
    pencere.addEventListener('pointerup', bitir);
    pencere.addEventListener('pointercancel', bitir);
    pencere.addEventListener('click', function (e) { if (tasindi) { e.preventDefault(); e.stopPropagation(); } }, true);
    pencere.addEventListener('dragstart', function (e) { e.preventDefault(); });
    pencere.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') fare = true; });
    pencere.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') fare = false; });

    bolum.addEventListener('focusin', function (e) {
      odakta = true;
      var k = e.target.closest ? e.target.closest('.fc') : null;
      if (k && pencere.contains(k)) {
        var sol = k.offsetLeft + x, gen = pencere.clientWidth;
        if (sol < 16) x += 16 - sol; else if (sol + k.offsetWidth > gen - 16) x -= sol + k.offsetWidth - gen + 16;
        pencere.scrollLeft = 0;
      }
    });
    bolum.addEventListener('focusout', function () { odakta = bolum.contains(document.activeElement); });
    pencere.addEventListener('scroll', function () { pencere.scrollLeft = 0; });

    if (dugme) {
      dugme.addEventListener('click', function () {
        kullaniciDurdu = !kullaniciDurdu;
        dugme.setAttribute('aria-pressed', String(kullaniciDurdu));
        dugme.querySelector('span').textContent = kullaniciDurdu ? 'Kaydırmayı başlat' : 'Kaydırmayı durdur';
        dugme.querySelector('svg').innerHTML = kullaniciDurdu ? '<path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/>' : '<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>';
      });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (g) { gorunur = g[0].isIntersecting; }).observe(pencere);
    if ('ResizeObserver' in window) new ResizeObserver(olc).observe(pencere);
    window.addEventListener('load', olc);
    olc();
    requestAnimationFrame(dongu);
  }
  baslat();
})(window.MHA);
