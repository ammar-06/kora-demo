import type { Metadata, Viewport } from "next";
import { Inter_Tight, Montserrat, Onest } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// Montserrat sets the headings, as in the partner design. Inter Tight is only used in the
// movement section further down, so it is not preloaded.
const head = Montserrat({ subsets: ["latin"], variable: "--font-head", display: "swap" });
const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display", display: "swap", preload: false });
const body = Onest({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "Kora.X | Feel breath, spine and core move as one",
  description:
    "Kora.X is a patent-pending movement tool and method that lets you feel breath, spine and core working together, at every stage of life.",
  robots: { index: false, follow: false },
  icons: { icon: "/brand/icon-64.png", apple: "/brand/apple-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${head.variable} ${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
