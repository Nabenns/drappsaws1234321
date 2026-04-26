# PRD: Platform Video Streaming (VOD)

**Versi:** 1.1
**Status:** Draft
**Terakhir diperbarui:** 2026-04-25

---

## 1. Ringkasan Eksekutif

Platform video streaming berbasis web yang memungkinkan pengguna umum menonton konten video on-demand (VOD) dengan model freemium — tier gratis didukung iklan, tier premium via langganan berbayar tanpa iklan. Platform dilengkapi sistem rekomendasi personal untuk meningkatkan engagement dan retensi pengguna.

---

## 2. Latar Belakang & Masalah

### Problem Statement
Pengguna kesulitan menemukan konten video berkualitas yang relevan dengan minat mereka di satu tempat. Platform yang ada seringkali tidak memberikan pengalaman rekomendasi yang personal, sehingga pengguna menghabiskan lebih banyak waktu mencari daripada menonton.

### Peluang
- Meningkatnya konsumsi konten video digital di Indonesia
- Segmen freemium memungkinkan akuisisi pengguna tanpa barrier biaya awal
- Personalisasi konten dapat meningkatkan watch time dan konversi ke tier berbayar

---

## 3. Tujuan Produk

| Tujuan | Metrik Sukses |
|--------|---------------|
| Meningkatkan akuisisi pengguna | 10.000 registered users dalam 3 bulan pertama |
| Meningkatkan engagement | Rata-rata watch time ≥ 40 menit/sesi |
| Konversi freemium ke premium | Conversion rate ≥ 5% dalam 6 bulan |
| Retensi pengguna premium | Churn rate ≤ 8% per bulan |

---

## 4. Target Pengguna

### Segmen Utama
**Pengguna Kasual (Tier Gratis)**
- Demografi: 18–35 tahun, publik umum
- Motivasi: Hiburan gratis, eksplorasi konten baru
- Pain point: Terlalu banyak pilihan konten, sulit menemukan yang relevan
- Behavior: Nonton di sela waktu luang, toleran terhadap iklan

**Pengguna Premium (Subscriber)**
- Demografi: 25–45 tahun, memiliki daya beli
- Motivasi: Pengalaman menonton tanpa gangguan, konten eksklusif
- Pain point: Iklan yang mengganggu, kualitas video rendah
- Behavior: Nonton rutin, binge-watching, peduli kualitas

---

## 5. Fitur & Persyaratan

### 5.1 Modul Autentikasi & Akun

**P0 — Wajib MVP**
- Registrasi dengan email & password
- Login dengan email/password
- Login sosial (Google OAuth)
- Lupa password / reset via email
- Halaman profil pengguna (nama, foto, preferensi genre)

**P1 — Segera Setelah MVP**
- Verifikasi email saat registrasi
- Riwayat tontonan di profil

---

### 5.2 Katalog & Konten

**P0 — Wajib MVP**
- Halaman beranda dengan baris konten terkurasi (trending, baru, berdasarkan genre)
- Halaman detail konten: judul, deskripsi, genre, rating, durasi, thumbnail
- Pencarian konten (by judul, genre, tahun)
- Filter & sorting (genre, tahun rilis, rating, durasi)
- Halaman genre/kategori

**P1 — Segera Setelah MVP**
- Watchlist (simpan untuk ditonton nanti)
- Rating & ulasan oleh pengguna
- Konten terkait (related content)

---

### 5.3 Video Player

**P0 — Wajib MVP**
- Pemutar video HTML5 dengan kontrol standar (play/pause, volume, fullscreen, seek)
- Adaptive bitrate streaming (HLS/DASH) — kualitas otomatis menyesuaikan koneksi
- Pilihan kualitas manual (480p, 720p, 1080p)
- Resume playback — video dilanjutkan dari posisi terakhir
- Progress bar dengan preview thumbnail saat hover

**P1 — Segera Setelah MVP**
- Subtitle/caption (upload SRT/VTT, pilih bahasa)
- Keyboard shortcuts (space = play/pause, F = fullscreen, dll.)
- Kecepatan putar (0.5x, 0.75x, 1x, 1.25x, 1.5x, 2x)
- Skip intro otomatis (untuk series)

---

