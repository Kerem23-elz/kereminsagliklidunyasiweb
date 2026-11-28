import { type ReactNode, useEffect, useState, type FormEvent } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ArrowRight, ArrowUpRight, CircleAlert, Leaf, Menu, X } from 'lucide-react';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { getGetInstagramFeedQueryKey, useGetInstagramFeed } from '@workspace/api-client-react';

const queryClient = new QueryClient();
const instagram = 'https://www.instagram.com/kereminsagliklidunyasi';
const pageMeta: Record<string, { title: string; description: string }> = {
  '/': { title: "Kerem'in Sağlıklı Dünyası | Küçük adımlarla iyi yaşam", description: 'Günlük hayata uyarlanabilir sağlık ve iyi yaşam fikirleri. Küçük adımlarla, kendine iyi gelen bir rutin kur.' },
  '/hakkimda': { title: 'Hakkımda | Kerem’in Sağlıklı Dünyası', description: 'Kerem’in Sağlıklı Dünyası projesinin yaklaşımını ve ne için var olduğunu keşfet.' },
  '/rehber': { title: 'İyi Yaşam Rehberi | Kerem’in Sağlıklı Dünyası', description: 'Dengeli beslenme, hareket, uyku ve günlük alışkanlıklar üzerine genel bilgilendirici rehber.' },
  '/iletisim': { title: 'İletişim | Kerem’in Sağlıklı Dünyası', description: 'Kerem’in Sağlıklı Dünyası ile iletişime geç. E-posta uygulamanda hazır bir taslak oluştur.' },
};

function Brand() {
  return <Link href="/" className="brand" data-testid="link-brand-home" aria-label="Kerem'in Sağlıklı Dünyası ana sayfa">
    <img className="brand-logo" src="/kerem-logo.png" alt="Kerem’in Sağlıklı Dünyası logosu" data-testid="img-brand-logo" />
    <span className="brand-copy"><strong>Kerem’in Sağlıklı Dünyası</strong><small>İyi yaşam, küçük adımlar</small></span>
  </Link>;
}

function Header() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const links = [
    { href: '/', label: 'Ana sayfa', id: 'home' },
    { href: '/hakkimda', label: 'Hakkımda', id: 'about' },
    { href: '/rehber', label: 'İyi yaşam rehberi', id: 'guide' },
    { href: '/iletisim', label: 'İletişim', id: 'contact' },
  ];
  return <header className="site-header">
    <div className="container-wide nav-wrap">
      <Brand />
      <button className="mobile-toggle" type="button" aria-label={open ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen(!open)} data-testid="button-mobile-menu">
        {open ? <X size={19} /> : <Menu size={19} />}
      </button>
      <nav id="primary-navigation" className={`nav-links${open ? ' is-open' : ''}`} aria-label="Ana gezinme" data-testid="nav-primary">
        {links.map((item) => <Link key={item.id} href={item.href} className={item.id === 'contact' ? 'nav-contact' : ''} aria-current={path === item.href ? 'page' : undefined} onClick={() => setOpen(false)} data-testid={`link-nav-${item.id}`}>{item.label}</Link>)}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="container-wide">
      <div className="footer-top">
        <div className="footer-brand" data-testid="text-footer-brand">Kerem’in Sağlıklı Dünyası
          <p>İyi yaşamı büyük hedeflere değil, günlük hayattaki küçük ve sürdürülebilir adımlara yaklaştırmak için.</p>
        </div>
        <nav className="footer-links" aria-label="Alt gezinme">
          <Link href="/" data-testid="link-footer-home">Ana sayfa</Link><Link href="/hakkimda" data-testid="link-footer-about">Hakkımda</Link><Link href="/rehber" data-testid="link-footer-guide">Rehber</Link><Link href="/iletisim" data-testid="link-footer-contact">İletişim</Link>
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-footer-instagram">Instagram <ArrowUpRight size={12} aria-hidden="true" /></a>
        </nav>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Kerem’in Sağlıklı Dünyası</span><span>Bilgilendirme amaçlıdır; kişisel sağlık danışmanlığı değildir.</span></div>
    </div>
  </footer>;
}

function Layout({ children }: { children: ReactNode }) {
  return <div className="site-shell"><div className="top-note" data-testid="text-brand-note">Daha iyi hissetmek, bazen tek küçük adımla başlar</div><Header /><main className="page-main">{children}</main><Footer /></div>;
}

