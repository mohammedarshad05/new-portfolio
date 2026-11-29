import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const syne = localFont({
  src: "./fonts/Syne-Variable.woff2",
  variable: "--font-syne",
  display: "swap",
  weight: "400 800",
});

const dmMono = localFont({
  src: [
    {
      path: "./fonts/DMMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/DMMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-dm-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://new-portfolio-taupe-rho.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mohammed Arshad — Frontend-Focused Full Stack Developer",
    template: "%s | Mohammed Arshad",
  },
  description:
    "Software Developer specializing in building modern, responsive, and user-friendly web applications with React, Next.js, TypeScript, and PHP/Symfony.",
  openGraph: {
    title: "Mohammed Arshad — Frontend-Focused Full Stack Developer",
    description:
      "Software Developer specializing in building modern, responsive, and user-friendly web applications.",
    type: "website",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohammed Arshad — Frontend-Focused Full Stack Developer",
    description:
      "Software Developer specializing in building modern, responsive, and user-friendly web applications.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${syne.variable} ${dmMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
