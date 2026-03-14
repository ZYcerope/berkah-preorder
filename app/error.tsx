"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="bg-background text-foreground">
        <main className="flex min-h-screen items-center justify-center px-6 py-16">
          <div className="surface-card mx-auto max-w-lg space-y-6 p-8 text-center">
            <div className="bg-destructive/10 text-destructive mx-auto flex size-14 items-center justify-center rounded-full">
              <AlertTriangle className="size-6" aria-hidden="true" />
            </div>
            <div className="space-y-3">
              <p className="text-muted-foreground text-sm font-medium tracking-[0.24em] uppercase">
                Ada kendala
              </p>
              <h1 className="text-2xl font-semibold tracking-tight">
                Halaman tidak bisa dimuat dengan semestinya.
              </h1>
              <p className="text-muted-foreground text-sm leading-7">
                {error.message ||
                  "Silakan coba beberapa saat lagi atau ulangi proses dari awal."}
              </p>
            </div>
            <Button onClick={reset} className="mx-auto">
              <RotateCcw className="mr-2 size-4" aria-hidden="true" />
              Muat ulang halaman
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
