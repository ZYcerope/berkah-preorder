import { CheckCircle2, CircleDashed } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/services/db/types";

const timelineOrder: OrderStatus[] = ["UNPAID", "PAID", "READY", "PICKED_UP"];

const statusLabels: Record<OrderStatus, string> = {
  UNPAID: "Menunggu pembayaran",
  PAID: "Pembayaran terverifikasi",
  READY: "Pesanan siap diambil",
  PICKED_UP: "Sudah diambil",
  CANCELED: "Dibatalkan",
};

const statusDescriptions: Record<OrderStatus, string> = {
  UNPAID: "Order sudah dibuat dan menunggu pembayaran buyer.",
  PAID: "Pembayaran valid dan tiket pickup sudah terbit.",
  READY: "Seller sudah menyiapkan pesanan untuk pickup.",
  PICKED_UP: "Order sudah diverifikasi dan diambil buyer.",
  CANCELED: "Order dibatalkan dan keluar dari alur pickup.",
};

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const activeIndex = timelineOrder.indexOf(
    status === "CANCELED" ? "UNPAID" : status,
  );
  const completedCount = status === "CANCELED" ? 0 : activeIndex + 1;
  const progressPercent = Math.max(
    0,
    Math.round((completedCount / timelineOrder.length) * 100),
  );
  const nextStep =
    status === "CANCELED" ? null : timelineOrder[Math.min(activeIndex + 1, 3)];

  return (
    <div className="grid gap-4">
      <div className="surface-muted rounded-[1.45rem] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-foreground text-sm font-semibold">
              Progress order
            </p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              {status === "CANCELED"
                ? "Order ini keluar dari alur pickup dan tidak akan melanjutkan progres."
                : nextStep
                  ? `Tahap berikutnya: ${statusLabels[nextStep]}.`
                  : "Semua tahap pickup sudah selesai."}
            </p>
          </div>
          <Badge variant={status === "CANCELED" ? "error" : "accent"}>
            {status === "CANCELED" ? "Flow berhenti" : `${progressPercent}%`}
          </Badge>
        </div>
        <div className="bg-primary/10 mt-4 h-2.5 overflow-hidden rounded-full">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              status === "CANCELED" ? "bg-destructive" : "bg-primary",
            )}
            style={{
              width: `${status === "CANCELED" ? 100 : progressPercent}%`,
            }}
          />
        </div>
      </div>

      {timelineOrder.map((step, index) => {
        const isCompleted = index <= activeIndex && status !== "CANCELED";
        const isCurrent = step === status;
        const isUpcoming = index > activeIndex && status !== "CANCELED";

        return (
          <div key={step} className="relative pl-14">
            {index < timelineOrder.length - 1 ? (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-10 left-[1.18rem] h-[calc(100%+0.75rem)] w-px",
                  isCompleted ? "bg-primary/25" : "bg-border",
                )}
              />
            ) : null}
            <span
              className={cn(
                "absolute left-0 inline-flex size-10 items-center justify-center rounded-full border shadow-sm",
                isCompleted
                  ? "border-primary/20 bg-primary/12 text-primary"
                  : "border-border bg-background text-muted-foreground",
                isCurrent && "timeline-node-active",
              )}
            >
              {isCompleted ? (
                <CheckCircle2 className="size-4" aria-hidden="true" />
              ) : (
                <CircleDashed className="size-4" aria-hidden="true" />
              )}
            </span>

            <div
              className={cn(
                "rounded-[1.35rem] border p-4",
                isCurrent
                  ? "border-primary/18 bg-primary/[0.07]"
                  : isUpcoming
                    ? "border-border/70 bg-secondary/35"
                    : "border-border/75 bg-white/85",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-foreground font-semibold">
                  {statusLabels[step]}
                </p>
                {isCurrent ? (
                  <Badge variant="accent">Status aktif</Badge>
                ) : isCompleted ? (
                  <Badge variant="success">Selesai</Badge>
                ) : (
                  <Badge variant="outline">Berikutnya</Badge>
                )}
              </div>
              <p className="text-muted-foreground mt-2 text-sm leading-6">
                {isCurrent
                  ? statusDescriptions[step]
                  : isCompleted
                    ? "Tahap ini sudah berhasil dilalui."
                    : "Menunggu transisi berikutnya."}
              </p>
            </div>
          </div>
        );
      })}

      {status === "CANCELED" ? (
        <div className="border-destructive/20 bg-destructive/6 text-destructive rounded-[1.35rem] border px-4 py-3 text-sm">
          Order dibatalkan dan tidak lagi masuk ke alur pickup.
        </div>
      ) : null}
    </div>
  );
}
