"use client";

import { useEffect } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type DiscoverErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DiscoverError({ error, reset }: DiscoverErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="site-container py-8 md:py-10">
      <Card className="overflow-hidden">
        <CardHeader className="space-y-3">
          <CardTitle>Discovery sedang bermasalah</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground text-sm leading-7">
            Daftar toko belum bisa dimuat saat ini. Coba muat ulang halaman,
            atau kembali ke website utama sementara waktu.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={() => reset()}>
              Coba lagi
            </Button>
            <Button asChild variant="outline">
              <Link href="/home">Kembali ke website utama</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
