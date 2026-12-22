/* Soru alanı: modül testlerinin ve Sınav Simülasyonu’nun ortak soru araçları. M.SoruAlani, M.Soru (soru kayıtları)
   Bir soru türü şöyle kaydedilir:  M.Soru['modul-id'] = { uret(seviye, onceki, ayar) → q, goster(q, a) }
   q.alt: alt beceri adı (istatistik). goster, a.sonuc({ puan: 0–1, metin }) çağırarak soruyu bitirir.
   a.sinav true ise doğru cevap gösterilmez (sınav sonunda topluca görülür). */
(function (M) {
  'use strict';
  var Z = M.Zaman, R = M.Ritim, C = M.RENK;
  M.Soru = M.Soru || {};

  M.SoruAlani = {
    /* o: { tahta, sag, gb(metin, tur), sonuc(s), sinav, ayar, seviye, hak (dinleme hakkı; 0 = sınırsız) } */
    kur: function (o) {
      var canli = [], kilit = false, dinlenen = 0, dinleFn = null, dinleDugme = null, tusla = null, onayla = null;
      o.tahta.innerHTML = '<div class="q-porte"></div><div class="tahta-bilgi"><span class="tahta-ipucu"></span><span class="bilgi-dugmeler"></span></div>';
      o.sag.innerHTML = '';
      var porteKap = M.$('.q-porte', o.tahta), cap = M.$('.tahta-ipucu', o.tahta), dugmeler = M.$('.bilgi-dugmeler', o.tahta);
      function sigdir() { return window.innerHeight < 520 ? Math.round(window.innerHeight * 0.5) : null; }
      function kalanYaz() { if (dinleDugme && o.hak) { var k = Math.max(0, o.hak - dinlenen); dinleDugme.textContent = k ? '▶ Dinle (' + k + ' hak)' : 'Dinleme hakkı bitti'; dinleDugme.disabled = !k && !kilit; } }

      var a = {
        sinav: !!o.sinav, ayar: o.ayar || {}, seviye: o.seviye || 0, sag: o.sag, tahta: o.tahta, porteKap: porteKap,
        get kilit() { return kilit; },
        cap: function (t) { cap.innerHTML = t; },
        gb: function (t, tur) { o.gb(t, tur); },
        canli: function (x) { canli.push(x); return x; },
        porte: function (s) { return a.canli(M.Porte.kur(porteKap, Object.assign({ maksYukseklik: sigdir }, s))); },
        ritim: function (s, kap) { return a.canli(M.RitimPorte.kur(kap || porteKap, Object.assign({ maksYukseklik: s.cizgi === 5 ? sigdir : null }, s))); },
        dugme: function (t, fn, sinif) { var b = document.createElement('button'); b.type = 'button'; b.className = 'dugme-ince ' + (sinif || ''); b.textContent = t; b.addEventListener('click', function () { fn(b); }); dugmeler.appendChild(b); return b; },
        ekle: function (html) { var d = document.createElement('div'); d.className = 'q-blok'; d.innerHTML = html || ''; o.sag.appendChild(d); return d; },
        /* Dinleme: fn sesi başlatır. Hak sayısı burada tutulur; ilk çalma da haktan sayılır. */
        dinle: function (fn, etiket) {
          dinleFn = fn; dinleDugme = a.dugme(etiket || '▶ Tekrar çal', function () { a.tekrar(); }); dinlenen = 1; kalanYaz(); fn();
        },
        tekrar: function () {
          if (!dinleFn) return;
          if (!kilit) { if (o.hak && dinlenen >= o.hak) return; dinlenen++; if (o.tekrarlandi) o.tekrarlandi(); kalanYaz(); }
          dinleFn();
        },
        tus: function (fn) { tusla = fn; }, onay: function (fn) { onayla = fn; },
        sonuc: function (s) {
          if (kilit) return; kilit = true;
          if (dinleDugme && !a.sinav) { dinleDugme.disabled = false; dinleDugme.textContent = '▶ Doğrusunu dinle'; }
          o.sonuc(s);
        },

        /* Seçenek düğmeleri. ops: [{ ad, alt }]; o2: { kol, sonra(i, ok) → açıklama metni } */
        secenekler: function (ops, dogru, o2) {
          o2 = o2 || {};
          var d = a.ekle('<div class="cevaplar cevaplar--aralik" role="group" aria-label="Seçenekler" style="--kol:' + (o2.kol || Math.min(ops.length, 4)) + '">' + ops.map(function (x, i) {
            return '<button type="button" class="cevap" data-i="' + i + '">' + (x.html || M.kacis(x.ad)) + (x.alt ? '<small>' + M.kacis(x.alt) + '</small>' : '') + '<kbd>' + (i + 1) + '</kbd></button>';
          }).join('') + '</div>');
          var bs = M.$$('.cevap', d);
          function sec(i) {
            if (kilit || !bs[i]) return;
            var ok = i === dogru; M.$('.cevaplar', d).dataset.kilit = '1';
            if (a.sinav) bs[i].classList.add('on'); else { bs[i].classList.add(ok ? 'dogru' : 'yanlis'); if (!ok) bs[dogru].classList.add('dogru'); }
            var m = o2.sonra ? o2.sonra(i, ok) : '';
            a.sonuc({ puan: ok ? 1 : 0, metin: m || (ok ? 'Doğru: ' + ops[dogru].ad + '.' : 'Doğrusu ' + ops[dogru].ad + ' idi; sen ' + ops[i].ad + ' dedin.') });
          }
          bs.forEach(function (b, i) { b.addEventListener('click', function () { sec(i); }); });
          a.tus(function (n) { sec(n - 1); });
          return { sec: sec };
        },
        /* Yazılı ritim seçenekleri: her seçenek küçük bir ritim portesidir */
        ritimSecenekler: function (ritimler, olcu, dogru, o2) {
          o2 = o2 || {};
          var d = a.ekle('<div class="ritim-secenek" role="group" aria-label="Yazılı ritim seçenekleri">' + ritimler.map(function (_, i) {
            return '<div class="rs-kart" data-i="' + i + '" role="button" tabindex="0" aria-label="' + (i + 1) + '. seçenek"><kbd>' + (i + 1) + '</kbd><div class="rs-porte"></div></div>'; }).join('') + '</div>');
          var ks = M.$$('.rs-kart', d);
          ks.forEach(function (k, i) { a.ritim({ olculer: ritimler[i], olcu: olcu, minLS: 13, maxLS: 14, aciklama: 'Seçenek ' + (i + 1) + ': ' + ritimler[i].map(R.yaz).join(' | ') }, M.$('.rs-porte', k)); });
          function sec(i) {
            if (kilit || !ks[i]) return;
            var ok = i === dogru; d.firstChild.dataset.kilit = '1';
            if (a.sinav) ks[i].classList.add('on'); else { ks[i].classList.add(ok ? 'dogru' : 'yanlis'); if (!ok) ks[dogru].classList.add('dogru'); }
            a.sonuc({ puan: ok ? 1 : 0, metin: (o2.sonra ? o2.sonra(i, ok) : '') || (ok ? 'Doğru: duyduğun ritim buydu.' : 'Doğru ritim yeşil çerçeveli seçenek. İkisini karşılaştır, tekrar dinle.') });
          }
          ks.forEach(function (k, i) { k.addEventListener('click', function () { sec(i); }); k.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); sec(i); } }); });
          a.tus(function (n) { sec(n - 1); });
        },
        /* Klavyede ses bulma: çalınan 1–4 sesi tuşlara basarak (duyarak) bulur. midiler: pesten tize.
           o2: { verilen: [midi] (işaretli ipucu), sinifla: true → oktav farkı kabul, sonra(secilen) } */
        tuslar: function (midiler, o2) {
          o2 = o2 || {};
          var adet = midiler.length, secili = [], d = a.ekle('<div class="ezgi-kontrol"><div class="ezgi-yuvalar"></div></div><div class="q-klavye"></div>' +
            '<div class="ezgi-eylem"><button type="button" class="dugme-ince" data-is="cal">▶ Seçtiklerin</button><button type="button" class="dugme-ince" data-is="sil">✕ Temizle</button><button type="button" class="dugme dugme--kat" data-is="onay" disabled>Cevabı onayla</button></div>');
          var kl = a.canli(M.Klavye.kur(M.$('.q-klavye', d), { oktav: Math.floor(midiler[0] / 12) - 1, oktavDugme: true, tikla: bas })), yuva = M.$('.ezgi-yuvalar', d);
          function ciz() {
            kl.temizle(); (o2.verilen || []).forEach(function (m) { kl.isaretle(m, 'ref'); });
            secili.forEach(function (m) { kl.isaretle(m, 'cal'); });
            var h = ''; for (var i = 0; i < adet; i++) h += '<span class="ezgi-yuva' + (secili[i] != null ? ' dolu' : '') + '">' + (i + 1) + '</span>';
            yuva.innerHTML = h; M.$('[data-is="onay"]', d).disabled = kilit || secili.length !== adet;
            M.$('[data-is="cal"]', d).disabled = M.$('[data-is="sil"]', d).disabled = kilit || !secili.length;
          }
          function bas(m) {
            M.Enstruman.cal(m, { sure: 0.9, gibi: midiler }); if (kilit) return;
            var i = secili.indexOf(m);
            if (i >= 0) secili.splice(i, 1); else { if (adet === 1) secili = []; if (secili.length >= adet) { a.gb(adet + ' ses seçtin. Değiştirmek için bir tuşu yeniden basarak bırak.'); return; } secili.push(m); }
            secili.sort(function (x, y) { return x - y; }); ciz();
          }
          function onay() {
            if (kilit || secili.length !== adet) return;
            var kalan = secili.slice(), dogru = 0;
            midiler.forEach(function (m) { for (var j = 0; j < kalan.length; j++) if (kalan[j] === m || (o2.sinifla && (kalan[j] - m) % 12 === 0)) { kalan.splice(j, 1); dogru++; return; } });
            if (!a.sinav) {
              var tamam = o2.sinifla && dogru === adet, hedef = tamam ? secili : midiler;      /* oktav farkıyla bulunan tek ses de yeşil görünür */
              kl.temizle(); hedef.forEach(function (m) { kl.isaretle(m, 'dogru'); });
              secili.forEach(function (m) { if (hedef.indexOf(m) < 0) kl.isaretle(m, 'yanlis'); });
              kl.gorunur(hedef[0]);
            }
            var ek = o2.sonra ? o2.sonra(secili.slice(), dogru) : '';
            a.sonuc({ puan: dogru / adet, metin: ek || (dogru === adet ? 'Doğru! ' : dogru + ' / ' + adet + ' ses doğru.') });
            M.$$('button[data-is]', d).forEach(function (b) { b.disabled = true; });
          }
          d.addEventListener('click', function (e) { var b = e.target.closest('[data-is]'); if (!b || b.disabled) return;
            if (b.dataset.is === 'sil') { secili = []; ciz(); } else if (b.dataset.is === 'cal') M.Enstruman.cal(secili, { es: true, sure: 1.6, gibi: midiler }); else onay(); });
          a.onay(onay); ciz(); return kl;
        },
        /* Vurarak tekrar: ritim çalınır, öğrenci aynı ritmi vurur; zamanlama puanlanır.
           q2: { r, olcu, bpm }; o2: { gorunur: porte baştan görünür, tini, sonra(s) → ek metin } */
        vurus: function (q2, o2) {
          o2 = o2 || {};
          var ol = R.OLCU[q2.olcu], sn = 60 / q2.bpm / R.TIK, bek = R.baslangiclar(q2.r).map(function (x) { return x.t * sn; }), vur = [], bekle = null, birim = ol.grup[0] * sn;
          var porte = null, d = a.ekle('<div class="q-vurus"></div><div class="q-serit"></div><div class="ezgi-eylem"><button type="button" class="dugme-ince" data-is="bastan">↺ Vuruşlarımı sil</button><button type="button" class="dugme dugme--kat" data-is="bitti" disabled>Bitirdim</button></div>');
          if (o2.gorunur) porte = a.ritim({ olculer: q2.r, olcu: q2.olcu, sayim: true, gruplar: ol.tur === 'aksak' });
          else porteKap.innerHTML = '<div class="q-gizli"><b>' + ol.ad + '</b><span>' + q2.r.length + ' ölçü · ' + (ol.tur === 'basit' ? '♩ = ' + q2.bpm : ol.kisa + ' gruplu') + '</span><small>Ritim, cevabından sonra burada görünür.</small></div>';
          var alan = a.canli(M.VurusAlani.kur(M.$('.q-vurus', d), { etiket: 'Dinle…', alt: 'Önce ritmi dinle', vur: function (t) {
            vur.push(t); M.$('[data-is="bitti"]', d).disabled = false; alan.yaz(String(vur.length), 'vuruş');
            clearTimeout(bekle); bekle = setTimeout(bitir, Math.max(1600, (vur.length >= bek.length ? 2.2 : 4.5) * birim * 1000));
          } }));
          a.canli({ yokEt: function () { clearTimeout(bekle); } });
          function hazir() { if (kilit) return; alan.ac(true); alan.yaz('Sıra sende', 'Boşluk tuşu, fare ya da parmak: ilk vuruşunla başlar'); }
          function bastan() { vur = []; clearTimeout(bekle); M.$('[data-is="bitti"]', d).disabled = true; }
          function cal() {
            if (!kilit) { bastan(); alan.ac(false); alan.yaz('Dinle…', 'Ön sayım, sonra ritim'); }
            Z.ritimCal(q2.r, { olcu: q2.olcu, bpm: q2.bpm, tini: o2.tini || 'tahta', sayim: ol.tik * sn < 1.2 ? 2 : 1, porte: porte, renk: a._renk, bitti: hazir });
          }
          function bitir() {
            clearTimeout(bekle); if (kilit || !vur.length) return;
            var s = R.puanla(bek, vur, { birim: birim }); alan.ac(false); alan.yaz('%' + Math.round(s.puan * 100), 'zamanlama doğruluğu');
            if (a.sinav) alan.yaz('Kaydedildi', 'Cevabın alındı');
            M.$$('[data-is]', d).forEach(function (b) { b.disabled = true; });
            if (!a.sinav) {
              var ilk = R.baslangiclar(q2.r).map(function (x) { return x.k; });
              a._renk = function (k) { var i = ilk.indexOf(k); return i < 0 ? null : s.durum[i] === 'tam' ? C.yesil : s.durum[i] === 'yakin' ? C.turuncu : C.kirmizi; };
              if (porte) porte.guncelle({ renk: a._renk }); else { porteKap.innerHTML = ''; porte = a.ritim({ olculer: q2.r, olcu: q2.olcu, sayim: true, gruplar: ol.tur === 'aksak', renk: a._renk }); }
              M.$('.q-serit', d).innerHTML = M.VurusSerit(bek, s);
            }
            var tam = s.durum.filter(function (x) { return x !== 'kacti'; }).length, hiz = s.oran > 1.06 ? ' Tempon biraz ağırdı.' : s.oran < 0.94 ? ' Tempon biraz hızlıydı.' : '';
            a.sonuc({ puan: s.puan, metin: (s.puan >= 0.8 ? 'Güzel! ' : '') + tam + ' / ' + bek.length + ' vuruş yerinde' + (s.fazla ? ', ' + s.fazla + ' fazla vuruş' : '') + '.' + hiz + (o2.sonra ? ' ' + o2.sonra(s) : '') });
          }
          M.$('[data-is="bastan"]', d).addEventListener('click', function () { bastan(); hazir(); });
          M.$('[data-is="bitti"]', d).addEventListener('click', bitir); a.onay(bitir);
          alan.ac(false); a.dinle(cal, '▶ Ritmi tekrar çal');
        },
        klavyeOlayi: function (e) {
          if (e.key >= '1' && e.key <= '9' && !kilit && tusla) { e.preventDefault(); tusla(+e.key); return true; }
          if (e.key === 'Enter' && !kilit && onayla && !/^(BUTTON|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); onayla(); return true; }
          if ((e.key === 'r' || e.key === 'R') && dinleFn) { e.preventDefault(); a.tekrar(); return true; }
          return false;
        },
        yokEt: function () { canli.forEach(function (x) { if (x && x.yokEt) x.yokEt(); }); canli = []; M.Ses.durdur(); }
      };
      return a;
    }
  };
})(window.MHA);
