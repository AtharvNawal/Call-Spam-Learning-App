import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scam Call Practice",
  description:
    "An AI caller rings you and you practise saying no to a scammer.",
};

export const viewport: Viewport = { themeColor: "#0c363d" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-teal font-sans text-white">{children}</body>
    </html>
  );
}
