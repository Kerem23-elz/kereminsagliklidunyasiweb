import { type ReactNode, useEffect, useState, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ArrowRight, ArrowUpRight, CircleAlert, Leaf, Menu, X, Send, MessageCircle, RotateCcw, Mail, User as UserIcon, Paperclip } from 'lucide-react';
import { SiFacebook, SiInstagram } from 'react-icons/si';
import { Link, Route, Switch, useLocation, useParams, Router as WouterRouter } from 'wouter';
import { getGetInstagramFeedQueryKey, useGetInstagramFeed } from '@workspace/api-client-react';
import { getModel, predict, type HistoryTurn } from '@/ai/model';
import { logMessage, fetchHistory } from '@/ai/persistence';
import { webLookup } from '@/ai/web';
import { AuthProvider, useAuth } from '@/auth/auth-context';
import { AuthPage } from '@/pages/auth-page';
import { AccountPage } from '@/pages/account-page';
import { AdminPage } from '@/pages/admin-page';
import { ResetPasswordPage } from '@/pages/reset-password-page';

const queryClient = new QueryClient();
const instagram = 'https://www.instagram.com/kereminsagliklidunyasi';
const pageMeta: Record<string, { title: string; description: string }> = {
  '/': { title: "Kerem'in Sağlıklı Dünyası | Küçük adımlarla iyi yaşam", description: 'Günlük hayata uyarlanabilir sağlık ve iyi yaşam fikirleri. Küçük adımlarla, kendine iyi gelen bir rutin kur.' },
  '/hakkimda': { title: "Hakkımda | Kerem'in Sağlıklı Dünyası", description: "Kerem'in Sağlıklı Dünyası projesinin yaklaşımını ve ne için var olduğunu keşfet." },
  '/rehber': { title: "İyi Yaşam Rehberi | Kerem'in Sağlıklı Dünyası", description: 'Dengeli beslenme, hareket, uyku ve günlük alışkanlıklar üzerine genel bilgilendirici rehber.' },
  '/iletisim': { title: "İletişim | Kerem'in Sağlıklı Dünyası", description: "Kerem'in Sağlıklı Dünyası ile iletişime geç. Mesajın doğrudan sahiplerine iletilir." },
  '/giris': { title: 'Giriş yap | Sağlıklı Yaşam ID', description: 'Sağlıklı Yaşam ID ile giriş yap veya yeni hesap oluştur.' },
  '/hesap': { title: 'Hesabım | Sağlıklı Yaşam ID', description: 'Hesap bilgilerini ve asistan tercihlerini yönet.' },
  '/admin': { title: 'Admin paneli', description: 'Yönetim paneli.' },
};

function Brand() {
  return <Link href="/" className="brand" data-testid="link-brand-home" aria-label="Kerem'in Sağlıklı Dünyası ana sayfa">
    <img className="brand-logo" src="/kerem-logo.png" alt="Kerem'in Sağlıklı Dünyası logosu" data-testid="img-brand-logo" />
    <span className="brand-copy"><strong>Kerem'in Sağlıklı Dünyası</strong><small>İyi yaşam, küçük adımlar</small></span>
  </Link>;
}

