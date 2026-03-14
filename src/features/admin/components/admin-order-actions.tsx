"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ConfirmActionDialog } from "@/features/admin/components/confirm-action-dialog";
import type { OrderStatus } from "@/services/db/types";

type AdminOrderActionsProps = {
  orderId: string;
  status: OrderStatus;
};

export function AdminOrderActions({ orderId, status }: AdminOrderActionsProps) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const runStatusUpdate = async (
    nextStatus: "READY" | "PICKED_UP" | "CANCELED",
  ) => {
    setServerError(null);
    const response = await fetch(`/api/admin/orders/${orderId}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      const nextError = payload?.message || "Status order belum berubah.";
      setServerError(nextError);
      toast.error(nextError);
      throw new Error(nextError);
    }

    toast.success(payload?.message || "Status order diperbarui.");
    router.refresh();
  };

  const submitStatus = (nextStatus: "READY" | "PICKED_UP" | "CANCELED") => {
    startTransition(async () => {
      try {
        await runStatusUpdate(nextStatus);
      } catch {}
    });
  };

  const canReady = status === "PAID";
  const canPickUp = status === "PAID" || status === "READY";
  const canCancel = status !== "CANCELED" && status !== "PICKED_UP";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={() => submitStatus("READY")}
          disabled={isPending || !canReady}
        >
          {isPending ? (
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
          ) : null}
          Tandai siap diambil
        </Button>
        <Button
          type="button"
          variant="accent"
          onClick={() => submitStatus("PICKED_UP")}
          disabled={isPending || !canPickUp}
        >
          Konfirmasi sudah diambil
        </Button>
        <ConfirmActionDialog
          title="Batalkan order ini?"
          description="Reservasi slot akan dilepas dan tiket pickup tidak akan bisa dipakai lagi."
          confirmLabel="Batalkan order"
          loadingLabel="Membatalkan..."
          onConfirm={() => runStatusUpdate("CANCELED")}
          trigger={
            <Button type="button" variant="destructive" disabled={!canCancel}>
              Batalkan
            </Button>
          }
        />
      </div>

      {serverError ? (
        <div
          className="border-destructive/20 bg-destructive/5 text-destructive rounded-[1.25rem] border px-4 py-3 text-sm"
          role="alert"
        >
          {serverError}
        </div>
      ) : null}
    </div>
  );
}
