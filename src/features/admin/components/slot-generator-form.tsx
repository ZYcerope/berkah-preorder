"use client";

import { useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slotGeneratorSchema } from "@/lib/validation/admin";

type SlotGeneratorFormValues = z.input<typeof slotGeneratorSchema>;

type SlotGeneratorFormProps = {
  storeId: string;
  defaultStartDate: string;
  defaultEndDate: string;
};

export function SlotGeneratorForm({
  storeId,
  defaultStartDate,
  defaultEndDate,
}: SlotGeneratorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const form = useForm<SlotGeneratorFormValues>({
    resolver: zodResolver(slotGeneratorSchema),
    defaultValues: {
      storeId,
      startDate: defaultStartDate,
      endDate: defaultEndDate,
      startTime: "16:00",
      endTime: "18:00",
      intervalMinutes: 15,
      capacity: 12,
    },
  });

  const handleSubmit = form.handleSubmit((values) => {
    const normalizedValues = slotGeneratorSchema.parse(values);

    startTransition(async () => {
      const response = await fetch("/api/admin/slots/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(normalizedValues),
      });
      const payload = (await response.json().catch(() => null)) as {
        message?: string;
      } | null;

      if (!response.ok) {
        toast.error(
          payload?.message || "Generator slot belum berhasil dijalankan.",
        );
        return;
      }

      toast.success(payload?.message || "Slot pickup berhasil disiapkan.");
      router.refresh();
    });
  });

  return (
    <Card className="border-border/70 bg-white/90">
      <CardHeader className="space-y-4">
        <div className="bg-primary/10 text-primary inline-flex size-12 items-center justify-center rounded-2xl">
          <CalendarClock className="size-5" aria-hidden="true" />
        </div>
        <CardTitle>Generator slot pickup</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="slot-start-date">Tanggal mulai</Label>
              <Input
                id="slot-start-date"
                type="date"
                {...form.register("startDate")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.startDate?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-end-date">Tanggal akhir</Label>
              <Input
                id="slot-end-date"
                type="date"
                {...form.register("endDate")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.endDate?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-start-time">Jam mulai</Label>
              <Input
                id="slot-start-time"
                type="time"
                {...form.register("startTime")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.startTime?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-end-time">Jam selesai</Label>
              <Input
                id="slot-end-time"
                type="time"
                {...form.register("endTime")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.endTime?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-interval">Interval (menit)</Label>
              <Input
                id="slot-interval"
                type="number"
                min={5}
                step={5}
                {...form.register("intervalMinutes")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.intervalMinutes?.message}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-capacity">Kapasitas per slot</Label>
              <Input
                id="slot-capacity"
                type="number"
                min={1}
                step={1}
                {...form.register("capacity")}
              />
              <p className="text-destructive text-sm">
                {form.formState.errors.capacity?.message}
              </p>
            </div>
          </div>

          <div className="border-border/70 bg-secondary/35 rounded-[1.25rem] border px-4 py-3 text-sm leading-6">
            Slot baru akan dibuat per interval. Jika jam yang sama sudah ada,
            kapasitasnya akan disesuaikan tanpa menurunkan jumlah reservasi yang
            sudah masuk.
          </div>

          <Button
            type="submit"
            className="w-full sm:w-fit"
            disabled={isPending}
          >
            {isPending ? (
              <LoaderCircle
                className="size-4 animate-spin"
                aria-hidden="true"
              />
            ) : null}
            Generate slot
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