function Header() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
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
        {user ? (
          <Link href="/hesap" className="nav-user" onClick={() => setOpen(false)} data-testid="link-nav-account">
            {user.avatarDataUrl
              ? <img src={user.avatarDataUrl} alt="" style={{ width: 24, height: 24, borderRadius: '50%', objectFit: 'cover' }} />
              : <UserIcon size={16} aria-hidden="true" />}
            <span>#{user.id}</span>
          </Link>
        ) : (
          <Link href="/giris" className="nav-user" onClick={() => setOpen(false)} data-testid="link-nav-login">
            <UserIcon size={16} aria-hidden="true" /> Giriş
          </Link>
        )}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="site-footer">
    <div className="container-wide">
      <div className="footer-top">
        <div className="footer-brand" data-testid="text-footer-brand">Kerem'in Sağlıklı Dünyası
          <p>İyi yaşamı büyük hedeflere değil, günlük hayattaki küçük ve sürdürülebilir adımlara yaklaştırmak için.</p>
        </div>
        <nav className="footer-links" aria-label="Alt gezinme">
          <Link href="/" data-testid="link-footer-home">Ana sayfa</Link><Link href="/hakkimda" data-testid="link-footer-about">Hakkımda</Link><Link href="/rehber" data-testid="link-footer-guide">Rehber</Link><Link href="/iletisim" data-testid="link-footer-contact">İletişim</Link>
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-footer-instagram">Instagram <ArrowUpRight size={12} aria-hidden="true" /></a>
        </nav>
      </div>
      <div className="footer-social" aria-label="Sosyal medya ve e-posta" data-testid="group-footer-social">
        <a href="mailto:kereminsagliklidunyasi@gmail.com,keremdemir.krmdmr@gmail.com" aria-label="İki e-posta adresine e-posta gönder" data-testid="link-footer-email"><Mail size={18} aria-hidden="true" /></a>
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram'da Kerem'in Sağlıklı Dünyası" data-testid="link-footer-instagram-icon"><SiInstagram size={18} aria-hidden="true" /></a>
        <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" aria-label="Facebook'ta Kerem'in Sağlıklı Dünyası" data-testid="link-footer-facebook"><SiFacebook size={18} aria-hidden="true" /></a>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Kerem'in Sağlıklı Dünyası</span><span>Bilgilendirme amaçlıdır; kişisel sağlık danışmanlığı değildir.</span></div>
    </div>
  </footer>;
}

