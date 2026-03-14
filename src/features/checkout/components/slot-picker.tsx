"use client";

import { useMemo, useState, startTransition } from "react";
import { CheckCircle2, Clock3, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn, formatDateLabel, formatTimeLabel } from "@/lib/utils";
import type { PickupSlot } from "@/services/db/types";

type SlotPickerProps = {
  slots: PickupSlot[];
  value?: string;
  onChange: (slotId: string) => void;
  error?: string;
};

function groupSlotsByDate(slots: PickupSlot[]) {
  return slots.reduce<Record<string, PickupSlot[]>>((groups, slot) => {
    groups[slot.date] ??= [];
    groups[slot.date].push(slot);
    groups[slot.date].sort((a, b) => a.startTime.localeCompare(b.startTime));
    return groups;
  }, {});
}

function getSlotDensityLabel(remainingCapacity: number, capacity: number) {
  const ratio = capacity === 0 ? 0 : remainingCapacity / capacity;

  if (ratio <= 0.2) {
    return "Hampir penuh";
  }

  if (ratio <= 0.45) {
    return "Mulai padat";
  }

  return "Masih longgar";
}

export function SlotPicker({ slots, value, onChange, error }: SlotPickerProps) {
  const groupedSlots = useMemo(
    () =>
      groupSlotsByDate(
        [...slots].sort((a, b) =>
          `${a.date}-${a.startTime}`.localeCompare(`${b.date}-${b.startTime}`),
        ),
      ),
    [slots],
  );
  const dates = Object.keys(groupedSlots);
  const [activeDate, setActiveDate] = useState(dates[0] ?? "");
  const resolvedActiveDate = dates.includes(activeDate)
    ? activeDate
    : (dates[0] ?? "");
  const activeDateSlots = resolvedActiveDate
    ? (groupedSlots[resolvedActiveDate] ?? [])
    : [];
  const recommendedSlot = activeDateSlots.find((slot) => {
    const remainingCapacity = slot.capacity - slot.reservedCount;
    return slot.status === "OPEN" && remainingCapacity > 0;
  });
  const openCount = activeDateSlots.filter((slot) => {
    const remainingCapacity = slot.capacity - slot.reservedCount;
    return slot.status === "OPEN" && remainingCapacity > 0;
  }).length;
  const hasSlots = slots.length > 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-foreground text-xl font-semibold tracking-[-0.03em]">
            Pilih slot pickup
          </h2>
          <p className="text-muted-foreground mt-1 text-sm leading-6">
            Setiap slot punya kapasitas agar pengambilan tetap rapi saat jam
            ramai.
          </p>
        </div>
        <Badge variant="outline">
          <Clock3 className="mr-1 size-3.5" aria-hidden="true" />
          Terjadwal
        </Badge>
      </div>

      {!hasSlots ? (
        <div className="surface-muted text-muted-foreground rounded-[1.5rem] p-5 text-sm">
          Belum ada slot aktif untuk tanggal ini. Pilih hari lain.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {dates.map((date) => {
              const isActive = date === resolvedActiveDate;
              const count = groupedSlots[date]?.length ?? 0;

              return (
                <button
                  key={date}
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      setActiveDate(date);
                    })
                  }
                  className={cn(
                    "min-w-fit rounded-full border px-4 py-2.5 text-left transition-all",
                    isActive
                      ? "border-primary/22 bg-primary/[0.08] text-foreground shadow-[0_16px_30px_rgba(11,59,51,0.08)]"
                      : "border-border/75 text-muted-foreground hover:border-primary/14 hover:text-foreground bg-white/86",
                  )}
                >
                  <span className="block text-sm font-semibold">
                    {formatDateLabel(date)}
                  </span>
                  <span className="mt-1 block text-xs">{count} slot</span>
                </button>
              );
            })}
          </div>

          <div className="surface-muted flex flex-col gap-3 rounded-[1.45rem] p-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent">
                  <Sparkles className="mr-1 size-3.5" aria-hidden="true" />
                  Slot recommendation
                </Badge>
                <Badge variant="outline">{openCount} slot terbuka</Badge>
              </div>
              <p className="text-muted-foreground text-sm leading-6">
                {recommendedSlot
                  ? `Disarankan: ${formatTimeLabel(
                      recommendedSlot.startTime,
                    )} - ${formatTimeLabel(
                      recommendedSlot.endTime,
                    )} karena masih punya kapasitas paling aman di tanggal ini.`
                  : "Semua slot pada tanggal ini penuh atau tidak tersedia."}
              </p>
            </div>
          </div>

          <section className="space-y-3" aria-label={resolvedActiveDate}>
            <div className="flex items-center gap-3">
              <h3 className="font-display text-foreground text-lg font-semibold tracking-[-0.02em]">
                {formatDateLabel(resolvedActiveDate)}
              </h3>
              <div className="premium-divider flex-1" />
              <Badge variant="secondary">{activeDateSlots.length} slot</Badge>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {activeDateSlots.map((slot) => {
                const remainingCapacity = Math.max(
                  0,
                  slot.capacity - slot.reservedCount,
                );
                const isDisabled =
                  slot.status !== "OPEN" || remainingCapacity <= 0;
                const isSelected = value === slot.id;
                const densityLabel = getSlotDensityLabel(
                  remainingCapacity,
                  slot.capacity,
                );
                const utilizationPercent =
                  slot.capacity > 0
                    ? Math.round((slot.reservedCount / slot.capacity) * 100)
                    : 0;
                const isRecommended = recommendedSlot?.id === slot.id;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={isDisabled}
                    aria-pressed={isSelected}
                    onClick={() => onChange(slot.id)}
                    className={cn(
                      "focus-visible:ring-ring relative rounded-[1.5rem] border p-4 text-left transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none",
                      isSelected
                        ? "border-primary/30 bg-primary/[0.08] shadow-[0_18px_36px_rgba(11,59,51,0.08)]"
                        : "border-border/75 hover:border-primary/15 bg-white/85 hover:bg-white",
                      isDisabled &&
                        "border-border/60 bg-secondary/35 text-muted-foreground hover:border-border/60 hover:bg-secondary/35 cursor-not-allowed shadow-none",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-foreground text-lg font-semibold tracking-[-0.02em]">
                            {formatTimeLabel(slot.startTime)} -{" "}
                            {formatTimeLabel(slot.endTime)}
                          </p>
                          {isRecommended && !isDisabled ? (
                            <Badge variant="accent">Direkomendasikan</Badge>
                          ) : null}
                        </div>
                        <p className="text-muted-foreground text-sm leading-6">
                          {isDisabled
                            ? "Slot ini sudah penuh. Pilih jam lain."
                            : `Sisa kapasitas ${remainingCapacity} dari ${slot.capacity} porsi pickup.`}
                        </p>
                      </div>

                      {isSelected ? (
                        <span className="bg-primary text-primary-foreground inline-flex size-10 items-center justify-center rounded-2xl">
                          <CheckCircle2 className="size-4" aria-hidden="true" />
                        </span>
                      ) : (
                        <Badge
                          variant={isDisabled ? "secondary" : "success"}
                          className="shrink-0"
                        >
                          {isDisabled ? "Penuh" : densityLabel}
                        </Badge>
                      )}
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="text-muted-foreground">
                          Tekanan slot
                        </span>
                        <span className="text-foreground font-semibold">
                          {utilizationPercent}%
                        </span>
                      </div>
                      <div className="bg-primary/10 h-2.5 overflow-hidden rounded-full">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            utilizationPercent >= 80
                              ? "bg-warning"
                              : utilizationPercent >= 55
                                ? "bg-accent"
                                : "bg-primary",
                          )}
                          style={{ width: `${utilizationPercent}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {error ? (
        <p className="text-destructive text-sm font-medium" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
