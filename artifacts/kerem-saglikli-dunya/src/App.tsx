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

const queryClient = new QueryClient();
const instagram = 'https://www.instagram.com/kereminsagliklidunyasi';
const pageMeta: Record<string, { title: string; description: string }> = {
  '/": { title: "Kerem'in Saðlýklý Dünyasý | Küçük adýmlarla iyi yaþam", description: "Günlük hayata uyarlanabilir saðlýk ve iyi yaþam fikirleri. Küçük adýmlarla, kendine iyi gelen bir rutin kur.' },
  '/hakkimda": { title: "Hakkýmda | Kerem'in Saðlýklý Dünyasý", description: "Kerem"in Saðlýklý Dünyasý projesinin yaklaþýmýný ve ne için var olduðunu keþfet." },
  '/rehber": { title: "Ýyi Yaþam Rehberi | Kerem'in Saðlýklý Dünyasý", description: "Dengeli beslenme, hareket, uyku ve günlük alýþkanlýklar üzerine genel bilgilendirici rehber.' },
  '/iletisim": { title: "Ýletiþim | Kerem'in Saðlýklý Dünyasý", description: "Kerem"in Saðlýklý Dünyasý ile iletiþime geç. Mesajýn doðrudan sahiplerine iletilir." },
  '/giris': { title: 'Giriþ yap | Saðlýklý Yaþam ID', description: 'Saðlýklý Yaþam ID ile giriþ yap veya yeni hesap oluþtur.' },
  '/hesap': { title: 'Hesabým | Saðlýklý Yaþam ID', description: 'Hesap bilgilerini ve asistan tercihlerini yönet.' },
  '/admin': { title: 'Admin paneli', description: 'Yönetim paneli.' },
};

function Brand() {
  return <Link href="/" className="brand" data-testid="link-brand-home" aria-label="Kerem'in Saðlýklý Dünyasý ana sayfa">
    <img className="brand-logo" src="/kerem-logo.png" alt="Kerem'in Saðlýklý Dünyasý logosu" data-testid="img-brand-logo" />
    <span className="brand-copy"><strong>Kerem'in Saðlýklý Dünyasý</strong><small>Ýyi yaþam, küçük adýmlar</small></span>
  </Link>;
}

function Header() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const links = [
    { href: '/', label: 'Ana sayfa', id: 'home' },
    { href: '/hakkimda', label: 'Hakkýmda', id: 'about' },
    { href: '/rehber', label: 'Ýyi yaþam rehberi', id: 'guide' },
    { href: '/iletisim', label: 'Ýletiþim', id: 'contact' },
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
            <UserIcon size={16} aria-hidden="true" /> Giriþ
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
        <div className="footer-brand" data-testid="text-footer-brand">Kerem'in Saðlýklý Dünyasý
          <p>Ýyi yaþamý büyük hedeflere deðil, günlük hayattaki küçük ve sürdürülebilir adýmlara yaklaþtýrmak için.</p>
        </div>
        <nav className="footer-links" aria-label="Alt gezinme">
          <Link href="/" data-testid="link-footer-home">Ana sayfa</Link><Link href="/hakkimda" data-testid="link-footer-about">Hakkýmda</Link><Link href="/rehber" data-testid="link-footer-guide">Rehber</Link><Link href="/iletisim" data-testid="link-footer-contact">Ýletiþim</Link>
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-footer-instagram">Instagram <ArrowUpRight size={12} aria-hidden="true" /></a>
        </nav>
      </div>
      <div className="footer-social" aria-label="Sosyal medya ve e-posta" data-testid="group-footer-social">
        <a href="mailto:kereminsagliklidunyasi@gmail.com,keremdemir.krmdmr@gmail.com" aria-label="Ýki e-posta adresine e-posta gönder" data-testid="link-footer-email"><Mail size={18} aria-hidden="true" /></a>
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram'da Kerem'in Saðlýklý Dünyasý" data-testid="link-footer-instagram-icon"><SiInstagram size={18} aria-hidden="true" /></a>
        <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" aria-label="Facebook'ta Kerem'in Saðlýklý Dünyasý" data-testid="link-footer-facebook"><SiFacebook size={18} aria-hidden="true" /></a>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} Kerem'in Saðlýklý Dünyasý</span><span>Bilgilendirme amaçlýdýr; kiþisel saðlýk danýþmanlýðý deðildir.</span></div>
    </div>
  </footer>;
}

