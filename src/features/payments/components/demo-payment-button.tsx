"use client";

import { useState, useTransition } from "react";
import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function DemoPaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleComplete = () => {
    setServerError(null);

    startTransition(async () => {
      const response = await fetch("/api/payments/demo/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const payload = (await response.json().catch(() => null)) as {
        message?: string;
        redirectTo?: string;
      } | null;

      if (!response.ok) {
        const nextError = payload?.message || "Pembayaran demo gagal diproses.";
        setServerError(nextError);
        toast.error(nextError);
        return;
      }

      toast.success("Pembayaran demo dikonfirmasi.");
      router.push(payload?.redirectTo || `/order/${orderId}/success`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-4">
      <Button
        size="lg"
        className="w-full"
        onClick={handleComplete}
        disabled={isPending}
      >
        {isPending ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : null}
        Simulasikan pembayaran berhasil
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
