import { useState, type FormEvent } from 'react';
import { useLocation } from 'wouter';

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, setLocation] = useLocation();

  const token = new URLSearchParams(window.location.search).get('token') ?? '';

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError('Şifreler eşleşmiyor.');
      return;
    }
    if (!token) {
      setError('Geçersiz link. Lütfen yeniden şifre sıfırlama isteği gönder.');
      return;
    }
    setBusy(true);
    try {
      const API = (import.meta.env.VITE_API_URL as string | undefined) ?? '';
      const res = await fetch(`${API}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json() as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) throw new Error(data.error ?? 'Hata oluştu.');
      setSuccess(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!token) {
    return (
      <section className="auth-wrap container-wide">
        <div className="auth-card">
          <h1 className="page-heading">Geçersiz Link</h1>
          <p className="page-lede">Bu şifre sıfırlama linki geçersiz ya da süresi dolmuş.</p>
          <button type="button" className="button-primary" onClick={() => setLocation('/giris')}>
            Tekrar dene
          </button>
        </div>
      </section>
    );
  }

  if (success) {
    return (
      <section className="auth-wrap container-wide">
        <div className="auth-card">
          <h1 className="page-heading" style={{ color: '#22c55e' }}>Şifre Güncellendi!</h1>
          <p className="page-lede">Yeni şifrenle giriş yapabilirsin.</p>
          <button type="button" className="button-primary" onClick={() => setLocation('/giris')}>
            Giriş yap
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="auth-wrap container-wide">
      <div className="auth-card">
        <h1 className="page-heading" style={{ marginBottom: 6 }}>Yeni Şifre Belirle</h1>
        <p className="page-lede" style={{ marginBottom: 20 }}>En az 8 karakter içeren yeni bir şifre gir.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="field">
            <label htmlFor="new-password">Yeni Şifre</label>
            <input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="En az 8 karakter"
            />
          </div>
          <div className="field">
            <label htmlFor="confirm-password">Şifre Tekrar</label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="Şifrenizi tekrar girin"
            />
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="button-primary" disabled={busy}>
            {busy ? 'Güncelleniyor…' : 'Şifremi Güncelle'}
          </button>
        </form>
      </div>
    </section>
  );
}
