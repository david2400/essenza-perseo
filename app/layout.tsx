/** @format */

import type { Metadata, Viewport } from "next";
import { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { getLocale } from "next-intl/server";
// import "@repo/ui/styles.css";
import "./style/globals.css";
import { WebVitals } from "@/components/estado-ruta/web-vitals";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Essenza Perseo",
    template: "%s | Essenza Perseo",
  },
  description: "PERSEO: nómina y hoja de vida del empleado.",
  applicationName: "Essenza Perseo",
  icons: { icon: "/favicon.ico" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#16181d" },
  ],
};

type Props = {
  children: ReactNode;
};

// Since we have a `not-found.tsx` page on the root, a layout file
// is required, even if it's just passing children through.
export default async function RootLayout({ children }: Props) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable}`}>
      <body suppressHydrationWarning>
        <WebVitals />
        {children}
      </body>
    </html>
  );
}
