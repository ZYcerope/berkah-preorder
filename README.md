# BerkahPreorder

Microsite preorder Ramadan takjil/catering dengan alur buyer + seller lengkap: katalog publik, checkout dengan slot pickup, adapter pembayaran Mayar, dashboard admin, dan verifikasi pickup berbasis QR atau kode manual.

## Stack

- Next.js 16 App Router + TypeScript strict
- Tailwind CSS + shadcn-style UI primitives
- Zod + react-hook-form
- Demo repository file-based untuk local run yang terverifikasi
- Supabase SQL schema + seed untuk rollout database
- Vitest + Playwright + ESLint + Prettier

## Menjalankan Secara Lokal (Localhost)

> Petunjuk ini sudah diuji di Windows (PowerShell) dan memastikan aplikasi berjalan di `http://localhost:3000`.

### 1) Persyaratan (Prerequisites)

- **Node.js** v20.x (disarankan). Bisa cek dengan:
  ```bash
  node -v
  ```
- **npm** (biasanya sudah terpasang dengan Node.js):
  ```bash
  npm -v
  ```

> Jika belum terpasang, silakan unduh dari https://nodejs.org/.

### 2) Clone repository & masuk ke folder

```bash
git clone <repo-url>
cd berkah-preorder
```

> Ganti `<repo-url>` dengan URL GitHub/remote Anda.

### 3) Install dependencies

```bash
npm install
```

### 4) (Opsional) Siapkan environment variables

File `.env` tidak wajib karena aplikasi sudah punya nilai default, namun Anda dapat membuat salinan dari template (jika tersedia) untuk menyesuaikan konfigurasi.

```bash
copy .env.example .env
```

> Jika `copy` gagal karena `.env.example` tidak ada, abaikan langkah ini.

### 5) Jalankan server lokal (dev)

```bash
npm run dev:demo
```

- Perintah `dev:demo` akan me-reset demo data ke kondisi bersih lalu menjalankan server.
- Tunggu hingga output menunjukkan `Local: http://localhost:3000`.

### 6) Buka aplikasi di browser

Akses:

- Aplikasi publik: `http://localhost:3000`
- Admin dashboard: `http://localhost:3000/admin`

### 7) Login admin demo

- Email: `admin@berkahpreorder.local`
- Password: `Berkah123`

---

## Quality Gates

```bash
npm run lint
npm run typecheck
npm run test
npm run e2e
```

## Runbook

### Environment variables

Jika tersedia, gunakan `.env.example` sebagai baseline. Aplikasi juga bisa berjalan tanpa file `.env` karena sudah ada nilai default yang disediakan.

| Variable                    | Required             | Default                          | Keterangan                       |
| --------------------------- | -------------------- | -------------------------------- | -------------------------------- |
| `NEXT_PUBLIC_APP_URL`       | no                   | `http://localhost:3000`          | Base URL aplikasi                |
| `NEXT_PUBLIC_APP_NAME`      | no                   | `BerkahPreorder`                 | Nama aplikasi untuk UI           |
| `APP_MODE`                  | no                   | `demo`                           | `demo` terverifikasi untuk lokal |
| `AUTH_SECRET`               | no                   | `dev-berkahpreorder-auth-secret` | Secret session admin demo        |
| `ADMIN_EMAIL`               | no                   | `admin@berkahpreorder.local`     | Login admin demo                 |
| `ADMIN_PASSWORD`            | no                   | `Berkah123`                      | Password admin demo              |
| `MAYAR_BASE_URL`            | no                   | `https://api.mayar.id/hl/v1`     | Base URL adapter Mayar           |
| `MAYAR_API_KEY`             | yes untuk Mayar real | empty                            | API key Mayar                    |
| `MAYAR_WEBHOOK_SECRET`      | no                   | `dev-mayar-secret`               | Shared secret webhook fallback   |
| `SUPABASE_URL`              | yes untuk Supabase   | empty                            | Project URL Supabase             |
| `SUPABASE_ANON_KEY`         | yes untuk Supabase   | empty                            | Anon key Supabase                |
| `SUPABASE_SERVICE_ROLE_KEY` | yes untuk Supabase   | empty                            | Service role untuk server ops    |

### Local development

```bash
npm install
npm run dev:demo
```

### Reset demo data

```bash
npm run seed:demo
```

### Unit tests

```bash
npm run test
```

### E2E smoke tests

```bash
npm run e2e
```

Playwright akan otomatis menjalankan `npm run seed:demo` sebelum suite dimulai.

### Supabase SQL bootstrap

Gunakan file berikut:

- `supabase/migrations/202603060001_initial.sql`
- `supabase/seed.sql`

Contoh dengan Supabase CLI:

```bash
supabase db reset
```

### Build

```bash
npm run build
npm run start
```

## Mayar Notes

- Implementasi adapter berada di `src/services/payments/mayar`.
- Field yang belum bisa dipastikan dari webhook Mayar sengaja diisolasi di `src/services/payments/mayar/mayar-dto.ts` dengan penanda `TODO`.
- Verifikasi webhook saat ini memakai shared-secret fallback. Sesuaikan dengan signature resmi Mayar saat dokumentasi final tersedia.

## Important Notes

- Mode yang benar-benar diverifikasi end-to-end di repository ini adalah `APP_MODE=demo`.
- Schema Supabase, seed SQL, dan boundary service sudah disiapkan, tetapi adapter runtime `src/services/db/supabase/repository.ts` masih placeholder dan perlu diisi sebelum deployment berbasis database persisten.
- Demo repository memakai mutex file write untuk menjaga operasi order/payment tetap aman dari race condition lokal.