function FeedStatus({ limitations }: { limitations?: string[] }) {
  return <aside className="feed-limits" data-testid="notice-feed-limitations">
    <CircleAlert size={17} aria-hidden="true" />
    <div><strong>Kaynağın kapsamı</strong><p>Gönderi açıklamaları ve RSS kaynağının sunduğu medya bağlantıları gösterilir.</p>
      {limitations?.length ? <ul>{limitations.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul> : null}
    </div>
  </aside>;
}

function FeedLoading() {
  return <div className="feed-loading" role="status" aria-label="Paylaşımlar yükleniyor" data-testid="status-feed-loading">
    {[1, 2, 3].map(item => <div className="feed-skeleton" key={item}><span /><span /><span /></div>)}
  </div>;
}

function PostCards() {
  const feed = useGetInstagramFeed({ query: { queryKey: getGetInstagramFeedQueryKey() } });
  if (feed.isLoading) return <FeedLoading />;
  if (feed.isError) return <div className="feed-message error" role="alert" data-testid="status-feed-error">
    <strong>Paylaşımlar şu an yüklenemedi.</strong><p>Biraz sonra yeniden deneyebilirsin.</p>
    <button className="button-quiet" type="button" onClick={() => feed.refetch()} data-testid="button-feed-retry">Yeniden dene <ArrowRight size={15} /></button>
  </div>;
  const response = feed.data;
  if (!response?.items?.length) return <div className="feed-message" data-testid="status-feed-empty"><strong>Henüz paylaşım görünmüyor.</strong><p>Yeni içerikler geldiğinde bu alanda yer alacak.</p></div>;
  return <>
    <div className="post-list" data-testid="list-instagram-posts">
      {response.items.map((post, index) => <article key={post.id} className={`post-card${index === 0 ? ' featured' : ''}`} data-testid={`card-instagram-post-${post.id}`}>
        {post.mediaUrls[0] && <img className="post-cover" src={post.mediaUrls[0]} alt={`${post.title || 'Instagram paylaşımı'} kapak görseli`} width="640" height="420" loading="lazy" data-testid={`img-post-cover-${post.id}`} />}
        <div className="post-copy"><span className="post-index">Instagram · {String(index + 1).padStart(2, '0')}</span><h3>{post.title || 'Instagram paylaşımı'}</h3><p className="post-caption-preview">{post.caption}</p></div>
        <div className="post-card-actions"><Link href={`/paylasim/${encodeURIComponent(post.id)}`} className="post-detail-link" data-testid={`link-post-detail-${post.id}`}>Paylaşımın tamamı <ArrowRight size={15} /></Link></div>
      </article>)}
    </div>
    <FeedStatus limitations={response.dataLimitations} />
    <p className="feed-source" data-testid="text-feed-source">Kaynak: {response.source} · Son alım: {response.fetchedAt}</p>
  </>;
}

function PostDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const feed = useGetInstagramFeed({ query: { queryKey: getGetInstagramFeedQueryKey() } });
  if (feed.isLoading) return <Layout><section className="container-wide post-detail-wrap"><FeedLoading /></section></Layout>;
  if (feed.isError) return <Layout><section className="container-wide post-detail-wrap"><div className="feed-message error" role="alert" data-testid="status-post-error"><strong>Paylaşım yüklenemedi.</strong><p>İçeriğe şu an ulaşılamıyor.</p><button className="button-quiet" type="button" onClick={() => feed.refetch()} data-testid="button-post-retry">Yeniden dene <ArrowRight size={15} /></button></div></section></Layout>;
  const response = feed.data;
  let routeId = id;
  try { routeId = decodeURIComponent(id); } catch { /* Keep the raw route value for a safe no-match state. */ }
  const post = response?.items?.find(item => item.id === routeId);
  if (!post) return <Layout><section className="container-wide post-detail-wrap"><div className="feed-message" data-testid="status-post-not-found"><strong>Bu paylaşım bulunamadı.</strong><p>Bağlantı eski olabilir ya da paylaşım artık kaynakta yer almıyor.</p><Link href="/" className="button-primary" data-testid="link-post-not-found-home">Ana sayfaya dön <ArrowRight size={15} /></Link></div></section></Layout>;
  return <Layout>
    <article className="post-detail-wrap container-wide" data-testid={`article-post-detail-${post.id}`}>
      <Link href="/" className="back-link" data-testid="link-post-back"><ArrowRight size={15} /> Tüm paylaşımlar</Link>
      <header className="post-detail-heading"><div className="eyebrow">Instagram paylaşımı</div><h1 className="page-heading">{post.title || 'Paylaşım'}</h1><a className="button-primary" href={post.permalink} target="_blank" rel="noopener noreferrer" data-testid={`button-open-instagram-${post.id}`}>Instagram’da bu paylaşımı aç <ArrowUpRight size={15} /></a></header>
      <div className="post-detail-grid">
        <div className="post-media-column" data-testid={`gallery-post-media-${post.id}`}>
          {post.mediaUrls?.length ? post.mediaUrls.map((url, index) => <figure className="post-media" key={`${url}-${index}`} data-testid={`media-post-${post.id}-${index + 1}`}>
            <img src={url} alt={`${post.title || 'Instagram paylaşımı'} — medya ${index + 1}`} loading="lazy" />
            <figcaption>Medya {index + 1} / {post.mediaUrls.length}</figcaption>
          </figure>) : <div className="media-unavailable" data-testid={`status-media-unavailable-${post.id}`}><span>Medya bağlantısı bulunmuyor</span><small>Kaynak bu paylaşım için görüntülenebilir medya URL’si sağlamadı.</small></div>}
        </div>
        <aside className="post-caption-panel">
          <span className="post-index">PAYLAŞIM METNİ</span><h2>Kerem’den not</h2>
          <div className="full-caption" data-testid={`text-post-caption-${post.id}`}>{post.caption}</div>
          <div className="post-metrics-unavailable" data-testid={`status-post-metrics-${post.id}`}><strong>Instagram etkileşim verileri mevcut değil</strong><p>Bu kaynak beğeni sayısı, yorum sayısı veya yorum içeriği sağlamıyor.</p><dl><div><dt>İçerik türü</dt><dd>{post.mediaType ?? 'Kaynakta belirtilmiyor'}</dd></div><div><dt>Beğeniler</dt><dd>{post.likeCount ?? 'Kaynakta bulunmuyor'}</dd></div><div><dt>Yorumlar</dt><dd>{post.commentCount ?? 'Kaynakta bulunmuyor'}</dd></div></dl></div>
        </aside>
      </div>
      <FeedStatus limitations={response?.dataLimitations} />
      {response && <p className="feed-source" data-testid="text-post-feed-source">Kaynak: {response.source} · Son alım: {response.fetchedAt}</p>}
    </article>
  </Layout>;
}

