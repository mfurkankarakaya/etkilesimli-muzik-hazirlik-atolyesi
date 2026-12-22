# KURALLAR — Gelecek sohbetlerde uyulacak geliştirme kuralları

## Dosya ve yol
1. Tüm yollar göreli. Mutlak yol, `fetch`, harici `.json`, CDN, harici font/ikon yok.
2. Yeni `.js` dosyası `window.MHA` altına kayıt olur (IIFE). Global değişken sızdırma.
3. Betik sırası: `util.js` → `veri/moduller.js` → (ses/kuram/porte) → `arayuz/*` → sayfaya özel betik.
4. Kök yolu `body[data-kok]`'tan okunur (`MHA.kok()`).

## Ses
1. Tek `AudioContext`; ilk kullanıcı etkileşiminde başlatılır (mobil kilit).
2. Her ses oturumu `begin/stopAll` kilidiyle yönetilir: yeni ses başlarken eskisi susar; sayfadan çıkışta ve Esc'te tümü durur.
3. Zamanlama `AudioContext.currentTime` üzerinden (ileri zamanlama); `setTimeout` yalnızca görsel ışık içindir.
4. Her enstrüman aynı arayüzü uygular: `çal(nota, zaman, süre, şiddet)` ve kendi ses sahasına oktav katlaması yapar (viyolonsel Do6 çalmaz).
5. Rastgele Enstrüman: aynı enstrüman art arda iki soruda gelmez.
6. Enstrüman sesleri sentezdir; "gerçek örnek ses" gibi sunulmaz.

## Porte
1. Çizim `viewBox` mantıksal koordinatlarında; `preserveAspectRatio="xMidYMid meet"`.
2. ♯ ♭ ♮ ve anahtarlar, nota kafaları, sus ve bayrak **path** ile çizilir; simgeler her zaman path'tir; `<text>` yalnızca Latin harfli/sözcüklü etiketler (nota adı, "2. çizgi") ve erişilebilirlik için kullanılabilir.
3. Satır başına ölçü sayısı genişliğe göre hesaplanır, yeniden çizilir (`ResizeObserver`); CSS `transform: scale` ile küçültme yapılmaz.
4. Anahtar tablosu: `bot` = alt çizginin diyatonik sesi, `ref` = anahtarın belirlediği çizgi (eski projedeki `CLEFS` yapısı). Do anahtarı varsayılan Alto.
5. Yatay telefonda porte yüksekliği `min(46vh, …)` ile sınırlanır; sayfa kaydırması olmadan sığar.

6. Dokunmada nota, parmak kalkınca eklenir; porteden sayfa kaydırmak nota eklemez.

## Kuram
1. Aralık, akor ve dizi adı hiçbir yerde yalnız yarım sese göre verilmez; her zaman harf farkı + yarım ses birlikte (`M.Aralik.adlandir`).
2. Kulakla ayırt edilemeyen iki seçenek (artık 4’lü / eksik 5’li, artık akorun ve eksik yedilinin çevrimleri) aynı işitme sorusunda yan yana sorulmaz.
3. Kiriş vuruşu aşmaz; çeldirici ritimler doğru ritimle aynı uzunlukta ve kulakça farklı olmalıdır.

## Tipografi ve içerik
1. Başlıklarda Title Case (ve, ile, veya, mi/mı/mu/mü küçük); açıklamalar normal cümle düzeninde.
2. HTML'de TAM BÜYÜK HARF yazılmaz; büyük harf yalnızca CSS (`text-transform`, `lang="tr"`) ile.
3. Kart içi yazı 15px'in (mobilde 12.5px) altına düşmez; başlıklar `clamp()` ile.
4. Kullanıcıya görünen metinler Türkçe, sade ve öğrenciye doğrudan hitap eder.

## Erişilebilirlik ve mobil
1. Dokunma hedefi ≥44px; klavyeyle erişilebilir; odak halkası görünür.
2. `prefers-reduced-motion` desteklenir. Sayfa ve şeritler kendiliğinden kaymaz: `scrollIntoView`, `scroll-behavior: smooth` ve kendiliğinden ilerleyen şerit kullanılmaz; kodla odak verilirken `focus({ preventScroll: true })` yazılır.
3. `100dvh`, `env(safe-area-inset-*)` kullanılır; `backdrop-filter: blur` kullanılmaz (Pardus/telefon performansı).
4. Beyaz yazılı düğmelerde en az 4.5:1 kontrast; kategori renkli düğmelerde `--kat-yazi` kullanılır.

## Sınav simülasyonu
1. Profiller: Güzel Sanatlar Lisesi, Konservatuvar, Müzik Eğitimi. Soru sayıları ve puan ağırlıkları profile göre `veri/` altında tutulur.
2. Soru üreticileri `Math.random` tabanlıdır; her denemede farklıdır.
3. İlerleme `MHA.depo` (try/catch'li `localStorage`) ile tutulur; depolama yoksa sessizce çalışmaya devam eder.

## Süreç
1. Yeni modül: `CLAUDE.md` "Yeni modül ekleme" adımları.
2. Değişiklikten sonra 1920×1080, 1366×768, 390×844 ve 844×390'da taşma ve JS hatası kontrolü.
3. `cekirdek/css/tokens.css` dışında renk/ölçü sabiti yazılmaz.
