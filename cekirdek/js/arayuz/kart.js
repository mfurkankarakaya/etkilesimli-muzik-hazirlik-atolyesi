/* Flash card ve kart üzerindeki minyatür çizimler (porte / ritim / sınav).
   Çizimler yol (path) ve şekillerden oluşur; yazı tipine bağlı değildir. */
(function (M) {
  'use strict';
  var SVG0 = '<svg class="mini" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">';

  function ek(x, y) { return '<line class="m-cizgi" x1="' + (x - 11) + '" x2="' + (x + 11) + '" y1="' + y + '" y2="' + y + '"/>'; }

  function porte(notlar) {
    var s = SVG0, i;
    for (i = 0; i < 5; i++) { s += '<line class="m-cizgi" x1="8" x2="192" y1="' + (70 - i * 10) + '" y2="' + (70 - i * 10) + '"/>'; }
    notlar.forEach(function (nt) {
      var x = nt[0], ps = nt[1];
      ps.forEach(function (p) {
        var y = 70 - p * 5, q;
        for (q = -2; q >= p; q -= 2) s += ek(x, 70 - q * 5);
        for (q = 10; q <= p; q += 2) s += ek(x, 70 - q * 5);
        s += '<ellipse class="m-nota" cx="' + x + '" cy="' + y + '" rx="7" ry="5" transform="rotate(-20 ' + x + ' ' + y + ')"/>';
      });
      if (ps.length === 1) {
        var p0 = ps[0], y0 = 70 - p0 * 5;
        s += p0 < 4
          ? '<line class="m-sap" x1="' + (x + 6.4) + '" x2="' + (x + 6.4) + '" y1="' + (y0 - 1) + '" y2="' + (y0 - 28) + '"/>'
          : '<line class="m-sap" x1="' + (x - 6.4) + '" x2="' + (x - 6.4) + '" y1="' + (y0 + 1) + '" y2="' + (y0 + 28) + '"/>';
      }
    });
    return s + '</svg>';
  }

  var GENIS = { q: 34, h: 34, e: 56, r: 30, d: 44, '|': 18 };
  function ritim(belirtecler) {
    var toplam = belirtecler.reduce(function (a, t) { return a + GENIS[t]; }, 0);
    var x = (200 - toplam) / 2 + 12, y = 66, ust = 32;
    var s = SVG0 + '<line class="m-cizgi" x1="8" x2="192" y1="' + (y + 6) + '" y2="' + (y + 6) + '"/>';
    function bas(cx, bos) {
      return '<ellipse class="' + (bos ? 'm-bos' : 'm-nota') + '" cx="' + cx + '" cy="' + y + '" rx="6.6" ry="4.9" transform="rotate(-20 ' + cx + ' ' + y + ')"/>';
    }
    function sap(cx) { return '<line class="m-sap" x1="' + (cx + 6) + '" x2="' + (cx + 6) + '" y1="' + (y - 1) + '" y2="' + ust + '"/>'; }
    belirtecler.forEach(function (t) {
      if (t === 'q') s += bas(x, false) + sap(x);
      else if (t === 'h') s += bas(x, true) + sap(x);
      else if (t === 'd') s += bas(x, false) + sap(x) + '<circle class="m-nota" cx="' + (x + 14) + '" cy="' + (y - 2) + '" r="2.4"/>';
      else if (t === 'e') {
        s += bas(x, false) + sap(x) + bas(x + 24, false) + sap(x + 24) +
          '<line class="m-sap" style="stroke-width:4.6" x1="' + (x + 6) + '" x2="' + (x + 30) + '" y1="' + ust + '" y2="' + ust + '"/>';
      } else if (t === 'r') {
        s += '<path class="m-sap" d="M' + (x - 3) + ' ' + (y - 24) + ' l7 8 -7 8 7 8"/>';
      } else if (t === '|') {
        s += '<line class="m-cizgi" style="stroke-width:2" x1="' + (x + 6) + '" x2="' + (x + 6) + '" y1="' + (y - 28) + '" y2="' + (y + 6) + '"/>';
      }
      x += GENIS[t];
    });
    return s + '</svg>';
  }

  function halka() {
    return SVG0 + '<circle class="m-halka" cx="100" cy="50" r="30"/>' +
      '<circle class="m-yay" cx="100" cy="50" r="30" stroke-dasharray="132 189" transform="rotate(-90 100 50)"/>' +
      '<path class="m-sap" d="M88 51l9 9 17-19"/></svg>';
  }
  function cubuk() {
    var h = [22, 34, 28, 48, 60], s = SVG0, i;
    for (i = 0; i < h.length; i++) s += '<rect class="' + (i === 3 ? 'm-nota' : 'm-zemin') + '" x="' + (46 + i * 22) + '" y="' + (86 - h[i]) + '" width="14" height="' + h[i] + '" rx="4"/>';
    return s + '</svg>';
  }
  function cizgi() {
    var w = [110, 60, 85], s = SVG0, i;
    for (i = 0; i < 3; i++) {
      s += '<rect class="m-zemin" x="30" y="' + (26 + i * 22) + '" width="140" height="9" rx="4.5"/>' +
        '<rect class="m-nota" x="30" y="' + (26 + i * 22) + '" width="' + w[i] + '" height="9" rx="4.5"/>';
    }
    return s + '</svg>';
  }

  M.mini = function (spec) {
    switch (spec.t) {
      case 'p': return porte(spec.n);
      case 'r': return ritim(spec.n);
      case 'ring': return halka();
      case 'bars': return cubuk();
      default: return cizgi();
    }
  };

  var OK = '<svg class="fc-ok" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  M.kart = function (m, kok, secenek) {
    secenek = secenek || {};
    var no = (m.no < 10 ? '0' : '') + m.no;
    return '<a class="fc k-' + m.kat + (secenek.yigin ? ' fc--yigin' : '') + '" href="' + kok + 'moduller/' + m.kat + '/' + m.id + '.html" draggable="false" aria-label="' + m.ad + ': modüle git">' +
      '<span class="fc-ust"><span class="fc-no">' + no + '</span><span class="fc-seviye">' + m.seviye + '</span></span>' +
      '<span class="fc-mini">' + M.mini(m.mini) + '</span>' +
      '<span class="fc-ad">' + m.ad + '</span>' +
      '<span class="fc-modlar">' + (m.kat === 'sinav' ? '<i>Çöz</i><i>Puanla</i><i>İncele</i>' : '<i>Keşfet</i><i>Öğren</i><i>Test</i>') + '</span>' + OK + '</a>';
  };
})(window.MHA);
