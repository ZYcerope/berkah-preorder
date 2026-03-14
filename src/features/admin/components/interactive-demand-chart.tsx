"use client";

import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";

type DemandHeatmapCell = {
  hour: string;
  orderCount: number;
};

export function InteractiveDemandChart({
  data,
}: {
  data: DemandHeatmapCell[];
}) {
  const [activeHour, setActiveHour] = useState(data[0]?.hour ?? "");

  const activeCell = useMemo(
    () => data.find((cell) => cell.hour === activeHour) ?? data[0],
    [activeHour, data],
  );

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
        {data.map((cell) => {
          const isActive = cell.hour === activeCell?.hour;

          return (
            <button
              key={cell.hour}
              type="button"
              onMouseEnter={() => setActiveHour(cell.hour)}
              onFocus={() => setActiveHour(cell.hour)}
              onClick={() => setActiveHour(cell.hour)}
              className={`rounded-[1.35rem] border p-4 text-center transition-all ${
                isActive
                  ? "border-primary/20 bg-primary/[0.08] shadow-[0_16px_30px_rgba(11,59,51,0.08)]"
                  : "border-border/70 hover:border-primary/14 bg-white/85"
              }`}
            >
              <p className="text-muted-foreground text-xs font-semibold tracking-[0.14em] uppercase">
                {cell.hour}
              </p>
              <div
                className="mx-auto my-3 h-14 w-full rounded-xl bg-[linear-gradient(180deg,rgba(15,83,70,0.12),rgba(15,83,70,0.52))]"
                style={{
                  opacity: Math.max(0.25, cell.orderCount / 4),
                }}
              />
              <p className="text-foreground text-sm font-semibold">
                {cell.orderCount} order
              </p>
            </button>
          );
        })}
      </div>

      {activeCell ? (
        <div className="surface-muted flex flex-col gap-2 rounded-[1.35rem] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-foreground text-sm font-semibold">
              Fokus jam {activeCell.hour}
            </p>
            <p className="text-muted-foreground mt-1 text-sm leading-6">
              Gunakan data ini untuk membuka slot tambahan, menyiapkan kitchen
              queue lebih awal, atau mendorong promo happy hour.
            </p>
          </div>
          <Badge variant={activeCell.orderCount >= 3 ? "warning" : "success"}>
            {activeCell.orderCount >= 3 ? "Padat" : "Masih aman"}
          </Badge>
        </div>
      ) : null}
    </div>
  );
}
