import { Toaster } from "@/components/ui/sonner";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Сибирский корпус",
  description:
    "Two things are infinite: the universe and human stupidity;and I'm not sure about the universe.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <header className="sticky top-0 z-50 border-b bg-background/40 backdrop-blur px-4">
          <div className="container mx-auto max-w-5xl flex items-center px-8">
            <div className="flex items-center justify-center py-4 pr-8">
              <h1 className="text-3xl font-bold">Сибирский корпус</h1>
            </div>
            <div className="flex gap-2">
              <Link
                href="/"
                className="flex items-center gap-1 pt-1 hover:underline decoration-1"
              >
                <p className="text-lg uppercase text-zinc-600">главная</p>
              </Link>
              <Link
                href="/text"
                className="flex items-center gap-1 pt-1 hover:underline decoration-1"
              >
                <p className="text-lg uppercase text-zinc-600">текст</p>
              </Link>
            </div>
          </div>
        </header>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
