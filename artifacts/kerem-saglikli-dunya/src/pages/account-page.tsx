import { useEffect, useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/auth/auth-context';

type Prefs = { yas?: string; hedefler?: string; alerjiler?: string; notlar?: string };

export function AccountPage() {
  const { user, loading, logout, updateProfile } = useAuth();
  const [, setLocation] = useLocation();
  const [name, setName] = useState('');
  const [prefs, setPrefs] = useState<Prefs>({});
  const [avatar, setAvatar] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) setLocation('/giris');
  }, [loading, user, setLocation]);

  useEffect(() => {
    if (user) {
      setName(user.name ?? '');
      setPrefs((user.preferences ?? {}) as Prefs);
      setAvatar(user.avatarDataUrl);
    }
  }, [user]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus(null);
    try {
      await updateProfile({ name, avatarDataUrl: avatar, preferences: prefs });
      setStatus('Kaydedildi.');
    } catch (err) {
      setStatus('Hata: ' + (err as Error).message);
    }
  }

  async function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 400_000) { setStatus('Avatar en fazla 400 KB olabilir.'); return; }
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
  }

  if (loading || !user) return <section className="container-wide" style={{ padding: 60 }}>Yükleniyor…</section>;

  return (
    <section className="container-wide account-wrap" data-testid="page-account">
      <div className="eyebrow">HESABIM</div>
      <h1 className="page-heading">Sağlıklı Yaşam ID #{user.id}</h1>
      <p className="page-lede">Bu ID\'yi destek taleplerinde kullanabilirsin. Sohbet geçmişin tüm cihazlarında senin ID\'ne bağlı.</p>
      <div className="account-grid">
        <aside className="account-side" data-testid="card-account-summary">
          <div className="account-avatar">
            {avatar ? <img src={avatar} alt="Avatar" /> : <span>{(user.name?.[0] ?? user.email[0]).toUpperCase()}</span>}
          </div>
          <div className="account-meta">
            <strong>{user.name || user.email.split('@')[0]}</strong>
            <small>{user.email}</small>
            <small>Giriş yöntemi: {user.authProvider === 'google' ? 'Google' : 'E-posta'}</small>
            {user.isAdmin && <span className="badge-admin">ADMIN</span>}
          </div>
          <button type="button" className="button-quiet" onClick={() => void logout().then(() => setLocation('/'))} data-testid="button-logout">Çıkış yap</button>
        </aside>
        <form className="account-form" onSubmit={handleSubmit} data-testid="form-account">
          <div className="field">
            <label htmlFor="pref-name">Görünen ad</label>
            <input id="pref-name" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="pref-avatar">Avatar görseli (max 400 KB)</label>
            <input id="pref-avatar" type="file" accept="image/*" onChange={handleAvatarChange} data-testid="input-avatar" />
            {avatar && <button type="button" className="button-quiet" style={{ marginTop: 8 }} onClick={() => setAvatar(null)}>Avatarı kaldır</button>}
          </div>
          <div className="field">
            <label htmlFor="pref-yas">Yaş aralığı</label>
            <input id="pref-yas" value={prefs.yas ?? ''} onChange={e => setPrefs({ ...prefs, yas: e.target.value })} placeholder="örn. 30-35" />
          </div>
          <div className="field">
            <label htmlFor="pref-hedef">Hedeflerin</label>
            <input id="pref-hedef" value={prefs.hedefler ?? ''} onChange={e => setPrefs({ ...prefs, hedefler: e.target.value })} placeholder="örn. düzenli uyku, 5 kg vermek" />
          </div>
          <div className="field">
            <label htmlFor="pref-aler">Alerji veya kısıtlar</label>
            <input id="pref-aler" value={prefs.alerjiler ?? ''} onChange={e => setPrefs({ ...prefs, alerjiler: e.target.value })} placeholder="örn. laktoz, fıstık" />
          </div>
          <div className="field">
            <label htmlFor="pref-notlar">Asistana özel notların</label>
            <textarea id="pref-notlar" value={prefs.notlar ?? ''} onChange={e => setPrefs({ ...prefs, notlar: e.target.value })} rows={3} placeholder="Örn. sabahları çok yoğunum, hızlı öneriler ver." />
          </div>
          {status && <p className="form-status" role="status">{status}</p>}
          <button type="submit" className="button-primary" data-testid="button-save-profile">Kaydet</button>
        </form>
      </div>
    </section>
  );
}
