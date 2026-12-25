import type { Metadata, Viewport } from "next";
import {
  Anek_Devanagari,
  Anek_Bangla,
  Anek_Gujarati,
  Anek_Gurmukhi,
  Anek_Kannada,
  Anek_Malayalam,
  Anek_Odia,
  Anek_Tamil,
  Anek_Telugu,
  Noto_Naskh_Arabic,
  Noto_Sans_Ol_Chiki,
  Noto_Sans_Meetei_Mayek,
} from "next/font/google";
import "./globals.css";

const anek = Anek_Devanagari({ subsets: ["latin", "devanagari"], variable: "--font-anek" });

// One font for each other script. The browser downloads one only when its letters are on the page.
const bn = Anek_Bangla({ subsets: ["bengali"], variable: "--font-bn", preload: false });
const gu = Anek_Gujarati({ subsets: ["gujarati"], variable: "--font-gu", preload: false });
const pa = Anek_Gurmukhi({ subsets: ["gurmukhi"], variable: "--font-pa", preload: false });
const kn = Anek_Kannada({ subsets: ["kannada"], variable: "--font-kn", preload: false });
const ml = Anek_Malayalam({ subsets: ["malayalam"], variable: "--font-ml", preload: false });
const or = Anek_Odia({ subsets: ["oriya"], variable: "--font-or", preload: false });
const ta = Anek_Tamil({ subsets: ["tamil"], variable: "--font-ta", preload: false });
const te = Anek_Telugu({ subsets: ["telugu"], variable: "--font-te", preload: false });
const ar = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-ar", preload: false });
const sat = Noto_Sans_Ol_Chiki({ subsets: ["ol-chiki"], variable: "--font-sat", preload: false });
const mni = Noto_Sans_Meetei_Mayek({ subsets: ["meetei-mayek"], variable: "--font-mni", preload: false });
const scripts = [bn, gu, pa, kn, ml, or, ta, te, ar, sat, mni].map((font) => font.variable).join(" ");

export const metadata: Metadata = {
  title: "Scam Call Practice",
  description: "Practise a suspicious call safely, before a real scammer rings.",
};
export const viewport: Viewport = { themeColor: "#0c363d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${scripts}`}>
      <body>{children}</body>
    </html>
  );
}
