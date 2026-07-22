import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Energy Axis — AI Operating System",
  description: "AI-first command center for India's energy supply chain decisions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
