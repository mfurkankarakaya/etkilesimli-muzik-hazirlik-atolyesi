/* Porte sembolleri: hepsi SVG yolu (path) — yazı tipine bağlı değildir.
   Anahtarlar birim koordinatlıdır (1 birim = bir çizgi aralığı; 24 ile ölçeklenir).
   Değiştirme işaretleri doğrudan mantıksal piksel cinsindendir (nota kafasının solunda çizilir). */
(function (M) {
  'use strict';
  var SOL = '<path d="M.12 .38C-.48 .36-.5-.42.1-.48C.85-.52 1.02.82.12.98C-.95 1.12-1.25-.45-.25-1.25C.55-1.9.85-2.75.52-3.55C.3-4.15-.3-3.95-.28-3.15C-.24-2.1.3 1.3.36 2.05C.42 2.75-.38 2.95-.55 2.35" fill="none" stroke="currentColor" stroke-width=".17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-.36" cy="2.3" r=".27" fill="currentColor"/>';
  var FA = '<path d="M-.5 .02C-.62-.9.4-1.2.9-.68C1.38-.18 1.12.98.32 1.72C-.08 2.12-.58 2.42-.98 2.6" fill="none" stroke="currentColor" stroke-width=".21" stroke-linecap="round"/><circle cx="-.4" cy=".02" r=".3" fill="currentColor"/><circle cx="1.48" cy="-.5" r=".15" fill="currentColor"/><circle cx="1.48" cy=".5" r=".15" fill="currentColor"/>';
  var DO = '<rect x="-1.08" y="-2" width=".42" height="4" fill="currentColor"/><rect x="-.48" y="-2" width=".13" height="4" fill="currentColor"/><path d="M-.3-.04L.02-.6C.1-1.35.38-1.96.86-1.96C1.46-1.96 1.52-1 1.06-.94C.72-.9.6-1.32.86-1.44M-.3.04L.02.6C.1 1.35.38 1.96.86 1.96C1.46 1.96 1.52 1 1.06.94C.72.9.6 1.32.86 1.44" fill="none" stroke="currentColor" stroke-width=".2" stroke-linecap="round" stroke-linejoin="round"/>';

  M.Glifler = {
    /* x: anahtarın yatay merkezi (mantıksal birim) */
    anahtar: {
      sol:   { g: SOL, x: 72 },
      fa:    { g: FA,  x: 64 },
      alto:  { g: DO,  x: 68 },
      tenor: { g: DO,  x: 68 }
    },
    diyez: '<g fill="none" stroke="currentColor"><path d="M-4.6 -19V25M4.6 -25V19" stroke-width="2.4" stroke-linecap="round"/><path d="M-10.5 -5.5L10.5 -11.5M-10.5 11.5L10.5 5.5" stroke-width="5"/></g>',
    bemol: '<g fill="none" stroke="currentColor"><path d="M-3 -31V12" stroke-width="2.6" stroke-linecap="round"/><path d="M-3 12C3 8 12 3 12 -5C12 -12 4 -11 -3 -3" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>',
    bekar: '<g fill="none" stroke="currentColor"><path d="M-5 -24V8M5 -8V24" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 -2L5 -6M-5 8L5 4" stroke-width="4.6"/></g>',

    /* ---- Süre simgeleri (ritim-porte.js) ---- mantıksal piksel; suslar orta çizgiye (y = 0) göre, bayrak sapın ucuna (0,0) göre */
    sus: {
      1: '<rect x="-14" y="0" width="28" height="11.5" fill="currentColor"/>',
      2: '<rect x="-14" y="-11.5" width="28" height="11.5" fill="currentColor"/>',
      4: '<path d="M-6 -34L9 -16C-1 -7 -1 -3 10 11C-1 5 -13 9 -1 27C-9 23 -14 15 -9 8C-6 4 -1 4 3 6L-9 -9C1 -17 0 -24 -6 -34Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      8: '<circle cx="-6" cy="-10" r="5" fill="currentColor"/><path d="M-7 -7C-2 -2 7 -5 11 -14L1 25" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
      16: '<circle cx="-4" cy="-10" r="5" fill="currentColor"/><path d="M-5 -7C0 -2 9 -5 13 -14L-3 46" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="-10" cy="14" r="5" fill="currentColor"/><path d="M-11 17C-6 22 2 19 6 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'
    },
    bayrak: '<path d="M0 0C2 15 21 20 14 46C15 32 8 25 0 22Z" fill="currentColor"/>',
    rakam: {
      0: 'M0 -21C-16 -21 -16 21 0 21C16 21 16 -21 0 -21Z', 1: 'M-8 -12L2 -21V21', 2: 'M-11 -11C-10 -25 12 -25 11 -9C10 2 -8 7 -12 20H12',
      3: 'M-10 -17C-3 -25 11 -22 10 -11C9 -3 0 -2 -3 -2C2 -2 12 0 11 10C10 23 -6 24 -11 15', 4: 'M6 21V-21L-12 9H13',
      5: 'M10 -20H-8L-9 -3C-2 -9 12 -6 11 8C10 23 -6 24 -11 15', 6: 'M9 -18C-2 -25 -11 -12 -11 4C-11 26 11 26 11 8C11 -7 -8 -7 -11 5',
      7: 'M-11 -20H11C2 -6 -3 6 -3 21', 8: 'M0 -1C-13 -5 -12 -21 0 -21C12 -21 13 -5 0 -1C-15 3 -14 21 0 21C14 21 15 3 0 -1Z',
      9: 'M-9 18C2 25 11 12 11 -4C11 -26 -11 -26 -11 -8C-11 7 8 7 11 -5'
    }
  };
})(window.MHA);
