"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, Scan } from "lucide-react";

import { Button } from "@/components/ui/button";

type BarcodeDetectorResult = {
  rawValue?: string;
};

type BarcodeDetectorLike = {
  detect: (
    source: HTMLVideoElement | ImageBitmapSource,
  ) => Promise<BarcodeDetectorResult[]>;
};

type BarcodeDetectorConstructor = new (options?: {
  formats?: string[];
}) => BarcodeDetectorLike;

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

export function QRScanner({
  onDetected,
}: {
  onDetected: (value: string) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const detectorRef = useRef<BarcodeDetectorLike | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = () => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsActive(false);
  };

  const scanFrame = async () => {
    if (!videoRef.current || !detectorRef.current || !streamRef.current) {
      return;
    }

    try {
      const results = await detectorRef.current.detect(videoRef.current);
      const value = results[0]?.rawValue?.trim();

      if (value) {
        onDetected(value);
        stopCamera();
        return;
      }
    } catch {
      setError(
        "Kamera aktif, tetapi QR belum bisa dibaca. Dekatkan kamera atau gunakan kode manual.",
      );
    }

    frameRef.current = requestAnimationFrame(() => {
      void scanFrame();
    });
  };

  const startCamera = async () => {
    if (
      typeof window === "undefined" ||
      !window.BarcodeDetector ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setError(
        "Browser ini belum mendukung scanner kamera. Gunakan input kode manual di bawah.",
      );
      return;
    }

    try {
      stopCamera();
      setError(null);
      detectorRef.current = new window.BarcodeDetector({
        formats: ["qr_code"],
      });
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = stream;
      setIsActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      await scanFrame();
    } catch {
      stopCamera();
      setError(
        "Izin kamera belum tersedia. Izinkan akses kamera atau gunakan kode pickup manual.",
      );
    }
  };

  useEffect(() => {
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <div className="space-y-4">
      <div className="border-border/70 bg-secondary/25 overflow-hidden rounded-[1.5rem] border">
        <div className="relative aspect-[4/3] bg-black/90">
          <video
            ref={videoRef}
            className="h-full w-full object-cover"
            muted
            playsInline
            aria-label="Scanner QR pickup"
          />
          <div className="pointer-events-none absolute inset-0 border-[10px] border-white/5">
            <div className="absolute inset-6 rounded-[1.5rem] border border-dashed border-white/50" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          onClick={() => void startCamera()}
          disabled={isActive}
        >
          <Camera className="size-4" aria-hidden="true" />
          Aktifkan kamera
        </Button>
        <Button type="button" variant="outline" onClick={stopCamera}>
          <CameraOff className="size-4" aria-hidden="true" />
          Matikan kamera
        </Button>
      </div>

      <div className="text-muted-foreground flex items-start gap-3 rounded-[1.25rem] bg-white/80 px-4 py-3 text-sm leading-6">
        <Scan className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          Scanner kamera membantu saat antrean padat. Jika perangkat buyer atau
          kasir tidak mendukung kamera, masukkan kode pickup manual.
        </p>
      </div>

      {error ? (
        <div
          className="border-destructive/20 bg-destructive/5 text-destructive rounded-[1.25rem] border px-4 py-3 text-sm"
          role="alert"
        >
          {error}
        </div>
      ) : null}
    </div>
  );
}
