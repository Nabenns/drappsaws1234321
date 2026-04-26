# Arsitektur Teknis & API Spec

**Versi:** 1.0
**Terakhir diperbarui:** 2026-04-25

---

## 1. Overview Sistem

```
┌──────────────────────────────────────────────────────────────────┐
│                        USER BROWSER                              │
│  Next.js SSR pages + React client                                │
│  Video player (Video.js/Shaka) → stream langsung dari VPS 2      │
└───────────────────┬──────────────────────┬───────────────────────┘
                    │ HTTPS (port 443)      │ HTTPS video stream
                    ▼                       ▼
┌───────────────────────────┐   ┌──────────────────────────────────┐
│  VPS 1 — Main App         │   │  VPS 2 — Proxy Service           │
│  ─────────────────────    │   │  ────────────────────────────    │
│  Nginx (reverse proxy)    │   │  Nginx (reverse proxy)           │
│  Next.js (port 3000)      │   │  Fastify app (port 4000)         │
│  PostgreSQL (port 5432)   │   │  Redis (port 6379) — URL cache   │
│  Redis (port 6379)        │   │                                  │
│                           │   │  Env vars (encrypted):           │
│  Calls VPS 2 internal API │──▶│  - DRAMABOX_COOKIE               │
│  dengan shared secret     │   │  - VPS1_SECRET                   │
└───────────────────────────┘   └──────────────┬───────────────────┘
                                               │ HTTPS + Cookie
                                               ▼
                                  ┌────────────────────────┐
                                  │  DramaBoss API Server  │
                                  │  & CDN (hwztvideo...)  │
                                  └────────────────────────┘
```

---

## 2. Keamanan Komunikasi Antar VPS

### Shared Secret Authentication
Semua request dari VPS 1 ke VPS 2 harus menyertakan header:
```
X-Internal-Secret: <VPS1_SECRET>
```
`VPS1_SECRET` adalah string random 64 karakter yang sama di kedua VPS (env var).
VPS 2 menolak semua request tanpa header ini dengan `401 Unauthorized`.

### Isolasi Network (Opsional, Rekomendasi)
Jika provider VPS mendukung private network, gunakan IP private untuk komunikasi VPS 1 → VPS 2 agar tidak lewat internet publik.

---

## 3. API Spec: VPS 2 (Proxy Service)

Base URL: `https://proxy.domainmu.com` (atau IP private VPS 2)

### 3.1 Health Check & Session Status

```
GET /health
```

**Response 200:**
```json
{
  "status": "ok",
  "session": "valid",
  "session_expires_estimate": "2026-05-02T10:00:00Z"
}
```

**Response 200 (session bermasalah):**
```json
{
  "status": "ok",
  "session": "invalid",
  "session_expires_estimate": null,
  "error": "Last DramaBoss request returned 401"
}
```

VPS 1 harus polling endpoint ini setiap 30 menit. Jika `session: "invalid"`, kirim notifikasi ke admin (email/Telegram).

---

### 3.2 Fetch Metadata Konten

```
GET /api/content/:dramaId
Headers: X-Internal-Secret: <secret>
```

VPS 2 memanggil API DramaBoss dengan cookie, lalu mengembalikan metadata yang sudah dinormalisasi.

**Response 200:**
```json
{
  "id": "42000008521",
  "title": "Judul Drama",
  "description": "Sinopsis drama...",
  "thumbnail": "https://cdn.dramabox.com/thumb/42000008521.jpg",
  "genre": ["Romance", "Drama"],
  "release_year": 2024,
  "total_episodes": 20,
  "episodes": [
    {
      "episode_number": 1,
      "title": "Episode 1",
      "duration_seconds": 1440,
      "thumbnail": "https://cdn.dramabox.com/ep/1.jpg"
    }
  ],
  "cached": false,
  "cached_at": null
}
```

**Response 401:** Session DramaBoss expired
```json
{ "error": "SESSION_EXPIRED", "message": "DramaBoss session cookie is invalid or expired" }
```

**Response 404:**
```json
{ "error": "NOT_FOUND", "message": "Drama not found on source" }
```

