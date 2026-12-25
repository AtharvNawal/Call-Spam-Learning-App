import type { Metadata, Viewport } from "next";
import { Anek_Devanagari } from "next/font/google";
import "./globals.css";

const anek = Anek_Devanagari({ subsets: ["latin", "devanagari"], variable: "--font-anek" });

export const metadata: Metadata = {
  title: "Scam Call Practice",
  description: "Practise a suspicious call safely, before a real scammer rings.",
};
export const viewport: Viewport = { themeColor: "#0c363d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={anek.variable}>
      <body>{children}</body>
    </html>
  );
}
