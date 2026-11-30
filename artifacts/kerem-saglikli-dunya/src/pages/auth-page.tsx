import { useState, useEffect, type FormEvent } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from '@/auth/auth-context';

const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) ?? '';

declare global {
  interface Window {
    google?: { accounts: { id: { initialize: (c: Record<string, unknown>) => void; renderButton: (el: HTMLElement, c: Record<string, unknown>) => void } } };
  }
}

export function AuthPage({ initialMode = 'login' }: { initialMode?: 'login' | 'register' }) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { loginEmail, registerEmail, loginGoogle } = useAuth();
  const [, setLocation] = useLocation();

  // Google Sign-In script yükle ve butonu bas.
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    const existing = document.getElementById('google-client');
    if (!existing) {
      const script = document.createElement('script');
      script.id = 'google-client';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
    const timer = setInterval(() => {
      if (!window.google) return;
      clearInterval(timer);
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (response: { credential: string }) => {
          try {
            await loginGoogle(response.credential);
            setLocation('/hesap');
          } catch (err) {
            setError((err as Error).message);
          }
        },
      });
      const el = document.getElementById('google-btn');
      if (el) window.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', width: 320, locale: 'tr' });
    }, 200);
    return () => clearInterval(timer);
  }, [loginGoogle, setLocation]);

  function changeMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setConfirmPassword('');
    setError(null);
    setSuccess(null);
    setLocation(nextMode === 'register' ? '/kayit' : '/giris');
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      if (mode === 'forgot') {
        const API = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
        const res = await fetch(`${API}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim().toLowerCase() }),
        });
        const data = await res.json() as { message?: string; error?: string };
        if (!res.ok) throw new Error(data.error ?? 'Hata oluştu.');
        setSuccess(data.message ?? 'Sıfırlama linki gönderildi.');
        return;
      }
      const normalizedEmail = email.trim().toLowerCase();
      if (mode === 'login') {
        await loginEmail(normalizedEmail, password);
      } else {
        if (password !== confirmPassword) throw new Error('Şifreler eşleşmiyor.');
        await registerEmail(normalizedEmail, password, name.trim() || undefined);
      }
      setLocation('/hesap');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-wrap container-wide" data-testid="page-auth">
      <div className="auth-card">
        {mode !== 'forgot' && (
          <div className="auth-tabs" role="tablist" aria-label="Hesap işlemi">
            <button type="button" role="tab" aria-selected={mode === 'login'} className={mode === 'login' ? 'active' : ''} onClick={() => changeMode('login')} data-testid="tab-login">Giriş yap</button>
            <button type="button" role="tab" aria-selected={mode === 'register'} className={mode === 'register' ? 'active' : ''} onClick={() => changeMode('register')} data-testid="tab-register">Kayıt ol</button>
          </div>
        )}
        <h1 className="page-heading" style={{ marginBottom: 6 }}>
          {mode === 'forgot' ? 'Şifremi Unuttum' : mode === 'register' ? 'Hesabını oluştur' : 'Sağlıklı Yaşam ID'}
        </h1>
        <p className="page-lede" style={{ marginBottom: 20 }}>
          {mode === 'forgot'
            ? 'E-posta adresini gir, şifre sıfırlama linki gönderelim.'
            : mode === 'register'
            ? 'Kişisel hesabını oluştur; sohbet geçmişin ve tercihlerin sana özel olarak saklansın.'
            : 'Hesabına giriş yaparak sohbet geçmişine ve kayıtlı tercihlerine ulaş.'}
        </p>
        <form onSubmit={handleSubmit} className="auth-form" data-testid="form-auth">
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Adın</label>
              <input id="auth-name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} placeholder="Adın (opsiyonel)" data-testid="input-auth-name" />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-email">E-posta</label>
            <input id="auth-email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@eposta.com" data-testid="input-auth-email" />
          </div>
          {mode !== 'forgot' && (
            <div className="field">
              <label htmlFor="auth-password">Şifre</label>
              <input id="auth-password" type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} required minLength={8} value={password} onChange={e => setPassword(e.target.value)} placeholder="En az 8 karakter" data-testid="input-auth-password" />
            </div>
          )}
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-confirm-password">Şifreyi tekrar gir</label>
              <input id="auth-confirm-password" type="password" autoComplete="new-password" required minLength={8} value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Şifreni tekrar gir" data-testid="input-auth-confirm-password" />
            </div>
          )}
          {error && <p className="form-error" role="alert" data-testid="status-auth-error">{error}</p>}
          {success && <p style={{ color: '#22c55e', fontSize: 14, margin: 0 }} role="status">{success}</p>}
          <button type="submit" className="button-primary" disabled={busy} data-testid="button-auth-submit">
            {busy ? 'İşleniyor…' : mode === 'login' ? 'Giriş yap' : mode === 'register' ? 'Hesap oluştur' : 'Link Gönder'}
          </button>
        </form>
        {mode === 'login' && (
          <p style={{ textAlign: 'center', marginTop: -8, fontSize: 14 }}>
            <button
              type="button"
              onClick={() => { setMode('forgot'); setError(null); setSuccess(null); }}
              style={{ background: 'none', border: 'none', color: '#22c55e', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: 14 }}
            >
              Şifremi unuttum
            </button>
          </p>
        )}
        {mode === 'forgot' && (
          <p style={{ textAlign: 'center', marginTop: -8, fontSize: 14 }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(null); setSuccess(null); }}
              style={{ background: 'none', border: 'none', color: '#22c55e', cursor: 'pointer', textDecoration: 'underline', padding: 0, fontSize: 14 }}
            >
              ← Giriş sayfasına dön
            </button>
          </p>
        )}
        {mode !== 'forgot' && (
          <>
            <div className="auth-divider"><span>veya</span></div>
            {GOOGLE_CLIENT_ID ? (
              <div id="google-btn" data-testid="button-google" />
            ) : (
              <p className="form-help" data-testid="notice-google-config">Google ile giriş henüz yapılandırılmamış (<code>VITE_GOOGLE_CLIENT_ID</code> env var eksik).</p>
            )}
          </>
        )}
      </div>
    </section>
  );
}
