/* Ritimli porte (SVG): porte.js’in süre katmanı. Aynı çizgi aralığı kuralı (15–19 px, yalnız genişliğe bağlı), aynı glifler ve renkler.
   Ölçüler satırlara bölünür; dar ekranda nota küçülmez, ölçü alt satıra iner. M.RitimPorte.kur(kap, secenek)

   Seçenekler:
     olculer    [[olay…], …] (M.Ritim olayları)            olcu     ölçü kimliği ('4/4', '7/8t' …)
     cizgi      1 (ritim çizgisi, varsayılan) | 5 (porte)   anahtar, donanim   yalnızca cizgi: 5
     perde      [{ pos, acc, bekar } | null, …] olay sırasına göre (cizgi: 5); null → perdesi henüz yazılmamış (soluk, orta çizgide)
     renk(k, e) → renk     etiket(k, e) → metin (nota altında)     sayim: true → vuruş numaraları     gruplar: true → 2/3 köşeli ayraçlar
     olcuNo: true          ölçü sayısı (4/4 …) çizilsin mi: olcuSayisi (varsayılan true)
     ayraclar   { k: renk }  k. olaydan önce çizilen özel ölçü çizgisi       cizgisiz: true → kendi ölçü çizgilerini çizmez
     kirissiz   true → sekizlikler tek tek bayraklı (gruplama ipucu vermemek için)
     bitis      true (varsayılan) kalın bitiş çizgisi
     tikla({ k, pos, on })  en yakın olay; pos: porte konumu (cizgi: 5); on: olayın solunda mı
     hayalet    true → fare altındaki olayın sütununda yarı saydam nota (cizgi: 5) */