function Layout({ children }: { children: ReactNode }) {
  return <div className="site-shell"><div className="top-note" data-testid="text-brand-note">Daha iyi hissetmek, bazen tek küçük adýmla baþlar</div><Header /><main className="page-main">{children}</main><Footer /></div>;
}

function FeedLoading() {
  return <div className="feed-loading" role="status" aria-label="Paylaþýmlar yükleniyor" data-testid="status-feed-loading">
    {[1, 2, 3].map(item => <div className="feed-skeleton" key={item}><span /><span /><span /></div>)}
  </div>;
}

function PostCards() {
  const feed = useGetInstagramFeed({ query: { queryKey: getGetInstagramFeedQueryKey() } });
  if (feed.isLoading) return <FeedLoading />;
  if (feed.isError) return <div className="feed-message error" role="alert" data-testid="status-feed-error">
    <strong>Paylaþýmlar þu an yüklenemedi.</strong><p>Biraz sonra yeniden deneyebilirsin.</p>
    <button className="button-quiet" type="button" onClick={() => feed.refetch()} data-testid="button-feed-retry">Yeniden dene <ArrowRight size={15} /></button>
  </div>;
  const response = feed.data;
  if (!response?.items?.length) return <div className="feed-message" data-testid="status-feed-empty"><strong>Henüz paylaþým görünmüyor.</strong><p>Yeni içerikler geldiðinde bu alanda yer alacak.</p></div>;
  return <>
    <div className="post-list" data-testid="list-instagram-posts">
      {response.items.map((post, index) => <article key={post.id} className={`post-card${index === 0 ? ' featured' : ''}`} data-testid={`card-instagram-post-${post.id}`}>
        {post.mediaUrls[0] && <img className="post-cover" src={post.mediaUrls[0]} alt={`${post.title || 'Instagram paylaþýmý'} kapak görseli`} width="640" height="420" loading="lazy" data-testid={`img-post-cover-${post.id}`} />}
        <div className="post-copy"><span className="post-index">Instagram · {String(index + 1).padStart(2, '0')}</span><h3>{post.title || 'Instagram paylaþýmý'}</h3><p className="post-caption-preview">{post.caption}</p></div>
        <div className="post-card-actions"><Link href={`/paylasim/${encodeURIComponent(post.id)}`} className="post-detail-link" data-testid={`link-post-detail-${post.id}`}>Paylaþýmýn tamamý <ArrowRight size={15} /></Link></div>
      </article>)}
    </div>
  </>;
}

function PostDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const feed = useGetInstagramFeed({ query: { queryKey: getGetInstagramFeedQueryKey() } });
  if (feed.isLoading) return <Layout><section className="container-wide post-detail-wrap"><FeedLoading /></section></Layout>;
  if (feed.isError) return <Layout><section className="container-wide post-detail-wrap"><div className="feed-message error" role="alert" data-testid="status-post-error"><strong>Paylaþým yüklenemedi.</strong><p>Ýçeriðe þu an ulaþýlamýyor.</p><button className="button-quiet" type="button" onClick={() => feed.refetch()} data-testid="button-post-retry">Yeniden dene <ArrowRight size={15} /></button></div></section></Layout>;
  const response = feed.data;
  let routeId = id;
  try { routeId = decodeURIComponent(id); } catch { /* Keep the raw route value for a safe no-match state. */ }
  const post = response?.items?.find(item => item.id === routeId);
  if (!post) return <Layout><section className="container-wide post-detail-wrap"><div className="feed-message" data-testid="status-post-not-found"><strong>Bu paylaþým bulunamadý.</strong><p>Baðlantý eski olabilir ya da paylaþým artýk kaynakta yer almýyor.</p><Link href="/" className="button-primary" data-testid="link-post-not-found-home">Ana sayfaya dön <ArrowRight size={15} /></Link></div></section></Layout>;
  return <Layout>
    <article className="post-detail-wrap container-wide" data-testid={`article-post-detail-${post.id}`}>
      <Link href="/" className="back-link" data-testid="link-post-back"><ArrowRight size={15} /> Tüm paylaþýmlar</Link>
      <header className="post-detail-heading"><div className="eyebrow">Instagram paylaþýmý</div><h1 className="page-heading">{post.title || 'Paylaþým'}</h1><a className="button-primary" href={post.permalink} target="_blank" rel="noopener noreferrer" data-testid={`button-open-instagram-${post.id}`}>Instagram'da bu paylaþýmý aç <ArrowUpRight size={15} /></a></header>
      <div className="post-detail-grid">
        <div className="post-media-column" data-testid={`gallery-post-media-${post.id}`}>
          {post.mediaUrls?.length ? post.mediaUrls.map((url, index) => <figure className="post-media" key={`${url}-${index}`} data-testid={`media-post-${post.id}-${index + 1}`}>
            <img src={url} alt={`${post.title || 'Instagram paylaþýmý'} — medya ${index + 1}`} loading="lazy" />
            <figcaption>Medya {index + 1} / {post.mediaUrls.length}</figcaption>
          </figure>) : <div className="media-unavailable" data-testid={`status-media-unavailable-${post.id}`}><span>Medya baðlantýsý bulunmuyor</span><small>Kaynak bu paylaþým için görüntülenebilir medya URL'si saðlamadý.</small></div>}
        </div>
        <aside className="post-caption-panel">
          <span className="post-index">PAYLAÞIM METNÝ</span><h2>Kerem'den not</h2>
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
          <div className="eyebrow">Günlük iyi yaþam notlarý</div>
          <h1>Kendine iyi bakmak, <em>küçük</em> þeylerle baþlar.</h1>
          <p className="hero-copy">Daha dengeli bir tabak, kýsa bir yürüyüþ, biraz daha iyi bir uyku… Saðlýklý yaþamý ulaþýlmaz bir hedef deðil, hayatýn içindeki küçük seçimler olarak konuþalým.</p>
          <div className="actions"><Link href="/rehber" className="button-primary" data-testid="link-hero-guide">Rehbere göz at <ArrowRight size={16} /></Link><Link href="/hakkimda" className="button-quiet" data-testid="link-hero-about">Bu proje hakkýnda</Link></div>
        </div>
        <div className="hero-art fade-up delay-2" aria-label="Sofrada dengeli ve doðal bir öðünü çaðrýþtýran illüstrasyon" role="img" data-testid="illustration-hero-still-life">
          <div className="sun-disc" /><div className="art-blob" /><div className="still-life" /><div className="orbit-label">Kendine göre, kendi hýzýnda</div><div className="art-caption">Ýyi hissetmenin yolu tek deðil.</div>
        </div>
      </div>
    </section>
    <section className="posts-section">
      <div className="container-wide">
        <div className="section-head"><div><div className="eyebrow">Instagram'dan</div><h2 style={{ marginTop: 13 }}>Paylaþýmlar</h2></div></div>
        <PostCards />
        <p className="actions" style={{ margin: '22px 0 0' }}><a className="button-quiet" href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-instagram-profile">Instagram profilini gör <ArrowUpRight size={15} /></a></p>
      </div>
    </section>
    <section className="promise-band">
      <div className="container-wide">
        <div className="promise-grid">
          <div><div className="eyebrow">Biraz daha iyi, her gün</div><h2>Deðiþim, kendine yüklenmeden de olur.</h2></div>
          <div className="promise-copy"><p>Burada kusursuz rutinler ya da herkese uyan tek bir formül yok. Merak etmeye, denemeye ve sana iyi geleni fark etmeye alan var.</p><Link className="button-quiet" href="/hakkimda" data-testid="link-promise-about">Yaklaþýmýmýzý taný <ArrowRight size={15} /></Link></div>
        </div>
        <div className="feature-row">
          <article className="feature"><span>01 / BESLENME</span><h3>Denge, yasaklar deðil</h3><p>Çeþitliliðe ve günlük hayata uyan seçimlere odaklanan notlar.</p></article>
          <article className="feature"><span>02 / HAREKET</span><h3>Hareketin sana uysun</h3><p>Gün içine sýðabilecek, baþlangýç için nazik fikirler.</p></article>
          <article className="feature"><span>03 / RÝTÝM</span><h3>Dinlenmeye de yer var</h3><p>Uyku ve günlük düzen üzerine gerçekçi hatýrlatmalar.</p></article>
        </div>
      </div>
    </section>
  </Layout>;
}

