import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export const metadata: Metadata = {
  title: "Deephale",
  description: "瞑想の「質」を記録・可視化する",
  applicationName: "Deephale",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#1a3340",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ja">
      <body className={`${geist.variable} antialiased`}>
        <AuthProvider>
          <main className="mx-auto min-h-dvh max-w-lg pb-24">{children}</main>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
