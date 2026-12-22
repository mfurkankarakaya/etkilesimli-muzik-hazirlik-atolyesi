/* Sınav profilleri: soru sayıları ve puan ağırlıkları. Kaynaklar resmî kılavuzlardır; kurumlar her yıl değiştirebilir.
   madde: { soru: M.Soru kimliği, ad, adet, puan (soru başına), ayar: { tip, kalip } } — kalip: [ölçü, hücre, ölçü sayısı] */
(function (M) {
  'use strict';
  M.PROFILLER = [
    { id: 'gsl', ad: 'Güzel Sanatlar Lisesi', kisa: 'GSL', seviye: 0, hak: 2,
      kaynak: 'MEB 2025 Yetenek Sınavı Kılavuzu, müzik alanı değerlendirme çizelgesi',
      not: 'Kılavuzda müziksel çalma ve söylemeye ayrılan 26 puan burada ölçülmez; işitme ve bellek bölümleri 100 üzerinden hesaplanır. Kılavuz yalnız puanları verir, soru sayıları bu uygulamanın dağılımıdır.',
      madde: [
        { soru: 'tek-ses', ad: 'Tek ses', adet: 3, puan: 1 }, { soru: 'cift-ses', ad: 'İki ses', adet: 3, puan: 2 },
        { soru: 'akor-uc-ses', ad: 'Üç ses', adet: 3, puan: 3, ayar: { tip: 'bul' } }, { soru: 'dort-ses', ad: 'Dört ses', adet: 2, puan: 4, ayar: { tip: 'bul' } },
        { soru: 'ritim-tekrari', ad: 'Ritim tekrarı 2/4', adet: 1, puan: 12, ayar: { kalip: ['2/4', 'orta', 4] } }, { soru: 'ritim-tekrari', ad: 'Ritim tekrarı 5/8', adet: 1, puan: 12, ayar: { kalip: ['5/8', 'aksak', 2] } },
        { soru: 'ezgi-tekrari', ad: 'Ezgi tekrarı', adet: 2, puan: 12 }] },
    { id: 'konservatuvar', ad: 'Konservatuvar', kisa: 'Konservatuvar', seviye: 1, hak: 2,
      kaynak: 'İTÜ Türk Musikisi Devlet Konservatuvarı giriş esasları, eleme sınavı (müzik algısı)',
      not: 'Soru sayıları ve puanlar eleme sınavındaki gibidir (5 + 25 + 20 + 30 + 20). Eser seslendirme ve bölüm sınavları burada ölçülmez.',
      madde: [
        { soru: 'tek-ses', ad: 'Tek ses', adet: 5, puan: 1 }, { soru: 'cift-ses', ad: 'Çift ses', adet: 5, puan: 5 }, { soru: 'akor-uc-ses', ad: 'Üç ses', adet: 4, puan: 5, ayar: { tip: 'bul' } },
        { soru: 'ezgi-tekrari', ad: 'Melodi', adet: 3, puan: 10 }, { soru: 'ritim-tekrari', ad: 'Ritim', adet: 2, puan: 10 }] },
    { id: 'egitim', ad: 'Müzik Eğitimi', kisa: 'Müzik Eğitimi', seviye: 1, hak: 1,
      kaynak: 'İnönü Üniversitesi Müzik Öğretmenliği 2025–2026 Özel Yetenek Sınavı Kılavuzu, müziksel işitme tablosu',
      not: 'Kılavuzdaki 45 puanlık işitme bölümü (4 + 6 + 10 + 20 + 5) 100 üzerinden hesaplanır; sorular bir kez çalınır. Çalma ve söyleme burada ölçülmez.',
      madde: [
        { soru: 'cift-ses', ad: 'İki ses', adet: 2, puan: 2 }, { soru: 'akor-uc-ses', ad: 'Üç ses', adet: 2, puan: 3, ayar: { tip: 'bul' } }, { soru: 'dort-ses', ad: 'Dört ses', adet: 2, puan: 5, ayar: { tip: 'bul' } },
        { soru: 'ezgi-tekrari', ad: 'Ezgi', adet: 2, puan: 10 }, { soru: 'ritim-tekrari', ad: 'Tartım (ritim)', adet: 1, puan: 5, ayar: { kalip: ['4/4', 'orta', 4] } }] }
  ];
  M.profilToplam = function (p) { return p.madde.reduce(function (t, m) { return t + m.adet * m.puan; }, 0); };
})(window.MHA);
