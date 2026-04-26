# Dramapps

Platform streaming drama Asia pendek — aggregator konten dari DramaBox, NetShort, RadReel, DramaWave, DotDrama, dan DramaDash dalam satu antarmuka.

## Arsitektur

```
vps1-web/     → Next.js 15 frontend + auth (port 3000)
vps2-proxy/   → Fastify proxy/backend service (port 4000)
```

VPS1 menghadap user dan memanggil VPS2 via internal secret. VPS2 mengagregasi konten dari berbagai platform dan menangani decryption video DramaBox melalui DramaBoss proxy.

---

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, Tailwind CSS, Lucide Icons |
| Auth | NextAuth v5 (Credentials, JWT strategy) |
| Database | Prisma 5 + SQLite |
| Backend | Fastify 4, Redis |
| Video | HLS.js, DramaBoss proxy untuk DramaBox |

---

## Setup

### VPS2 (jalankan lebih dulu)
```bash
cd vps2-proxy
cp .env.example .env   # isi DRAMABOX_COOKIE dari DevTools DramaBoss
npm install
npm start
```

### VPS1
```bash
cd vps1-web
cp .env.example .env.local   # isi AUTH_SECRET, VPS2_URL, VPS2_ADMIN_SECRET
npm install
npx prisma migrate deploy
npm run dev
```

---

## Fitur

### VPS2 — Proxy Service

- [x] Multi-platform catalog (DramaBox, NetShort, RadReel, DramaWave, DotDrama, DramaDash)
- [x] DramaBox video proxy — decrypt `nav2.encrypt.mp4` via DramaBoss server-side
- [x] Redis caching (metadata TTL 1h, video URL TTL 5m)
- [x] Heartbeat service — auto-refresh `cf_clearance` setiap 4 jam
- [x] Session persistence ke Redis (survive restart)
- [x] Admin endpoints:
  - [x] `GET /api/admin/session/status` — status + expiry + heartbeat
  - [x] `POST /api/admin/session` — update cookie DramaBoss tanpa restart
  - [x] `DELETE /api/admin/cache` — flush Redis cache per pattern

### VPS1 — Web

#### Halaman & Navigasi
- [x] Homepage dengan platform tabs (Semua / per platform)
- [x] Drama detail page (cover, sinopsis, daftar episode)
- [x] Episode watch page dengan video player (HLS.js)
- [x] Search page
- [x] Platform-specific pages
- [x] Navbar responsive dengan hide-on-scroll

#### Auth
- [x] Register (nama, email, password + strength meter + confirm password)
- [x] Login (floating labels, remember me checkbox, glassmorphism UI)
- [x] Auto-login setelah register
- [x] Session via JWT (NextAuth v5)
- [x] Navbar menampilkan avatar user + dropdown logout
- [x] Role-based access (`USER` / `ADMIN`) di database
- [ ] Google OAuth
- [ ] Lupa password / reset via email

#### Admin Panel
- [x] Role field di DB + Prisma migration (`USER` / `ADMIN`)
- [x] Middleware proteksi `/admin/*` routes (hanya ADMIN)
- [x] Auth.ts include role di JWT/session + TypeScript declarations
- [x] VPS1 API routes proxy ke VPS2 admin endpoints (secret tidak exposed ke browser)
- [x] Admin layout dengan sidebar + proteksi server-side
- [x] Halaman Proxy Management (`/admin/proxy`):
  - [x] Card status DramaBoss session (expires in days, color-coded)
  - [x] Heartbeat status badge (OK / Masalah)
  - [x] Form update cookie dengan feedback
  - [x] Tombol flush cache per pattern (content / catalog / video)
- [ ] Halaman User Management (list, promote to admin, delete)
- [ ] Halaman Content Overview / stats per platform

#### Fitur User
- [x] Watch history (localStorage, maks 20 entri)
- [ ] Watchlist / Bookmark (server-side, butuh DB)
- [ ] Watch history migrasi ke server (DB)
- [ ] Notifikasi episode baru

#### Lainnya
- [ ] PWA / offline support
- [ ] SEO metadata per drama/episode
- [ ] Sitemap otomatis
- [ ] Rate limiting di VPS1 API routes
- [ ] Error monitoring (Sentry atau sejenisnya)

---

## Environment Variables

### vps1-web `.env.local`
```
DATABASE_URL="file:./prisma/dev.db"
AUTH_SECRET="random-string-min-32-chars"
VPS2_URL=http://localhost:4000
VPS2_SECRET=same-as-vps2-VPS1_SECRET
VPS2_ADMIN_SECRET=same-as-vps2-ADMIN_SECRET
NEXT_PUBLIC_VPS2_PUBLIC_URL=http://localhost:4000
```

### vps2-proxy `.env`
```
PORT=4000
VPS1_SECRET=...
ADMIN_SECRET=...
DRAMABOX_API_BASE=https://dramaboss.online
DRAMABOX_COOKIE=...   # dari DevTools setelah login DramaBoss
REDIS_URL=redis://localhost:6379
```

---

## Status Sesi DramaBoss

Cookie `nuxt-session` DramaBoss expire ~1 tahun. Heartbeat menjaga `cf_clearance` tetap segar. Jika session expire, login manual ke dramaboss.online lalu update via:

```bash
curl -X POST http://localhost:4000/api/admin/session \
  -H "X-Admin-Secret: <ADMIN_SECRET>" \
  -H "Content-Type: application/json" \
  -d '{"cookie": "<cookie baru dari DevTools>"}'
```

Atau lewat Admin Panel di `/admin/proxy` setelah fitur selesai dibangun.