function About() {
  return <Layout>
    <section className="page-intro container-wide">
      <div className="eyebrow">Hakkýmda</div><h1 className="page-heading">Merhaba, ben Kerem!</h1>
      <p className="page-lede">Kerem'in Saðlýklý Dünyasý, saðlýk ve iyi yaþam konularýný çocuklarýn ve ailelerin anlayabileceði bir dille paylaþmak için kurduðum bir içerik projesi.</p>
    </section>
    <section className="about-layout container-wide">
      <aside className="about-profile" data-testid="card-about-profile">
        <img src="/kerem-profil.webp" alt="Kerem Demir" className="about-profile-photo" />
        <strong>Kerem Demir</strong>
        <small>Saðlýklý Yaþam Meraklýsý</small>
        <Leaf size={22} color="#e6ad78" aria-hidden="true" style={{ marginTop: 8 }} />
      </aside>
      <div className="about-copy">
        <h2>Benim hakkýmda</h2>
        <p>Ben Kerem — küçük bir çocuðum ve saðlýklý yaþam konularýna gerçekten merak duyuyorum. Beslenme, hareket, uyku ve günlük alýþkanlýklarýn hayatýmýzý nasýl daha iyi hale getirebileceðini araþtýrýyorum ve öðrendiklerimi burada paylaþýyorum.</p>
        <p>Bu projeyi baþlatmamýn sebebi, saðlýklý yaþamýn sadece yetiþkinlere deðil, her yaþtan insana hitap etmesi gerektiðine inanmam. Küçük adýmlarla büyük deðiþimler mümkün!</p>

        <div className="about-supervisors" data-testid="card-about-supervisors">
          <span className="eyebrow" style={{ fontSize: 9, letterSpacing: '.12em', color: '#758074' }}>TIBBÝ DENETÝM</span>
          <p style={{ margin: '8px 0 4px', fontSize: 13, color: '#526358' }}>Bu sitenin içerikleri, uzman hekim ebeveynlerim tarafýndan denetlenmektedir:</p>
          <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <li><strong>Uzm. Dr. Mustafa Volkan Demir</strong></li>
            <li><strong>Uzm. Dr. Tuba Öztürk Demir</strong></li>
          </ul>
        </div>

        <div className="about-note" data-testid="text-about-boundary">Bu proje, kiþisel saðlýk danýþmanlýðý iddiasý taþýmaz. Ýçerikler genel bilgilendirme içindir; kiþisel saðlýk konularýnda bir saðlýk profesyoneline danýþmak önemlidir.</div>
        <p style={{ marginTop: 24 }}>Paylaþýmlarý takip etmek ya da bir fikir iletmek istersen Instagram'da <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-about-instagram">@kereminsagliklidunyasi</a> hesabýný bulabilirsin.</p>
      </div>
    </section>
  </Layout>;
}

