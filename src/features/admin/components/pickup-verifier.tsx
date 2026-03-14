"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  LoaderCircle,
  QrCode,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { QRScanner } from "@/features/admin/components/qr-scanner";
import {
  adminStatusLabels,
  pickupVerificationSchema,
  type PickupVerificationInput,
} from "@/lib/validation/admin";
import { formatSlotLabel } from "@/lib/utils";
import type {
  OrderAggregate,
  VerifyPickupResult,
} from "@/services/db/contracts";

type PickupVerifierProps = {
  suggestedOrders: OrderAggregate[];
};

export function PickupVerifier({ suggestedOrders }: PickupVerifierProps) {
  const router = useRouter();
  const [result, setResult] = useState<VerifyPickupResult | null>(null);
  const [resultMessage, setResultMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const form = useForm<PickupVerificationInput>({
    resolver: zodResolver(pickupVerificationSchema),
    defaultValues: {
      code: "",
      qrPayload: "",
    },
  });

  const verifyPickup = async (payload: PickupVerificationInput) => {
    setServerError(null);

    const response = await fetch("/api/admin/pickup/verify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => null)) as {
      message?: string;
      result?: VerifyPickupResult;
    } | null;

    if (!response.ok) {
      const nextError = body?.message || "Pickup belum bisa diverifikasi.";
      setServerError(nextError);
      toast.error(nextError);
      return;
    }

    setResult(body?.result ?? null);
    setResultMessage(body?.message || "Pickup berhasil diverifikasi.");
    toast.success(body?.message || "Pickup berhasil diverifikasi.");
    router.refresh();
  };

  const handleManualSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      await verifyPickup({
        code: values.code,
        qrPayload: values.qrPayload,
      });
    });
  });

  const handleDetected = (value: string) => {
    form.setValue("qrPayload", value);
    form.setValue(
      "code",
      value.startsWith("bp:ticket:") ? value.slice("bp:ticket:".length) : "",
    );

    startTransition(async () => {
      await verifyPickup({
        qrPayload: value,
      });
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
      <div className="space-y-6">
        <Card variant="primary" className="overflow-hidden">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-white/15 bg-white/10 text-white"
            >
              Pickup scanner
            </Badge>
            <CardTitle className="text-3xl text-white">
              Scan QR lebih dulu, lalu gunakan kode manual jika diperlukan.
            </CardTitle>
            <CardDescription className="text-primary-foreground/80">
              Halaman ini dibuat untuk ritme antrean cepat saat jam pickup
              padat.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
              QR scan meminimalkan salah input saat volume pickup tinggi.
            </div>
            <div className="text-primary-foreground/80 rounded-[1.35rem] border border-white/10 bg-white/10 p-4 text-sm">
              Kode manual tetap tersedia saat kamera perangkat tidak ideal.
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Scanner QR pickup</CardTitle>
          </CardHeader>
          <CardContent>
            <QRScanner onDetected={handleDetected} />
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Fallback kode manual</CardTitle>
            <CardDescription>
              Gunakan saat QR sulit dipindai atau buyer hanya membawa kode
              pickup.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleManualSubmit}>
              <div className="space-y-2">
                <Label htmlFor="pickup-code">Kode pickup</Label>
                <Input
                  id="pickup-code"
                  placeholder="BP-24002"
                  {...form.register("code")}
                />
                <p className="text-destructive text-sm">
                  {form.formState.errors.code?.message}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="pickup-qr">Payload QR (opsional)</Label>
                <Input
                  id="pickup-qr"
                  placeholder="bp:ticket:BP-24002"
                  {...form.register("qrPayload")}
                />
              </div>

              {serverError ? (
                <div
                  className="border-destructive/20 bg-destructive/6 text-destructive rounded-[1.35rem] border px-4 py-3 text-sm"
                  role="alert"
                >
                  {serverError}
                </div>
              ) : null}

              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <LoaderCircle
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : null}
                Verifikasi pickup
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card variant="primary" className="overflow-hidden">
          <CardHeader>
            <CardTitle className="text-white">Hasil verifikasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {result ? (
              <>
                <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-white/12">
                  <CheckCircle2 className="size-5" aria-hidden="true" />
                </div>
                <div className="space-y-2">
                  <p className="font-display text-2xl font-semibold tracking-[-0.03em] text-white">
                    {resultMessage || "Pickup berhasil diverifikasi."}
                  </p>
                  <p className="text-primary-foreground/80 text-sm">
                    Dicocokkan via{" "}
                    {result.matchedBy === "code" ? "kode manual" : "scanner QR"}
                    .
                  </p>
                </div>

                <div className="ticket-frame rounded-[1.6rem] border border-white/10 bg-white/10 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-lg font-semibold text-white">
                      {result.order.customerName}
                    </p>
                    <Badge className="border-white/10 bg-white/12 text-white">
                      {adminStatusLabels[result.order.status]}
                    </Badge>
                  </div>
                  <p className="mt-3 font-mono text-xl font-semibold tracking-[0.16em] text-white">
                    {result.order.ticket?.code}
                  </p>
                  {result.order.slot ? (
                    <p className="text-primary-foreground/80 mt-3 text-sm">
                      {formatSlotLabel(
                        result.order.slot.date,
                        result.order.slot.startTime,
                        result.order.slot.endTime,
                      )}
                    </p>
                  ) : null}
                  <Button asChild variant="secondary" className="mt-4">
                    <Link href={`/admin/orders/${result.order.id}`}>
                      Buka detail order
                    </Link>
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-primary-foreground/85 rounded-[1.5rem] border border-white/10 bg-white/10 p-5 text-sm leading-7">
                Belum ada tiket yang diverifikasi pada sesi ini. Scan QR buyer
                atau masukkan kode pickup untuk mulai.
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="space-y-2">
            <CardTitle>Tiket aktif</CardTitle>
            <CardDescription>
              Daftar buyer yang paling dekat dengan proses pickup.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {suggestedOrders.length ? (
              suggestedOrders.map((order) => (
                <div
                  key={order.id}
                  className="surface-muted flex items-center justify-between gap-4 rounded-[1.35rem] p-4"
                >
                  <div className="space-y-1">
                    <p className="text-foreground font-medium">
                      {order.customerName}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {order.ticket?.code}
                    </p>
                    {order.slot ? (
                      <p className="text-muted-foreground text-xs">
                        {formatSlotLabel(
                          order.slot.date,
                          order.slot.startTime,
                          order.slot.endTime,
                        )}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <Ticket
                      className="text-primary size-4"
                      aria-hidden="true"
                    />
                    <Badge
                      className={
                        order.status === "READY"
                          ? "border-accent/20 bg-accent/16 text-accent-foreground"
                          : "border-primary/12 bg-primary/10 text-primary"
                      }
                    >
                      {adminStatusLabels[order.status]}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="surface-muted text-muted-foreground rounded-[1.35rem] p-4 text-sm">
                Belum ada tiket aktif yang menunggu pickup.
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="muted">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-start gap-3">
              <ShieldCheck className="text-primary mt-0.5 size-4 shrink-0" />
              <p className="text-muted-foreground text-sm leading-6">
                Pastikan buyer menunjukkan QR atau kode yang cocok sebelum
                pickup ditandai selesai.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <QrCode className="text-primary mt-0.5 size-4 shrink-0" />
              <p className="text-muted-foreground text-sm leading-6">
                Sistem akan menolak tiket yang tidak valid, sudah dipakai, atau
                belum memenuhi status yang dibutuhkan.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
