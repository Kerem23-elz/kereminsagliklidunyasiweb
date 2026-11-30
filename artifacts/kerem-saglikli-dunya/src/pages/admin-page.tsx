import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/auth/auth-context';

type Overview = { users: number; messages: number; contactSubmissions: number; topIntents: { tag: string | null; count: number }[] };
type ContactRow = { id: number; name: string; email: string; subject: string; message: string; emailStatus: string; createdAt: string };
type UserRow = { id: number; email: string; name: string | null; authProvider: string; createdAt: string };
type MessageRow = { id: number; sessionId: string; userId: number | null; role: string; content: string; intentTag: string | null; createdAt: string };

async function j(url: string, init?: RequestInit): Promise<unknown> {
  const r = await fetch(url, { ...init, credentials: 'include' });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((d as { error?: string }).error || 'Hata');
  return d;
}

export function AdminPage() {
  const { user, refresh } = useAuth();
  const [email, setEmail] = useState('');
  const [accountPw, setAccountPw] = useState('');
  const [panelPw, setPanelPw] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'contact' | 'users' | 'messages'>('overview');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [contact, setContact] = useState<ContactRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  const isAdminSession = user?.isAdmin === true;

  async function handleLogin(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try {
      await j('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, panelPassword: panelPw, accountPassword: accountPw || undefined }),
      });
      await refresh();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function loadData() {
    setLoadingData(true);
    try {
      if (tab === 'overview') setOverview((await j('/api/admin/overview')) as Overview);
      if (tab === 'contact') setContact((await j('/api/admin/contact-submissions') as { items: ContactRow[] }).items);
      if (tab === 'users') setUsers((await j('/api/admin/users') as { items: UserRow[] }).items);
      if (tab === 'messages') setMessages((await j('/api/admin/recent-messages') as { items: MessageRow[] }).items);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => { if (isAdminSession) void loadData(); }, [tab, isAdminSession]);

  if (!isAdminSession) {
    return (
      <section className="container-wide auth-wrap" data-testid="page-admin-gate">
        <div className="auth-card">
          <h1 className="page-heading">Admin paneli</h1>
          <p className="page-lede">Yetkili e-postalardan biriyle + panel şifresiyle giriş yap.</p>
          <form onSubmit={handleLogin} className="auth-form" data-testid="form-admin-login">
            <div className="field">
              <label htmlFor="admin-email">E-posta</label>
              <input id="admin-email" type="email" required value={email} onChange={e => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="admin-account-pw">Hesap şifren (e-posta hesabı ise)</label>
              <input id="admin-account-pw" type="password" value={accountPw} onChange={e => setAccountPw(e.target.value)} placeholder="Google ile açtıysan boş bırak" />
            </div>
            <div className="field">
              <label htmlFor="admin-panel-pw">Panel şifresi</label>
              <input id="admin-panel-pw" type="password" required value={panelPw} onChange={e => setPanelPw(e.target.value)} />
            </div>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button type="submit" className="button-primary" data-testid="button-admin-login">Giriş</button>
          </form>
          <p className="form-help" style={{ marginTop: 14 }}>Admin hesabın yoksa önce <a href="/giris">giriş sayfasından e-posta ile kayıt ol</a> ve yetkili admin e-postanı kullan. Ardından burada hesap şifren ve panel şifrenle giriş yap. Google hesabı kullanıyorsan hesap şifresini boş bırakabilirsin.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="container-wide admin-wrap" data-testid="page-admin">
      <div className="eyebrow">ADMIN PANEL</div>
      <h1 className="page-heading">Yönetim</h1>
      <nav className="admin-tabs" role="tablist">
        {(['overview', 'contact', 'users', 'messages'] as const).map(t => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)} data-testid={`tab-${t}`}>
            {t === 'overview' ? 'Özet' : t === 'contact' ? 'İletişim mesajları' : t === 'users' ? 'Kullanıcılar' : 'Son mesajlar'}
          </button>
        ))}
      </nav>
      {loadingData && <p>Yükleniyor…</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {tab === 'overview' && overview && (
        <div className="admin-stats" data-testid="admin-overview">
          <div className="stat"><strong>{overview.users}</strong><span>Kullanıcı</span></div>
          <div className="stat"><strong>{overview.messages}</strong><span>Sohbet mesajı</span></div>
          <div className="stat"><strong>{overview.contactSubmissions}</strong><span>İletişim mesajı</span></div>
          <div className="stat-wide">
            <h3>En çok sorulan konular</h3>
            <ol>
              {overview.topIntents.filter(i => i.tag).map(i => <li key={i.tag}><code>{i.tag}</code> — {i.count}</li>)}
            </ol>
          </div>
        </div>
      )}
      {tab === 'contact' && (
        <table className="admin-table" data-testid="admin-contact-table">
          <thead><tr><th>Tarih</th><th>Ad</th><th>E-posta</th><th>Konu</th><th>Mesaj</th><th>E-posta</th></tr></thead>
          <tbody>
            {contact.map(r => (
              <tr key={r.id}>
                <td>{new Date(r.createdAt).toLocaleString('tr')}</td>
                <td>{r.name}</td>
                <td><a href={`mailto:${r.email}`}>{r.email}</a></td>
                <td>{r.subject}</td>
                <td style={{ maxWidth: 420 }}>{r.message}</td>
                <td><span className={`status-${r.emailStatus}`}>{r.emailStatus}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {tab === 'users' && (
        <table className="admin-table" data-testid="admin-users-table">
          <thead><tr><th>ID</th><th>E-posta</th><th>Ad</th><th>Yöntem</th><th>Kayıt</th></tr></thead>
          <tbody>{users.map(u => <tr key={u.id}><td>#{u.id}</td><td>{u.email}</td><td>{u.name ?? '—'}</td><td>{u.authProvider}</td><td>{new Date(u.createdAt).toLocaleString('tr')}</td></tr>)}</tbody>
        </table>
      )}
      {tab === 'messages' && (
        <table className="admin-table" data-testid="admin-messages-table">
          <thead><tr><th>Tarih</th><th>Kullanıcı</th><th>Rol</th><th>Intent</th><th>İçerik</th></tr></thead>
          <tbody>{messages.map(m => (
            <tr key={m.id}>
              <td>{new Date(m.createdAt).toLocaleString('tr')}</td>
              <td>{m.userId ? `#${m.userId}` : 'anon'}</td>
              <td>{m.role}</td>
              <td><code>{m.intentTag ?? '—'}</code></td>
              <td style={{ maxWidth: 420 }}>{m.content.length > 160 ? m.content.slice(0, 160) + '…' : m.content}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </section>
  );
}