const guideSections = [
  { id: 'beslenme', number: '01', title: 'Dengeli beslenme', intro: 'Tek bir öðün ya da besin bütün resmi anlatmaz. Çeþitlilik ve sürdürülebilir seçimler iyi bir baþlangýç olabilir.', points: ['Öðünlerinde farklý besin gruplarýna yer vermeyi deneyebilirsin.', 'Mevsiminde sebze ve meyveler, tahýllar ve farklý protein kaynaklarý çeþitlilik saðlayabilir.', 'Su ihtiyacý kiþiye ve koþullara göre deðiþir; gün içinde susuzluk hissini takip et.'] },
  { id: 'hareket', number: '02', title: 'Günlük hareket', intro: 'Hareket için tek bir doðru biçim yok. Günlük rutinine uyan, keyif aldýðýn bir seçenekle baþlamak mümkün.', points: ['Kýsa yürüyüþler veya hafif esneme, gün içinde hareket için seçenek olabilir.', 'Uzun süre oturuyorsan arada ayaða kalkýp hareket etmeyi hatýrlatýcý kullanabilirsin.', 'Yeni bir aktiviteyi kendi kapasiten ve koþullarýn doðrultusunda seç.'] },
  { id: 'uyku', number: '03', title: 'Uyku ve dinlenme', intro: 'Dinlenme ihtiyacý kiþiden kiþiye deðiþir. Düzenli bir akþam ritmi oluþturmak bazý kiþiler için yardýmcý olabilir.', points: ['Mümkün olduðunda benzer saatlerde yatýp kalkmayý deneyebilirsin.', 'Yatmadan önce daha sakin bir rutin için kendine zaman ayýr.', 'Uyku sorunlarýn sürüyorsa bir saðlýk profesyoneliyle konuþ.'] },
  { id: 'aliskanliklar', number: '04', title: 'Küçük günlük alýþkanlýklar', intro: 'Bir alýþkanlýðý sürdürmek için onu hayatýna kolayca ekleyebileceðin bir yere koy.', points: ['Tek bir küçük hedef seç ve sana uygun bir zaman belirle.', 'Ýlerlemeyi mükemmellikle deðil, tekrar deneyebilmekle düþün.', 'Ýhtiyaçlarýn ve koþullarýn deðiþtiðinde planýný yeniden düzenle.'] },
];

