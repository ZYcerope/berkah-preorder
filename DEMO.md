# Demo Flows

## Buyer

1. Buka `http://localhost:3000/s/demo-ramadan`
2. Tambahkan menu ke keranjang
3. Lanjut ke checkout
4. Pilih slot pickup
5. Isi nama + WhatsApp
6. Buat order
7. Klik `Bayar sekarang`
8. Di halaman demo payment, klik `Simulasikan pembayaran berhasil`
9. Halaman success akan menampilkan QR ticket + kode pickup

## Seller

1. Buka `http://localhost:3000/login`
2. Masuk dengan akun demo admin
3. Cek `Overview` untuk snapshot performa
4. Buka `Produk` untuk tambah/edit/arsipkan menu
5. Buka `Slot Pickup` untuk generate jadwal baru
6. Buka `Orders` untuk filter atau pakai Rush Mode
7. Buka detail order untuk status `READY`, `PICKED_UP`, atau `CANCELED`
8. Buka `Pickup Scanner` untuk scan QR atau pakai kode manual

## Seeded Data

- Store slug: `demo-ramadan`
- Ready pickup ticket: `BP-24002`
- Admin login: `admin@berkahpreorder.local` / `Berkah123`

## Smoke Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run e2e
```
