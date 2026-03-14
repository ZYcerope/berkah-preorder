import { QrCode, ShieldCheck, Sparkles, Ticket } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { previewStats } from "@/lib/constants";

const buyerJourney = [
  {
    icon: Ticket,
    title: "Order dibuat",
    copy: "Slot langsung terkunci agar pickup tetap teratur.",
  },
  {
    icon: ShieldCheck,
    title: "Pembayaran valid",
    copy: "Status diperbarui otomatis tanpa cek manual yang rumit.",
  },
  {
    icon: Sparkles,
    title: "Pickup cepat",
    copy: "Petugas cukup scan QR atau pakai kode manual cadangan.",
  },
] as const;

const buyerHighlights = [
  "Buyer langsung melihat slot yang benar-benar tersedia.",
  "Checkout menegaskan total, catatan, dan waktu pickup.",
  "QR dan kode manual tetap mudah dibuka lagi saat hari pengambilan.",
] as const;

export function HeroExperienceStage() {
  return (
    <div className="hero-shell ornament-grid p-5 sm:p-6 xl:p-7">
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {previewStats.map((item) => (
            <div key={item.label} className="metric-card h-full p-4 xl:p-5">
              <p className="eyebrow">{item.label}</p>
              <p className="font-display mt-3 text-[2.2rem] font-semibold tracking-[-0.05em] tabular-nums">
                {item.value}
              </p>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {item.hint}
              </p>
            </div>
          ))}
        </div>

        <section className="architectural-frame surface-primary p-5 xl:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-white/14 bg-white/10 text-white"
            >
              Buyer journey
            </Badge>
            <Badge
              variant="outline"
              className="border-white/14 bg-white/10 text-white"
            >
              QR pickup aktif
            </Badge>
          </div>

          <div className="mt-5 rounded-[1.45rem] border border-white/10 bg-white/10 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="max-w-[20rem]">
                <p className="text-sm font-semibold text-white/82">
                  Tahap pickup
                </p>
                <p className="mt-2 text-[1.95rem] leading-tight font-semibold text-white">
                  Tiket QR siap dipindai
                </p>
                <p className="mt-3 text-sm leading-6 text-white/76">
                  Order yang sudah terbayar langsung masuk ke tiket aktif,
                  sehingga staf tinggal memvalidasi tanpa rekap manual yang
                  berulang.
                </p>
              </div>
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/12">
                <QrCode className="size-5 text-white" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 grid gap-3">
              {buyerJourney.map((item, index) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-[1.05rem] border border-white/10 bg-white/8 px-4 py-3"
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/12">
                    <item.icon
                      className="size-4 text-white"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-white/12 bg-white/8 px-2 py-0.5 font-mono text-[0.65rem] font-semibold tracking-[0.2em] text-white/72">
                        0{index + 1}
                      </span>
                      <p className="text-sm font-semibold text-white">
                        {item.title}
                      </p>
                    </div>
                    <p className="text-sm leading-6 text-white/76">
                      {item.copy}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {buyerHighlights.map((item) => (
              <div
                key={item}
                className="rounded-[1.1rem] border border-white/10 bg-white/8 px-4 py-3 text-sm leading-6 text-white/78"
              >
                {item}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
