import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "STORLYTIC Cloud — Deploy More. Store More.", template: "%s · STORLYTIC Cloud" },
  description:
    "Deploy websites and apps, store files and media, and scale capacity from one dashboard. Free plan with 15 GB storage and 150 GB transfer — no card required.",
  applicationName: "STORLYTIC Cloud",
  keywords: ["cloud hosting", "free hosting", "file storage", "deploy Next.js", "web hosting", "STORLYTIC"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "STORLYTIC Cloud",
    title: "STORLYTIC Cloud — Deploy More. Store More.",
    description: "Hosting and storage with a generous free plan. Buy more only when you need it.",
    url: "/",
  },
  twitter: { card: "summary", title: "STORLYTIC Cloud", description: "Hosting and storage with a generous free plan." },
  robots: { index: true, follow: true },
  // Set GOOGLE_SITE_VERIFICATION to the code from Google Search Console.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">{children}</body>
    </html>
  );
}
