import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope, Sora } from "next/font/google";

import "@/app/globals.css";

import { AppProviders } from "@/components/providers/app-providers";
import { appConfig } from "@/lib/constants";
import { publicEnv } from "@/lib/env/client";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: appConfig.name,
    template: `%s | ${appConfig.name}`,
  },
  description: appConfig.description,
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_APP_URL),
  applicationName: appConfig.name,
  keywords: ["preorder Ramadan", "takjil", "pickup order", "UMKM", "Mayar"],
  openGraph: {
    title: appConfig.name,
    description: appConfig.description,
    siteName: appConfig.name,
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: appConfig.name,
    description: appConfig.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#0f5346",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${sora.variable} ${manrope.variable} ${ibmPlexMono.variable} bg-background text-foreground font-sans antialiased`}
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
