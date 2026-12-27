import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { LanguageProvider } from "@/lib/LanguageContext";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RunFlow — Find your flow. Run by feel.",
  description:
    "Personalized running training plans driven by Readiness and RPE — no smartwatch or heart-rate monitor required.",
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${inter.variable} dark`}>
      <body className="min-h-screen bg-[#09090B] text-[#F4F4F5] antialiased selection:bg-[#10B981]/30 selection:text-[#34D399]">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
