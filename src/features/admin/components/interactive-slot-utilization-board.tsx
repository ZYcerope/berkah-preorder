"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";

type SlotUtilizationInsight = {
  id: string;
  label: string;
  utilizationPercent: number;
  reservedCount: number;
  capacity: number;
  status: string;
};

export function InteractiveSlotUtilizationBoard({
  data,
}: {
  data: SlotUtilizationInsight[];
}) {
  const [activeSlotId, setActiveSlotId] = useState(data[0]?.id ?? "");

  const activeSlot = useMemo(
    () => data.find((slot) => slot.id === activeSlotId) ?? data[0],
    [activeSlotId, data],
  );

  return (
    <div className="grid gap-3">
      {data.map((slot) => {
        const isActive = slot.id === activeSlot?.id;

        return (
          <button
            key={slot.id}
            type="button"
            onMouseEnter={() => setActiveSlotId(slot.id)}
            onFocus={() => setActiveSlotId(slot.id)}
            onClick={() => setActiveSlotId(slot.id)}
            className={`rounded-[1.35rem] p-4 text-left transition-all ${
              isActive
                ? "border-primary/20 bg-primary/[0.08] shadow-[0_16px_30px_rgba(11,59,51,0.08)]"
                : "surface-muted hover:border-primary/14"
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <p className="text-foreground font-semibold">{slot.label}</p>
                <p className="text-muted-foreground text-sm">
                  {slot.reservedCount}/{slot.capacity} reservasi
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-primary/10 h-2.5 w-28 overflow-hidden rounded-full">
                  <div
                    className="bg-primary h-full rounded-full"
                    style={{ width: `${slot.utilizationPercent}%` }}
                  />
                </div>
                <Badge
                  variant={
                    slot.utilizationPercent >= 80 ? "warning" : "success"
                  }
                >
                  {slot.utilizationPercent}%
                </Badge>
              </div>
            </div>
          </button>
        );
      })}

      {activeSlot ? (
        <div className="surface-card rounded-[1.35rem] p-4">
          <p className="text-foreground text-sm font-semibold">
            Insight untuk slot terpilih
          </p>
          <p className="text-muted-foreground mt-2 text-sm leading-7">
            {activeSlot.utilizationPercent >= 80
              ? "Slot ini mendekati penuh. Seller sebaiknya mengaktifkan Rush Mode, menambah fokus packaging, atau menutup promo agar pickup tetap terkendali."
              : "Slot ini masih memiliki ruang yang cukup. Cocok untuk diarahkan ke buyer sebagai pilihan pickup yang lebih longgar."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
