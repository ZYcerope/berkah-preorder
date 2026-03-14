export const footerLinkGroups = [
  {
    title: "Explore",
    links: [
      { label: "Portal masuk", href: "/" },
      { label: "Website utama", href: "/home" },
      { label: "Marketplace", href: "/discover" },
      { label: "Demo store", href: "/s/demo-ramadan" },
      { label: "Roadmap produk", href: "/roadmap" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Pusat bantuan", href: "/support" },
      { label: "FAQ", href: "/faq" },
      { label: "Kontak", href: "/contact" },
      { label: "Status sistem", href: "/system-status" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Tentang kami", href: "/about" },
      { label: "Kebijakan refund", href: "/refund-policy" },
      { label: "Syarat & ketentuan", href: "/terms" },
      { label: "Kebijakan privasi", href: "/privacy" },
    ],
  },
] as const;

export const footerTrustPoints = [
  "Pembayaran diproses terarah dan status order diperbarui rapi.",
  "Pickup berbasis slot untuk antrean yang lebih tertib saat jam ramai.",
  "QR ticket dan kode manual tersedia sebagai fallback saat verifikasi.",
] as const;

export const aboutPillars = [
  {
    title: "Commerce",
    description:
      "Storefront premium, checkout yang jelas, dan payment flow yang meyakinkan untuk buyer.",
  },
  {
    title: "Operations",
    description:
      "Slot pickup, order management, kitchen flow, dan scanner QR dibuat untuk jam sibuk yang nyata.",
  },
  {
    title: "Growth",
    description:
      "Promo, loyalty, CRM, analytics, dan campaign center diarahkan untuk pertumbuhan seller yang sehat.",
  },
  {
    title: "Trust",
    description:
      "Legal pages, bantuan, refund policy, dan disclosure gambar referensi dijaga agar produk terasa kredibel.",
  },
] as const;

export const faqItems = [
  {
    question: "Bagaimana alur order buyer di BerkahPreorder?",
    answer:
      "Buyer memilih menu, memilih slot pickup, membuat order, lalu melanjutkan ke pembayaran. Setelah pembayaran tervalidasi, sistem menerbitkan tiket pickup QR dan kode cadangan manual.",
  },
  {
    question: "Apakah slot pickup bisa penuh saat checkout?",
    answer:
      "Ya. Kapasitas slot diperiksa ulang di server saat order dibuat. Jika slot sudah penuh, buyer akan diminta memilih jam lain agar tidak terjadi overbooking.",
  },
  {
    question: "Bagaimana jika pembayaran masih pending?",
    answer:
      "Halaman status order akan terus memantau pembaruan pembayaran. Buyer tidak perlu membuat order ulang selama status masih pending.",
  },
  {
    question: "Bagaimana kalau QR gagal dipindai saat pickup?",
    answer:
      "Admin tetap bisa memverifikasi dengan kode pickup manual. Jalur fallback ini tersedia langsung di halaman scanner pickup.",
  },
  {
    question: "Apakah seller bisa mencoba alur setup dengan data contoh?",
    answer:
      "Bisa. Environment demo sudah menyediakan contoh toko, produk, slot, order, dan tiket pickup sehingga seller bisa memahami dashboard lebih cepat.",
  },
  {
    question:
      "Apakah gambar referensi internet boleh dipakai langsung untuk komersial?",
    answer:
      "Tidak otomatis. Fitur image reference di Studio AI diposisikan sebagai referensi visual. Seller tetap harus memakai aset milik sendiri, stok berlisensi, atau AI-generated yang sesuai aturan.",
  },
  {
    question: "Bagaimana kebijakan refund dan pembatalan?",
    answer:
      "Refund bergantung pada status pembayaran, waktu pembatalan, dan kondisi operasional seller. Detail lengkapnya tersedia di halaman kebijakan refund.",
  },
  {
    question: "Apakah dashboard aman untuk seller?",
    answer:
      "Route admin diproteksi server-side. Session admin diverifikasi sebelum halaman dashboard dibuka dan logout menginvalisasi sesi aktif.",
  },
] as const;

export const contactChannels = [
  {
    title: "WhatsApp support",
    description:
      "Jalur tercepat untuk kendala order, pickup, atau onboarding seller di environment demo.",
    value: "+62 812-3456-7890",
    href: "https://wa.me/6281234567890",
  },
  {
    title: "Email support",
    description:
      "Untuk pertanyaan legal, privasi, partnership, atau eskalasi yang membutuhkan jejak tertulis.",
    value: "support@berkahpreorder.local",
    href: "mailto:support@berkahpreorder.local",
  },
  {
    title: "Jam dukungan operasional",
    description:
      "Fokus untuk jam persiapan dan pickup saat beban order biasanya paling tinggi.",
    value: "Setiap hari, 09.00 - 20.00 WIB",
    href: "/system-status",
  },
] as const;

export const supportCategories = [
  {
    title: "Buyer support",
    description:
      "Bantuan order, pembayaran pending, slot pickup, dan tiket QR.",
    href: "/faq",
  },
  {
    title: "Seller onboarding",
    description:
      "Panduan setup toko, katalog, slot pickup, dan validasi flow demo.",
    href: "/admin/setup",
  },
  {
    title: "System health",
    description:
      "Status operasional service utama, webhook, dan flow pembayaran demo.",
    href: "/system-status",
  },
] as const;

export const refundPolicySections = [
  {
    title: "Pembatalan sebelum pembayaran tervalidasi",
    points: [
      "Order yang masih UNPAID bisa dibatalkan sebelum seller mulai menyiapkan pesanan.",
      "Slot pickup akan dilepas kembali ketika order dibatalkan sesuai transisi status yang diizinkan sistem.",
    ],
  },
  {
    title: "Pembatalan setelah pembayaran",
    points: [
      "Permintaan refund setelah status PAID perlu ditinjau berdasarkan waktu pickup dan kondisi persiapan pesanan.",
      "Jika seller belum memulai persiapan, refund penuh dapat dipertimbangkan.",
      "Jika pesanan sudah diproses atau mendekati jam pickup, refund bisa berupa sebagian atau tidak tersedia sesuai kebijakan seller.",
    ],
  },
  {
    title: "Gangguan operasional",
    points: [
      "Jika seller menutup layanan atau tidak dapat memenuhi pickup, buyer berhak mendapat penjelasan dan penanganan refund yang pantas.",
      "Buyer disarankan menyimpan bukti pembayaran dan kode order saat mengajukan bantuan.",
    ],
  },
] as const;

export const termsSections = [
  {
    title: "Penggunaan platform",
    points: [
      "Buyer wajib memberikan data pickup yang benar agar tiket dapat diverifikasi.",
      "Seller bertanggung jawab atas akurasi katalog, kuota, pickup instructions, dan kebijakan publik yang ditampilkan.",
      "Akses admin hanya boleh dipakai oleh pengguna yang diberi kewenangan oleh pemilik toko.",
    ],
  },
  {
    title: "Pembayaran dan order",
    points: [
      "Order dianggap aktif setelah buyer menyelesaikan langkah checkout dan sistem berhasil membuat order.",
      "Status pembayaran mengikuti data dari provider pembayaran dan webhook yang tervalidasi.",
      "Pickup ticket diterbitkan satu kali per order yang berhasil dibayar.",
    ],
  },
  {
    title: "Gambar dan referensi visual",
    points: [
      "Gambar hasil upload seller harus merupakan aset yang sah dipakai.",
      "Internet image search di Studio AI hanya ditujukan sebagai referensi visual kecuali seller punya hak penggunaan yang sesuai.",
      "BerkahPreorder tidak menganjurkan pengambilan aset internet untuk penggunaan komersial tanpa izin.",
    ],
  },
] as const;

export const privacySections = [
  {
    title: "Data yang dikumpulkan",
    points: [
      "Data buyer seperti nama, WhatsApp, catatan order, dan riwayat status order.",
      "Data seller seperti identitas store, katalog, slot pickup, dan aktivitas operasional admin.",
      "Log keamanan seperti event auth, request ID, rate limiting, dan verifikasi pickup.",
    ],
  },
  {
    title: "Tujuan penggunaan",
    points: [
      "Menjalankan checkout, pembayaran, pickup, support, dan operasi seller.",
      "Meningkatkan keandalan sistem, mencegah abuse, dan melakukan audit tindakan sensitif.",
      "Menghasilkan insight bisnis dan performa operasional dalam dashboard analytics.",
    ],
  },
  {
    title: "Retensi dan perlindungan",
    points: [
      "Informasi sensitif tidak boleh diekspos ke client bundle.",
      "Session admin disimpan secara aman dan logout menginvalisasi sesi aktif.",
      "Akses ke data operasional dibatasi melalui proteksi server-side dan logging.",
    ],
  },
] as const;

export const systemStatusItems = [
  {
    title: "Storefront & checkout",
    status: "Operational",
    description:
      "Buyer flow, keranjang, slot picker, dan status order tersedia normal.",
  },
  {
    title: "Admin dashboard",
    status: "Operational",
    description:
      "Auth, proteksi route, CRUD operasional, dan pickup dashboard berjalan.",
  },
  {
    title: "Payment demo flow",
    status: "Operational",
    description:
      "Demo payment completion aktif di APP_MODE=demo untuk validasi end-to-end.",
  },
  {
    title: "Mayar webhook adapter",
    status: "Monitored",
    description:
      "Adapter siap dipantau dan memerlukan field resmi provider untuk produksi penuh.",
  },
] as const;

export const roadmapSections = [
  {
    title: "Wajib ada",
    description:
      "Lapisan minimum agar produk terasa siap pakai, bukan hanya bagus saat demo.",
    items: [
      "Sign in dan sign out yang konsisten",
      "Dashboard admin aman dan diproteksi server-side",
      "Microsite toko, katalog, slot pickup, checkout, pembayaran, dan QR ticket",
      "FAQ, bantuan, privacy policy, terms, dan refund policy",
      "Responsive mobile, loading state, empty state, dan error state",
    ],
  },
  {
    title: "Penting banget",
    description:
      "Fitur yang menaikkan trust, repeat order, dan efisiensi operasional seller.",
    items: [
      "Loyalty, promo, dan review yang terhubung ke buyer flow",
      "Analytics dashboard, funnel checkout, dan cart-abandonment signals",
      "Smart Product Image Studio dan AI copy assistant",
      "Kitchen board, rush mode, dan campaign/broadcast center",
      "Role & permission yang lebih granular untuk tim operasional",
    ],
  },
  {
    title: "Nanti setelah matang",
    description:
      "Fitur scale-up setelah fondasi commerce dan operations stabil.",
    items: [
      "Multi-store management dan performa per cabang",
      "Marketplace discovery penuh berbasis lokasi dan preferensi buyer",
      "AI prediction untuk demand, stok, dan promo timing",
      "Affiliate, corporate order, recurring preorder, dan donation layer",
      "Finance reports dan retention intelligence yang lebih dalam",
    ],
  },
] as const;
