import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FIS Galaxy Roadmap Prototype v0.5",
  description: "Interactive roadmap prototype with capability knowledge base",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
