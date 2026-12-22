/* Öğren akışı (08 ve sonrası modüller): adım adım anlatım; 01–07 ile aynı düzen.
   M.OgrenAkisi.kur(panel, { adimlar: [{ baslik, metin (html), govde(g, t) }], enst })
   t: { tahta(o) → { kap, yaz(html), dugme(ad, fn, sec) }, ritim(kap, o), porte(kap, o), klavye(o), blok(html), canli(x) } */
(function (M) {
  'use strict';
  M.OgrenAkisi = {
    kur: function (panel, c) {
      var adim = 0, canli = [], enYuksek = 0;
      panel.innerHTML = M.arac(null, c.enst === false ? null : 'o-enst') + '<div class="ust-alan"><div class="adim-baslik"><h2 id="o-baslik"></h2><span class="adim-sayac" id="o-sayac"></span></div><div class="yazi-alan" id="o-yazi"></div></div>' +
        '<div id="o-govde" class="govde-alan"></div><div class="gezinti"><button class="dugme dugme--cizgi" id="o-geri" type="button">← Önceki</button><div class="noktalar" id="o-nokta" aria-hidden="true"></div>' +
        '<button class="dugme dugme--kat" id="o-ileri" type="button">Sonraki →</button></div>';
      if (c.enst !== false) M.EnstrumanSecici.kur(M.$('#o-enst', panel), { kompakt: true });
      var govde = M.$('#o-govde', panel), geri = M.$('#o-geri', panel), ileri = M.$('#o-ileri', panel);
      function sigdir() { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.5) : null; }
      var t = {
        canli: function (x) { canli.push(x); return x; },
        blok: function (html, sinif) { var d = document.createElement('div'); d.className = sinif || ''; d.innerHTML = html || ''; govde.appendChild(d); return d; },
        tahta: function (hedef) {
          var k = document.createElement('div'); k.className = 'tahta'; (hedef || govde).appendChild(k);
          k.innerHTML = '<div class="t-kap"></div><div class="tahta-bilgi"><span class="tahta-ipucu"></span><span class="bilgi-dugmeler"></span></div>';
          var y = M.$('.tahta-ipucu', k), d = M.$('.bilgi-dugmeler', k), bs = [];
          return {
            kutu: k, kap: M.$('.t-kap', k), yaz: function (h) { y.innerHTML = h; },
            /* sec: true → grup içinde seçili kalan düğme */
            dugme: function (ad, fn, sec) { var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince'; b.textContent = ad;
              b.addEventListener('click', function () { if (sec) bs.forEach(function (x) { x.classList.toggle('on', x === b); }); fn(b); }); if (sec) bs.push(b); d.appendChild(b); return b; }
          };
        },
        ritim: function (kap, o) { return t.canli(M.RitimPorte.kur(kap, o)); },
        porte: function (kap, o) { return t.canli(M.Porte.kur(kap, Object.assign({ maksYukseklik: sigdir }, o))); },
        klavye: function (o) { var d = t.blok(''); return t.canli(M.Klavye.kur(d, Object.assign({ oktav: 4, oktavDugme: true }, o))); }
      };
      function temizle() { canli.forEach(function (x) { if (x && x.yokEt) x.yokEt(); }); canli = []; M.Ses.durdur(); }
      function goster() {
        temizle(); govde.innerHTML = '';
        var a = c.adimlar[adim];
        M.$('#o-baslik', panel).textContent = a.baslik; M.$('#o-sayac', panel).textContent = 'Adım ' + (adim + 1) + ' / ' + c.adimlar.length;
        M.$('#o-yazi', panel).innerHTML = '<div class="anlat">' + a.metin + '</div>';
        a.govde(govde, t);
        if (window.innerWidth >= 761 && window.innerHeight >= 521) { govde.style.minHeight = ''; enYuksek = Math.max(enYuksek, govde.offsetHeight); govde.style.minHeight = enYuksek + 'px'; } else govde.style.minHeight = '';
        M.$('#o-nokta', panel).innerHTML = c.adimlar.map(function (_, i) { return '<span' + (i === adim ? ' aria-current="step"' : '') + '></span>'; }).join('');
        geri.disabled = adim === 0; ileri.textContent = adim === c.adimlar.length - 1 ? 'Teste geç →' : 'Sonraki →';
      }
      var gen = window.innerWidth;
      window.addEventListener('resize', function () { if (window.innerWidth !== gen) { gen = window.innerWidth; enYuksek = 0; govde.style.minHeight = ''; } });
      geri.addEventListener('click', function () { if (adim > 0) { adim--; goster(); } });
      ileri.addEventListener('click', function () { if (adim < c.adimlar.length - 1) { adim++; goster(); } else document.getElementById('t-test').click(); });
      document.addEventListener('mha:sekme', function (e) { if (e.detail.sekme !== 'ogren') M.Ses.durdur(); });
      goster();
    }
  };
})(window.MHA);