### 5.4 Sistem Langganan & Tier

**P0 — Wajib MVP**

| Fitur | Free (AVOD) | Premium (SVOD) |
|-------|-------------|----------------|
| Akses katalog | Terbatas (sebagian konten) | Penuh |
| Kualitas video | Maks 720p | Hingga 1080p |
| Iklan | Ya (pre-roll + mid-roll) | Tidak ada |
| Harga | Gratis | Rp 49.000/bulan |

- Halaman upgrade/pricing yang jelas
- Integrasi payment gateway (Midtrans atau Xendit) — kartu kredit, transfer bank, e-wallet
- Manajemen langganan (lihat status, batalkan)
- Email konfirmasi pembayaran & renewal

**P1 — Segera Setelah MVP**
- Paket tahunan dengan diskon
- Free trial 7 hari untuk tier premium
- Invoice/kuitansi pembayaran

---

### 5.5 Sistem Rekomendasi & Personalisasi ⭐

*Fitur strategis utama platform.*

**P0 — Wajib MVP**
- **Onboarding preferensi:** Saat registrasi, pengguna memilih genre favorit (min. 3)
- **Collaborative filtering:** Rekomendasi berdasarkan pola tontonan pengguna serupa
- **Content-based filtering:** Rekomendasi berdasarkan konten yang sudah ditonton (genre, tag, sutradara, cast)
- **Baris "Direkomendasikan untuk Kamu"** di halaman beranda
- **Baris "Karena kamu menonton [X]"** — konten serupa dengan yang terakhir ditonton

**P1 — Segera Setelah MVP**
- A/B testing engine untuk menguji variasi algoritma rekomendasi
- Sinyal eksplisit: pengguna bisa memberi feedback "Tidak Tertarik" pada rekomendasi
- Trending per kategori/genre
- "Penonton lain juga menonton"

**Data yang dikumpulkan untuk personalisasi:**
- Video yang ditonton + persentase selesai
- Konten yang disimpan ke watchlist
- Pencarian yang dilakukan
- Preferensi genre dari onboarding
- Rating yang diberikan (P1)

---

### 5.6 Sistem Iklan (AVOD)

**P0 — Wajib MVP**
- Pre-roll ads: iklan 15–30 detik sebelum video (skip setelah 5 detik untuk non-premium)
- Mid-roll ads: iklan di tengah video untuk konten ≥ 20 menit
- Integrasi Google IMA SDK atau penyedia iklan video

**P1 — Segera Setelah MVP**
- Frekuensi iklan yang dapat dikonfigurasi per konten
- Targeted ads berdasarkan genre konten yang ditonton
- Dashboard laporan iklan untuk internal tim

---

### 5.7 Manajemen Konten (CMS Internal)

**P0 — Wajib MVP**
- Upload video (support MP4, MOV, MKV)
- Input metadata: judul, deskripsi, genre, tags, tahun, rating usia
- Upload thumbnail
- Set konten sebagai free atau premium-only
- Publish/unpublish konten
- Kategorisasi konten (film, series, dokumenter, dll.)

**P1 — Segera Setelah MVP**
- Bulk upload & metadata import (CSV)
- Pengelolaan series: season & episode
- Penjadwalan publish konten

---

## 6. User Flows Utama

### Flow 1: Pengguna Baru Mendaftar
```
Landing page → Klik "Daftar Gratis" → Form registrasi (nama, email, password)
→ Onboarding pilih genre (min. 3) → Beranda dengan rekomendasi awal
```

### Flow 2: Menonton Video (Free User)
```
Beranda/pencarian → Halaman detail konten → Klik "Tonton"
→ Pre-roll ad → Video mulai → Mid-roll ad (jika konten ≥ 20 menit)
→ Video selesai → Rekomendasi konten berikutnya
```

### Flow 3: Upgrade ke Premium
```
Tonton konten premium-only → Muncul paywall/modal "Konten Eksklusif Premium"
→ Klik "Upgrade Sekarang" → Halaman pricing → Pilih metode bayar
→ Konfirmasi pembayaran → Akses premium aktif
```

### Flow 4: Mendapat Rekomendasi
```
Selesai menonton video → Layar "Berikutnya" tampil konten rekomendasi
→ Beranda diperbarui dengan baris rekomendasi baru
→ Email digest mingguan (P1): "Tontonan pilihan untukmu minggu ini"
```

