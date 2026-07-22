import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Energy Axis",
  description: "AI operating system for India's energy supply chain",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
