# AI Workflow

## Delivery approach

Pengerjaan dilakukan bertahap mengikuti milestone:

1. Scaffold Next.js, theme, UI primitives, lint/typecheck/test/e2e baseline
2. Bentuk schema demo + SQL migration Supabase
3. Auth admin demo + route protection
4. Microsite buyer, cart, checkout, create order
5. Adapter Mayar, payment create, webhook update, success page
6. Admin operations: store, products, slots, orders, pickup scanner
7. Test expansion, CI, docs, runbook

## Quality process

- Semua form memakai Zod di client dan server
- Repository mutations menjadi single source of truth untuk business rules
- Setiap perubahan besar diikuti rerun `lint`, `typecheck`, `test`, atau `e2e`
- E2E dibuat serial karena demo DB berbasis file dan state dibagi antar test

## Anti-bug focus areas

- server/client boundary: secret hanya dibaca dari `src/lib/env/server.ts`
- checkout validation dan admin validation dibagi lewat schema bersama
- create order memakai lock write lokal untuk mencegah race condition file
- duplicate webhook tidak membuat ticket kedua
- halaman penting punya loading state, empty state, dan global error boundary