---

## 7. Persyaratan Non-Fungsional

| Kategori | Target |
|----------|--------|
| **Performance** | Time to First Byte (TTFB) < 300ms; video mulai putar < 3 detik pada koneksi 10 Mbps |
| **Availability** | Uptime ≥ 99.5% |
| **Scalability** | Mampu menangani 10.000 concurrent viewers di fase awal |
| **Security** | HTTPS wajib; token autentikasi JWT; enkripsi data sensitif; DRM untuk konten premium |
| **Aksesibilitas** | WCAG 2.1 Level AA untuk elemen UI utama |
| **SEO** | Halaman detail konten harus server-side rendered (SSR) untuk indexing |

---

## 8. Arsitektur Infrastruktur (2 VPS)

### Gambaran Umum

```
User Browser
     │  (HTTPS)
     ▼
┌─────────────────────────────────┐
│  VPS 1 — Website Utama          │
│  Next.js (App Router)           │
│  - UI, autentikasi user         │
│  - CMS internal                 │
│  - Database (PostgreSQL)        │
│  - API ke VPS 2                 │
└──────────────┬──────────────────┘
               │ Internal API (HTTP/HTTPS)
               ▼
┌─────────────────────────────────┐
│  VPS 2 — Proxy & Bridge Service │
│  Node.js / Fastify              │
│  - Simpan & manage session      │
│    cookie DramaBoss             │
│  - Fetch metadata konten        │
│    via API DramaBoss            │
│  - Proxy stream video ke user   │
└──────────────┬──────────────────┘
               │ (HTTPS + Cookie Auth)
               ▼
     CDN DramaBoss (hwztvideo.dramaboxd...)
     Sumber video & metadata
```

---

### VPS 1 — Website Utama
**Spesifikasi minimum:** 2 vCPU, 4 GB RAM, 50 GB SSD
**Tugas:**
- Serve frontend Next.js
- Autentikasi & manajemen user
- Database PostgreSQL
- Cache Redis (session user, cache metadata)
- Memanggil VPS 2 untuk metadata dan proxy URL

### VPS 2 — Proxy & Bridge Service
**Spesifikasi minimum:** 4 vCPU, 8 GB RAM (bandwidth tinggi untuk proxy video)
**Tugas:**
- Menyimpan session cookie DramaBoss secara aman (encrypted at rest)
- Endpoint `GET /metadata/:dramaId` — ambil judul, thumbnail, episode list dari API DramaBoss
- Endpoint `GET /video-proxy?url=...` — proxy stream video dari CDN DramaBoss ke user
- Mendeteksi dan refresh URL video jika expired (signed URL)
- Rate limiting agar tidak trigger abuse detection DramaBoss

---

### Penanganan Session Cookie

Karena auth menggunakan browser cookie (bukan API key), ada beberapa pertimbangan penting:

| Aspek | Detail |
|-------|--------|
| **Penyimpanan** | Cookie disimpan di environment variable VPS 2, ter-encrypt |
| **Expiry** | Cookie browser biasanya expire — perlu monitoring & update manual |
| **Refresh** | Jika session expired, VPS 2 return error ke VPS 1 → admin notif untuk update cookie |
| **Risiko** | Jika DramaBoss update sistem auth, cookie bisa invalid mendadak |
| **Rekomendasi** | Negosiasikan API key/token resmi dengan DramaBoss sebagai bagian lisensi |

---

### Penanganan Video URL (Kemungkinan Signed/Expire)

Dari pola network request (`time=` parameter di URL), video URL kemungkinan besar **signed dengan timestamp** dan memiliki TTL tertentu. Mekanisme yang dibutuhkan:

1. User klik play → VPS 1 request fresh video URL ke VPS 2
2. VPS 2 hit API DramaBoss (pakai cookie) → dapat fresh signed URL
3. VPS 2 proxy stream dari URL tersebut → ke user
4. URL tidak boleh di-cache terlalu lama (sesuaikan dengan TTL DramaBoss)

---

## 8b. Tech Stack (Rekomendasi)

