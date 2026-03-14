# BerkahPreorder

Microsite preorder Ramadan takjil/catering dengan alur buyer + seller lengkap: katalog publik, checkout dengan slot pickup, adapter pembayaran Mayar, dashboard admin, dan verifikasi pickup berbasis QR atau kode manual.

## Stack

- Next.js 16 App Router + TypeScript strict
- Tailwind CSS + shadcn-style UI primitives
- Zod + react-hook-form
- Demo repository file-based untuk local run yang terverifikasi
- Supabase SQL schema + seed untuk rollout database
- Vitest + Playwright + ESLint + Prettier

## Quick Start

```bash
npm install
npm run dev:demo
```

App berjalan di `http://localhost:3000`.

Admin demo:

- Email: `admin@berkahpreorder.local`
- Password: `Berkah123`

Perintah `npm run dev:demo` akan me-reset demo data lalu menyalakan dev server, jadi seluruh buyer/seller flow langsung bisa dicoba dari kondisi bersih.

## Quality Gates

```bash
npm run lint
npm run typecheck
npm run test
npm run e2e
```

## Runbook

### Environment variables

Gunakan `.env.example` sebagai baseline.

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
