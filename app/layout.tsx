import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers } from "next/headers";
import { launched, madeOnce, siteUrl } from "@/content/site";
import { arrivalScript } from "@/lib/arrival";
import { publicContent } from "@/lib/server/content";
import { homeTitle, sharing } from "@/lib/seo";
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

export async function generateMetadata(): Promise<Metadata> {
  const { websitePrice } = await publicContent();
  const description = `Website design, mobile apps, web apps and AI automations for small businesses in Bangalore (Bengaluru) and beyond. Business websites start at ${websitePrice}.`;
  return {
    metadataBase: new URL(siteUrl),
    title: { default: homeTitle, template: "%s | Infinity Web and Apps" },
    description,
    ...sharing({ title: homeTitle, description, picture: "home" }),
    ...(!launched && { robots: { index: false, follow: false } }),
  };
}

export const viewport: Viewport = { themeColor: "#06070f", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Asking for the nonce also makes every page render per request, as the script policy needs.
  // Pages made once carry a list of their scripts instead: see scripts/cf-pages.ts.
  const nonce = madeOnce ? undefined : ((await headers()).get("x-nonce") ?? undefined);
  return (
    <html lang="en-IN" className={`${unbounded.variable} ${hanken.variable} ${rupee.variable}`} suppressHydrationWarning>
      <head>
        <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: `${bootScript};${arrivalScript}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
