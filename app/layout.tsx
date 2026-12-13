import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

// One existing family throughout: Onest matches the approved post-hero's plain,
// rounded sans-serif character without introducing another font download.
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
    <html lang="en" className={body.variable}>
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
