// Türkçe saðlýk ve iyi yaþam asistaný için eðitim verisi.
// Her bir "intent" (niyet) için örnek kullanýcý ifadeleri (patterns) ve
// cevap þablonlarý (responses) tanýmlý. AI bu veriyle eðitiliyor.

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
      'merhaba', 'selam', 'günaydýn', 'iyi günler', 'iyi akþamlar',
      'selamlar', 'hey', 'nasýlsýn', 'merhabalar', 'kolay gelsin',
      'selam nasýlsýn', 'merhaba nasýlsýn',
    ],
    responses: [
      'Merhaba! Saðlýklý yaþam, beslenme, uyku veya hareketle ilgili aklýna takýlan bir þey varsa yazabilirsin.',
      'Selam! Bugün neyi konuþmak istersin — beslenme, uyku, egzersiz ya da günlük alýþkanlýklar?',
    ],
  },
  {
    tag: 'vedalasma',
    patterns: [
      'görüþürüz', 'hoþça kal', 'bay bay', 'kendine iyi bak',
      'teþekkürler görüþürüz', 'sonra konuþuruz', 'iyi günler görüþürüz',
    ],
    responses: [
      'Kendine iyi bak! Küçük bir adým bile deðerli — yarýn yine burada olurum.',
      'Görüþmek üzere. Unutma, kusursuz olmak zorunda deðilsin; tutarlý olmak yeterli.',
    ],
  },
  {
    tag: 'tesekkur',
    patterns: [
      'teþekkürler', 'sað ol', 'çok teþekkür ederim', 'eyvallah',
      'saðolasýn', 'minnettarým', 'teþekkür ederim',
    ],
    responses: [
      'Rica ederim. Yardýmcý olabildiysem ne mutlu.',
      'Ne demek! Baþka bir konu olursa yine yazabilirsin.',
    ],
  },
  {
    tag: 'beslenme_dengeli',
    patterns: [
      'dengeli beslenme nedir', 'nasýl dengeli beslenirim', 'beslenme önerisi',
      'saðlýklý yemek nasýl yenir', 'dengeli tabak nasýl olmalý',
      'ne yemeliyim', 'saðlýklý beslenmek istiyorum', 'beslenme tavsiyesi',
      'öðünümü nasýl düzenlerim', 'dengeli öðün', 'tabaðýmda ne olmalý',
      'saðlýklý diyet', 'saðlýklý menü', 'günde ne yesem',
      'öðün planlamasý', 'besin çeþitliliði', 'ne tür yiyecek yemeliyim',
      'saðlýklý bir gün menüsü', 'ne kadar yemek yemeliyim',
      'yemek seçimi', 'besleyici öðün', 'saðlýklý porsiyon',
    ],
    responses: [
      'Dengeli bir tabaðý 4 parçaya bölmeyi düþünebilirsin: yarýsý sebze ve meyve, çeyreði tam tahýl (bulgur, yulaf, esmer pirinç), çeyreði protein (yumurta, baklagil, balýk, tavuk, mercimek). Yanýna bir parça saðlýklý yað (zeytinyaðý, ceviz, avokado). Tek bir öðünü deðil, haftanýn genelini düþünmek daha kolay.',
      'Çeþitlilik en pratik yol. Farklý renklerde sebze, mevsim meyvesi, tam tahýl ve bitkisel/hayvansal protein kaynaklarýný dönüþümlü kullan. Yasak listesi yerine ekleme listesi yapmak (örn. "bu hafta 3 öðün balýk ekleyeyim") daha sürdürülebilir.',
    ],
  },
  {
    tag: 'beslenme_kahvalti',
    patterns: [
      'kahvaltýda ne yemeliyim', 'saðlýklý kahvaltý', 'kahvaltý önerisi',
      'sabah ne yemeliyim', 'kahvaltý fikri', 'kahvaltýda neler iyidir',
      'kahvaltýmý nasýl düzenlerim',
    ],
    responses: [
      'Protein + lif + saðlýklý yað kombinasyonu seni uzun süre tok tutar. Örnek: 2 yumurta + avokado + tam buðday ekmeði + domates/salatalýk. Veya yulaf ezmesi + süt/yoðurt + ceviz + muz. Þekerli gevrek ve beyaz ekmek yerine tam tahýla yönelmek kan þekerini daha dengeli tutabilir.',
      "Acele sabahlarda: yoðurt + yulaf + bir avuç yemiþ + meyve iyi bir sýçrama tahtasý. Kahvaltýyý atlamak zorunda kalýyorsan, çýkýþta bir muz ve bir avuç kuruyemiþ bile sabah 11'deki ani açlýk hissini yumuþatýr.",
    ],
  },
  {
    tag: 'beslenme_atistirmalik',
    patterns: [
      'saðlýklý atýþtýrmalýk', 'ara öðün ne yemeli', 'atýþtýrma önerisi',
      'caným tatlý çekiyor', 'caným bir þey çekti', 'ara öðünde ne yesem',
      'hafif bir þey yemek istiyorum', 'saðlýklý snack',
    ],
    responses: [
      'Tatlý isteði geldiðinde önce bir bardak su içip 10 dakika beklemek bazen iþe yarar. Alternatif olarak: bir avuç çið yemiþ + 1 kare bitter çikolata, yoðurt + bal + tarçýn, hurma + fýstýk ezmesi, meyve + ceviz. Hem lif hem protein içermesi tokluðu uzatýr.',
      'Ara öðünde iþlenmiþ paketli gýdalar yerine "tek bileþenli" seçeneklere yöneliyorsun: meyve, yoðurt, yemiþ, haþlanmýþ yumurta, humus + havuç çubuklarý. Rafine þeker enerji iniþlerini tetikleyebilir, lif ve protein onu yumuþatýr.',
    ],
  },
  {
    tag: 'beslenme_su',
    patterns: [
      'ne kadar su içmeliyim', 'günde kaç litre su', 'su içmek',
      'su ihtiyacým ne kadar', 'yeterince su içiyor muyum', 'su tüketimi',
      'günde kaç bardak su içmeli',
    ],
    responses: [
      'Su ihtiyacý kiþiye (vücut aðýrlýðý, hareket, iklim) göre deðiþir; genel öneri yetiþkin için günde ~2–2.5 litre civarýndadýr. Pratik ipucu: idrar renginin açýk sarý olmasý iyi bir sinyal. Yanýnda taþýdýðýn bir þiþe olmasý tüketimi kolaylaþtýrýr.',
      'Susuzluk hissini beklemeden gün içinde düzenli yudumlamak daha iyi. Egzersiz, sýcak hava, emzirme veya hastalýk günlerinde biraz daha fazla su gerekir. Çay ve kahve de sývýya katký saðlar; alkol ve aþýrý tuz ise ters etki yapar.',
    ],
  },
  {
    tag: 'beslenme_protein',
    patterns: [
      'ne kadar protein almalýyým', 'protein kaynaklarý', 'protein ihtiyacý',
      'protein nereden alýnýr', 'proteini nasýl artýrýrým', 'bitkisel protein',
      'saðlýklý protein kaynaklarý',
    ],
    responses: [
      'Yetiþkin için kabaca kilogram baþýna 0.8–1.2 gram protein günlük iyi bir aralýk (spor yapýyorsan 1.2–1.6g). Kaynaklar: yumurta, yoðurt, süt, baklagiller (mercimek, nohut, fasulye), tavuk, balýk, kýrmýzý et (ölçülü), tofu, tam tahýllar ve yemiþler. Her öðüne bir avuç protein eklemeyi hedefleyebilirsin.',
      'Bitkisel protein için en güçlü kaynaklar: mercimek, nohut, fasulye, kinoa, tofu, edamame, ceviz-badem gibi yemiþler. Baklagili tam tahýlla birleþtirmek (mercimek + bulgur) amino asit profilini tamamlar.',
    ],
  },
  {
    tag: 'beslenme_seker',
    patterns: [
      'þeker zararlý mý', 'þekeri býrakmak', 'þeker azaltma', 'þekerden kurtulma',
      'tatlý yemek istiyorum ama', 'rafine þeker', 'eklenmiþ þeker',
    ],
    responses: [
      "Doðal yolla gelen þeker (meyve, süt) ve eklenmiþ þeker farklý þeyler. Dünya Saðlýk Örgütü eklenmiþ þekeri günlük kalorinin %5'inin altýnda tutmayý öneriyor (yaklaþýk 25g/gün). Gazlý içecekler, meyve sularý ve paketli snackler en büyük gizli þeker kaynaklarý.",
      'Birden kesmek yerine kademeli azaltmak daha sürdürülebilir. Önce içeceklerdeki þekeri (çay/kahve) yarýya indirmek, sonra paketli ürünleri evde tutmamak iyi bir baþlangýç. Tatlý isteði geldiðinde meyve + yemiþ ikilisi genellikle doyurucu.',
    ],
  },
  {
    tag: 'hareket_baslangic',
    patterns: [
      'egzersize nasýl baþlarým', 'spora baþlamak istiyorum', 'hareket etmeye baþlamak',
      'yeni baþlayanlar için spor', 'hiç spor yapmýyorum nereden baþlasam',
      'egzersiz önerisi', 'spor önerisi',
      'spora yeniden baþlamak', 'uzun aradan sonra spor', 'spor yapmýyorum',
      'hareketsizim', 'ev egzersizi', 'evde yapýlabilecek hareket',
      'yürüyüþe baþlamak', 'koþmaya baþlamak', 'yoga baþlangýç',
      'pilates baþlangýç', 'spor salonuna gitmek', 'spor planý',
    ],
    responses: [
      'En iyi egzersiz, sürdürebildiðindir. Yürüyüþle baþlamak en güvenli giriþ: günde 10 dakikadan baþlayýp haftada 5 dakika eklemek. Ýlk 4 hafta sadece "düzenli olma" hedefin olsun; süreyi ve yoðunluðu sonra artýrýrsýn.',
      'Haftada 3 gün, 20–30 dakikalýk tempolu yürüyüþ + evde 10 dakikalýk hafif esneme iyi bir baþlangýç paketi. Dizlerini zorlayan hareketlerden kaçýn, önce vücudunu taný. Ýkinci ayda bodyweight (þýnav, squat) ekleyebilirsin.',
    ],
  },
  {
    tag: 'hareket_gunluk',
    patterns: [
      'günlük hareket', 'günlük aktivite', 'gün içinde nasýl hareket ederim',
      'oturarak çalýþýyorum ne yapmalýyým', 'masa baþýnda hareket',
      'adým sayýsý', 'yürüyüþ önerisi', 'kaç adým atmalýyým',
    ],
    responses: [
      'Hedef "kusursuz spor" deðil, günü daha az hareketsiz geçirmek. Pratik ipuçlarý: her saat baþý 2–3 dakika ayaða kalk, telefon görüþmelerini ayakta yap, asansör yerine merdiven, bir durak önce in. Günde 7000–10000 adým iyi bir hedef aralýðý; ama bulunduðun seviyenin %20 üstü daha gerçekçi.',
      'Masa baþý için: ayak bileði rotasyonlarý, omuz çevirme, boyun esnetme her 45–60 dakikada bir. Öðle arasýnda 10 dakikalýk yürüyüþ hem sindirime hem kafana iyi gelir. "Hareketsizlik dozunu" azaltmak egzersiz yapmaktan bazen daha etkili.',
    ],
  },
  {
    tag: 'hareket_kilo',
    patterns: [
      'kilo vermek için ne yapmalýyým', 'nasýl zayýflarým', 'kilo verme',
      'yað yakmak', 'kilo kaybý', 'göbek eritmek', 'göbek yaðý',
      'zayýflama', 'fit olmak', 'form tutmak', 'bel inceltme',
      'kolay kilo verme', 'saðlýklý zayýflama', 'kilo kontrolü',
      'yað oraný düþürme', 'kalori açýðý', 'metabolizma hýzlandýrma',
      'kiloda plato', 'kilo veremiyorum', 'inatçý kilolar',
    ],
    responses: [
      'Sürdürülebilir kilo kaybý için üç ayak: (1) hafif kalori açýðý (~300–500 kcal/gün), (2) protein yeterli (her öðünde), (3) düzenli hareket + güç antrenmaný. Çok hýzlý kilo verme çoðunlukla kas kaybý olarak geri gelir. Haftada 0.5–1 kg saðlýklý aralýk.',
      '"Nokta yað yakma" (sadece göbek) mümkün deðil; vücut nereden yakacaðýna kendi karar verir. Ama güç antrenmaný + protein + yeterli uyku kombinasyonu en etkili formül. Uyku eksikliði açlýk hormonlarýný (ghrelin) artýrýp tokluk hormonunu (leptin) düþürdüðü için uykuyu küçümseme.',
    ],
  },
  {
    tag: 'uyku_kalitesi',
    patterns: [
      'daha iyi nasýl uyurum', 'uyku kalitesi', 'uykum düzensiz',
      'uyku sorunu', 'uyuyamýyorum', 'kaliteli uyku', 'uyku önerisi',
      'daha derin uyku', 'gece uyanýyorum', 'uykum bölük',
      'rem uykusu', 'derin uyku az', 'melatonin', 'uyku ritmi',
      'uyku hijyeni', 'yatma saati', 'erken yatmak', 'sabah yorgun uyanýyorum',
      'uyku apnesi', 'horlama', 'uyku bozukluðu',
    ],
    responses: [
      'Uykunun temel kurallarý: (1) her gün ayný saatte yat ve kalk, (2) yatmadan 1 saat önce ekranlarý azalt, (3) odayý serin (18–20°C) ve karanlýk tut, (4) kafeini öðleden sonra kes, (5) yatmadan 2–3 saat önce aðýr yemek yeme. 3 haftalýk tutarlýlýk çoðu insanda büyük fark yaratýr.',
      'Uykuya dalmakta zorluk varsa: akþam kýsa bir yürüyüþ + 10 dakikalýk nefes egzersizi veya okumak ritmi yumuþatabilir. Yatakta 20 dakikadan fazla dönüyorsan kalk, loþ ýþýkta kitap okuyup tekrar dön — yataðý "uyanýklýk yeri" yapmamak önemli.',
    ],
  },
  {
    tag: 'uyku_sure',
    patterns: [
      'kaç saat uyumalýyým', 'ne kadar uyku yeterli', 'uyku süresi',
      'günde kaç saat uyku', 'yeterli uyku',
    ],
    responses: [
      'Yetiþkinler için önerilen aralýk genellikle 7–9 saat. 6 saatten az uyumak uzun vadede baðýþýklýk, dikkat ve metabolizma üzerinde etki býrakýyor. Kiþiden kiþiye deðiþir; uyandýðýnda dinlenmiþ hissediyorsan ve gün içinde þekerleme ihtiyacý duymuyorsan muhtemelen yeterli.',
      'Uyku süresi kadar düzen de önemli. 6 saat düzenli uyku, 9 saat daðýnýk uykudan bazen daha dinlendirici olabilir. Hafta sonu geç yatýp geç kalkmak ("sosyal jetlag") pazartesi sabahýný zorlaþtýrýr.',
    ],
  },
  {
    tag: 'uyku_kafein',
    patterns: [
      'kahve uykumu kaçýrýyor', 'kafein uyku', 'çay kahve içmeli miyim',
      'kafein ne zaman kesilmeli', 'kafein etkisi',
    ],
    responses: [
      "Kafeinin yarý ömrü ~5–6 saat. Yani öðleden sonra 3'te içtiðin kahvenin yarýsý akþam 9"da hâlâ kanýnda. Hassas uyuyorsan kafeini öðleden sonra 2'den sonra kesmeyi deneyebilirsin. Sabah kahvesini uyandýktan 60–90 dakika sonra içmek adenozinle çarpýþmayý azaltýr.',
    ],
  },
  {
    tag: 'stres_yonetimi',
    patterns: [
      'stresle nasýl baþa çýkarým', 'stres atma', 'çok stresliyim',
      'stresi azaltmak', 'kaygý', 'anksiyete', 'endiþeliyim', 'gerginim',
      'ruh halim kötü', 'motivasyonum yok',
      'panik atak', 'kaygý krizi', 'rahatlama teknikleri',
      'nefes egzersizi', 'meditasyon', 'mindfulness', 'farkýndalýk',
      'stres atmak', 'sakinleþmek', 'öfke kontrolü', 'duygusal yeme',
      'iþ stresi', 'sýnav stresi', 'tükenmiþlik', 'burnout',
    ],
    responses: [
      'Stres anýnda ilk yardým: 4-7-8 nefes tekniði (4 saniye burundan al, 7 saniye tut, 8 saniye aðýzdan ver, 4 tekrar). Daha uzun vadede: düzenli hareket, dýþarýda 15 dakikalýk ýþýk, günlük tutmak ve yakýn birine konuþmak güçlü etkenler. Kaygý günlük yaþamýný belirgin biçimde etkiliyorsa bir saðlýk profesyoneliyle görüþmek önemli.',
      'Kýsa bir "topraklama" egzersizi: etrafýnda gördüðün 5 þey, duyduðun 4 ses, dokunduðun 3 þey, kokladýðýn 2 koku, tattýðýn 1 þey. Sinir sistemini þu ana getirir. Kronik stres ve uyku, beslenme, hareketle iç içe — biri iyileþince diðerleri de yumuþuyor.',
    ],
  },
  {
    tag: 'motivasyon',
    patterns: [
      'motivasyonum yok', 'kendimi motive edemiyorum', 'baþlayamýyorum',
      'devam ettiremiyorum', 'alýþkanlýk edinemiyorum', 'ertelemek',
      'erteliyorum', 'disiplin yok',
    ],
    responses: [
      'Motivasyon beklemek yerine "en küçük adým" prensibi: hedefi gülünç derecede küçült. "Spor yapacaðým" yerine "bugün 2 dakika yürüyeceðim". Kez kez baþarmak, beynin ödül devresini eðitir ve zamanla büyür. Mükemmellik deðil, tekrar yapma olasýlýðýn önemli.',
      'Bir alýþkanlýðý mevcut bir rutine baðla (habit stacking): "kahvemi yaptýktan sonra 5 dakika esneyeceðim". Takvimde X koymak ya da basit bir ? iþareti bile beyinde tutarlýlýk hissi yaratýr. Kaçýrdýðýn günde kendini yargýlamadan ertesi gün devam etmek sürüdürülebilirliði belirler.',
    ],
  },
  {
    tag: 'bagisiklik',
    patterns: [
      'baðýþýklýðýmý nasýl güçlendiririm', 'baðýþýklýk sistemi',
      'hastalanmamak için', 'immün sistem', 'vücut direnci',
      'kýþýn hastalanýyorum', 'c vitamini',
    ],
    responses: [
      'Baðýþýklýk "güçlendirme hapý" yok, ama temelleri var: (1) 7+ saat uyku, (2) her gün renkli sebze-meyve, (3) düzenli hareket, (4) stresi yönetmek, (5) yeterli D vitamini (gerekirse kan testi), (6) alkol ve sigaradan uzak durmak. C vitamini takviyesi hastalýk süresini kýsaltabilir ama korumuyor.',
      "Baðýrsak saðlýðý baðýþýklýðýn %70'iyle baðlantýlý. Yoðurt, kefir, turþu, tarhana gibi fermente gýdalar ve lifli yiyecekler (sebze, meyve, baklagil, tam tahýl) mikrobiyotayý destekler. Antibiyotik sonrasý bu özellikle önemli.",
    ],
  },
  {
    tag: 'yorgunluk',
    patterns: [
      'sürekli yorgunum', 'enerjim yok', 'yorgun hissediyorum', 'bitkinim',
      'uyansam da dinlenmiþ hissetmiyorum', 'halsizlik', 'kronik yorgunluk',
    ],
    responses: [
      'Sürekli yorgunluðun birkaç yaygýn sebebi: yetersiz veya kalitesiz uyku, demir/B12/D vitamini eksikliði, kan þekerinin oynamasý (çok þekerli öðünler), su yetersizliði, kronik stres, hareketsizlik. Ýlk basamak: uyku + beslenme + hareketi gözden geçir. Bir ay içinde deðiþmezse kan testi istemek için hekime baþvurman faydalý olur.',
      'Pratik ipuçlarý: güne protein aðýrlýklý kahvaltýyla baþla, öðlen 10 dakikalýk yürüyüþ yap, kafeini öðleden sonra sýnýrla, yatmadan önce ekraný azalt. Yorgunluk aniden aðýrlaþtýysa veya baþka belirtiler eþlik ediyorsa (nefes darlýðý, çarpýntý) hekim deðerlendirmesi önemli.',
    ],
  },
  {
    tag: 'bas_agrisi',
    patterns: [
      'baþým aðrýyor', 'baþ aðrýsý', 'migren', 'sýk baþ aðrýsý',
      'baþým zonkluyor', 'baþým dönüyor',
    ],
    responses: [
      "Baþ aðrýsýnýn yaygýn tetikleyicileri: susuz kalmak, uyku düzensizliði, uzun ekran süresi, kafein kesilmesi, stres, aç kalmak. Önce bir bardak su + 15 dakika karanlýk ve sessiz bir yerde dinlenme denenebilir. Haftada 2'den fazla tekrarlýyorsa veya ani baþlayan þiddetli aðrýlarda mutlaka hekime baþvurmalýsýn.",
      "Ani baþlayan "hayatýmýn en þiddetli baþ aðrýsý", görme deðiþikliði, konuþma bozukluðu, güçsüzlük veya ateþle gelen baþ aðrýsý acil deðerlendirme gerektirir. Türkiye'deyse 112"yi arayabilirsin. Günlük düþük yoðunluklu aðrýlar için uyku, su ve stres yönetimini gözden geçir.',
    ],
  },
  {
    tag: 'sirt_bel_agrisi',
    patterns: [
      'belim aðrýyor', 'bel aðrýsý', 'sýrt aðrýsý', 'duruþum bozuk',
      'postür', 'oturmaktan belim aðrýyor', 'boyun aðrýsý',
    ],
    responses: [
      'Masa baþý kaynaklý aðrýlar çoðunlukla hareketsizliktendir. Her 45 dakikada bir 2 dakika ayaða kalk. Günlük 5 dakikalýk esneme (kedi-deve, çocuk pozu, kalça fleksör esnetme) çoðu insanda belirgin fark yaratýr. Çekirdek bölge (core) güçlendirme uzun vadede koruyucu.',
      'Aðrý yayýlýyor (örn. bacaða), uyuþma veya güç kaybý eþlik ediyorsa, ya da 2 haftadan uzun sürüyorsa fizyoterapist veya hekim deðerlendirmesi önerilir. Kendi kendine "yatakta dinlenme" artýk önerilmiyor — hafif hareket daha iyi.',
    ],
  },
  {
    tag: 'sigara_birakma',
    patterns: [
      'sigarayý nasýl býrakýrým', 'sigara býrakmak', 'sigarayý býrakmak istiyorum',
      'tütün', 'sigarayý býrakma yöntemleri',
    ],
    responses: [
      'Sigarayý býrakmanýn en etkili yolu yardým almak: 171 Alo Saðlýk Danýþma (Türkiye) ücretsiz destek sunar, ayrýca Sigara Býrakma Poliklinikleri var. Yalnýz baþýna býrakmada yoksunluk belirtileri (sinirlilik, dalgýnlýk) 2–4 hafta sürer; bu dönemde su, nefes egzersizi, kýsa yürüyüþ ve destek grubu iþe yarar.',
      'Býrakmanýn ilk 24 saatinde nabýz normale döner, 2 hafta–3 ay içinde akciðer fonksiyonu %30 artar, 1 yýl sonra kalp hastalýðý riski yarýya iner. Küçük motivasyonlarý saymak iþe yarar. Nikotin bandý veya sakýzý yoksunluk belirtilerini yumuþatabilir — hekim yönlendirmesiyle kullan.',
    ],
  },
  {
    tag: 'alkol',
    patterns: [
      'alkol zararlý mý', 'ne kadar alkol içilebilir', 'alkolün etkisi',
      'içki saðlýk',
    ],
    responses: [
      'Güncel araþtýrmalar "güvenli bir alkol miktarý yoktur" diyor, ama risk miktara göre artýyor. Düþük risk için haftada 7 standart içkiyi geçmemek ve haftanýn en az 2 günü alkolsüz geçirmek önerilen aralýk. Gebelikte, bazý ilaç kullanýmýnda ve belirli hastalýklarda alkol tamamen kaçýnýlmasý gereken bir þey — hekim yönlendirmesi önemli.',
    ],
  },
  {
    tag: 'vitamin',
    patterns: [
      'hangi vitaminleri almalýyým', 'vitamin takviyesi', 'multivitamin',
      'd vitamini', 'b12', 'vitamin eksikliði', 'takviye almalý mýyým',
    ],
    responses: [
      "Kural: önce besinden, sonra takviyeden. Eksiklik varsa anlamlý; rutin multivitamin çoðu saðlýklý insan için gereksiz. En sýk eksiklik görülenler Türkiye'de: D vitamini (güneþsiz kýþ aylarý), B12 (vegan/vejetaryen ya da 50 yaþ üstü), demir (özellikle menstruasyon gören kadýnlar). Kan testi olmadan "her ihtimale karþý" yüksek doz almak zararlý olabilir.",
      "D vitamini özellikle Ekim–Mart arasý Türkiye'de yetersiz kalabiliyor; hekim önerisiyle 1000–2000 IU/gün yaygýn bir aralýk. Omega-3 (balýktan), magnezyum (yapraklý sebze, yemiþ) besinden alýnabilir. Yüksek doz takviyeleri hekim onayý olmadan sürdürme.",
    ],
  },
  {
    tag: 'kronik_hastalik',
    patterns: [
      'diyabet', 'þeker hastalýðý', 'tansiyon', 'yüksek tansiyon',
      'kolesterol', 'tiroid', 'guatr', 'kronik hastalýðým var ne yapmalýyým',
    ],
    responses: [
      'Kronik rahatsýzlýklarda genel beslenme/hareket önerileri ayný kalsa da ilaç, doz ve kontrol takibi kiþiye özel. Diyetini, egzersizini ya da ilacýný kendi baþýna deðiþtirmemen önemli. Düzenli kontrol, kan sonuçlarýný not etmek ve hekim-diyetisyen iþ birliði en etkili yol. Sana özel detay veremem — hekimine danýþ.',
    ],
  },
  {
    tag: 'acil_durum',
    patterns: [
      'göðüs aðrým var', 'nefes alamýyorum', 'bayýldým', 'bilinç kaybý',
      'kalp krizi', 'felç belirtisi', 'kendime zarar vermek istiyorum',
      'kendime zarar vermeyi düþünüyorum', 'intihar', 'ciddi alerji',
      'anafilaksi', 'çok þiddetli aðrý',
    ],
    responses: [
      "Bu durum acil deðerlendirme gerektirebilir. Türkiye'deysen lütfen 112"yi ara. Kendine zarar verme düþüncen varsa 182 (Ýntihar Önleme Danýþma) veya en yakýn acil servise git. Yalnýz olmaman önemli — güvendiðin birine haber ver. Sohbetle devam etmek yerine þimdi yardým almak gerekiyor.',
    ],
  },
  {
    tag: 'hamilelik',
    patterns: [
      'hamilelik beslenme', 'hamileyim ne yemeliyim', 'gebelik',
      'emzirme beslenme', 'bebek beklerken',
    ],
    responses: [
      'Hamilelik ve emzirme döneminde beslenme, vitamin (özellikle folik asit, demir, D vitamini) ve egzersiz kararlarý kiþiye özel verilmeli. Kadýn doðum uzmanýn ve bir beslenme uzmaný birlikte yönlendirme yapar. Genel bilgi verebilirim ama kendi kendine takviye baþlatmaman önemli. Hekimine danýþ.',
    ],
  },
  {
    tag: 'cocuk_beslenme',
    patterns: [
      'çocuk beslenmesi', 'çocuðum yemek yemiyor', 'bebek beslenmesi',
      'çocuða ne yedirmeli', 'ek gýdaya baþlama',
    ],
    responses: [
      'Çocuk beslenmesinde ailenin tutumu "neyi yedirdiðin" kadar "nasýl yedirdiðin"le ilgili. Yemek saatlerini düzenli tutmak, ekraný kapatmak, çocuða seçenek sunmak (iki saðlýklý seçenek arasýnda) iþe yarýyor. Yeni bir besin ortalama 8–10 denemeden sonra kabul görebiliyor — vazgeçmemek önemli. Büyüme eðrisinde sorun varsa pediatri deðerlendirmesi önceliklidir.',
    ],
  },
  {
    tag: 'yasli_saglik',
    patterns: [
      'yaþlý beslenmesi', 'yaþlýlarda saðlýk', 'ileri yaþ',
      'anne babam yaþlý', 'yaþlýlarda egzersiz',
    ],
    responses: [
      'Ýleri yaþta üç þey önemli: yeterli protein (kas kaybý—sarkopeni—riski), denge egzersizleri (düþmeleri önler), sosyal bað (biliþsel saðlýða doðrudan etki). Günlük 15–20 dakikalýk yürüyüþ + haftada 2 gün hafif direnç egzersizi (lastik bant, hafif aðýrlýk) büyük fark yaratýr. Ýlaç etkileþimleri açýsýndan takviyeleri mutlaka hekime danýþarak baþlat.',
    ],
  },
  {
    tag: 'sindirim_bagirsak',
    patterns: [
      'kabýzým', 'kabýzlýk', 'tuvalete çýkamýyorum', 'baðýrsaklarým çalýþmýyor',
      'þiþkinlik', 'karným þiþiyor', 'gaz problemi', 'mide ekþimesi',
      'reflü', 'yemek sonrasý yanma', 'hazýmsýzlýk', 'baðýrsak saðlýðý',
      'probiyotik', 'mikrobiyota', 'karýn aðrýsý',
    ],
    responses: [
      'Sindirim sorunlarýnda temel çerçeve: (1) günde en az 25–30g lif (tam tahýl, baklagil, sebze, meyve), (2) yeterli su (lif susuz çalýþmaz, kabýzlýðý artýrýr), (3) düzenli hareket — kýsa yürüyüþ bile baðýrsak hareketini uyarýr, (4) yoðurt/kefir/turþu gibi fermente gýdalar. Hýzlý yemek yemek, çok çið sebze veya çok tatlý/yaðlý öðünler þiþkinliði tetikleyebilir.',
      'Reflü için: yatmadan 3 saat önce yemeði kes, porsiyonu küçült, asitli-yaðlý-baharatlý yiyecekleri ve kafein-alkolü azalt, yatarken üst gövdeyi hafif yüksek tut. Kabýzlýkta: sabah aç karnýna ýlýk su + 1 kivi veya 2 kuru erik çoðu insanda iþe yarar. Belirtiler 2 haftadan uzun sürüyor, kilo kaybý, dýþkýda kan veya gece uyandýran aðrý eþlik ediyorsa mutlaka hekime baþvur.',
    ],
  },
  {
    tag: 'kadin_sagligi_regl',
    patterns: [
      'regl', 'adet', 'adet dönemi', 'regl aðrýsý', 'adet sancýsý', 'kramp',
      'regl krampý', 'adetim düzensiz', 'regl düzensiz', 'adetim gecikti',
      'pms', 'adet öncesi sendrom', 'premenstrüel', 'menstruasyon',
      'regl döneminde yorgunluk', 'kadýn saðlýðý', 'menopoz',
      'sýcak basmasý', 'hormonal denge', 'kistik yumurtalýk', 'pcos',
    ],
    responses: [
      'Regl döneminde yaygýn þikayetler için pratik destekler: (1) karnýna sýcak uygulama (termofor) kramplarda etkili, (2) düzenli yürüyüþ ve hafif esneme (özellikle yoga) aðrýyý azaltabilir, (3) magnezyum açýsýndan zengin besinler (koyu yeþil yapraklý sebze, badem, muz, bitter çikolata) ve omega-3 (balýk, ceviz) PMS belirtilerini yumuþatabilir, (4) kafein ve tuzu azaltmak ödem ve göðüs hassasiyetine iyi gelir, (5) dönem baþý yorgunluk doðal — kendine bu günlerde biraz daha alan taný. Aðrý günlük iþleyiþini bozuyorsa veya sürekli artýyorsa jinekoloji deðerlendirmesi önemli.',
      'Düzensiz adet, çok yoðun kanama, 7 günden uzun süren adet, siklus dýþý kanama, þiddetli aðrý veya ani kilo/tüylenme deðiþiklikleri hormonal bir dengesizliðin (PCOS, tiroid, vb.) iþareti olabilir — kan tahlili ve jinekolog deðerlendirmesi önerilir. Kendi baþýna hormon takviyesi, bitkisel karýþým veya aðrý kesici dozu artýrma yerine hekimle plan yapmak güvenli yol. Menopoz döneminde kalsiyum-D vitamini, direnç egzersizi ve uyku hijyeni özellikle önemli.',
    ],
  },
  {
    tag: 'cikolata',
    patterns: [
      'çikolata saðlýklý mý', 'çikolata zararlý mý', 'çikolata yemeli miyim',
      'bitter çikolata', 'sütlü çikolata', 'çikolata faydalarý',
      'çikolata hakkýnda', 'kakao', 'günde kaç kare çikolata',
      'çikolata kilo aldýrýr mý', 'beyaz çikolata',
    ],
    responses: [
      'Bitter çikolata (%70 ve üzeri kakao) ölçülü miktarda tüketildiðinde antioksidanlar (flavonoidler), magnezyum ve demir içerir; ruh haline ve kalp damar saðlýðýna katkýsý araþtýrmalarla destekleniyor. Günde 1–2 kare (10–20g) makul bir aralýk. Sütlü ve beyaz çikolatada þeker ve doymuþ yað baskýn, faydalý bileþen az — tatlý isteðini karþýlar ama "saðlýklý" bir seçim deðil. Çikolatayý yemek olarak deðil, keyif molasý olarak düþünmek sürdürülebilirliði artýrýr.',
      'Çikolatanýn kendisi ne tamamen saðlýklý ne de düþman. Kakao oraný yükseldikçe (minimum %70) faydalý bileþen artar, þeker azalýr. Fýstýk ezmesi + bitter çikolata, meyve + bitter çikolata gibi eþleþmeler hem tatlý isteðini karþýlar hem lif-protein içerir. Her gün bir avuç karýþýk yemiþ + 1 kare bitter, tatlý krizini yönetmek için iyi bir rutin olabilir.',
    ],
  },
  {
    tag: 'fast_food',
    patterns: [
      'fast food', 'hamburger', 'pizza', 'kýzartma', 'patates kýzartmasý',
      'fast food saðlýklý mý', 'ara sýra fast food', 'döner',
      'fast food yemeli miyim', 'hazýr yemek', 'iþlenmiþ gýda',
      'paketli yiyecek', 'cips', 'kola',
    ],
    responses: [
      'Fast food aslýnda tek bir sorun deðil; kalori yoðunluðunun çok yüksek, lif ve mikro besinlerin çok düþük olmasý asýl mesele. Haftada 1 öðün geçmek çoðu insan için gerçekçi; haftada 3+ öðün olduðunda kilo, kan yaðlarý ve enerji dalgalanmalarý belirgin hale geliyor. Giderken: yanýna salata al, içeceði gazlý yerine ayran/su yap, menü boyutunu küçült, ketçap-mayonez ekstrasýný atla. Küçük ayarlar bile büyük fark yaratýr.',
      'Ýþlenmiþ gýdalarýn sorunu sadece kalori deðil — ultra-iþlenmiþ gýdalar (cips, hazýr soslar, paketli tatlýlar, þekerli içecekler) iþtah düzenleyen hormonlarý bozuyor, ayný kaloriyi ev yemeðinden almak kadar tok tutmuyor. "Yasak" listesi yerine "evde daha az tut" kuralý pratik: evde yoksa krizde bir þey arayýp bulma eþiði yükseliyor. Ara sýra dýþarýda yemek sorun deðil; her gün yemek sorun.',
    ],
  },
  {
    tag: 'kirmizi_et',
    patterns: [
      'kýrmýzý et', 'et yemeli miyim', 'et saðlýklý mý', 'et zararlý mý',
      'ne kadar et yemeli', 'biftek', 'kýyma', 'þarküteri', 'sucuk',
      'sosis', 'salam', 'iþlenmiþ et', 'et tüketimi',
    ],
    responses: [
      'Kýrmýzý et iyi bir demir, B12, çinko ve protein kaynaðý. Dünya Saðlýk Örgütü haftada 350–500g\'ý (piþmiþ aðýrlýk) geçmemeyi öneriyor. Ýþlenmiþ etler (sucuk, salam, sosis, pastýrma) farklý kategoride — koruyucular ve tuz nedeniyle haftada birkaç porsiyonla sýnýrlý tutmak daha güvenli. Piþirme yöntemi de önemli: haþlama/fýrýn, mangal/kýzartmadan daha iyi (yüksek ýsýda oluþan bileþikler sorun yaratabiliyor).',
      'Eti tamamen kesmek þart deðil; miktar ve çeþitlilik önemli. Haftanýn 2–3 öðününü balýk, 2 öðününü baklagil (mercimek, nohut, fasulye), kalanýný kümes hayvaný/kýrmýzý et yapmak iyi bir denge. Kýrmýzý et azaltmak istiyorsan "etsiz pazartesi" gibi küçük baþlangýçlar iþe yarar.',
    ],
  },
  {
    tag: 'meyve_sebze',
    patterns: [
      'meyve yemeli miyim', 'meyve þekerli mi', 'ne kadar meyve',
      'günde kaç meyve', 'sebze faydalarý', 'mevsim meyvesi',
      'meyve suyu', 'taze sýkýlmýþ meyve suyu', 'kurutulmuþ meyve',
      'yeþillik', 'yapraklý sebze', 'çið sebze mi piþmiþ mi',
    ],
    responses: [
      'Günde 5 porsiyon sebze+meyve iyi bir hedef (3 porsiyon sebze + 2 porsiyon meyve). Bir porsiyon = 1 orta meyve veya 1 kâse çið/piþmiþ sebze. Meyvedeki þeker lifiyle birlikte geldiði için meyve suyundan farklý — bir bardak portakal suyu 3–4 portakalýn þekerini verir ama lifini vermez. Meyveyi bütün olarak yemek her zaman daha iyi. Renk çeþitliliði (kýrmýzý domates, yeþil ýspanak, mor lahana, turuncu havuç) farklý mikro besin almayý saðlar.',
      'Çið ve piþmiþ sebzenin ikisinin de avantajý var. Çið sebzeler C vitamini ve bazý enzimleri korur; piþirme ise likopen (domates), beta-karoten (havuç) gibi bileþiklerin emilimini artýrýr. Ýkisini de karýþtýrmak en iyisi. Kurutulmuþ meyveyi küçük miktarda (bir avuç) ve lif/protein yanýnda (yoðurt, yemiþ) tüketmek daha dengeli.',
    ],
  },
  {
    tag: 'karbonhidrat',
    patterns: [
      'karbonhidrat', 'karb', 'ekmek yemeli miyim', 'pirinç',
      'makarna', 'patates', 'glisemik indeks', 'tam tahýl',
      'beyaz ekmek', 'esmer pirinç', 'bulgur', 'yulaf',
      'karbonhidrat kilo aldýrýr mý',
    ],
    responses: [
      'Karbonhidrat düþman deðil; önemli olan türü ve miktarý. Ýþlenmiþ rafine karbonhidratlar (beyaz ekmek, beyaz un, þekerli hamur iþleri) kan þekerini hýzla yükseltir ve düþürür — bu da açlýk ve yorgunluk döngüsü yaratýr. Tam tahýllar (bulgur, yulaf, esmer pirinç, tam buðday ekmeði, karabuðday, kinoa) lif ve mikro besin içerir, daha uzun tok tutar. Her öðünde avuç içi büyüklüðünde bir porsiyon makul bir aralýk.',
      '"Patates kilo aldýrýr" efsanesi deðil piþirme ve porsiyon mesele. Haþlanmýþ veya fýrýnda patates lifli ve besleyici; kýzartma veya cips fazla yað ve tuz ekler. Pilavý bulgurla, beyaz ekmeði tam tahýllý ekmekle, makarnayý tam tahýllý makarnayla deðiþtirmek kademeli bir iyileþtirme. Hepsini birden býrakmak gerekmiyor.',
    ],
  },
  {
    tag: 'sut_urunleri',
    patterns: [
      'süt', 'süt içmeli miyim', 'yoðurt', 'peynir', 'kefir',
      'laktoz intoleransý', 'süt zararlý mý', 'bitkisel süt',
      'badem sütü', 'yulaf sütü', 'kalsiyum', 'süt ürünleri',
    ],
    responses: [
      'Süt ürünleri kalsiyum, protein, B12 ve D vitamini (takviyeli olanlar) açýsýndan deðerli. Günde 2–3 porsiyon (1 porsiyon = 1 bardak süt / 1 kâse yoðurt / 2 dilim peynir) çoðu yetiþkin için iyi bir aralýk. Tam yaðlý mý yarým yaðlý mý tartýþmasý bireysel — tam yaðlýnýn son araþtýrmalarda zararlý bulunmadýðý belirtiliyor; günlük kaloriye ve zevke göre seç.',
      'Laktoz intoleransýn varsa yoðurt, kefir, olgunlaþmýþ peynirler (eski kaþar, parmesan) genellikle sorun yaratmaz çünkü fermantasyon laktozu azaltýr. Bitkisel sütler (badem, yulaf, soya) laktozsuz alternatif ama kalsiyum ve protein içeriði deðiþir — etikete bak, kalsiyum eklenmiþ olanlarý seç. Ýnek sütüne alerjisi olan çocuklarda mutlaka pediatri deðerlendirmesi gerekir.',
    ],
  },
  {
    tag: 'kahve',
    patterns: [
      'kahve', 'günde kaç kahve', 'kahve zararlý mý', 'kahve faydalý mý',
      'türk kahvesi', 'filtre kahve', 'espresso', 'kahve mide',
      'kafeinsiz kahve', 'sabah kahvesi', 'kahve içmeli miyim',
    ],
    responses: [
      'Saðlýklý yetiþkinlerde günde 3–4 fincan (300–400mg kafein) güvenli kabul ediliyor. Kahvenin antioksidan içeriði, karaciðer saðlýðý ve Tip 2 diyabet riski üzerinde olumlu etkileri araþtýrmalarla destekleniyor. Dikkat edilecekler: aç karnýna (reflü/mide hassasiyeti), öðleden sonra geç içmek (uyku), çok þeker/krema eklemek (kalori). Hamilelikte günde 200mg (2 fincan) altýnda kalýnmasý öneriliyor.',
      'Türk kahvesi, espresso ve filtre kahvenin kafeini çok farklý: tek shot espresso ~60mg, bir fincan Türk kahvesi ~50mg, bir büyük Americano ~150mg. Kahvenin kendisinin zararý yok; problem genellikle yanýndakiler (þeker, aromalý þuruplar) veya miktar. Kalp çarpýntýsý, kaygý artýþý, uyku bozukluðu varsa miktarý düþürmek mantýklý.',
    ],
  },
  {
    tag: 'intermittent_fasting',
    patterns: [
      'aralýklý oruç', 'intermittent fasting', 'if', '16 8',
      'oruç tutmak', 'öðün atlamak', 'aç kalmak', 'yemek yemeden durmak',
      'ne zaman yesem', 'sabah kahvaltý yapmasam',
    ],
    responses: [
      'Aralýklý oruç (en yaygýný 16:8 — 16 saat yememe, 8 saatlik yeme penceresi) bazý insanlarda kilo ve metabolik parametrelerde iyileþme saðlýyor. Ancak herkese uygun deðil: hamile/emziren, yeme bozukluðu geçmiþi olan, diyabet ilacý kullanan, 18 yaþ altý ve zorlu fiziksel iþ yapanlar için önerilmez. Önemli olan yeme penceresinde kalite — "istediðin kadar her þey" yaklaþýmý faydayý iptal eder.',
      'Kahvaltýyý atlamak baþlý baþýna "zararlý" deðil; önemli olan günlük toplam. Eðer sabah açlýðýn yoksa ve öðle öðününü saðlýklý yapýyorsan bir sorun yok. Ama sabah atlayýp öðlen fast food, atýþtýrmalýk ve tatlýya yüklenmek net zarar verir. Vücudunu dinlemek + kaliteyi korumak pratik kural.',
    ],
  },
  {
    tag: 'ekran_suresi',
    patterns: [
      'ekran süresi', 'telefon kullanýmý', 'çok telefona bakýyorum',
      'dijital detox', 'mavi ýþýk', 'telefon uyku', 'ekrandan uzak',
      'göz yorgunluðu', 'bilgisayar baþýnda göz',
    ],
    responses: [
      '20-20-20 kuralý göz yorgunluðu için iþe yarar: her 20 dakikada bir, 20 saniye, 20 fit (yaklaþýk 6 metre) uzaða bak. Ekran parlaklýðýný ortam ýþýðýna eþitle, gözden en az bir kol mesafesinde tut. Yatmadan 1 saat önce ekranlarý kesmek uyku kalitesini belirgin biçimde artýrýr — mavi ýþýk filtresi iþe yarýyor ama ekran süresinin kendisi uyarýcý.',
      'Telefona bakma süresini azaltmak için: bildirimleri sessize al (özellikle sosyal medya), yatak odasýndan telefonu çýkar, gri tonlama moduna geç (dopamin cazibesi azalýr), belirli saatlerde kullaným limiti koy (iOS Screen Time / Android Digital Wellbeing). "Boþluk anlarýný telefona deðil, kýsa bir nefese veya pencereden bakmaya ayýr" denemeye deðer bir alýþkanlýk.',
    ],
  },
  {
    tag: 'alkol_tuketimi',
    patterns: [
      'alkol', 'bira', 'þarap', 'içki', 'raký', 'alkolün etkisi',
      'alkol tüketimi', 'alkol kesmek', 'alkolü azaltmak',
    ],
    responses: [
      'Güncel araþtýrmalar "güvenli bir alkol miktarý yoktur" yönünde — risk miktarla doðru orantýlý artýyor. Düþük risk için erkeklerde haftada 14, kadýnlarda 7 standart içkiyi geçmemek ve haftanýn en az 2 günü alkolsüz geçirmek önerilen aralýk. Hamilelikte, bazý ilaçlarla ve karaciðer/pankreas hastalýklarýnda alkol tamamen kaçýnýlmasý gereken bir þey. Kýrmýzý þarap "saðlýklý" imajý araþtýrmalarda destek bulmuyor — faydanýn alkolden deðil üzümden geldiði düþünülüyor.',
    ],
  },
  {
    tag: 'diyetisyen_perspektif',
    patterns: [
      'diyetisyen ne der', 'beslenme uzmaný tavsiyesi', 'diyet önerisi',
      'diyetisyenden ipucu', 'diyet planý', 'beslenme planý',
      'diyetisyen gözüyle', 'profesyonel beslenme tavsiyesi',
      'kiþiye özel diyet', 'makro besin', 'kalori hesabý', 'kalori ihtiyacý',
    ],
    responses: [
      'Bir diyetisyen önce "plan" deðil "resim" çizer: 3-7 günlük beslenme günlüðünü tutmaný ister, ne, ne zaman, neyle, hangi ortamda yediðin gözden geçirilir. Kilo, boy, aktivite, uyku, stres ve varsa kan tahlili üzerinden günlük kalori + makro (protein/yað/karbonhidrat) hedefi çýkarýr. "Yeme davranýþý" çoðu zaman besinden daha önemli — açlýk skoru, duygusal tetikleyiciler ve porsiyon farkýndalýðý ilk adýmlar. Hýzlý sonuç için verilen diyetler %95 vakada geri alýnýr; sürdürülebilir, esnek bir plan tercih edilir.',
      'Diyetisyenin temel kurallarý: (1) her öðüne bir protein ekle (yumurta/yoðurt/baklagil/et/balýk), (2) tabaðýn yarýsý sebze, (3) tam tahýlý rafineye tercih et, (4) sývýyý gün içine yay, (5) "yasak" liste deðil "ekleme" liste yap. Kilo verme için haftalýk 0.5-1 kg sürdürülebilir hedef, günde 300-500 kcal açýk yeterli — daha fazlasý kas kaybý demek.',
    ],
  },
  {
    tag: 'spor_kocu_perspektif',
    patterns: [
      'spor koçu tavsiyesi', 'antrenör ne der', 'kiþisel antrenör',
      'ne tür egzersiz yapmalýyým', 'program önerisi', 'fitness programý',
      'kas yapmak', 'kas kütlesi artýrma', 'bulk', 'cut',
      'haftada kaç gün spor', 'split program',
    ],
    responses: [
      'Bir spor koçunun yaklaþýmý: önce hareket kalitesi (form), sonra yoðunluk, sonra hacim. Hiç baþlangýç yoksa haftada 2 gün tam vücut direnç + 2 gün 20-30 dakika kardio iyi bir giriþ. 6 temel hareket: squat, kalça menteþesi (deadlift), itiþ (þýnav/bench), çekiþ (row/kürek), taþýma (farmer carry), kalça köprüsü. Her hareketi 2-3 set, 8-12 tekrar. Her hafta azýcýk artýr — tekrar, aðýrlýk ya da set. "Progressive overload" (kademeli yüklenme) kas için tek þart.',
      'Kas için üçlü: antrenman + protein + uyku. Günde kg baþýna 1.6-2g protein, 7+ saat uyku, haftada en az 10 "etkili set" kas grubu baþýna. "Bulk" dönemi günde 200-400 kcal fazla, "cut" dönemi 300-500 kcal açýk. Aðýrlýk kaldýrýrken aðrý varsa ara ver — ayrýmlar: iyi zorlanma (tutmak zor ama kontrol var) vs. yaralanma sinyali (ani keskin aðrý, þiþlik).',
    ],
  },
  {
    tag: 'psikolog_perspektif',
    patterns: [
      'psikolog destek', 'terapi', 'psikiyatr', 'ruh saðlýðý',
      'psikolojik destek', 'mental saðlýk', 'depresyon yardým',
      'anksiyete tedavi', 'terapiye gitmek', 'psikolog ne yapar',
      'kendimi kötü hissediyorum', 'ruh halim bozuk',
    ],
    responses: [
      'Psikolog ne ilaç yazar ne taný koyar (bu psikiyatrýn iþi), onun aracý konuþma terapisi — en kanýt tabanlýsý Biliþsel Davranýþçý Terapi (BDT/CBT). Ýlk 1-3 seans "tanýþma ve deðerlendirme": sorun ne, ne zaman baþladý, hayatýndaki hangi alanlarý etkiliyor. Sonra haftada 1 seans, genellikle 8-20 seans arasý bir süreç. Terapiye gitmek "zayýflýk" deðil, araç kullanma becerisi. Zihinsel saðlýk uzmaný aramak için TPD (Türk Psikologlar Derneði) üye listesine veya sosyal güvenlik kapsamýnda aile hekimi yönlendirmesine baþvurabilirsin.',
      'Psikolog gözüyle pratik ipuçlarý: (1) duygu ile düþünceyi ayýrt et — "yarýn baþaramayacaðým" bir düþünce, "endiþeliyim" bir duygu. Ýkisi farklý; düþünceler sorgulanabilir. (2) Kaçýnma sorunu büyütür; küçük maruz kalma (gradual exposure) kaygýyý azaltýr. (3) Uyku-beslenme-hareket ruh halinin temeli; bunlar bozuksa terapi yalnýz çözemez. (4) Kendini sürekli üzgün, umutsuz hissediyor ya da intihar düþüncesi varsa mutlaka psikiyatra git — bu ilaç gerekebilir demek deðil, güvenli deðerlendirme demek.',
    ],
  },
  {
    tag: 'fizyoterapi_perspektif',
    patterns: [
      'fizyoterapist', 'fizik tedavi', 'fizyoterapi',
      'kaslar aðrýyor', 'eklem aðrýsý', 'omuz aðrýsý', 'diz aðrýsý',
      'postür bozukluðu', 'skolyoz', 'duruþ bozukluðu',
      'spor yaralanmasý', 'burkulma', 'tendinit',
    ],
    responses: [
      'Fizyoterapist aðrýya deðil, aðrýnýn altýndaki hareket paternine bakar. Deðerlendirme: hareket açýklýðý, kas kuvveti, denge, postür testleri. Tedavi: manuel terapi (elle mobilizasyon), egzersiz reçetesi, yaþam tarzý düzenleme. "Aðrý çekiyorum, dinlensem geçer" yaklaþýmý çoðunlukla iþe yaramaz — doðru hareket iyileþtirir, hareketsizlik kronikleþtirir. Tipik bel aðrýsý 2-6 haftalýk egzersiz programýyla belirgin düzelir; cerrahi son seçenek.',
      'Önleyici fizyoterapi ipuçlarý: (1) Masa baþýnda saatte 2-3 dakika ayaða kalk, (2) haftada 2 kez temel esneme (hamstring, kalça fleksör, göðüs), (3) çekirdek (core) güç çalýþ — plank 30 saniye × 3 set yeterli giriþ, (4) ayakkabý seç: yürüyüþe göre destek, spora göre amortisman, (5) aðýr bir þey kaldýrýrken belden deðil kalçadan eðil. Spor yaralanmasýnda ilk 48 saat RICE (Rest-Ice-Compression-Elevation), sonra erken aktif hareket.',
    ],
  },
  {
    tag: 'dahiliye_perspektif',
    patterns: [
      'dahiliye', 'iç hastalýklarý', 'genel kontrol', 'yýllýk check up',
      'tahlil yaptýrmak', 'kan testi', 'hemogram', 'rutin muayene',
      'genel saðlýk kontrolü', 'tam kan sayýmý', 'tiroid testi',
      'karaciðer testleri', 'böbrek testleri',
    ],
    responses: [
      'Yetiþkin check-up için makul bir temel panel: tam kan sayýmý (hemogram), açlýk kan þekeri + HbA1c, tam lipid profili (LDL/HDL/trigliserit), karaciðer (ALT/AST), böbrek (kreatinin, üre), tiroid (TSH), D vitamini, B12, demir (ferritin), tam idrar tahlili, tansiyon ölçümü. 40 yaþ üstü: EKG, bazal mamografi (kadýn), PSA (erkek), ayrýca dýþkýda gizli kan. Semptom yoksa 1-2 yýlda bir yeterli; kronik hastalýk varsa hekimin söylediði sýklýkta.',
      'Tahlil sonuçlarýný kendi baþýna yorumlamaktan kaçýn — tek deðerin dýþýnda olmasý deðil, bütün resim önemli. Örn. hafif yüksek kolesterol + düþük HDL + obezite + hareketsizlik, ayný deðerin tek baþýna olmasýndan çok daha riskli. Dahiliye hekimi sorunu "sistem" üzerinden çözer: aile öyküsü, yaþam tarzý, mevcut ilaçlar, belirtiler. Kendi baþýna vitamin yüklemek yerine önce ne eksik görmek doðru yol.',
    ],
  },
  {
    tag: 'kardiyoloji_perspektif',
    patterns: [
      'kalp saðlýðý', 'kardiyoloji', 'çarpýntý', 'göðüs sýkýþmasý',
      'yüksek tansiyon', 'hipertansiyon', 'düþük tansiyon', 'tansiyon ilacý',
      'ekg', 'efor testi', 'kalp krizi riski', 'kalp hastalýðý',
      'kolesterol yüksek', 'ldl yüksek',
    ],
    responses: [
      'Kalp saðlýðýnýn 7 temel sütunu (American Heart Association "Life\'s Essential 8"): (1) saðlýklý beslenme — Akdeniz diyeti örnek, (2) düzenli fiziksel aktivite — haftada 150 dk orta þiddet, (3) sigarasýzlýk, (4) yeterli uyku — 7-9 saat, (5) saðlýklý kilo — bel çevresi erkekte <94cm, kadýnda <80cm, (6) kontrollü kan þekeri — HbA1c <5.7, (7) kontrollü kolesterol — LDL <130, (8) normal tansiyon — <120/80. 40 yaþ üzeri yýlda bir temel panel ve tansiyon takibi önerilir.',
      'Çarpýntý, nefes darlýðý, efor sýrasýnda göðüs sýkýþmasý, kolda/çeneye vuran aðrý — bu belirtileri tek baþýna deðerlendirme, kardiyoloða git. EKG + efor testi + ekokardiyografi çoðu soruyu yanýtlar. Tansiyon ilacý kendi baþýna kesilmez, ilaca baþlanmazsa da bir sabah tansiyonun yüksek olmasý taný deðildir — 2-4 haftalýk ev ölçümü ortalamasý deðerlendirilir. Tuzu azaltmak (günde 5g altý), hareket ve kilo verme ilaç dozunu belirgin düþürür.',
    ],
  },
  {
    tag: 'dermatoloji_perspektif',
    patterns: [
      'cilt saðlýðý', 'dermatoloji', 'cilt bakýmý', 'sivilce', 'akne',
      'egzama', 'sedef', 'kuru cilt', 'yaðlý cilt', 'cilt lekesi',
      'güneþ koruyucu', 'spf', 'saç dökülmesi', 'kepek', 'ben kontrolü',
    ],
    responses: [
      'Günlük cilt rutini için minimum üç adým: (1) sabah: nazik temizleyici + nemlendirici + SPF 30+ güneþ koruyucu (kýþ dahil her gün); (2) akþam: temizleyici + nemlendirici, haftada 2-3 gece hafif eksfoliasyon (AHA/BHA) veya niyasinamid serumu. Pahalý ürün deðil, tutarlýlýk önemli. Retinol yalnýzca akþam, güneþ korumasýyla birlikte. Sivilceye diþ macunu / alkol / sýk sabun tersine iritasyon yaratýr.',
      'Yeni çýkan bir ben, hýzla büyüyen leke, iyileþmeyen yara, þekil/renk deðiþtiren ben mutlaka dermatolojide deðerlendirilmeli (ABCDE kuralý: Asymmetry, Border, Color, Diameter, Evolving). Egzama, sedef, orta-þiddetli akne reçeteli tedavi ister — internetteki "doðal çözümler" çoðu zaman gecikme yaratýr. Saç dökülmesi 3 aydan uzun sürüyor ya da yamalý þekilde ise tiroid / demir / ferritin / çinko tahlili + dermatoloji deðerlendirmesi.',
    ],
  },
  {
    tag: 'goz_dis_sagligi',
    patterns: [
      'göz saðlýðý', 'göz muayenesi', 'gözlük', 'lens', 'miyop',
      'hipermetrop', 'astigmat', 'göz kuruluðu', 'katarakt',
      'diþ saðlýðý', 'diþ fýrçalama', 'diþ ipi', 'diþ hekimi',
      'diþ taþý', 'çürük', 'diþlerim sararmýþ', 'diþ eti kanamasý',
    ],
    responses: [
      'Göz: Yetiþkinler için 2 yýlda bir tam göz muayenesi (40 yaþ üstü yýlda bir — glokom, katarakt kontrolü). Ekran kullanýmýnda 20-20-20 kuralý ve yapay gözyaþý kuruluk için faydalý. Çocuklarda 1-3-6 yaþ rutin kontrolleri kritik. Ani görme kaybý, ýþýk çakmalarý, yüzer noktalar acil deðerlendirme gerektirir.',
      'Diþ: Günde 2 kez 2 dakika floridli diþ macunuyla fýrçalama + her gün diþ ipi + 6 ayda bir diþ hekimi kontrolü (aðýz saðlýðý deðerlendirmesi + gerekirse detartraj). Diþ eti kanamasý "normal" deðil — iltihabýn iþareti. Asitli içecekleri (gazoz, meyve suyu) bardaðýn içinde pipetle içip sonra aðzý suyla çalkalamak minede aþýnmayý azaltýr. Diþleri kanla, baharatlý yemeklerle deðil de yaþlanmayla sararýyorsa hekimle beyazlatma seçeneði konuþulabilir.',
    ],
  },
  {
    tag: 'bilinmiyor',
    patterns: [
      'xyz', 'asdf', 'bilmiyorum', 'anlamadým', 'ne demek',
    ],
    responses: [
      'Tam olarak emin olamadým, biraz daha açar mýsýn? Beslenme, uyku, hareket, stres, alýþkanlýklar gibi konularda yardýmcý olmaya çalýþýyorum.',
      'Bu konuda yeterli bilgim yok veya sorunu tam anlayamadým. Soruyu baþka bir þekilde yazar mýsýn?',
    ],
  },
];

// Ana intent listesi: temel + geniþ veri havuzu birleþtirilir.
// "bilinmiyor" intent'ini sona taþýmak için önce extralar, sonra bilinmiyor ekleniyor.
const unknownIntent = baseIntents.find(i => i.tag === 'bilinmiyor')!;
const baseWithoutUnknown = baseIntents.filter(i => i.tag !== 'bilinmiyor');
export const intents: Intent[] = [...baseWithoutUnknown, ...extraIntents, unknownIntent];
