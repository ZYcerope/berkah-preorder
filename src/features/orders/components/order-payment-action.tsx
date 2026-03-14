"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function OrderPaymentAction({
  orderId,
  disabled,
}: {
  orderId: string;
  disabled?: boolean;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handlePayment = () => {
    setServerError(null);

    startTransition(async () => {
      const response = await fetch("/api/payments/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        redirectTo?: string;
        paymentUrl?: string;
      } | null;

      if (!response.ok) {
        const nextError = payload?.message || "Pembayaran belum bisa dibuat.";
        setServerError(nextError);
        toast.error(nextError);
        return;
      }

      const target = payload?.redirectTo || payload?.paymentUrl;

      if (!target) {
        toast.error("URL pembayaran tidak tersedia.");
        return;
      }

      window.location.assign(target);
    });
  };

  return (
    <div className="space-y-4">
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={disabled || isPending}
        onClick={handlePayment}
      >
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <Wallet className="size-4" aria-hidden="true" />
        )}
        Bayar sekarang
      </Button>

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