| Layer | Teknologi |
|-------|-----------|
| **Frontend** | Next.js 14+ (App Router), React, TypeScript |
| **Styling** | Tailwind CSS + shadcn/ui |
| **State management** | Zustand / TanStack Query |
| **Video player** | Video.js atau Shaka Player (HLS/DASH support) |
| **Auth** | NextAuth.js |
| **Backend/API** | Next.js API Routes atau Node.js (Express/Fastify) terpisah |
| **Database** | PostgreSQL (data utama) + Redis (session, cache) |
| **Video storage & CDN** | Cloudflare Stream / AWS MediaConvert + CloudFront |
| **Payment** | Midtrans atau Xendit |
| **Rekomendasi** | Python service (FastAPI) + collaborative filtering (Surprise library atau custom) |
| **VPS 1 hosting** | VPS sendiri (Ubuntu) dengan PM2 + Nginx reverse proxy |
| **VPS 2 hosting** | VPS sendiri (Ubuntu), Node.js/Fastify, Nginx |
| **VPS komunikasi** | Internal API dengan API key shared secret antara VPS 1 dan VPS 2 |

---

## 9. Milestone & Roadmap

### Phase 1 — MVP (Minggu 1–12)
- [ ] Autentikasi & profil pengguna
- [ ] Katalog konten + pencarian + filter
- [ ] Video player dasar (HLS, resume playback, kualitas)
- [ ] Sistem tier Free vs Premium
- [ ] Integrasi payment gateway
- [ ] CMS internal dasar (upload, metadata, publish)
- [ ] Sistem rekomendasi v1 (berbasis preferensi genre onboarding + content-based)
- [ ] Sistem iklan pre-roll

### Phase 2 — Growth (Minggu 13–20)
- [ ] Rekomendasi v2 (collaborative filtering penuh)
- [ ] Watchlist & rating
- [ ] Subtitle support
- [ ] Skip intro, kecepatan putar
- [ ] Series management (season/episode)
- [ ] Free trial 7 hari
- [ ] A/B testing engine rekomendasi

### Phase 3 — Scale (Minggu 21+)
- [ ] Dashboard analytics pengguna & konten
- [ ] Paket tahunan
- [ ] Email digest rekomendasi mingguan
- [ ] Progressive Web App (PWA) untuk pengalaman mobile lebih baik

---

## 10. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| Biaya CDN/storage video tinggi | Tinggi | Mulai dengan Cloudflare Stream (pay-as-you-go), monitor penggunaan |
| Rekomendasi tidak akurat di awal (cold start) | Sedang | Gunakan popularity-based + preferensi genre sebagai fallback |
| Konversi freemium ke premium rendah | Tinggi | A/B test placement paywall, tawarkan free trial |
| Pembajakan konten premium | Tinggi | Implementasi DRM (Widevine/FairPlay), signed URL untuk video |
| Beban server saat konten viral | Sedang | Autoscaling + CDN untuk distribusi beban |
| **Session cookie DramaBoss expired** | **Tinggi** | **Monitoring endpoint di VPS 2, alert ke admin jika session invalid, SOP update cookie** |
| **DramaBoss update API/struktur** | **Sedang** | **Versioning adapter di VPS 2, monitoring response API, isolasi perubahan** |
| **Bandwidth VPS 2 overload** | **Tinggi** | **VPS 2 spesifikasi bandwidth tinggi, pertimbangkan multiple proxy instance** |

---

## 11. Open Questions

1. ~~Apakah konten diproduksi sendiri (original) atau lisensi dari pihak ketiga?~~ → **Konten berlisensi dari DramaBoss, diakses via session cookie**
2. Apakah ada target peluncuran tanggal tertentu?
3. Berapa anggaran infrastruktur bulanan yang tersedia?
4. Apakah perlu dukungan mobile app (Android/iOS) setelah web stabil?
5. Apakah DramaBoss bisa memberikan API key/token resmi (lebih stabil dari cookie)?
6. Berapa estimasi jumlah konten (judul/episode) yang akan di-sync dari DramaBoss?
7. Apakah semua konten DramaBoss akan ditampilkan, atau hanya subset tertentu?

---

*PRD ini adalah dokumen hidup. Revisi dilakukan seiring iterasi dan feedback dari stakeholder.*
