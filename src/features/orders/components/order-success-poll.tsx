"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function OrderSuccessPoll({ orderId }: { orderId: string }) {
  const router = useRouter();

  useEffect(() => {
    const delays = [2_000, 5_000, 10_000];
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let cancelled = false;

    const poll = async (attempt = 0) => {
      const response = await fetch(`/api/orders/${orderId}`, {
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as {
        status?: string;
      } | null;

      if (
        payload?.status &&
        ["PAID", "READY", "PICKED_UP", "CANCELED"].includes(payload.status)
      ) {
        router.refresh();
        return;
      }

      if (!cancelled) {
        timeoutId = setTimeout(
          () => void poll(Math.min(attempt + 1, delays.length - 1)),
          delays[Math.min(attempt, delays.length - 1)],
        );
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [orderId, router]);

  return null;
}