function Home() {
  return <Layout>
    <section className="hero">
      <div className="container-wide hero-grid">
        <div className="fade-up">
          <div className="eyebrow">Günlük iyi yaşam notları</div>
          <h1>Kendine iyi bakmak, <em>küçük</em> şeylerle başlar.</h1>
          <p className="hero-copy">Daha dengeli bir tabak, kısa bir yürüyüş, biraz daha iyi bir uyku… Sağlıklı yaşamı ulaşılmaz bir hedef değil, hayatın içindeki küçük seçimler olarak konuşalım.</p>
          <div className="actions"><Link href="/rehber" className="button-primary" data-testid="link-hero-guide">Rehbere göz at <ArrowRight size={16} /></Link><Link href="/hakkimda" className="button-quiet" data-testid="link-hero-about">Bu proje hakkında</Link></div>
        </div>
        <div className="hero-art fade-up delay-2" aria-label="Sofrada dengeli ve doğal bir öğünü çağrıştıran illüstrasyon" role="img" data-testid="illustration-hero-still-life">
          <div className="sun-disc" /><div className="art-blob" /><div className="still-life" /><div className="orbit-label">Kendine göre, kendi hızında</div><div className="art-caption">İyi hissetmenin yolu tek değil.</div>
        </div>
      </div>
    </section>
    <section className="posts-section">
      <div className="container-wide">
        <div className="section-head"><div><div className="eyebrow">Instagram’dan</div><h2 style={{ marginTop: 13 }}>Paylaşımlar</h2></div><p>RSS kaynağından alınan gönderi metinleri ve mevcut medya bağlantıları.</p></div>
        <PostCards />
        <p className="actions" style={{ margin: '22px 0 0' }}><a className="button-quiet" href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-instagram-profile">Instagram profilini gör <ArrowUpRight size={15} /></a></p>
      </div>
    </section>
    <section className="promise-band">
      <div className="container-wide">
        <div className="promise-grid">
          <div><div className="eyebrow">Biraz daha iyi, her gün</div><h2>Değişim, kendine yüklenmeden de olur.</h2></div>
          <div className="promise-copy"><p>Burada kusursuz rutinler ya da herkese uyan tek bir formül yok. Merak etmeye, denemeye ve sana iyi geleni fark etmeye alan var.</p><Link className="button-quiet" href="/hakkimda" data-testid="link-promise-about">Yaklaşımımızı tanı <ArrowRight size={15} /></Link></div>
        </div>
        <div className="feature-row">
          <article className="feature"><span>01 / BESLENME</span><h3>Denge, yasaklar değil</h3><p>Çeşitliliğe ve günlük hayata uyan seçimlere odaklanan notlar.</p></article>
          <article className="feature"><span>02 / HAREKET</span><h3>Hareketin sana uysun</h3><p>Gün içine sığabilecek, başlangıç için nazik fikirler.</p></article>
          <article className="feature"><span>03 / RİTİM</span><h3>Dinlenmeye de yer var</h3><p>Uyku ve günlük düzen üzerine gerçekçi hatırlatmalar.</p></article>
        </div>
      </div>
    </section>
  </Layout>;
}