**Caching:** Metadata di-cache di Redis VPS 2 selama **1 jam**. Field `cached: true` jika dari cache.

---

### 3.3 Get Video Stream URL

```
GET /api/video-url/:dramaId/:episode
Headers: X-Internal-Secret: <secret>
```

VPS 2 memanggil API DramaBoss untuk mendapat fresh signed URL video.

**Response 200:**
```json
{
  "stream_url": "https://vps2.domainmu.com/api/stream/abc123token",
  "expires_at": "2026-04-25T14:30:00Z",
  "quality_options": ["480p", "720p", "1080p"]
}
```

`stream_url` mengarah ke endpoint proxy VPS 2 (bukan langsung ke CDN DramaBoss), sehingga user tidak pernah tahu URL asli sumber.

**Catatan:** URL ini tidak di-cache lama — TTL cache maksimal **5 menit** karena URL sumber kemungkinan signed.

---

### 3.4 Video Stream Proxy

```
GET /api/stream/:token
(Tidak perlu X-Internal-Secret — diakses langsung oleh browser user)
```

Endpoint ini dipanggil langsung oleh video player di browser user.

**Cara kerja:**
1. VPS 2 validasi token (token di-generate saat `/api/video-url` dipanggil, TTL 6 jam)
2. VPS 2 fetch stream dari CDN DramaBoss menggunakan signed URL yang tersimpan
3. VPS 2 pipe response byte-by-byte ke user (support `Range` header untuk seek)

**Headers yang harus di-forward dari DramaBoss ke user:**
- `Content-Type`
- `Content-Length`
- `Accept-Ranges`
- `Content-Range` (untuk range request / seek)

**Headers yang harus di-set VPS 2:**
```
Access-Control-Allow-Origin: https://domainmu.com
Cache-Control: no-store
```

**Response:** Binary video stream (HLS .m3u8 atau MP4 dengan range support)

---

### 3.5 Update Session Cookie

```
POST /api/admin/session
Headers: X-Internal-Secret: <secret>
Body: { "cookie": "session_id=abc123; auth_token=xyz..." }
```

Digunakan admin untuk update cookie DramaBoss ketika expired, tanpa perlu restart VPS 2.

**Response 200:**
```json
{ "status": "updated", "message": "Session cookie updated successfully" }
```

---

### 3.6 List Konten (Sync Katalog)

```
GET /api/catalog?page=1&limit=20&genre=Romance
Headers: X-Internal-Secret: <secret>
```

Untuk sync katalog konten dari DramaBoss ke database VPS 1.

**Response 200:**
```json
{
  "items": [
    {
      "id": "42000008521",
      "title": "Judul Drama",
      "thumbnail": "https://...",
      "genre": ["Romance"],
      "total_episodes": 20,
      "updated_at": "2026-04-20T00:00:00Z"
    }
  ],
  "total": 500,
  "page": 1,
  "limit": 20
}
```

---

## 4. API Spec: VPS 1 (Internal — Next.js API Routes)

Ini adalah API yang dipanggil oleh frontend Next.js (client-side) dan sudah terautentikasi via session user.

### 4.1 Alur Pemutaran Video

```
GET /api/watch/:contentId/:episode
(Requires: user session cookie)
```

**Yang dilakukan VPS 1:**
1. Validasi session user
2. Cek apakah konten free atau premium — jika premium, validasi user punya subscription aktif
3. Panggil VPS 2 `GET /api/video-url/:dramaId/:episode`
4. Simpan/update `watch_history` di PostgreSQL
5. Return stream URL ke client

**Response 200:**
```json
{
  "stream_url": "https://vps2.domainmu.com/api/stream/abc123token",
  "resume_position_seconds": 320,
  "expires_at": "2026-04-25T14:30:00Z"
}
```

**Response 403:**
```json
{ "error": "PREMIUM_REQUIRED", "upgrade_url": "/pricing" }
```

---

### 4.2 Halaman Detail Konten

```
GET /api/content/:contentId
(Public — no auth required, untuk SEO & preview)
```

**Yang dilakukan VPS 1:**
1. Cek cache Redis (TTL 1 jam)
2. Jika miss → panggil VPS 2 `GET /api/content/:dramaId`
3. Simpan ke cache → return ke client

