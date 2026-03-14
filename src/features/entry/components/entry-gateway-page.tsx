import Link from "next/link";
import { ArrowRight, Compass, House, LifeBuoy, ShoppingBag } from "lucide-react";

import { BrandMark } from "@/components/layout/brand-mark";
import { Badge } from "@/components/ui/badge";
import { LoginForm } from "@/features/auth/components/login-form";
import type { CaptchaChallenge } from "@/services/auth/captcha";

const MOSQUE_BACKGROUND_URL =
  "https://upload.wikimedia.org/wikipedia/commons/f/f8/Masjid_Istiqlal_Jakarta.jpg";

const routeOverview = [
  {
    title: "Dashboard admin",
    description: "Masuk untuk mengelola produk, slot pickup, order, dan verifikasi QR.",
  },
  {
    title: "Website utama",
    description: "Lihat positioning produk, keunggulan, dan presentasi platform.",
  },
  {
    title: "Toko demo buyer",
    description: "Coba alur menu, cart, checkout, pembayaran, dan tiket pickup.",
  },
] as const;

const quickActions = [
  {
    title: "Buka website utama",
    description: "Masuk ke landing page utama BerkahPreorder.",
    href: "/home",
    icon: House,
  },
  {
    title: "Jelajahi discovery",
    description: "Lihat experience discovery toko dan kategori.",
    href: "/discover",
    icon: Compass,
  },
  {
    title: "Coba toko demo",
    description: "Masuk ke demo store untuk mencoba buyer flow.",
    href: "/s/demo-ramadan",
    icon: ShoppingBag,
  },
] as const;

const supportLinks = [
  {
    label: "Bantuan akses",
    href: "/access-help",
  },
  {
    label: "FAQ",
    href: "/faq",
  },
  {
    label: "Support",
    href: "/support",
  },
] as const;

export function EntryGatewayPage({
  redirectTo,
  captcha,
}: {
  redirectTo?: string;
  captcha: CaptchaChallenge;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${MOSQUE_BACKGROUND_URL})` }}
      />
      <div className="absolute inset-0 bg-[linear-gradient(108deg,rgba(10,14,18,0.88)_0%,rgba(10,16,19,0.76)_44%,rgba(11,15,20,0.9)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_80%,rgba(223,115,37,0.22),transparent_26%),radial-gradient(circle_at_78%_14%,rgba(255,255,255,0.06),transparent_20%)]" />

      <div className="site-container relative z-10 flex min-h-screen items-center py-5 sm:py-6">
        <div className="gateway-shell w-full">
          <div className="grid min-h-[calc(100vh-2.5rem)] items-stretch lg:min-h-[44rem] lg:grid-cols-[minmax(0,1.06fr)_minmax(25rem,29rem)]">
            <section className="order-2 flex border-t border-white/10 p-6 sm:p-8 lg:order-1 lg:border-t-0 lg:border-r lg:border-white/10 lg:p-12">
              <div className="mx-auto w-full max-w-[38rem] space-y-8 lg:pt-6">
                <div className="space-y-6">
                  <BrandMark tone="light" />

                  <div className="space-y-4">
                    <Badge
                      variant="outline"
                      className="border-white/14 bg-white/8 text-white"
                    >
                      Portal masuk
                    </Badge>
                    <div className="space-y-4">
                      <h1 className="font-display max-w-[11ch] text-[2.7rem] leading-[0.94] font-semibold tracking-[-0.055em] text-balance sm:text-[3.7rem]">
                        Masuk ke BerkahPreorder dengan arah yang jelas.
                      </h1>
                      <p className="max-w-[35rem] text-base leading-8 text-white/76">
                        Satu titik masuk untuk admin dan buyer sebelum menuju
                        dashboard, website utama, discovery, atau toko demo.
                        Desainnya dibuat lebih tenang, lebih jelas, dan tidak
                        membuang fokus.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="gateway-feature-panel space-y-4 p-5 sm:p-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-[0.28em] text-white/54 uppercase">
                      Jalur akses
                    </p>
                    <h2 className="font-display text-[1.55rem] leading-tight font-semibold tracking-[-0.04em] text-white">
                      Tiga tujuan utama yang memang dipakai.
                    </h2>
                  </div>

                  <div className="grid gap-3">
                    {routeOverview.map((item, index) => (
                      <div
                        key={item.title}
                        className="rounded-[1.15rem] border border-white/10 bg-white/5 px-4 py-4"
                      >
                        <div className="flex items-center gap-3">
                          <span className="inline-flex size-8 items-center justify-center rounded-full border border-white/12 bg-white/7 font-mono text-[0.72rem] font-semibold tracking-[0.18em] text-white/72">
                            0{index + 1}
                          </span>
                          <p className="text-base font-semibold text-white">
                            {item.title}
                          </p>
                        </div>
                        <p className="mt-2 pl-11 text-sm leading-6 text-white/68">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  {supportLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="inline-flex items-center rounded-full border border-white/12 bg-white/6 px-4 py-2.5 text-sm font-semibold text-white/78 transition hover:bg-white/10 hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </section>

            <section className="order-1 flex p-5 sm:p-7 lg:order-2 lg:p-8">
              <div className="gateway-login-panel mx-auto w-full max-w-[29rem] lg:mt-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-[0.3em] text-white/56 uppercase">
                    Akses aman
                  </p>
                  <h2 className="font-display text-[2.55rem] leading-none font-semibold tracking-[-0.055em] text-white">
                    Masuk ke akun
                  </h2>
                  <p className="text-sm leading-7 text-white/68">
                    Masuk untuk membuka dashboard, atau daftar akun baru lalu
                    lanjut otomatis ke setup awal BerkahPreorder.
                  </p>
                </div>

                <div className="mt-6">
                  <LoginForm
                    redirectTo={redirectTo}
                    initialCaptcha={captcha}
                    variant="gateway"
                    supportHref="/access-help"
                  />
                </div>

                <div className="gateway-divider mt-6" />

                <div className="mt-6 grid gap-3">
                  {quickActions.map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="gateway-quick-action"
                    >
                      <span className="gateway-quick-action__icon">
                        <action.icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 space-y-1">
                        <span className="block font-semibold text-white">
                          {action.title}
                        </span>
                        <span className="block text-sm leading-6 text-white/64">
                          {action.description}
                        </span>
                      </span>
                      <ArrowRight
                        className="mt-1 ml-auto size-4 shrink-0 text-white/52"
                        aria-hidden="true"
                      />
                    </Link>
                  ))}
                </div>

                <div className="mt-6 rounded-[1.3rem] border border-white/10 bg-white/5 px-4 py-4 text-sm leading-6 text-white/60">
                  Dengan melanjutkan, Anda menggunakan portal masuk
                  BerkahPreorder untuk akses admin, website utama, discovery,
                  dan toko demo secara terarah.
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-white/58">
                  <LifeBuoy className="size-4" aria-hidden="true" />
                  <Link href="/access-help" className="hover:text-white">
                    Butuh bantuan akses?
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