function Layout({ children }: { children: ReactNode }) {
  return <div className="site-shell"><div className="top-note" data-testid="text-brand-note">Daha iyi hissetmek, bazen tek küçük adımla başlar</div><Header /><main className="page-main">{children}</main><Footer /></div>;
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
      <header className="post-detail-heading"><div className="eyebrow">Instagram paylaşımı</div><h1 className="page-heading">{post.title || 'Paylaşım'}</h1><a className="button-primary" href={post.permalink} target="_blank" rel="noopener noreferrer" data-testid={`button-open-instagram-${post.id}`}>Instagram'da bu paylaşımı aç <ArrowUpRight size={15} /></a></header>
      <div className="post-detail-grid">
        <div className="post-media-column" data-testid={`gallery-post-media-${post.id}`}>
          {post.mediaUrls?.length ? post.mediaUrls.map((url, index) => <figure className="post-media" key={`${url}-${index}`} data-testid={`media-post-${post.id}-${index + 1}`}>
            <img src={url} alt={`${post.title || 'Instagram paylaşımı'} — medya ${index + 1}`} loading="lazy" />
            <figcaption>Medya {index + 1} / {post.mediaUrls.length}</figcaption>
          </figure>) : <div className="media-unavailable" data-testid={`status-media-unavailable-${post.id}`}><span>Medya bağlantısı bulunmuyor</span><small>Kaynak bu paylaşım için görüntülenebilir medya URL'si sağlamadı.</small></div>}
        </div>
        <aside className="post-caption-panel">
          <span className="post-index">PAYLAŞIM METNİ</span><h2>Kerem'den not</h2>
          <div className="full-caption" data-testid={`text-post-caption-${post.id}`}>{post.caption}</div>
        </aside>
      </div>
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
        <div className="section-head"><div><div className="eyebrow">Instagram'dan</div><h2 style={{ marginTop: 13 }}>Paylaşımlar</h2></div></div>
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
      <div className="eyebrow">Hakkımda</div><h1 className="page-heading">Merhaba, ben Kerem!</h1>
      <p className="page-lede">Kerem'in Sağlıklı Dünyası, sağlık ve iyi yaşam konularını çocukların ve ailelerin anlayabileceği bir dille paylaşmak için kurduğum bir içerik projesi.</p>
    </section>
    <section className="about-layout container-wide">
      <aside className="about-profile" data-testid="card-about-profile">
        <img src="/kerem-profil.webp" alt="Kerem Demir" className="about-profile-photo" />
        <strong>Kerem Demir</strong>
        <small>Sağlıklı Yaşam Meraklısı</small>
        <Leaf size={22} color="#e6ad78" aria-hidden="true" style={{ marginTop: 8 }} />
      </aside>
      <div className="about-copy">
        <h2>Benim hakkımda</h2>
        <p>Ben Kerem — küçük bir çocuğum ve sağlıklı yaşam konularına gerçekten merak duyuyorum. Beslenme, hareket, uyku ve günlük alışkanlıkların hayatımızı nasıl daha iyi hale getirebileceğini araştırıyorum ve öğrendiklerimi burada paylaşıyorum.</p>
        <p>Bu projeyi başlatmamın sebebi, sağlıklı yaşamın sadece yetişkinlere değil, her yaştan insana hitap etmesi gerektiğine inanmam. Küçük adımlarla büyük değişimler mümkün!</p>

        <div className="about-supervisors" data-testid="card-about-supervisors">
          <span className="eyebrow" style={{ fontSize: 9, letterSpacing: '.12em', color: '#758074' }}>TIBBİ DENETİM</span>
          <p style={{ margin: '8px 0 4px', fontSize: 13, color: '#526358' }}>Bu sitenin içerikleri, uzman hekim ebeveynlerim tarafından denetlenmektedir:</p>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <li><strong>Uzm. Dr. Mustafa Volkan Demir</strong></li>
            <li><strong>Uzm. Dr. Tuba Öztürk Demir</strong></li>
          </ul>
        </div>

        <div className="about-note" data-testid="text-about-boundary">Bu proje, kişisel sağlık danışmanlığı iddiası taşımaz. İçerikler genel bilgilendirme içindir; kişisel sağlık konularında bir sağlık profesyoneline danışmak önemlidir.</div>
        <p style={{ marginTop: 24 }}>Paylaşımları takip etmek ya da bir fikir iletmek istersen Instagram'da <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-about-instagram">@kereminsagliklidunyasi</a> hesabını bulabilirsin.</p>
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
  const [busy, setBusy] = useState(false);
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      subject: String(data.get('subject') || '').trim(),
      message: String(data.get('message') || '').trim(),
      website: String(data.get('website') || ''), // honeypot
    };
    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      setStatus({ type: 'error', message: 'Lütfen tüm alanları doldur.' });
      return;
    }
    setBusy(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; emailed?: boolean; note?: string; error?: string };
      if (!response.ok) {
        setStatus({ type: 'error', message: result.error || 'Mesaj gönderilemedi.' });
        return;
      }
      setStatus({ type: 'success', message: result.note || 'Mesajın iletildi. Teşekkürler!' });
      form.reset();
    } catch {
      setStatus({ type: 'error', message: 'Bağlantı sorunu. Lütfen biraz sonra tekrar dene.' });
    } finally {
      setBusy(false);
    }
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
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-contact-instagram">Instagram'da @kereminsagliklidunyasi <ArrowUpRight size={13} /></a>
          <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" data-testid="link-contact-facebook">Facebook'ta Kerem'in Sağlıklı Dünyası <ArrowUpRight size={13} /></a>
        </div>
        <div className="contact-social-icons" aria-label="Sosyal medya ve e-posta">
          <a href="mailto:kereminsagliklidunyasi@gmail.com,keremdemir.krmdmr@gmail.com" aria-label="İki e-posta adresine e-posta gönder" data-testid="link-contact-email-icon"><Mail size={19} aria-hidden="true" /></a>
          <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram'da Kerem'in Sağlıklı Dünyası" data-testid="link-contact-instagram-icon"><SiInstagram size={19} aria-hidden="true" /></a>
          <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" aria-label="Facebook'ta Kerem'in Sağlıklı Dünyası" data-testid="link-contact-facebook-icon"><SiFacebook size={19} aria-hidden="true" /></a>
        </div>
      </aside>
      <div className="form-panel">
        <form onSubmit={handleSubmit} noValidate data-testid="form-contact">
          <div className="form-grid">
            <div className="field"><label htmlFor="contact-name">Adın</label><input id="contact-name" name="name" autoComplete="name" required minLength={2} placeholder="Adını yaz" data-testid="input-contact-name" /></div>
            <div className="field"><label htmlFor="contact-email">E-posta adresin</label><input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="ornek@eposta.com" data-testid="input-contact-email" /></div>
            <div className="field full"><label htmlFor="contact-subject">Konu</label><input id="contact-subject" name="subject" required minLength={2} placeholder="Mesajının konusu" data-testid="input-contact-subject" /></div>
            <div className="field full"><label htmlFor="contact-message">Mesajın</label><textarea id="contact-message" name="message" required minLength={5} placeholder="Aklındakileri buraya yaz..." data-testid="input-contact-message" /></div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
          </div>
          <p className="form-help">Mesajın doğrudan sahiplerin iki e-postasına iletilir ve panele düşer. Ayrıca bir cihaz işlemi gerekmez.</p>
          {status && <p className={status.type === 'error' ? 'form-error' : 'form-status'} role="status" data-testid={`status-contact-${status.type}`}>{status.message}</p>}
          <button type="submit" className="button-primary" disabled={busy} data-testid="button-contact-submit">{busy ? 'Gönderiliyor…' : 'Mesajı gönder'} <ArrowRight size={15} /></button>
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
  const current = location.startsWith('/paylasim/') ? { title: "Instagram paylaşımı | Kerem'in Sağlıklı Dünyası", description: "Kerem'in Sağlıklı Dünyası Instagram paylaşımının tam metni ve kaynak medyası." } : pageMeta[location] ?? { title: "Sayfa bulunamadı | Kerem'in Sağlıklı Dünyası", description: 'Aradığın sayfa bulunamadı.' };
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
      <Route path="/giris"><Layout><AuthPage /></Layout></Route>
      <Route path="/sifre-sifirla"><Layout><ResetPasswordPage /></Layout></Route>
      <Route path="/hesap"><Layout><AccountPage /></Layout></Route>
      <Route path="/admin"><Layout><AdminPage /></Layout></Route>
      <Route component={NotFoundPage} />
    </Switch>
  </RoutedErrorBoundary>;
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

