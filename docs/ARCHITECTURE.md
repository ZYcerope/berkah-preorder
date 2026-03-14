# Architecture

## Verified runtime

Local flow yang terverifikasi memakai `APP_MODE=demo`. Seluruh buyer flow, seller flow, unit test, dan e2e smoke berjalan di atas repository file-based yang disimpan pada `data/demo-db.json`.

## App layers

- `app/`: route handler, page, loading state, dan shell layout Next.js
- `src/components/`: UI primitives dan shared layout
- `src/features/`: fitur buyer/admin, form, table, cart, scanner
- `src/services/`: auth, database abstraction, payment adapter
- `src/lib/`: env, utilitas, shared validation
- `supabase/`: schema SQL dan seed data

## Data access

`src/services/db/contracts.ts` menjadi interface tunggal untuk:

- listing store/product/slot/order
- create order
- payment upsert + payment update
- store update
- product CRUD
- slot generation
- order status update
- pickup verification

`src/services/db/index.ts` memilih adapter berdasarkan `APP_MODE`.

## Concurrency and safety

### Order creation

- Input checkout divalidasi di client dan server dengan Zod.
- `createOrder()` menggabungkan item duplikat sebelum cek kuota.
- Repository memeriksa:
  - store aktif
  - slot ada dan belum penuh
  - product aktif
  - kuota harian product pada tanggal slot
- Demo mode memakai `withDemoDatabaseWrite()` + `async-mutex` agar update file database serial.

### Payment webhook

- Adapter Mayar dipusatkan di `src/services/payments/mayar`.
- `applyPaymentUpdate()` idempotent:
  - payment update aman untuk retry
  - ticket pickup dibuat sekali
  - order status tidak lompat sembarangan
  - duplicate webhook tidak menggandakan ticket

### Pickup verification

- Scanner menerima QR payload atau kode manual.
- `verifyPickup()` akan:
  - menolak ticket yang tidak ada
  - menolak order `UNPAID` atau `CANCELED`
  - menandai `usedAt` dan status `PICKED_UP`
  - mengembalikan `alreadyUsed=true` saat scan ulang

## Mayar boundary

Ketidakpastian field webhook/signature disimpan di:

- `src/services/payments/mayar/index.ts`
- `src/services/payments/mayar/mayar-dto.ts`

Tujuannya agar integrasi real cukup diperbarui di satu boundary tanpa menyentuh flow order/admin.

## Supabase status

- SQL schema dan seed tersedia.
- Runtime adapter Supabase belum diimplementasikan penuh.
- Untuk production persistence, isi `src/services/db/supabase/repository.ts` mengikuti kontrak repository yang sama.