**Response 200:** sama dengan format metadata dari VPS 2 + tambahan:
```json
{
  "...metadata fields...",
  "is_premium": true,
  "user_watch_progress": null
}
```

---

### 4.3 Update Watch Progress

```
POST /api/watch/progress
(Requires: user session)
Body: { "contentId": "42000008521", "episode": 3, "position_seconds": 720 }
```

Dipanggil oleh video player setiap 30 detik dan saat user pause/exit.

**Response 200:**
```json
{ "saved": true }
```

---

## 5. Database Schema (VPS 1 — PostgreSQL)

```sql
-- Tabel konten (di-sync dari DramaBoss via VPS 2)
CREATE TABLE contents (
  id            VARCHAR(50) PRIMARY KEY,  -- DramaBoss drama ID
  title         VARCHAR(500) NOT NULL,
  description   TEXT,
  thumbnail_url VARCHAR(1000),
  genre         TEXT[],
  release_year  INT,
  total_episodes INT,
  is_premium    BOOLEAN DEFAULT false,
  is_published  BOOLEAN DEFAULT true,
  synced_at     TIMESTAMP DEFAULT NOW(),
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Tabel episode
CREATE TABLE episodes (
  id             SERIAL PRIMARY KEY,
  content_id     VARCHAR(50) REFERENCES contents(id),
  episode_number INT NOT NULL,
  title          VARCHAR(500),
  duration_secs  INT,
  thumbnail_url  VARCHAR(1000),
  UNIQUE(content_id, episode_number)
);

-- Tabel user
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  name          VARCHAR(255),
  avatar_url    VARCHAR(1000),
  provider      VARCHAR(50) DEFAULT 'email', -- 'email' | 'google'
  password_hash VARCHAR(255),
  genre_prefs   TEXT[],
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Tabel subscription
CREATE TABLE subscriptions (
  id            SERIAL PRIMARY KEY,
  user_id       UUID REFERENCES users(id),
  status        VARCHAR(50) NOT NULL,  -- 'active' | 'cancelled' | 'expired'
  plan          VARCHAR(50) NOT NULL,  -- 'monthly' | 'yearly'
  started_at    TIMESTAMP NOT NULL,
  expires_at    TIMESTAMP NOT NULL,
  payment_ref   VARCHAR(255),  -- referensi dari Midtrans/Xendit
  created_at    TIMESTAMP DEFAULT NOW()
);

-- Tabel riwayat tontonan
CREATE TABLE watch_history (
  id               SERIAL PRIMARY KEY,
  user_id          UUID REFERENCES users(id),
  content_id       VARCHAR(50) REFERENCES contents(id),
  episode_number   INT NOT NULL,
  position_seconds INT DEFAULT 0,
  completed        BOOLEAN DEFAULT false,
  last_watched_at  TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, content_id, episode_number)
);

-- Tabel watchlist
CREATE TABLE watchlist (
  user_id     UUID REFERENCES users(id),
  content_id  VARCHAR(50) REFERENCES contents(id),
  added_at    TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, content_id)
);
```

---

## 6. Alur Data: User Menonton Video

```
1. User klik "Tonton Episode 3"
   │
   ▼
2. Browser → POST /api/watch/42000008521/3  (VPS 1)
   │  (Next.js API route)
   │
   ▼
3. VPS 1 validasi:
   ├─ Session user valid? → jika tidak, redirect login
   ├─ Konten premium? → cek tabel subscriptions
   └─ User punya sub aktif? → jika tidak, return 403 + upgrade URL
   │
   ▼
4. VPS 1 → GET /api/video-url/42000008521/3  (VPS 2)
   │  Header: X-Internal-Secret
   │
   ▼
5. VPS 2 → GET api.dramabox.com/video?dramaId=42000008521&ep=3  (DramaBoss)
   │  Header: Cookie: session_id=xxx
   │
   ▼
6. DramaBoss → { signed_video_url: "https://hwztvideo.dramaboxd.../ep3.m3u8?t=xxx" }
   │
   ▼
7. VPS 2 generate internal token, simpan mapping:
   token → signed_video_url (Redis, TTL 6 jam)
   │
   ▼
8. VPS 2 → return { stream_url: "https://vps2.domain.com/api/stream/TOKEN" }
   │
   ▼
9. VPS 1 update watch_history (PostgreSQL), return stream_url ke browser
   │
   ▼
10. Browser video player → GET /api/stream/TOKEN  (VPS 2, langsung)
    │  (dengan Range header untuk seek)
    │
    ▼
11. VPS 2 validasi token → pipe stream dari signed_url DramaBoss → browser
    (Byte-range forwarding, support seek)
    │
    ▼
12. Video mulai diputar di browser ✓
```

