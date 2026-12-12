import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "It Will Work — Find Your Ground. Build Your Way Forward.",
    template: "%s | It Will Work",
  },
  description:
    "A thoughtful publication on faith, philosophy, clear thinking, and practical human development.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://it-will-work.vercel.app"),
  openGraph: {
    title: "It Will Work",
    description: "Find Your Ground. Build Your Way Forward.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}