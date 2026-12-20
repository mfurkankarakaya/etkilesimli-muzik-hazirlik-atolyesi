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
    bekar: '<g fill="none" stroke="currentColor"><path d="M-5 -24V8M5 -8V24" stroke-width="2.4" stroke-linecap="round"/><path d="M-5 -2L5 -6M-5 8L5 4" stroke-width="4.6"/></g>'
  };
})(window.MHA);
