/* Modül kaydı — şerit, kategori sayfaları ve sınav buradan beslenir.
   Yeni modül eklemek = buraya tek kayıt + moduller/<kat>/<id>.html. (Harici .json yok: file:// uyumu) */
window.MHA = window.MHA || {};
(function (M) {
  'use strict';

  M.KATEGORILER = [
    { id: 'melodik', ad: 'Melodik Eğitimler',
      kisa: 'Sesi duymaktan porteye yazmaya',
      aciklama: 'Tek sesten dört sese, kolaydan zora sıralı modüllerle kulağınızı ve porte okumanızı geliştirin: sesi duyun, tanıyın, yazın, tekrar edin.' },
    { id: 'ritmik', ad: 'Ritmik Eğitimler',
      kisa: 'Vuruştan aksak usullere',
      aciklama: 'Sabit vuruştan bileşik ve aksak usullere uzanan sırayla ritim algınızı, tekrar ve dikte becerinizi sınav düzeyine taşıyın.' },
    { id: 'sinav', ad: 'Sınav Simülasyonu',
      kisa: 'Deneme, puanlama, zayıf alan',
      aciklama: 'Modül sınavları ve kurum profiline göre karma deneme: gerçek sınav düzenine yakın soru sayıları, puanlama ve zayıf alan raporu.' }
  ];

  /* mini: kart üzerindeki küçük çizim. p = porte [x,[perde konumları]], r = ritim belirteçleri
     (q çeyrek, h yarım, e ikili sekizlik, d noktalı, r sus, | çizgi) */
  M.MODULLER = [
    /* ---------------- Melodik ---------------- */
    { id: 'porte-anahtar', kat: 'melodik', no: 1, hazir: true, ad: 'Porte ve Anahtar Okuma', seviye: 'Temel',
      nasil: 'Notayı Sol, Fa ya da Do anahtarında adlandırırsınız. Anahtarın referans çizgisinden sayarak keşfeder, sonra süreli test edersiniz.',
      gelistirir: ['Nota adı okuma hızı', 'Anahtar referans çizgileri', 'Ek çizgili notalar'],
      sinavda: 'Teori ve dikte sorularının ortak temeli.',
      mini: { t: 'p', n: [[38, [-2]], [78, [1]], [118, [4]], [158, [9]]] } },
    { id: 'tek-ses', kat: 'melodik', no: 2, hazir: true, ad: 'Tek Ses Tanıma', seviye: 'Temel',
      nasil: 'Tek bir ses duyar, adını klavyede ya da düğmelerle bulur, portedeki yerini görürsünüz. Referanslı başlar, referanssız biter.',
      gelistirir: ['Perde hafızası', 'Tını bağımsız ses tanıma', 'Sesi porteye eşleme'],
      sinavda: 'Tek ses soruları; sol anahtarında ses yazma.',
      mini: { t: 'p', n: [[100, [4]]] } },
    { id: 'aralik', kat: 'melodik', no: 3, hazir: true, ad: 'Aralık Tanıma', seviye: 'Temel',
      nasil: 'İki sesin aralığını dinler, sayısını ve niteliğini (tam, büyük, küçük) bulursunuz. Ezgi ipuçları Öğren adımlarında.',
      gelistirir: ['Aralık işitme', 'Aralık niteliği (büyük/küçük/tam)', 'Oktav içi tüm aralıklar'],
      sinavda: 'Aralık işitme ve aralık yazma soruları.',
      mini: { t: 'p', n: [[45, [1]], [85, [5]], [135, [1, 5]]] } },
    { id: 'cift-ses', kat: 'melodik', no: 4, hazir: true, ad: 'Çift Ses', seviye: 'Orta',
      nasil: 'Aynı anda çalınan iki sesi önce pes, sonra tiz olarak çözersiniz. Uyumlu aralıklarla başlar, 2’li ve 7’lilere, değiştiricili seslere ilerler.',
      gelistirir: ['Dikey işitme', 'Alt-üst ses ayrımı', 'Yakın aralıkları ayırt etme'],
      sinavda: 'İki ses işitme soruları (kurumlarda en yüksek puanlı alanlardan).',
      mini: { t: 'p', n: [[70, [0, 4]], [130, [2, 6]]] } },
    { id: 'dizi-tonalite', kat: 'melodik', no: 5, hazir: true, ad: 'Dizi ve Tonalite', seviye: 'Orta',
      nasil: 'Çalınan diziyi majör ya da minör (doğal, armonik, melodik) olarak ayırt eder, donanımdan tonu bulursunuz. Önce kökü ve türü seçip dizileri dinler, sonra karışık test çözersiniz.',
      gelistirir: ['Majör-minör ayrımı', 'Ton merkezi duyumu', 'Donanım ve alterasyon bilgisi'],
      sinavda: 'Dizi tanımlama, tonalite ve ezgi sorularının dayanağı.',
      mini: { t: 'p', n: [[30, [0]], [52, [1]], [74, [2]], [96, [3]], [118, [4]], [140, [5]], [162, [6]]] } },
    { id: 'akor-uc-ses', kat: 'melodik', no: 6, hazir: true, ad: 'Akor ve Üç Ses', seviye: 'Orta',
      nasil: 'Üç sesli akoru kurar, duyup türünü (majör, minör, eksik, artık) ve çevrimini bulursunuz. Önce kök, 3’lü ve 5’liyi sayarak kurar, sonra karışık test çözersiniz.',
      gelistirir: ['Akor türü tanıma', 'Çevrim duyumu', 'Üç sesi ayrı ayrı yazma'],
      sinavda: 'Üç ses işitme ve akor tanımlama soruları.',
      mini: { t: 'p', n: [[70, [0, 2, 4]], [135, [1, 3, 5]]] } },
    { id: 'ezgi-tekrari', kat: 'melodik', no: 7, hazir: true, ad: 'Ezgi Tekrarı', seviye: 'Orta',
      nasil: 'Kısa bir ezgiyi dinler, ilk nota verilmişken kalanını porte üzerinde ya da klavyede tekrar edersiniz. Ezgi 4 notadan 8 notaya, basamaklı hareketten atlamalara ve değiştiricilere doğru uzar.',
      gelistirir: ['Müziksel bellek', 'Ezgi çizgisini ayrıştırma', 'Süre ve perde birlikte hatırlama'],
      sinavda: 'Ezgi tekrarı soruları (GSL ve eğitim fakültelerinde yaygın).',
      mini: { t: 'p', n: [[35, [2]], [65, [4]], [95, [3]], [125, [5]], [160, [4]]] } },
    { id: 'sanal-dikte', kat: 'melodik', no: 8, hazir: true, ad: 'Sanal Dikte', seviye: 'İleri',
      nasil: 'Tek sesli ezgiyi dinleyip porteye yazarsınız: önce ritim iskeleti, sonra perdeler. Temel düzeyde ritim hazır verilir. Tekrar dinleme hakkı sınırlıdır; sonunda doğru ezgiyle karşılaştırılır.',
      gelistirir: ['Ritim ve perdeyi birlikte yazma', 'Dinleme stratejisi', 'Notasyon doğruluğu'],
      sinavda: 'Tek sesli dikte; yazılı işitme aşamalarının merkezi.',
      mini: { t: 'p', n: [[40, [4]], [75, [6]], [110, [5]], [145, [2]]] } },
    { id: 'dort-ses', kat: 'melodik', no: 9, hazir: true, ad: 'Dört Ses', seviye: 'İleri',
      nasil: 'Dört sesli akorları (katlı üç sesli ve yedililer) alttan üste ayrıştırırsınız. Önce her sesi tek tek dinler, sonra akorun türünü ve dört sesini bulduğunuz testle pekiştirirsiniz.',
      gelistirir: ['Çok sesli işitme', 'Dikey yapıyı analiz etme', 'Dikkatin bölünmesi'],
      sinavda: 'Eğitim fakültelerinde dört ses işitme.',
      mini: { t: 'p', n: [[70, [-2, 1, 3, 6]], [135, [-1, 2, 4, 7]]] } },

    /* ---------------- Ritmik ---------------- */
    { id: 'vurus-tempo', kat: 'ritmik', no: 1, hazir: true, ad: 'Vuruş ve Tempo', seviye: 'Temel',
      nasil: 'Metronomla sabit vuruşu hissedip tempoyu ayarlarsınız. Keşif aşamasında hızlar karşılaştırılır; testte vuruşa uyarak dokunursunuz ve sapmanız ölçülür.',
      gelistirir: ['Sabit vuruş duyumu', 'Tempo algısı', 'Vuruşa uyum'],
      sinavda: 'Ritim tekrarının dayanağı.',
      mini: { t: 'r', n: ['q', 'q', 'q', 'q'] } },
    { id: 'olcu-usul', kat: 'ritmik', no: 2, hazir: true, ad: 'Ölçü ve Usul Algısı', seviye: 'Temel',
      nasil: 'Vurgulu ve vurgusuz zamanları duyarak 2/4, 3/4 ve 4/4 ölçüleri ayırt edersiniz. Ölçü çizgisini kendiniz yerleştirdiğiniz sorularla pekiştirilir.',
      gelistirir: ['Vurgu algısı', 'Ölçü türü tanıma', 'Ölçü çizgisi yerleştirme'],
      sinavda: 'Ritim dikte ve ölçü tanıma.',
      mini: { t: 'r', n: ['q', 'q', 'q', '|', 'q', 'q', 'q'] } },
    { id: 'nota-sus', kat: 'ritmik', no: 3, hazir: true, ad: 'Nota ve Sus Değerleri', seviye: 'Temel',
      nasil: 'Bütün, yarım, dörtlük, sekizlik ve on altılık nota ile susların süre ilişkilerini görerek ve çalarak öğrenirsiniz; ölçüyü tamamlama soruları testtir.',
      gelistirir: ['Süre hesabı', 'Sus okuma', 'Ölçü tamamlama'],
      sinavda: 'Teori sorularında nota değeri hesapları.',
      mini: { t: 'r', n: ['h', 'q', 'r', 'e'] } },
    { id: 'ritim-tekrari', kat: 'ritmik', no: 4, hazir: true, ad: 'Ritim Tekrarı', seviye: 'Orta',
      nasil: 'Çalınan ritim kalıbını ekrana ya da Boşluk tuşuna vurarak aynen tekrar edersiniz. Kalıp 1 ölçüden 4 ölçüye uzar; tekrarınız zamanlama doğruluğuyla puanlanır.',
      gelistirir: ['Ritmik bellek', 'Zamanlama doğruluğu', 'Uzun kalıpları parçalama'],
      sinavda: 'Ritim tekrarı; tüm kurum türlerinde bulunur.',
      mini: { t: 'r', n: ['q', 'e', 'q', 'q'] } },
    { id: 'ritim-dikte', kat: 'ritmik', no: 5, hazir: true, ad: 'Ritim Dikte', seviye: 'Orta',
      nasil: 'Duyduğunuz ritmi nota ve sus değerleriyle yazarsınız. Ölçü ve uzunluk verilir; önce dörtlük ve sekizlikler, sonra suslar ve on altılıklar, en sonda noktalı ve senkoplu kalıplar gelir.',
      gelistirir: ['İşitmeden notasyona geçiş', 'Ritim gruplama', 'Sus ayrımı'],
      sinavda: 'Ritim işitme ve ritim yazma soruları.',
      mini: { t: 'r', n: ['e', 'q', 'r', 'q'] } },
    { id: 'noktali-senkop', kat: 'ritmik', no: 6, hazir: true, ad: 'Noktalı Ritim ve Senkop', seviye: 'İleri',
      nasil: 'Noktalı değerleri ve vuruş dışı vurguyu (senkop) duyar, okur ve çalarsınız. Önce yavaş tempoda keşfeder, sonra karışık kalıplarla test edilirsiniz.',
      gelistirir: ['Noktalı süre algısı', 'Senkop duyumu', 'Karmaşık kalıp okuma'],
      sinavda: 'İleri düzey ritim tekrarı ve dikte.',
      mini: { t: 'r', n: ['d', 'e', 'q', 'h'] } },
    { id: 'bilesik-aksak', kat: 'ritmik', no: 7, hazir: true, ad: 'Bileşik ve Aksak Usuller', seviye: 'İleri',
      nasil: '6/8 gibi bileşik, 5/8, 7/8 ve 9/8 gibi aksak usulleri vuruş gruplarına ayırarak duyar ve tekrar edersiniz. Gruplamayı işaretlediğiniz ve yazılı ritmi vurduğunuz sorularla pekiştirilir.',
      gelistirir: ['Bileşik ve aksak ölçü algısı', 'Vuruş gruplama', 'Usul tanıma'],
      sinavda: 'Teori sınavlarında basit, bileşik ve aksak ölçülü ritim yapıları.',
      mini: { t: 'r', n: ['e', 'e', '|', 'd', 'd'] } },

    /* ---------------- Sınav ---------------- */
    { id: 'modul-sinavi', kat: 'sinav', no: 1, hazir: true, ad: 'Modül Mini Sınavı', seviye: 'Tüm Düzeyler',
      nasil: 'Seçtiğiniz modülden sınav düzeninde kısa bir test çözersiniz; sonuç anında puanlanır ve hangi alt becerinin zayıf kaldığı gösterilir.',
      gelistirir: ['Modül hakimiyetini ölçme', 'Süre yönetimi', 'Hata analizi'],
      sinavda: 'Her modülün sonunda kendi kendinizi ölçmek için.',
      mini: { t: 'ring' } },
    { id: 'karma-deneme', kat: 'sinav', no: 2, hazir: true, ad: 'Karma Deneme', seviye: 'Tüm Düzeyler',
      nasil: 'Hedef kurum profilini seçersiniz (Güzel Sanatlar Lisesi, Konservatuvar, Müzik Eğitimi). Soru sayıları ve puan ağırlıkları o profile yakın biçimde karışık bir deneme kurulur.',
      gelistirir: ['Sınav kondisyonu', 'Alanlar arası geçiş', 'Puanlama pratiği'],
      sinavda: 'Gerçek sınavdan önce son tekrar için.',
      mini: { t: 'bars' } },
    { id: 'zayif-alan', kat: 'sinav', no: 3, hazir: true, ad: 'Zayıf Alan Raporu', seviye: 'Tüm Düzeyler',
      nasil: 'Çözdüğünüz testlerden alanlara göre başarı yüzdelerinizi çıkarır, en çok zorlandığınız modülü bulup oraya yönlendirir.',
      gelistirir: ['Çalışma planlama', 'Güçlü-zayıf yön görme', 'Hedefe yönelik tekrar'],
      sinavda: 'Çalışma sürecinde yön bulmak için.',
      mini: { t: 'cizgi' } }
  ];

  M.modul = function (id) { return M.MODULLER.find(function (m) { return m.id === id; }) || null; };
  M.kategori = function (id) { return M.KATEGORILER.find(function (k) { return k.id === id; }) || null; };
  M.kategoriModulleri = function (kat) { return M.MODULLER.filter(function (m) { return m.kat === kat; }); };
})(window.MHA);
