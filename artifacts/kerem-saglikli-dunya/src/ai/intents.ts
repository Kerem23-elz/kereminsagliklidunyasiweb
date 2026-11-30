// Türkçe sağlık ve iyi yaşam asistanı için eğitim verisi.
// Her bir "intent" (niyet) için örnek kullanıcı ifadeleri (patterns) ve
// cevap şablonları (responses) tanımlı. AI bu veriyle eğitiliyor.

import { extraIntents } from './intents-extra';

export type Intent = {
  tag: string;
  patterns: string[];
  responses: string[];
};

const baseIntents: Intent[] = [
  {
    tag: 'selamlama',
    patterns: [
      'merhaba', 'selam', 'günaydın', 'iyi günler', 'iyi akşamlar',
      'selamlar', 'hey', 'nasılsın', 'merhabalar', 'kolay gelsin',
      'selam nasılsın', 'merhaba nasılsın', 'naber', 'ne haber',
      'merhaba canım', 'selam canım', 'merhaba asistan', 'selam asistan',
      'iyi sabahlar', 'iyi geceler', 'hayırlı günler', 'hayırlı sabahlar',
      'yardım edebilir misin', 'bir şey soracaktım', 'sana bir şey sormak istiyorum',
      'yardımına ihtiyacım var', 'merhaba yardım lazım',
    ],
    responses: [
      'Merhaba! Sağlıklı yaşam, beslenme, uyku veya hareketle ilgili aklına takılan bir şey varsa yazabilirsin.',
      'Selam! Bugün neyi konuşmak istersin — beslenme, uyku, egzersiz ya da günlük alışkanlıklar?',
    ],
  },
  {
    tag: 'vedalasma',
    patterns: [
      'görüşürüz', 'hoşça kal', 'bay bay', 'kendine iyi bak',
      'teşekkürler görüşürüz', 'sonra konuşuruz', 'iyi günler görüşürüz',
      'elveda', 'güle güle', 'iyi geceler hoşça kal', 'kapatıyorum',
      'çıkıyorum', 'görüşmek üzere', 'sonraya', 'sonra görüşürüz',
    ],
    responses: [
      'Kendine iyi bak! Küçük bir adım bile değerli — yarın yine burada olurum.',
      'Görüşmek üzere. Unutma, kusursuz olmak zorunda değilsin; tutarlı olmak yeterli.',
    ],
  },
  {
    tag: 'tesekkur',
    patterns: [
      'teşekkürler', 'sağ ol', 'çok teşekkür ederim', 'eyvallah',
      'sağolasın', 'minnettarım', 'teşekkür ederim', 'teşekkürler çok işime yaradı',
      'harika', 'mükemmel', 'süper', 'çok güzel', 'işe yaradı', 'yardımcı oldun',
      'anladım teşekkürler', 'tamam anladım', 'çok yardımcı oldun', 'eline sağlık',
      'tamamdır', 'oldu tamam', 'bilgi için teşekkürler',
    ],
    responses: [
      'Rica ederim. Yardımcı olabildiysem ne mutlu.',
      'Ne demek! Başka bir konu olursa yine yazabilirsin.',
    ],
  },
  {
    tag: 'beslenme_dengeli',
    patterns: [
      'dengeli beslenme nedir', 'nasıl dengeli beslenirim', 'beslenme önerisi',
      'sağlıklı yemek nasıl yenir', 'dengeli tabak nasıl olmalı',
      'ne yemeliyim', 'sağlıklı beslenmek istiyorum', 'beslenme tavsiyesi',
      'öğünümü nasıl düzenlerim', 'dengeli öğün', 'tabağımda ne olmalı',
      'sağlıklı diyet', 'sağlıklı menü', 'günde ne yesem',
      'öğün planlaması', 'besin çeşitliliği', 'ne tür yiyecek yemeliyim',
      'sağlıklı bir gün menüsü', 'ne kadar yemek yemeliyim',
      'yemek seçimi', 'besleyici öğün', 'sağlıklı porsiyon',
      'nasıl sağlıklı yerim', 'yemek düzenim bozuk', 'düzensiz besleniyorum',
      'ne tür beslenmeliyim', 'beslenme düzenim nasıl olmalı',
      'hangi yiyecekler sağlıklı', 'vücuduma iyi gelen yiyecekler',
      'sağlıklı yemek tarifleri', 'hafif öğün', 'hafif ama doyurucu yemek',
      'sağlıklı yaşam için beslenme', 'sağlıklı diyet listesi',
      'günlük beslenme programı', 'öğün atlamak zararlı mı', 'öğün atlıyorum',
    ],
    responses: [
      'Dengeli bir tabağı 4 parçaya bölmeyi düşünebilirsin: yarısı sebze ve meyve, çeyreği tam tahıl (bulgur, yulaf, esmer pirinç), çeyreği protein (yumurta, baklagil, balık, tavuk, mercimek). Yanına bir parça sağlıklı yağ (zeytinyağı, ceviz, avokado). Tek bir öğünü değil, haftanın genelini düşünmek daha kolay.',
      'Çeşitlilik en pratik yol. Farklı renklerde sebze, mevsim meyvesi, tam tahıl ve bitkisel/hayvansal protein kaynaklarını dönüşümlü kullan. Yasak listesi yerine ekleme listesi yapmak (örn. "bu hafta 3 öğün balık ekleyeyim") daha sürdürülebilir.',
    ],
  },
  {
    tag: 'beslenme_kahvalti',
    patterns: [
      'kahvaltıda ne yemeliyim', 'sağlıklı kahvaltı', 'kahvaltı önerisi',
      'sabah ne yemeliyim', 'kahvaltı fikri', 'kahvaltıda neler iyidir',
      'kahvaltımı nasıl düzenlerim',
    ],
    responses: [
      'Protein + lif + sağlıklı yağ kombinasyonu seni uzun süre tok tutar. Örnek: 2 yumurta + avokado + tam buğday ekmeği + domates/salatalık. Veya yulaf ezmesi + süt/yoğurt + ceviz + muz. Şekerli gevrek ve beyaz ekmek yerine tam tahıla yönelmek kan şekerini daha dengeli tutabilir.',
      'Acele sabahlarda: yoğurt + yulaf + bir avuç yemiş + meyve iyi bir sıçrama tahtası. Kahvaltıyı atlamak zorunda kalıyorsan, çıkışta bir muz ve bir avuç kuruyemiş bile sabah 11\'deki ani açlık hissini yumuşatır.',
    ],
  },
  {
    tag: 'beslenme_atistirmalik',
    patterns: [
      'sağlıklı atıştırmalık', 'ara öğün ne yemeli', 'atıştırma önerisi',
      'canım tatlı çekiyor', 'canım bir şey çekti', 'ara öğünde ne yesem',
      'hafif bir şey yemek istiyorum', 'sağlıklı snack',
    ],
    responses: [
      'Tatlı isteği geldiğinde önce bir bardak su içip 10 dakika beklemek bazen işe yarar. Alternatif olarak: bir avuç çiğ yemiş + 1 kare bitter çikolata, yoğurt + bal + tarçın, hurma + fıstık ezmesi, meyve + ceviz. Hem lif hem protein içermesi tokluğu uzatır.',
      'Ara öğünde işlenmiş paketli gıdalar yerine "tek bileşenli" seçeneklere yöneliyorsun: meyve, yoğurt, yemiş, haşlanmış yumurta, humus + havuç çubukları. Rafine şeker enerji inişlerini tetikleyebilir, lif ve protein onu yumuşatır.',
    ],
  },
  {
    tag: 'beslenme_su',
    patterns: [
      'ne kadar su içmeliyim', 'günde kaç litre su', 'su içmek',
      'su ihtiyacım ne kadar', 'yeterince su içiyor muyum', 'su tüketimi',
      'günde kaç bardak su içmeli',
    ],
    responses: [
      'Su ihtiyacı kişiye (vücut ağırlığı, hareket, iklim) göre değişir; genel öneri yetişkin için günde ~2–2.5 litre civarındadır. Pratik ipucu: idrar renginin açık sarı olması iyi bir sinyal. Yanında taşıdığın bir şişe olması tüketimi kolaylaştırır.',
      'Susuzluk hissini beklemeden gün içinde düzenli yudumlamak daha iyi. Egzersiz, sıcak hava, emzirme veya hastalık günlerinde biraz daha fazla su gerekir. Çay ve kahve de sıvıya katkı sağlar; alkol ve aşırı tuz ise ters etki yapar.',
    ],
  },
  {
    tag: 'beslenme_protein',
    patterns: [
      'ne kadar protein almalıyım', 'protein kaynakları', 'protein ihtiyacı',
      'protein nereden alınır', 'proteini nasıl artırırım', 'bitkisel protein',
      'sağlıklı protein kaynakları',
    ],
    responses: [
      'Yetişkin için kabaca kilogram başına 0.8–1.2 gram protein günlük iyi bir aralık (spor yapıyorsan 1.2–1.6g). Kaynaklar: yumurta, yoğurt, süt, baklagiller (mercimek, nohut, fasulye), tavuk, balık, kırmızı et (ölçülü), tofu, tam tahıllar ve yemişler. Her öğüne bir avuç protein eklemeyi hedefleyebilirsin.',
      'Bitkisel protein için en güçlü kaynaklar: mercimek, nohut, fasulye, kinoa, tofu, edamame, ceviz-badem gibi yemişler. Baklagili tam tahılla birleştirmek (mercimek + bulgur) amino asit profilini tamamlar.',
    ],
  },
  {
    tag: 'beslenme_seker',
    patterns: [
      'şeker zararlı mı', 'şekeri bırakmak', 'şeker azaltma', 'şekerden kurtulma',
      'tatlı yemek istiyorum ama', 'rafine şeker', 'eklenmiş şeker',
    ],
    responses: [
      'Doğal yolla gelen şeker (meyve, süt) ve eklenmiş şeker farklı şeyler. Dünya Sağlık Örgütü eklenmiş şekeri günlük kalorinin %5\'inin altında tutmayı öneriyor (yaklaşık 25g/gün). Gazlı içecekler, meyve suları ve paketli snackler en büyük gizli şeker kaynakları.',
      'Birden kesmek yerine kademeli azaltmak daha sürdürülebilir. Önce içeceklerdeki şekeri (çay/kahve) yarıya indirmek, sonra paketli ürünleri evde tutmamak iyi bir başlangıç. Tatlı isteği geldiğinde meyve + yemiş ikilisi genellikle doyurucu.',
    ],
  },
  {
    tag: 'hareket_baslangic',
    patterns: [
      'egzersize nasıl başlarım', 'spora başlamak istiyorum', 'hareket etmeye başlamak',
      'yeni başlayanlar için spor', 'hiç spor yapmıyorum nereden başlasam',
      'egzersiz önerisi', 'spor önerisi',
      'spora yeniden başlamak', 'uzun aradan sonra spor', 'spor yapmıyorum',
      'hareketsizim', 'ev egzersizi', 'evde yapılabilecek hareket',
      'yürüyüşe başlamak', 'koşmaya başlamak', 'yoga başlangıç',
      'pilates başlangıç', 'spor salonuna gitmek', 'spor planı',
    ],
    responses: [
      'En iyi egzersiz, sürdürebildiğindir. Yürüyüşle başlamak en güvenli giriş: günde 10 dakikadan başlayıp haftada 5 dakika eklemek. İlk 4 hafta sadece "düzenli olma" hedefin olsun; süreyi ve yoğunluğu sonra artırırsın.',
      'Haftada 3 gün, 20–30 dakikalık tempolu yürüyüş + evde 10 dakikalık hafif esneme iyi bir başlangıç paketi. Dizlerini zorlayan hareketlerden kaçın, önce vücudunu tanı. İkinci ayda bodyweight (şınav, squat) ekleyebilirsin.',
    ],
  },
  {
    tag: 'hareket_gunluk',
    patterns: [
      'günlük hareket', 'günlük aktivite', 'gün içinde nasıl hareket ederim',
      'oturarak çalışıyorum ne yapmalıyım', 'masa başında hareket',
      'adım sayısı', 'yürüyüş önerisi', 'kaç adım atmalıyım',
    ],
    responses: [
      'Hedef "kusursuz spor" değil, günü daha az hareketsiz geçirmek. Pratik ipuçları: her saat başı 2–3 dakika ayağa kalk, telefon görüşmelerini ayakta yap, asansör yerine merdiven, bir durak önce in. Günde 7000–10000 adım iyi bir hedef aralığı; ama bulunduğun seviyenin %20 üstü daha gerçekçi.',
      'Masa başı için: ayak bileği rotasyonları, omuz çevirme, boyun esnetme her 45–60 dakikada bir. Öğle arasında 10 dakikalık yürüyüş hem sindirime hem kafana iyi gelir. "Hareketsizlik dozunu" azaltmak egzersiz yapmaktan bazen daha etkili.',
    ],
  },
  {
    tag: 'hareket_kilo',
    patterns: [
      'kilo vermek için ne yapmalıyım', 'nasıl zayıflarım', 'kilo verme',
      'yağ yakmak', 'kilo kaybı', 'göbek eritmek', 'göbek yağı',
      'zayıflama', 'fit olmak', 'form tutmak', 'bel inceltme',
      'kolay kilo verme', 'sağlıklı zayıflama', 'kilo kontrolü',
      'yağ oranı düşürme', 'kalori açığı', 'metabolizma hızlandırma',
      'kiloda plato', 'kilo veremiyorum', 'inatçı kilolar',
    ],
    responses: [
      'Sürdürülebilir kilo kaybı için üç ayak: (1) hafif kalori açığı (~300–500 kcal/gün), (2) protein yeterli (her öğünde), (3) düzenli hareket + güç antrenmanı. Çok hızlı kilo verme çoğunlukla kas kaybı olarak geri gelir. Haftada 0.5–1 kg sağlıklı aralık.',
      '"Nokta yağ yakma" (sadece göbek) mümkün değil; vücut nereden yakacağına kendi karar verir. Ama güç antrenmanı + protein + yeterli uyku kombinasyonu en etkili formül. Uyku eksikliği açlık hormonlarını (ghrelin) artırıp tokluk hormonunu (leptin) düşürdüğü için uykuyu küçümseme.',
    ],
  },
  {
    tag: 'uyku_kalitesi',
    patterns: [
      'daha iyi nasıl uyurum', 'uyku kalitesi', 'uykum düzensiz',
      'uyku sorunu', 'uyuyamıyorum', 'kaliteli uyku', 'uyku önerisi',
      'daha derin uyku', 'gece uyanıyorum', 'uykum bölük',
      'rem uykusu', 'derin uyku az', 'melatonin', 'uyku ritmi',
      'uyku hijyeni', 'yatma saati', 'erken yatmak', 'sabah yorgun uyanıyorum',
      'uyku apnesi', 'horlama', 'uyku bozukluğu',
      'gece geç yatıyorum', 'yatamıyorum', 'uykuya dalamıyorum',
      'sabah kalkmak zor', 'erken uyanıyorum', 'uyku düzenim bozuk',
      'ne zaman yatmalıyım', 'öğleden sonra uyuyabilir miyim',
      'şekerleme yapmak', 'kısa uyku iyi mi', 'power nap', 'öğle uykusu',
      'uyku ilacı zararlı mı', 'uykusuzluk çekiyorum', 'sabah kalkamaıyorum',
    ],
    responses: [
      'Uykunun temel kuralları: (1) her gün aynı saatte yat ve kalk, (2) yatmadan 1 saat önce ekranları azalt, (3) odayı serin (18–20°C) ve karanlık tut, (4) kafeini öğleden sonra kes, (5) yatmadan 2–3 saat önce ağır yemek yeme. 3 haftalık tutarlılık çoğu insanda büyük fark yaratır.',
      'Uykuya dalmakta zorluk varsa: akşam kısa bir yürüyüş + 10 dakikalık nefes egzersizi veya okumak ritmi yumuşatabilir. Yatakta 20 dakikadan fazla dönüyorsan kalk, loş ışıkta kitap okuyup tekrar dön — yatağı "uyanıklık yeri" yapmamak önemli.',
    ],
  },
  {
    tag: 'uyku_sure',
    patterns: [
      'kaç saat uyumalıyım', 'ne kadar uyku yeterli', 'uyku süresi',
      'günde kaç saat uyku', 'yeterli uyku',
    ],
    responses: [
      'Yetişkinler için önerilen aralık genellikle 7–9 saat. 6 saatten az uyumak uzun vadede bağışıklık, dikkat ve metabolizma üzerinde etki bırakıyor. Kişiden kişiye değişir; uyandığında dinlenmiş hissediyorsan ve gün içinde şekerleme ihtiyacı duymuyorsan muhtemelen yeterli.',
      'Uyku süresi kadar düzen de önemli. 6 saat düzenli uyku, 9 saat dağınık uykudan bazen daha dinlendirici olabilir. Hafta sonu geç yatıp geç kalkmak ("sosyal jetlag") pazartesi sabahını zorlaştırır.',
    ],
  },
  {
    tag: 'uyku_kafein',
    patterns: [
      'kahve uykumu kaçırıyor', 'kafein uyku', 'çay kahve içmeli miyim',
      'kafein ne zaman kesilmeli', 'kafein etkisi',
    ],
    responses: [
      'Kafeinin yarı ömrü ~5–6 saat. Yani öğleden sonra 3\'te içtiğin kahvenin yarısı akşam 9\'da hâlâ kanında. Hassas uyuyorsan kafeini öğleden sonra 2\'den sonra kesmeyi deneyebilirsin. Sabah kahvesini uyandıktan 60–90 dakika sonra içmek adenozinle çarpışmayı azaltır.',
    ],
  },
  {
    tag: 'stres_yonetimi',
    patterns: [
      'stresle nasıl başa çıkarım', 'stres atma', 'çok stresliyim',
      'stresi azaltmak', 'kaygı', 'anksiyete', 'endişeliyim', 'gerginim',
      'ruh halim kötü', 'motivasyonum yok',
      'panik atak', 'kaygı krizi', 'rahatlama teknikleri',
      'nefes egzersizi', 'meditasyon', 'mindfulness', 'farkındalık',
      'stres atmak', 'sakinleşmek', 'öfke kontrolü', 'duygusal yeme',
      'iş stresi', 'sınav stresi', 'tükenmişlik', 'burnout',
      'bunalıyorum', 'kafam karışık', 'çok yoruldum', 'ne yapacağımı bilmiyorum',
      'duygusal açıdan yorgunum', 'içimde bir sıkıntı var',
      'kaygılanıyorum', 'endişe verici düşünceler', 'olumsuz düşünceler',
      'kendimi kötü hissediyorum', 'moralim bozuk', 'depresif hissediyorum',
      'mutsuzum', 'neşesizim', 'keyifsizim', 'isteksizim her şeyden',
      'zihinsel yorgunluk', 'psikolojik destek', 'ne yapmalıyım',
    ],
    responses: [
      'Stres anında ilk yardım: 4-7-8 nefes tekniği (4 saniye burundan al, 7 saniye tut, 8 saniye ağızdan ver, 4 tekrar). Daha uzun vadede: düzenli hareket, dışarıda 15 dakikalık ışık, günlük tutmak ve yakın birine konuşmak güçlü etkenler. Kaygı günlük yaşamını belirgin biçimde etkiliyorsa bir sağlık profesyoneliyle görüşmek önemli.',
      'Kısa bir "topraklama" egzersizi: etrafında gördüğün 5 şey, duyduğun 4 ses, dokunduğun 3 şey, kokladığın 2 koku, tattığın 1 şey. Sinir sistemini şu ana getirir. Kronik stres ve uyku, beslenme, hareketle iç içe — biri iyileşince diğerleri de yumuşuyor.',
    ],
  },
  {
    tag: 'motivasyon',
    patterns: [
      'motivasyonum yok', 'kendimi motive edemiyorum', 'başlayamıyorum',
      'devam ettiremiyorum', 'alışkanlık edinemiyorum', 'ertelemek',
      'erteliyorum', 'disiplin yok',
    ],
    responses: [
      'Motivasyon beklemek yerine "en küçük adım" prensibi: hedefi gülünç derecede küçült. "Spor yapacağım" yerine "bugün 2 dakika yürüyeceğim". Kez kez başarmak, beynin ödül devresini eğitir ve zamanla büyür. Mükemmellik değil, tekrar yapma olasılığın önemli.',
      'Bir alışkanlığı mevcut bir rutine bağla (habit stacking): "kahvemi yaptıktan sonra 5 dakika esneyeceğim". Takvimde X koymak ya da basit bir ✔ işareti bile beyinde tutarlılık hissi yaratır. Kaçırdığın günde kendini yargılamadan ertesi gün devam etmek sürüdürülebilirliği belirler.',
    ],
  },
  {
    tag: 'bagisiklik',
    patterns: [
      'bağışıklığımı nasıl güçlendiririm', 'bağışıklık sistemi',
      'hastalanmamak için', 'immün sistem', 'vücut direnci',
      'kışın hastalanıyorum', 'c vitamini',
    ],
    responses: [
      'Bağışıklık "güçlendirme hapı" yok, ama temelleri var: (1) 7+ saat uyku, (2) her gün renkli sebze-meyve, (3) düzenli hareket, (4) stresi yönetmek, (5) yeterli D vitamini (gerekirse kan testi), (6) alkol ve sigaradan uzak durmak. C vitamini takviyesi hastalık süresini kısaltabilir ama korumuyor.',
      'Bağırsak sağlığı bağışıklığın %70\'iyle bağlantılı. Yoğurt, kefir, turşu, tarhana gibi fermente gıdalar ve lifli yiyecekler (sebze, meyve, baklagil, tam tahıl) mikrobiyotayı destekler. Antibiyotik sonrası bu özellikle önemli.',
    ],
  },
  {
    tag: 'yorgunluk',
    patterns: [
      'sürekli yorgunum', 'enerjim yok', 'yorgun hissediyorum', 'bitkinim',
      'uyansam da dinlenmiş hissetmiyorum', 'halsizlik', 'kronik yorgunluk',
    ],
    responses: [
      'Sürekli yorgunluğun birkaç yaygın sebebi: yetersiz veya kalitesiz uyku, demir/B12/D vitamini eksikliği, kan şekerinin oynaması (çok şekerli öğünler), su yetersizliği, kronik stres, hareketsizlik. İlk basamak: uyku + beslenme + hareketi gözden geçir. Bir ay içinde değişmezse kan testi istemek için hekime başvurman faydalı olur.',
      'Pratik ipuçları: güne protein ağırlıklı kahvaltıyla başla, öğlen 10 dakikalık yürüyüş yap, kafeini öğleden sonra sınırla, yatmadan önce ekranı azalt. Yorgunluk aniden ağırlaştıysa veya başka belirtiler eşlik ediyorsa (nefes darlığı, çarpıntı) hekim değerlendirmesi önemli.',
    ],
  },
  {
    tag: 'bas_agrisi',
    patterns: [
      'başım ağrıyor', 'baş ağrısı', 'migren', 'sık baş ağrısı',
      'başım zonkluyor', 'başım dönüyor',
    ],
    responses: [
      'Baş ağrısının yaygın tetikleyicileri: susuz kalmak, uyku düzensizliği, uzun ekran süresi, kafein kesilmesi, stres, aç kalmak. Önce bir bardak su + 15 dakika karanlık ve sessiz bir yerde dinlenme denenebilir. Haftada 2\'den fazla tekrarlıyorsa veya ani başlayan şiddetli ağrılarda mutlaka hekime başvurmalısın.',
      'Ani başlayan "hayatımın en şiddetli baş ağrısı", görme değişikliği, konuşma bozukluğu, güçsüzlük veya ateşle gelen baş ağrısı acil değerlendirme gerektirir. Türkiye\'deyse 112\'yi arayabilirsin. Günlük düşük yoğunluklu ağrılar için uyku, su ve stres yönetimini gözden geçir.',
    ],
  },
  {
    tag: 'sirt_bel_agrisi',
    patterns: [
      'belim ağrıyor', 'bel ağrısı', 'sırt ağrısı', 'duruşum bozuk',
      'postür', 'oturmaktan belim ağrıyor', 'boyun ağrısı',
    ],
    responses: [
      'Masa başı kaynaklı ağrılar çoğunlukla hareketsizliktendir. Her 45 dakikada bir 2 dakika ayağa kalk. Günlük 5 dakikalık esneme (kedi-deve, çocuk pozu, kalça fleksör esnetme) çoğu insanda belirgin fark yaratır. Çekirdek bölge (core) güçlendirme uzun vadede koruyucu.',
      'Ağrı yayılıyor (örn. bacağa), uyuşma veya güç kaybı eşlik ediyorsa, ya da 2 haftadan uzun sürüyorsa fizyoterapist veya hekim değerlendirmesi önerilir. Kendi kendine "yatakta dinlenme" artık önerilmiyor — hafif hareket daha iyi.',
    ],
  },
  {
    tag: 'sigara_birakma',
    patterns: [
      'sigarayı nasıl bırakırım', 'sigara bırakmak', 'sigarayı bırakmak istiyorum',
      'tütün', 'sigarayı bırakma yöntemleri',
    ],
    responses: [
      'Sigarayı bırakmanın en etkili yolu yardım almak: 171 Alo Sağlık Danışma (Türkiye) ücretsiz destek sunar, ayrıca Sigara Bırakma Poliklinikleri var. Yalnız başına bırakmada yoksunluk belirtileri (sinirlilik, dalgınlık) 2–4 hafta sürer; bu dönemde su, nefes egzersizi, kısa yürüyüş ve destek grubu işe yarar.',
      'Bırakmanın ilk 24 saatinde nabız normale döner, 2 hafta–3 ay içinde akciğer fonksiyonu %30 artar, 1 yıl sonra kalp hastalığı riski yarıya iner. Küçük motivasyonları saymak işe yarar. Nikotin bandı veya sakızı yoksunluk belirtilerini yumuşatabilir — hekim yönlendirmesiyle kullan.',
    ],
  },
  {
    tag: 'alkol',
    patterns: [
      'alkol zararlı mı', 'ne kadar alkol içilebilir', 'alkolün etkisi',
      'içki sağlık',
    ],
    responses: [
      'Güncel araştırmalar "güvenli bir alkol miktarı yoktur" diyor, ama risk miktara göre artıyor. Düşük risk için haftada 7 standart içkiyi geçmemek ve haftanın en az 2 günü alkolsüz geçirmek önerilen aralık. Gebelikte, bazı ilaç kullanımında ve belirli hastalıklarda alkol tamamen kaçınılması gereken bir şey — hekim yönlendirmesi önemli.',
    ],
  },
  {
    tag: 'vitamin',
    patterns: [
      'hangi vitaminleri almalıyım', 'vitamin takviyesi', 'multivitamin',
      'd vitamini', 'b12', 'vitamin eksikliği', 'takviye almalı mıyım',
    ],
    responses: [
      'Kural: önce besinden, sonra takviyeden. Eksiklik varsa anlamlı; rutin multivitamin çoğu sağlıklı insan için gereksiz. En sık eksiklik görülenler Türkiye\'de: D vitamini (güneşsiz kış ayları), B12 (vegan/vejetaryen ya da 50 yaş üstü), demir (özellikle menstruasyon gören kadınlar). Kan testi olmadan "her ihtimale karşı" yüksek doz almak zararlı olabilir.',
      'D vitamini özellikle Ekim–Mart arası Türkiye\'de yetersiz kalabiliyor; hekim önerisiyle 1000–2000 IU/gün yaygın bir aralık. Omega-3 (balıktan), magnezyum (yapraklı sebze, yemiş) besinden alınabilir. Yüksek doz takviyeleri hekim onayı olmadan sürdürme.',
    ],
  },
  {
    tag: 'kronik_hastalik',
    patterns: [
      'diyabet', 'şeker hastalığı', 'tansiyon', 'yüksek tansiyon',
      'kolesterol', 'tiroid', 'guatr', 'kronik hastalığım var ne yapmalıyım',
    ],
    responses: [
      'Kronik rahatsızlıklarda genel beslenme/hareket önerileri aynı kalsa da ilaç, doz ve kontrol takibi kişiye özel. Diyetini, egzersizini ya da ilacını kendi başına değiştirmemen önemli. Düzenli kontrol, kan sonuçlarını not etmek ve hekim-diyetisyen iş birliği en etkili yol. Sana özel detay veremem — hekimine danış.',
    ],
  },
  {
    tag: 'acil_durum',
    patterns: [
      'göğüs ağrım var', 'nefes alamıyorum', 'bayıldım', 'bilinç kaybı',
      'kalp krizi', 'felç belirtisi', 'kendime zarar vermek istiyorum',
      'kendime zarar vermeyi düşünüyorum', 'intihar', 'ciddi alerji',
      'anafilaksi', 'çok şiddetli ağrı',
    ],
    responses: [
      'Bu durum acil değerlendirme gerektirebilir. Türkiye\'deysen lütfen 112\'yi ara. Kendine zarar verme düşüncen varsa 182 (İntihar Önleme Danışma) veya en yakın acil servise git. Yalnız olmaman önemli — güvendiğin birine haber ver. Sohbetle devam etmek yerine şimdi yardım almak gerekiyor.',
    ],
  },
  {
    tag: 'hamilelik',
    patterns: [
      'hamilelik beslenme', 'hamileyim ne yemeliyim', 'gebelik',
      'emzirme beslenme', 'bebek beklerken',
    ],
    responses: [
      'Hamilelik ve emzirme döneminde beslenme, vitamin (özellikle folik asit, demir, D vitamini) ve egzersiz kararları kişiye özel verilmeli. Kadın doğum uzmanın ve bir beslenme uzmanı birlikte yönlendirme yapar. Genel bilgi verebilirim ama kendi kendine takviye başlatmaman önemli. Hekimine danış.',
    ],
  },
  {
    tag: 'cocuk_beslenme',
    patterns: [
      'çocuk beslenmesi', 'çocuğum yemek yemiyor', 'bebek beslenmesi',
      'çocuğa ne yedirmeli', 'ek gıdaya başlama',
    ],
    responses: [
      'Çocuk beslenmesinde ailenin tutumu "neyi yedirdiğin" kadar "nasıl yedirdiğin"le ilgili. Yemek saatlerini düzenli tutmak, ekranı kapatmak, çocuğa seçenek sunmak (iki sağlıklı seçenek arasında) işe yarıyor. Yeni bir besin ortalama 8–10 denemeden sonra kabul görebiliyor — vazgeçmemek önemli. Büyüme eğrisinde sorun varsa pediatri değerlendirmesi önceliklidir.',
    ],
  },
  {
    tag: 'yasli_saglik',
    patterns: [
      'yaşlı beslenmesi', 'yaşlılarda sağlık', 'ileri yaş',
      'anne babam yaşlı', 'yaşlılarda egzersiz',
    ],
    responses: [
      'İleri yaşta üç şey önemli: yeterli protein (kas kaybı—sarkopeni—riski), denge egzersizleri (düşmeleri önler), sosyal bağ (bilişsel sağlığa doğrudan etki). Günlük 15–20 dakikalık yürüyüş + haftada 2 gün hafif direnç egzersizi (lastik bant, hafif ağırlık) büyük fark yaratır. İlaç etkileşimleri açısından takviyeleri mutlaka hekime danışarak başlat.',
    ],
  },
  {
    tag: 'sindirim_bagirsak',
    patterns: [
      'kabızım', 'kabızlık', 'tuvalete çıkamıyorum', 'bağırsaklarım çalışmıyor',
      'şişkinlik', 'karnım şişiyor', 'gaz problemi', 'mide ekşimesi',
      'reflü', 'yemek sonrası yanma', 'hazımsızlık', 'bağırsak sağlığı',
      'probiyotik', 'mikrobiyota', 'karın ağrısı',
    ],
    responses: [
      'Sindirim sorunlarında temel çerçeve: (1) günde en az 25–30g lif (tam tahıl, baklagil, sebze, meyve), (2) yeterli su (lif susuz çalışmaz, kabızlığı artırır), (3) düzenli hareket — kısa yürüyüş bile bağırsak hareketini uyarır, (4) yoğurt/kefir/turşu gibi fermente gıdalar. Hızlı yemek yemek, çok çiğ sebze veya çok tatlı/yağlı öğünler şişkinliği tetikleyebilir.',
      'Reflü için: yatmadan 3 saat önce yemeği kes, porsiyonu küçült, asitli-yağlı-baharatlı yiyecekleri ve kafein-alkolü azalt, yatarken üst gövdeyi hafif yüksek tut. Kabızlıkta: sabah aç karnına ılık su + 1 kivi veya 2 kuru erik çoğu insanda işe yarar. Belirtiler 2 haftadan uzun sürüyor, kilo kaybı, dışkıda kan veya gece uyandıran ağrı eşlik ediyorsa mutlaka hekime başvur.',
    ],
  },
  {
    tag: 'kadin_sagligi_regl',
    patterns: [
      'regl', 'adet', 'adet dönemi', 'regl ağrısı', 'adet sancısı', 'kramp',
      'regl krampı', 'adetim düzensiz', 'regl düzensiz', 'adetim gecikti',
      'pms', 'adet öncesi sendrom', 'premenstrüel', 'menstruasyon',
      'regl döneminde yorgunluk', 'kadın sağlığı', 'menopoz',
      'sıcak basması', 'hormonal denge', 'kistik yumurtalık', 'pcos',
    ],
    responses: [
      'Regl döneminde yaygın şikayetler için pratik destekler: (1) karnına sıcak uygulama (termofor) kramplarda etkili, (2) düzenli yürüyüş ve hafif esneme (özellikle yoga) ağrıyı azaltabilir, (3) magnezyum açısından zengin besinler (koyu yeşil yapraklı sebze, badem, muz, bitter çikolata) ve omega-3 (balık, ceviz) PMS belirtilerini yumuşatabilir, (4) kafein ve tuzu azaltmak ödem ve göğüs hassasiyetine iyi gelir, (5) dönem başı yorgunluk doğal — kendine bu günlerde biraz daha alan tanı. Ağrı günlük işleyişini bozuyorsa veya sürekli artıyorsa jinekoloji değerlendirmesi önemli.',
      'Düzensiz adet, çok yoğun kanama, 7 günden uzun süren adet, siklus dışı kanama, şiddetli ağrı veya ani kilo/tüylenme değişiklikleri hormonal bir dengesizliğin (PCOS, tiroid, vb.) işareti olabilir — kan tahlili ve jinekolog değerlendirmesi önerilir. Kendi başına hormon takviyesi, bitkisel karışım veya ağrı kesici dozu artırma yerine hekimle plan yapmak güvenli yol. Menopoz döneminde kalsiyum-D vitamini, direnç egzersizi ve uyku hijyeni özellikle önemli.',
    ],
  },
  {
    tag: 'cikolata',
    patterns: [
      'çikolata sağlıklı mı', 'çikolata zararlı mı', 'çikolata yemeli miyim',
      'bitter çikolata', 'sütlü çikolata', 'çikolata faydaları',
      'çikolata hakkında', 'kakao', 'günde kaç kare çikolata',
      'çikolata kilo aldırır mı', 'beyaz çikolata',
    ],
    responses: [
      'Bitter çikolata (%70 ve üzeri kakao) ölçülü miktarda tüketildiğinde antioksidanlar (flavonoidler), magnezyum ve demir içerir; ruh haline ve kalp damar sağlığına katkısı araştırmalarla destekleniyor. Günde 1–2 kare (10–20g) makul bir aralık. Sütlü ve beyaz çikolatada şeker ve doymuş yağ baskın, faydalı bileşen az — tatlı isteğini karşılar ama "sağlıklı" bir seçim değil. Çikolatayı yemek olarak değil, keyif molası olarak düşünmek sürdürülebilirliği artırır.',
      'Çikolatanın kendisi ne tamamen sağlıklı ne de düşman. Kakao oranı yükseldikçe (minimum %70) faydalı bileşen artar, şeker azalır. Fıstık ezmesi + bitter çikolata, meyve + bitter çikolata gibi eşleşmeler hem tatlı isteğini karşılar hem lif-protein içerir. Her gün bir avuç karışık yemiş + 1 kare bitter, tatlı krizini yönetmek için iyi bir rutin olabilir.',
    ],
  },
  {
    tag: 'fast_food',
    patterns: [
      'fast food', 'hamburger', 'pizza', 'kızartma', 'patates kızartması',
      'fast food sağlıklı mı', 'ara sıra fast food', 'döner',
      'fast food yemeli miyim', 'hazır yemek', 'işlenmiş gıda',
      'paketli yiyecek', 'cips', 'kola',
    ],
    responses: [
      'Fast food aslında tek bir sorun değil; kalori yoğunluğunun çok yüksek, lif ve mikro besinlerin çok düşük olması asıl mesele. Haftada 1 öğün geçmek çoğu insan için gerçekçi; haftada 3+ öğün olduğunda kilo, kan yağları ve enerji dalgalanmaları belirgin hale geliyor. Giderken: yanına salata al, içeceği gazlı yerine ayran/su yap, menü boyutunu küçült, ketçap-mayonez ekstrasını atla. Küçük ayarlar bile büyük fark yaratır.',
      'İşlenmiş gıdaların sorunu sadece kalori değil — ultra-işlenmiş gıdalar (cips, hazır soslar, paketli tatlılar, şekerli içecekler) iştah düzenleyen hormonları bozuyor, aynı kaloriyi ev yemeğinden almak kadar tok tutmuyor. "Yasak" listesi yerine "evde daha az tut" kuralı pratik: evde yoksa krizde bir şey arayıp bulma eşiği yükseliyor. Ara sıra dışarıda yemek sorun değil; her gün yemek sorun.',
    ],
  },
  {
    tag: 'kirmizi_et',
    patterns: [
      'kırmızı et', 'et yemeli miyim', 'et sağlıklı mı', 'et zararlı mı',
      'ne kadar et yemeli', 'biftek', 'kıyma', 'şarküteri', 'sucuk',
      'sosis', 'salam', 'işlenmiş et', 'et tüketimi',
    ],
    responses: [
      'Kırmızı et iyi bir demir, B12, çinko ve protein kaynağı. Dünya Sağlık Örgütü haftada 350–500g\'ı (pişmiş ağırlık) geçmemeyi öneriyor. İşlenmiş etler (sucuk, salam, sosis, pastırma) farklı kategoride — koruyucular ve tuz nedeniyle haftada birkaç porsiyonla sınırlı tutmak daha güvenli. Pişirme yöntemi de önemli: haşlama/fırın, mangal/kızartmadan daha iyi (yüksek ısıda oluşan bileşikler sorun yaratabiliyor).',
      'Eti tamamen kesmek şart değil; miktar ve çeşitlilik önemli. Haftanın 2–3 öğününü balık, 2 öğününü baklagil (mercimek, nohut, fasulye), kalanını kümes hayvanı/kırmızı et yapmak iyi bir denge. Kırmızı et azaltmak istiyorsan "etsiz pazartesi" gibi küçük başlangıçlar işe yarar.',
    ],
  },
  {
    tag: 'meyve_sebze',
    patterns: [
      'meyve yemeli miyim', 'meyve şekerli mi', 'ne kadar meyve',
      'günde kaç meyve', 'sebze faydaları', 'mevsim meyvesi',
      'meyve suyu', 'taze sıkılmış meyve suyu', 'kurutulmuş meyve',
      'yeşillik', 'yapraklı sebze', 'çiğ sebze mi pişmiş mi',
    ],
    responses: [
      'Günde 5 porsiyon sebze+meyve iyi bir hedef (3 porsiyon sebze + 2 porsiyon meyve). Bir porsiyon = 1 orta meyve veya 1 kâse çiğ/pişmiş sebze. Meyvedeki şeker lifiyle birlikte geldiği için meyve suyundan farklı — bir bardak portakal suyu 3–4 portakalın şekerini verir ama lifini vermez. Meyveyi bütün olarak yemek her zaman daha iyi. Renk çeşitliliği (kırmızı domates, yeşil ıspanak, mor lahana, turuncu havuç) farklı mikro besin almayı sağlar.',
      'Çiğ ve pişmiş sebzenin ikisinin de avantajı var. Çiğ sebzeler C vitamini ve bazı enzimleri korur; pişirme ise likopen (domates), beta-karoten (havuç) gibi bileşiklerin emilimini artırır. İkisini de karıştırmak en iyisi. Kurutulmuş meyveyi küçük miktarda (bir avuç) ve lif/protein yanında (yoğurt, yemiş) tüketmek daha dengeli.',
    ],
  },
  {
    tag: 'karbonhidrat',
    patterns: [
      'karbonhidrat', 'karb', 'ekmek yemeli miyim', 'pirinç',
      'makarna', 'patates', 'glisemik indeks', 'tam tahıl',
      'beyaz ekmek', 'esmer pirinç', 'bulgur', 'yulaf',
      'karbonhidrat kilo aldırır mı',
    ],
    responses: [
      'Karbonhidrat düşman değil; önemli olan türü ve miktarı. İşlenmiş rafine karbonhidratlar (beyaz ekmek, beyaz un, şekerli hamur işleri) kan şekerini hızla yükseltir ve düşürür — bu da açlık ve yorgunluk döngüsü yaratır. Tam tahıllar (bulgur, yulaf, esmer pirinç, tam buğday ekmeği, karabuğday, kinoa) lif ve mikro besin içerir, daha uzun tok tutar. Her öğünde avuç içi büyüklüğünde bir porsiyon makul bir aralık.',
      '"Patates kilo aldırır" efsanesi değil pişirme ve porsiyon mesele. Haşlanmış veya fırında patates lifli ve besleyici; kızartma veya cips fazla yağ ve tuz ekler. Pilavı bulgurla, beyaz ekmeği tam tahıllı ekmekle, makarnayı tam tahıllı makarnayla değiştirmek kademeli bir iyileştirme. Hepsini birden bırakmak gerekmiyor.',
    ],
  },
  {
    tag: 'sut_urunleri',
    patterns: [
      'süt', 'süt içmeli miyim', 'yoğurt', 'peynir', 'kefir',
      'laktoz intoleransı', 'süt zararlı mı', 'bitkisel süt',
      'badem sütü', 'yulaf sütü', 'kalsiyum', 'süt ürünleri',
    ],
    responses: [
      'Süt ürünleri kalsiyum, protein, B12 ve D vitamini (takviyeli olanlar) açısından değerli. Günde 2–3 porsiyon (1 porsiyon = 1 bardak süt / 1 kâse yoğurt / 2 dilim peynir) çoğu yetişkin için iyi bir aralık. Tam yağlı mı yarım yağlı mı tartışması bireysel — tam yağlının son araştırmalarda zararlı bulunmadığı belirtiliyor; günlük kaloriye ve zevke göre seç.',
      'Laktoz intoleransın varsa yoğurt, kefir, olgunlaşmış peynirler (eski kaşar, parmesan) genellikle sorun yaratmaz çünkü fermantasyon laktozu azaltır. Bitkisel sütler (badem, yulaf, soya) laktozsuz alternatif ama kalsiyum ve protein içeriği değişir — etikete bak, kalsiyum eklenmiş olanları seç. İnek sütüne alerjisi olan çocuklarda mutlaka pediatri değerlendirmesi gerekir.',
    ],
  },
  {
    tag: 'kahve',
    patterns: [
      'kahve', 'günde kaç kahve', 'kahve zararlı mı', 'kahve faydalı mı',
      'türk kahvesi', 'filtre kahve', 'espresso', 'kahve mide',
      'kafeinsiz kahve', 'sabah kahvesi', 'kahve içmeli miyim',
    ],
    responses: [
      'Sağlıklı yetişkinlerde günde 3–4 fincan (300–400mg kafein) güvenli kabul ediliyor. Kahvenin antioksidan içeriği, karaciğer sağlığı ve Tip 2 diyabet riski üzerinde olumlu etkileri araştırmalarla destekleniyor. Dikkat edilecekler: aç karnına (reflü/mide hassasiyeti), öğleden sonra geç içmek (uyku), çok şeker/krema eklemek (kalori). Hamilelikte günde 200mg (2 fincan) altında kalınması öneriliyor.',
      'Türk kahvesi, espresso ve filtre kahvenin kafeini çok farklı: tek shot espresso ~60mg, bir fincan Türk kahvesi ~50mg, bir büyük Americano ~150mg. Kahvenin kendisinin zararı yok; problem genellikle yanındakiler (şeker, aromalı şuruplar) veya miktar. Kalp çarpıntısı, kaygı artışı, uyku bozukluğu varsa miktarı düşürmek mantıklı.',
    ],
  },
  {
    tag: 'intermittent_fasting',
    patterns: [
      'aralıklı oruç', 'intermittent fasting', 'if', '16 8',
      'oruç tutmak', 'öğün atlamak', 'aç kalmak', 'yemek yemeden durmak',
      'ne zaman yesem', 'sabah kahvaltı yapmasam',
    ],
    responses: [
      'Aralıklı oruç (en yaygını 16:8 — 16 saat yememe, 8 saatlik yeme penceresi) bazı insanlarda kilo ve metabolik parametrelerde iyileşme sağlıyor. Ancak herkese uygun değil: hamile/emziren, yeme bozukluğu geçmişi olan, diyabet ilacı kullanan, 18 yaş altı ve zorlu fiziksel iş yapanlar için önerilmez. Önemli olan yeme penceresinde kalite — "istediğin kadar her şey" yaklaşımı faydayı iptal eder.',
      'Kahvaltıyı atlamak başlı başına "zararlı" değil; önemli olan günlük toplam. Eğer sabah açlığın yoksa ve öğle öğününü sağlıklı yapıyorsan bir sorun yok. Ama sabah atlayıp öğlen fast food, atıştırmalık ve tatlıya yüklenmek net zarar verir. Vücudunu dinlemek + kaliteyi korumak pratik kural.',
    ],
  },
  {
    tag: 'ekran_suresi',
    patterns: [
      'ekran süresi', 'telefon kullanımı', 'çok telefona bakıyorum',
      'dijital detox', 'mavi ışık', 'telefon uyku', 'ekrandan uzak',
      'göz yorgunluğu', 'bilgisayar başında göz',
    ],
    responses: [
      '20-20-20 kuralı göz yorgunluğu için işe yarar: her 20 dakikada bir, 20 saniye, 20 fit (yaklaşık 6 metre) uzağa bak. Ekran parlaklığını ortam ışığına eşitle, gözden en az bir kol mesafesinde tut. Yatmadan 1 saat önce ekranları kesmek uyku kalitesini belirgin biçimde artırır — mavi ışık filtresi işe yarıyor ama ekran süresinin kendisi uyarıcı.',
      'Telefona bakma süresini azaltmak için: bildirimleri sessize al (özellikle sosyal medya), yatak odasından telefonu çıkar, gri tonlama moduna geç (dopamin cazibesi azalır), belirli saatlerde kullanım limiti koy (iOS Screen Time / Android Digital Wellbeing). "Boşluk anlarını telefona değil, kısa bir nefese veya pencereden bakmaya ayır" denemeye değer bir alışkanlık.',
    ],
  },
  {
    tag: 'alkol_tuketimi',
    patterns: [
      'alkol', 'bira', 'şarap', 'içki', 'rakı', 'alkolün etkisi',
      'alkol tüketimi', 'alkol kesmek', 'alkolü azaltmak',
    ],
    responses: [
      'Güncel araştırmalar "güvenli bir alkol miktarı yoktur" yönünde — risk miktarla doğru orantılı artıyor. Düşük risk için erkeklerde haftada 14, kadınlarda 7 standart içkiyi geçmemek ve haftanın en az 2 günü alkolsüz geçirmek önerilen aralık. Hamilelikte, bazı ilaçlarla ve karaciğer/pankreas hastalıklarında alkol tamamen kaçınılması gereken bir şey. Kırmızı şarap "sağlıklı" imajı araştırmalarda destek bulmuyor — faydanın alkolden değil üzümden geldiği düşünülüyor.',
    ],
  },
  {
    tag: 'diyetisyen_perspektif',
    patterns: [
      'diyetisyen ne der', 'beslenme uzmanı tavsiyesi', 'diyet önerisi',
      'diyetisyenden ipucu', 'diyet planı', 'beslenme planı',
      'diyetisyen gözüyle', 'profesyonel beslenme tavsiyesi',
      'kişiye özel diyet', 'makro besin', 'kalori hesabı', 'kalori ihtiyacı',
    ],
    responses: [
      'Bir diyetisyen önce "plan" değil "resim" çizer: 3-7 günlük beslenme günlüğünü tutmanı ister, ne, ne zaman, neyle, hangi ortamda yediğin gözden geçirilir. Kilo, boy, aktivite, uyku, stres ve varsa kan tahlili üzerinden günlük kalori + makro (protein/yağ/karbonhidrat) hedefi çıkarır. "Yeme davranışı" çoğu zaman besinden daha önemli — açlık skoru, duygusal tetikleyiciler ve porsiyon farkındalığı ilk adımlar. Hızlı sonuç için verilen diyetler %95 vakada geri alınır; sürdürülebilir, esnek bir plan tercih edilir.',
      'Diyetisyenin temel kuralları: (1) her öğüne bir protein ekle (yumurta/yoğurt/baklagil/et/balık), (2) tabağın yarısı sebze, (3) tam tahılı rafineye tercih et, (4) sıvıyı gün içine yay, (5) "yasak" liste değil "ekleme" liste yap. Kilo verme için haftalık 0.5-1 kg sürdürülebilir hedef, günde 300-500 kcal açık yeterli — daha fazlası kas kaybı demek.',
    ],
  },
  {
    tag: 'spor_kocu_perspektif',
    patterns: [
      'spor koçu tavsiyesi', 'antrenör ne der', 'kişisel antrenör',
      'ne tür egzersiz yapmalıyım', 'program önerisi', 'fitness programı',
      'kas yapmak', 'kas kütlesi artırma', 'bulk', 'cut',
      'haftada kaç gün spor', 'split program',
    ],
    responses: [
      'Bir spor koçunun yaklaşımı: önce hareket kalitesi (form), sonra yoğunluk, sonra hacim. Hiç başlangıç yoksa haftada 2 gün tam vücut direnç + 2 gün 20-30 dakika kardio iyi bir giriş. 6 temel hareket: squat, kalça menteşesi (deadlift), itiş (şınav/bench), çekiş (row/kürek), taşıma (farmer carry), kalça köprüsü. Her hareketi 2-3 set, 8-12 tekrar. Her hafta azıcık artır — tekrar, ağırlık ya da set. "Progressive overload" (kademeli yüklenme) kas için tek şart.',
      'Kas için üçlü: antrenman + protein + uyku. Günde kg başına 1.6-2g protein, 7+ saat uyku, haftada en az 10 "etkili set" kas grubu başına. "Bulk" dönemi günde 200-400 kcal fazla, "cut" dönemi 300-500 kcal açık. Ağırlık kaldırırken ağrı varsa ara ver — ayrımlar: iyi zorlanma (tutmak zor ama kontrol var) vs. yaralanma sinyali (ani keskin ağrı, şişlik).',
    ],
  },
  {
    tag: 'psikolog_perspektif',
    patterns: [
      'psikolog destek', 'terapi', 'psikiyatr', 'ruh sağlığı',
      'psikolojik destek', 'mental sağlık', 'depresyon yardım',
      'anksiyete tedavi', 'terapiye gitmek', 'psikolog ne yapar',
      'kendimi kötü hissediyorum', 'ruh halim bozuk',
    ],
    responses: [
      'Psikolog ne ilaç yazar ne tanı koyar (bu psikiyatrın işi), onun aracı konuşma terapisi — en kanıt tabanlısı Bilişsel Davranışçı Terapi (BDT/CBT). İlk 1-3 seans "tanışma ve değerlendirme": sorun ne, ne zaman başladı, hayatındaki hangi alanları etkiliyor. Sonra haftada 1 seans, genellikle 8-20 seans arası bir süreç. Terapiye gitmek "zayıflık" değil, araç kullanma becerisi. Zihinsel sağlık uzmanı aramak için TPD (Türk Psikologlar Derneği) üye listesine veya sosyal güvenlik kapsamında aile hekimi yönlendirmesine başvurabilirsin.',
      'Psikolog gözüyle pratik ipuçları: (1) duygu ile düşünceyi ayırt et — "yarın başaramayacağım" bir düşünce, "endişeliyim" bir duygu. İkisi farklı; düşünceler sorgulanabilir. (2) Kaçınma sorunu büyütür; küçük maruz kalma (gradual exposure) kaygıyı azaltır. (3) Uyku-beslenme-hareket ruh halinin temeli; bunlar bozuksa terapi yalnız çözemez. (4) Kendini sürekli üzgün, umutsuz hissediyor ya da intihar düşüncesi varsa mutlaka psikiyatra git — bu ilaç gerekebilir demek değil, güvenli değerlendirme demek.',
    ],
  },
  {
    tag: 'fizyoterapi_perspektif',
    patterns: [
      'fizyoterapist', 'fizik tedavi', 'fizyoterapi',
      'kaslar ağrıyor', 'eklem ağrısı', 'omuz ağrısı', 'diz ağrısı',
      'postür bozukluğu', 'skolyoz', 'duruş bozukluğu',
      'spor yaralanması', 'burkulma', 'tendinit',
    ],
    responses: [
      'Fizyoterapist ağrıya değil, ağrının altındaki hareket paternine bakar. Değerlendirme: hareket açıklığı, kas kuvveti, denge, postür testleri. Tedavi: manuel terapi (elle mobilizasyon), egzersiz reçetesi, yaşam tarzı düzenleme. "Ağrı çekiyorum, dinlensem geçer" yaklaşımı çoğunlukla işe yaramaz — doğru hareket iyileştirir, hareketsizlik kronikleştirir. Tipik bel ağrısı 2-6 haftalık egzersiz programıyla belirgin düzelir; cerrahi son seçenek.',
      'Önleyici fizyoterapi ipuçları: (1) Masa başında saatte 2-3 dakika ayağa kalk, (2) haftada 2 kez temel esneme (hamstring, kalça fleksör, göğüs), (3) çekirdek (core) güç çalış — plank 30 saniye × 3 set yeterli giriş, (4) ayakkabı seç: yürüyüşe göre destek, spora göre amortisman, (5) ağır bir şey kaldırırken belden değil kalçadan eğil. Spor yaralanmasında ilk 48 saat RICE (Rest-Ice-Compression-Elevation), sonra erken aktif hareket.',
    ],
  },
  {
    tag: 'dahiliye_perspektif',
    patterns: [
      'dahiliye', 'iç hastalıkları', 'genel kontrol', 'yıllık check up',
      'tahlil yaptırmak', 'kan testi', 'hemogram', 'rutin muayene',
      'genel sağlık kontrolü', 'tam kan sayımı', 'tiroid testi',
      'karaciğer testleri', 'böbrek testleri',
    ],
    responses: [
      'Yetişkin check-up için makul bir temel panel: tam kan sayımı (hemogram), açlık kan şekeri + HbA1c, tam lipid profili (LDL/HDL/trigliserit), karaciğer (ALT/AST), böbrek (kreatinin, üre), tiroid (TSH), D vitamini, B12, demir (ferritin), tam idrar tahlili, tansiyon ölçümü. 40 yaş üstü: EKG, bazal mamografi (kadın), PSA (erkek), ayrıca dışkıda gizli kan. Semptom yoksa 1-2 yılda bir yeterli; kronik hastalık varsa hekimin söylediği sıklıkta.',
      'Tahlil sonuçlarını kendi başına yorumlamaktan kaçın — tek değerin dışında olması değil, bütün resim önemli. Örn. hafif yüksek kolesterol + düşük HDL + obezite + hareketsizlik, aynı değerin tek başına olmasından çok daha riskli. Dahiliye hekimi sorunu "sistem" üzerinden çözer: aile öyküsü, yaşam tarzı, mevcut ilaçlar, belirtiler. Kendi başına vitamin yüklemek yerine önce ne eksik görmek doğru yol.',
    ],
  },
  {
    tag: 'kardiyoloji_perspektif',
    patterns: [
      'kalp sağlığı', 'kardiyoloji', 'çarpıntı', 'göğüs sıkışması',
      'yüksek tansiyon', 'hipertansiyon', 'düşük tansiyon', 'tansiyon ilacı',
      'ekg', 'efor testi', 'kalp krizi riski', 'kalp hastalığı',
      'kolesterol yüksek', 'ldl yüksek',
    ],
    responses: [
      'Kalp sağlığının 7 temel sütunu (American Heart Association "Life\'s Essential 8"): (1) sağlıklı beslenme — Akdeniz diyeti örnek, (2) düzenli fiziksel aktivite — haftada 150 dk orta şiddet, (3) sigarasızlık, (4) yeterli uyku — 7-9 saat, (5) sağlıklı kilo — bel çevresi erkekte <94cm, kadında <80cm, (6) kontrollü kan şekeri — HbA1c <5.7, (7) kontrollü kolesterol — LDL <130, (8) normal tansiyon — <120/80. 40 yaş üzeri yılda bir temel panel ve tansiyon takibi önerilir.',
      'Çarpıntı, nefes darlığı, efor sırasında göğüs sıkışması, kolda/çeneye vuran ağrı — bu belirtileri tek başına değerlendirme, kardiyoloğa git. EKG + efor testi + ekokardiyografi çoğu soruyu yanıtlar. Tansiyon ilacı kendi başına kesilmez, ilaca başlanmazsa da bir sabah tansiyonun yüksek olması tanı değildir — 2-4 haftalık ev ölçümü ortalaması değerlendirilir. Tuzu azaltmak (günde 5g altı), hareket ve kilo verme ilaç dozunu belirgin düşürür.',
    ],
  },
  {
    tag: 'dermatoloji_perspektif',
    patterns: [
      'cilt sağlığı', 'dermatoloji', 'cilt bakımı', 'sivilce', 'akne',
      'egzama', 'sedef', 'kuru cilt', 'yağlı cilt', 'cilt lekesi',
      'güneş koruyucu', 'spf', 'saç dökülmesi', 'kepek', 'ben kontrolü',
    ],
    responses: [
      'Günlük cilt rutini için minimum üç adım: (1) sabah: nazik temizleyici + nemlendirici + SPF 30+ güneş koruyucu (kış dahil her gün); (2) akşam: temizleyici + nemlendirici, haftada 2-3 gece hafif eksfoliasyon (AHA/BHA) veya niyasinamid serumu. Pahalı ürün değil, tutarlılık önemli. Retinol yalnızca akşam, güneş korumasıyla birlikte. Sivilceye diş macunu / alkol / sık sabun tersine iritasyon yaratır.',
      'Yeni çıkan bir ben, hızla büyüyen leke, iyileşmeyen yara, şekil/renk değiştiren ben mutlaka dermatolojide değerlendirilmeli (ABCDE kuralı: Asymmetry, Border, Color, Diameter, Evolving). Egzama, sedef, orta-şiddetli akne reçeteli tedavi ister — internetteki "doğal çözümler" çoğu zaman gecikme yaratır. Saç dökülmesi 3 aydan uzun sürüyor ya da yamalı şekilde ise tiroid / demir / ferritin / çinko tahlili + dermatoloji değerlendirmesi.',
    ],
  },
  {
    tag: 'goz_dis_sagligi',
    patterns: [
      'göz sağlığı', 'göz muayenesi', 'gözlük', 'lens', 'miyop',
      'hipermetrop', 'astigmat', 'göz kuruluğu', 'katarakt',
      'diş sağlığı', 'diş fırçalama', 'diş ipi', 'diş hekimi',
      'diş taşı', 'çürük', 'dişlerim sararmış', 'diş eti kanaması',
    ],
    responses: [
      'Göz: Yetişkinler için 2 yılda bir tam göz muayenesi (40 yaş üstü yılda bir — glokom, katarakt kontrolü). Ekran kullanımında 20-20-20 kuralı ve yapay gözyaşı kuruluk için faydalı. Çocuklarda 1-3-6 yaş rutin kontrolleri kritik. Ani görme kaybı, ışık çakmaları, yüzer noktalar acil değerlendirme gerektirir.',
      'Diş: Günde 2 kez 2 dakika floridli diş macunuyla fırçalama + her gün diş ipi + 6 ayda bir diş hekimi kontrolü (ağız sağlığı değerlendirmesi + gerekirse detartraj). Diş eti kanaması "normal" değil — iltihabın işareti. Asitli içecekleri (gazoz, meyve suyu) bardağın içinde pipetle içip sonra ağzı suyla çalkalamak minede aşınmayı azaltır. Dişleri kanla, baharatlı yemeklerle değil de yaşlanmayla sararıyorsa hekimle beyazlatma seçeneği konuşulabilir.',
    ],
  },
  {
    tag: 'kilo_alma',
    patterns: [
      'kilo almak istiyorum', 'nasıl kilo alırım', 'zayıfım kilo alamıyorum',
      'çok zayıfım', 'kilo almak için ne yemeliyim', 'kilo alma önerisi',
      'kas kazanmak', 'kas yapmak istiyorum', 'vücut geliştirme',
      'ince olduğum için dert ediyorum', 'kilo almak zor', 'yesem de almıyorum',
      'hızlı metabolizma', 'hiç kilo almıyorum', 'underweight',
    ],
    responses: [
      'Sağlıklı kilo alma için: (1) günde 300–500 kcal fazla al (küçük ve sık öğünlerle), (2) her öğünde bol protein (yumurta, yoğurt, baklagil, et, balık), (3) sağlıklı yağlar ekle (fıstık ezmesi, avokado, zeytinyağı, ceviz), (4) haftada 2–3 kez direnç antrenmanı (kalori yağ değil kas olarak gitsin). Hedef haftada 0.25–0.5 kg artış.',
      'Yoğun egzersiz yapmadan kilo almak zordur — kaslanmadan gelen kilo çoğunlukla yağ. Protein tozları (whey) pratik ek kaynak; her öğüne 1 yemek kaşığı fıstık ezmesi veya avokado eklemek kalorisiz hissettirir ama katkı sağlar. Tiroid ve hormon tahlili yaptırıp bir şey çıkmıyorsa strateji ve sabır gerekiyor. Diyetisyen yönlendirmesi bireysel plan için çok daha etkili.',
    ],
  },
  {
    tag: 'soguk_algınlıgı_grip',
    patterns: [
      'soğuk algınlığı', 'nezle', 'burnumu çekiyorum', 'hapşırıyorum',
      'grip oldum', 'ateşim var', 'öksürüyorum', 'boğazım ağrıyor',
      'hasta oldum', 'hasta hissediyorum', 'hastalandım',
      'akmı var', 'burun akıntısı', 'tıkandı burnum', 'öksürük',
      'kuru öksürük', 'balgamlı öksürük', 'bronşit',
      'ne içmeliyim hasta olunca', 'iyileşmek için ne yapmalıyım',
    ],
    responses: [
      'Soğuk algınlığında hızlanmak için: (1) çok sıvı (su, ıhlamur/zencefilli çay, az şekerli limonlu ılık su), (2) bol istirahat (vücudun 7+ saat uyku alırken en güçlü savunmasını yapar), (3) hafif sıcak yemekler (tavuk çorbası mucize değil ama anti-inflamatuar etkisi araştırılmış), (4) burun nemli tut — tuzlu su spreyi ya da buhar nefesi. Çoğu soğuk algınlığı 7–10 günde viral olarak geçer; antibiyotik bu durumda işe yaramaz.',
      'Öksürüğü yatıştırmak için: bal (1 yaş üstü), ıhlamur + zencefil + limon çayı, havayı nemli tut (nemlendirici cihaz). Ateş 38.5°C üzerinde ve semptomlar 10 günden uzun sürüyorsa, nefes darlığı veya şiddetli göğüs ağrısı eşlik ediyorsa hekim. Çocuklarda 3 ay altı her ateş acil değerlendirme gerektirir.',
    ],
  },
  {
    tag: 'spor_beslenme',
    patterns: [
      'spordan önce ne yemeliyim', 'egzersiz öncesi beslenme',
      'antrenman öncesi yemek', 'spordan sonra ne yemeliyim',
      'egzersiz sonrası beslenme', 'antrenman sonrası yemek',
      'spor sırasında ne içmeliyim', 'spor içeceği', 'enerji içeceği',
      'kreatinin', 'bcaa', 'whey protein ne zaman içilmeli', 'protein tozu',
      'spor takviyesi', 'pre workout', 'kas ağrısı egzersiz sonrası',
    ],
    responses: [
      'Egzersiz öncesi (1–3 saat önce): sindirimi kolay karbonhidrat + orta protein. Örnek: yulaf + yoğurt, muz + fıstık ezmesi, tam buğday tost + yumurta. 30 dakika içindeyse çok hafif tut — muz veya hurma yeterli. Hidrasyona dikkat: antrenmandan 2 saat önce 500ml su iç.',
      'Egzersiz sonrası (30–60 dk içinde): 20–30g protein + biraz karbonhidrat. Yoğurt + meyve, protein tozu + muz, yumurta + tam buğday ekmek. Protein tozu (whey) işe yarar ama zorunlu değil — yoğurt, peynir, yumurta da olur. BCAA çoğu insan için gereksiz (yeterli protein alınıyorsa). Kreatin ise araştırmalarla desteklenen, güvenli, güç ve toparlanmaya katkı sağlayan birkaç takviyeden biri.',
    ],
  },
  {
    tag: 'kilo_bmi',
    patterns: [
      'bmi nedir', 'vücut kitle indeksi', 'ideal kilo', 'ideal kilom ne olmalı',
      'kaç kilo olmalıyım', 'kilom normal mi', 'şişman mıyım',
      'obez miyim', 'fazla kiloluyum', 'kilo ölçümü', 'boy kilo oranı',
    ],
    responses: [
      'BMI (Vücut Kitle İndeksi) = kilo(kg) / boy²(m). Örn. 70 kg 1.75 m → 70/3.0625 ≈ 22.9. Sınıflar: <18.5 zayıf, 18.5–24.9 normal, 25–29.9 fazla kilolu, ≥30 obez. Önemli sınır: BMI vücut yağını doğrudan ölçmez — sporcu kas kütlesinden dolayı yüksek çıkabilir. Bel çevresi (erkekte <94 cm, kadında <80 cm) genellikle sağlık riskini daha iyi gösterir.',
      'İdeal kilo tek bir sayı değil, aralıktır. 70 kg erkek için değil, beden kompozisyonu (kas/yağ oranı), enerji düzeyi ve sağlık göstergeleri (kan basıncı, kan şekeri, kolesterol) birlikte değerlendirilir. BMI tek başına yeterli bir kriter değil; hekim veya diyetisyen değerlendirmesi daha doğru resim verir.',
    ],
  },
  {
    tag: 'zihin_saglik_genel',
    patterns: [
      'zihin sağlığı', 'mental sağlık nasıl korunur', 'kendimi iyi hissetmek',
      'mutlu olmak', 'pozitif düşünmek', 'olumlu olmak',
      'nefes almayı bilmek', 'farkındalık', 'şu an yaşamak',
      'içsel huzur', 'kendini sevmek', 'öz güven', 'öz saygı',
      'kendimi değersiz hissediyorum', 'kimse beni anlamıyor', 'yalnız hissediyorum',
      'sosyal kaygı', 'utangaçlık', 'kendini ifade edememe',
    ],
    responses: [
      'Zihin sağlığını korumak için günlük küçük uygulamalar: (1) sabah 5 dakika sessizce otur veya nefes egzersizi yap, (2) günde bir kez dışarı çık ve doğal ışık al, (3) günlük yüksek sesle kendine bir olumlu şey söyle, (4) gece yatmadan üç şükran yaz, (5) haftalık en az 1 anlamlı sosyal temas (kahve, yürüyüş, arama). Bunlar küçük ama araştırmalarla desteklenen ruh hali düzenleyiciler.',
      'Kendini değersiz veya anlaşılmamış hissetmek zaman zaman herkeste olur; ama bu his haftalar boyunca devam ediyorsa ve günlük işleyişini bozuyorsa yalnız taşıman gerekmiyor. Bir psikolog veya güvenilir bir kişiyle konuşmak hem destek hem de perspektif sunar. Bu konuda Türkiye\'de TPD (Türk Psikologlar Derneği) üye listesi, online terapi platformları veya aile hekimi yönlendirmesiyle başlayabilirsin.',
    ],
  },
  {
    tag: 'saglik_genel_soru',
    patterns: [
      'sağlıklı yaşam nedir', 'sağlıklı olmak ne demek', 'sağlık için ne yapmalıyım',
      'sağlıklı yaşam önerileri', 'iyi yaşam için öneriler',
      'sağlıklı olmak nasıl', 'ne yaparsam sağlıklı olurum',
      'günlük sağlık rutini', 'sabah rutini', 'akşam rutini',
      'sağlıklı alışkanlıklar', 'günlük alışkanlıklar sağlık',
      'yaşam tarzı değiştirmek', 'sağlıklı yaşama geçmek',
      'nereden başlamalıyım', 'ilk adım ne olmalı',
    ],
    responses: [
      'Sağlıklı yaşamın beş temel direği: (1) Beslenme — çeşitli, işlenmemiş, lif açısından zengin; (2) Hareket — haftada 150 dk orta şiddet aktivite; (3) Uyku — düzenli 7–9 saat; (4) Stres yönetimi — dinlenme, sosyal bağ, hobiler; (5) Toplumsal sağlık — anlamlı ilişkiler ve amaç hissi. Hepsini birden değiştirmeye çalışmak ezici olabilir. Hangisi en kötü durumda? Oradan başla.',
      'Sabah rutini için 3 basit adım: (1) uyanır uyanmaz telefona bakma, 5 dakika sessizce otur veya nefes al; (2) büyük bir bardak su iç; (3) proteini olan bir kahvaltı yap. Akşam rutini: (1) yatmadan 1 saat önce ekranı azalt; (2) yarın için mini plan yap (3 madde); (3) minnet pratiği — bugün iyi giden 1 şeyi düşün. Bu altı alışkanlık hayatı değiştirmez ama doğru yönde başlangıç noktası olur.',
    ],
  },
  {
    tag: 'cilt_sac_tirnak',
    patterns: [
      'saçım dökülüyor', 'saç dökülmesi neden olur', 'saçlarım geliyor',
      'tırnaklarım kırılıyor', 'tırnaklarım zayıf', 'cildim kötü',
      'sivilcelerim çıkıyor', 'cilt problemim var', 'yağlı cilt',
      'kuru cilt nemli nasıl tutulur', 'cildim soyuluyor',
      'çatlak önlemek', 'selülit', 'cilt bakımı yapmalı mıyım',
    ],
    responses: [
      'Cilt, saç ve tırnak kalitesi çoğunlukla iç beslenmenin yansıması. Yaygın eksiklikler: biotin (B7), demir, çinko, D vitamini, protein. Ferritin 50 altındaysa saç dökülmesi çok yaygın. Kan testi yaptırıp eksikse hekim eşliğinde takviye almak en etkili yol. Dışarıdan uygulama (pahalı şampuan, serum) altta yatan eksikliği gideremez.',
      'Cilt için beslenme açısından en etkili şeyler: (1) bol su — doku nemini destekler; (2) omega-3 kaynakları (balık, ceviz, keten tohumu) — inflamasyonu azaltır; (3) C vitamini (meyve-sebze) — kolajen sentezi için şart; (4) işlenmiş şeker azaltma — akne ve cilt inflamasyonuyla bağlantılı; (5) dışarıda SPF 30+ güneş koruyucu — erken yaşlanmanın tek gerçek önleyici. Pahalı kremadan önce bu temelleri kur.',
    ],
  },
  {
    tag: 'terleme_koku',
    patterns: [
      'çok terliyorum', 'aşırı terleme', 'koltuk altı ter', 'ter kokusu',
      'vücut kokusu', 'deodorant işe yaramıyor', 'terlemeyi azaltmak',
      'hiperhidroz', 'gece terlemeleri', 'gece çok terliyorum',
    ],
    responses: [
      'Aşırı terlemenin en yaygın sebepleri: hormonal değişimler (menopoz, tiroid), bazı ilaçlar, obezite, kafein-alkol fazlalığı ve stres. Deodorant (kokuyu maskeler) yerine antiperspirant (terlemeyi azaltır, alüminyum içerir) tercih et. Gece terlemeleri ile birlikte ateş, kilo kaybı, şişmiş lenf bezleri varsa hekim değerlendirmesi şart — bazı sistemik hastalıkların belirtisi olabilir.',
      'Ter kokusu için: pamuklu, nefes alan giysi tercih et; düzenli duş + deodorant/antiperspirant; kırmızı et, sarımsak, soğan tüketimi kokuya katkı yapabilir; stress yönetimi (adrenalin-bazlı ter, apokrin bezlerden gelir, daha kokulu). Gece terlemeleri tek başına ayrı bir konu — uyku apnesi, tiroid ve hormonal bozuklukla bağlantılı olabilir, yalnız başına değerlendirme yetersiz.',
    ],
  },
  {
    tag: 'ne_ne_zaman_yemeli',
    patterns: [
      'sabah kahvaltı yapmalı mıyım', 'kahvaltı zorunlu mu', 'öğün sayısı',
      'günde kaç öğün yenmeli', '3 öğün mü 5 öğün mü', 'ara öğün gerekli mi',
      'gece yemek zararlı mı', 'gece geç yemek', 'uyumadan önce yemek',
      'öğleden önce yemek', 'öğleden sonra yemek', 'saat kaçta yemek yemeli',
      'ne zaman yesem', 'yemek saati önemli mi',
    ],
    responses: [
      'Öğün sayısından çok günlük toplam kalori ve besin kalitesi önemli. 3 büyük öğün veya 5-6 küçük öğün — ikisi de çalışabilir, önemli olan açlık-tokluk döngüsünü yönetmek. Kahvaltıyı atlamak "zararlı" değil; ama kişi öğlen bunalıp yüksek kalorili yiyeceklere yükleniyorsa kahvaltı dengeleyici olur.',
      'Gece geç yemek ile ilgili: saat kuralı değil, toplam kalori ve yemek sonrası aktivite önemli. Yatmadan 2-3 saat önce ağır yemekten kaçınmak sindirim ve uyku kalitesi için iyi. Hafif bir şey (yoğurt, 1-2 kare bitter çikolata, bir avuç yemiş) sorun yaratmaz. "Gece yediklerim iki katı yağa dönüşür" miti değil — kalori toplamlıdır.',
    ],
  },

  {
    tag: 'bilinmiyor',
    patterns: [
      'xyz', 'asdf', 'bilmiyorum', 'anlamadım', 'ne demek',
    ],
    responses: [
      'Tam olarak emin olamadım, biraz daha açar mısın? Beslenme, uyku, hareket, stres, alışkanlıklar gibi konularda yardımcı olmaya çalışıyorum.',
      'Bu konuda yeterli bilgim yok veya sorunu tam anlayamadım. Soruyu başka bir şekilde yazar mısın?',
    ],
  },
];

// Ana intent listesi: temel + geniş veri havuzu birleştirilir.
// "bilinmiyor" intent\'ini sona taşımak için önce extralar, sonra bilinmiyor ekleniyor.
const unknownIntent = baseIntents.find(i => i.tag === 'bilinmiyor')!;
const baseWithoutUnknown = baseIntents.filter(i => i.tag !== 'bilinmiyor');
export const intents: Intent[] = [...baseWithoutUnknown, ...extraIntents, unknownIntent];