type ChatAttachment = { dataUrl: string; type: 'image' | 'file'; name: string };
type ChatMessage = { role: 'user' | 'assistant'; content: string; intentTag?: string; attachment?: ChatAttachment };

function HealthAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');
  const [retryText, setRetryText] = useState('');
  const [liveText, setLiveText] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (open) logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, liveText, open]);

  // Sayfa açıldığında daha önce bu cihazda yapılmış sohbeti geri yükle.
  useEffect(() => {
    let cancelled = false;
    void fetchHistory().then(items => {
      if (cancelled || !items.length) return;
      setMessages(items.map(item => ({
        role: item.role,
        content: item.content,
        intentTag: item.intentTag ?? undefined,
      })));
    });
    return () => { cancelled = true; };
  }, []);

  async function submitMessage(text: string) {
    const content = text.trim().slice(0, 4000);
    if ((!content && !attachment) || streaming) return;
    setDraft('');
    setError('');
    setRetryText(content);
    const currentAttachment = attachment;
    setAttachment(null);
    const userMessage: ChatMessage = {
      role: 'user',
      content: content || (currentAttachment ? `(${currentAttachment.type === 'image' ? 'görsel' : 'dosya'} eklendi: ${currentAttachment.name})` : ''),
      attachment: currentAttachment ?? undefined,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setStreaming(true);
    setLiveText('');
    const assistantIndex = nextMessages.length;
    setMessages([...nextMessages, { role: 'assistant', content: '' }]);
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      // Model sayfa açılırken eğitiliyor; ilk çağrıda cache'lenir.
      const model = getModel();
      // Son 6 turu konuşma bağlamı olarak geçir (bellek + takip sorusu desteği).
      const history: HistoryTurn[] = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content,
        intentTag: m.intentTag,
      }));
      const personal = user ? { name: user.name, preferences: user.preferences as { yas?: string; hedefler?: string; alerjiler?: string; notlar?: string } } : undefined;
      const prediction = predict(model, content || userMessage.content, history, personal);
      let answer = prediction.response;
      if (currentAttachment?.type === 'image') {
        answer = `Görseli görebiliyorum (önizleme olarak). İçeriği tıbbi olarak yorumlamak için bir uzmana göstermek en doğrusu. Yine de sorunu tarif edersen yardımcı olmaya çalışırım.\n\n${answer}`;
      }

      // Yerel model emin değilse: önce OpenAI API, sonra Wikipedia özeti.
      if (prediction.shouldWebLookup) {
        const API_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
        let usedAI = false;
        try {
          const aiHistory = history.slice(-6).map(h => ({ role: h.role, content: h.content }));
          const aiRes = await fetch(`${API_URL}/api/chat/ai`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: content || userMessage.content, history: aiHistory }),
            signal: controller.signal,
          });
          if (aiRes.ok) {
            const aiData = await aiRes.json() as { reply?: string };
            if (aiData.reply) {
              answer = aiData.reply;
              usedAI = true;
            }
          }
        } catch {
          // AI servisi yoksa Wikipedia'ya düş
        }
        if (!usedAI) {
          const web = await webLookup(content, controller.signal).catch(() => null);
          if (web) {
            answer = `Yerel bilgi havuzunda tam karşılığı yok, Wikipedia özeti:\n\n${web.text}\n\nKaynak: ${web.title} — ${web.source}\n\nBu bilgi genel bir ansiklopedi özetidir; sağlık kararları için bir profesyonele danışmak önemli.`;
          }
        }
      }

      // Kullanıcının mesajına tespit edilen intent'i etiketle (sonraki tur için bağlam).
      setMessages(current => current.map((item, index) =>
        index === assistantIndex - 1 ? { ...item, intentTag: prediction.intent.tag } : item,
      ));

      // Veri tabanına kaydet: kullanıcı mesajı + asistan yanıtı (fire-and-forget).
      logMessage({
        role: 'user',
        content: userMessage.content,
        intentTag: prediction.intent.tag,
        attachmentDataUrl: currentAttachment?.dataUrl,
        attachmentType: currentAttachment?.type,
        attachmentName: currentAttachment?.name,
      });
      logMessage({
        role: 'assistant',
        content: answer,
        intentTag: prediction.intent.tag,
        confidence: prediction.confidence,
        isFallback: prediction.isFallback,
        usedContext: prediction.usedContext,
      });

      // Doğal bir "yazıyor" hissi için yanıtı kelime kelime akıtalım.
      const words = answer.split(/(\s+)/);
      let accumulated = '';
      for (const word of words) {
        if (controller.signal.aborted) return;
        accumulated += word;
        setLiveText(word);
        setMessages(current => current.map((item, index) =>
          index === assistantIndex ? { ...item, content: accumulated, intentTag: prediction.intent.tag } : item,
        ));
        // Kelimeler arasında 18–40 ms rastgele bekle.
        await new Promise(resolve => setTimeout(resolve, 18 + Math.random() * 22));
      }
      setRetryText('');
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') return;
      setError(cause instanceof Error ? cause.message : 'Bir sorun oluştu. Lütfen yeniden dene.');
      setMessages(current => current.filter((_, index) => index !== assistantIndex && index !== assistantIndex - 1));
    } finally {
      setStreaming(false);
      setLiveText('');
      controllerRef.current = null;
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void submitMessage(draft);
    }
  }

  function clearConversation() {
    controllerRef.current?.abort();
    setMessages([]);
    setError('');
    setRetryText('');
    setDraft('');
    setStreaming(false);
    setLiveText('');
  }

  return <div className="assistant-root" data-testid="widget-health-assistant">
    {open && <section className="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title" data-testid="panel-health-assistant">
      <header className="assistant-header">
        <div className="assistant-mark" aria-hidden="true"><Leaf size={19} /></div>
        <div><span className="assistant-kicker">İYİ YAŞAM SOHBETİ</span><h2 id="assistant-title">Aklındaki soruyu sor</h2></div>
        <button type="button" className="assistant-icon-button" onClick={clearConversation} aria-label="Sohbeti temizle" data-testid="button-assistant-clear"><RotateCcw size={16} /></button>
        <button type="button" className="assistant-icon-button" onClick={() => setOpen(false)} aria-label="Asistanı kapat" data-testid="button-assistant-close"><X size={18} /></button>
      </header>
      <p className="assistant-notice" data-testid="notice-assistant-safety">Bu asistan genel bilgilendirme sunar; tanı koymaz veya kişisel tedavi önermez. Kişisel sağlık konularında bir sağlık profesyoneline danış.</p>
      <div className="assistant-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Sohbet mesajları" data-testid="list-assistant-messages">
        {!messages.length ? <div className="assistant-welcome" data-testid="empty-assistant-chat"><span>MERHABA</span><p>Beslenme, uyku, hareket veya günlük alışkanlıklarla ilgili genel bir soruyla başlayabilirsin.</p><div className="assistant-suggestions">{['Daha dengeli bir öğün nasıl kurabilirim?', 'Gün içinde hareket etmeye nasıl başlayabilirim?'].map((item, index) => <button key={item} type="button" onClick={() => void submitMessage(item)} disabled={streaming} data-testid={`button-assistant-suggestion-${index + 1}`}>{item}</button>)}</div></div> :
          messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={`${index}-${message.role}`} data-testid={`message-assistant-${message.role}-${index + 1}`}><span>{message.role === 'user' ? 'Sen' : 'İyi yaşam asistanı'}</span><p>{message.content || (streaming && index === messages.length - 1 ? 'Yanıt hazırlanıyor…' : '')}</p></div>)}
        {streaming && <span className="assistant-stream-status" role="status" data-testid="status-assistant-streaming">Yanıt yazılıyor</span>}
        <span className="sr-only" aria-live="polite" data-testid="status-assistant-live">{liveText}</span>
      </div>
      {error && <div className="assistant-error" role="alert" data-testid="status-assistant-error"><span>{error}</span><button type="button" onClick={() => void submitMessage(retryText)} disabled={streaming || !retryText} data-testid="button-assistant-retry">Yeniden dene <RotateCcw size={14} /></button></div>}
      {attachment && (
        <div className="assistant-attachment-preview" data-testid="preview-attachment">
          {attachment.type === 'image' ? <img src={attachment.dataUrl} alt={attachment.name} /> : <Paperclip size={16} />}
          <span>{attachment.name}</span>
          <button type="button" onClick={() => setAttachment(null)} aria-label="Eki kaldır" data-testid="button-remove-attachment"><X size={14} /></button>
        </div>
      )}
      <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); void submitMessage(draft); }} data-testid="form-assistant-chat">
        <label className="sr-only" htmlFor="assistant-message">Sorunu yaz</label>
        <textarea id="assistant-message" value={draft} onChange={event => setDraft(event.target.value.slice(0, 4000))} onKeyDown={handleKeyDown} maxLength={4000} rows={2} placeholder="Aklındaki soruyu yaz…" disabled={streaming} data-testid="input-assistant-message" />
        <input ref={fileInputRef} type="file" accept="image/*,.pdf,.txt" style={{ display: 'none' }} onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (file.size > 3_000_000) { setError('Dosya en fazla 3 MB olabilir.'); return; }
          const reader = new FileReader();
          reader.onload = () => setAttachment({ dataUrl: String(reader.result), type: file.type.startsWith('image/') ? 'image' : 'file', name: file.name });
          reader.readAsDataURL(file);
          e.target.value = '';
        }} data-testid="input-chat-file" />
        <div className="assistant-form-bottom">
          <span data-testid="text-assistant-character-count">{draft.length} / 4000 · Enter ile gönder</span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button type="button" className="assistant-icon-button" onClick={() => fileInputRef.current?.click()} aria-label="Dosya ekle" disabled={streaming} data-testid="button-attach"><Paperclip size={16} /></button>
            <button type="submit" aria-label="Mesajı gönder" disabled={streaming || (!draft.trim() && !attachment)} data-testid="button-assistant-send">{streaming ? <span className="assistant-pulse" aria-label="Yanıt bekleniyor" /> : <Send size={17} aria-hidden="true" />}</button>
          </div>
        </div>
      </form>
    </section>}
    <button className={`assistant-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="assistant-title" aria-label={open ? 'İyi yaşam asistanını kapat' : 'İyi yaşam asistanına sor'} data-testid="button-assistant-launcher">
      {open ? <X size={21} aria-hidden="true" /> : <><MessageCircle size={20} aria-hidden="true" /><span>Bir soru sor</span></>}
    </button>
  </div>;
}

function App() {
  return <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /><HealthAssistant /></WouterRouter>
        <Toaster />
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>;
}

export default App;