---

## 7. Alur Sync Katalog (Background Job)

Konten baru dari DramaBoss harus masuk ke database VPS 1 secara otomatis.

```
Cron job di VPS 1 (setiap 6 jam):
│
├─ GET /api/catalog?page=1  (VPS 2)
│  └─ VPS 2 hit DramaBoss API → return list konten
│
├─ Untuk setiap konten baru/berubah:
│  └─ INSERT/UPDATE tabel contents & episodes (PostgreSQL VPS 1)
│
└─ Log hasil sync: X konten baru, Y diupdate, Z error
```

---

## 8. Error Handling & Monitoring

### Session DramaBoss Expired

```
VPS 2 deteksi 401 dari DramaBoss
│
├─ Set flag SESSION_INVALID di Redis
├─ Return error SESSION_EXPIRED ke VPS 1
│
VPS 1 terima SESSION_EXPIRED:
├─ Tampilkan pesan "Konten sedang dalam perbaikan" ke user
└─ Kirim alert ke admin (via email / Telegram bot)

Admin update cookie:
└─ POST /api/admin/session  (VPS 2) dengan cookie baru
   └─ Clear flag SESSION_INVALID di Redis
```

### Rate Limiting VPS 2

Untuk mencegah terlalu banyak request ke DramaBoss:
- Max 10 request/detik ke DramaBoss API dari VPS 2
- Queue request jika melebihi limit (Fastify rate-limit plugin)
- Cache agresif di Redis untuk metadata yang jarang berubah

---

## 9. Environment Variables

### VPS 1 (.env)
```bash
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/streaming_db
REDIS_URL=redis://localhost:6379

# Auth
NEXTAUTH_SECRET=<random 64 char>
NEXTAUTH_URL=https://domainmu.com
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# VPS 2 connection
VPS2_BASE_URL=https://proxy.domainmu.com   # atau IP private
VPS2_SECRET=<shared secret 64 char>

# Payment
MIDTRANS_SERVER_KEY=...
MIDTRANS_CLIENT_KEY=...
```

### VPS 2 (.env)
```bash
# Security
VPS1_SECRET=<shared secret 64 char — sama dengan VPS1>
ADMIN_SECRET=<secret terpisah untuk endpoint /admin>

# DramaBoss session (update jika expired)
DRAMABOX_COOKIE="session_id=xxx; auth_token=yyy; ..."

# Cache
REDIS_URL=redis://localhost:6379

# Server
PORT=4000
NODE_ENV=production
```

---

## 10. Checklist Setup Awal

### VPS 1
- [ ] Install Node.js 20 LTS, PostgreSQL 16, Redis 7
- [ ] Clone repo Next.js, `npm install`, setup `.env`
- [ ] Jalankan database migrations
- [ ] Setup PM2 untuk auto-restart
- [ ] Konfigurasi Nginx reverse proxy ke port 3000
- [ ] Setup SSL (Let's Encrypt / Certbot)
- [ ] Setup cron job sync katalog

### VPS 2
- [ ] Install Node.js 20 LTS, Redis 7
- [ ] Clone repo Fastify proxy service, `npm install`, setup `.env`
- [ ] Isi `DRAMABOX_COOKIE` dari browser DevTools
- [ ] Test endpoint `/health` → pastikan `session: "valid"`
- [ ] Test `/api/content/:dramaId` → pastikan metadata muncul
- [ ] Test `/api/stream/:token` → pastikan video bisa diputar
- [ ] Setup PM2
- [ ] Konfigurasi Nginx + SSL
- [ ] Setup monitoring alert untuk session expired
