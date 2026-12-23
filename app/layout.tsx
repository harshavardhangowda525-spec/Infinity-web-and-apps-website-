import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ThumbBar } from "@/components/ThumbBar";
import { siteUrl } from "@/content/site";
import { bootScript } from "@/lib/tier";
import "./globals.css";

const unbounded = localFont({
  src: "./fonts/unbounded.woff2",
  variable: "--font-unbounded",
  weight: "500 700",
  display: "swap",
  adjustFontFallback: "Arial",
});
const hanken = localFont({
  src: "./fonts/hanken-grotesk.woff2",
  variable: "--font-hanken",
  weight: "400 700",
  display: "swap",
  adjustFontFallback: false,
});
// Hanken Grotesk has no rupee sign. This file holds that one character, from Albert Sans.
const rupee = localFont({
  src: "./fonts/rupee.woff2",
  variable: "--font-rupee",
  weight: "400 700",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Infinity Web and Apps: websites and apps for Bengaluru businesses",
    template: "%s | Infinity Web and Apps",
  },
  description:
    "We design and build websites, apps and dashboards for businesses in Bengaluru and beyond. Business websites start at ₹10,000.",
};

export const viewport: Viewport = { themeColor: "#06070f", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${unbounded.variable} ${hanken.variable} ${rupee.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a href="#main" className="button fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <ThumbBar />
        <SmoothScroll />
      </body>
    </html>
  );
}