(function (M) {
  'use strict';
  var LS = 24, H = 12, MUR = '#2B2F45', FONT = 'system-ui,Segoe UI,Roboto,Noto Sans,DejaVu Sans,sans-serif';
  var EN = { 6: 40, 12: 47, 18: 56, 24: 60, 36: 72, 48: 84, 72: 98, 96: 112, 144: 124 };

  function dogru(x1, x2, y, k, r) { return '<line x1="' + x1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y1="' + y + '" y2="' + y + '" stroke="' + (r || MUR) + '" stroke-width="' + k + '"/>'; }
  function dikey(x, y1, y2, k, r) { return '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + y1 + '" y2="' + y2 + '" stroke="' + (r || MUR) + '" stroke-width="' + k + '" stroke-linecap="round"/>'; }
  function yazi(x, y, m, r, b) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" text-anchor="middle" font-size="' + (b || 20) + '" font-weight="600" fill="' + (r || '#55586B') + '" font-family="' + FONT + '">' + M.kacis(m) + '</text>'; }
  function sayi(n, x, y, r) {
    var s = String(n), w = 27;
    return s.split('').map(function (c, i) {
      return '<path d="' + M.Glifler.rakam[c] + '" transform="translate(' + (x + (i - (s.length - 1) / 2) * w) + ' ' + y + ')" fill="none" stroke="' + (r || MUR) + '" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/>';
    }).join('');
  }

  M.RitimPorte = {
    kur: function (kap, ilk) {
      var R = M.Ritim;
      var sec = Object.assign({ olculer: [], olcu: '4/4', cizgi: 1, anahtar: 'sol', donanim: null, perde: null, renk: null, etiket: null, sayim: false, gruplar: false,
        olcuSayisi: true, ayraclar: null, cizgisiz: false, kirissiz: false, bitis: true, tikla: null, hayalet: false, maksYukseklik: null, minLS: 15, maxLS: 19, aciklama: 'Ritim' }, ilk || {});
      var son = null, sonGen = 0;
      kap.classList.add('porte', 'porte--ritim');

      function ciz() {
        var cw = kap.clientWidth; if (cw < 40) return;
        sonGen = cw;
        var bes = sec.cizgi === 5, ol = R.OLCU[sec.olcu], G = M.Glifler;
        var ls = M.clamp(cw / 20, sec.minLS, sec.maxLS), altPay = (sec.etiket ? 30 : 0) + (sec.sayim ? 28 : 0) + (sec.gruplar ? 34 : 0);
        var perde = sec.perde || [], mn = 0, mx = 8;
        if (bes) { mn = M.Porte.STANDART_ARALIK[0] + 1; mx = M.Porte.STANDART_ARALIK[1] - 1; perde.forEach(function (p) { if (p) { mn = Math.min(mn, p.pos); mx = Math.max(mx, p.pos); } }); }
        var ust = bes ? (mx + 2) * H : 108, Hl = bes ? (mx - mn + 5) * H + altPay : 108 + 56 + altPay;
        var mh = typeof sec.maksYukseklik === 'function' ? sec.maksYukseklik() : sec.maksYukseklik;
        if (mh) ls = Math.max(11, Math.min(ls, mh / (Hl / LS)));
        var olcek = ls / LS, W = cw / olcek;
        var Y = bes ? function (pos) { return ust - pos * H; } : function () { return ust; };
        var orta = bes ? Y(4) : ust, tabanY = bes ? (mx - mn + 5) * H : 108 + 50;

        /* ölçü genişlikleri */
        var k = 0, bars = sec.olculer.map(function (o, i) {
          var ev = o.map(function (e) {
            var p = perde[k], w = EN[R.tik(e)] || 60;
            if (bes && p && (p.acc || p.bekar)) w += 24;
            return { e: e, k: k++, w: w, tk: R.tik(e) };
          });
          return { i: i, ev: ev, w: 26 + ev.reduce(function (t, x) { return t + x.w; }, 0) + (ev.length ? 0 : 80) };
        });
        var don = bes && sec.donanim && sec.donanim.adet ? sec.donanim : null;
        var bas0 = bes ? 112 + (don ? don.adet * 19 + 12 : 0) : 30, sayiW = sec.olcuSayisi ? (ol.ust > 9 ? 70 : 52) : 0, SAG = 20;
        /* Ölçü çizgisi olmayan uzun dizi: dar ekranda vuruş başlarından alt satıra bölünür (bölünme yeri ölçü çizgisini ele vermez) */
        if (sec.cizgisiz) {
          var ybos = W - SAG - bas0 - sayiW - 26, parca = [], c0 = null, tt0 = 0;
          bars.forEach(function (b) { b.ev.forEach(function (v) { v.vb = tt0 % 24 === 0; v.tt = tt0; tt0 += v.tk; }); });
          var hepsi = [].concat.apply([], bars.map(function (b) { return b.ev; }));
          if (hepsi.reduce(function (t, v) { return t + v.w; }, 0) * 0.8 > ybos) {
            c0 = { i: 0, ev: [], w: 26, t0: 0 };
            hepsi.forEach(function (v) {
              if (c0.w + v.w > ybos && c0.ev.length) {
                var kes = c0.ev.length; if (!v.vb) { kes = -1; c0.ev.forEach(function (q, j) { if (j && q.vb) kes = j; }); }
                if (kes > 0) { var kal = c0.ev.splice(kes); parca.push(c0); c0 = { i: parca.length, ev: kal, w: 26 + kal.reduce(function (t, q) { return t + q.w; }, 0), t0: kal.length ? kal[0].tt : v.tt }; }
              }
              c0.ev.push(v); c0.w += v.w;
            });
            parca.push(c0); parca.forEach(function (q) { q.w = 26 + q.ev.reduce(function (t, v) { return t + v.w; }, 0); }); bars = parca;
          }
        }
        var satirlar = [], s = null;
        bars.forEach(function (b) {
          var ilkS = !satirlar.length, x0 = bas0 + ((s ? satirlar.length === 1 : ilkS) ? sayiW : 0), yer = W - SAG - x0;
          if (!s || s.w + b.w > yer) { s = { bars: [], w: 0, x0: bas0 + (satirlar.length ? 0 : sayiW) }; satirlar.push(s); }
          s.bars.push(b); s.w += b.w;
        });
        if (!satirlar.length) satirlar.push({ bars: [], w: 0, x0: bas0 + sayiW });
        var ofs = 0, gl = bes ? G.anahtar[sec.anahtar] : null, ak = bes ? M.Perde.ANAHTAR[sec.anahtar] : null, harita = [];

        function kafa(x, y, b, col) {
          var bos = b <= 2;
          return b === 1
            ? '<ellipse cx="' + x + '" cy="' + y + '" rx="17" ry="10.5" fill="#FFFEFA" stroke="' + col + '" stroke-width="4.6"/>'
            : '<ellipse cx="' + x + '" cy="' + y + '" rx="14.5" ry="10.5" transform="rotate(-22 ' + x + ' ' + y + ')" fill="' + (bos ? '#FFFEFA' : col) + '" stroke="' + col + '" stroke-width="' + (bos ? 3.8 : 0) + '"/>';
        }
        function ek(x, pos) {
          var h = '', p;
          for (p = -2; p >= pos; p -= 2) h += dogru(x - 25, x + 25, Y(p), 2.6);
          for (p = 10; p <= pos; p += 2) h += dogru(x - 25, x + 25, Y(p), 2.6);
          return h;
        }

        kap.innerHTML = satirlar.map(function (st, si) {
          var sonSatir = si === satirlar.length - 1, yer = W - SAG - st.x0, kat = st.w ? M.clamp(yer / st.w, 0.5, sonSatir ? (satirlar.length === 1 ? 1.7 : 1.45) : 1.8) : 1;
          var XE = st.w && sonSatir ? Math.min(W - SAG, st.x0 + st.w * kat) : W - SAG;
          ofs = satirlar.length === 1 ? Math.max(0, (W - SAG - XE) / 2) : 0;      /* tek satırlık kısa ritim ortalanır */
          if (!st.w) XE = W - SAG;
          var h = '<svg class="porte-svg" role="img" aria-label="' + M.kacis(sec.aciklama) + '" viewBox="' + (-ofs).toFixed(1) + ' 0 ' + W.toFixed(1) + ' ' + Hl.toFixed(1) + '" width="' + cw + '" height="' + (Hl * olcek).toFixed(1) + '" data-satir="' + si + '">';
          if (bes) { for (var c = 0; c < 5; c++) h += dogru(16, XE, Y(c * 2), 2.4); h += dikey(16, Y(8), Y(0), 3); }
          else h += dogru(16, XE, ust, 2.6);
          var yb1 = bes ? Y(8) : ust - 24, yb2 = bes ? Y(0) : ust + 24;
          if (bes) {
            h += '<g transform="translate(' + gl.x + ' ' + Y(ak.ref) + ') scale(24)" color="' + MUR + '">' + gl.g + '</g>';
            if (don) for (var di = 0; di < don.adet; di++) h += '<g transform="translate(' + (110 + di * 19) + ' ' + Y(M.Porte.donanimPos(sec.anahtar, don.tur, di)) + ')" color="' + MUR + '">' + (don.tur > 0 ? G.diyez : G.bemol) + '</g>';
          }
          if (si === 0 && sec.olcuSayisi) { var sx = bas0 + sayiW / 2 - 8; h += sayi(ol.ust, sx, bes ? Y(6) : ust - 28) + sayi(ol.alt, sx, bes ? Y(2) : ust + 28); }

          var x = st.x0, kon = [];
          st.bars.forEach(function (b, bi) {
            var bx = x, bw = b.w * kat, cx = x + 18 * Math.min(1, kat), t = 0, pay = (bw - 26 * Math.min(1, kat)) / Math.max(1, b.ev.reduce(function (q, v) { return q + v.w; }, 0));
            b.ev.forEach(function (v) {
              var p = perde[v.k], akS = bes && p && (p.acc || p.bekar) ? 24 : 0;
              v.x = cx + (akS + 17) * Math.min(1, pay * 1.1); v.x0 = cx; v.x1 = cx + v.w * pay; v.t = t; t += v.tk; cx = v.x1; v.bar = b.i;
              kon.push(v);
            });
            if (b.ev.length === 1 && b.ev[0].e.s && b.ev[0].e.b === 1) b.ev[0].x = bx + bw / 2;     /* tam ölçü susu ortada durur */
            x += bw;
            /* özel ayraçlar */
            b.ev.forEach(function (v) { var ry = sec.ayraclar && sec.ayraclar[v.k]; if (ry && v.k) h += dikey(v.x0 + 1, yb1 - 6, yb2 + 6, 4, ry); });
            var sonBar = sonSatir && bi === st.bars.length - 1;
            if (!sec.cizgisiz && !(sonBar && sec.bitis)) h += dikey(sonBar ? XE - 1 : x, yb1, yb2, 2.6);
            if (sonBar && sec.bitis) { h += dikey(XE - 11, yb1, yb2, 2.4) + dogru(XE - 5, XE, (yb1 + yb2) / 2, yb2 - yb1 + 2.6); }

            var kiris = sec.kirissiz ? [] : R.kirisler(b.ev.map(function (v) { return v.e; }), ol, b.t0), grupta = {};
            kiris.forEach(function (g, gi) { g.forEach(function (j) { grupta[j] = gi; }); });
            function col(v) { return (sec.renk && sec.renk(v.k, v.e)) || (bes && !v.e.s && !perde[v.k] ? '#A9A5BD' : MUR); }
            function pz(v) { return bes ? (perde[v.k] ? perde[v.k].pos : 4) : 4; }
            b.ev.forEach(function (v, j) {
              var e = v.e, r = col(v), y = Y(pz(v));
              if (e.s) {
                h += '<g transform="translate(' + (v.x + 2).toFixed(1) + ' ' + (e.b === 1 && bes ? Y(6) : orta) + ')" color="' + r + '">' + G.sus[e.b] + '</g>';
                if (e.n) h += '<circle cx="' + (v.x + 24) + '" cy="' + (orta - 11) + '" r="4.4" fill="' + r + '"/>';
              } else {
                v.y = y; v.yuk = bes ? pz(v) < 4 : true;
                if (bes) h += ek(v.x, pz(v));
                var p = perde[v.k];
                if (bes && p && (p.acc || p.bekar)) h += '<g transform="translate(' + (v.x - 34) + ' ' + y + ')" color="' + r + '">' + (p.acc > 0 ? G.diyez : p.acc < 0 ? G.bemol : G.bekar) + '</g>';
                h += kafa(+v.x.toFixed(1), y, e.b, r);
                if (e.n) h += '<circle cx="' + (v.x + 26).toFixed(1) + '" cy="' + (bes ? (pz(v) % 2 === 0 ? y - 12 : y) : y - 11) + '" r="4.4" fill="' + r + '"/>';
                if (e.b >= 2 && grupta[j] == null) {
                  var sxx = v.yuk ? v.x + 13 : v.x - 13, sy = v.yuk ? y - 76 : y + 76;
                  if (bes && Math.abs(pz(v) - 4) > 7) sy = orta;
                  h += dikey(sxx, y + (v.yuk ? -3 : 3), sy, 3, r);
                  for (var f = 0; f < (e.b === 8 ? 1 : e.b === 16 ? 2 : 0); f++) h += '<g transform="translate(' + sxx.toFixed(1) + ' ' + (sy + (v.yuk ? 1 : -1) * f * 17) + ')' + (v.yuk ? '' : ' scale(1 -1)') + '" color="' + r + '">' + G.bayrak + '</g>';
                }
              }
              if (sec.etiket) { var et = sec.etiket(v.k, e); if (et) h += yazi(v.x, tabanY + 20, et, r === MUR ? '#55586B' : r, String(et).length > 4 ? 16 : 19); }
            });
            /* kirişler */
            kiris.forEach(function (g) {
              var vs = g.map(function (j) { return b.ev[j]; }), ps = vs.map(pz), uz = ps[0]; ps.forEach(function (q) { if (Math.abs(q - 4) > Math.abs(uz - 4)) uz = q; });
              var yuk = bes ? uz < 4 : true, yon = yuk ? -1 : 1, dx = yuk ? 13 : -13, a = vs[0], z = vs[vs.length - 1];
              var eg = bes ? M.clamp((z.y - a.y) * 0.4, -16, 16) : 0, X = function (v) { return v.x + dx; };
              var egim = eg / ((X(z) - X(a)) || 1), taban = null;
              vs.forEach(function (v) { var u = v.y + yon * 70 - egim * (X(v) - X(a)); taban = taban == null ? u : yuk ? Math.min(taban, u) : Math.max(taban, u); });
              var by = function (xx) { return taban + egim * (xx - X(a)); };
              function kr(xa, xb, kat2, r) { var o = -yon * kat2 * 15, k1 = 8.6 * -yon; return '<path d="M' + xa.toFixed(1) + ' ' + (by(xa) + o).toFixed(1) + 'L' + xb.toFixed(1) + ' ' + (by(xb) + o).toFixed(1) + 'v' + k1 + 'L' + xa.toFixed(1) + ' ' + (by(xa) + o + k1).toFixed(1) + 'Z" fill="' + r + '"/>'; }
              vs.forEach(function (v) { h += dikey(X(v), v.y + yon * 3, by(X(v)) + -yon * 1.5, 3, col(v)); });
              var kr0 = vs.every(function (v) { return col(v) === col(a); }) ? col(a) : MUR;
              h += kr(X(a) - 1.5, X(z) + 1.5, 0, kr0);
              vs.forEach(function (v, i) {
                if (v.e.b !== 16) return;
                var n = vs[i + 1], o = vs[i - 1];
                if (n && n.e.b === 16) h += kr(X(v) - 1.5, X(n) + 1.5, 1, kr0);
                else if (!(o && o.e.b === 16)) h += o ? kr(X(v) - 15, X(v) + 1.5, 1, kr0) : kr(X(v) - 1.5, X(v) + 15, 1, kr0);
              });
            });
            /* vuruş numaraları ve gruplar */
            if ((sec.sayim || sec.gruplar) && b.ev.length) {
              var tt = 0, topl = b.ev[b.ev.length - 1].t + b.ev[b.ev.length - 1].tk;
              var xAt = function (tk) { for (var q = b.ev.length - 1; q >= 0; q--) if (b.ev[q].t <= tk) { var v = b.ev[q]; return v.x + (v.x1 - v.x) * (tk - v.t) / v.tk; } return b.ev[0].x; };
              ol.grup.forEach(function (g, gi) {
                if (tt < topl) {
                  var yy = tabanY + (sec.etiket ? 30 : 0);
                  if (sec.sayim) h += yazi(xAt(tt), yy + 20, String(gi + 1), ol.vurgu[gi] === 3 ? '#9A4A0B' : '#8A86A3', ol.vurgu[gi] === 3 ? 22 : 19);
                  if (sec.gruplar) {
                    var yg = yy + (sec.sayim ? 28 : 0), xa = xAt(tt) - 12, xb = tt + g < topl ? xAt(tt + g) - 22 : b.ev[b.ev.length - 1].x + 16;
                    h += '<path d="M' + xa.toFixed(1) + ' ' + yg + 'v9H' + xb.toFixed(1) + 'v-9" fill="none" stroke="' + (g === 36 ? '#D9822B' : '#5B5BD6') + '" stroke-width="3"/>' + yazi((xa + xb) / 2, yg + 27, g === 36 ? '3' : '2', g === 36 ? '#9A4A0B' : '#4343B8', 18);
                  }
                }
                tt += g;
              });
            }
          });
          harita.push(kon);
          /* uzatma bağları: aynı satırda ya da satır sonuna kadar */
          kon.forEach(function (v, i) {
            if (!v.e.bag || v.e.s) return;
            var n = kon[i + 1], y = v.y + (bes && !v.yuk ? -17 : 17), yy = bes && !v.yuk ? -14 : 14, x2 = n ? n.x - 8 : XE - 4;
            h += '<path d="M' + (v.x + 8).toFixed(1) + ' ' + y + 'C' + (v.x + 20).toFixed(1) + ' ' + (y + yy) + ' ' + (x2 - 12).toFixed(1) + ' ' + (y + yy) + ' ' + x2.toFixed(1) + ' ' + y + 'C' + (x2 - 14).toFixed(1) + ' ' + (y + yy * 0.62) + ' ' + (v.x + 22).toFixed(1) + ' ' + (y + yy * 0.62) + ' ' + (v.x + 8).toFixed(1) + ' ' + y + 'Z" fill="' + MUR + '"/>';
          });
          return h + '</svg>';
        }).join('');
        son = { olcek: olcek, harita: harita, ust: ust, mn: mn, mx: mx, bes: bes, Y: Y, ofs: ofs };
        kap.classList.toggle('porte--tikla', !!sec.tikla);
      }

      function bul(e) {
        var svg = e.target.closest ? e.target.closest('svg.porte-svg') : null;
        if (!svg || !son) return null;
        var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / son.olcek - son.ofs, y = (e.clientY - r.top) / son.olcek, kon = son.harita[+svg.dataset.satir] || [], en = null;
        kon.forEach(function (v) { if (!en || Math.abs(v.x - x) < Math.abs(en.x - x)) en = v; });
        if (!en) return null;
        /* en yakın iki olay arası boşluk: k. olaydan önceki aralık */
        var ara = null; kon.forEach(function (v) { if (ara == null || Math.abs(v.x0 - x) < Math.abs(ara.x0 - x)) ara = v; });
        return { k: en.k, pos: son.bes ? M.clamp(Math.round((son.ust - y) / H), son.mn, son.mx) : 4, ara: ara.k, x: en.x, svg: svg };
      }
      kap.addEventListener('click', function (e) { if (!sec.tikla) return; var b = bul(e); if (b) sec.tikla(b, e); });
      kap.addEventListener('pointermove', function (e) {
        M.$$('.porte-imlec', kap).forEach(function (g) { g.remove(); });
        if (e.pointerType !== 'mouse' || !sec.tikla || !sec.hayalet || !son || !son.bes) return;
        var b = bul(e); if (!b) return;
        var x = b.x.toFixed(1), y = son.Y(b.pos), p, h = '';
        for (p = -2; p >= b.pos; p -= 2) h += dogru(b.x - 25, b.x + 25, son.Y(p), 2.6, '#5B5BD6');
        for (p = 10; p <= b.pos; p += 2) h += dogru(b.x - 25, b.x + 25, son.Y(p), 2.6, '#5B5BD6');
        b.svg.insertAdjacentHTML('beforeend', '<g class="porte-imlec" pointer-events="none" opacity=".45">' + h + '<ellipse cx="' + x + '" cy="' + y + '" rx="14.5" ry="10.5" transform="rotate(-22 ' + x + ' ' + y + ')" fill="#5B5BD6"/></g>');
      });
      kap.addEventListener('pointerleave', function () { M.$$('.porte-imlec', kap).forEach(function (g) { g.remove(); }); });
      var ro = ('ResizeObserver' in window) ? new ResizeObserver(function () { if (kap.clientWidth !== sonGen) ciz(); }) : null;
      if (ro) ro.observe(kap); else window.addEventListener('resize', ciz);
      ciz();
      return { guncelle: function (y) { Object.assign(sec, y); ciz(); }, get secenek() { return sec; }, yokEt: function () { if (ro) ro.disconnect(); } };
    },
    /* Düğme ve seçenek kartlarında küçük değer simgesi (tek olay) */
    simge: function (e) {
      var G = M.Glifler, h = '<svg class="deger-simge" viewBox="-30 -66 64 92" aria-hidden="true" focusable="false">';
      if (e.s) h += (e.b <= 2 ? '<line x1="-24" x2="24" y1="-20" y2="-20" stroke="currentColor" stroke-width="2"/>' : '') + '<g transform="translate(0 -20)">' + G.sus[e.b] + '</g>';
      else {
        h += e.b === 1 ? '<ellipse cx="0" cy="6" rx="17" ry="10.5" fill="none" stroke="currentColor" stroke-width="4.6"/>' : '<ellipse cx="0" cy="6" rx="13.5" ry="10" transform="rotate(-22 0 6)" fill="' + (e.b === 2 ? 'none' : 'currentColor') + '" stroke="currentColor" stroke-width="' + (e.b === 2 ? 3.8 : 1) + '"/>';
        if (e.b >= 2) h += '<line x1="12.5" x2="12.5" y1="3" y2="-62" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>';
        for (var f = 0; f < (e.b === 8 ? 1 : e.b === 16 ? 2 : 0); f++) h += '<g transform="translate(12.5 ' + (-62 + f * 17) + ')">' + G.bayrak + '</g>';
      }
      if (e.n) h += '<circle cx="27" cy="' + (e.s ? -30 : 0) + '" r="4.6" fill="currentColor"/>';
      return h + '</svg>';
    }
  };
})(window.MHA);