function About() {
  return <Layout>
    <section className="page-intro container-wide">
      <div className="eyebrow">Hakkımızda</div><h1 className="page-heading">İyi yaşamı, hayatın içinden konuşalım.</h1>
      <p className="page-lede">Kerem’in Sağlıklı Dünyası, günlük sağlık ve iyi yaşam konularını daha anlaşılır, uygulanabilir ve insana yakın bir dille paylaşmak için yola çıkmış bir içerik projesi.</p>
    </section>
    <section className="about-layout container-wide">
      <aside className="about-stamp" data-testid="card-about-principle"><small>Bu alanın fikri</small><strong>Her gün yeniden başlayabilirsin.</strong><Leaf size={26} color="#e6ad78" aria-hidden="true" /></aside>
      <div className="about-copy">
        <h2>Küçük adımlara yer açıyoruz.</h2>
        <p>Sağlıklı yaşam bazen büyük kararlarla anılıyor. Oysa günlük hayatta kendine ayırdığın kısa bir mola, biraz hareket etmek ya da öğünlerine farklı seçenekler eklemek de bu yolculuğun parçası olabilir.</p>
        <p>Bu sayfa; beslenme, hareket, uyku ve gündelik alışkanlıklar üzerine genel bilgi ve fikirleri bir araya getirir. Amacımız reçete vermek değil, kendi yaşamına uygun sorular sorman için sakin bir başlangıç noktası sunmak.</p>
        <div className="about-note" data-testid="text-about-boundary">Bu proje, herhangi bir mesleki unvan veya kişisel sağlık danışmanlığı iddiası taşımaz. İçerikler genel bilgilendirme içindir; kişisel sağlık konularında sağlık profesyoneline danış.</div>
        <p style={{ marginTop: 24 }}>Bu topluluğun bir parçası olmak, paylaşımları takip etmek ya da bir fikir iletmek istersen Instagram’da <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-about-instagram">@kereminsagliklidunyasi</a> hesabını bulabilirsin.</p>
      </div>
    </section>
  </Layout>;
}

