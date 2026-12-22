# Etkileşimli Müzik Hazırlık Atölyesi — Çekirdek Kurallar

Müzik okullarına (Güzel Sanatlar Lisesi, Konservatuvar, Müzik Eğitimi) girmek isteyen öğrenciler için, tamamen tarayıcıda çalışan, sıfır dış bağımlılıklı hazırlık platformu. Pedagojik omurga: **Keşfet → Öğren → Test et**. Eski `etkilesimli-muzik-atolyesi` (ortaokul dersleri) projesinin arayüzü kopyalanmaz; yalnızca ses/porte/mobil motorları uyarlanır.

Ayrıntılı geliştirme kuralları için **KURALLAR.md** dosyasını oku.

## Mimari (derleme aracı yok)
- Düz `<script>` dosyaları, tek global ad alanı: `window.MHA`. ES modülü, `import`, `fetch` ve harici `.json` kullanılmaz (Pardus `file://` + GitHub Pages uyumu).
- `cekirdek/css`: `tokens.css` → `temel.css` → `bilesenler.css` sırasıyla yüklenir.
- `cekirdek/veri/moduller.js`: tüm kategori ve modüllerin tek kaydı. Şerit, kategori sayfaları ve sınav buradan beslenir.
- `cekirdek/js/`: `util.js` (önce yüklenir), `arayuz/` (kabuk, kart, şerit, kategori, test ve öğren akışı, vuruş alanı, sınav motoru), `ses/`, `kuram/`, `porte/`, `sorular/`.
- 08 ve sonrası modüller ortak akışları kullanır: `M.OgrenAkisi` (adımlar), `M.TestAkisi` (test), `M.Soru[id] = { uret, goster }` (`sorular/melodik.js`, `sorular/ritmik.js`). Aynı soru kaydını Sınav Simülasyonu da kullanır.
- Ritim: `kuram/ritim.js` (süre, ölçü, kiriş, üretim, vuruş puanı), `porte/ritim-porte.js` (süreli porte ve ritim çizgisi), `ses/zaman.js` (metronom, vurmalı, zamanlama).
- Sınav profilleri `cekirdek/veri/profiller.js` içinde, kaynaklarıyla birlikte tutulur.
- Sayfa yolları: kök `index.html`, `kategoriler/*.html` (kök `../`), `moduller/<kat>/<id>.html` (kök `../../`). Her sayfa `<body data-kok="…">` ile kök yolunu bildirir.
- Üst ve alt bilgi `kabuk.js` ile tek kaynaktan eklenir; sayfalarda elle yazılmaz.

## Kesin kararlar
- Ses: yalnızca Web Audio API. Harici MP3/CDN/YouTube yok. Enstrümanlar: Piyano (varsayılan), Keman, Viyolonsel, Yan Flüt, Klarnet, Ney (yalnızca tını) ve soru başına farklı tını seçen Rastgele.
- Perde sistemi ilk sürümde 12 sesli eşit düzen. Makam/koma modülleri sonraki sürüm.
- Anahtarlar: Sol (varsayılan), Fa, Do. Do anahtarında varsayılan **Alto**, **Tenor** ileri seçenek.
- Porte: SVG `viewBox` ile; ♯/♭ ve tüm semboller **yol (path)** olarak çizilir, yazı tipine bağlı olmaz. Genişliğe göre satır başına ölçü sayısı `ResizeObserver` ile yeniden hesaplanır; telefonda notalar CSS ile küçültülmez.
- Alt bilgi metni tam olarak: *Mahmut Furkan KARAKAYA tarafından eğitim amaçlı hazırlanmıştır.* (sade, küçük punto)
- Üst bilgi: "Etkileşimli Müzik Hazırlık Atölyesi" + "Mahmut Furkan KARAKAYA • Müzik Öğretmeni".

## Tasarım dili: Gece Stüdyosu & Fildişi
Koyu mürekkep vitrin (`--ink`), fildişi çalışma yüzeyi (`--paper`). Kategori renkleri: Melodik `#5B5BD6`, Ritmik `#E8833A`, Sınav `#12A58A`. Yazı: serif başlık, `system-ui` gövde, `clamp()` ölçekleri. Tüm jetonlar `tokens.css` içinde; renk/ölçü elle yazılmaz.

## Ekran standartları
1920×1080, 1366×768, telefon dikey ve yatay (`max-height:500px`) ekranlarda taşmasız ve kaymasız yerleşim. Dokunma hedefleri ≥44px.

## Yeni modül ekleme
1. `moduller.js` içine kayıt ekle (sıra `no`, `kat`, `mini`, açıklama alanları).
2. `moduller/<kat>/<id>.html` oluştur (henüz yazılmamış modüller iskelet sayfasıdır; gerçek modül `porte-anahtar.html/.js` gibi kendi betiğini yükler, `modul-sayfasi.js` yerine `ModulKabugu` + `Porte` kullanır).
3. Kartlar, şerit ve sayaçlar kayıttan otomatik güncellenir.
4. `node testler/teori-testi.js` çalıştır: aralık, akor, dizi, ritim ve soru üreticileri harf + yarım ses katmanında denetlenir; hata varsa modül bitmemiştir.
