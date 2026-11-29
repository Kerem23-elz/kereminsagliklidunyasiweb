# Kerem'in Sağlıklı Dünyası — Yayın Kılavuzu (v8)

## Ortam Değişkenleri

### api-server (Replit Secrets)

| Değişken | Açıklama | Örnek |
|----------|----------|-------|
| `DATABASE_URL` | PostgreSQL bağlantı dizisi | `postgresql://user:pass@host/db` |
| `GOOGLE_CLIENT_ID` | Google OAuth client id | `1234567890.apps.googleusercontent.com` |
| `SMTP_HOST` | SMTP sunucu adresi | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (default 465) | `465` |
| `SMTP_USER` | Gmail adresi | `kereminsagliklidunyasi@gmail.com` |
| `SMTP_PASS` | Gmail Uygulama Şifresi | `xxxx xxxx xxxx xxxx` |
| `ADMIN_PANEL_PASSWORD` | Admin panel şifresi (default: admin2323) | `admin2323` |
| `SESSION_SECRET` | (opsiyonel) Session gizliliği | rastgele uzun string |

### kerem-saglikli-dunya frontend (.env veya Replit Secrets)

| Değişken | Açıklama |
|----------|----------|
| `VITE_GOOGLE_CLIENT_ID` | Aynı Google OAuth client id (GSI butonu için) |

## İlk kurulum adımları

1. **DB migration**:
   ```
   pnpm --filter @workspace/db run push
   ```
   Bu komut `users`, `sessions`, `contact_submissions` tablolarını oluşturur.

2. **Google OAuth kurulumu**:
   - [console.cloud.google.com](https://console.cloud.google.com) → Credentials → OAuth 2.0 Client ID
   - Yetkili origin olarak site URL'ni ekle
   - Client ID'yi hem `GOOGLE_CLIENT_ID` hem `VITE_GOOGLE_CLIENT_ID` olarak ayarla

3. **Gmail Uygulama Şifresi**:
   - Google Hesabı → Güvenlik → 2 adımlı doğrulama açık olmalı
   - Güvenlik → Uygulama şifreleri → "Mail" için şifre oluştur
   - Bu 16 karakterlik şifreyi `SMTP_PASS` olarak kaydet

## Admin Paneli

- URL: `/admin`
- **Yetkili e-postalar**: `kereminsagliklidunyasi@gmail.com`, `keremdemir.krmdmr@gmail.com`
- **Panel şifresi**: `admin2323` (ADMIN_PANEL_PASSWORD env ile değiştirilebilir)
- Google ile açılan hesaplar için: önce `/giris`'ten Google ile giriş yap, sonra `/admin`'de sadece panel şifresini gir
- E-posta/şifre ile açılan hesaplar için: hem hesap şifreni hem panel şifresini gir

## Özellikler (v8)

- Sağlıklı Yaşam ID (otomatik artan kullanıcı numarası)
- E-posta + şifre ile kayıt / giriş
- Google OAuth girişi (GSI)
- Hesap sayfası: avatar, ad, yaş, hedefler, alerji, notlar
- Chat'te dosya/görsel yükleme (3 MB limit)
- Çapraz cihaz sohbet geçmişi (giriş yapınca)
- Saat tabanlı selamlama (Günaydın / İyi günler / İyi akşamlar / İyi geceler)
- Gerçek iletişim formu → iki e-postaya e-posta + admin paneline kayıt
- Admin paneli: kullanıcılar, mesajlar, iletişim formu, özet istatistikler
