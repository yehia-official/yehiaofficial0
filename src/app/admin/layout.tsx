import type { ReactNode } from "react";
import { Cairo, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-arabic",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${ibmPlexArabic.variable} ${cairo.variable}`}>
      <head>
        <meta name="robots" content="noindex, nofollow, noarchive" />
        <meta name="theme-color" content="#120826" />
      </head>
      <body className="min-h-screen bg-[#F7F3FC] antialiased">
        {children}
      </body>
    </html>
  );
}