const guideSections = [
  { id: 'beslenme', number: '01', title: 'Dengeli beslenme', intro: 'Tek bir öğün ya da besin bütün resmi anlatmaz. Çeşitlilik ve sürdürülebilir seçimler iyi bir başlangıç olabilir.', points: ['Öğünlerinde farklı besin gruplarına yer vermeyi deneyebilirsin.', 'Mevsiminde sebze ve meyveler, tahıllar ve farklı protein kaynakları çeşitlilik sağlayabilir.', 'Su ihtiyacı kişiye ve koşullara göre değişir; gün içinde susuzluk hissini takip et.'] },
  { id: 'hareket', number: '02', title: 'Günlük hareket', intro: 'Hareket için tek bir doğru biçim yok. Günlük rutinine uyan, keyif aldığın bir seçenekle başlamak mümkün.', points: ['Kısa yürüyüşler veya hafif esneme, gün içinde hareket için seçenek olabilir.', 'Uzun süre oturuyorsan arada ayağa kalkıp hareket etmeyi hatırlatıcı kullanabilirsin.', 'Yeni bir aktiviteyi kendi kapasiten ve koşulların doğrultusunda seç.'] },
  { id: 'uyku', number: '03', title: 'Uyku ve dinlenme', intro: 'Dinlenme ihtiyacı kişiden kişiye değişir. Düzenli bir akşam ritmi oluşturmak bazı kişiler için yardımcı olabilir.', points: ['Mümkün olduğunda benzer saatlerde yatıp kalkmayı deneyebilirsin.', 'Yatmadan önce daha sakin bir rutin için kendine zaman ayır.', 'Uyku sorunların sürüyorsa bir sağlık profesyoneliyle konuş.'] },
  { id: 'aliskanliklar', number: '04', title: 'Küçük günlük alışkanlıklar', intro: 'Bir alışkanlığı sürdürmek için onu hayatına kolayca ekleyebileceğin bir yere koy.', points: ['Tek bir küçük hedef seç ve sana uygun bir zaman belirle.', 'İlerlemeyi mükemmellikle değil, tekrar deneyebilmekle düşün.', 'İhtiyaçların ve koşulların değiştiğinde planını yeniden düzenle.'] },
];

function Guide() {
  return <Layout>
    <section className="page-intro guide-intro container-wide">
      <div className="eyebrow">İyi yaşam rehberi</div><h1 className="page-heading">Daha iyi hissetmek için küçük fikirler.</h1>
      <p className="page-lede">Beslenmeden uykuya, günlük hayatına uyarlayabileceğin genel bilgiler. Hepsini birden değil, sana anlamlı gelen bir adımı seç.</p>
      <div className="guide-disclaimer" data-testid="notice-guide-disclaimer"><CircleAlert size={18} aria-hidden="true" /><span><strong>Önemli not:</strong> Bu rehber genel eğitim ve bilgilendirme amaçlıdır; tanı koymaz ve kişiye özel tedavi önerisi sunmaz. Sağlık soruların, belirtilerin veya özel ihtiyaçların için sağlık profesyoneline danış.</span></div>
    </section>
    <section className="container-wide guide-grid" aria-label="İyi yaşam konuları">
      {guideSections.map(section => <article className="guide-card" id={section.id} key={section.id} data-testid={`card-guide-${section.id}`}>
        <span className="guide-num">{section.number} / YAŞAM NOTU</span><h2>{section.title}</h2><p>{section.intro}</p><ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>
      </article>)}
    </section>
    <aside className="container-wide daily-prompt" data-testid="text-guide-prompt"><div><strong>Bugün için tek bir soru:</strong><br /><span>Kendine iyi gelecek en küçük adım ne olabilir?</span></div><Link className="button-quiet" href="/iletisim" data-testid="link-guide-contact">Bize yaz <ArrowRight size={15} /></Link></aside>
  </Layout>;
}

