import type { StoreAggregate } from "@/services/db/contracts";

export function buildStoreExperienceData(store: StoreAggregate) {
  return {
    rating: 4.9,
    reviewCount: 128 + store.products.length * 3,
    followers: 340 + store.products.length * 8,
    badges: ["Halal", "Freshly made", "Best seller", "Limited batch"],
    reviews: [
      {
        name: "Alya Pratama",
        role: "Verified buyer",
        quote:
          "Proses order sampai pickup terasa rapi, cepat, dan menenangkan saat menjelang buka.",
      },
      {
        name: "Fajar Hidayat",
        role: "Repeat customer",
        quote:
          "Microsite-nya jelas, slot pickup mudah dipilih, dan makanannya konsisten enak.",
      },
      {
        name: "Nisa Putri",
        role: "Family order",
        quote:
          "Paket keluarga sangat membantu untuk buka puasa bersama tanpa ribet antre.",
      },
    ],
    loyaltyCopy:
      "Kumpulkan poin dari setiap order untuk membuka voucher pickup dan bundling hemat berikutnya.",
  };
}
