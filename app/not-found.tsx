import Link from "next/link";
import { Compass, House } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16">
      <div className="surface-card max-w-lg space-y-6 p-8 text-center">
        <div className="bg-primary/10 text-primary mx-auto flex size-14 items-center justify-center rounded-full">
          <Compass className="size-6" aria-hidden="true" />
        </div>
        <div className="space-y-3">
          <p className="text-muted-foreground text-sm font-medium tracking-[0.24em] uppercase">
            404
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Halaman yang dicari tidak ditemukan.
          </h1>
          <p className="text-muted-foreground text-sm leading-7">
            Cek kembali tautannya atau kembali ke halaman utama BerkahPreorder.
          </p>
        </div>
        <Button asChild>
          <Link href="/">
            <House className="mr-2 size-4" aria-hidden="true" />
            Kembali ke beranda
          </Link>
        </Button>
      </div>
    </main>
  );
}