function Contact() {
  const [status, setStatus] = useState<{ type: 'error' | 'success'; message: string } | null>(null);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const subject = String(data.get('subject') || '').trim();
    const message = String(data.get('message') || '').trim();
    if (!name || !email || !subject || !message) {
      setStatus({ type: 'error', message: 'Lütfen tüm alanları doldur.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus({ type: 'error', message: 'Lütfen geçerli bir e-posta adresi yaz.' });
      return;
    }
    const body = `Ad: ${name}\nE-posta: ${email}\n\nMesaj:\n${message}`;
    const mailto = `mailto:kereminsagliklidunyasi@gmail.com,keremdemir.krmdmr@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus({ type: 'success', message: 'E-posta uygulaman açılmalı. Taslağı kontrol edip göndermek için e-posta uygulamanda ayrıca “Gönder” düğmesine basman gerekir.' });
    window.location.href = mailto;
  }
  return <Layout>
    <section className="page-intro container-wide">
      <div className="eyebrow">İletişim</div><h1 className="page-heading">Bir merhaba bırak.</h1>
      <p className="page-lede">Sorun, önerin veya paylaşmak istediğin bir konu varsa yazabilirsin. Form, e-posta uygulamanda hazır bir taslak açar.</p>
    </section>
    <section className="container-wide contact-layout">
      <aside className="contact-info" data-testid="card-contact-details">
        <h2>Doğrudan e-posta</h2><p>Bir e-posta adresini seçerek de kendi uygulamanda yeni bir mesaj oluşturabilirsin.</p>
        <div className="email-links">
          <a href="mailto:kereminsagliklidunyasi@gmail.com" data-testid="link-email-community">kereminsagliklidunyasi@gmail.com</a>
          <a href="mailto:keremdemir.krmdmr@gmail.com" data-testid="link-email-kerem">keremdemir.krmdmr@gmail.com</a>
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-contact-instagram">Instagram’da @kereminsagliklidunyasi <ArrowUpRight size={13} /></a>
        </div>
      </aside>
      <div className="form-panel">
        <form onSubmit={handleSubmit} noValidate data-testid="form-contact">
          <div className="form-grid">
            <div className="field"><label htmlFor="contact-name">Adın</label><input id="contact-name" name="name" autoComplete="name" required minLength={2} placeholder="Adını yaz" data-testid="input-contact-name" /></div>
            <div className="field"><label htmlFor="contact-email">E-posta adresin</label><input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="ornek@eposta.com" data-testid="input-contact-email" /></div>
            <div className="field full"><label htmlFor="contact-subject">Konu</label><input id="contact-subject" name="subject" required minLength={2} placeholder="Mesajının konusu" data-testid="input-contact-subject" /></div>
            <div className="field full"><label htmlFor="contact-message">Mesajın</label><textarea id="contact-message" name="message" required minLength={5} placeholder="Aklındakileri buraya yaz..." data-testid="input-contact-message" /></div>
          </div>
          <p className="form-help">Gönder düğmesi mesajı doğrudan iletmez. E-posta uygulaman açılır ve alıcılar ile mesaj içeriği taslağa eklenir; göndermek için uygulamanda ayrıca onay vermen gerekir.</p>
          {status && <p className={status.type === 'error' ? 'form-error' : 'form-status'} role="status" data-testid={`status-contact-${status.type}`}>{status.message}</p>}
          <button type="submit" className="button-primary" data-testid="button-contact-submit">E-posta taslağı oluştur <ArrowRight size={15} /></button>
        </form>
      </div>
    </section>
  </Layout>;
}

function NotFoundPage() {
  return <Layout><section className="not-found container-wide">
    <div className="eyebrow" style={{ justifyContent: 'center' }}>Burada değil</div>
    <h1>Bu sayfayı bulamadık.</h1>
    <p className="page-lede" style={{ margin: '0 auto 25px' }}>Adres değişmiş olabilir. Ana sayfadan devam edebilir ya da rehbere göz atabilirsin.</p>
    <div className="actions" style={{ justifyContent: 'center' }}><Link href="/" className="button-primary" data-testid="link-not-found-home">Ana sayfaya dön <ArrowRight size={15} /></Link><Link href="/rehber" className="button-quiet" data-testid="link-not-found-guide">Rehberi aç</Link></div>
  </section></Layout>;
}

function Router() {
  const [location] = useLocation();
  const current = location.startsWith('/paylasim/') ? { title: 'Instagram paylaşımı | Kerem’in Sağlıklı Dünyası', description: 'Kerem’in Sağlıklı Dünyası Instagram paylaşımının tam metni ve kaynak medyası.' } : pageMeta[location] ?? { title: 'Sayfa bulunamadı | Kerem’in Sağlıklı Dünyası', description: 'Aradığın sayfa bulunamadı.' };
  useEffect(() => {
    document.title = current.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute('content', current.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', current.title);
    const ogDescription = document.querySelector('meta[property="og:description"]');
    if (ogDescription) ogDescription.setAttribute('content', current.description);
  }, [current.title, current.description]);
  return <RoutedErrorBoundary>
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/hakkimda" component={About} />
      <Route path="/rehber" component={Guide} />
      <Route path="/iletisim" component={Contact} />
      <Route path="/paylasim/:id" component={PostDetail} />
      <Route component={NotFoundPage} />
    </Switch>
  </RoutedErrorBoundary>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter>
      <Toaster />
    </TooltipProvider>
  </QueryClientProvider>;
}

export default App;