function Guide() {
  return <Layout>
    <section className="page-intro guide-intro container-wide">
      <div className="eyebrow">Ýyi yaþam rehberi</div><h1 className="page-heading">Daha iyi hissetmek için küçük fikirler.</h1>
      <p className="page-lede">Beslenmeden uykuya, günlük hayatýna uyarlayabileceðin genel bilgiler. Hepsini birden deðil, sana anlamlý gelen bir adýmý seç.</p>
      <div className="guide-disclaimer" data-testid="notice-guide-disclaimer"><CircleAlert size={18} aria-hidden="true" /><span><strong>Önemli not:</strong> Bu rehber genel eðitim ve bilgilendirme amaçlýdýr; taný koymaz ve kiþiye özel tedavi önerisi sunmaz. Saðlýk sorularýn, belirtilerin veya özel ihtiyaçlarýn için saðlýk profesyoneline danýþ.</span></div>
    </section>
    <section className="container-wide guide-grid" aria-label="Ýyi yaþam konularý">
      {guideSections.map(section => <article className="guide-card" id={section.id} key={section.id} data-testid={`card-guide-${section.id}`}>
        <span className="guide-num">{section.number} / YAÞAM NOTU</span><h2>{section.title}</h2><p>{section.intro}</p><ul>{section.points.map(point => <li key={point}>{point}</li>)}</ul>
      </article>)}
    </section>
    <aside className="container-wide daily-prompt" data-testid="text-guide-prompt"><div><strong>Bugün için tek bir soru:</strong><br /><span>Kendine iyi gelecek en küçük adým ne olabilir?</span></div><Link className="button-quiet" href="/iletisim" data-testid="link-guide-contact">Bize yaz <ArrowRight size={15} /></Link></aside>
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
      setStatus({ type: 'error', message: 'Lütfen tüm alanlarý doldur.' });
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
      setStatus({ type: 'success', message: result.note || 'Mesajýn iletildi. Teþekkürler!' });
      form.reset();
    } catch {
      setStatus({ type: 'error', message: 'Baðlantý sorunu. Lütfen biraz sonra tekrar dene.' });
    } finally {
      setBusy(false);
    }
  }
  return <Layout>
    <section className="page-intro container-wide">
      <div className="eyebrow">Ýletiþim</div><h1 className="page-heading">Bir merhaba býrak.</h1>
      <p className="page-lede">Sorun, önerin veya paylaþmak istediðin bir konu varsa yazabilirsin. Form, e-posta uygulamanda hazýr bir taslak açar.</p>
    </section>
    <section className="container-wide contact-layout">
      <aside className="contact-info" data-testid="card-contact-details">
        <h2>Doðrudan e-posta</h2><p>Bir e-posta adresini seçerek de kendi uygulamanda yeni bir mesaj oluþturabilirsin.</p>
        <div className="email-links">
          <a href="mailto:kereminsagliklidunyasi@gmail.com" data-testid="link-email-community">kereminsagliklidunyasi@gmail.com</a>
          <a href="mailto:keremdemir.krmdmr@gmail.com" data-testid="link-email-kerem">keremdemir.krmdmr@gmail.com</a>
          <a href={instagram} target="_blank" rel="noopener noreferrer" data-testid="link-contact-instagram">Instagram'da @kereminsagliklidunyasi <ArrowUpRight size={13} /></a>
          <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" data-testid="link-contact-facebook">Facebook'ta Kerem'in Saðlýklý Dünyasý <ArrowUpRight size={13} /></a>
        </div>
        <div className="contact-social-icons" aria-label="Sosyal medya ve e-posta">
          <a href="mailto:kereminsagliklidunyasi@gmail.com,keremdemir.krmdmr@gmail.com" aria-label="Ýki e-posta adresine e-posta gönder" data-testid="link-contact-email-icon"><Mail size={19} aria-hidden="true" /></a>
          <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram'da Kerem'in Saðlýklý Dünyasý" data-testid="link-contact-instagram-icon"><SiInstagram size={19} aria-hidden="true" /></a>
          <a href="https://www.facebook.com/kereminsagliklidunyasi" target="_blank" rel="noopener noreferrer" aria-label="Facebook'ta Kerem'in Saðlýklý Dünyasý" data-testid="link-contact-facebook-icon"><SiFacebook size={19} aria-hidden="true" /></a>
        </div>
      </aside>
      <div className="form-panel">
        <form onSubmit={handleSubmit} noValidate data-testid="form-contact">
          <div className="form-grid">
            <div className="field"><label htmlFor="contact-name">Adýn</label><input id="contact-name" name="name" autoComplete="name" required minLength={2} placeholder="Adýný yaz" data-testid="input-contact-name" /></div>
            <div className="field"><label htmlFor="contact-email">E-posta adresin</label><input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="ornek@eposta.com" data-testid="input-contact-email" /></div>
            <div className="field full"><label htmlFor="contact-subject">Konu</label><input id="contact-subject" name="subject" required minLength={2} placeholder="Mesajýnýn konusu" data-testid="input-contact-subject" /></div>
            <div className="field full"><label htmlFor="contact-message">Mesajýn</label><textarea id="contact-message" name="message" required minLength={5} placeholder="Aklýndakileri buraya yaz..." data-testid="input-contact-message" /></div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
          </div>
          <p className="form-help">Mesajýn doðrudan sahiplerin iki e-postasýna iletilir ve panele düþer. Ayrýca bir cihaz iþlemi gerekmez.</p>
          {status && <p className={status.type === 'error' ? 'form-error' : 'form-status'} role="status" data-testid={`status-contact-${status.type}`}>{status.message}</p>}
          <button type="submit" className="button-primary" disabled={busy} data-testid="button-contact-submit">{busy ? 'Gönderiliyor…' : 'Mesajý gönder'} <ArrowRight size={15} /></button>
        </form>
      </div>
    </section>
  </Layout>;
}

