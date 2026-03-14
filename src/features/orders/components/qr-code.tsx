"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QRCodeCard({
  value,
  size = 220,
}: {
  value: string;
  size?: number;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    QRCode.toDataURL(value, {
      margin: 1,
      width: size,
    }).then((nextDataUrl) => {
      if (!cancelled) {
        setDataUrl(nextDataUrl);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [size, value]);

  if (!dataUrl) {
    return (
      <div className="ticket-frame flex aspect-square items-center justify-center rounded-[1.75rem] p-3">
        <div className="skeleton-pulse border-border/70 text-muted-foreground flex aspect-square w-full items-center justify-center rounded-[1.4rem] border border-dashed text-sm">
          Menyiapkan QR...
        </div>
      </div>
    );
  }

  return (
    <div className="ticket-frame rounded-[1.75rem] p-3">
      <Image
        src={dataUrl}
        alt="QR ticket pickup"
        width={size}
        height={size}
        unoptimized
        className="border-border/70 aspect-square rounded-[1.45rem] border bg-white p-3"
      />
    </div>
  );
}