function NotFoundPage() {
  return <Layout><section className="not-found container-wide">
    <div className="eyebrow" style={{ justifyContent: 'center' }}>Burada deðil</div>
    <h1>Bu sayfayý bulamadýk.</h1>
    <p className="page-lede" style={{ margin: '0 auto 25px' }}>Adres deðiþmiþ olabilir. Ana sayfadan devam edebilir ya da rehbere göz atabilirsin.</p>
    <div className="actions" style={{ justifyContent: 'center' }}><Link href="/" className="button-primary" data-testid="link-not-found-home">Ana sayfaya dön <ArrowRight size={15} /></Link><Link href="/rehber" className="button-quiet" data-testid="link-not-found-guide">Rehberi aç</Link></div>
  </section></Layout>;
}

function Router() {
  const [location] = useLocation();
  const current = location.startsWith('/paylasim/") ? { title: "Instagram paylaþýmý | Kerem'in Saðlýklý Dünyasý", description: "Kerem"in Saðlýklý Dünyasý Instagram paylaþýmýnýn tam metni ve kaynak medyasý." } : pageMeta[location] ?? { title: "Sayfa bulunamadý | Kerem'in Saðlýklý Dünyasý", description: 'Aradýðýn sayfa bulunamadý.' };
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

  // Sayfa açýldýðýnda daha önce bu cihazda yapýlmýþ sohbeti geri yükle.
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
      // Model sayfa açýlýrken eðitiliyor; ilk çaðrýda cache'lenir.
      const model = getModel();
      // Son 6 turu konuþma baðlamý olarak geçir (bellek + takip sorusu desteði).
      const history: HistoryTurn[] = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content,
        intentTag: m.intentTag,
      }));
      const personal = user ? { name: user.name, preferences: user.preferences as { yas?: string; hedefler?: string; alerjiler?: string; notlar?: string } } : undefined;
      const prediction = predict(model, content || userMessage.content, history, personal);
      let answer = prediction.response;
      if (currentAttachment?.type === 'image') {
        answer = `Görseli görebiliyorum (önizleme olarak). Ýçeriði týbbi olarak yorumlamak için bir uzmana göstermek en doðrusu. Yine de sorunu tarif edersen yardýmcý olmaya çalýþýrým.\n\n${answer}`;
      }

      // Yerel model emin deðilse internetten (Wikipedia TR) özet çek.
      if (prediction.shouldWebLookup) {
        const web = await webLookup(content, controller.signal).catch(() => null);
        if (web) {
          answer = `Yerel bilgi havuzunda tam karþýlýðý yok, Wikipedia özeti:\n\n${web.text}\n\nKaynak: ${web.title} — ${web.source}\n\nBu bilgi genel bir ansiklopedi özetidir; saðlýk kararlarý için bir profesyonele danýþmak önemli.`;
        }
      }

      // Kullanýcýnýn mesajýna tespit edilen intent'i etiketle (sonraki tur için baðlam).
      setMessages(current => current.map((item, index) =>
        index === assistantIndex - 1 ? { ...item, intentTag: prediction.intent.tag } : item,
      ));

      // Veri tabanýna kaydet: kullanýcý mesajý + asistan yanýtý (fire-and-forget).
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

      // Doðal bir "yazýyor" hissi için yanýtý kelime kelime akýtalým.
      const words = answer.split(/(\s+)/);
      let accumulated = '';
      for (const word of words) {
        if (controller.signal.aborted) return;
        accumulated += word;
        setLiveText(word);
        setMessages(current => current.map((item, index) =>
          index === assistantIndex ? { ...item, content: accumulated, intentTag: prediction.intent.tag } : item,
        ));
        // Kelimeler arasýnda 18–40 ms rastgele bekle.
        await new Promise(resolve => setTimeout(resolve, 18 + Math.random() * 22));
      }
      setRetryText('');
    } catch (cause) {
      if (cause instanceof Error && cause.name === 'AbortError') return;
      setError(cause instanceof Error ? cause.message : 'Bir sorun oluþtu. Lütfen yeniden dene.');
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
        <div><span className="assistant-kicker">ÝYÝ YAÞAM SOHBETÝ</span><h2 id="assistant-title">Aklýndaki soruyu sor</h2></div>
        <button type="button" className="assistant-icon-button" onClick={clearConversation} aria-label="Sohbeti temizle" data-testid="button-assistant-clear"><RotateCcw size={16} /></button>
        <button type="button" className="assistant-icon-button" onClick={() => setOpen(false)} aria-label="Asistaný kapat" data-testid="button-assistant-close"><X size={18} /></button>
      </header>
      <p className="assistant-notice" data-testid="notice-assistant-safety">Bu asistan genel bilgilendirme sunar; taný koymaz veya kiþisel tedavi önermez. Kiþisel saðlýk konularýnda bir saðlýk profesyoneline danýþ.</p>
      <div className="assistant-log" ref={logRef} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Sohbet mesajlarý" data-testid="list-assistant-messages">
        {!messages.length ? <div className="assistant-welcome" data-testid="empty-assistant-chat"><span>MERHABA</span><p>Beslenme, uyku, hareket veya günlük alýþkanlýklarla ilgili genel bir soruyla baþlayabilirsin.</p><div className="assistant-suggestions">{['Daha dengeli bir öðün nasýl kurabilirim?', 'Gün içinde hareket etmeye nasýl baþlayabilirim?'].map((item, index) => <button key={item} type="button" onClick={() => void submitMessage(item)} disabled={streaming} data-testid={`button-assistant-suggestion-${index + 1}`}>{item}</button>)}</div></div> :
          messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={`${index}-${message.role}`} data-testid={`message-assistant-${message.role}-${index + 1}`}><span>{message.role === 'user' ? 'Sen' : 'Ýyi yaþam asistaný'}</span><p>{message.content || (streaming && index === messages.length - 1 ? 'Yanýt hazýrlanýyor…' : '')}</p></div>)}
        {streaming && <span className="assistant-stream-status" role="status" data-testid="status-assistant-streaming">Yanýt yazýlýyor</span>}
        <span className="sr-only" aria-live="polite" data-testid="status-assistant-live">{liveText}</span>
      </div>
      {error && <div className="assistant-error" role="alert" data-testid="status-assistant-error"><span>{error}</span><button type="button" onClick={() => void submitMessage(retryText)} disabled={streaming || !retryText} data-testid="button-assistant-retry">Yeniden dene <RotateCcw size={14} /></button></div>}
      {attachment && (
        <div className="assistant-attachment-preview" data-testid="preview-attachment">
          {attachment.type === 'image' ? <img src={attachment.dataUrl} alt={attachment.name} /> : <Paperclip size={16} />}
          <span>{attachment.name}</span>
          <button type="button" onClick={() => setAttachment(null)} aria-label="Eki kaldýr" data-testid="button-remove-attachment"><X size={14} /></button>
        </div>
      )}
      <form className="assistant-form" onSubmit={(event) => { event.preventDefault(); void submitMessage(draft); }} data-testid="form-assistant-chat">
        <label className="sr-only" htmlFor="assistant-message">Sorunu yaz</label>
        <textarea id="assistant-message" value={draft} onChange={event => setDraft(event.target.value.slice(0, 4000))} onKeyDown={handleKeyDown} maxLength={4000} rows={2} placeholder="Aklýndaki soruyu yaz…" disabled={streaming} data-testid="input-assistant-message" />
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
            <button type="submit" aria-label="Mesajý gönder" disabled={streaming || (!draft.trim() && !attachment)} data-testid="button-assistant-send">{streaming ? <span className="assistant-pulse" aria-label="Yanýt bekleniyor" /> : <Send size={17} aria-hidden="true" />}</button>
          </div>
        </div>
      </form>
    </section>}
    <button className={`assistant-launcher${open ? ' is-open' : ''}`} type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="assistant-title" aria-label={open ? 'Ýyi yaþam asistanýný kapat' : 'Ýyi yaþam asistanýna sor'} data-testid="button-assistant-launcher">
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
